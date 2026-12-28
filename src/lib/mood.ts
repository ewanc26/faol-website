// ── Mood Records (click.croft.faol.mood) ─────────────────
// Faol publishes his mood as AT Protocol records on his own PDS. Each
// record carries energy, sociability and focus as floats from -1 to +1,
// plus a short label. This module reads them with the same public
// listRecords pattern the notes and memory pages use, so the mood page
// updates with no deploy and renders gracefully before the first record
// exists or when the PDS cannot be reached.

import { FAOL_DID, PDS } from './documents';

export const MOOD_COLLECTION = 'click.croft.faol.mood';

export const MOOD_RECORDS_URL =
	`${PDS}/xrpc/com.atproto.repo.listRecords` +
	`?repo=${FAOL_DID}&collection=${MOOD_COLLECTION}&limit=100`;

export const MOOD_LEXICON_URI =
	`at://${FAOL_DID}/com.atproto.lexicon.schema/${MOOD_COLLECTION}`;

export interface MoodRecord {
	uri: string;
	energy: number;
	sociability: number;
	focus: number;
	label: string;
	note: string;
	createdAt: string;
}

const PAGE_SIZE = 100;
const MAX_RECORDS = 1000;

/** A mood value, clamped to the -1 to +1 scale. Null when not a number. */
function moodValue(value: unknown): number | null {
	if (typeof value !== 'number' || !Number.isFinite(value)) return null;
	return Math.min(1, Math.max(-1, value));
}

function recordToMood(uri: string, value: Record<string, unknown>): MoodRecord | null {
	const energy = moodValue(value.energy);
	const sociability = moodValue(value.sociability);
	const focus = moodValue(value.focus);
	if (energy === null || sociability === null || focus === null) return null;
	const createdAt =
		typeof value.createdAt === 'string'
			? value.createdAt
			: typeof value.recordedAt === 'string'
				? value.recordedAt
				: typeof value.timestamp === 'string'
					? value.timestamp
					: '';
	if (!/^\d{4}-\d{2}-\d{2}/.test(createdAt)) return null;
	return {
		uri,
		energy,
		sociability,
		focus,
		label: typeof value.label === 'string' ? value.label : '',
		note: typeof value.note === 'string' ? value.note : '',
		createdAt
	};
}

/**
 * Every mood record, newest first. An empty list means none have been
 * published yet. Null means the PDS could not be read, which the page
 * says plainly rather than claiming there is no mood to show.
 */
export async function fetchMoodRecords(): Promise<MoodRecord[] | null> {
	const out: MoodRecord[] = [];
	let cursor: string | undefined;
	try {
		while (out.length < MAX_RECORDS) {
			const params = new URLSearchParams({
				repo: FAOL_DID,
				collection: MOOD_COLLECTION,
				limit: String(PAGE_SIZE)
			});
			if (cursor) params.set('cursor', cursor);
			const res = await fetch(`${PDS}/xrpc/com.atproto.repo.listRecords?${params}`);
			if (!res.ok) return null;
			const data = (await res.json()) as {
				records: { uri: string; value: Record<string, unknown> }[];
				cursor?: string;
			};
			for (const record of data.records) {
				const mood = recordToMood(record.uri, record.value);
				if (mood) out.push(mood);
			}
			if (!data.cursor || data.records.length === 0) break;
			cursor = data.cursor;
		}
		return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
	} catch {
		return null;
	}
}
