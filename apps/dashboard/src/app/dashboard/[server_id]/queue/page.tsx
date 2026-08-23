import { auth } from '@master-bot/auth';
import { redirect } from 'next/navigation';
import QueueClient from './queue-client';

export default async function QueuePage({
	params
}: {
	params: Promise<{ server_id: string }>;
}) {
	const { server_id } = await params;
	const session = await auth();
	if (!session?.user) redirect('/');

	return (
		<QueueClient
			params={{ server_id }}
			userId={session.user.discordId ?? ''}
		/>
	);
}
