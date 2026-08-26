import Link from 'next/link';
import { Button } from '~/components/ui/button';
import { ChevronLeft } from 'lucide-react';

const faqs = [
	{
		question: 'How do I play music?',
		answer: 'Use the /play command followed by a song name, URL, or playlist link. The bot supports SoundCloud, Spotify, Bandcamp, and direct audio links.'
	},
	{
		question: 'Why isn\'t the bot responding to my commands?',
		answer: 'Make sure the bot has the necessary permissions in your Discord server. Check that it can read messages, send messages, and connect to voice channels.'
	},
	{
		question: 'How do I add Twitch stream alerts?',
		answer: 'Use the /add-streamer command with a Twitch username. You need the Moderate Members permission to manage stream alerts.'
	},
	{
		question: 'Can I customize the welcome message?',
		answer: 'Yes! Go to Dashboard > Welcome Message to enable and customize the welcome message for new members.'
	},
	{
		question: 'How do I disable certain commands?',
		answer: 'Go to Dashboard > Commands to enable or disable specific commands for your server.'
	},
	{
		question: 'What music sources are supported?',
		answer: 'The bot supports SoundCloud, Spotify, Bandcamp, Vimeo, direct audio URLs, and optional YouTube (when configured with YOUTUBE_API_KEY). SoundCloud is the default search engine.'
	},
	{
		question: 'How do I manage the music queue?',
		answer: 'Use /queue to view the current queue. You can also use /skip, /remove, /move, and /shuffle to manage songs.'
	},
	{
		question: 'Does the bot work in multiple servers?',
		answer: 'Yes! The bot can be added to multiple Discord servers and manages each server\'s settings independently.'
	},
	{
		question: 'How do I report a bug?',
		answer: 'Report bugs on the GitHub repository at github.com/galnir/Master-Bot/issues'
	},
	{
		question: 'Is the bot free to use?',
		answer: 'Yes! Master-Bot is free and open source. You can host it yourself or use a public instance.'
	}
];

export default async function FAQPage({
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

			<h1 className="text-3xl font-bold mb-8">Frequently Asked Questions</h1>

			<div className="grid gap-6">
				{faqs.map((faq, index) => (
					<div
						key={index}
						className="bg-slate-700 rounded-lg p-6"
					>
						<h2 className="text-xl font-semibold text-orange-400 mb-3">
							{faq.question}
						</h2>
						<p className="text-slate-300">{faq.answer}</p>
					</div>
				))}
			</div>

			<div className="mt-8 text-center">
				<p className="text-slate-400">
					Still have questions?{' '}
					<Link
						href="https://github.com/galnir/Master-Bot/issues"
						target="_blank"
						rel="noreferrer"
						className="text-orange-400 hover:underline"
					>
						Open an issue on GitHub
					</Link>
				</p>
			</div>
		</div>
	);
}
