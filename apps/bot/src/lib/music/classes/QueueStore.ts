import { readFileSync } from 'fs';
import type { Redis, RedisKey } from 'ioredis';
import { join, resolve } from 'path';
import Logger from '../../logger';
// @ts-ignore - lavalink-client is ESM, project is CJS
import type { QueueStoreManager, StoredQueue } from 'lavalink-client';

interface RedisCommand {
	name: string;
	keys: number;
}

const commands: RedisCommand[] = [
	{
		name: 'lmove',
		keys: 1
	},
	{
		name: 'lremat',
		keys: 1
	},
	{
		name: 'lshuffle',
		keys: 1
	},
	{
		name: 'rpopset',
		keys: 2
	}
];

//@ts-ignore
export interface ExtendedRedis extends Redis {
	lmove: (key: RedisKey, from: number, to: number) => Promise<'OK'>;
	lremat: (key: RedisKey, index: number) => Promise<'OK'>;
	lshuffle: (key: RedisKey, seed: number) => Promise<'OK'>;
	rpopset: (source: RedisKey, destination: RedisKey) => Promise<string | null>;
}

export class QueueStore implements QueueStoreManager {
	public redis: ExtendedRedis;

	public constructor(redis: Redis) {
		this.redis = redis as any;
		// Redis Errors
		redis.on('error', err => {
			Logger.error('Redis ' + err);
		});

		for (const command of commands) {
			this.redis.defineCommand(command.name, {
				numberOfKeys: command.keys,
				lua: readFileSync(
					resolve(
						join(__dirname, '..', '..', '..'),
						'audio',
						`${command.name}.lua`
					)
				).toString()
			});
		}
	}

	private key(guildId: string): string {
		return `lavalinkqueue_${guildId}`;
	}

	async get(guildId: string): Promise<string | undefined> {
		const result = await this.redis.get(this.key(guildId));
		return result ?? undefined;
	}

	async set(guildId: string, value: string | StoredQueue): Promise<void> {
		const data = typeof value === 'string' ? value : this.stringify(value);
		await this.redis.set(this.key(guildId), data);
	}

	async delete(guildId: string): Promise<void> {
		await this.redis.del(this.key(guildId));
	}

	async parse(value: string | StoredQueue): Promise<Partial<StoredQueue>> {
		if (typeof value === 'string') {
			return JSON.parse(value);
		}
		return value;
	}

	stringify(value: StoredQueue | string): string {
		if (typeof value === 'string') return value;
		return JSON.stringify(value);
	}
}
