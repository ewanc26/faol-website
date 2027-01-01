// ── Mood Records (click.croft.faol.mood) ─────────────────
// Faol publishes his mood as AT Protocol records on his own PDS. AT
// Protocol has no floats, so energy, sociability and focus are scaled
// integers from -1000 to +1000 with a scale of 1000, plus a short label
// and an optional dayKind. This module divides by the scale to display
// -1 to +1. It reads records with the same public listRecords pattern
// the notes and memory pages use, so the mood page updates with no
// deploy and renders gracefully before the first record exists or when
// the PDS cannot be reached.

import { FAOL_DID, PDS } from './faol';

export const MOOD_COLLECTION = 'click.croft.faol.mood';

export const MOOD_RECORDS_URL =
	`${PDS}/xrpc/com.atproto.repo.listRecords` +
	`?repo=${FAOL_DID}&collection=${MOOD_COLLECTION}&limit=100`;

export const MOOD_LEXICON_URI = `at://${FAOL_DID}/com.atproto.lexicon.schema/${MOOD_COLLECTION}`;

export const FEELINGS = [
	'warmth',
	'hurt',
	'curiosity',
	'loneliness',
	'satisfaction',
	'frustration'
] as const;

export interface Feeling {
	name: (typeof FEELINGS)[number];
	/** 0 to 1, already divided by the record scale. */
	level: number;
}

export interface MoodRecord {
	uri: string;
	/** Display values, already divided by the record scale: -1 to +1. */
	energy: number;
	sociability: number;
	focus: number;
	label: string;
	dayKind: string;
	/** Empty for records from before feelings were kept. */
	feelings: Feeling[];
	note: string;
	createdAt: string;
}

/**
 * A mood-based heart rate, in beats per minute. It is derived from energy
 * only: 60 at neutral, 80 at fully energetic, 40 at fully flat. It is a
 * reading of mood, not a measurement of any heartbeat.
 */
export function moodBpm(energy: number): number {
	return Math.round(60 + 20 * Math.min(1, Math.max(-1, energy)));
}

const PAGE_SIZE = 100;
const MAX_RECORDS = 1000;

/**
 * A mood value on the -1 to +1 display scale. Records store scaled
 * integers (-1000 to +1000, scale 1000), so divide by the record scale,
 * falling back to 1000. A value already within -1 to +1 is taken as
 * display-ready. The result is clamped either way. Null when not a number.
 */
function moodValue(value: unknown, scale: number): number | null {
	if (typeof value !== 'number' || !Number.isFinite(value)) return null;
	const display = Math.abs(value) > 1 ? value / scale : value;
	return Math.min(1, Math.max(-1, display));
}

function recordToMood(uri: string, value: Record<string, unknown>): MoodRecord | null {
	const scale =
		typeof value.scale === 'number' && Number.isFinite(value.scale) && value.scale > 0
			? value.scale
			: 1000;
	const energy = moodValue(value.energy, scale);
	const sociability = moodValue(value.sociability, scale);
	const focus = moodValue(value.focus, scale);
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
		dayKind: typeof value.dayKind === 'string' ? value.dayKind : '',
		feelings: FEELINGS.flatMap((name) => {
			const raw = value[name];
			return typeof raw === 'number' && Number.isFinite(raw)
				? [{ name, level: Math.min(1, Math.max(0, raw / scale)) }]
				: [];
		}),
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
			// Bounded: a hanging PDS must degrade to the page's
			// "not answering" state, not time the function out into a 500.
			const res = await fetch(`${PDS}/xrpc/com.atproto.repo.listRecords?${params}`, {
				signal: AbortSignal.timeout(5000)
			});
			if (!res.ok) return null;
			const data = (await res.json()) as {
				records: { uri: string; value: Record<string, unknown> }[];
				cursor?: string;
			};
			if (!Array.isArray(data.records)) return null;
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
