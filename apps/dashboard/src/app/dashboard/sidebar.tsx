'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageCircle, ChevronRightSquare, Music, BookOpen, HelpCircle } from 'lucide-react';
import Logo from '~/components/logo';
import { useGuildPermissions } from './[server_id]/permissions-context';

const infoLinks = [
	{ href: 'commands-info', label: 'Command Info', icon: BookOpen },
	{ href: 'faq', label: 'FAQ', icon: HelpCircle }
];

const adminLinks = [
	{ href: 'commands', label: 'Commands', icon: ChevronRightSquare, needsManageServer: true },
	{ href: 'welcome-message', label: 'Welcome Message', icon: MessageCircle, needsManageServer: true },
	{ href: 'queue', label: 'Queue', icon: Music, needsDJ: true }
];

export default function Sidebar() {
	const pathname = usePathname();
	const match = pathname.match(/^\/dashboard\/(\d+)\//);
	const server_id = match?.[1];
	const perms = useGuildPermissions();

	return (
		<aside className="flex flex-col items-center gap-10">
			<Link href={server_id ? `/dashboard/${server_id}` : '/dashboard'}>
				<Logo size="medium" />
			</Link>
			<div className="flex flex-col gap-6">
				{server_id ? (
					<>
						{infoLinks.map(link => (
							<Link
								key={link.href}
								className="flex gap-4 text-white"
								href={`/dashboard/${server_id}/${link.href}`}
							>
								<link.icon size={24} />
								<p className="text-xl">{link.label}</p>
							</Link>
						))}
						{(perms.hasManageServer || perms.hasDJRole) && (
							<>
								<hr className="border-slate-600" />
								{adminLinks.map(link => {
									if (link.needsManageServer && !perms.hasManageServer) return null;
									if (link.needsDJ && !perms.hasDJRole && !perms.hasManageServer) return null;
									return (
										<Link
											key={link.href}
											className="flex gap-4 text-white"
											href={`/dashboard/${server_id}/${link.href}`}
										>
											<link.icon size={24} />
											<p className="text-xl">{link.label}</p>
										</Link>
									);
								})}
							</>
						)}
					</>
				) : (
					<Link className="flex gap-4 text-white" href="/dashboard">
						<ChevronRightSquare size={24} />
						<p className="text-xl">Select Server</p>
					</Link>
				)}
			</div>
		</aside>
	);
}
