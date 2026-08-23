'use client';

import Link from 'next/link';
import { Button } from '~/components/ui/button';
import { api } from '~/utils/api';
import { env } from '~/env.mjs';

function guildAvatarUrl(guildId: string, icon: string | null) {
	if (!icon) return null;
	const ext = icon.startsWith('a_') ? 'gif' : 'png';
	return `https://cdn.discordapp.com/icons/${guildId}/${icon}.${ext}?size=128`;
}

export default function GuildsList() {
	const { data, isLoading, isError } = api.guild.getAll.useQuery(undefined, {
		refetchOnReconnect: false,
		retryOnMount: false,
		refetchOnWindowFocus: false
	});

	if (isLoading) return <div className="text-white">Loading...</div>;
	if (isError) return <div className="text-white">Error loading guilds</div>;

	if (!data?.guilds?.length) {
		return <p className="text-white">You are not in any Discord servers</p>;
	}

	return (
		<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
			{data.guilds.map(guild => {
				const avatarUrl = guildAvatarUrl(guild.id, guild.icon);

				return (
					<div
						key={guild.id}
						className="bg-slate-700 rounded-lg p-5 flex flex-col items-center gap-3 hover:bg-slate-600 transition-colors"
					>
						{avatarUrl ? (
							<img
								src={avatarUrl}
								alt={guild.name}
								className="w-20 h-20 rounded-full"
							/>
						) : (
							<div className="w-20 h-20 rounded-full bg-slate-500 flex items-center justify-center text-2xl font-bold text-white">
								{guild.name.charAt(0)}
							</div>
						)}
						<p className="text-white font-semibold text-center truncate w-full">
							{guild.name}
						</p>
						{guild.botPresent ? (
							<Button
								className="bg-orange-500 hover:bg-orange-600 text-white w-full"
								asChild
							>
								<Link href={`/dashboard/${guild.id}`}>Manage</Link>
							</Button>
						) : guild.hasAdmin ? (
							<Button variant="outline" asChild className="w-full">
								<a
									href={env.NEXT_PUBLIC_INVITE_URL}
									target="_blank"
									rel="noreferrer"
								>
									Invite Bot
								</a>
							</Button>
						) : (
							<Button variant="outline" disabled className="w-full opacity-50">
								No Access
							</Button>
						)}
					</div>
				);
			})}
		</div>
	);
}
