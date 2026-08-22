import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../trpc';

export const queueRouter = createTRPCRouter({
	syncState: publicProcedure
		.input(
			z.object({
				guildId: z.string(),
				current: z.any().nullable(),
				tracks: z.string()
			})
		)
		.mutation(async ({ ctx, input }) => {
			await ctx.prisma.guildQueue.upsert({
				where: { guildId: input.guildId },
				update: {
					current: input.current,
					tracks: input.tracks
				},
				create: {
					guildId: input.guildId,
					current: input.current,
					tracks: input.tracks
				}
			});
			return { success: true };
		}),

	getQueue: publicProcedure
		.input(z.object({ guildId: z.string() }))
		.query(async ({ ctx, input }) => {
			const queue = await ctx.prisma.guildQueue.findUnique({
				where: { guildId: input.guildId }
			});

			if (!queue) {
				return { current: null, tracks: [] };
			}

			const tracks = JSON.parse(queue.tracks || '[]');
			return { current: queue.current, tracks };
		}),

	sendCommand: publicProcedure
		.input(
			z.object({
				guildId: z.string(),
				action: z.enum(['skip', 'remove', 'reorder', 'clear', 'addTracks']),
				data: z.any().optional()
			})
		)
		.mutation(async ({ ctx, input }) => {
			await ctx.prisma.queueCommand.create({
				data: {
					guildId: input.guildId,
					action: input.action,
					data: input.data ? JSON.stringify(input.data) : null
				}
			});
			return { success: true };
		}),

	getCommands: publicProcedure
		.input(z.object({ guildId: z.string() }))
		.query(async ({ ctx, input }) => {
			const commands = await ctx.prisma.queueCommand.findMany({
				where: {
					guildId: input.guildId,
					processed: false
				},
				orderBy: { createdAt: 'asc' }
			});
			return { commands };
		}),

	markProcessed: publicProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.prisma.queueCommand.update({
				where: { id: input.id },
				data: { processed: true }
			});
			return { success: true };
		}),

	getSavedPlaylists: publicProcedure
		.input(z.object({ userId: z.string() }))
		.query(async ({ ctx, input }) => {
			const playlists = await ctx.prisma.playlist.findMany({
				where: { userId: input.userId },
				include: { songs: true },
				orderBy: { id: 'asc' }
			});
			return { playlists };
		}),

	saveAsPlaylist: publicProcedure
		.input(
			z.object({
				guildId: z.string(),
				name: z.string(),
				userId: z.string()
			})
		)
		.mutation(async ({ ctx, input }) => {
			const queue = await ctx.prisma.guildQueue.findUnique({
				where: { guildId: input.guildId }
			});

			if (!queue) {
				return { success: false, error: 'No queue found for this guild' };
			}

			const tracks = JSON.parse(queue.tracks || '[]');
			if (tracks.length === 0 && !queue.current) {
				return { success: false, error: 'Queue is empty' };
			}

			const playlist = await ctx.prisma.playlist.create({
				data: {
					name: input.name,
					user: { connect: { id: input.userId } }
				}
			});

			const songsToCreate: any[] = [];

			if (queue.current) {
				const current = typeof queue.current === 'string'
					? JSON.parse(queue.current)
					: queue.current;
				songsToCreate.push({
					length: current.length ?? current.duration ?? 0,
					track: current.track ?? current.encoded ?? '',
					identifier: current.identifier ?? '',
					author: current.author ?? '',
					isStream: current.isStream ?? false,
					position: 0,
					title: current.title ?? 'Unknown',
					uri: current.uri ?? '',
					isSeekable: current.isSeekable ?? true,
					sourceName: current.sourceName ?? 'unknown',
					thumbnail: current.thumbnail ?? '',
					added: current.added ?? Date.now(),
					playlistId: playlist.id
				});
			}

			tracks.forEach((track: any, index: number) => {
				songsToCreate.push({
					length: track.length ?? track.duration ?? 0,
					track: track.track ?? track.encoded ?? '',
					identifier: track.identifier ?? '',
					author: track.author ?? '',
					isStream: track.isStream ?? false,
					position: index + 1,
					title: track.title ?? 'Unknown',
					uri: track.uri ?? '',
					isSeekable: track.isSeekable ?? true,
					sourceName: track.sourceName ?? 'unknown',
					thumbnail: track.thumbnail ?? '',
					added: track.added ?? Date.now(),
					playlistId: playlist.id
				});
			});

			if (songsToCreate.length > 0) {
				await ctx.prisma.song.createMany({ data: songsToCreate });
			}

			return { success: true, playlist };
		}),

	deletePlaylist: publicProcedure
		.input(z.object({ userId: z.string(), name: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.prisma.playlist.deleteMany({
				where: { userId: input.userId, name: input.name }
			});
			return { success: true };
		})
});
