// Used by next.config.ts. Any first segment that is not a language (/de, /enx, /hello/x) is sent to an
// address under /en that has no page, so it gets the bilingual global 404 (SDD section 4).
// Public files and /_next are served before afterFiles rewrites run, so they are never affected.
export const UNKNOWN_LOCALE_SOURCE = '/:first((?!(?:en|fr)(?:/|$))[^/]+)/:rest*';
export const UNKNOWN_LOCALE_DESTINATION = '/en/__unknown';
