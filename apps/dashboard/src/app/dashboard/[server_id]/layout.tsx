import { auth } from '@master-bot/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@master-bot/db';
import { GuildPermissionsProvider } from './permissions-context';
import Sidebar from '../sidebar';

const MANAGE_GUILD = 0x20;
const ADMINISTRATOR = 0x8;

export default async function GuildLayout({
	params,
	children
}: {
	params: Promise<{ server_id: string }>;
}) {
	const { server_id } = await params;
	const [session, guild] = await Promise.all([
		auth(),
		prisma.guild.findUnique({ where: { id: server_id } })
	]);

	if (!session?.user) {
		redirect('/');
	}

	if (!guild) {
		redirect('/dashboard');
	}

	let hasManageServer = false;

	try {
		const account = await prisma.account.findFirst({
			where: { userId: session.user.id }
		});

		if (account?.access_token) {
			const resp = await fetch(
				`https://discord.com/api/v10/users/@me/guilds/${server_id}`,
				{
					headers: { Authorization: `Bearer ${account.access_token}` },
					next: { revalidate: 60 }
				}
			);
			if (resp.ok) {
				const data = await resp.json();
				const perms = Number(data.permissions ?? 0);
				hasManageServer =
					(perms & ADMINISTRATOR) !== 0 || (perms & MANAGE_GUILD) !== 0;
			}
		}
	} catch {
		// Permission check failed
	}

	return (
		<GuildPermissionsProvider
			hasManageServer={hasManageServer}
			hasModerateMembers={hasManageServer}
			hasDJRole={hasManageServer}
		>
			<div className="flex h-full">
				<Sidebar />
				<div className="flex-1 overflow-auto p-6">
					{children}
				</div>
			</div>
		</GuildPermissionsProvider>
	);
}
