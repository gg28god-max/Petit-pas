import type { Experience } from '@/store/schema';

const SENIOR = /(^|[^\p{L}])(senior|s[ée]nior|sr|lead(?!\s+generation)|principale?|(?:key|enterprise|strategic|national|major)\s+accounts?|grands\s+comptes|comptes\s+(?:majeurs|cl[ée]s|strat[ée]giques)|staff(?=\s+(?:\p{L}+\s+)?(?:designer|engineer|developer|researcher)))(?![\p{L}])/iu;

/** The person typed a senior title: "Senior product designer", "Lead UX researcher" (R-118, R-120). In sales, the size of the accounts says it: "Key account manager" (R-124). */
export const isSenior = (exp: Pick<Partial<Experience>, 'customTitle'>): boolean => SENIOR.test(`${exp.customTitle?.en ?? ''} ${exp.customTitle?.fr ?? ''}`);
