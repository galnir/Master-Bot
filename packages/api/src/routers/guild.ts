import { getFetch } from '@trpc/client';
import { TRPCError } from '@trpc/server';
import type { APIGuild, APIRole } from 'discord-api-types/v10';
import { z } from 'zod';
import { createTRPCRouter, protectedProcedure, publicProcedure } from '../trpc';
import { discordApi } from '../utils/axiosWithRefresh';

const fetch = getFetch();

const BOT_API_URL = process.env.BOT_API_URL || 'http://127.0.0.1:3001';

function getUserGuilds(
	access_token: string,
	refresh_token: string,
	user_id: string
) {
	return discordApi.get('https://discord.com/api/v10/users/@me/guilds', {
		headers: {
			Authorization: `Bearer ${access_token}`,
			// set user agent
			'User-Agent':
				'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Safari/537.36',
			'X-User-Id': user_id,
			'X-Refresh-Token': refresh_token
		}
	});
}

async function getBotGuildIds(): Promise<Set<string>> {
	try {
		const res = await fetch(`${BOT_API_URL}/api/bot/guilds`);
		const data = await res.json() as { guilds: { id: string }[] };
		return new Set(data.guilds.map(g => g.id));
	} catch {
		// Bot API not reachable — fall back to DB
		return new Set();
	}
}

export const guildRouter = createTRPCRouter({
	getGuild: publicProcedure
		.input(
			z.object({
				id: z.string()
			})
		)
		.query(async ({ ctx, input }) => {
			const { id } = input;

			const guild = await ctx.prisma.guild.findUnique({
				where: {
					id
				}
			});

			return { guild };
		}),
	create: publicProcedure
		.input(
			z.object({
				id: z.string(),
				ownerId: z.string(),
				name: z.string()
			})
		)
		.mutation(async ({ ctx, input }) => {
			const { id, ownerId, name } = input;

			const guild = await ctx.prisma.guild.upsert({
				where: {
					id: id
				},
				update: {},
				create: {
					id: id,
					ownerId: ownerId,
					volume: 100,
					name: name
				}
			});

			return { guild };
		}),
	delete: publicProcedure
		.input(
			z.object({
				id: z.string()
			})
		)
		.mutation(async ({ ctx, input }) => {
			const { id } = input;

			const guild = await ctx.prisma.guild.delete({
				where: {
					id: id
				}
			});

			return { guild };
		}),
	updateVolume: publicProcedure
		.input(
			z.object({
				guildId: z.string(),
				volume: z.number()
			})
		)
		.mutation(async ({ ctx, input }) => {
			const { guildId, volume } = input;

			await ctx.prisma.guild.update({
				where: { id: guildId },
				data: { volume }
			});
		}),
	setAutorole: publicProcedure
		.input(
			z.object({
				guildId: z.string(),
				autorole: z.string().nullable()
			})
		)
		.mutation(async ({ ctx, input }) => {
			const { guildId, autorole } = input;

			await ctx.prisma.guild.update({
				where: { id: guildId },
				data: { autorole }
			});
		}),
	setLogChannel: publicProcedure
		.input(
			z.object({
				guildId: z.string(),
				logChannel: z.string().nullable()
			})
		)
		.mutation(async ({ ctx, input }) => {
			const { guildId, logChannel } = input;

			await ctx.prisma.guild.update({
				where: { id: guildId },
				data: { logChannel }
			});
		}),
	setLoggingEnabled: publicProcedure
		.input(
			z.object({
				guildId: z.string(),
				enabled: z.boolean()
			})
		)
		.mutation(async ({ ctx, input }) => {
			const { guildId, enabled } = input;

			await ctx.prisma.guild.update({
				where: { id: guildId },
				data: { loggingEnabled: enabled }
			});
		}),
	getLogging: publicProcedure
		.input(
			z.object({
				guildId: z.string()
			})
		)
		.query(async ({ ctx, input }) => {
			const { guildId } = input;

			const guild = await ctx.prisma.guild.findUnique({
				where: { id: guildId },
				select: {
					logChannel: true,
					loggingEnabled: true
				}
			});

			return {
				logChannel: guild?.logChannel || null,
				enabled: guild?.loggingEnabled || false
			};
		}),
	setTwitchChannel: publicProcedure
		.input(
			z.object({
				guildId: z.string(),
				twitchChannel: z.string().nullable()
			})
		)
		.mutation(async ({ ctx, input }) => {
			const { guildId, twitchChannel } = input;

			await ctx.prisma.guild.update({
				where: { id: guildId },
				data: { twitchChannel }
			});
		}),
	getTwitchChannel: publicProcedure
		.input(
			z.object({
				guildId: z.string()
			})
		)
		.query(async ({ ctx, input }) => {
			const { guildId } = input;

			const guild = await ctx.prisma.guild.findUnique({
				where: { id: guildId },
				select: {
					twitchChannel: true,
					notifyList: true
				}
			});

			return {
				twitchChannel: guild?.twitchChannel || null,
				notifyList: guild?.notifyList || []
			};
		}),
	getRoles: publicProcedure
		.input(
			z.object({
				guildId: z.string()
			})
		)
		.query(async ({ ctx, input }) => {
			const { guildId } = input;
			const token = process.env.DISCORD_TOKEN;

			if (!ctx.session) {
				throw new TRPCError({
					message: 'Not Authenticated',
					code: 'UNAUTHORIZED'
				});
			}

			const response = await fetch(
				`https://discord.com/api/guilds/${guildId}/roles`,
				{
					headers: {
						Authorization: `Bot ${token}`
					}
				}
			);

			const roles = (await response.json()) as APIRole[];

			return { roles };
		}),
	getAll: protectedProcedure.query(async ({ ctx }) => {
		const account = await ctx.prisma.account.findFirst({
			where: {
				userId: ctx.session?.user?.id
			}
		});

		if (!account?.access_token || !account?.refresh_token) {
			throw new TRPCError({
				code: 'NOT_FOUND',
				message: 'Account not found'
			});
		}

		try {
			const response = await getUserGuilds(
				account.access_token,
				account.refresh_token,
				account.userId
			);

			const apiGuildsData = response.data;
			if (!Array.isArray(apiGuildsData)) {
				return { guilds: [] };
			}

			// Discord MANAGE_GUILD (0x20) + ADMINISTRATOR (0x8)
			const MANAGE_GUILD = 0x20;
			const ADMINISTRATOR = 0x8;

			const apiGuilds = (apiGuildsData as APIGuild[]).map(guild => ({
				id: guild.id,
				name: guild.name,
				icon: guild.icon,
				owner: guild.owner,
				hasAdmin: guild.owner ||
					(Number(guild.permissions ?? 0) & ADMINISTRATOR) !== 0 ||
					(Number(guild.permissions ?? 0) & MANAGE_GUILD) !== 0
			}));

			// Try bot API first for live guild list, fall back to DB
			let botGuildIds = await getBotGuildIds();
			if (botGuildIds.size === 0) {
				const dbGuilds = await ctx.prisma.guild.findMany();
				botGuildIds = new Set(dbGuilds.map(g => g.id));
			}

			return {
				guilds: apiGuilds.map(g => ({
					...g,
					botPresent: botGuildIds.has(g.id)
				}))
			};
		} catch (error) {
			throw new TRPCError({
				code: 'INTERNAL_SERVER_ERROR',
				message: 'Something went wrong when trying to fetch guilds'
			});
		}
	})
});
