import { prisma } from '@master-bot/db';
import Link from 'next/link';
import { BookOpen, Settings, MessageCircle, Music, HelpCircle } from 'lucide-react';

const quickLinks = [
	{ href: 'commands', label: 'Commands', icon: Settings, description: 'Enable or disable bot commands' },
	{ href: 'welcome-message', label: 'Welcome Message', icon: MessageCircle, description: 'Configure welcome messages for new members' },
	{ href: 'queue', label: 'Music Queue', icon: Music, description: 'View and manage the music queue' },
	{ href: 'commands-info', label: 'Command Reference', icon: BookOpen, description: 'Full list of all available commands' },
	{ href: 'faq', label: 'FAQ', icon: HelpCircle, description: 'Frequently asked questions' }
];

export default async function ServerIndexPage({
	params
}: {
	params: Promise<{ server_id: string }>;
}) {
	const { server_id } = await params;

	const guild = await prisma.guild.findUnique({
		where: { id: server_id },
		include: { _count: { select: { tempChannels: true } } }
	});

	return (
		<div className="space-y-8">
			<div>
				<h1 className="text-2xl font-bold dark:text-white">Server Overview</h1>
				<p className="text-slate-500 dark:text-slate-400 mt-1">
					Manage your bot settings for this server.
				</p>
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
				<StatCard label="Volume" value={`${guild?.volume ?? 100}%`} />
				<StatCard label="Welcome Message" value={guild?.welcomeMessageEnabled ? 'Enabled' : 'Disabled'} />
				<StatCard label="Disabled Commands" value={`${guild?.disabledCommands?.length ?? 0}`} />
				<StatCard label="Twitch Alerts" value={`${guild?.notifyList?.length ?? 0}`} />
				<StatCard label="Temp Channels" value={`${guild?._count.tempChannels ?? 0}`} />
				<StatCard label="Hub Channel" value={guild?.hubChannel ?? 'None'} />
			</div>

			<div>
				<h2 className="text-lg font-semibold dark:text-white mb-4">Quick Links</h2>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
					{quickLinks.map(link => (
						<Link
							key={link.href}
							href={`/dashboard/${server_id}/${link.href}`}
							className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-colors bg-white dark:bg-slate-900"
						>
							<div className="w-10 h-10 rounded-lg bg-[#5865F2]/10 flex items-center justify-center shrink-0">
								<link.icon size={20} className="text-[#5865F2]" />
							</div>
							<div>
								<p className="font-medium dark:text-white">{link.label}</p>
								<p className="text-sm text-slate-500 dark:text-slate-400">{link.description}</p>
							</div>
						</Link>
					))}
				</div>
			</div>
		</div>
	);
}

function StatCard({ label, value }: { label: string; value: string }) {
	return (
		<div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-900">
			<p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
			<p className="text-xl font-semibold dark:text-white mt-1">{value}</p>
		</div>
	);
}
