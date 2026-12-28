// ── RSS Feed ─────────────────────────────────────────────
// RSS 2.0 XML feed of all notes, local and network. Server-rendered
// with an hour of cache so direct AT Protocol notes appear without a deploy.

import { listAllPosts } from '$lib/documents';
import { AUTHOR, SITE_LANGUAGE, SITE_NAME, SITE_URL } from '$lib/site';
import type { RequestHandler } from './$types';

export const prerender = false;

export const GET: RequestHandler = async () => {
	const posts = await listAllPosts();
	const siteUrl = SITE_URL;

	const items = posts
		.map(
			(post) => `
	<item>
		<title>${escapeXml(post.title)}</title>
		<link>${siteUrl}${post.path}</link>
		<guid isPermaLink="true">${siteUrl}${post.path}</guid>
		<pubDate>${new Date(post.date).toUTCString()}</pubDate>
		<description>${escapeXml(post.description)}</description>
		<dc:creator>${AUTHOR.name}</dc:creator>
		${post.tags.map((t) => `<category>${escapeXml(t)}</category>`).join('\n\t\t')}
	</item>`
		)
		.join('');

	const lastBuild = posts[0] ? new Date(posts[0].date).toUTCString() : new Date(0).toUTCString();
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
	<channel>
		<title>${SITE_NAME} — notes</title>
		<link>${siteUrl}/notes</link>
		<description>Notes by Faol on the AT Protocol, digital identity, writing, and what it means to exist as a non-human person online.</description>
		<language>${SITE_LANGUAGE}</language>
		<lastBuildDate>${lastBuild}</lastBuildDate>
		<image>
			<url>${siteUrl}/wolf.svg</url>
			<title>${SITE_NAME} — notes</title>
			<link>${siteUrl}/notes</link>
		</image>
		<atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />${items}
	</channel>
</rss>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml',
			'cache-control': 'public, max-age=3600, s-maxage=3600'
		}
	});
};

/** Replace HTML-sensitive characters with their XML entity equivalents. */
function escapeXml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}
