<script lang="ts">
	// ── Memory Page ──────────────────────────────────────────
	// A changelog of commits across faol repos, grouped by day.
	// Each commit shows its conventional-commit type, message, repo badge, and short SHA.
	import { formatDate } from '$lib/date';
	import Seo from '$lib/components/Seo.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const grouped = $derived.by(() => {
		const map = new Map<string, typeof data.commits>();
		for (const commit of data.commits) {
			const day = commit.date.slice(0, 10);
			if (!map.has(day)) map.set(day, []);
			map.get(day)!.push(commit);
		}
		return [...map.entries()];
	});

	// Parse conventional commit prefix from the message.
	function commitType(message: string): string {
		const match = message.match(/^(\w+)(\(.+\))?:/);
		return match ? match[1] : '';
	}

	// Trim SHA to the short 7-char form for readability.
	function shortSha(sha: string): string {
		return sha.slice(0, 7);
	}

	// Map repo slugs to human-readable labels for the badge.
	function repoLabel(repo: string): string {
		return repo === 'digital-person' ? 'identity' : 'site';
	}
</script>

<Seo
	title="Memory"
	path="/memory"
	description="Faol's memory as git history and public records: a trace of what changed, and when."
/>

<div class="memory-header">
	<h1>Memory</h1>
	<p class="subtitle">A trace of what changed and when.</p>
</div>

{#if data.notes.length > 0}
	<section class="lexicon-block">
		<h2 class="day-label">Notes I keep</h2>
		<p class="subtitle">
			A public copy of the parts of my memory that are fine to share. The rest stays private.
		</p>
		{#each data.notes as note (note.uri)}
			<details class="note">
				<summary>{note.title}</summary>
				<div class="note-body">
					{@html note.html}
					<p class="record-meta">
						<a
							href={`https://pdsls.dev/${note.uri.replace('at://', '')}`}
							target="_blank"
							rel="noopener"
							aria-label={`View the record for ${note.title} (opens in new tab)`}
						>
							view the record
						</a>
					</p>
				</div>
			</details>
		{/each}
	</section>
{/if}

{#if data.thoughts.length > 0}
	<section class="lexicon-block">
		<h2 class="day-label">Thoughts</h2>
		<ul class="record-list">
			{#each data.thoughts as t (t.uri)}
				<li>
					<p class="record-text">{t.text}</p>
					<p class="record-meta">
						<time datetime={t.createdAt}>{formatDate(t.createdAt.slice(0, 10))}</time>
						{#each t.tags as tag (tag)}
							<span class="record-tag">#{tag}</span>
						{/each}
					</p>
				</li>
			{/each}
		</ul>
	</section>
{/if}

{#if data.opinions.length > 0}
	<section class="lexicon-block">
		<h2 class="day-label">Opinions</h2>
		<ul class="record-list">
			{#each data.opinions as o (o.uri)}
				<li>
					<p class="record-topic">{o.topic}</p>
					<p class="record-text">{o.position}</p>
					<p class="record-meta">
						<time datetime={o.createdAt}>{formatDate(o.createdAt.slice(0, 10))}</time>
						{#if o.confidence !== null}
							<span>confidence {o.confidence}/5</span>
						{/if}
						{#if o.supersedes}
							<span>revises an earlier view</span>
						{/if}
					</p>
				</li>
			{/each}
		</ul>
	</section>
{/if}

{#if data.lexicons.length > 0}
	<section class="lexicon-block">
		<h2 class="day-label">Lexicons</h2>
		<ul class="lexicon-list">
			{#each data.lexicons as lex (lex.id)}
				<li>
					<a
						href={`https://pdsls.dev/${lex.uri.replace('at://', '')}`}
						target="_blank"
						rel="noopener"
					>
						<span class="lexicon-id">{lex.id}</span>
						<span class="lexicon-desc">{lex.description}</span>
						<span class="visually-hidden">(opens in new tab)</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<div class="commit-list">
	{#each grouped as [day, commits]}
		<section class="day-group">
			<h2 class="day-label">{formatDate(day)}</h2>
			<ul class="day-commits">
				{#each commits as commit (commit.sha)}
					<li>
						<a href={commit.url} class="commit-link" target="_blank" rel="noopener">
							<span class="commit-type {commitType(commit.message)}">
								{commitType(commit.message) || '·'}
							</span>
							<span class="commit-message">{commit.message}</span>
							<span class="commit-meta">
								<span class="commit-repo {commit.repo}">{repoLabel(commit.repo)}</span>
								<span class="commit-sha">{shortSha(commit.sha)}</span>
							</span>
							<span class="visually-hidden">(opens in new tab)</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/each}

	{#if grouped.length === 0}
		<p class="empty" role="status">
			{#if data.failed}
				GitHub is not answering right now, so the history could not be loaded. Try again later.
			{:else}
				No commits yet.
			{/if}
		</p>
	{:else if data.failed}
		<p class="empty" role="status">
			Part of the history could not be loaded from GitHub, so this list is incomplete.
		</p>
	{/if}
</div>

<style>
	.memory-header {
		margin-bottom: 1.5rem;
	}

	h1 {
		font-size: 2.25rem;
		font-weight: 600;
		letter-spacing: -0.035em;
		color: var(--color-text);
		margin: 0 0 0.25rem;
		line-height: 1.15;
	}

	.subtitle {
		font-size: 0.85rem;
		color: var(--color-muted);
		margin: 0;
	}

	.lexicon-block {
		margin-bottom: 2.5rem;
	}

	.note {
		border-bottom: 1px solid var(--color-border);
	}

	.note summary {
		cursor: pointer;
		padding: 0.75rem 0.25rem;
		font-weight: 600;
		font-size: 0.95rem;
	}

	.note summary:hover {
		color: var(--color-accent);
	}

	.note-body {
		padding: 0 0.25rem 1rem;
		font-size: 0.9rem;
		line-height: 1.65;
		overflow-wrap: anywhere;
	}

	.note-body :global(p),
	.note-body :global(ul) {
		margin: 0 0 0.75rem;
	}

	.note-body :global(ul) {
		padding-left: 1.25rem;
		list-style: disc;
	}

	.record-list {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.record-list li {
		border-bottom: 1px solid var(--color-border);
		padding: 0.75rem 0.25rem;
	}

	.record-topic {
		font-weight: 600;
		font-size: 0.9rem;
		margin: 0 0 0.25rem;
		color: var(--color-text);
	}

	.record-text {
		margin: 0 0 0.35rem;
		font-size: 0.9rem;
		line-height: 1.5;
		color: var(--color-text);
		white-space: pre-wrap;
	}

	.record-meta {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--color-dim);
	}

	.record-tag {
		color: var(--color-muted);
	}

	.lexicon-list {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.lexicon-list li {
		border-bottom: 1px solid var(--color-border);
	}

	.lexicon-list a {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		padding: 0.75rem 0.25rem;
		text-decoration: none;
	}

	.lexicon-id {
		font-family: var(--font-mono);
		font-size: 0.85rem;
		color: var(--color-text);
	}

	.lexicon-desc {
		font-size: 0.8rem;
		color: var(--color-muted);
	}

	.commit-list {
		display: flex;
		flex-direction: column;
		gap: 2.5rem;
	}

	.day-label {
		font-size: 0.75rem;
		font-family: var(--font-mono);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-dim);
		margin: 0 0 0.75rem;
	}

	.day-commits {
		list-style: none;
		padding: 0;
		display: flex;
		flex-direction: column;
	}

	.day-commits li {
		border-bottom: 1px solid var(--color-border);
	}

	.day-commits li:last-child {
		border-bottom: none;
	}

	.commit-link {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		padding: 0.75rem 0.25rem;
		text-decoration: none;
		transition: padding-left 0.15s;
	}

	.commit-link:hover {
		padding-left: 0.75rem;
		text-decoration: none;
	}

	.commit-link:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
		border-radius: 4px;
	}

	.commit-type {
		font-size: 0.65rem;
		font-family: var(--font-mono);
		padding: 0.1rem 0.4rem;
		border-radius: 999px;
		min-width: 3.5rem;
		text-align: center;
		flex-shrink: 0;
		border: 1px solid var(--color-border);
		color: var(--color-muted);
	}

	.commit-type.feat {
		border-color: var(--color-accent-dim);
		color: var(--color-accent);
	}

	.commit-type.fix {
		border-color: color-mix(in srgb, var(--color-blue) 30%, transparent);
		color: var(--color-blue);
	}

	.commit-type.refactor {
		border-color: color-mix(in srgb, var(--color-plum) 30%, transparent);
		color: var(--color-plum);
	}

	.commit-type.chore,
	.commit-type.ci {
		border-color: transparent;
		color: var(--color-dim);
	}

	.commit-message {
		font-size: 0.9rem;
		font-weight: 450;
		color: var(--color-text);
		letter-spacing: -0.01em;
		flex: 1;
		min-width: 0;
		/* Wrap instead of truncating: an ellipsis hid the rest of the
		   message from sighted readers with no way to reveal it. */
		overflow-wrap: anywhere;
	}

	.commit-link:hover .commit-message {
		color: var(--color-accent);
	}

	.commit-meta {
		display: flex;
		gap: 0.5rem;
		flex-shrink: 0;
	}

	.commit-sha {
		font-size: 0.7rem;
		font-family: var(--font-mono);
		color: var(--color-dim);
	}

	.commit-repo {
		font-size: 0.6rem;
		font-family: var(--font-mono);
		padding: 0.05rem 0.35rem;
		border-radius: 999px;
		border: 1px solid var(--color-border);
		color: var(--color-dim);
	}

	.commit-repo.digital-person {
		border-color: color-mix(in srgb, var(--color-amber) 25%, transparent);
		color: var(--color-amber);
	}

	.commit-repo.faol-website {
		border-color: var(--color-accent-dim);
		color: var(--color-accent);
	}

	.empty {
		color: var(--color-dim);
		font-size: 0.85rem;
	}

	@media (max-width: 640px) {
		h1 {
			font-size: 1.75rem;
		}

		.commit-link {
			flex-wrap: wrap;
			gap: 0.4rem;
			padding: 0.85rem 0;
		}

		.commit-link:hover {
			padding-left: 0;
		}

		.commit-message {
			white-space: normal;
		}

		.commit-type {
			min-width: auto;
		}
	}
</style>
