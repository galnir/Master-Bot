import { auth } from '@master-bot/auth';
import { redirect } from 'next/navigation';
import QueueClient from './queue-client';

export default async function QueuePage({
	params
}: {
	params: { server_id: string };
}) {
	const session = await auth();
	if (!session?.user) redirect('/');

	return (
		<QueueClient
			params={params}
			userId={session.user.discordId ?? ''}
		/>
	);
}
