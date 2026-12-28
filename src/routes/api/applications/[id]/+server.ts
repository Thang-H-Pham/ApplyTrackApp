import { readApplicationInput } from '#lib/server/applicationInput.ts';
import type { RequestHandler } from './$types';

// PATCH: change one application. Only the fields that were sent are updated.
export const PATCH: RequestHandler = async ({ params, request, locals }) => {
	// 1. Not logged in? Answer 401
	if (!locals.user) {
		return Response.json({ message: 'Please log in' }, { status: 401 });
	}
	// 2. Read and check the data. Something wrong, or nothing to change? Answer 400
	const { values, message } = await readApplicationInput(request);
	if (!values) {
		return Response.json({ message }, { status: 400 });
	}
	if (Object.keys(values).length === 0) {
		return Response.json({ message: 'Nothing to update' }, { status: 400 });
	}
	// 3. Update the row with this id. Error? Answer 500
	const { data: updatedRows, error } = await locals.supabase
		.from('applications')
		.update(values)
		.eq('id', params.id)
		.select();
	if (error) {
		return Response.json(
			{ message: 'Could not update your application. Please try again.' },
			{ status: 500 }
		);
	}
	// 4. No row had this id? Answer 404
	if (updatedRows.length === 0) {
		return Response.json({ message: 'Application not found' }, { status: 404 });
	}
	// 5. Answer 200 with the updated row
	return Response.json(updatedRows[0], { status: 200 });
};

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
