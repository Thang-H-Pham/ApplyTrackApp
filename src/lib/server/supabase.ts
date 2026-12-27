import { createServerClient } from '@supabase/ssr';
import type { RequestEvent } from '@sveltejs/kit';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$app/env/public';

// Creates a Supabase client for ONE request. Never share it between requests:
// it carries that visitor's session, which is what auth.uid() reads in the RLS policies.
export function createSupabaseServerClient(event: RequestEvent) {
	return createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
		cookies: {
			// Read the session from the cookies the browser sent
			getAll: () => event.cookies.getAll(),
			// Write the session back after a login, a logout or a token refresh
			setAll: (cookiesToSet, headers) => {
				for (const { name, value, options } of cookiesToSet) {
					event.cookies.set(name, value, { ...options, path: '/' });
				}
				// "Don't cache" headers, so a CDN can't serve one user's session to another
				event.setHeaders(headers);
			}
		}
	});
}
