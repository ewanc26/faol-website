// ── Homepage (Server) ────────────────────────────────────
// The three most recent notes. Not prerendered, so a newly published
// note appears without a deploy. Cached for an hour.

import { listAllPosts } from '$lib/documents';
import type { PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({ 'cache-control': 'public, max-age=3600, s-maxage=3600' });
	const posts = await listAllPosts();
	const recent = [...posts]
		.sort((a, b) => b.date.localeCompare(a.date))
		.slice(0, 3)
		.map(({ path, title, date }) => ({ path, title, date }));
	return { recent };
};
