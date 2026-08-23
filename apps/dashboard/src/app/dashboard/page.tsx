import GuildsList from './guilds';

export default function DashboardIndexPage() {
	return (
		<div>
			<h1 className="text-white text-3xl font-bold mb-8">Select a Server</h1>
			<GuildsList />
		</div>
	);
}
