
import { MainLayout } from '@/components/layout/main-layout';
import { getQuestions, getArticles, getPolls, getRightSidebarData } from '@/lib/database';
import { RightSidebar } from '@/components/layout/right-sidebar';
import type { Tag, User, Question, Article, Poll } from '@/lib/types';
import { HomePageClient } from '@/components/home/home-page-client';
import { generateForumStructuredData, generateFAQStructuredData } from '@/lib/seo';
import { homepageKeywords, generateHomepageStructuredData } from '@/lib/homepage-keywords';
import { Metadata } from 'next';

// Generate metadata for homepage variations
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ keyword?: string }> }): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const keywordParam = resolvedSearchParams?.keyword;
  
  // Find matching keyword variation
  const keywordData = homepageKeywords.find(k => k.url.includes(keywordParam || ''));
  
  if (keywordData) {
    return {
      title: keywordData.title,
      description: keywordData.description,
      keywords: [
        keywordData.keyword,
        'podcast community',
        'podcast forum',
        'podcast discussion',
        'podcast platform',
        'podcast network',
        'podcast directory',
        'podcast reviews',
        'podcast recommendations',
        'podcast discovery',
        'podcast sharing',
        'podcast listening',
        'podcast creators',
        'podcast hosting',
        'podcast equipment',
        'podcast marketing',
        'podcast analytics',
        'podcast monetization',
        'podcast editing',
        'podcast interviews',
        'podcast storytelling',
        'podcast branding',
        'podcast distribution',
        'podcast promotion',
        'podcast collaboration',
        'podcast trends',
        'podcast technology',
        'podcast industry',
        'podcast audience',
        'podcast content'
      ],
      authors: [{ name: 'PodDB Community' }],
      creator: 'PodDB Community',
      publisher: 'PodDB Community',
      formatDetection: {
        email: false,
        address: false,
        telephone: false,
      },
      metadataBase: new URL('https://community.poddb.pro'),
      alternates: {
        canonical: `https://community.poddb.pro${keywordData.url}`,
      },
      openGraph: {
        title: keywordData.title,
        description: keywordData.description,
        url: `https://community.poddb.pro${keywordData.url}`,
        siteName: 'PodDB Community',
        images: [
          {
            url: `https://community.poddb.pro/api/og?title=${encodeURIComponent(keywordData.title)}&description=${encodeURIComponent(keywordData.description)}`,
            width: 1200,
            height: 630,
            alt: keywordData.title,
          },
        ],
        locale: 'en_US',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: keywordData.title,
        description: keywordData.description,
        images: [`https://community.poddb.pro/api/og?title=${encodeURIComponent(keywordData.title)}&description=${encodeURIComponent(keywordData.description)}`],
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-video-preview': -1,
          'max-image-preview': 'large',
          'max-snippet': -1,
        },
      },
      verification: {
        google: 'your-google-verification-code',
      },
    };
  }

  // Default homepage metadata
  return {
    title: 'PodDB Community - The Ultimate Podcast Discussion Platform',
    description: 'Join the largest podcast community where enthusiasts share insights, discuss episodes, and connect with fellow podcast lovers. Discover new shows, share recommendations, and engage in meaningful conversations.',
    keywords: [
      'podcast community',
      'podcast forum',
      'podcast discussion',
      'podcast platform',
      'podcast network',
      'podcast directory',
      'podcast reviews',
      'podcast recommendations',
      'podcast discovery',
      'podcast sharing',
      'podcast listening',
      'podcast creators'
    ],
    authors: [{ name: 'PodDB Community' }],
    creator: 'PodDB Community',
    publisher: 'PodDB Community',
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL('https://community.poddb.pro'),
    alternates: {
      canonical: 'https://community.poddb.pro',
    },
    openGraph: {
      title: 'PodDB Community - The Ultimate Podcast Discussion Platform',
      description: 'Join the largest podcast community where enthusiasts share insights, discuss episodes, and connect with fellow podcast lovers.',
      url: 'https://community.poddb.pro',
      siteName: 'PodDB Community',
      images: [
        {
          url: 'https://community.poddb.pro/api/og?title=PodDB Community&description=The Ultimate Podcast Discussion Platform',
          width: 1200,
          height: 630,
          alt: 'PodDB Community',
        },
      ],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'PodDB Community - The Ultimate Podcast Discussion Platform',
      description: 'Join the largest podcast community where enthusiasts share insights, discuss episodes, and connect with fellow podcast lovers.',
      images: ['https://community.poddb.pro/api/og?title=PodDB Community&description=The Ultimate Podcast Discussion Platform'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: {
      google: 'your-google-verification-code',
    },
  };
}

export default async function Home({ searchParams }: { searchParams: Promise<{ keyword?: string }> }) {
  let questionsData: Question[] = [];
  let articlesData: Article[] = [];
  let pollsData: Poll[] = [];
  let sidebarData: { trendingTags: Tag[]; usersToFollow: User[] } = { trendingTags: [], usersToFollow: [] };

  try {
    [questionsData, articlesData, pollsData, sidebarData] = await Promise.all([
      getQuestions(),
      getArticles(),
      getPolls(),
      getRightSidebarData(),
    ]);
  } catch (error) {
    console.error("Failed to load home page data:", error);
    // Render the page with empty data if the database fails
  }

  // Get keyword data for current variation
  const resolvedSearchParams = await searchParams;
  const keywordParam = resolvedSearchParams?.keyword;
  const keywordData = homepageKeywords.find(k => k.url.includes(keywordParam || ''));

  // Create popular content (sorted by upvotes)
  const popularQuestions = [...questionsData].sort((a, b) => b.upvotes - a.upvotes);
  const popularArticles = [...articlesData].sort((a, b) => b.upvotes - a.upvotes);
  const popularPolls = [...pollsData].sort((a, b) => b.totalVotes - a.totalVotes);
  
  // Create following content (filter by specific users for now)
  const followingQuestions = questionsData.filter(q => q.author && (q.author.id === 'user-2' || q.author.id === 'user-3'));
  const followingArticles = articlesData.filter(a => a.author && (a.author.id === 'user-2' || a.author.id === 'user-3'));
  const followingPolls = pollsData.filter(p => p.author && (p.author.id === 'user-2' || p.author.id === 'user-3'));

  return (
    <>
      {/* Dynamic Structured Data for Keyword Variations */}
      {keywordData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(generateHomepageStructuredData(
              keywordData.keyword,
              keywordData.title,
              keywordData.description,
              keywordData.url
            ))
          }}
        />
      )}
      
      {/* Structured Data for Homepage */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateForumStructuredData(questionsData))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateFAQStructuredData(questionsData))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "Latest Podcast Articles",
            "description": "Recent articles and guides from the podcast community",
            "url": "https://community.poddb.pro",
            "numberOfItems": articlesData.length,
            "itemListElement": articlesData.slice(0, 10).map((article, index) => ({
              "@type": "ListItem",
              "position": index + 1,
              "item": {
                "@type": "Article",
                "headline": article.title,
                "description": article.description,
                "url": `https://community.poddb.pro/articles/${article.id}`,
                "author": {
                  "@type": "Person",
                  "name": article.author.name
                },
                "datePublished": article.createdAt
              }
            }))
          })
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "Active Community Polls",
            "description": "Current polls and surveys in the podcast community",
            "url": "https://community.poddb.pro",
            "numberOfItems": pollsData.length,
            "itemListElement": pollsData.slice(0, 10).map((poll, index) => ({
              "@type": "ListItem",
              "position": index + 1,
              "item": {
                "@type": "Question",
                "name": poll.question,
                "url": `https://community.poddb.pro/polls/${poll.id}`,
                "author": {
                  "@type": "Person",
                  "name": poll.author.name
                },
                "dateCreated": poll.createdAt,
                "answerCount": poll.totalVotes
              }
            }))
          })
        }}
      />
      
      <MainLayout sidebar={<RightSidebar />}>
        <HomePageClient 
          allQuestions={questionsData}
          allArticles={articlesData}
          allPolls={pollsData}
          popularQuestions={popularQuestions}
          popularArticles={popularArticles}
          popularPolls={popularPolls}
          followingQuestions={followingQuestions}
          followingArticles={followingArticles}
          followingPolls={followingPolls}
        />
      </MainLayout>
    </>
  );
}
