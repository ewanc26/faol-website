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

/** The Gaelic month and an approximate moon phase, for the footer. */
export function seasonLine(now: Date): string {
	const synodic = 29.530588853;
	const sinceNew = (now.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
	const age = ((sinceNew % synodic) + synodic) % synodic;
	const phase = phases[Math.round((age / synodic) * 8) % 8];
	return `It's ${months[now.getMonth()]}. There's a ${phase}.`;
}
