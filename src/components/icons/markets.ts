import type { Market } from '@/store/schema';
import type { FlagName } from './flag';

/** The places people can apply in, with their names and flags. Used by S0.2 and the menu (R-117). */
export const MARKETS: ReadonlyArray<{ id: Market; key: 'journey.market_ca' | 'journey.market_us' | 'journey.market_fr' | 'journey.market_other'; flag?: FlagName }> = [
  { id: 'CA', key: 'journey.market_ca', flag: 'ca' },
  { id: 'US', key: 'journey.market_us', flag: 'us' },
  { id: 'FR', key: 'journey.market_fr', flag: 'fr' },
  { id: 'OTHER', key: 'journey.market_other' },
];
