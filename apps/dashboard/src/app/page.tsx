import { auth } from '@master-bot/auth';
import { redirect } from 'next/navigation';
import Logo from '~/components/logo';
import { SignIn } from '~/components/auth';

export default async function HomePage() {
	let session = null;
	try {
		session = await auth();
	} catch {
		session = null;
	}

	if (session?.user) {
		redirect('/dashboard');
	}

	return (
		<div className="min-h-screen flex flex-col items-center justify-center gap-12">
			<Logo size="large" />
			<p className="text-xl text-slate-400 max-w-lg text-center">
				A fully-featured Discord bot with music, moderation, Twitch alerts, and more.
				Manage your servers from a single dashboard.
			</p>
			<SignIn
				provider="discord"
				className="rounded-full bg-[#5865F2] px-8 py-4 text-lg font-semibold text-white no-underline transition hover:bg-[#4752C4] hover:shadow-lg hover:shadow-[#5865F2]/25"
			>
				Sign in with Discord
			</SignIn>
		</div>
	);
}
