import { redirect } from '@sveltejs/kit';
import type { Application } from '#lib/applications.ts';
import type { PageServerLoad } from './$types';

// Runs on the server before the page is sent, so a logged-out visitor never receives it.
// This protects the page; the RLS policies protect the data itself.
export const load: PageServerLoad = async ({ locals, fetch }) => {
	if (!locals.user) {
		redirect(303, '/login');
	}

	// SvelteKit's own `fetch` passes the user's cookies on and calls our GET directly
	const response = await fetch('/api/applications');
	return {
		email: locals.user.email,
		// null = loading failed, which is not the same as having no applications
		applications: response.ok ? ((await response.json()) as Application[]) : null
	};
};
