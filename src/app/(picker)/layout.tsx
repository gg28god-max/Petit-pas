import type { Metadata } from 'next';
import en from '../../../messages/en.json';
import { fontVariables } from '@/styles/fonts';
import '@/styles/globals.css';

// Root layout for "/" only. It sits outside [locale], so it has its own <html> (SDD section 4).
export const metadata: Metadata = {
  title: en.app.meta_title,
  description: en.app.meta_description,
};

export default function PickerLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
