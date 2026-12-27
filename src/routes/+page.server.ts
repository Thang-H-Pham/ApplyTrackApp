import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// The home page has no content of its own yet: it sends people to the right place
export const load: PageServerLoad = ({ locals }) => {
	redirect(303, locals.user ? '/applications' : '/login');
};
