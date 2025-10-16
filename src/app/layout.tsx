import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';
import { cn } from '@/lib/utils';
import { ThemeProvider } from '@/components/theme-provider';
import { baseMetadata } from '@/lib/seo';

export const metadata: Metadata = {
  ...baseMetadata,
  title: {
    default: 'PodDB Community - Official Podcast Community Platform',
    template: '%s | PodDB Community'
  },
  description: 'Join the official PodDB Community - the premier platform for podcasters worldwide. Connect, learn, share expertise, and grow with fellow podcast creators. Discover trending content, ask questions, and participate in polls.',
  keywords: [
    'podcast community',
    'podcasters',
    'podcast platform',
    'podcast discussion',
    'podcast forum',
    'podcast articles',
    'podcast polls',
    'podcast networking',
    'podcast creators',
    'podcast industry',
    'podcast tools',
    'podcast resources',
    'podcast tips',
    'podcast marketing',
    'podcast production',
    'podcast equipment',
    'podcast hosting',
    'podcast monetization',
    'podcast editing',
    'podcast distribution'
  ],
  authors: [{ name: 'PodDB Community Team' }],
  creator: 'PodDB Community',
  publisher: 'PodDB Community',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    ...baseMetadata.openGraph,
    title: 'PodDB Community - Official Podcast Community Platform',
    description: 'Join the official PodDB Community - the premier platform for podcasters worldwide. Connect, learn, share expertise, and grow with fellow podcast creators.',
    images: [
      {
        url: '/api/og?title=PodDB Community - Official Podcast Community Platform&type=default',
        width: 1200,
        height: 630,
        alt: 'PodDB Community - Official Podcast Community Platform',
      },
    ],
  },
  twitter: {
    ...baseMetadata.twitter,
    title: 'PodDB Community - Official Podcast Community Platform',
    description: 'Join the official PodDB Community - the premier platform for podcasters worldwide. Connect, learn, share expertise, and grow with fellow podcast creators.',
    images: ['/api/og?title=PodDB Community - Official Podcast Community Platform&type=default'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "PodDB Community",
              "alternateName": "PodDB Community Platform",
              "url": "https://community.poddb.pro",
              "description": "The official podcast community platform for podcasters worldwide. Connect, learn, share expertise, and grow with fellow podcast creators.",
              "publisher": {
                "@type": "Organization",
                "name": "PodDB Community",
                "url": "https://community.poddb.pro",
                "logo": {
                  "@type": "ImageObject",
                  "url": "https://community.poddb.pro/logo.png",
                  "width": 200,
                  "height": 200
                },
                "sameAs": [
                  "https://twitter.com/poddbcommunity",
                  "https://facebook.com/poddbcommunity",
                  "https://linkedin.com/company/poddb-community"
                ]
              },
              "potentialAction": {
                "@type": "SearchAction",
                "target": {
                  "@type": "EntryPoint",
                  "urlTemplate": "https://community.poddb.pro/search?q={search_term_string}"
                },
                "query-input": "required name=search_term_string"
              },
              "mainEntity": {
                "@type": "ItemList",
                "name": "Podcast Community Features",
                "itemListElement": [
                  {
                    "@type": "ListItem",
                    "position": 1,
                    "name": "Forum",
                    "url": "https://community.poddb.pro/forum",
                    "description": "Ask questions and get answers from the podcast community"
                  },
                  {
                    "@type": "ListItem",
                    "position": 2,
                    "name": "Articles",
                    "url": "https://community.poddb.pro/articles",
                    "description": "Expert articles and guides on podcasting"
                  },
                  {
                    "@type": "ListItem",
                    "position": 3,
                    "name": "Polls",
                    "url": "https://community.poddb.pro/polls",
                    "description": "Participate in community polls and surveys"
                  }
                ]
              }
            })
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "PodDB Community",
              "url": "https://community.poddb.pro",
              "logo": "https://community.poddb.pro/logo.png",
              "description": "The official podcast community platform for podcasters worldwide",
              "foundingDate": "2024",
              "sameAs": [
                "https://twitter.com/poddbcommunity",
                "https://facebook.com/poddbcommunity",
                "https://linkedin.com/company/poddb-community"
              ],
              "contactPoint": {
                "@type": "ContactPoint",
                "contactType": "customer service",
                "url": "https://community.poddb.pro/contact"
              }
            })
          }}
        />
      </head>
      <body className={cn('min-h-screen bg-background font-body antialiased')}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
