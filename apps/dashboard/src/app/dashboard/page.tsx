import GuildsList from './guilds';

export default function DashboardIndexPage() {
	return (
		<div className="p-6 max-w-7xl mx-auto">
			<h1 className="text-2xl font-bold mb-2">Your Servers</h1>
			<p className="text-slate-500 dark:text-slate-400 mb-8">
				Select a server to manage its settings.
			</p>
			<GuildsList />
		</div>
	);
}
