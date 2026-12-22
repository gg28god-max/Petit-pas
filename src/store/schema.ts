import { z } from 'zod';

// Saved state, version 1 (SDD section 8.1). CP3 holds the settings; CP4 (T-20 onwards) adds the CV parts.
export const Lang = z.enum(['en', 'fr']);
export type Lang = z.infer<typeof Lang>;

export const Market = z.enum(['CA', 'FR', 'OTHER']);
export type Market = z.infer<typeof Market>;

export const Settings = z.object({
  uiLocale: Lang,
  cvLocale: Lang,
  market: Market, // R-32: three settings that never depend on each other
  sound: z.boolean(), // false at first visit (R-50)
  volume: z.number().min(0).max(1),
  calmMode: z.boolean(),
  motion: z.enum(['system', 'reduced']),
});
export type Settings = z.infer<typeof Settings>;

export const CvState = z.object({
  schemaVersion: z.literal(1),
  settings: Settings,
});
export type CvState = z.infer<typeof CvState>;

export const SCHEMA_VERSION = 1;

export function defaultSettings(uiLocale: Lang = 'en'): Settings {
  return {
    uiLocale,
    cvLocale: uiLocale,
    market: 'CA',
    sound: false,
    volume: 0.6,
    calmMode: false,
    motion: 'system',
  };
}

export function defaultState(uiLocale: Lang = 'en'): CvState {
  return { schemaVersion: 1, settings: defaultSettings(uiLocale) };
}
