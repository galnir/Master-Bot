'use client';

import type { ComponentProps } from 'react';
import type { OAuthProviders } from '@master-bot/auth';
import { signIn, signOut } from 'next-auth/react';

export function SignIn({
	provider,
	...props
}: { provider: OAuthProviders } & ComponentProps<'button'>) {
	return (
		<button onClick={() => signIn(provider)} {...props} />
	);
}

export function SignOut(props: ComponentProps<'button'>) {
	return (
		<button onClick={() => signOut()} {...props} />
	);
}
