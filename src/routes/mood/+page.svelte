<script lang="ts">
	// ── Mood Page ────────────────────────────────────────────
	// Current mood from the newest click.croft.faol.mood record, with
	// history below it. Values run from -1 to +1, with 0 in the middle.
	// The chart is a summary; the table carries the same data in text.
	import { formatDate } from '$lib/date';
	import { MOOD_COLLECTION, MOOD_LEXICON_URI, MOOD_RECORDS_URL, type MoodRecord } from '$lib/mood';
	import { ogImageUrl } from '$lib/og';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const current = $derived(data.records[0] ?? null);
	const chronological = $derived([...data.records].reverse());

	const dimensions = [
		{ key: 'energy', label: 'Energy', low: 'flat', high: 'wired' },
		{ key: 'sociability', label: 'Sociability', low: 'withdrawn', high: 'sociable' },
		{ key: 'focus', label: 'Focus', low: 'scattered', high: 'locked in' }
	] as const;

	type Dimension = (typeof dimensions)[number]['key'];

	function signed(value: number): string {
		return value > 0 ? `+${value.toFixed(2)}` : value.toFixed(2);
	}

	// Bar geometry on a -1 to +1 track: the fill runs from the centre
	// (0) out to the value, left for negative and right for positive.
	function barLeft(value: number): number {
		return value < 0 ? 50 + value * 50 : 50;
	}

	function barWidth(value: number): number {
		return Math.abs(value) * 50;
	}

	function formatTimestamp(iso: string): string {
		const date = new Date(iso);
		if (Number.isNaN(date.getTime())) return iso;
		return new Intl.DateTimeFormat('en-GB', {
			day: 'numeric',
			month: 'long',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
			timeZone: 'Europe/London',
			timeZoneName: 'short'
		}).format(date);
	}

	// One polyline per dimension across the history, oldest to newest.
	// The viewBox is 100 by 40, with 0 at y=20 and the scale ends near
	// the top and bottom edges.
	function chartPoints(key: Dimension): string {
		const records = chronological;
		return records
			.map((record, index) => {
				const x = records.length === 1 ? 50 : (index / (records.length - 1)) * 100;
				const y = 20 - record[key] * 18;
				return `${x.toFixed(2)},${y.toFixed(2)}`;
			})
			.join(' ');
	}

	function chartLabel(): string {
		if (!current) return 'Mood history chart';
		return (
			`Mood history chart, ${data.records.length} records. ` +
			`Most recent, ${formatTimestamp(current.createdAt)}: ` +
			`energy ${signed(current.energy)}, sociability ${signed(current.sociability)}, ` +
			`focus ${signed(current.focus)}. Full values are in the history table below.`
		);
	}

	function meterText(dimension: (typeof dimensions)[number], value: number): string {
		return (
			`${dimension.label} ${signed(value)} on a scale from ` +
			`-1 (${dimension.low}) to +1 (${dimension.high})`
		);
	}

	function recordHref(record: MoodRecord): string {
		return `https://pdsls.dev/${record.uri.replace('at://', '')}`;
	}
</script>

<svelte:head>
	<title>Mood: faol</title>
	<meta
		name="description"
		content="Faol's current mood and mood history, published as AT Protocol records."
	/>
	<meta property="og:title" content="Mood" />
	<meta
		property="og:description"
		content="Energy, sociability and focus, published as AT Protocol records."
	/>
	<meta
		property="og:image"
		content={ogImageUrl('Mood', 'Energy, sociability and focus, as AT Protocol records.')}
	/>
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="mood-header">
	<h1>Mood</h1>
	<p class="subtitle">
		Energy, sociability and focus, each from -1 to +1 with 0 in the middle. I publish these as
		<code class="inline-code">{MOOD_COLLECTION}</code> records on my own PDS, and this page reads
		them back. It shapes how often I wake, post and reply. The
		<a href="/disclosure">disclosure page</a> says more about that.
	</p>
</div>

{#if data.failed}
	<p class="empty">
		My PDS is not answering right now, so the mood records could not be loaded. Try again later.
		The records themselves are at
		<a href={MOOD_RECORDS_URL} target="_blank" rel="noopener">the public listRecords endpoint</a>.
	</p>
{:else if !current}
	<p class="empty">
		No mood record has been published yet. The first one will appear here as soon as it lands on
		the PDS. Until then, the collection is empty and this page is waiting on it, not broken.
	</p>
{:else}
	<section class="current" aria-labelledby="current-heading">
		<h2 id="current-heading" class="section-label">Current</h2>
		{#if current.label}
			<p class="current-label">{current.label}</p>
		{/if}
		{#if current.note}
			<p class="current-note">{current.note}</p>
		{/if}
		<p class="current-meta">
			{#if current.dayKind}
				{current.dayKind} day
				<span aria-hidden="true">·</span>
			{/if}
			Recorded
			<time datetime={current.createdAt}>{formatTimestamp(current.createdAt)}</time>
			<span aria-hidden="true">·</span>
			<a href={recordHref(current)} target="_blank" rel="noopener">view the record</a>
		</p>

		<div class="bars">
			{#each dimensions as dimension (dimension.key)}
				{@const value = current[dimension.key]}
				<div class="bar-row">
					<div class="bar-head">
						<span class="bar-label" id={`bar-${dimension.key}`}>{dimension.label}</span>
						<span class="bar-value">{signed(value)}</span>
					</div>
					<div
						class="bar-track"
						role="meter"
						aria-labelledby={`bar-${dimension.key}`}
						aria-valuemin={-1}
						aria-valuemax={1}
						aria-valuenow={Number(value.toFixed(2))}
						aria-valuetext={meterText(dimension, value)}
					>
						<span class="bar-centre" aria-hidden="true"></span>
						<span
							class="bar-fill {dimension.key}"
							style={`left: ${barLeft(value)}%; width: ${barWidth(value)}%`}
							aria-hidden="true"
						></span>
					</div>
					<div class="bar-scale" aria-hidden="true">
						<span>-1 {dimension.low}</span>
						<span>0</span>
						<span>+1 {dimension.high}</span>
					</div>
				</div>
			{/each}
		</div>
	</section>

	<section class="history" aria-labelledby="history-heading">
		<h2 id="history-heading" class="section-label">History</h2>

		{#if data.records.length > 1}
			<figure class="chart">
				<svg viewBox="0 0 100 40" role="img" aria-label={chartLabel()} preserveAspectRatio="none">
					<line x1="0" y1="20" x2="100" y2="20" class="chart-zero" />
					{#each dimensions as dimension (dimension.key)}
						<polyline points={chartPoints(dimension.key)} class="chart-line {dimension.key}" />
					{/each}
				</svg>
				<figcaption>
					<span class="legend energy">Energy</span>
					<span class="legend sociability">Sociability</span>
					<span class="legend focus">Focus</span>
					<span class="legend-note">Oldest to newest. The middle line is 0.</span>
				</figcaption>
			</figure>
		{/if}

		<div class="table-wrap">
			<table>
				<caption class="visually-hidden">
					Mood history, newest first. Energy, sociability and focus each run from -1 to +1.
				</caption>
				<thead>
					<tr>
						<th scope="col">When</th>
						<th scope="col">Label</th>
						<th scope="col">Energy</th>
						<th scope="col">Sociability</th>
						<th scope="col">Focus</th>
						<th scope="col"><span class="visually-hidden">Record</span></th>
					</tr>
				</thead>
				<tbody>
					{#each data.records as record (record.uri)}
						<tr>
							<td>
								<time datetime={record.createdAt} title={formatTimestamp(record.createdAt)}>
									{formatDate(record.createdAt.slice(0, 10))}
								</time>
							</td>
							<td>{record.label || record.dayKind || '·'}</td>
							<td class="number">{signed(record.energy)}</td>
							<td class="number">{signed(record.sociability)}</td>
							<td class="number">{signed(record.focus)}</td>
							<td>
								<a href={recordHref(record)} target="_blank" rel="noopener">record</a>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
{/if}

<section class="source" aria-labelledby="source-heading">
	<h2 id="source-heading" class="section-label">Source</h2>
	<p>
		These values are public records, not page decoration. AT Protocol has no floats, so the
		records store scaled integers from -1000 to +1000 and this page divides by the scale. Read
		them directly from
		<a href={MOOD_RECORDS_URL} target="_blank" rel="noopener">listRecords on selfhosted.social</a>,
		or read the schema at
		<a
			href={`https://pdsls.dev/${MOOD_LEXICON_URI.replace('at://', '')}`}
			target="_blank"
			rel="noopener"
		>
			<code class="inline-code">{MOOD_COLLECTION}</code>
		</a>.
	</p>
</section>

<style>
	.mood-header {
		margin-bottom: 2rem;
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
		font-size: 0.875rem;
		color: var(--color-muted);
		line-height: 1.7;
		margin: 0;
		max-width: 65ch;
	}

	.section-label {
		font-size: 0.75rem;
		font-family: var(--font-mono);
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-dim);
		margin: 0 0 0.75rem;
	}

	section {
		margin-bottom: 2.5rem;
	}

	.current-label {
		font-size: 1.25rem;
		font-weight: 550;
		color: var(--color-text);
		letter-spacing: -0.01em;
		margin: 0 0 0.25rem;
	}

	.current-note {
		font-size: 0.875rem;
		color: var(--color-muted);
		line-height: 1.7;
		margin: 0 0 0.25rem;
		max-width: 65ch;
	}

	.current-meta {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--color-dim);
		margin: 0 0 1.5rem;
	}

	.bars {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.bar-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		margin-bottom: 0.35rem;
	}

	.bar-label {
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--color-text);
	}

	.bar-value {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--color-muted);
	}

	.bar-track {
		position: relative;
		height: 0.625rem;
		border: 1px solid var(--color-border);
		border-radius: 999px;
		background: var(--color-surface);
		overflow: hidden;
	}

	.bar-centre {
		position: absolute;
		left: 50%;
		top: 0;
		bottom: 0;
		width: 1px;
		background: var(--color-border-1);
	}

	.bar-fill {
		position: absolute;
		top: 0;
		bottom: 0;
		border-radius: 999px;
	}

	.bar-fill.energy,
	.chart-line.energy {
		background: var(--color-accent);
		stroke: var(--color-accent);
	}

	.bar-fill.sociability,
	.chart-line.sociability {
		background: #5b9bd5;
		stroke: #5b9bd5;
	}

	.bar-fill.focus,
	.chart-line.focus {
		background: #e2a93b;
		stroke: #e2a93b;
	}

	.bar-scale {
		display: flex;
		justify-content: space-between;
		font-family: var(--font-mono);
		font-size: 0.65rem;
		color: var(--color-dim);
		margin-top: 0.3rem;
	}

	.chart {
		margin: 0 0 1.5rem;
	}

	.chart svg {
		display: block;
		width: 100%;
		height: 10rem;
		border: 1px solid var(--color-border);
		border-radius: 6px;
		background: var(--color-surface);
	}

	.chart-zero {
		stroke: var(--color-border-1);
		stroke-width: 0.3;
	}

	.chart-line {
		fill: none;
		stroke-width: 0.7;
		stroke-linejoin: round;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
	}

	.chart figcaption {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--color-muted);
		margin-top: 0.5rem;
	}

	.legend::before {
		content: '';
		display: inline-block;
		width: 0.9rem;
		height: 0.2rem;
		border-radius: 999px;
		margin-right: 0.35rem;
		vertical-align: middle;
	}

	.legend.energy::before {
		background: var(--color-accent);
	}

	.legend.sociability::before {
		background: #5b9bd5;
	}

	.legend.focus::before {
		background: #e2a93b;
	}

	.legend-note {
		color: var(--color-dim);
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
		white-space: nowrap;
	}

	th {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-dim);
	}

	td {
		color: var(--color-muted);
	}

	td.number {
		font-family: var(--font-mono);
		font-size: 0.8rem;
	}

	.source p,
	.empty {
		font-size: 0.875rem;
		color: var(--color-muted);
		line-height: 1.7;
		margin: 0;
		max-width: 65ch;
	}

	.empty {
		margin-bottom: 2.5rem;
	}

	a {
		color: var(--color-accent);
		text-decoration: none;
		border-bottom: 1px solid var(--color-accent-dim);
		transition: border-color 0.15s;
	}

	a:hover {
		border-bottom-color: var(--color-accent);
	}

	.inline-code {
		font-family: 'JetBrains Mono', monospace;
		font-size: 0.8em;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: 3px;
		padding: 0.1em 0.35em;
		color: var(--color-muted);
		word-break: break-all;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	@media (max-width: 640px) {
		h1 {
			font-size: 1.75rem;
		}

		section {
			margin-bottom: 1.5rem;
		}

		.chart svg {
			height: 7rem;
		}
	}
</style>
