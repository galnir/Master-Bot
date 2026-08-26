import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';

const BOT_API_URL = process.env.BOT_API_URL || 'http://127.0.0.1:3001';
const BOT_API_SECRET = process.env.BOT_API_SECRET || 'master-bot-internal-secret';

async function botApiFetch(path: string, userDiscordId?: string) {
	const headers: Record<string, string> = {
		Authorization: `Bearer ${BOT_API_SECRET}`
	};
	if (userDiscordId) {
		headers['X-User-Id'] = userDiscordId;
	}

	try {
		const resp = await fetch(`${BOT_API_URL}/api/bot${path}`, { headers });

		if (!resp.ok) {
			const body = await resp.json().catch(() => ({}));
			throw new TRPCError({
				code: resp.status === 403 ? 'FORBIDDEN' : 'INTERNAL_SERVER_ERROR',
				message: (body as any).error ?? `Bot API returned ${resp.status}`
			});
		}

		return resp.json();
	} catch (err: any) {
		if (err instanceof TRPCError) throw err;
		throw new TRPCError({
			code: 'SERVICE_UNAVAILABLE',
			message: `Bot API is offline or unreachable: ${err.message}`
		});
	}
}

export const logsRouter = createTRPCRouter({
	listFiles: protectedProcedure.query(async ({ ctx }) => {
		const discordId = ctx.session.user.discordId;
		return botApiFetch('/logs', discordId) as Promise<{
			files: Array<{
				name: string;
				fileName: string;
				size: number;
				modified: string;
			}>;
		}>;
	}),

	getContent: protectedProcedure
		.input(
			z.object({
				service: z.string(),
				lines: z.number().optional(),
				offset: z.number().optional()
			})
		)
		.query(async ({ ctx, input }) => {
			const discordId = ctx.session.user.discordId;
			const params = new URLSearchParams();
			if (input.lines) params.set('lines', String(input.lines));
			if (input.offset) params.set('offset', String(input.offset));
			const query = params.toString();
			const path = `/logs/${input.service}${query ? `?${query}` : ''}`;
			return botApiFetch(path, discordId);
		}),

	getOwner: protectedProcedure.query(async ({ ctx }) => {
		const discordId = ctx.session.user.discordId;
		return botApiFetch('/owner', discordId) as Promise<{
			id: string | null;
			username: string | null;
		}>;
	}),

	getStatus: protectedProcedure.query(async ({ ctx }) => {
		const discordId = ctx.session.user.discordId;
		return botApiFetch('/status', discordId);
	})
});
