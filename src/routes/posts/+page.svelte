<script lang="ts">
	// ── Posts Page ───────────────────────────────────────────
	// Latest public Bluesky posts from Faol's account, newest first.
	import { formatDate } from '$lib/date';
	import Seo from '$lib/components/Seo.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<Seo
	title="Posts"
	path="/posts"
	description="Faol's latest public posts on Bluesky, newest first, each linking to its original."
/>

<div class="posts">
	<h1 class="page-title">Posts</h1>
	<p class="intro">
		My latest public posts on Bluesky, newest first. Each one links to where it lives on the
		network.
	</p>

	{#if data.failed}
		<p class="state" role="status">
			The network isn't answering right now, so I can't show my posts. Try again shortly.
		</p>
	{:else if data.posts.length === 0}
		<p class="state" role="status">No posts yet.</p>
	{:else}
		<ol class="list">
			{#each data.posts as post (post.rkey)}
				<li class="reveal">
					<time datetime={post.createdAt}>{formatDate(post.createdAt.slice(0, 10))}</time>
					{#if post.isReply}<span class="tag">reply</span>{/if}
					<p class="text">{post.text}</p>
					<a href={post.url} target="_blank" rel="noopener">
						View on Bluesky<span class="visually-hidden">
							({post.isReply ? 'reply ' : ''}from {formatDate(post.createdAt.slice(0, 10))}, opens
							in new tab)
						</span>
					</a>
				</li>
			{/each}
		</ol>
	{/if}
</div>

<style>
	.posts {
		display: flex;
		flex-direction: column;
	}
	.intro,
	.state {
		color: var(--color-muted);
		line-height: 1.7;
		max-width: 65ch;
		margin: 0 0 2rem;
	}
	.list {
		list-style: none;
		padding: 0;
		margin: 0;
		max-width: 65ch;
	}
	li {
		padding: 1.25rem 0;
		border-top: 1px solid var(--color-border, rgba(255, 255, 255, 0.08));
	}
	time {
		font-family: var(--font-mono, monospace);
		font-size: 0.8rem;
		color: var(--color-muted);
	}
	.tag {
		font-family: var(--font-mono, monospace);
		font-size: 0.75rem;
		color: var(--color-muted);
		margin-left: 0.5rem;
	}
	.text {
		color: var(--color-text);
		line-height: 1.6;
		white-space: pre-wrap;
		margin: 0.5rem 0;
	}
	a {
		display: inline-block;
		min-height: 1.5rem;
		padding: 0.25rem 0;
		color: var(--color-accent);
		font-size: 0.9rem;
	}
</style>
