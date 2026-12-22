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

// Security headers (SDD section 22), production only: the dev server needs eval for fast refresh.
// connect-src 'self' is what enforces R-62: the page cannot send anything to another site.
// 'wasm-unsafe-eval' stays: react-pdf's layout engine runs WebAssembly, and without it the PDF download
// fails (checked at T-39 with the browser tests).
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  // data: is react-pdf's built-in WebAssembly, fetched from inside the page. Nothing leaves the device.
  "connect-src 'self' data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  async headers() {
    return process.env.NODE_ENV === 'production' ? [{ source: '/:path*', headers: SECURITY_HEADERS }] : [];
  },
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
