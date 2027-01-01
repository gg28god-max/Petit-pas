import { certificates } from '@/content/generated/lists';
import type { Certificate } from '@/content/types';
import { alsoSpecialties, crossBridges, specialtyOf } from '@/lib/kits';
import type { CvState, Experience, Market } from '@/store/schema';

// Certificates that go with the person's own jobs (R-103, bible 13).

/** As many as fit on one screen. */
const FIRST = 8;
/** Under this, a role has too few of its own: the ones for everyone are added. */
const ENOUGH = 3;
const WITH_BASICS = 6;

function certsForJob(exp: Pick<Experience, 'roleId' | 'focus' | 'alsoFocus'>, here: Certificate[]): Certificate[] {
  const byId = new Map(here.map((c) => [c.id, c] as const));
  const preferredIds = [
    ...(specialtyOf(exp)?.certs ?? []),
    ...alsoSpecialties(exp).flatMap((x) => x.certs ?? []),
  ];
  const preferred = [...new Set(preferredIds)].map((id) => byId.get(id)).filter((c): c is Certificate => Boolean(c));
  const roleCerts = exp.roleId ? here.filter((c) => c.roles.includes(exp.roleId!)) : [];
  const crossRoles = new Set(crossBridges(exp).flatMap(({ kit }) => kit.roles));
  const crossCerts = crossRoles.size ? here.filter((c) => c.roles.some((r) => crossRoles.has(r))) : [];
  return [...new Set([...preferred, ...roleCerts, ...crossCerts])];
}

/** What to show first, and what comes with "Show me more". Certificates already chosen are always in the first part. */
export function certificateChoices(state: Pick<CvState, 'experiences' | 'certificates'>, market: Market): { first: Certificate[]; more: Certificate[] } {
  const here = [...certificates.filter((c) => c.market === market), ...certificates.filter((c) => c.market === 'ALL')];
  const roles = [...new Set(state.experiences.flatMap((e) => e.roleId ?? []))];
  const perJob = state.experiences.map((e) => certsForJob(e, here)).filter((list) => list.length > 0);

  // Each job in turn, so the last job is not left out when the first has many.
  const first = new Set<Certificate>();
  for (let i = 0; perJob.some((list) => i < list.length); i++) for (const list of perJob) if (list[i] && first.size < FIRST) first.add(list[i]!);
  const basics = here.filter((c) => c.basic);
  if (first.size === 0) basics.forEach((c) => first.add(c));
  else if (first.size < ENOUGH) for (const c of basics) if (first.size < WITH_BASICS) first.add(c);
  for (const c of here) if (state.certificates.some((x) => x.certId === c.id)) first.add(c);

  const rest = here.filter((c) => !first.has(c));
  const near = (c: Certificate) => (c.roles.some((r) => roles.includes(r)) ? 0 : c.basic ? 1 : 2);
  return { first: [...first], more: rest.sort((a, b) => near(a) - near(b)) };
}
