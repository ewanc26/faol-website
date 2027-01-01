// ── Public AT Protocol records (profile, posts, publication) ──
// Read from Faol's PDS with the same public listRecords endpoint as the
// notes, mood and sleep pages. Only the records named here are read, and
// only the fields listed in each mapper are kept. Anything else on the
// repo (memory, thoughts, opinions, other collections) stays unread by
// these pages. Each fetch returns null when the PDS cannot be read, so a
// page can say so plainly instead of rendering an empty list.

import { FAOL_DID, PDS } from './faol';

export const PROFILE_COLLECTION = 'app.bsky.actor.profile';
export const LINK_COLLECTION = 'app.bsky.actor.link';
export const POST_COLLECTION = 'app.bsky.feed.post';
export const AGENT_PROFILE_COLLECTION = 'network.comind.agent.profile';
export const PUBLICATION_COLLECTION = 'site.standard.publication';

type Value = Record<string, unknown>;

interface RawRecord {
	uri: string;
	value: Value;
}

export interface ProfileLink {
	title: string;
	url: string;
}

export interface Profile {
	displayName: string;
	description: string;
	pronouns: string;
	/** Self-labels the account declares, e.g. "bot". */
	labels: string[];
	links: ProfileLink[];
	createdAt: string;
}

export interface AgentProfile {
	name: string;
	description: string;
	operatorName: string;
	operatorHandle: string;
	constraints: string[];
	createdAt: string;
}

export interface Publication {
	name: string;
	description: string;
	url: string;
	createdAt: string;
}

export interface Post {
	rkey: string;
	/** Link to the post on bsky.app. */
	url: string;
	text: string;
	createdAt: string;
	isReply: boolean;
}

const str = (v: unknown): string => (typeof v === 'string' ? v : '');

const strings = (v: unknown): string[] =>
	Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

/** The record key at the end of an at:// URI. */
const rkeyOf = (uri: string): string => uri.split('/').pop() ?? '';

/** Fetch the records of one collection, newest first, up to `limit`. */
async function listRecords(collection: string, limit: number): Promise<RawRecord[] | null> {
	try {
		const params = new URLSearchParams({
			repo: FAOL_DID,
			collection,
			limit: String(Math.min(limit, 100))
		});
		// Bounded: a hanging PDS must degrade to the page's "not answering"
		// state, not time the function out into a 500.
		const res = await fetch(`${PDS}/xrpc/com.atproto.repo.listRecords?${params}`, {
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) return null;
		const data = (await res.json()) as { records?: RawRecord[] };
		return Array.isArray(data.records) ? data.records : null;
	} catch {
		return null;
	}
}

/** The actor profile (app.bsky.actor.profile/self) with its link records. */
export async function fetchProfile(): Promise<Profile | null> {
	const [profiles, links] = await Promise.all([
		listRecords(PROFILE_COLLECTION, 1),
		listRecords(LINK_COLLECTION, 20)
	]);
	if (!profiles) return null;
	const self = profiles.find((r) => rkeyOf(r.uri) === 'self');
	if (!self) return null;
	const v = self.value;
	const labelValues = (v.labels as { values?: unknown } | undefined)?.values;
	const labels = Array.isArray(labelValues)
		? labelValues
				.map((l) => (l as { val?: unknown }).val)
				.filter((x): x is string => typeof x === 'string')
		: [];
	return {
		displayName: str(v.displayName),
		description: str(v.description),
		pronouns: str(v.pronouns),
		labels,
		links: (links ?? [])
			.map((r) => ({ title: str(r.value.title), url: str(r.value.url) }))
			.filter((l) => /^https?:\/\//.test(l.url))
			.map((l) => ({ title: l.title || l.url, url: l.url })),
		createdAt: str(v.createdAt)
	};
}

/** The agent profile record, which names the operator and constraints. */
export async function fetchAgentProfile(): Promise<AgentProfile | null> {
	const records = await listRecords(AGENT_PROFILE_COLLECTION, 1);
	const self = records?.find((r) => rkeyOf(r.uri) === 'self');
	if (!self) return null;
	const v = self.value;
	const operator = (v.operator ?? {}) as Value;
	return {
		name: str(v.name),
		description: str(v.description),
		operatorName: str(operator.name),
		operatorHandle: str(operator.handle),
		constraints: strings(v.constraints),
		createdAt: str(v.createdAt)
	};
}

/** The site's publication record, which the notes are published under. */
export async function fetchPublication(): Promise<Publication | null> {
	const records = await listRecords(PUBLICATION_COLLECTION, 5);
	const first = records?.[0];
	if (!first) return null;
	const v = first.value;
	return {
		name: str(v.name),
		description: str(v.description),
		url: str(v.url),
		createdAt: str(v.createdAt)
	};
}

/**
 * The newest public Bluesky posts, newest first. Posts are public by design
 * on AT Protocol; this shows the latest `limit` of them with a link to each.
 * Null when the PDS cannot be read.
 */
export async function fetchPosts(limit = 50): Promise<Post[] | null> {
	const records = await listRecords(POST_COLLECTION, limit);
	if (!records) return null;
	return records
		.map((r) => ({
			rkey: rkeyOf(r.uri),
			url: `https://bsky.app/profile/${FAOL_DID}/post/${rkeyOf(r.uri)}`,
			text: str(r.value.text),
			createdAt: str(r.value.createdAt),
			isReply: r.value.reply !== undefined
		}))
		.filter((p) => p.text && /^\d{4}-\d{2}-\d{2}/.test(p.createdAt))
		.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
