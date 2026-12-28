// Calls our own API from the browser. Returns null when it worked, or a message to show the user.
export async function sendRequest(
	method: 'POST' | 'PATCH' | 'DELETE',
	address: string,
	body?: unknown
): Promise<string | null> {
	try {
		const response = await fetch(address, {
			method,
			headers: { 'Content-Type': 'application/json' },
			body: body === undefined ? undefined : JSON.stringify(body)
		});
		if (response.ok) return null;
		const { message } = (await response.json()) as { message?: string };
		return message ?? 'Something went wrong. Please try again.';
	} catch {
		// fetch only throws when there was no usable answer, e.g. no internet
		return 'Could not reach ApplyTrack. Check your connection and try again.';
	}
}
