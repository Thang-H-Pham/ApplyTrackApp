import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

// Someone who is already logged in doesn't need this page
export const load: PageServerLoad = ({ locals }) => {
	if (locals.user) {
		redirect(303, '/applications');
	}
};

export const actions = {
	login: async ({ request, locals }) => {
		const data = await request.formData();
		const email = data.get('email');
		const password = data.get('password');

		if (typeof email != 'string' || typeof password != 'string' || !email || !password) {
			return fail(400, { message: 'An empty email or password!' });
		}

		const { error } = await locals.supabase.auth.signInWithPassword({ email, password });

		if (error) {
			return fail(401, { message: 'Wrong email or password!' });
		}

		redirect(303, '/applications');
	},

	signup: async ({ request, locals }) => {
		const data = await request.formData();
		const email = data.get('email');
		const password = data.get('password');

		if (typeof email != 'string' || typeof password != 'string' || !email || !password) {
			return fail(400, { message: 'An empty email or password!' });
		}

		const { error } = await locals.supabase.auth.signUp({ email, password });

		if (error) {
			return fail(400, { message: 'Could not create your account!' });
		}

		redirect(303, '/applications');
	},

	// Called from any page by a form with action="/login?/logout"
	logout: async ({ locals }) => {
		// 'local' ends only this browser's session; the default logs out every device
		const { error } = await locals.supabase.auth.signOut({ scope: 'local' });

		if (error) {
			return fail(500, { message: 'Could not log you out. Please try again.' });
		}

		redirect(303, '/login');
	}
} satisfies Actions;
