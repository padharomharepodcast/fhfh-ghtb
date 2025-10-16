// Removed Firebase imports - now using Supabase through database functions
import { Question, Article, Poll, Tag } from '@/lib/types';
import { getQuestionsByUserId, getAnsweredQuestionsByUserId, getArticlesByUserId, getPollsByUserId, getQuestions, getArticles, getPolls } from '@/lib/database';

// Combine all content types into a single type for easier processing
type ContentItem = (Question | Article | Poll) & { contentType: 'question' | 'article' | 'poll' };

/**
 * Gathers a user's interest profile based on the tags of content they've interacted with.
 * @param userId The ID of the user.
 * @returns A map of tag names to their frequency.
 */
async function getUserInterestProfile(userId: string): Promise<Map<string, number>> {
    const tagFrequency = new Map<string, number>();

    // Return empty profile if user ID is invalid
    if (!userId || userId === 'undefined' || userId === 'null') {
        return tagFrequency;
    }

    const [
        questionsAsked,
        questionsAnswered,
        articlesWritten,
        pollsCreated
    ] = await Promise.all([
        getQuestionsByUserId(userId),
        getAnsweredQuestionsByUserId(userId),
        getArticlesByUserId(userId),
        getPollsByUserId(userId)
    ]);

    const allContent = [...questionsAsked, ...questionsAnswered, ...articlesWritten, ...pollsCreated];

    for (const item of allContent) {
        if ('tags' in item && item.tags) {
            for (const tag of item.tags) {
                tagFrequency.set(tag.name, (tagFrequency.get(tag.name) || 0) + 1);
            }
        }
    }

    return tagFrequency;
}

/**
 * Fetches a pool of candidate content for recommendations.
 * @param excludeIds A set of content IDs to exclude (e.g., content the user has already seen).
 * @returns A list of content items.
 */
async function getCandidateContent(userId: string): Promise<ContentItem[]> {
    try {
        // Get recent content (last 30 days) for better recommendations
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const [questions, articles, polls] = await Promise.all([
            getQuestions(),
            getArticles(),
            getPolls()
        ]);

        const allContent: ContentItem[] = [
            ...questions.map(q => ({ ...q, contentType: 'question' as const })),
            ...articles.map(a => ({ ...a, contentType: 'article' as const })),
            ...polls.map(p => ({ ...p, contentType: 'poll' as const }))
        ];
        
        // Filter out content created by the current user and get recent content
        return allContent
            .filter(item => item.author.id !== userId)
            .filter(item => new Date(item.createdAt) >= thirtyDaysAgo);
    } catch (error) {
        console.error("Error fetching candidate content:", error);
        return [];
    }
}

/**
 * Generates content suggestions for a given user.
 * @param userId The ID of the user to generate suggestions for.
 * @param count The number of suggestions to return.
 * @returns A ranked list of suggested content items.
 */
export async function getSuggestionsForUser(userId: string, count: number = 10): Promise<ContentItem[]> {
    try {
        // Return empty suggestions for invalid user IDs
        if (!userId || userId === 'undefined' || userId === 'null') {
            return [];
        }
        
        const interestProfile = await getUserInterestProfile(userId);
        const candidates = await getCandidateContent(userId);

        const scoredContent = candidates.map(item => {
            let score = 0;

            // 1. Tag Relevance Score (40% weight)
            if ('tags' in item && item.tags && item.tags.length > 0) {
                for (const tag of item.tags) {
                    if (interestProfile.has(tag.name)) {
                        score += interestProfile.get(tag.name)! * 3; // Higher weight for matching tags
                    }
                }
            } else {
                // If no tags match, give a small base score
                score += 1;
            }

            // 2. Recency Score (30% weight)
            const now = new Date().getTime();
            const contentDate = new Date(item.createdAt).getTime();
            const ageInDays = (now - contentDate) / (1000 * 3600 * 24);
            score += Math.max(0, 15 - ageInDays * 0.5); // Higher score for newer content

            // 3. Popularity Score (30% weight)
            if ('upvotes' in item && item.upvotes > 0) {
                score += Math.log(item.upvotes + 1) * 2; // Logarithmic scaling for upvotes
            }
            if ('views' in item && item.views && item.views > 0) {
                score += Math.log(item.views + 1) * 0.5; // Logarithmic scaling for views
            }
            if ('totalVotes' in item && item.totalVotes > 0) {
                score += Math.log(item.totalVotes + 1) * 1.5; // Logarithmic scaling for votes
            }

            // 4. Content Type Bonus
            if (item.contentType === 'article') {
                score += 2; // Articles get slight bonus
            } else if (item.contentType === 'poll') {
                score += 1; // Polls get small bonus
            }

            return { ...item, score };
        });

        // Sort by score descending
        scoredContent.sort((a, b) => b.score - a.score);

        return scoredContent.slice(0, count);
    } catch (error) {
        console.error("Error generating suggestions:", error);
        // Return empty array if suggestions fail
        return [];
    }
}
