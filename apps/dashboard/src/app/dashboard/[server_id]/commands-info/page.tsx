import Link from 'next/link';
import { Button } from '~/components/ui/button';
import { ChevronLeft } from 'lucide-react';

interface CommandDef {
	name: string;
	description: string;
	permissions?: string;
}

const commands: Record<string, CommandDef[]> = {
	music: [
		{ name: 'play', description: 'Play any song or playlist from SoundCloud, Spotify and more!' },
		{ name: 'skip', description: 'Skip the current song playing' },
		{ name: 'queue', description: 'Get a List of the Music Queue' },
		{ name: 'pause', description: 'Pause the music' },
		{ name: 'resume', description: 'Resume the music' },
		{ name: 'volume', description: 'Set the Volume' },
		{ name: 'lyrics', description: 'Get the lyrics of any song or the lyrics of the currently playing song!' },
		{ name: 'shuffle', description: 'Shuffle the music queue' },
		{ name: 'remove', description: 'Remove a song from the queue' },
		{ name: 'move', description: 'Move a song in the queue' },
		{ name: 'skipto', description: 'Skip to a specific song in the queue' },
		{ name: 'seek', description: 'Seek to a position in the current song' },
		{ name: 'leave', description: 'Leave the voice channel' },
		{ name: 'bassboost', description: 'Toggle bass boost effect' },
		{ name: 'nightcore', description: 'Toggle nightcore effect' },
		{ name: 'vaporwave', description: 'Toggle vaporwave effect' },
		{ name: 'karaoke', description: 'Toggle karaoke effect' },
		{ name: 'create-playlist', description: 'Create a new playlist' },
		{ name: 'delete-playlist', description: 'Delete a playlist' },
		{ name: 'display-playlist', description: 'Display playlist contents' },
		{ name: 'my-playlists', description: 'Show your playlists' },
		{ name: 'save-to-playlist', description: 'Save current song to a playlist' },
		{ name: 'remove-from-playlist', description: 'Remove a song from a playlist' }
	],
	other: [
		{ name: 'ping', description: 'Replies with pong!' },
		{ name: 'help', description: 'Get the Command List or add a command-name to get more info.' },
		{ name: 'game-search', description: 'Search for video game information' },
		{ name: '8ball', description: 'Ask the magic 8-ball a question' },
		{ name: 'advice', description: 'Get random advice' },
		{ name: 'avatar', description: 'Get a user\'s avatar' },
		{ name: 'chucknorris', description: 'Get a random Chuck Norris joke' },
		{ name: 'fortune', description: 'Get a fortune cookie message' },
		{ name: 'games', description: 'Play a game' },
		{ name: 'insult', description: 'Generate a random insult' },
		{ name: 'kanye', description: 'Get a random Kanye West quote' },
		{ name: 'motivation', description: 'Get a motivational quote' },
		{ name: 'random', description: 'Generate a random number' },
		{ name: 'reddit', description: 'Get a Reddit post' },
		{ name: 'rockpaperscissors', description: 'Play rock paper scissors' },
		{ name: 'speedrun', description: 'Search for speedrun information' },
		{ name: 'translate', description: 'Translate text to another language' },
		{ name: 'trump', description: 'Get a random Trump quote' },
		{ name: 'tv-show-search', description: 'Search for TV show information' },
		{ name: 'urban', description: 'Search Urban Dictionary' },
		{ name: 'activity', description: 'Set a custom activity for the bot' }
	],
	gifs: [
		{ name: 'anime', description: 'Get a random anime GIF' },
		{ name: 'baka', description: 'Send a baka GIF' },
		{ name: 'cat', description: 'Replies with a random cat gif!' },
		{ name: 'doggo', description: 'Replies with a random dog GIF' },
		{ name: 'gif', description: 'Search for a GIF' },
		{ name: 'gintama', description: 'Get a random Gintama GIF' },
		{ name: 'hug', description: 'Send a hug GIF' },
		{ name: 'jojo', description: 'Get a random JoJo GIF' },
		{ name: 'pat', description: 'Send a pat GIF' },
		{ name: 'slap', description: 'Send a slap GIF' },
		{ name: 'waifu', description: 'Get a random waifu GIF' },
		{ name: 'amongus', description: 'Get a random Among Us GIF' }
	],
	twitch: [
		{ name: 'add-streamer', description: 'Add a Stream alert from your favorite Twitch streamer', permissions: 'ModerateMembers' },
		{ name: 'remove-streamer', description: 'Remove a Stream alert from a Twitch streamer', permissions: 'ModerateMembers' },
		{ name: 'show-announcer-list', description: 'Show all streamers being tracked' },
		{ name: 'twitch-status', description: 'Check if a Twitch streamer is live' }
	]
};

export default async function CommandInfoPage({
	params
}: {
	params: Promise<{ server_id: string }>;
}) {
	const { server_id } = await params;

	return (
		<div className="text-white">
			<Button variant="ghost" asChild className="mb-6">
				<Link href={`/dashboard/${server_id}`}>
					<ChevronLeft className="mr-2 h-4 w-4" />
					Back to Dashboard
				</Link>
			</Button>

			<h1 className="text-3xl font-bold mb-8">Command Reference</h1>

			{Object.entries(commands).map(([category, cmds]) => (
				<div key={category} className="mb-8">
					<h2 className="text-2xl font-semibold mb-4 capitalize">{category}</h2>
					<div className="grid gap-4">
						{cmds.map(cmd => (
							<div
								key={cmd.name}
								className="bg-slate-700 rounded-lg p-4"
							>
								<div className="flex items-center justify-between">
									<div>
										<code className="text-orange-400 font-mono">
											/{cmd.name}
										</code>
										{cmd.permissions && (
											<span className="ml-2 text-xs bg-slate-600 px-2 py-1 rounded">
												Requires: {cmd.permissions}
											</span>
										)}
									</div>
								</div>
								<p className="text-slate-300 mt-2">{cmd.description}</p>
							</div>
						))}
					</div>
				</div>
			))}
		</div>
	);
}
