import Link from 'next/link';
import { FileText } from 'lucide-react';
import { Button } from '~/components/ui/button';
import GuildsList from './guilds';

export default function DashboardIndexPage() {
	return (
		<div className="p-6 max-w-7xl mx-auto">
			<div className="flex items-center justify-between mb-8">
				<div>
					<h1 className="text-2xl font-bold mb-2">Your Servers</h1>
					<p className="text-slate-500 dark:text-slate-400">
						Select a server to manage its settings.
					</p>
				</div>
				<Button variant="outline" asChild className="flex items-center gap-2">
					<Link href="/dashboard/logs">
						<FileText size={16} />
						System Logs
					</Link>
				</Button>
			</div>
			<GuildsList />
		</div>
	);
}
