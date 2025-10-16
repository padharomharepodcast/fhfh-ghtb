import { Metadata } from 'next';
import type { Question, Article, Poll, User, Tag } from '@/lib/types';

const baseUrl = 'https://community.poddb.pro';
const siteName = 'PodDB Community';
const siteDescription = 'The official podcast community platform for podcasters worldwide. Connect, learn, share expertise, and grow with fellow podcast creators.';

// Base metadata configuration
export const baseMetadata: Metadata = {
  metadataBase: new URL(baseUrl),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: baseUrl,
    siteName,
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@poddbcommunity',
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
    yandex: 'your-yandex-verification-code',
    yahoo: 'your-yahoo-verification-code',
  },
};

// Generate structured data for different content types
export function generateQuestionStructuredData(question: Question) {
  return {
    "@context": "https://schema.org",
    "@type": "Question",
    "name": question.title,
    "text": question.content,
    "author": {
      "@type": "Person",
      "name": question.author.name,
      "url": `${baseUrl}/profile/${question.author.id}`
    },
    "dateCreated": question.createdAt,
    "upvoteCount": question.upvotes,
    "downvoteCount": question.downvotes,
    "answerCount": question.answers.length,
    "acceptedAnswer": question.answers.find(a => a.upvotes > 0) ? {
      "@type": "Answer",
      "text": question.answers.find(a => a.upvotes > 0)?.content,
      "author": {
        "@type": "Person",
        "name": question.answers.find(a => a.upvotes > 0)?.author.name
      },
      "upvoteCount": question.answers.find(a => a.upvotes > 0)?.upvotes
    } : undefined,
    "suggestedAnswer": question.answers.map(answer => ({
      "@type": "Answer",
      "text": answer.content,
      "author": {
        "@type": "Person",
        "name": answer.author.name,
        "url": `${baseUrl}/profile/${answer.author.id}`
      },
      "dateCreated": answer.createdAt,
      "upvoteCount": answer.upvotes
    })),
    "keywords": question.tags.map(tag => tag.name).join(', '),
    "url": `${baseUrl}/question/${question.id}`,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${baseUrl}/question/${question.id}`
    }
  };
}

export function generateArticleStructuredData(article: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": article.title,
    "description": article.description,
    "articleBody": article.content,
    "author": {
      "@type": "Person",
      "name": article.author.name,
      "url": `${baseUrl}/profile/${article.author.id}`
    },
    "publisher": {
      "@type": "Organization",
      "name": siteName,
      "url": baseUrl,
      "logo": {
        "@type": "ImageObject",
        "url": `${baseUrl}/logo.png`
      }
    },
    "datePublished": article.createdAt,
    "dateModified": article.createdAt,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${baseUrl}/articles/${article.id}`
    },
    "keywords": article.tags.map(tag => tag.name).join(', '),
    "articleSection": article.type,
    "wordCount": article.content ? article.content.split(' ').length : 0,
    "url": `${baseUrl}/articles/${article.id}`,
    "image": article.featured ? `${baseUrl}/api/og?title=${encodeURIComponent(article.title)}` : undefined
  };
}

export function generatePollStructuredData(poll: Poll) {
  return {
    "@context": "https://schema.org",
    "@type": "Question",
    "name": poll.question,
    "author": {
      "@type": "Person",
      "name": poll.author.name,
      "url": `${baseUrl}/profile/${poll.author.id}`
    },
    "dateCreated": poll.createdAt,
    "answerCount": poll.totalVotes,
    "suggestedAnswer": poll.options.map(option => ({
      "@type": "Answer",
      "text": option.text,
      "upvoteCount": option.votes
    })),
    "url": `${baseUrl}/polls/${poll.id}`,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${baseUrl}/polls/${poll.id}`
    }
  };
}

export function generateUserProfileStructuredData(user: User) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": user.name,
    "description": user.bio || `Podcast community member with ${user.reputation} reputation points`,
    "url": `${baseUrl}/profile/${user.id}`,
    "image": user.avatarUrl,
    "memberOf": {
      "@type": "Organization",
      "name": siteName,
      "url": baseUrl
    },
    "knowsAbout": user.badges.map(badge => badge.name),
    "interactionStatistic": [
      {
        "@type": "InteractionCounter",
        "interactionType": "https://schema.org/FollowAction",
        "userInteractionCount": user.followers || 0
      }
    ]
  };
}

export function generateForumStructuredData(questions: Question[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Podcast Community Forum",
    "description": "Latest questions and discussions from the podcast community",
    "url": `${baseUrl}/forum`,
    "numberOfItems": questions.length,
    "itemListElement": questions.slice(0, 10).map((question, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Question",
        "name": question.title,
        "url": `${baseUrl}/question/${question.id}`,
        "author": {
          "@type": "Person",
          "name": question.author.name
        },
        "dateCreated": question.createdAt,
        "answerCount": question.answers.length
      }
    }))
  };
}

export function generateFAQStructuredData(questions: Question[]) {
  const faqQuestions = questions.filter(q => q.answers.length > 0);
  
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqQuestions.slice(0, 20).map(question => ({
      "@type": "Question",
      "name": question.title,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": question.answers[0]?.content || question.content
      }
    }))
  };
}

export function generateBreadcrumbStructuredData(items: Array<{name: string, url: string}>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url
    }))
  };
}

// Generate metadata for different page types
export function generateQuestionMetadata(question: Question): Metadata {
  const title = `${question.title} | PodDB Community`;
  const description = question.content.length > 160 
    ? question.content.substring(0, 157) + '...' 
    : question.content;
  
  return {
    title,
    description,
    keywords: [
      'podcast question',
      'podcast discussion',
      ...question.tags.map(tag => tag.name),
      'podcast community',
      'podcast forum'
    ],
    openGraph: {
      title,
      description,
      url: `${baseUrl}/question/${question.id}`,
      type: 'article',
      images: [{
        url: `${baseUrl}/api/og?title=${encodeURIComponent(question.title)}&type=question`,
        width: 1200,
        height: 630,
        alt: question.title,
      }],
    },
    twitter: {
      title,
      description,
      images: [`${baseUrl}/api/og?title=${encodeURIComponent(question.title)}&type=question`],
    },
    alternates: {
      canonical: `/question/${question.id}`,
    },
  };
}

export function generateArticleMetadata(article: Article): Metadata {
  const title = `${article.title} | PodDB Community`;
  
  return {
    title,
    description: article.description,
    keywords: [
      'podcast article',
      'podcast guide',
      'podcast tips',
      ...article.tags.map(tag => tag.name),
      'podcast community',
      'podcast resources'
    ],
    openGraph: {
      title,
      description: article.description,
      url: `${baseUrl}/articles/${article.id}`,
      type: 'article',
      images: [{
        url: `${baseUrl}/api/og?title=${encodeURIComponent(article.title)}&type=article`,
        width: 1200,
        height: 630,
        alt: article.title,
      }],
    },
    twitter: {
      title,
      description: article.description,
      images: [`${baseUrl}/api/og?title=${encodeURIComponent(article.title)}&type=article`],
    },
    alternates: {
      canonical: `/articles/${article.id}`,
    },
  };
}

export function generatePollMetadata(poll: Poll): Metadata {
  const title = `${poll.question} | PodDB Community`;
  
  return {
    title,
    description: `Vote on this poll: ${poll.question}. ${poll.totalVotes} votes so far.`,
    keywords: [
      'podcast poll',
      'podcast survey',
      'podcast community',
      'podcast discussion',
      'podcast voting'
    ],
    openGraph: {
      title,
      description: `Vote on this poll: ${poll.question}`,
      url: `${baseUrl}/polls/${poll.id}`,
      type: 'article',
      images: [{
        url: `${baseUrl}/api/og?title=${encodeURIComponent(poll.question)}&type=poll`,
        width: 1200,
        height: 630,
        alt: poll.question,
      }],
    },
    twitter: {
      title,
      description: `Vote on this poll: ${poll.question}`,
      images: [`${baseUrl}/api/og?title=${encodeURIComponent(poll.question)}&type=poll`],
    },
    alternates: {
      canonical: `/polls/${poll.id}`,
    },
  };
}

export function generateUserProfileMetadata(user: User): Metadata {
  const title = `${user.name} | PodDB Community Profile`;
  const description = user.bio || `View ${user.name}'s profile on PodDB Community. ${user.reputation} reputation points, ${user.followers || 0} followers.`;
  
  return {
    title,
    description,
    keywords: [
      'podcast community',
      'podcast profile',
      user.name,
      'podcast creator',
      'podcast expert'
    ],
    openGraph: {
      title,
      description,
      url: `${baseUrl}/profile/${user.id}`,
      type: 'profile',
      images: user.avatarUrl ? [{
        url: user.avatarUrl,
        width: 400,
        height: 400,
        alt: `${user.name}'s profile picture`,
      }] : undefined,
    },
    twitter: {
      title,
      description,
      images: user.avatarUrl ? [user.avatarUrl] : undefined,
    },
    alternates: {
      canonical: `/profile/${user.id}`,
    },
  };
}

export function generateForumMetadata(): Metadata {
  return {
    title: 'Podcast Community Forum | PodDB Community',
    description: 'Join discussions, ask questions, and share knowledge with the podcast community. Get expert advice on podcasting, equipment, marketing, and more.',
    keywords: [
      'podcast forum',
      'podcast discussion',
      'podcast community',
      'podcast questions',
      'podcast help',
      'podcast advice',
      'podcast tips'
    ],
    openGraph: {
      title: 'Podcast Community Forum | PodDB Community',
      description: 'Join discussions, ask questions, and share knowledge with the podcast community.',
      url: `${baseUrl}/forum`,
      type: 'website',
    },
    twitter: {
      title: 'Podcast Community Forum | PodDB Community',
      description: 'Join discussions, ask questions, and share knowledge with the podcast community.',
    },
    alternates: {
      canonical: '/forum',
    },
  };
}

export function generateArticlesMetadata(): Metadata {
  return {
    title: 'Podcast Articles & Guides | PodDB Community',
    description: 'Discover expert podcast articles, guides, and resources. Learn about podcasting equipment, marketing strategies, production tips, and industry insights.',
    keywords: [
      'podcast articles',
      'podcast guides',
      'podcast resources',
      'podcast tips',
      'podcast marketing',
      'podcast equipment',
      'podcast production'
    ],
    openGraph: {
      title: 'Podcast Articles & Guides | PodDB Community',
      description: 'Discover expert podcast articles, guides, and resources.',
      url: `${baseUrl}/articles`,
      type: 'website',
    },
    twitter: {
      title: 'Podcast Articles & Guides | PodDB Community',
      description: 'Discover expert podcast articles, guides, and resources.',
    },
    alternates: {
      canonical: '/articles',
    },
  };
}

export function generatePollsMetadata(): Metadata {
  return {
    title: 'Podcast Community Polls | PodDB Community',
    description: 'Participate in podcast community polls and surveys. Share your opinions on podcasting trends, equipment preferences, and industry topics.',
    keywords: [
      'podcast polls',
      'podcast surveys',
      'podcast community',
      'podcast opinions',
      'podcast trends',
      'podcast voting'
    ],
    openGraph: {
      title: 'Podcast Community Polls | PodDB Community',
      description: 'Participate in podcast community polls and surveys.',
      url: `${baseUrl}/polls`,
      type: 'website',
    },
    twitter: {
      title: 'Podcast Community Polls | PodDB Community',
      description: 'Participate in podcast community polls and surveys.',
    },
    alternates: {
      canonical: '/polls',
    },
  };
}

// Utility function to clean and format text for SEO
export function cleanTextForSEO(text: string, maxLength: number = 160): string {
  return text
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .trim()
    .substring(0, maxLength)
    .replace(/\s+\S*$/, '') + (text.length > maxLength ? '...' : '');
}

// Generate sitemap entries for dynamic content
export function generateSitemapEntries(questions: Question[], articles: Article[], polls: Poll[], users: User[]) {
  const entries = [];
  
  // Add dynamic question pages
  questions.forEach(question => {
    entries.push({
      url: `${baseUrl}/question/${question.id}`,
      lastModified: new Date(question.createdAt),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    });
  });
  
  // Add dynamic article pages
  articles.forEach(article => {
    entries.push({
      url: `${baseUrl}/articles/${article.id}`,
      lastModified: new Date(article.createdAt),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    });
  });
  
  // Add dynamic poll pages
  polls.forEach(poll => {
    entries.push({
      url: `${baseUrl}/polls/${poll.id}`,
      lastModified: new Date(poll.createdAt),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    });
  });
  
  // Add user profile pages
  users.forEach(user => {
    entries.push({
      url: `${baseUrl}/profile/${user.id}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    });
  });
  
  return entries;
}
