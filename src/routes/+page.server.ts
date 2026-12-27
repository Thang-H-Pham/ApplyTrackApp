import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// Visitors see the public homepage; someone already logged in goes straight to their applications
export const load: PageServerLoad = ({ locals }) => {
	if (locals.user) {
		redirect(303, '/applications');
	}
};
