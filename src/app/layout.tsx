import type { Metadata } from 'next';
import { IBM_Plex_Sans } from 'next/font/google';
import './globals.css';

const ibmPlex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-primary',
});

export const metadata: Metadata = {
  title: 'Antenna - Rapid Response Monitor',
  description: 'AI-powered real-time story monitoring and triage for communications teams',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Apply accent color from localStorage before first paint to avoid flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var accent = localStorage.getItem('antenna-accent');
                var accentLight = localStorage.getItem('antenna-accent-light');
                if (accent) document.documentElement.style.setProperty('--accent', accent);
                if (accentLight) document.documentElement.style.setProperty('--accent-light', accentLight);
              } catch(e) {}
            `,
          }}
        />
      </head>
      <body className={`${ibmPlex.variable}`} style={{ fontFamily: 'var(--font-primary), sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
