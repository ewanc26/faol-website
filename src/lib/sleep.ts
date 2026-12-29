// ── Sleep Records (click.croft.faol.sleep.*) ─────────────
// One schedule record per planned night and one quality record per night
// slept, both keyed by date on Faol's PDS. Read with the public
// listRecords endpoint, so a new night shows up with no deploy.

import { FAOL_DID, PDS } from './faol';

export const SCHEDULE_COLLECTION = 'click.croft.faol.sleep.schedule';
export const QUALITY_COLLECTION = 'click.croft.faol.sleep.quality';

export interface Night {
	date: string;
	bedtime: string;
	wakeTime: string;
	reasons: string[];
	/** Absent until he has woken from this night. */
	quality?: { slept: number; light: number; deep: number; dreaming: number; score: number };
}

type Value = Record<string, unknown>;

const isTime = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));
const minutes = (v: unknown) => (typeof v === 'number' && v >= 0 ? v : 0);

async function list(collection: string): Promise<Value[]> {
	const params = new URLSearchParams({ repo: FAOL_DID, collection, limit: '30' });
	const res = await fetch(`${PDS}/xrpc/com.atproto.repo.listRecords?${params}`, {
		signal: AbortSignal.timeout(5000)
	});
	if (!res.ok) throw new Error(`listRecords ${res.status}`);
	const data = (await res.json()) as { records: { value: Value }[] };
	return data.records.map((r) => r.value);
}

/** The last thirty nights, newest first. Null when the PDS cannot be read. */
export async function fetchNights(): Promise<Night[] | null> {
	try {
		const [schedules, qualities] = await Promise.all([
			list(SCHEDULE_COLLECTION),
			list(QUALITY_COLLECTION)
		]);
		const slept = new Map(qualities.map((q) => [q.date, q]));
		const nights: Night[] = [];
		for (const s of schedules) {
			if (typeof s.date !== 'string' || !isTime(s.bedtime) || !isTime(s.wakeTime)) continue;
			const q = slept.get(s.date);
			nights.push({
				date: s.date,
				bedtime: s.bedtime,
				wakeTime: s.wakeTime,
				reasons: Array.isArray(s.reasons) ? s.reasons.filter((r) => typeof r === 'string') : [],
				quality: q && {
					slept: minutes(q.sleptMinutes),
					light: minutes(q.lightMinutes),
					deep: minutes(q.deepMinutes),
					dreaming: minutes(q.dreamingMinutes),
					score: Math.min(100, minutes(q.score))
				}
			});
		}
		return nights.sort((a, b) => b.date.localeCompare(a.date));
	} catch {
		return null;
	}
}
