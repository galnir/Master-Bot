import type { AppRouter } from '@master-bot/api/index';
import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import superjson from 'superjson';
// @ts-ignore
import * as trpcServer from '@trpc/server';
// @ts-ignore
import * as PrismaClient from '@prisma/client';
const _importDynamic = new Function('modulePath', 'return import(modulePath)');

const fetch = async function (...args: any) {
	const { default: fetch } = await _importDynamic('node-fetch');
	return fetch(...args);
};

const globalAny = global as any;
globalAny.fetch = fetch;

// @ts-ignore - inferred type references @prisma/client/runtime/library (TS2742 under declaration: true)
export const trpcNode = createTRPCProxyClient<AppRouter>({
	links: [
		httpBatchLink({
			url: `${process.env.NEXTAUTH_URL_INTERNAL || 'http://localhost:3000'}/api/trpc`,
			transformer: superjson
		})
	]
});
