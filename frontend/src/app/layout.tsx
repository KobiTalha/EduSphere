import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { AppProviders } from '../components/providers/AppProviders';

const dmSans = localFont({
  src: './fonts/dm-sans-latin.woff2',
  weight: '100 900',
  style: 'normal',
  variable: '--font-dm-sans',
  display: 'swap',
});

const manrope = localFont({
  src: './fonts/manrope-latin.woff2',
  weight: '200 800',
  style: 'normal',
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'EduSphere — Learn without limits',
    template: '%s · EduSphere',
  },
  description:
    'EduSphere is a full-stack academic learning platform for students, teaching assistants, instructors, and administrators.',
  icons: {
    icon: '/favicon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#f6f7fb',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${manrope.variable}`}>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
