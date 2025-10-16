import { MetadataRoute } from 'next'
import { getQuestions, getArticles, getPolls, getAllUsers } from '@/lib/database'
import { podcastKeywords } from '@/lib/podcast-keywords'
import { homepageKeywords } from '@/lib/homepage-keywords'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://Community.poddb.pro'
  
  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/forum`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/articles`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/polls`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/search`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/ask`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/profile`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/guidelines`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.4,
    },
  ]

  // Dynamic pages
  let dynamicPages: MetadataRoute.Sitemap = []
  
  try {
    // Get all dynamic content
    const [questions, articles, polls, users] = await Promise.all([
      getQuestions(),
      getArticles(),
      getPolls(),
      getAllUsers(),
    ])

    // Add question pages
    questions.forEach(question => {
      const lastModified = question.createdAt ? new Date(question.createdAt) : new Date()
      if (!isNaN(lastModified.getTime())) {
        dynamicPages.push({
          url: `${baseUrl}/question/${question.id}`,
          lastModified,
          changeFrequency: 'weekly',
          priority: 0.8,
        })
      }
    })

    // Add article pages
    articles.forEach(article => {
      const lastModified = article.createdAt ? new Date(article.createdAt) : new Date()
      if (!isNaN(lastModified.getTime())) {
        dynamicPages.push({
          url: `${baseUrl}/articles/${article.id}`,
          lastModified,
          changeFrequency: 'monthly',
          priority: 0.9,
        })
      }
    })

    // Add poll pages
    polls.forEach(poll => {
      const lastModified = poll.createdAt ? new Date(poll.createdAt) : new Date()
      if (!isNaN(lastModified.getTime())) {
        dynamicPages.push({
          url: `${baseUrl}/polls/${poll.id}`,
          lastModified,
          changeFrequency: 'weekly',
          priority: 0.7,
        })
      }
    })

    // Add user profile pages
    users.forEach(user => {
      dynamicPages.push({
        url: `${baseUrl}/profile/${user.id}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.6,
      })
    })
  } catch (error) {
    console.error('Error generating dynamic sitemap entries:', error)
  }

  // Add podcast keyword pages
  const keywordPages: MetadataRoute.Sitemap = podcastKeywords.map((keyword) => ({
    url: `${baseUrl}${keyword.url}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: keyword.priority,
  }))

  // Add homepage variations
  const homepageVariations: MetadataRoute.Sitemap = homepageKeywords.map((keyword) => ({
    url: `${baseUrl}${keyword.url}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: keyword.priority,
  }))

  return [...staticPages, ...dynamicPages, ...keywordPages, ...homepageVariations]
}
