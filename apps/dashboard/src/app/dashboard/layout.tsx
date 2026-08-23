import { auth } from '@master-bot/auth';
import { redirect } from 'next/navigation';
import Sidebar from './sidebar';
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
		<div className="flex h-screen">
			<section className="border-r border-slate-600 px-6 py-4">
				<Sidebar />
			</section>
			<section className="flex-1 flex flex-col">
				<header className="flex justify-end px-6 py-4">
					<HeaderButtons />
				</header>
				<main className="dark:bg-slate-800 bg-slate-300 flex-1 p-6 overflow-auto">
					{children}
				</main>
			</section>
		</div>
	);
}
