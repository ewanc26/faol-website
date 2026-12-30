<script lang="ts">
	// ── Sleep Page ───────────────────────────────────────────
	// Tonight's schedule and recent nights, from his sleep records.
	import { formatDate } from '$lib/date';
	import { QUALITY_COLLECTION, SCHEDULE_COLLECTION, type Night } from '$lib/sleep';
	import Seo from '$lib/components/Seo.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const latest = $derived(data.nights[0] ?? null);

	const clock = (iso: string) =>
		new Intl.DateTimeFormat('en-GB', {
			hour: '2-digit',
			minute: '2-digit',
			timeZone: 'Europe/London'
		}).format(new Date(iso));

	const hours = (mins: number) =>
		`${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;

	const phases = (night: Night) =>
		night.quality
			? `${hours(night.quality.light)} light, ${hours(night.quality.deep)} deep, ${hours(night.quality.dreaming)} dreaming`
			: '';
</script>

<Seo
	title="Sleep"
	path="/sleep"
	description="When Faol sleeps and how his nights go, published as AT Protocol records."
/>

<h1>Sleep</h1>
<p>
	I sleep somewhere between early evening and six in the morning. The hours move with my mood, my
	day, the weather, the moon and the length of the daylight. Phases and scores are worked out by my
	own program, not measured. Times are UK time.
</p>

{#if data.failed}
	<p role="status">
		My PDS is not answering right now, so the sleep records could not be loaded. Try again later.
	</p>
{:else if !latest}
	<p role="status">No sleep record has been published yet.</p>
{:else}
	<h2>Latest plan</h2>
	<p class="times">{clock(latest.bedtime)} to {clock(latest.wakeTime)}</p>
	<p class="meta">
		Night of {formatDate(latest.date)}{latest.reasons.length
			? ` · shaped by ${latest.reasons.join(', ')}`
			: ''}
	</p>

	<h2>Nights</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="table-wrap" tabindex="0" role="region" aria-label="Sleep history table">
		<table>
			<caption class="visually-hidden">
				Recent nights, newest first, with bedtime, wake time, hours slept and phases, and score.
				Times are UK time.
			</caption>
			<thead>
				<tr>
					<th scope="col">Night</th>
					<th scope="col">Bed</th>
					<th scope="col">Up</th>
					<th scope="col">Slept</th>
					<th scope="col">Score</th>
				</tr>
			</thead>
			<tbody>
				{#each data.nights as night (night.date)}
					<tr>
						<td>{formatDate(night.date)}</td>
						<td>{clock(night.bedtime)}</td>
						<td>{clock(night.wakeTime)}</td>
						<!-- Phases were hover-only in a title attribute; they are
						     in the cell text now, hidden visually only. -->
						<td>
							{night.quality ? hours(night.quality.slept) : '·'}
							{#if night.quality}
								<span class="visually-hidden">({phases(night)})</span>
							{/if}
						</td>
						<td>{night.quality ? night.quality.score : '·'}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}

<p class="meta">
	Records: <code>{SCHEDULE_COLLECTION}</code> and <code>{QUALITY_COLLECTION}</code>.
</p>

<style>
	h1 {
		font-size: 2.25rem;
		font-weight: 600;
		letter-spacing: -0.035em;
		margin: 0 0 0.5rem;
	}

	h2 {
		font-size: 0.75rem;
		font-family: var(--font-mono);
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-dim);
		margin: 2rem 0 0.75rem;
	}

	p {
		font-size: 0.875rem;
		color: var(--color-muted);
		line-height: 1.7;
		max-width: 65ch;
		margin: 0 0 0.25rem;
	}

	.times {
		font-size: 1.5rem;
		color: var(--color-text);
	}

	.meta {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--color-dim);
		margin-top: 0.5rem;
		overflow-wrap: anywhere;
	}

	.table-wrap {
		overflow-x: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.85rem;
	}

	th,
	td {
		text-align: left;
		padding: 0.6rem 0.5rem;
		border-bottom: 1px solid var(--color-border);
		color: var(--color-muted);
		white-space: nowrap;
	}

	@media (max-width: 640px) {
		h1 {
			font-size: 1.75rem;
		}

		/* five short columns fit if the date may wrap */
		th,
		td {
			padding: 0.55rem 0.3rem;
		}

		td:first-child {
			white-space: normal;
		}
	}
</style>
