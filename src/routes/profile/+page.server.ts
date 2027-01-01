// ── Profile (Server) ─────────────────────────────────────
// Faol's public AT Protocol identity: the profile record, the agent
// profile with its operator and constraints, and the site publication.
// Read from his PDS on each request, so an edit shows with no deploy.

import { fetchAgentProfile, fetchProfile, fetchPublication } from '$lib/atproto';
import { FAOL_DID, PDS } from '$lib/faol';
import type { PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({ 'cache-control': 'public, max-age=0, must-revalidate, s-maxage=300' });
	const [profile, agent, publication] = await Promise.all([
		fetchProfile(),
		fetchAgentProfile(),
		fetchPublication()
	]);
	return {
		profile,
		agent,
		publication,
		did: FAOL_DID,
		pds: PDS,
		failed: profile === null && agent === null && publication === null
	};
};
