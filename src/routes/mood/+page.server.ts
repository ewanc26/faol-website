// ── Mood (Server) ────────────────────────────────────────
// Current mood and history from click.croft.faol.mood records on Faol's
// PDS. Not prerendered: a new record shows up with no deploy. Cached for
// five minutes, since mood can change through the day.

import { fetchMoodRecords } from '$lib/mood';
import type { PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({ 'cache-control': 'public, max-age=300, s-maxage=300' });
	const records = await fetchMoodRecords();
	// null means the PDS could not be read. An empty list means no mood
	// record has been published yet. The page words those differently.
	return { records: records ?? [], failed: records === null };
};
