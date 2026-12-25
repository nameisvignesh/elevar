import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import Footer from './components/Footer';
import { Navigation } from './components/Navigation';
import { AuthProvider } from './components/AuthProvider';
import { withBasePath } from '@/lib/paths';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export const metadata: Metadata = {
  title: 'Elevar Studio — Personal Brand & Video Growth',
  description: 'Strategic content engines, retention-focused video production, and distribution systems for founders.',
  icons: {
    icon: withBasePath('/elevar-icon.png'),
    shortcut: withBasePath('/elevar-icon.png'),
    apple: withBasePath('/elevar-icon.png'),
  },
};

export const viewport: Viewport = {
  themeColor: '#fafafb',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const appShell = (
    <div className="min-h-screen flex flex-col bg-[#fafafb] text-[#0b0d12]">
      <Navigation />
      <div id="main-content" className="flex-1">
        {children}
      </div>
      <Footer />
    </div>
  );

  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <link rel="manifest" href={withBasePath('/manifest.webmanifest')} />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('elevar-theme')==='dark'){document.documentElement.classList.add('dark');}}catch(e){}",
          }}
        />
      </head>
      <body className="font-sans antialiased bg-[#fafafb] text-[#0b0d12]" suppressHydrationWarning>
        {clerkPublishableKey ? (
          <AuthProvider publishableKey={clerkPublishableKey}>{appShell}</AuthProvider>
        ) : (
          appShell
        )}
      </body>
    </html>
  );
}
