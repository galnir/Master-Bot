import { auth } from '@master-bot/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@master-bot/db';
import { GuildPermissionsProvider } from './permissions-context';

const MANAGE_GUILD = 0x20;
const ADMINISTRATOR = 0x8;
const MODERATE_MEMBERS = 0x4000000000;

export default async function GuildLayout({
	params,
	children
}: {
	params: Promise<{ server_id: string }>;
	children: React.ReactNode;
}) {
	const { server_id } = await params;
	const session = await auth();

	if (!session?.user) {
		redirect('/');
	}

	const guild = await prisma.guild.findUnique({
		where: {
			id: server_id,
			ownerId: session.user.discordId
		}
	});

	if (!guild) {
		redirect('/dashboard');
	}

	// Check user permissions in this guild via Discord API
	let hasManageServer = false;
	let hasDJRole = false;
	let hasModerateMembers = false;

	try {
		const account = await prisma.account.findFirst({
			where: { userId: session.user.id }
		});

		if (account?.access_token) {
			const resp = await fetch(
				`https://discord.com/api/v10/users/@me/guilds/${guild.id}`,
				{ headers: { Authorization: `Bearer ${account.access_token}` } }
			);
			if (resp.ok) {
				const data = await resp.json();
				const perms = Number(data.permissions ?? 0);
				hasManageServer = (perms & ADMINISTRATOR) !== 0 || (perms & MANAGE_GUILD) !== 0;
				hasModerateMembers = (perms & MODERATE_MEMBERS) !== 0 || hasManageServer;
			}
		}
	} catch {
		// Permission check failed — default to no elevated permissions
	}

	return (
		<GuildPermissionsProvider
			hasManageServer={hasManageServer}
			hasModerateMembers={hasModerateMembers}
			hasDJRole={hasManageServer}
		>
			{children}
		</GuildPermissionsProvider>
	);
}
