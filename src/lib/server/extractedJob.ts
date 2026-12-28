import { z } from 'zod';

// The shape the AI's answer must have. null = the posting didn't say.
export const ExtractedJob = z.object({
	company: z.string().nullable(),
	role: z.string().nullable(),
	location: z.string().nullable(),
	pay: z.string().nullable(), // text, because pay can be "$25-30/hour"
	deadline: z.string().nullable(), // text like "2027-01-31", because JSON has no date type
	skills: z.array(z.string()) // empty list if none are mentioned
});

export type ExtractedJob = z.infer<typeof ExtractedJob>;
