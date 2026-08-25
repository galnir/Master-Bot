import { ExtendedClient } from './lib/structures/ExtendedClient';
import { env } from './env';
import {
	ApplicationCommandRegistries,
	RegisterBehavior
} from '@sapphire/framework';
import { ActivityType } from 'discord.js';
import Logger from './lib/logger';
import { notify } from './lib/twitch/notifyChannels';
import { trpcNode } from './trpc';
import { execSync } from 'child_process';
import { QueueStore } from './lib/music/classes/QueueStore';
import Redis from 'ioredis';
import { startBotApi } from './lib/botApi';
import { spawn, type ChildProcess } from 'child_process';
import { resolve } from 'path';
import { registerLoggingListeners } from './lib/logging/listeners';

ApplicationCommandRegistries.setDefaultBehaviorWhenNotIdentical(
	RegisterBehavior.VerboseOverwrite
);

async function runStartupTasks() {
	// Auto DB push
	try {
		Logger.info('Running Prisma DB push...');
		execSync('npx prisma db push --skip-generate', {
			cwd: '../../packages/db',
			stdio: 'inherit'
		});
		Logger.info('Prisma DB push completed');
	} catch (err) {
		Logger.error('Prisma DB push failed: ' + err);
	}
}

const redis = new Redis({
	host: process.env.REDIS_HOST || 'localhost',
	port: Number.parseInt(process.env.REDIS_PORT!) || 6379,
	password: process.env.REDIS_PASSWORD || '',
	db: Number.parseInt(process.env.REDIS_DB!) || 0
});

const client = new ExtendedClient() as any;

// Register logging listeners
registerLoggingListeners(client);

// Set up the Redis queue store for lavalink-client
const queueStore = new QueueStore(redis);
(client.music as any).queueStore = queueStore;

// LavaLink manager events
client.music.on('trackStart', (player: any, track: any) => {
	Logger.info(`Track started: ${track?.info?.title} in guild ${player.guildId}`);
});

client.music.on('trackEnd', (player: any, track: any) => {
	Logger.info(`Track ended: ${track?.info?.title} in guild ${player.guildId}`);
});

client.music.on('queueEnd', (player: any) => {
	Logger.info(`Queue ended in guild ${player.guildId}`);
});

client.music.on('playerDisconnect', (player: any, voiceChannelId: string) => {
	Logger.info(`Player disconnected from ${voiceChannelId} in guild ${player.guildId}`);
});

client.music.on('playerMove', (player: any, oldChannelId: string, newChannelId: string) => {
	Logger.info(`Player moved from ${oldChannelId} to ${newChannelId} in guild ${player.guildId}`);
});

client.music.nodeManager.on('connect', (node: any) => {
	Logger.info(`LavaLink node "${node.id}" connected`);
});

client.music.nodeManager.on('disconnect', (node: any, reason: any) => {
	Logger.info(`LavaLink node "${node.id}" disconnected: ${reason}`);
});

client.music.nodeManager.on('error', (node: any, error: any) => {
	Logger.error(`LavaLink node "${node.id}" error: ${error.message}`);
});

client.on('ready', async () => {
	Logger.info(`Logged in as ${client.user?.tag}. Commands registered globally.`);

	// Sync all guilds from cache into the DB so the dashboard knows which servers the bot is in
	try {
		const guilds = client.guilds.cache;
		let synced = 0;
		for (const [, guild] of guilds) {
			try {
				const owner = await guild.fetchOwner();
				await trpcNode.guild.create.mutate({
					id: guild.id,
					name: guild.name,
					ownerId: owner.id
				});
				synced++;
			} catch {
				// Guild may already exist — that's fine
			}
		}
		Logger.info(`Synced ${synced}/${guilds.size} guilds to database`);
	} catch (err) {
		Logger.error('Guild sync failed: ' + err);
	}

	try {
		client.music.init({ id: client.user!.id, username: client.user!.username });
		Logger.info('LavaLink manager initialized');
	} catch (err) {
		Logger.error('LavaLink init failed: ' + err);
	}
	client.user?.setActivity('/', {
		type: ActivityType.Watching
	});

	client.user?.setStatus('online');

	// Fetch Twitch access token at startup
	try {
		const twitchToken = await client.twitch.api.getAccessToken();
		client.twitch.auth.access_token = twitchToken.access_token;
		Logger.info('Twitch access token acquired');
	} catch (err) {
		Logger.error('Twitch token fetch failed: ' + err);
	}

	const token = client.twitch.auth.access_token;
	if (!token) return;

	// happens to be the first DB call at start up
	try {
		const notifyDB = await trpcNode.twitch.getAll.query();

		const query: string[] = [];
		for (const user of notifyDB.notifications) {
			query.push(user.twitchId);
			client.twitch.notifyList[user.twitchId] = {
				sendTo: user.channelIds,
				logo: user.logo,
				live: user.live,
				messageSent: user.sent,
				messageHandler: {}
			};
		}
		await notify(query).then(() =>
			setInterval(async () => {
				const newQuery: string[] = [];
				// pickup newly added entries
				for (const key in client.twitch.notifyList) {
					newQuery.push(key);
				}
				await notify(newQuery);
			}, 60 * 1000)
		);
	} catch (err) {
		Logger.error('Prisma ' + err);
	}
});

client.on('chatInputCommandError', (err: any) => {
	console.log('Command Chat Input ' + err);
});
client.on('contextMenuCommandError', (err: any) => {
	console.log('Command Context Menu ' + err);
});
client.on('commandAutocompleteInteractionError', (err: any) => {
	console.log('Command Autocomplete ' + err);
});
client.on('commandApplicationCommandRegistryError', (err: any) => {
	console.log('Command Registry ' + err);
});
client.on('messageCommandError', (err: any) => {
	console.log('Command ' + err);
});
client.on('interactionHandlerError', (err: any) => {
	console.log('Interaction ' + err);
});
client.on('interactionHandlerParseError', (err: any) => {
	console.log('Interaction Parse ' + err);
});

client.on('listenerError', (err: any) => {
	console.log('Client Listener ' + err);
});

function spawnDashboard(): ChildProcess | null {
	const dashboardDir = resolve(__dirname, '..', '..', '..', 'apps', 'dashboard');
	Logger.info(`Starting dashboard from ${dashboardDir}...`);
	const child = spawn('pnpm', ['dev'], {
		cwd: dashboardDir,
		stdio: 'inherit',
		shell: true,
		detached: true
	});
	child.on('error', (err) => {
		Logger.error('Dashboard spawn error: ' + err.message);
	});
	child.unref();
	return child;
}

async function waitForDashboard(timeout = 30000): Promise<boolean> {
	const start = Date.now();
	while (Date.now() - start < timeout) {
		try {
			const res = await fetch('http://localhost:3000');
			if (res.ok) return true;
		} catch {
			// Not ready yet
		}
		await new Promise(r => setTimeout(r, 1000));
	}
	return false;
}

const main = async () => {
	try {
		await runStartupTasks();

		// Start the dashboard as a child process
		spawnDashboard();
		const dashReady = await waitForDashboard();
		if (dashReady) {
			Logger.info('Dashboard is ready');
		} else {
			Logger.warn('Dashboard health check timed out — continuing anyway');
		}

		// Start the live state API so the dashboard can query the bot directly
		startBotApi(client);

		await client.login(env.DISCORD_TOKEN);

		// Poll for dashboard queue commands every 2 seconds
		setInterval(async () => {
			try {
				const guilds = client.guilds.cache;
				for (const [, guild] of guilds) {
					const guildId = guild.id;
					const result = await trpcNode.queue.getCommands.query({ guildId });
					if (!result.commands.length) continue;

					for (const cmd of result.commands) {
						const queue = (client.music as any).queues?.get(guildId);
						if (!queue) {
							await trpcNode.queue.markProcessed.mutate({ id: cmd.id });
							continue;
						}

						const data = cmd.data ? JSON.parse(cmd.data) : {};
						try {
							switch (cmd.action) {
								case 'skip':
									await queue.next({ skipped: true });
									break;
								case 'remove':
									if (typeof data.position === 'number') {
										await queue.removeAt(data.position);
									}
									break;
								case 'reorder':
									if (typeof data.from === 'number' && typeof data.to === 'number') {
										await queue.moveTrack(data.from, data.to);
									}
									break;
								case 'clear':
									await queue.clearTracks();
									break;
								case 'addTracks':
									if (data.encoded || data.query) {
										const songs = data.encoded
											? [{ encoded: data.encoded, requester: null }]
											: [data.query];
										await queue.add(songs);
									}
									break;
							}
						} catch (err) {
							Logger.error(`Queue command error (${cmd.action}): ${err}`);
						}

						await trpcNode.queue.markProcessed.mutate({ id: cmd.id });
					}
				}
			} catch {
				// Silent — polling is best-effort
			}
		}, 2000);
	} catch (error) {
		console.log('Bot errored out', error);
		client.destroy();
		process.exit(1);
	}
};

process.on('unhandledRejection', (reason) => {
	Logger.error('Unhandled rejection: ' + reason);
});

process.on('uncaughtException', (error) => {
	Logger.error('Uncaught exception: ' + error);
});

void main();
