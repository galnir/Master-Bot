'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
	LayoutDashboard,
	MessageCircle,
	Settings,
	Music,
	BookOpen,
	HelpCircle,
	ArrowLeft,
	FileText,
	Mic
} from 'lucide-react';
import { useGuildPermissions } from './[server_id]/permissions-context';

const infoLinks = [
	{ href: 'commands-info', label: 'Command Info', icon: BookOpen },
	{ href: 'faq', label: 'FAQ', icon: HelpCircle }
];

const adminLinks = [
	{
		href: 'commands',
		label: 'Commands',
		icon: Settings,
		needsManageServer: true
	},
	{
		href: 'welcome-message',
		label: 'Welcome Message',
		icon: MessageCircle,
		needsManageServer: true
	},
	{
		href: 'hub',
		label: 'Voice Hub',
		icon: Mic,
		needsManageServer: true
	},
	{ href: 'queue', label: 'Music Queue', icon: Music, needsDJ: true }
];

export default function Sidebar() {
	const pathname = usePathname();
	const match = pathname.match(/^\/dashboard\/(\d+)/);
	const server_id = match?.[1] ?? '';
	const perms = useGuildPermissions();

	function isActive(href: string) {
		return pathname.includes(`/dashboard/${server_id}/${href}`);
	}

	return (
		<aside className="w-64 shrink-0 border-r border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex flex-col h-full">
			<div className="p-4 border-b border-slate-200 dark:border-slate-700">
				<Link
					href="/dashboard"
					className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
				>
					<ArrowLeft size={16} />
					All Servers
				</Link>
			</div>

			<nav className="flex-1 p-3 space-y-1">
				<Link
					href={`/dashboard/${server_id}`}
					className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
						pathname === `/dashboard/${server_id}`
							? 'bg-[#5865F2] text-white'
							: 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
					}`}
				>
					<LayoutDashboard size={18} />
					Overview
				</Link>

				<div className="pt-2 pb-1 px-3">
					<p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
						Reference
					</p>
				</div>

				{infoLinks.map(link => (
					<Link
						key={link.href}
						href={`/dashboard/${server_id}/${link.href}`}
						className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
							isActive(link.href)
								? 'bg-[#5865F2] text-white'
								: 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
						}`}
					>
						<link.icon size={18} />
						{link.label}
					</Link>
				))}

				<Link
					href="/dashboard/logs"
					className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
						pathname === '/dashboard/logs'
							? 'bg-[#5865F2] text-white'
							: 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
					}`}
				>
					<FileText size={18} />
					System Logs
				</Link>

				{(perms.hasManageServer || perms.hasDJRole) && (
					<>
						<div className="pt-4 pb-1 px-3">
							<p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
								Management
							</p>
						</div>
						{adminLinks.map(link => {
							if (link.needsManageServer && !perms.hasManageServer)
								return null;
							if (link.needsDJ && !perms.hasDJRole && !perms.hasManageServer)
								return null;
							return (
								<Link
									key={link.href}
									href={`/dashboard/${server_id}/${link.href}`}
									className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
										isActive(link.href)
											? 'bg-[#5865F2] text-white'
											: 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
									}`}
								>
									<link.icon size={18} />
									{link.label}
								</Link>
							);
						})}
					</>
				)}
			</nav>
		</aside>
	);
}
