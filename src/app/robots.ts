import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/api/',
          '/_next/',
          '/private/',
          '/login',
          '/signup',
          '/settings',
          '/notifications',
          '/search?*',
          '/ask',
          '/profile?*',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/admin/',
          '/api/',
          '/_next/',
          '/private/',
          '/login',
          '/signup',
          '/settings',
          '/notifications',
          '/search?*',
          '/ask',
          '/profile?*',
        ],
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: [
          '/admin/',
          '/api/',
          '/_next/',
          '/private/',
          '/login',
          '/signup',
          '/settings',
          '/notifications',
          '/search?*',
          '/ask',
          '/profile?*',
        ],
      },
    ],
    sitemap: 'https://Community.poddb.pro/sitemap.xml',
    host: 'https://Community.poddb.pro',
  }
}
