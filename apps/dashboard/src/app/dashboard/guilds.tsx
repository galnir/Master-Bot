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

	if (isLoading) {
		return (
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
				{Array.from({ length: 8 }).map((_, i) => (
					<div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 p-5 animate-pulse">
						<div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mb-3" />
						<div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3 mx-auto mb-2" />
						<div className="h-9 bg-slate-200 dark:bg-slate-700 rounded mt-3" />
					</div>
				))}
			</div>
		);
	}

	if (isError) {
		return (
			<div className="text-center py-12 text-red-500">
				Failed to load servers. Please try again.
			</div>
		);
	}

	if (!data?.guilds?.length) {
		return (
			<div className="text-center py-12">
				<p className="text-slate-500 dark:text-slate-400 mb-4">
					You are not in any Discord servers.
				</p>
				<a href={env.NEXT_PUBLIC_INVITE_URL} target="_blank" rel="noreferrer">
					<Button>Add Bot to a Server</Button>
				</a>
			</div>
		);
	}

	const manageable = data.guilds.filter(g => g.botPresent || g.hasAdmin);
	const other = data.guilds.filter(g => !g.botPresent && !g.hasAdmin);

	return (
		<div className="space-y-8">
			{manageable.length > 0 && (
				<div>
					<h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
						Manageable
					</h2>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
						{manageable.map(guild => (
							<GuildCard key={guild.id} guild={guild} />
						))}
					</div>
				</div>
			)}
			{other.length > 0 && (
				<div>
					<h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
						Other Servers
					</h2>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
						{other.map(guild => (
							<GuildCard key={guild.id} guild={guild} />
						))}
					</div>
				</div>
			)}
		</div>
	);
}

function GuildCard({
	guild
}: {
	guild: {
		id: string;
		name: string;
		icon: string | null;
		botPresent: boolean;
		hasAdmin: boolean;
	};
}) {
	const avatarUrl = guildAvatarUrl(guild.id, guild.icon);

	return (
		<div className="rounded-xl border border-slate-200 dark:border-slate-700 p-5 flex flex-col items-center gap-3 hover:border-slate-300 dark:hover:border-slate-600 transition-colors bg-white dark:bg-slate-900">
			{avatarUrl ? (
				<img
					src={avatarUrl}
					alt={guild.name}
					className="w-16 h-16 rounded-full"
				/>
			) : (
				<div className="w-16 h-16 rounded-full bg-[#5865F2] flex items-center justify-center text-xl font-bold text-white">
					{guild.name.charAt(0)}
				</div>
			)}
			<p className="font-semibold text-center truncate w-full dark:text-white">
				{guild.name}
			</p>
			{guild.botPresent ? (
				<Button
					className="bg-[#5865F2] hover:bg-[#4752C4] text-white w-full"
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
}
