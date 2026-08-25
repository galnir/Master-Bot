import { channelRouter } from './routers/channel';
import { commandRouter } from './routers/command';
import { guildRouter } from './routers/guild';
import { hubRouter } from './routers/hub';
import { logsRouter } from './routers/logs';
import { playlistRouter } from './routers/playlist';
import { queueRouter } from './routers/queue';
import { reminderRouter } from './routers/reminder';
import { songRouter } from './routers/song';
import { twitchRouter } from './routers/twitch';
import { userRouter } from './routers/user';
import { warnRouter } from './routers/warn';
import { welcomeRouter } from './routers/welcome';
import { createTRPCRouter } from './trpc';

export const appRouter = createTRPCRouter({
	user: userRouter,
	guild: guildRouter,
	playlist: playlistRouter,
	queue: queueRouter,
	song: songRouter,
	twitch: twitchRouter,
	channel: channelRouter,
	welcome: welcomeRouter,
	command: commandRouter,
	hub: hubRouter,
	reminder: reminderRouter,
	warn: warnRouter,
	logs: logsRouter
});

// export type definition of API
export type AppRouter = typeof appRouter;
