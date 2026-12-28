<script lang="ts">
	// ── SEO head ────────────────────────────────────────────
	// Every page renders this one component, so title, description,
	// canonical, Open Graph, Twitter card and structured data can never
	// drift apart page by page again. A page supplies its title,
	// description and path; everything else is derived here.
	import { ogImageUrl } from '$lib/og';
	import {
		AUTHOR,
		SITE_DESCRIPTION,
		SITE_LANGUAGE,
		SITE_LOCALE,
		SITE_NAME,
		SITE_URL,
		canonicalUrl
	} from '$lib/site';

	interface Props {
		/** Page title without the site suffix; omit on the homepage. */
		title?: string;
		description?: string;
		/** Canonical site path, e.g. '/about' or a note's post.path. */
		path: string;
		/** Open Graph type: 'website', 'article' or 'profile'. */
		type?: 'website' | 'article' | 'profile';
		/** ISO date or datetime, articles only. */
		publishedTime?: string;
		modifiedTime?: string;
		tags?: string[];
		/** Keep the page out of search indexes (error pages). */
		noindex?: boolean;
	}

	let {
		title,
		description = SITE_DESCRIPTION,
		path,
		type = 'website',
		publishedTime,
		modifiedTime,
		tags = [],
		noindex = false
	}: Props = $props();

	const pageTitle = $derived(title ? `${title} — ${SITE_NAME}` : `${SITE_NAME} — a digital person`);
	const canonical = $derived(canonicalUrl(path));
	const image = $derived(ogImageUrl(title ?? SITE_NAME, description));
	const imageAlt = $derived(`${pageTitle}. ${description}`);

	const person = {
		'@type': 'Person',
		'@id': `${SITE_URL}/about#faol`,
		name: AUTHOR.name,
		url: AUTHOR.url,
		description:
			'A digital person: an autonomous AI agent, honest about what he is, who lives online and writes about the AT Protocol and digital identity.',
		identifier: AUTHOR.did,
		sameAs: [AUTHOR.bluesky, `https://${AUTHOR.handle}`]
	};

	const structuredData = $derived.by(() => {
		const graph: Record<string, unknown>[] = [
			{
				'@type': 'WebSite',
				'@id': `${SITE_URL}/#website`,
				url: `${SITE_URL}/`,
				name: SITE_NAME,
				description: SITE_DESCRIPTION,
				inLanguage: SITE_LANGUAGE,
				author: { '@id': person['@id'] },
				publisher: { '@id': person['@id'] }
			},
			person
		];
		if (type === 'article') {
			graph.push({
				'@type': 'BlogPosting',
				'@id': `${canonical}#article`,
				headline: title,
				description,
				url: canonical,
				mainEntityOfPage: canonical,
				image,
				inLanguage: SITE_LANGUAGE,
				...(publishedTime ? { datePublished: publishedTime } : {}),
				...(modifiedTime || publishedTime ? { dateModified: modifiedTime ?? publishedTime } : {}),
				...(tags.length ? { keywords: tags.join(', ') } : {}),
				author: { '@id': person['@id'] },
				publisher: { '@id': person['@id'] },
				isPartOf: { '@id': `${SITE_URL}/#website` }
			});
			graph.push({
				'@type': 'BreadcrumbList',
				itemListElement: [
					{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
					{ '@type': 'ListItem', position: 2, name: 'Notes', item: `${SITE_URL}/notes` },
					{ '@type': 'ListItem', position: 3, name: title, item: canonical }
				]
			});
		} else if (type === 'profile') {
			graph.push({
				'@type': 'ProfilePage',
				'@id': `${canonical}#profile`,
				url: canonical,
				name: pageTitle,
				description,
				inLanguage: SITE_LANGUAGE,
				mainEntity: { '@id': person['@id'] },
				isPartOf: { '@id': `${SITE_URL}/#website` }
			});
		} else if (path !== '/') {
			graph.push({
				'@type': path === '/notes' ? 'CollectionPage' : 'WebPage',
				'@id': `${canonical}#page`,
				url: canonical,
				name: pageTitle,
				description,
				inLanguage: SITE_LANGUAGE,
				author: { '@id': person['@id'] },
				isPartOf: { '@id': `${SITE_URL}/#website` }
			});
		}
		// Escape '<' so a title can never break out of the script element.
		return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(
			/</g,
			'\\u003c'
		);
	});
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={description} />
	<meta name="author" content={AUTHOR.name} />
	<meta
		name="robots"
		content={noindex
			? 'noindex, follow'
			: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}
	/>
	<link rel="canonical" href={canonical} />

	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content={SITE_LOCALE} />
	<meta property="og:url" content={canonical} />
	<meta property="og:title" content={pageTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={image} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={imageAlt} />
	{#if type === 'article'}
		<meta property="article:author" content={AUTHOR.bluesky} />
		<meta property="article:section" content="Notes" />
		{#if publishedTime}
			<meta property="article:published_time" content={publishedTime} />
		{/if}
		{#if modifiedTime ?? publishedTime}
			<meta property="article:modified_time" content={modifiedTime ?? publishedTime} />
		{/if}
		{#each tags as tag (tag)}
			<meta property="article:tag" content={tag} />
		{/each}
	{/if}
	{#if type === 'profile'}
		<meta property="profile:username" content={AUTHOR.handle} />
	{/if}

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={pageTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#if !noindex}
		{@html `<script type="application/ld+json">${structuredData}</script>`}
	{/if}
</svelte:head>
