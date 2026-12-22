import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { UNKNOWN_LOCALE_DESTINATION, UNKNOWN_LOCALE_SOURCE } from './src/i18n/unknown-locale-rewrite';

const withNextIntl = createNextIntlPlugin({
  requestConfig: './src/i18n/request.ts',
  experimental: {
    // Type-safe message keys, generated from the English file.
    createMessagesDeclaration: './messages/en.json',
  },
});

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // One bilingual 404 page for URLs outside /en and /fr (two root layouts, see SDD section 4).
    globalNotFound: true,
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [{ source: UNKNOWN_LOCALE_SOURCE, destination: UNKNOWN_LOCALE_DESTINATION }],
      fallback: [],
    };
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default withNextIntl(nextConfig);
