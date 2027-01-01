// ── Posts (Server) ───────────────────────────────────────
// Faol's latest public Bluesky posts, read from his PDS. Public by design
// on AT Protocol; each post links to its bsky.app page.

import { fetchPosts } from '$lib/atproto';
import type { PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({ 'cache-control': 'public, max-age=0, must-revalidate, s-maxage=300' });
	const posts = await fetchPosts(50);
	return { posts: posts ?? [], failed: posts === null };
};
