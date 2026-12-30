<script lang="ts">
	// ── Post Detail ─────────────────────────────────────────—
	// Renders a single note: title, date, tags, markdown body, and sidebar TOC.
	import TableOfContents from '$lib/components/TableOfContents.svelte';
	import { formatDate } from '$lib/date';
	import Seo from '$lib/components/Seo.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<Seo
	title={data.post.title}
	description={data.post.description}
	path={data.post.path}
	type="article"
	publishedTime={data.post.date}
	tags={data.post.tags}
/>
<svelte:head>
	{#if data.post.atUri}
		<link rel="site.standard.document" href={data.post.atUri} />
	{/if}
</svelte:head>

<article>
	<header class="post-header">
		<h1>{data.post.title}</h1>
		<div class="post-meta">
			<time datetime={data.post.date}>{formatDate(data.post.date)}</time>
			{#if data.post.tags.length}
				<span class="post-tags">
					{#each data.post.tags as tag}
						<span class="post-tag">{tag}</span>
					{/each}
				</span>
			{/if}
			{#if data.post.atUri}
				<a class="post-record" href={data.post.atUri} title={data.post.atUri}>
					AT Protocol record
				</a>
			{/if}
		</div>
	</header>

	<div class="post-body">
		<!-- Contents first in the document as well as on screen, so
		     keyboard focus order matches the visual order. -->
		<aside class="post-sidebar">
			<TableOfContents toc={data.toc} />
		</aside>
		<div class="prose">
			{@html data.html}
		</div>
	</div>
</article>

<style>
	.post-header {
		margin-bottom: 2.5rem;
	}

	h1 {
		font-size: 2.25rem;
		font-weight: 600;
		letter-spacing: -0.035em;
		color: var(--color-text);
		margin: 0 0 0.75rem;
		line-height: 1.15;
	}

	.post-meta {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	time {
		font-size: 0.75rem;
		font-family: var(--font-mono);
		color: var(--color-dim);
	}

	.post-tags {
		display: flex;
		gap: 0.35rem;
	}

	.post-tag {
		font-size: 0.7rem;
		font-family: var(--font-mono);
		padding: 0.1rem 0.4rem;
		border-radius: 999px;
		border: 1px solid var(--color-accent-dim);
		color: var(--color-accent);
	}

	.post-record {
		display: inline-block;
		min-height: 1.5rem;
		padding: 0.35rem 0.25rem;
		font-size: 0.7rem;
		font-family: var(--font-mono);
		color: var(--color-accent);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.post-body {
		display: grid;
		grid-template-columns: 1fr;
		gap: 2rem;
	}

	/* The reading column is narrow, so contents sit above the text, not beside it. */
	.post-sidebar:not(:has(*)) {
		display: none;
	}

	@media (max-width: 640px) {
		h1 {
			font-size: 1.75rem;
		}

		.post-header {
			margin-bottom: 1.5rem;
		}
	}
</style>
