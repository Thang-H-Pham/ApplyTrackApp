import type { RequestHandler } from './$types';

// POST: save a new application for the logged-in user
export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return Response.json({ message: 'Please log in' }, { status: 401 });
	}

	const data = (await request.json()) as { company?: unknown; role?: unknown };
	const company = data.company;
	const role = data.role;

	if (typeof company != 'string' || typeof role != 'string' || !company || !role) {
		return Response.json({ message: 'Company and role are required' }, { status: 400 });
	}

	const { data: newApplication, error } = await locals.supabase
		.from('applications')
		.insert({ company, role, user_id: locals.user.id })
		.select()
		.single<{ id: string }>();

	if (error) {
		return Response.json(
			{ message: 'Could not save your application. Please try again.' },
			{ status: 500 }
		);
	}

	return Response.json(newApplication, { status: 201 });
};

// GET: list the logged-in user's applications, newest first (RLS hides everyone else's)
export const GET: RequestHandler = async ({ locals }) => {
	if (!locals.user) {
		return Response.json({ message: 'Please log in' }, { status: 401 });
	}

	const { data: newList, error } = await locals.supabase
		.from('applications')
		.select()
		.order('created_at', { ascending: false });

	if (error) {
		return Response.json(
			{ message: 'Could not retrieve your applications. Please try again.' },
			{ status: 500 }
		);
	}

	return Response.json(newList, { status: 200 });
};
