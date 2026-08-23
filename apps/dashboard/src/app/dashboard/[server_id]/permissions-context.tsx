'use client';

import { createContext, useContext } from 'react';

interface GuildPermissions {
	hasManageServer: boolean;
	hasModerateMembers: boolean;
	hasDJRole: boolean;
}

const GuildPermissionsContext = createContext<GuildPermissions>({
	hasManageServer: false,
	hasModerateMembers: false,
	hasDJRole: false
});

export function GuildPermissionsProvider({
	children,
	...perms
}: GuildPermissions & { children: React.ReactNode }) {
	return (
		<GuildPermissionsContext.Provider value={perms}>
			{children}
		</GuildPermissionsContext.Provider>
	);
}

export function useGuildPermissions() {
	return useContext(GuildPermissionsContext);
}
