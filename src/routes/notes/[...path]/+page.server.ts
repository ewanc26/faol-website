// ── Post Detail (Server) ─────────────────────────────────
// Loads the matched note from the merged local + network list and renders
// its Markdown (or record text) to HTML. Not prerendered, so a note
// published directly to AT Protocol resolves without a deploy.

import { getPostByPath } from '$lib/documents';
import { renderMarkdown } from '$lib/markdown';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = async ({ params, setHeaders }) => {
	setHeaders({ 'cache-control': 'public, max-age=3600, s-maxage=3600' });
	const post = await getPostByPath(`/notes/${params.path}`);
	if (!post) error(404, 'not found');
	const { html, toc } = await renderMarkdown(post.content);
	const { content: _content, ...meta } = post;
	return { post: meta, html, toc };
};
