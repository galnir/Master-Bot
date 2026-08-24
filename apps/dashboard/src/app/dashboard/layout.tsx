import { auth } from '@master-bot/auth';
import { redirect } from 'next/navigation';
import HeaderButtons from '~/components/header-buttons';

export default async function DashboardLayout({
	children
}: {
	children: React.ReactNode;
}) {
	const session = await auth();

	if (!session?.user) {
		redirect('/');
	}

	return (
		<div className="flex h-screen flex-col">
			<header className="flex items-center justify-between px-6 py-3 border-b border-slate-200 dark:border-slate-700 shrink-0">
				<h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">
					Master Bot
				</h2>
				<HeaderButtons />
			</header>
			<main className="flex-1 overflow-auto">
				{children}
			</main>
		</div>
	);
}
