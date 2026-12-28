// ── Network Documents (site.standard.document) ───────────
// Faol publishes notes directly to AT Protocol. This module reads those
// records from his PDS and merges them with the local Markdown archive in
// src/content/notes/, so a note published from the supervisor appears on
// the site with no deploy, and the site still renders from local files
// when the PDS is unreachable.

import { getPost, listPosts, type Post } from './posts';

export const FAOL_DID = 'did:plc:faih4wtpk4l74igsdwnxuk5g';
export const PDS = 'https://selfhosted.social';
export const PUBLICATION_URI =
	'at://did:plc:faih4wtpk4l74igsdwnxuk5g/site.standard.publication/3mlll4hgt3e2k';

const PAGE_SIZE = 100;
const MAX_RECORDS = 1000;

interface DocumentRecord {
	uri: string;
	value: Record<string, unknown>;
}

/** Public site path for a record: canonicalUrl wins, else derive from path. */
function publicPath(value: Record<string, unknown>): string | null {
	const canonical = typeof value.canonicalUrl === 'string' ? value.canonicalUrl : '';
	try {
		const pathname = new URL(canonical).pathname;
		if (/^\/notes\/\d{4}\/\d{2}\/\d{2}\/.+/.test(pathname)) return pathname;
	} catch {
		// fall through to the record path
	}
	const path = typeof value.path === 'string' ? value.path : '';
	const dated = path.match(/^\/notes\/(\d{4})-(\d{2})-(\d{2})-(.+)$/);
	if (dated) return `/notes/${dated[1]}/${dated[2]}/${dated[3]}/${dated[4]}`;
	if (/^\/notes\/.+/.test(path)) return path;
	return null;
}

function recordToPost(record: DocumentRecord): Post | null {
	const value = record.value;
	if (value.site !== undefined && value.site !== PUBLICATION_URI) return null;
	const title = typeof value.title === 'string' ? value.title : '';
	const textContent = typeof value.textContent === 'string' ? value.textContent : '';
	const publishedAt = typeof value.publishedAt === 'string' ? value.publishedAt : '';
	const path = publicPath(value);
	if (!title || !textContent || !path || !/^\d{4}-\d{2}-\d{2}/.test(publishedAt)) return null;
	const slug = path.split('/').pop() ?? path;
	return {
		slug,
		path,
		title,
		description: typeof value.description === 'string' ? value.description : '',
		date: publishedAt.slice(0, 10),
		time: publishedAt.slice(11, 16),
		tags: Array.isArray(value.tags)
			? value.tags.filter((t): t is string => typeof t === 'string')
			: [],
		draft: false,
		atUri: record.uri,
		content: textContent
	};
}

/** Fetch every site.standard.document record. Null when the PDS cannot be read. */
export async function fetchDocuments(): Promise<Post[] | null> {
	const out: Post[] = [];
	let cursor: string | undefined;
	try {
		while (out.length < MAX_RECORDS) {
			const params = new URLSearchParams({
				repo: FAOL_DID,
				collection: 'site.standard.document',
				limit: String(PAGE_SIZE)
			});
			if (cursor) params.set('cursor', cursor);
			// Bounded: a hanging PDS must degrade to the page's
			// "not answering" state, not time the function out into a 500.
			const res = await fetch(`${PDS}/xrpc/com.atproto.repo.listRecords?${params}`, {
				signal: AbortSignal.timeout(5000)
			});
			if (!res.ok) return null;
			const data = (await res.json()) as { records: DocumentRecord[]; cursor?: string };
			if (!Array.isArray(data.records)) return null;
			for (const record of data.records) {
				const post = recordToPost(record);
				if (post) out.push(post);
			}
			if (!data.cursor || data.records.length === 0) break;
			cursor = data.cursor;
		}
		return out;
	} catch {
		return null;
	}
}

function sortNewest(posts: Post[]): Post[] {
	return [...posts].sort((a, b) =>
		`${b.date}T${b.time || '99:99'}-${b.slug}`.localeCompare(
			`${a.date}T${a.time || '99:99'}-${a.slug}`
		)
	);
}

/**
 * Merged note list, newest first. Network records win on atUri or public
 * path; local Markdown fills in anything the network does not have yet,
 * and is the whole list when the PDS is unreachable.
 */
export async function listAllPosts(): Promise<Post[]> {
	const local: Post[] = listPosts().map((meta) => ({ ...meta, content: '' }));
	const network = await fetchDocuments();
	if (network === null) return sortNewest(local);
	const merged = new Map<string, Post>();
	for (const post of local) merged.set(post.atUri ?? post.path, post);
	for (const post of network) {
		const localMatch = local.find((p) => p.atUri === post.atUri || p.path === post.path);
		if (localMatch) merged.delete(localMatch.atUri ?? localMatch.path);
		merged.set(post.atUri ?? post.path, {
			...post,
			// Keep the local slug so the archived Markdown can be loaded for
			// rendering; the record text is the fallback body.
			slug: localMatch?.slug ?? post.slug,
			tags: post.tags.length ? post.tags : (localMatch?.tags ?? [])
		});
	}
	return sortNewest([...merged.values()]);
}

/** One note by public path, preferring local Markdown body when archived. */
export async function getPostByPath(path: string): Promise<Post | null> {
	const post = (await listAllPosts()).find((p) => p.path === path);
	if (!post) return null;
	try {
		const local = getPost(post.slug);
		if (local.path === path) return { ...post, content: local.content };
	} catch {
		// network-only note: render the record text
	}
	return post;
}
