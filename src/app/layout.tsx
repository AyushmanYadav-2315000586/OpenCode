import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'PulseBoard - Issue & Release Tracker',
  description: 'A developer/team issue & release tracker with a dark-first bento UI',
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en' className={geistSans.variable + ' ' + geistMono.variable + ' h-full antialiased'}>
      <body className='min-h-full flex flex-col bg-background text-foreground'>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}