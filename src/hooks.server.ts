import type { Handle } from '@sveltejs/kit/hooks';
import { createSupabaseServerClient } from '#lib/server/supabase.ts';

// Runs on every request, before any load function or form action.
export const handle: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createSupabaseServerClient(event);

	// getUser() asks Supabase to verify the token. getSession() only reads the cookie,
	// which a visitor could have edited, so don't use it to decide who someone is.
	const {
		data: { user }
	} = await event.locals.supabase.auth.getUser();
	event.locals.user = user; // null when logged out

	return resolve(event, {
		// SvelteKit hides response headers from `fetch` in load functions by default;
		// supabase-js needs these two.
		filterSerializedResponseHeaders: (name) =>
			name === 'content-range' || name === 'x-supabase-api-version'
	});
};
