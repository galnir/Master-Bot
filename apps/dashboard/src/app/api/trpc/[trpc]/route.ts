import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter, createTRPCContext } from '@master-bot/api';
import { auth } from '@master-bot/auth';

const handler = async (req: Request) => {
	const session = await auth().catch(() => null);

	return fetchRequestHandler({
		req,
		router: appRouter,
		endpoint: '/api/trpc',
		createContext: () => createTRPCContext({ auth: session as any })
	});
};

export { handler as GET, handler as POST };
