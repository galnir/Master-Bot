import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../trpc';

export const warnRouter = createTRPCRouter({
	add: publicProcedure
		.input(
			z.object({
				guildId: z.string(),
				userId: z.string(),
				moderator: z.string(),
				reason: z.string()
			})
		)
		.mutation(async ({ ctx, input }) => {
			const { guildId, userId, moderator, reason } = input;

			const warn = await ctx.prisma.warn.create({
				data: {
					guildId,
					userId,
					moderator,
					reason
				}
			});

			return { warn };
		}),

	count: publicProcedure
		.input(
			z.object({
				guildId: z.string(),
				userId: z.string()
			})
		)
		.query(async ({ ctx, input }) => {
			const { guildId, userId } = input;

			const count = await ctx.prisma.warn.count({
				where: {
					guildId,
					userId
				}
			});

			return { count };
		}),

	list: publicProcedure
		.input(
			z.object({
				guildId: z.string(),
				userId: z.string()
			})
		)
		.query(async ({ ctx, input }) => {
			const { guildId, userId } = input;

			const warns = await ctx.prisma.warn.findMany({
				where: {
					guildId,
					userId
				},
				orderBy: {
					createdAt: 'desc'
				}
			});

			return { warns };
		}),

	remove: publicProcedure
		.input(
			z.object({
				id: z.number()
			})
		)
		.mutation(async ({ ctx, input }) => {
			const { id } = input;

			await ctx.prisma.warn.delete({
				where: { id }
			});

			return { success: true };
		})
});
