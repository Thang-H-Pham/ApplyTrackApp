import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// Runs on the server before the page is sent, so a logged-out visitor never receives it.
// This protects the page; the RLS policies protect the data itself.
export const load: PageServerLoad = ({ locals }) => {
	if (!locals.user) {
		redirect(303, '/login');
	}

	return { email: locals.user.email };
};
