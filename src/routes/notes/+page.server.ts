// ── Notes Index (Server) ─────────────────────────────────
// Merged local + network notes. Not prerendered: notes Faol publishes
// directly to AT Protocol appear without a deploy. Cached for an hour.

import { listAllPosts } from '$lib/documents';
import type { PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({ 'cache-control': 'public, max-age=3600, s-maxage=3600' });
	const posts = (await listAllPosts()).map(({ content: _content, ...meta }) => meta);
	return { posts };
};
