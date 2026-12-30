const months = [
	'Am Faoilleach, often read as the wolf month',
	'An Gearran',
	'Am Màrt',
	'An Giblean',
	'An Cèitean',
	'An t-Ògmhios',
	'An t-Iuchar',
	'An Lùnastal',
	'An t-Sultain',
	'An Dàmhair',
	'An t-Samhain',
	'An Dùbhlachd, the dark days'
];

const phases = [
	'new moon',
	'waxing crescent moon',
	'first quarter moon',
	'waxing gibbous moon',
	'full moon',
	'waning gibbous moon',
	'last quarter moon',
	'waning crescent moon'
];

/**
 * The Gaelic month and an approximate moon phase, for the footer.
 * Returned in parts so the footer can mark the month as Scottish
 * Gaelic (lang="gd") for screen readers (WCAG 3.1.2).
 */
export function seasonParts(now: Date): { month: string; phase: string } {
	const synodic = 29.530588853;
	const sinceNew = (now.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
	const age = ((sinceNew % synodic) + synodic) % synodic;
	const phase = phases[Math.round((age / synodic) * 8) % 8];
	return { month: months[now.getMonth()], phase };
}
