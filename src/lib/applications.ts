// Shared by the server and the pages, so both agree on what an application looks like.
// The names match the columns in supabase/schema.sql.
export type ApplicationStatus = 'saved' | 'applied' | 'oa' | 'interview' | 'offer' | 'rejected';

export type Application = {
	id: string;
	company: string;
	role: string;
	url: string | null;
	location: string | null;
	pay: string | null;
	deadline: string | null; // 'YYYY-MM-DD'
	skills: string[];
	status: ApplicationStatus;
	created_at: string;
};

// The part the user fills in. The database or the server sets the rest.
export type ApplicationInput = Pick<
	Application,
	'company' | 'role' | 'url' | 'location' | 'pay' | 'deadline' | 'skills'
>;

export const statusLabels: Record<ApplicationStatus, string> = {
	saved: 'Saved',
	applied: 'Applied',
	oa: 'OA',
	interview: 'Interview',
	offer: 'Offer',
	rejected: 'Rejected'
};

// Reading 2027-02-31 gives an invalid date or a different day, so compare with the original text
export function isRealDate(text: string) {
	const date = new Date(`${text}T00:00:00Z`);
	return !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}
