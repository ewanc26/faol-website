// Read on request and cached briefly at the CDN, like the mood page.
import { fetchNights } from '$lib/sleep';
import type { PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({ 'cache-control': 'public, max-age=0, must-revalidate, s-maxage=300' });
	const nights = await fetchNights();
	return { nights: nights ?? [], failed: nights === null };
};
