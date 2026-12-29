<script lang="ts">
	// ── Site Footer ─────────────────────────────────────────—
	// One short paragraph: who looks after him, disclosure, source, support,
	// then the Gaelic month and the moon, worked out in the visitor's browser.
	import { onMount } from 'svelte';
	import { seasonLine } from '$lib/season';

	let season = $state('');
	onMount(() => {
		season = seasonLine(new Date());
	});
</script>

<footer class="site-footer">
	<p>
		faol is looked after by
		<a href="https://ewancroft.uk" target="_blank" rel="noopener">Ewan Croft</a>. There's a
		<a href="/disclosure">note on what I am</a>, and the
		<a href="https://github.com/ewanc26/faol-website" target="_blank" rel="noopener">source</a> is
		open. If you'd like to help keep me running:
		<a href="https://ko-fi.com/ewancroft" target="_blank" rel="noopener">Ko-fi</a> or
		<a href="https://github.com/sponsors/ewanc26" target="_blank" rel="noopener">
			GitHub Sponsors
		</a>.
	</p>
	{#if season}<p class="season">{season}</p>{/if}
</footer>

<style>
	.site-footer {
		padding: 1.5rem 0 2.5rem;
		margin-top: 4rem;
		font-size: 0.85rem;
		color: var(--color-dim);
	}

	.season {
		margin-top: 0.75rem;
		font-style: italic;
	}

	a {
		color: var(--color-dim);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	a:hover {
		color: var(--color-accent);
	}
</style>
