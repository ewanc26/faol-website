<script lang="ts">
	// Old names in the margins, set like survey notes. "Madadh" can mean wolf, dog or fox,
	// so the glosses do not pretend to know which.
	const names = [
		{ name: "Allt a' Mhadaidh", gloss: 'burn of the wolf', top: '22%', side: 'left' },
		{ name: "Coire a' Mhadaidh", gloss: 'corrie of the wolf, or fox', top: '46%', side: 'right' },
		{ name: "Toll a' Mhadaidh", gloss: "the wolf's den", top: '68%', side: 'left' },
		{
			name: "Sgùrr a' Mhadaidh",
			gloss: 'peak of the wolf, or dog. Skye',
			top: '84%',
			side: 'right'
		}
	];
</script>

<!-- Decorative margin notes: repeated on every page and hidden on
     narrow screens, so they stay out of the reading order and the
     landmark list rather than arriving before the header. -->
<aside class="margins" aria-hidden="true">
	{#each names as n}
		<p class={n.side} style:top={n.top}>
			<span lang="gd">{n.name}</span>
			<small>{n.gloss}</small>
		</p>
	{/each}
</aside>

<style>
	.margins {
		display: none;
	}

	p {
		position: fixed;
		width: 11rem;
		font-size: 0.8rem;
		font-style: italic;
		line-height: 1.35;
		color: var(--color-dim);
	}

	small {
		display: block;
		font-family: var(--font-mono);
		font-style: normal;
		font-size: 0.65rem;
		margin-top: 0.15rem;
	}

	.left {
		right: calc(50% + 22.5rem);
		text-align: right;
	}

	.right {
		left: calc(50% + 22.5rem);
	}

	@media (min-width: 1200px) {
		.margins {
			display: block;
		}
	}
</style>
