import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

/**
 * The current Supabase session: `undefined` while it is still being loaded,
 * `null` when signed out. When the user changes (signing in to another
 * account, or signing out), the TanStack Query cache is emptied, so no data
 * of the previous user stays in memory.
 */
export function useSession(): Session | null | undefined {
	const queryClient = useQueryClient();
	const [session, setSession] = useState<Session | null | undefined>(undefined);

	useEffect(() => {
		// The user of the last event; undefined until the first one arrives.
		// A plain variable is enough: it is only read inside this subscription.
		let userId: string | null | undefined;

		// Fires once right away with the stored session (INITIAL_SESSION),
		// then again on every sign-in, sign-out, user update and token refresh.
		const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
			const newUserId = newSession?.user.id ?? null;
			if (userId !== undefined && newUserId !== userId) queryClient.clear();
			userId = newUserId;
			setSession(newSession);
		});
		return () => data.subscription.unsubscribe();
	}, [queryClient]);

	return session;
}
