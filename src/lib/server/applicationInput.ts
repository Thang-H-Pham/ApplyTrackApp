import type { ApplicationInput } from '#lib/applications.ts';

// Either the checked values, or a message saying what is wrong
type Result =
	{ values: Partial<ApplicationInput>; message: null } | { values: null; message: string };

const problem = (message: string): Result => ({ values: null, message });

const labels = {
	company: 'Company',
	role: 'Role',
	url: 'Link',
	location: 'Location',
	pay: 'Pay',
	deadline: 'Deadline'
};
const textFields = Object.keys(labels) as (keyof typeof labels)[];

// Used by POST and PATCH. Only the fields listed here are ever copied, so extra ones
// such as user_id or status are ignored. Fields that were not sent are left out,
// which lets PATCH change one field without touching the others.
export async function readApplicationInput(request: Request): Promise<Result> {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return problem('The data must be valid JSON');
	}
	if (typeof body != 'object' || body === null || Array.isArray(body)) {
		return problem('The data must be a JSON object');
	}

	const data = body as Record<string, unknown>;
	const values: Partial<ApplicationInput> = {};

	for (const field of textFields) {
		const value = data[field];
		if (value === undefined) continue;
		if (value !== null && typeof value != 'string') return problem(`${labels[field]} must be text`);

		const text = value?.trim() || null; // an empty box is saved as NULL
		if (text && text.length > (field === 'url' ? 2000 : 200)) {
			return problem(`${labels[field]} is too long`);
		}

		if (field === 'company' || field === 'role') {
			if (!text) return problem('Company and role are required');
			values[field] = text;
		} else {
			values[field] = text;
		}
	}

	if (values.url && !isWebLink(values.url)) {
		return problem('Link must start with http:// or https://');
	}
	if (values.deadline && !isRealDate(values.deadline)) {
		return problem('Deadline must be a real date');
	}

	if (data.skills !== undefined) {
		const skills = data.skills;
		if (!Array.isArray(skills) || !skills.every((skill) => typeof skill == 'string')) {
			return problem('Skills must be a list of text');
		}
		// Set removes duplicates, filter removes empty ones
		values.skills = [...new Set(skills.map((skill) => skill.trim()).filter(Boolean))];
		if (values.skills.length > 50 || values.skills.some((skill) => skill.length > 100)) {
			return problem('Too many skills, or one is too long');
		}
	}

	return { values, message: null };
}

// The list shows this as a clickable link, so block things like "javascript:..."
function isWebLink(text: string) {
	return URL.canParse(text) && ['http:', 'https:'].includes(new URL(text).protocol);
}

// Reading 2027-02-31 gives an invalid date or a different day, so compare with the original text
function isRealDate(text: string) {
	const date = new Date(`${text}T00:00:00Z`);
	return !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}
