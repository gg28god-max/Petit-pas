import { kitForRole } from '@/lib/kits';
import type { CvState } from '@/store/schema';

// Links to someone's work (R-118, R-124): portfolio, GitHub, LinkedIn. Asked once, for the roles where recruiters look for them.

export type LinkId = 'site' | 'github' | 'linkedin';

/** In the order of the screen and of the CV: what matters most for the role comes first. */
const BY_KIT: Record<string, readonly LinkId[]> = {
  ux: ['site', 'linkedin'],
  dev: ['github', 'linkedin', 'site'],
  sales: ['linkedin'],
};
const ALL: readonly LinkId[] = ['site', 'github', 'linkedin'];

/** A name typed alone becomes an address. */
const HOME: Partial<Record<LinkId, string>> = { github: 'github.com/', linkedin: 'linkedin.com/in/' };

type Jobs = Pick<CvState, 'experiences'>;
const kitWithLinks = (roleId: string | undefined) => {
  const id = kitForRole(roleId)?.id;
  return id && BY_KIT[id] ? id : undefined;
};

/** The job the question is asked with: the first one in design or software, then in sales, which has fewer links. -1 when there is none. */
export const linksJob = (s: Jobs): number => {
  const kits = s.experiences.map((e) => kitWithLinks(e.roleId));
  const withWork = kits.findIndex((id) => id && id !== 'sales');
  return withWork === -1 ? kits.indexOf('sales') : withWork;
};
/** In sales there is no work to show, only a LinkedIn profile (R-124). */
export const onlyLinkedin = (s: Jobs): boolean => kitWithLinks(s.experiences[linksJob(s)]?.roleId) === 'sales';
/** A designer needs a portfolio (R-120). For a developer, any link to their work will do. */
export const needsPortfolio = (s: Jobs): boolean => kitWithLinks(s.experiences[linksJob(s)]?.roleId) === 'ux';
export const asksLinks = (s: Jobs, index: number): boolean => index === linksJob(s);

export const linkFields = (s: Jobs): readonly LinkId[] => BY_KIT[kitWithLinks(s.experiences[linksJob(s)]?.roleId) ?? ''] ?? ALL;

/** As it reads on the CV: no "https://", no "www.", no last slash. */
export function cleanLink(id: LinkId, typed: string): string {
  const text = typed
    .trim()
    .replace(/\s+/g, '')
    .replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '');
  const home = HOME[id];
  return home && text && !/[./]/.test(text) ? home + text.replace(/^@/, '') : text;
}

/** The links on the CV. Always opened with https, whatever was typed. */
export function cvLinks(s: Pick<CvState, 'contact' | 'experiences'>): Array<{ id: LinkId; text: string; href: string }> {
  const fields = linkFields(s);
  const order = [...fields, ...ALL.filter((id) => !fields.includes(id))];
  return order.flatMap((id) => {
    const text = cleanLink(id, s.contact.links?.[id] ?? '');
    return text ? [{ id, text, href: `https://${text}` }] : [];
  });
}
