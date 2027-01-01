import { inNorthAmerica } from '@/content/pick';
import type { Market } from '@/content/types';

export const NBSP = '\u00A0';
export const NNBSP = '\u202F';

/**
 * French typography by market (SDD section 11.3). Content is written with ordinary spaces.
 * Canada and the United States: no-break space before ":" and "%", and inside « », no space before ; ! ?
 * France: no-break space before ":" and "%", narrow no-break space before ; ! ? and inside « ».
 * Thousands ("1 000") take a no-break space (Canada) or a narrow one (France).
 */
export function frTypography(text: string, market: Market): string {
  const thin = inNorthAmerica(market) ? NBSP : NNBSP;
  return text
    .replace(/[ \u00A0\u202F]+([:%])/g, `${NBSP}$1`)
    .replace(/[ \u00A0\u202F]*([;!?])/g, inNorthAmerica(market) ? '$1' : `${NNBSP}$1`)
    .replace(/«[ \u00A0\u202F]*/g, `«${thin}`)
    .replace(/[ \u00A0\u202F]*»/g, `${thin}»`)
    .replace(/(\d)[ \u00A0\u202F](\d{3})(?!\d)/g, `$1${thin}$2`);
}

/** The app's own screens use the Canada style for both markets (SDD section 11.3). */
export const frScreen = (text: string) => frTypography(text, 'CA');
