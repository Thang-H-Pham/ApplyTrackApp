import type { RequestHandler } from './$types';

// DELETE: delete one application by its id (RLS makes other users' rows look missing)
export const DELETE: RequestHandler = async ({ params, locals }) => {
	// 1. Not logged in? Answer 401
	if (!locals.user) {
		return Response.json({ message: 'Please log in' }, { status: 401 });
	}
	// 2. Delete the row with this id. Error? Answer 500
	const { data: deletedRow, error } = await locals.supabase
		.from('applications')
		.delete()
		.eq('id', params.id)
		.select();
	if (error) {
		return Response.json(
			{ message: 'Could not delete your application. Please try again.' },
			{ status: 500 }
		);
	}
	// 3. Nothing was deleted? Answer 404
	if (deletedRow.length === 0) {
		return Response.json({ message: 'Application not found' }, { status: 404 });
	}
	// 4. Answer 200 with the deleted row
	return Response.json(deletedRow[0], { status: 200 });
};
