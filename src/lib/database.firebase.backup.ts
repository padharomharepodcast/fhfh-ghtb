/**
 * @fileoverview This file provides a comprehensive database abstraction layer for Firebase.
 * It defines a consistent interface for interacting with the database including:
 * - Firestore operations (CRUD for all collections)
 * - Authentication operations
 * - AI Agent operations
 * - Content generation and management
 * 
 * To migrate to a different database, only this file needs to be changed.
 */

import { db, auth } from '@/lib/firebase';
import { 
  collection, 
  getDocs, 
  getDoc, 
  addDoc, 
  doc, 
  setDoc,
  query, 
  where, 
  orderBy, 
  Timestamp,
  collectionGroup,
  updateDoc,
  deleteDoc,
  limit,
  startAfter,
  DocumentSnapshot,
  increment
} from 'firebase/firestore';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser
} from 'firebase/auth';
import type { Question, Answer, Tag, User, Comment, Notification, Article, Poll, Badge, ModerationStatus, ContentType, ModerationAction, AdminStats, UserRole, AdminUser } from '@/lib/types';

// --- TYPE DEFINITIONS ---
// Re-exporting types for easy access from other parts of the app
export type { Question, Answer, Tag, User, Comment, Notification, Article, Poll, Badge };


// --- FIRESTORE IMPLEMENTATION ---

// Helper to convert Firestore timestamp or date string to a readable string like "2 days ago"
const formatTimeAgo = (timestamp: Timestamp | string): string => {
  let date: Date;
  
  // Handle both Firestore Timestamp objects and ISO string dates
  if (typeof timestamp === 'string') {
    date = new Date(timestamp);
  } else if (timestamp && typeof timestamp.toDate === 'function') {
    date = timestamp.toDate();
  } else {
    return 'Unknown date';
  }
  
  // Check if date is valid
  if (isNaN(date.getTime())) {
    return 'Unknown date';
  }
  
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return "Just now";
};

const toUser = (data: any, id: string): User => {
    const userData = { ...data, id };
    if (data.lastActive && data.lastActive.toDate) {
        userData.lastActive = formatTimeAgo(data.lastActive);
    }
    if (data.joinDate && data.joinDate.toDate) {
        userData.joinDate = formatTimeAgo(data.joinDate);
    }
    return userData as User;
}

const toQuestion = async (data: any, id: string): Promise<Question | null> => {
    if (!data || !data.authorId) return null;
    try {
        let author = await getUserById(data.authorId);
        if (!author) {
            author = { id: 'unknown', name: 'Unknown User', reputation: 0, badges: [] };
        }

        const answers = await getAnswersForQuestion(id);

        return {
            ...data,
            id,
            author,
            answers,
            createdAt: data.createdAt ? formatTimeAgo(data.createdAt) : 'Unknown date',
            sortDate: data.createdAt?.toDate().toISOString() || new Date().toISOString(),
        } as Question;
    } catch (error) {
        console.error(`Error processing question ${id}:`, error);
        return null;
    }
};

const toAnswer = async (data: any, id: string): Promise<Answer | null> => {
    if (!data) return null;
    try {
        // Check if author data is already embedded (new format) or if we need to fetch it (old format)
        let author;
        if (data.author && data.author.id) {
            // New format: author data is already embedded
            author = data.author;
        } else if (data.authorId) {
            // Old format: fetch author data
            author = await getUserById(data.authorId);
            if (!author) return null;
        } else {
            return null;
        }

        const comments: Comment[] = [];

        return {
            ...data,
            id,
            author,
            comments: comments,
            createdAt: data.createdAt ? formatTimeAgo(data.createdAt) : 'Unknown date',
            sortDate: data.createdAt?.toDate?.()?.toISOString() || data.createdAt || new Date().toISOString(),
        } as Answer;
    } catch (error) {
        console.error(`Error processing answer ${id}:`, error);
        return null;
    }
};

const toArticle = async (data: any, id: string): Promise<Article | null> => {
    if (!data || !data.authorId) return null;
    try {
        const author = await getUserById(data.authorId);
        if (!author) return null;

        return {
            ...data,
            id,
            author,
            createdAt: data.createdAt ? formatTimeAgo(data.createdAt) : 'Unknown date',
            sortDate: data.createdAt?.toDate().toISOString() || new Date().toISOString(),
        } as Article;
    } catch (error) {
        console.error(`Error processing article ${id}:`, error);
        return null;
    }
};

const toPoll = async (data: any, id: string): Promise<Poll | null> => {
    if (!data || !data.authorId) return null;
    try {
        const author = await getUserById(data.authorId);
        if (!author) return null;

        const totalVotes = data.options.reduce((sum: number, option: any) => sum + option.votes, 0);
        return {
            ...data,
            id,
            author,
            totalVotes,
            createdAt: data.createdAt ? formatTimeAgo(data.createdAt) : 'Unknown date',
            sortDate: data.createdAt?.toDate().toISOString() || new Date().toISOString(),
        } as Poll;
    } catch (error) {
        console.error(`Error processing poll ${id}:`, error);
        return null;
    }
};

async function getAnswersForQuestion(questionId: string): Promise<Answer[]> {
    try {
        // Query the top-level answers collection for answers to this question
        const answersQuery = query(
            collection(db, 'answers'),
            where('questionId', '==', questionId)
        );
        const answerSnapshot = await getDocs(answersQuery);
        const answers = await Promise.all(answerSnapshot.docs.map(doc => toAnswer(doc.data(), doc.id)));
        
        // Sort by creation date (newest first) since we can't use orderBy with where clause
        return answers.filter((a): a is Answer => a !== null).sort((a, b) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            return dateB.getTime() - dateA.getTime();
        });
    } catch (error) {
        console.error(`Error fetching answers for question ${questionId}:`, error);
        // Return an empty array in case of an error to prevent the entire question from failing to load.
        return [];
    }
}

export async function getQuestions(): Promise<Question[]> {
  try {
    const questionsCol = collection(db, 'questions');
    const q = query(questionsCol, orderBy('createdAt', 'desc'));
    const questionSnapshot = await getDocs(q);
    const questions = await Promise.all(questionSnapshot.docs.map(doc => toQuestion(doc.data(), doc.id)));
    return questions.filter((q): q is Question => q !== null);
  } catch(error) {
      console.error("Error fetching questions:", error);
      return [];
  }
}

export async function getQuestionById(id: string): Promise<Question | undefined> {
    try {
        const docRef = doc(db, 'questions', id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            const question = await toQuestion(data, docSnap.id);
            return question || undefined;
        } else {
            console.log(`No question found with id: ${id}`);
            return undefined;
        }
    } catch (error) {
        console.error("Error fetching question by ID:", error);
        return undefined;
    }
}

export async function getAnswerById(id: string): Promise<Answer | undefined> {
    try {
        const answerDoc = await getDoc(doc(db, 'answers', id));
        if (!answerDoc.exists()) {
            return undefined;
        }
        const data = answerDoc.data();
        const answer = await toAnswer(data, id);
        return answer || undefined;
    } catch (error) {
        console.error("Error fetching answer:", error);
        return undefined;
    }
}

export async function getArticleById(id: string): Promise<Article | undefined> {
    try {
        const articleDoc = await getDoc(doc(db, 'articles', id));
        if (!articleDoc.exists()) {
            return undefined;
        }
        const data = articleDoc.data();
        const article = await toArticle(data, id);
        return article || undefined;
    } catch (error) {
        console.error("Error fetching article:", error);
        return undefined;
    }
}

export async function getPollById(id: string): Promise<Poll | undefined> {
    try {
        const pollDoc = await getDoc(doc(db, 'polls', id));
        if (!pollDoc.exists()) {
            return undefined;
        }
        const data = pollDoc.data();
        const poll = await toPoll(data, id);
        return poll || undefined;
    } catch (error) {
        console.error("Error fetching poll:", error);
        return undefined;
    }
}

export async function getCommentById(id: string): Promise<Comment | undefined> {
    try {
        const commentDoc = await getDoc(doc(db, 'comments', id));
        if (!commentDoc.exists()) {
            return undefined;
        }
        const data = commentDoc.data();
        return {
            id: id,
            ...data
        } as Comment;
    } catch (error) {
        console.error("Error fetching comment:", error);
        return undefined;
    }
}

export async function getNotificationById(id: string): Promise<Notification | undefined> {
    try {
        const notificationDoc = await getDoc(doc(db, 'notifications', id));
        if (!notificationDoc.exists()) {
            return undefined;
        }
        const data = notificationDoc.data();
        return {
            id: id,
            ...data
        } as Notification;
    } catch (error) {
        console.error("Error fetching notification:", error);
        return undefined;
    }
}

export async function getTagById(id: string): Promise<Tag | undefined> {
    try {
        const tagDoc = await getDoc(doc(db, 'tags', id));
        if (!tagDoc.exists()) {
            return undefined;
        }
        const data = tagDoc.data();
        return {
            id: id,
            ...data
        } as Tag;
    } catch (error) {
        console.error("Error fetching tag:", error);
        return undefined;
    }
}

export async function getBadgeById(id: string): Promise<Badge | undefined> {
    try {
        const badgeDoc = await getDoc(doc(db, 'badges', id));
        if (!badgeDoc.exists()) {
            return undefined;
        }
        const data = badgeDoc.data();
        return {
            id: id,
            ...data
        } as Badge;
    } catch (error) {
        console.error("Error fetching badge:", error);
        return undefined;
    }
}

export async function getModerationActionById(id: string): Promise<ModerationAction | undefined> {
    try {
        const actionDoc = await getDoc(doc(db, 'moderation_actions', id));
        if (!actionDoc.exists()) {
            return undefined;
        }
        const data = actionDoc.data();
        return {
            id: id,
            ...data
        } as ModerationAction;
    } catch (error) {
        console.error("Error fetching moderation action:", error);
        return undefined;
    }
}

export async function getSystemReportById(id: string): Promise<any | undefined> {
    try {
        const reportDoc = await getDoc(doc(db, 'system_reports', id));
        if (!reportDoc.exists()) {
            return undefined;
        }
        const data = reportDoc.data();
        return {
            id: id,
            ...data
        };
    } catch (error) {
        console.error("Error fetching system report:", error);
        return undefined;
    }
}

export async function getContentReviewById(id: string): Promise<any | undefined> {
    try {
        const reviewDoc = await getDoc(doc(db, 'content_reviews', id));
        if (!reviewDoc.exists()) {
            return undefined;
        }
        const data = reviewDoc.data();
        return {
            id: id,
            ...data
        };
    } catch (error) {
        console.error("Error fetching content review:", error);
        return undefined;
    }
}

export async function getInteractionById(id: string): Promise<any | undefined> {
    try {
        const interactionDoc = await getDoc(doc(db, 'interactions', id));
        if (!interactionDoc.exists()) {
            return undefined;
        }
        const data = interactionDoc.data();
        return {
            id: id,
            ...data
        };
    } catch (error) {
        console.error("Error fetching interaction:", error);
        return undefined;
    }
}

export async function getContentSchedulerById(id: string): Promise<any | undefined> {
    try {
        const schedulerDoc = await getDoc(doc(db, 'content_schedulers', id));
        if (!schedulerDoc.exists()) {
            return undefined;
        }
        const data = schedulerDoc.data();
        return {
            id: id,
            ...data
        };
    } catch (error) {
        console.error("Error fetching content scheduler:", error);
        return undefined;
    }
}

export async function getAIProviderConfigById(id: string): Promise<any | undefined> {
    try {
        const providerDoc = await getDoc(doc(db, 'ai_providers', id));
        if (!providerDoc.exists()) {
            return undefined;
        }
        const data = providerDoc.data();
        return {
            id: id,
            ...data
        };
    } catch (error) {
        console.error("Error fetching AI provider config:", error);
        return undefined;
    }
}

export async function getAgentActivityById(id: string): Promise<any | undefined> {
    try {
        const activityDoc = await getDoc(doc(db, 'ai_agent_activity', id));
        if (!activityDoc.exists()) {
            return undefined;
        }
        const data = activityDoc.data();
        return {
            id: id,
            ...data
        };
    } catch (error) {
        console.error("Error fetching agent activity:", error);
        return undefined;
    }
}

export async function getSystemReports(): Promise<any[]> {
    try {
        const reportsQuery = query(collection(db, 'system_reports'));
        const snapshot = await getDocs(reportsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error("Error fetching system reports:", error);
        return [];
    }
}

export async function getContentSchedulers(): Promise<any[]> {
    try {
        const schedulersQuery = query(collection(db, 'content_schedulers'));
        const snapshot = await getDocs(schedulersQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error("Error fetching content schedulers:", error);
        return [];
    }
}

export async function getBadges(): Promise<Badge[]> {
    try {
        const badgesQuery = query(collection(db, 'badges'));
        const snapshot = await getDocs(badgesQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Badge[];
    } catch (error) {
        console.error("Error fetching badges:", error);
        return [];
    }
}

export async function getModerationActionsByUserId(userId: string): Promise<ModerationAction[]> {
    try {
        const actionsQuery = query(
            collection(db, 'moderation_actions'),
            where('adminId', '==', userId)
        );
        const snapshot = await getDocs(actionsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as ModerationAction[];
    } catch (error) {
        console.error("Error fetching moderation actions by user ID:", error);
        return [];
    }
}

export async function getModerationActionsByContentId(contentId: string): Promise<ModerationAction[]> {
    try {
        const actionsQuery = query(
            collection(db, 'moderation_actions'),
            where('contentId', '==', contentId)
        );
        const snapshot = await getDocs(actionsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as ModerationAction[];
    } catch (error) {
        console.error("Error fetching moderation actions by content ID:", error);
        return [];
    }
}

export async function getModerationActionsByContentType(contentType: string): Promise<ModerationAction[]> {
    try {
        const actionsQuery = query(
            collection(db, 'moderation_actions'),
            where('contentType', '==', contentType)
        );
        const snapshot = await getDocs(actionsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as ModerationAction[];
    } catch (error) {
        console.error("Error fetching moderation actions by content type:", error);
        return [];
    }
}

export async function getModerationActionsByActionType(actionType: string): Promise<ModerationAction[]> {
    try {
        const actionsQuery = query(
            collection(db, 'moderation_actions'),
            where('actionType', '==', actionType)
        );
        const snapshot = await getDocs(actionsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as ModerationAction[];
    } catch (error) {
        console.error("Error fetching moderation actions by action type:", error);
        return [];
    }
}

export async function getModerationActionsByStatus(status: string): Promise<ModerationAction[]> {
    try {
        const actionsQuery = query(
            collection(db, 'moderation_actions'),
            where('status', '==', status)
        );
        const snapshot = await getDocs(actionsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as ModerationAction[];
    } catch (error) {
        console.error("Error fetching moderation actions by status:", error);
        return [];
    }
}

export async function getModerationActionsByDateRange(startDate: Date, endDate: Date): Promise<ModerationAction[]> {
    try {
        const actionsQuery = query(
            collection(db, 'moderation_actions'),
            where('createdAt', '>=', startDate),
            where('createdAt', '<=', endDate)
        );
        const snapshot = await getDocs(actionsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as ModerationAction[];
    } catch (error) {
        console.error("Error fetching moderation actions by date range:", error);
        return [];
    }
}

export async function createQuestion(data: { title: string; content: string; tags: string; userId: string }): Promise<{id: string} | {success: false, message: string}> {
    try {
        // Check if Firebase is available
        if (!db) {
            console.warn('Firebase not initialized, using mock data for development');
            // Return a mock ID for development
            return { id: `mock-question-${Date.now()}` };
        }

        const tagNames = data.tags.toLowerCase().split(' ').filter(t => t.trim() !== '');
        
        const questionTags = tagNames.map(name => ({
             id: `tag-${name}`, // simple id generation
             name
        }));

        const newQuestionData = {
            title: data.title,
            content: data.content,
            authorId: data.userId,
            tags: questionTags,
            createdAt: Timestamp.now(),
            upvotes: 0,
            downvotes: 0,
        };
        
        const docRef = await addDoc(collection(db, "questions"), newQuestionData);
        return { id: docRef.id };
    } catch (error) {
        console.error("Error creating question:", error);
        const message = error instanceof Error ? error.message : 'An unknown error occurred.';
        return { success: false, message: `Failed to create question: ${message}` };
    }
}

export async function createArticle(data: { title: string; description: string; content: string; url: string; tags: string; userId: string; }): Promise<{id: string} | {success: false, message: string}> {
    try {
        // Check if Firebase is available
        if (!db) {
            console.warn('Firebase not initialized, using mock data for development');
            // Return a mock ID for development
            return { id: `mock-article-${Date.now()}` };
        }

        const tagNames = data.tags.toLowerCase().split(' ').filter(t => t.trim() !== '');
        
        const articleTags = tagNames.map(name => ({
             id: `tag-${name}`,
             name
        }));

        const newArticleData = {
            title: data.title,
            description: data.description,
            content: data.content,
            url: data.url || '', // Store banner image URL
            authorId: data.userId,
            tags: articleTags,
            createdAt: Timestamp.now(),
            upvotes: 0,
            views: 0,
            featured: false,
        };
        
        const docRef = await addDoc(collection(db, "articles"), newArticleData);
        return { id: docRef.id };
    } catch (error) {
        console.error("Error creating article:", error);
        const message = error instanceof Error ? error.message : 'An unknown error occurred.';
        return { success: false, message: `Failed to create article: ${message}` };
    }
}

export async function createPoll(data: { question: string; options: string; userId: string; }): Promise<{id: string} | {success: false, message: string}> {
    try {
        // Check if Firebase is available
        if (!db) {
            console.warn('Firebase not initialized, using mock data for development');
            // Return a mock ID for development
            return { id: `mock-poll-${Date.now()}` };
        }

        const options = data.options.split(',').map((option, index) => ({ 
            id: `option-${Date.now()}-${index}`,
            text: option.trim(), 
            votes: 0 
        }));

        if (options.length < 2) {
            return { success: false, message: 'Please provide at least two options for the poll.' };
        }

        const newPollData = {
            question: data.question,
            authorId: data.userId,
            options: options,
            createdAt: Timestamp.now(),
        };
        
        const docRef = await addDoc(collection(db, "polls"), newPollData);
        return { id: docRef.id };
    } catch (error) {
        console.error("Error creating poll:", error);
        const message = error instanceof Error ? error.message : 'An unknown error occurred.';
        return { success: false, message: `Failed to create poll: ${message}` };
    }
}

export async function findOrCreateUser(user: { uid: string; email: string | null; displayName?: string | null; photoURL?: string | null; }): Promise<User> {
    console.log('findOrCreateUser user:', user);
    const userRef = doc(db, 'users', user.uid);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
        return toUser(docSnap.data(), docSnap.id);
    } else {
        const newUser: User = {
            id: user.uid,
            name: user.displayName || user.email?.split('@')[0] || 'Anonymous',
            email: user.email || '',
            avatarUrl: user.photoURL || `https://picsum.photos/seed/${user.uid}/200/200`,
            bio: "Welcome to the community!",
            followers: 0,
            following: 0,
            reputation: 0,
            badges: [],
        };
        await setDoc(userRef, newUser);
        return newUser;
    }
}

export async function getUserById(id: string): Promise<User | undefined> {
    try {
        console.log('getUserById id:', id);
        if (!id) {
            console.warn('getUserById called with invalid id');
            return undefined;
        }
        const docRef = doc(db, 'users', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return toUser(docSnap.data(), docSnap.id);
        }
        console.warn(`No user found with id: ${id}`);
        return undefined;
    } catch (error) {
        console.error(`Error fetching user by ID ${id}:`, error);
        return undefined;
    }
}

export async function getQuestionsByUserId(userId: string): Promise<Question[]> {
    try {
        const questionsCol = collection(db, 'questions');
        // Removed orderBy to avoid needing a composite index. Sorting will be done on the client.
        const q = query(questionsCol, where('authorId', '==', userId));
        const questionSnapshot = await getDocs(q);
        const questionList = await Promise.all(questionSnapshot.docs.map(doc => toQuestion(doc.data(), doc.id)));
        return questionList.filter((q): q is Question => q !== null);
    } catch (error) {
        console.error("Error fetching questions by user ID:", error);
        return [];
    }
}

export async function getAnsweredQuestionsByUserId(userId: string): Promise<Question[]> {
    try {
        const answersQuery = query(
            collectionGroup(db, 'answers'),
            where('authorId', '==', userId)
        );
        const answersSnapshot = await getDocs(answersQuery);
        const questionIds = new Set<string>();
        answersSnapshot.forEach(doc => {
            const questionId = doc.ref.parent.parent?.id;
            if (questionId) {
                questionIds.add(questionId);
            }
        });

        if (questionIds.size === 0) {
            return [];
        }
        
        const questions = await Promise.all(Array.from(questionIds).map(id => getQuestionById(id)));
        return questions.filter((q): q is Question => q !== undefined);
    } catch (error) {
        console.error("Error fetching answered questions by user ID:", error);
        return [];
    }
}

export async function getPollsByUserId(userId: string): Promise<Poll[]> {
    try {
        const pollsCol = collection(db, 'polls');
        const q = query(pollsCol, where('authorId', '==', userId));
        const pollsSnapshot = await getDocs(q);
        const pollsList = await Promise.all(pollsSnapshot.docs.map(doc => toPoll(doc.data(), doc.id)));
        return pollsList.filter((p): p is Poll => p !== null);
    } catch (error) {
        console.error("Error fetching polls by user ID:", error);
        return [];
    }
}

export async function getArticlesByUserId(userId: string): Promise<Article[]> {
    try {
        const articlesCol = collection(db, 'articles');
        const q = query(articlesCol, where('authorId', '==', userId));
        const articlesSnapshot = await getDocs(q);
        const articlesList = await Promise.all(articlesSnapshot.docs.map(doc => toArticle(doc.data(), doc.id)));
        return articlesList.filter((a): a is Article => a !== null);
    } catch (error) {
        console.error("Error fetching articles by user ID:", error);
        return [];
    }
}


export async function getTags(): Promise<Tag[]> {
    try {
        const snapshot = await getDocs(collection(db, 'tags'));
        return snapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name } as Tag));
    } catch (error) {
        console.error("Error fetching tags:", error);
        return [];
    }
}

export async function getTrendingTags(): Promise<Tag[]> {
    try {
        // Get all content (questions, articles, polls) from the last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        const [questionsSnapshot, articlesSnapshot, pollsSnapshot] = await Promise.all([
            getDocs(query(
                collection(db, 'questions'),
                where('createdAt', '>=', Timestamp.fromDate(sevenDaysAgo))
            )),
            getDocs(query(
                collection(db, 'articles'),
                where('createdAt', '>=', Timestamp.fromDate(sevenDaysAgo))
            )),
            getDocs(query(
                collection(db, 'polls'),
                where('createdAt', '>=', Timestamp.fromDate(sevenDaysAgo))
            ))
        ]);

        // Count tag usage frequency
        const tagUsage = new Map<string, number>();
        
        // Process questions
        questionsSnapshot.docs.forEach(doc => {
            const data = doc.data();
            if (data.tags && Array.isArray(data.tags)) {
                data.tags.forEach((tag: any) => {
                    const tagName = typeof tag === 'string' ? tag : tag.name;
                    if (tagName) {
                        tagUsage.set(tagName, (tagUsage.get(tagName) || 0) + 1);
                    }
                });
            }
        });

        // Process articles
        articlesSnapshot.docs.forEach(doc => {
            const data = doc.data();
            if (data.tags && Array.isArray(data.tags)) {
                data.tags.forEach((tag: any) => {
                    const tagName = typeof tag === 'string' ? tag : tag.name;
                    if (tagName) {
                        tagUsage.set(tagName, (tagUsage.get(tagName) || 0) + 1);
                    }
                });
            }
        });

        // Process polls
        pollsSnapshot.docs.forEach(doc => {
            const data = doc.data();
            if (data.tags && Array.isArray(data.tags)) {
                data.tags.forEach((tag: any) => {
                    const tagName = typeof tag === 'string' ? tag : tag.name;
                    if (tagName) {
                        tagUsage.set(tagName, (tagUsage.get(tagName) || 0) + 1);
                    }
                });
            }
        });

        // Convert to array and sort by usage
        const trendingTags = Array.from(tagUsage.entries())
            .map(([name, count]) => ({ id: name.toLowerCase().replace(/\s+/g, '-'), name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10)
            .map(tag => ({ id: tag.id, name: tag.name } as Tag));

        return trendingTags;
    } catch (error) {
        console.error("Error fetching trending tags:", error);
        // Fallback to regular tags if trending calculation fails
        return getTags();
    }
}

export async function getUsersToFollow(currentUserId?: string): Promise<User[]> {
    try {
        const usersCol = collection(db, 'users');
        let q = query(usersCol, orderBy('reputation', 'desc'), limit(20));
        const snapshot = await getDocs(q);
        
        const users = snapshot.docs
            .map(doc => toUser(doc.data(), doc.id))
            .filter(user => user.id !== currentUserId)
            .sort((a, b) => (b.reputation || 0) - (a.reputation || 0));
            
        return users;
    } catch (error) {
        console.error("Error fetching users to follow:", error);
        return [];
    }
}

export async function getNotifications(): Promise<Notification[]> {
    try {
        const snapshot = await getDocs(collection(db, 'notifications'));
        const notificationPromises = snapshot.docs.map(async (doc) => {
            const data = doc.data();
            const user = await getUserById(data.userId);
            if (!user) return null;
            
            let questionInfo;
            if (data.questionId) {
                const question = await getQuestionById(data.questionId);
                questionInfo = question ? { id: question.id, title: question.title } : undefined;
            }

            return {
                id: doc.id,
                ...data,
                user,
                question: questionInfo,
                createdAt: formatTimeAgo(data.createdAt),
            } as Notification;
        });

        const notifications = await Promise.all(notificationPromises);
        return notifications.filter((n): n is Notification => n !== null);

    } catch(error) {
        console.error("Error fetching notifications:", error);
        return [];
    }
}

export async function getComments(): Promise<Comment[]> {
    try {
        const commentsQuery = query(collection(db, 'comments'));
        const snapshot = await getDocs(commentsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Comment[];
    } catch (error) {
        console.error("Error fetching comments:", error);
        return [];
    }
}

export async function getArticles(): Promise<Article[]> {
    try {
        const articlesCol = collection(db, 'articles');
        const q = query(articlesCol, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const articles = await Promise.all(snapshot.docs.map(doc => toArticle(doc.data(), doc.id)));
        return articles.filter((a): a is Article => a !== null);
    } catch (error) {
        console.error("Error fetching articles:", error);
        return [];
    }
}

export async function getPolls(): Promise<Poll[]> {
    try {
        const pollsCol = collection(db, 'polls');
        const q = query(pollsCol, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const polls = await Promise.all(snapshot.docs.map(doc => toPoll(doc.data(), doc.id)));
        return polls.filter((p): p is Poll => p !== null);
    } catch (error) {
        console.error("Error fetching polls:", error);
        return [];
    }
}

export async function voteOnPoll(pollId: string, optionId: string, userId: string): Promise<{success: boolean, error?: string}> {
    try {
        if (!db) {
            console.warn('Firebase not initialized, using mock data for development');
            return { success: true };
        }

        const pollRef = doc(db, 'polls', pollId);
        const pollDoc = await getDoc(pollRef);
        
        if (!pollDoc.exists()) {
            return { success: false, error: 'Poll not found' };
        }

        const pollData = pollDoc.data();
        const options = pollData.options || [];
        
        // Find the option and increment its votes
        const updatedOptions = options.map((option: any) => {
            if (option.id === optionId) {
                return { ...option, votes: (option.votes || 0) + 1 };
            }
            return option;
        });

        // Update the poll with new vote counts
        await updateDoc(pollRef, {
            options: updatedOptions,
            totalVotes: (pollData.totalVotes || 0) + 1
        });

        // Record the vote in a separate collection for tracking
        await addDoc(collection(db, 'poll_votes'), {
            pollId,
            optionId,
            userId,
            createdAt: Timestamp.now()
        });

        return { success: true };
    } catch (error) {
        console.error("Error voting on poll:", error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}

export async function likeContent(contentType: 'questions' | 'articles' | 'answers', contentId: string, userId: string): Promise<{success: boolean, error?: string, removed?: boolean, added?: boolean}> {
    try {
        if (!db) {
            console.warn('Firebase not initialized, using mock data for development');
            return { success: true };
        }

        // Check if user already liked this content
        const likeQuery = query(
            collection(db, 'likes'),
            where('contentType', '==', contentType),
            where('contentId', '==', contentId),
            where('userId', '==', userId)
        );
        const likeSnapshot = await getDocs(likeQuery);
        
        // Check if user already disliked this content
        const dislikeQuery = query(
            collection(db, 'dislikes'),
            where('contentType', '==', contentType),
            where('contentId', '==', contentId),
            where('userId', '==', userId)
        );
        const dislikeSnapshot = await getDocs(dislikeQuery);
        
        const contentRef = doc(db, contentType, contentId);
        const contentDoc = await getDoc(contentRef);
        
        if (!contentDoc.exists()) {
            return { success: false, error: 'Content not found' };
        }

        const contentData = contentDoc.data();
        
        if (!likeSnapshot.empty) {
            // User already liked, remove the like
            const likeDoc = likeSnapshot.docs[0];
            await deleteDoc(likeDoc.ref);
            
            // Decrease upvotes count
            await updateDoc(contentRef, {
                upvotes: Math.max(0, (contentData.upvotes || 0) - 1)
            });
            
            return { success: true, removed: true };
        } else {
            // User hasn't liked yet, add the like
            await addDoc(collection(db, 'likes'), {
                contentType,
                contentId,
                userId,
                createdAt: Timestamp.now()
            });

            // If user had disliked, remove the dislike
            if (!dislikeSnapshot.empty) {
                const dislikeDoc = dislikeSnapshot.docs[0];
                await deleteDoc(dislikeDoc.ref);
                
                // Decrease downvotes count
                await updateDoc(contentRef, {
                    downvotes: Math.max(0, (contentData.downvotes || 0) - 1)
                });
            }

            // Update the upvotes count
            await updateDoc(contentRef, {
                upvotes: (contentData.upvotes || 0) + 1
            });

            return { success: true, added: true };
        }
    } catch (error) {
        console.error("Error liking content:", error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}

export async function dislikeContent(contentType: 'questions' | 'articles' | 'answers', contentId: string, userId: string): Promise<{success: boolean, error?: string, removed?: boolean, added?: boolean}> {
    try {
        if (!db) {
            console.warn('Firebase not initialized, using mock data for development');
            return { success: true };
        }

        // Check if user already disliked this content
        const dislikeQuery = query(
            collection(db, 'dislikes'),
            where('contentType', '==', contentType),
            where('contentId', '==', contentId),
            where('userId', '==', userId)
        );
        const dislikeSnapshot = await getDocs(dislikeQuery);
        
        // Check if user already liked this content
        const likeQuery = query(
            collection(db, 'likes'),
            where('contentType', '==', contentType),
            where('contentId', '==', contentId),
            where('userId', '==', userId)
        );
        const likeSnapshot = await getDocs(likeQuery);
        
        const contentRef = doc(db, contentType, contentId);
        const contentDoc = await getDoc(contentRef);
        
        if (!contentDoc.exists()) {
            return { success: false, error: 'Content not found' };
        }

        const contentData = contentDoc.data();
        
        if (!dislikeSnapshot.empty) {
            // User already disliked, remove the dislike
            const dislikeDoc = dislikeSnapshot.docs[0];
            await deleteDoc(dislikeDoc.ref);
            
            // Decrease downvotes count
            await updateDoc(contentRef, {
                downvotes: Math.max(0, (contentData.downvotes || 0) - 1)
            });
            
            return { success: true, removed: true };
        } else {
            // User hasn't disliked yet, add the dislike
            await addDoc(collection(db, 'dislikes'), {
                contentType,
                contentId,
                userId,
                createdAt: Timestamp.now()
            });

            // If user had liked, remove the like
            if (!likeSnapshot.empty) {
                const likeDoc = likeSnapshot.docs[0];
                await deleteDoc(likeDoc.ref);
                
                // Decrease upvotes count
                await updateDoc(contentRef, {
                    upvotes: Math.max(0, (contentData.upvotes || 0) - 1)
                });
            }

            // Update the downvotes count
            await updateDoc(contentRef, {
                downvotes: (contentData.downvotes || 0) + 1
            });

            return { success: true, added: true };
        }
    } catch (error) {
        console.error("Error disliking content:", error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}

export async function getCommentCount(contentType: 'articles' | 'polls', contentId: string): Promise<number> {
    try {
        if (!db) {
            return 0;
        }

        const commentsQuery = query(
            collection(db, 'comments'),
            where('contentType', '==', contentType),
            where('contentId', '==', contentId)
        );
        
        const snapshot = await getDocs(commentsQuery);
        return snapshot.size;
    } catch (error) {
        console.error("Error getting comment count:", error);
        return 0;
    }
}

export async function getUserVoteStatus(contentType: 'questions' | 'articles' | 'answers', contentId: string, userId: string): Promise<'up' | 'down' | null> {
    try {
        if (!db) {
            return null;
        }

        // Check for likes
        const likeQuery = query(
            collection(db, 'likes'),
            where('contentType', '==', contentType),
            where('contentId', '==', contentId),
            where('userId', '==', userId)
        );
        const likeSnapshot = await getDocs(likeQuery);
        
        if (!likeSnapshot.empty) {
            return 'up';
        }

        // Check for dislikes
        const dislikeQuery = query(
            collection(db, 'dislikes'),
            where('contentType', '==', contentType),
            where('contentId', '==', contentId),
            where('userId', '==', userId)
        );
        const dislikeSnapshot = await getDocs(dislikeQuery);
        
        if (!dislikeSnapshot.empty) {
            return 'down';
        }
        
        return null;
    } catch (error) {
        console.error("Error getting user vote status:", error);
        return null;
    }
}

// Edit Functions
export async function editComment(commentId: string, newContent: string, userId: string): Promise<{ success: boolean; error?: string }> {
    try {
        if (!db) {
            throw new Error("Database not initialized");
        }

        // Get the comment to check ownership
        const commentRef = doc(db, 'comments', commentId);
        const commentDoc = await getDoc(commentRef);
        
        if (!commentDoc.exists()) {
            return { success: false, error: "Comment not found" };
        }

        const commentData = commentDoc.data();
        
        // Check if user is the author
        if (commentData.author.id !== userId) {
            return { success: false, error: "You can only edit your own comments" };
        }

        // Update the comment
        await updateDoc(commentRef, {
            content: newContent,
            editedAt: new Date().toISOString(),
            isEdited: true
        });

        return { success: true };
    } catch (error) {
        console.error("Error editing comment:", error);
        return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
}

export async function editAnswer(answerId: string, newContent: string, userId: string): Promise<{ success: boolean; error?: string }> {
    try {
        if (!db) {
            throw new Error("Database not initialized");
        }

        // Get the answer to check ownership
        const answerRef = doc(db, 'answers', answerId);
        const answerDoc = await getDoc(answerRef);
        
        if (!answerDoc.exists()) {
            return { success: false, error: "Answer not found" };
        }

        const answerData = answerDoc.data();
        
        // Check if user is the author
        if (answerData.author.id !== userId) {
            return { success: false, error: "You can only edit your own answers" };
        }

        // Update the answer
        await updateDoc(answerRef, {
            content: newContent,
            editedAt: new Date().toISOString(),
            isEdited: true
        });

        return { success: true };
    } catch (error) {
        console.error("Error editing answer:", error);
        return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
}

export async function followUser(followerId: string, followingId: string): Promise<{success: boolean, error?: string}> {
    try {
        if (!db) {
            console.warn('Firebase not initialized, using mock data for development');
            return { success: true };
        }

        // Prevent self-following
        if (followerId === followingId) {
            return { success: false, error: 'You cannot follow yourself' };
        }

        // Check if already following
        const followQuery = query(
            collection(db, 'follows'),
            where('followerId', '==', followerId),
            where('followingId', '==', followingId)
        );
        const followSnapshot = await getDocs(followQuery);
        
        if (!followSnapshot.empty) {
            return { success: false, error: 'You are already following this user' };
        }

        // Add follow relationship
        await addDoc(collection(db, 'follows'), {
            followerId,
            followingId,
            createdAt: Timestamp.now()
        });

        // Update follower count for the user being followed
        const followingUserRef = doc(db, 'users', followingId);
        const followingUserDoc = await getDoc(followingUserRef);
        if (followingUserDoc.exists()) {
            const currentFollowers = followingUserDoc.data().followers || 0;
            await updateDoc(followingUserRef, {
                followers: currentFollowers + 1
            });
        }

        // Update following count for the follower
        const followerUserRef = doc(db, 'users', followerId);
        const followerUserDoc = await getDoc(followerUserRef);
        if (followerUserDoc.exists()) {
            const currentFollowing = followerUserDoc.data().following || 0;
            await updateDoc(followerUserRef, {
                following: currentFollowing + 1
            });
        }

        return { success: true };
    } catch (error) {
        console.error("Error following user:", error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}

export async function unfollowUser(followerId: string, followingId: string): Promise<{success: boolean, error?: string}> {
    try {
        if (!db) {
            console.warn('Firebase not initialized, using mock data for development');
            return { success: true };
        }

        // Find the follow relationship
        const followQuery = query(
            collection(db, 'follows'),
            where('followerId', '==', followerId),
            where('followingId', '==', followingId)
        );
        const followSnapshot = await getDocs(followQuery);
        
        if (followSnapshot.empty) {
            return { success: false, error: 'You are not following this user' };
        }

        // Delete the follow relationship
        const followDoc = followSnapshot.docs[0];
        await deleteDoc(followDoc.ref);

        // Update follower count for the user being unfollowed
        const followingUserRef = doc(db, 'users', followingId);
        const followingUserDoc = await getDoc(followingUserRef);
        if (followingUserDoc.exists()) {
            const currentFollowers = followingUserDoc.data().followers || 0;
            await updateDoc(followingUserRef, {
                followers: Math.max(0, currentFollowers - 1)
            });
        }

        // Update following count for the unfollower
        const followerUserRef = doc(db, 'users', followerId);
        const followerUserDoc = await getDoc(followerUserRef);
        if (followerUserDoc.exists()) {
            const currentFollowing = followerUserDoc.data().following || 0;
            await updateDoc(followerUserRef, {
                following: Math.max(0, currentFollowing - 1)
            });
        }

        return { success: true };
    } catch (error) {
        console.error("Error unfollowing user:", error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}

export async function isFollowing(followerId: string, followingId: string): Promise<boolean> {
    try {
        if (!db) {
            console.warn('Firebase not initialized, using mock data for development');
            return false;
        }

        const followQuery = query(
            collection(db, 'follows'),
            where('followerId', '==', followerId),
            where('followingId', '==', followingId)
        );
        const followSnapshot = await getDocs(followQuery);
        
        return !followSnapshot.empty;
    } catch (error) {
        console.error("Error checking follow status:", error);
        return false;
    }
}

export async function getRightSidebarData() {
  let trendingTags: Tag[] = [];
  let usersToFollow: User[] = [];
  
  try {
    [trendingTags, usersToFollow] = await Promise.all([
      getTrendingTags(),
      getUsersToFollow(),
    ]);
  } catch (error) {
    console.error("Error fetching sidebar data:", error);
  }

  return {
    trendingTags: trendingTags.slice(0, 8),
    usersToFollow: usersToFollow.slice(0, 5),
  };
}

// This function gets the current logged-in user's data from Firebase Auth
export async function getCurrentUser(): Promise<User | null> {
    try {
        // Get the current Firebase Auth user
        const firebaseUser = getCurrentAuthUser();
        
        if (!firebaseUser) {
            return null;
        }
        
        // Get the user data from Firestore using the Firebase Auth UID
        const user = await getUserById(firebaseUser.uid);
        return user || null;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

// --- ADMIN PANEL FUNCTIONS ---

// Get admin dashboard statistics
export async function getAdminStats(): Promise<AdminStats> {
    try {
        const [usersSnapshot, questionsSnapshot, articlesSnapshot, pollsSnapshot] = await Promise.all([
            getDocs(collection(db, 'users')),
            getDocs(collection(db, 'questions')),
            getDocs(collection(db, 'articles')),
            getDocs(collection(db, 'polls'))
        ]);

        // Count answers across all questions
        const answersQuery = query(collectionGroup(db, 'answers'));
        const answersSnapshot = await getDocs(answersQuery);

        // Count pending moderation (content without moderationStatus or with 'pending' status)
        const pendingQuestions = questionsSnapshot.docs.filter(doc => {
            const data = doc.data();
            return !data.moderationStatus || data.moderationStatus === 'pending';
        });

        const pendingArticles = articlesSnapshot.docs.filter(doc => {
            const data = doc.data();
            return !data.moderationStatus || data.moderationStatus === 'pending';
        });

        const pendingPolls = pollsSnapshot.docs.filter(doc => {
            const data = doc.data();
            return !data.moderationStatus || data.moderationStatus === 'pending';
        });

        // Count spam content
        const spamQuestions = questionsSnapshot.docs.filter(doc => doc.data().moderationStatus === 'spam');
        const spamArticles = articlesSnapshot.docs.filter(doc => doc.data().moderationStatus === 'spam');
        const spamPolls = pollsSnapshot.docs.filter(doc => doc.data().moderationStatus === 'spam');

        // Count active users (users with recent activity - simplified)
        const activeUsers = usersSnapshot.docs.filter(doc => {
            const data = doc.data();
            return data.isActive !== false; // Assume active unless explicitly marked inactive
        });

        // Count new users today (simplified - users created today)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const newUsersToday = usersSnapshot.docs.filter(doc => {
            const data = doc.data();
            const userDate = data.joinDate?.toDate();
            return userDate && userDate >= today;
        });

        return {
            totalUsers: usersSnapshot.size,
            totalQuestions: questionsSnapshot.size,
            totalAnswers: answersSnapshot.size,
            totalArticles: articlesSnapshot.size,
            totalPolls: pollsSnapshot.size,
            pendingModeration: pendingQuestions.length + pendingArticles.length + pendingPolls.length,
            spamContent: spamQuestions.length + spamArticles.length + spamPolls.length,
            activeUsers: activeUsers.length,
            newUsersToday: newUsersToday.length
        };
    } catch (error) {
        console.error("Error fetching admin stats:", error);
        return {
            totalUsers: 0,
            totalQuestions: 0,
            totalAnswers: 0,
            totalArticles: 0,
            totalPolls: 0,
            pendingModeration: 0,
            spamContent: 0,
            activeUsers: 0,
            newUsersToday: 0
        };
    }
}

// Get all users with admin information
export async function getAllUsers(): Promise<AdminUser[]> {
    try {
        const usersSnapshot = await getDocs(collection(db, 'users'));
        console.log(`Found ${usersSnapshot.size} real users in database`);
        
        if (usersSnapshot.empty) {
            console.log("No users found in database");
            return [];
        }
        
        return await processUsers(usersSnapshot);
    } catch (error) {
        console.error("Error fetching all users:", error);
        return [];
    }
}

// Helper function to process users
async function processUsers(usersSnapshot: any): Promise<AdminUser[]> {
    const users = await Promise.all(usersSnapshot.docs.map(async (doc: any) => {
        const data = doc.data();
        
        // Get user's post counts
        const [questionsCount, answersCount] = await Promise.all([
            getQuestionsByUserId(doc.id).then(q => q.length),
            getAnsweredQuestionsByUserId(doc.id).then(q => q.length)
        ]);

        return {
            ...data,
            id: doc.id,
            name: data.name || 'Unknown User',
            email: data.email || 'no-email@example.com',
            avatarUrl: data.avatarUrl || '',
            bio: data.bio || '',
            followers: data.followers || 0,
            following: data.following || 0,
            reputation: data.reputation || 0,
            badges: data.badges || [],
            role: (data.role as UserRole) || 'user',
            isActive: data.isActive !== false,
            lastActive: data.lastActive ? formatTimeAgo(data.lastActive) : 'Unknown',
            joinDate: data.joinDate ? formatTimeAgo(data.joinDate) : 'Unknown',
            totalPosts: questionsCount,
            totalAnswers: answersCount,
            moderationActions: data.moderationActions || 0
        } as AdminUser;
    }));

    return users;
}

// Create sample users for testing (only when explicitly requested)
export async function createSampleUsersForTesting(): Promise<{success: boolean, message: string, count: number}> {
    const sampleUsers = [
        {
            name: 'Admin User',
            email: 'admin@example.com',
            avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
            bio: 'Platform administrator with full access',
            followers: 150,
            following: 50,
            reputation: 1000,
            badges: [],
            role: 'super_admin',
            isActive: true,
            lastActive: Timestamp.now(),
            joinDate: Timestamp.fromDate(new Date('2024-01-01')),
            moderationActions: 25
        },
        {
            name: 'John Doe',
            email: 'john@example.com',
            avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
            bio: 'Podcast enthusiast and community member',
            followers: 45,
            following: 120,
            reputation: 250,
            badges: [],
            role: 'user',
            isActive: true,
            lastActive: Timestamp.now(),
            joinDate: Timestamp.fromDate(new Date('2024-02-15')),
            moderationActions: 0
        },
        {
            name: 'Sarah Wilson',
            email: 'sarah@example.com',
            avatarUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
            bio: 'Content moderator and podcast reviewer',
            followers: 80,
            following: 60,
            reputation: 500,
            badges: [],
            role: 'moderator',
            isActive: true,
            lastActive: Timestamp.now(),
            joinDate: Timestamp.fromDate(new Date('2024-01-20')),
            moderationActions: 15
        },
        {
            name: 'Mike Johnson',
            email: 'mike@example.com',
            avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
            bio: 'Tech podcast host and community leader',
            followers: 200,
            following: 80,
            reputation: 750,
            badges: [],
            role: 'admin',
            isActive: true,
            lastActive: Timestamp.now(),
            joinDate: Timestamp.fromDate(new Date('2024-01-10')),
            moderationActions: 30
        },
        {
            name: 'Emily Chen',
            email: 'emily@example.com',
            avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
            bio: 'New member exploring the community',
            followers: 5,
            following: 15,
            reputation: 50,
            badges: [],
            role: 'user',
            isActive: true,
            lastActive: Timestamp.now(),
            joinDate: Timestamp.now(),
            moderationActions: 0
        }
    ];

    try {
        const userIds: string[] = [];
        for (const userData of sampleUsers) {
            const docRef = await addDoc(collection(db, 'users'), userData);
            userIds.push(docRef.id);
        }
        console.log('Sample users created successfully');
        
        // Create some sample content after users are created
        await createSampleContent(userIds);
        
        return {
            success: true,
            message: 'Sample users and content created successfully',
            count: userIds.length
        };
    } catch (error) {
        console.error('Error creating sample users:', error);
        return {
            success: false,
            message: 'Failed to create sample users',
            count: 0
        };
    }
}

// Create sample content for testing
async function createSampleContent(userIds: string[]): Promise<void> {
    try {
        // Create sample questions
        const sampleQuestions = [
            {
                title: 'What are the best podcast hosting platforms in 2024?',
                content: 'I\'m looking to start my own podcast and need recommendations for reliable hosting platforms. What are your experiences with different services?',
                authorId: userIds[1], // John Doe
                tags: [{ id: 'tag-podcasting', name: 'podcasting' }, { id: 'tag-hosting', name: 'hosting' }],
                createdAt: Timestamp.now(),
                upvotes: 15,
                downvotes: 2,
                moderationStatus: 'approved'
            },
            {
                title: 'How to improve podcast audio quality on a budget?',
                content: 'I have a limited budget but want to improve my podcast\'s audio quality. What equipment and techniques would you recommend?',
                authorId: userIds[2], // Sarah Wilson
                tags: [{ id: 'tag-audio', name: 'audio' }, { id: 'tag-equipment', name: 'equipment' }],
                createdAt: Timestamp.now(),
                upvotes: 8,
                downvotes: 1,
                moderationStatus: 'pending'
            },
            {
                title: 'Best practices for podcast marketing and growth?',
                content: 'I\'ve been producing my podcast for 6 months but struggling with growth. What marketing strategies have worked for you?',
                authorId: userIds[3], // Mike Johnson
                tags: [{ id: 'tag-marketing', name: 'marketing' }, { id: 'tag-growth', name: 'growth' }],
                createdAt: Timestamp.now(),
                upvotes: 12,
                downvotes: 0,
                moderationStatus: 'approved'
            }
        ];

        // Create sample articles
        const sampleArticles = [
            {
                title: 'The Complete Guide to Podcast Production',
                description: 'Everything you need to know about producing professional-quality podcasts from start to finish.',
                url: 'https://example.com/podcast-production-guide',
                type: 'guide',
                authorId: userIds[0], // Admin User
                tags: [{ id: 'tag-production', name: 'production' }, { id: 'tag-guide', name: 'guide' }],
                createdAt: Timestamp.now(),
                upvotes: 25,
                moderationStatus: 'approved'
            },
            {
                title: 'Top 10 Podcast Microphones Under $200',
                description: 'A comprehensive review of budget-friendly microphones that deliver professional sound quality.',
                url: 'https://example.com/budget-microphones',
                type: 'article',
                authorId: userIds[2], // Sarah Wilson
                tags: [{ id: 'tag-microphones', name: 'microphones' }, { id: 'tag-budget', name: 'budget' }],
                createdAt: Timestamp.now(),
                upvotes: 18,
                moderationStatus: 'pending'
            }
        ];

        // Create sample polls
        const samplePolls = [
            {
                question: 'What is your preferred podcast length?',
                authorId: userIds[1], // John Doe
                options: [
                    { id: 'opt1', text: '15-30 minutes', votes: 45 },
                    { id: 'opt2', text: '30-60 minutes', votes: 120 },
                    { id: 'opt3', text: '60+ minutes', votes: 35 }
                ],
                createdAt: Timestamp.now(),
                moderationStatus: 'approved'
            },
            {
                question: 'Which podcast genre do you listen to most?',
                authorId: userIds[3], // Mike Johnson
                options: [
                    { id: 'opt1', text: 'Technology', votes: 80 },
                    { id: 'opt2', text: 'Business', votes: 60 },
                    { id: 'opt3', text: 'Entertainment', votes: 90 },
                    { id: 'opt4', text: 'Education', votes: 70 }
                ],
                createdAt: Timestamp.now(),
                moderationStatus: 'spam'
            }
        ];

        // Add questions to database
        for (const question of sampleQuestions) {
            await addDoc(collection(db, 'questions'), question);
        }

        // Add articles to database
        for (const article of sampleArticles) {
            await addDoc(collection(db, 'articles'), article);
        }

        // Add polls to database
        for (const poll of samplePolls) {
            await addDoc(collection(db, 'polls'), poll);
        }

        console.log('Sample content created successfully');
    } catch (error) {
        console.error('Error creating sample content:', error);
    }
}

// Update user role
export async function updateUserRole(userId: string, role: UserRole): Promise<{success: boolean, message: string}> {
    try {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, { role });
        return { success: true, message: 'User role updated successfully' };
    } catch (error) {
        console.error("Error updating user role:", error);
        return { success: false, message: 'Failed to update user role' };
    }
}

// Toggle user active status
export async function toggleUserStatus(userId: string, isActive: boolean): Promise<{success: boolean, message: string}> {
    try {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, { isActive });
        return { success: true, message: `User ${isActive ? 'activated' : 'deactivated'} successfully` };
    } catch (error) {
        console.error("Error toggling user status:", error);
        return { success: false, message: 'Failed to update user status' };
    }
}

// Get content for moderation
export async function getContentForModeration(contentType?: ContentType, status?: ModerationStatus): Promise<any[]> {
    try {
        let collections = [];
        
        if (!contentType || contentType === 'question') {
            const questionsSnapshot = await getDocs(collection(db, 'questions'));
            const questions = await Promise.all(questionsSnapshot.docs.map(async (doc) => {
                const data = doc.data();
                if (status && data.moderationStatus !== status) return null;
                if (!status && data.moderationStatus && data.moderationStatus !== 'pending') return null;
                
                const author = await getUserById(data.authorId);
                return {
                    id: doc.id,
                    type: 'question' as ContentType,
                    title: data.title,
                    content: data.content,
                    author,
                    createdAt: data.createdAt ? formatTimeAgo(data.createdAt) : 'Unknown',
                    moderationStatus: data.moderationStatus || 'pending',
                    upvotes: data.upvotes || 0,
                    downvotes: data.downvotes || 0
                };
            }));
            collections.push(...questions.filter(q => q !== null));
        }

        if (!contentType || contentType === 'article') {
            const articlesSnapshot = await getDocs(collection(db, 'articles'));
            const articles = await Promise.all(articlesSnapshot.docs.map(async (doc) => {
                const data = doc.data();
                if (status && data.moderationStatus !== status) return null;
                if (!status && data.moderationStatus && data.moderationStatus !== 'pending') return null;
                
                const author = await getUserById(data.authorId);
                return {
                    id: doc.id,
                    type: 'article' as ContentType,
                    title: data.title,
                    content: data.description,
                    author,
                    createdAt: data.createdAt ? formatTimeAgo(data.createdAt) : 'Unknown',
                    moderationStatus: data.moderationStatus || 'pending',
                    upvotes: data.upvotes || 0
                };
            }));
            collections.push(...articles.filter(a => a !== null));
        }

        if (!contentType || contentType === 'poll') {
            const pollsSnapshot = await getDocs(collection(db, 'polls'));
            const polls = await Promise.all(pollsSnapshot.docs.map(async (doc) => {
                const data = doc.data();
                if (status && data.moderationStatus !== status) return null;
                if (!status && data.moderationStatus && data.moderationStatus !== 'pending') return null;
                
                const author = await getUserById(data.authorId);
                return {
                    id: doc.id,
                    type: 'poll' as ContentType,
                    title: data.question,
                    content: `Options: ${data.options.map((opt: any) => opt.text).join(', ')}`,
                    author,
                    createdAt: data.createdAt ? formatTimeAgo(data.createdAt) : 'Unknown',
                    moderationStatus: data.moderationStatus || 'pending',
                    totalVotes: data.options.reduce((sum: number, opt: any) => sum + opt.votes, 0)
                };
            }));
            collections.push(...polls.filter(p => p !== null));
        }

        // Sort by creation date (newest first)
        return collections.sort((a, b) => {
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();
            return dateB - dateA;
        });
    } catch (error) {
        console.error("Error fetching content for moderation:", error);
        return [];
    }
}

// Moderate content
export async function moderateContent(
    contentId: string, 
    contentType: ContentType, 
    action: 'approve' | 'hide' | 'mark_spam' | 'delete' | 'restore',
    reason?: string,
    adminId: string = 'admin-1'
): Promise<{success: boolean, message: string}> {
    try {
        let collectionName = '';
        switch (contentType) {
            case 'question':
                collectionName = 'questions';
                break;
            case 'article':
                collectionName = 'articles';
                break;
            case 'poll':
                collectionName = 'polls';
                break;
            case 'answer':
                // For answers, we need to find the parent question first
                const answersQuery = query(collectionGroup(db, 'answers'), where('__name__', '==', contentId));
                const answersSnapshot = await getDocs(answersQuery);
                if (answersSnapshot.empty) {
                    return { success: false, message: 'Answer not found' };
                }
                const answerDoc = answersSnapshot.docs[0];
                const questionId = answerDoc.ref.parent.parent?.id;
                if (!questionId) {
                    return { success: false, message: 'Parent question not found' };
                }
                collectionName = `questions/${questionId}/answers`;
                break;
            default:
                return { success: false, message: 'Invalid content type' };
        }

        const contentRef = doc(db, collectionName, contentId);
        
        let updateData: any = {};
        
        switch (action) {
            case 'approve':
                updateData.moderationStatus = 'approved';
                break;
            case 'hide':
                updateData.moderationStatus = 'hidden';
                break;
            case 'mark_spam':
                updateData.moderationStatus = 'spam';
                break;
            case 'delete':
                updateData.moderationStatus = 'deleted';
                break;
            case 'restore':
                updateData.moderationStatus = 'approved';
                break;
        }

        await updateDoc(contentRef, updateData);

        // Log the moderation action
        const moderationAction: Omit<ModerationAction, 'id'> = {
            contentId,
            contentType,
            action,
            reason,
            adminId,
            createdAt: new Date().toISOString()
        };

        await addDoc(collection(db, 'moderation_actions'), moderationAction);

        return { success: true, message: `Content ${action}d successfully` };
    } catch (error) {
        console.error("Error moderating content:", error);
        return { success: false, message: 'Failed to moderate content' };
    }
}

// Get moderation actions history
export async function getModerationActions(limitCount: number = 50): Promise<ModerationAction[]> {
    try {
        const actionsQuery = query(
            collection(db, 'moderation_actions'),
            orderBy('createdAt', 'desc'),
            limit(limitCount)
        );
        const snapshot = await getDocs(actionsQuery);
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as ModerationAction));
    } catch (error) {
        console.error("Error fetching moderation actions:", error);
        return [];
    }
}

// Delete user (soft delete by deactivating)
export async function deleteUser(userId: string): Promise<{success: boolean, message: string}> {
    try {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, { 
            isActive: false,
            deletedAt: Timestamp.now()
        });
        return { success: true, message: 'User deleted successfully' };
    } catch (error) {
        console.error("Error deleting user:", error);
        return { success: false, message: 'Failed to delete user' };
    }
}

// Get user activity stats
export async function getUserActivityStats(userId: string): Promise<{
    totalQuestions: number;
    totalAnswers: number;
    totalArticles: number;
    totalPolls: number;
    moderationActions: number;
}> {
    try {
        const [questions, answeredQuestions, articles, polls] = await Promise.all([
            getQuestionsByUserId(userId),
            getAnsweredQuestionsByUserId(userId),
            getArticles().then(articles => articles.filter(a => a.author.id === userId)),
            getPolls().then(polls => polls.filter(p => p.author.id === userId))
        ]);

        // Get moderation actions count
        const actionsQuery = query(
            collection(db, 'moderation_actions'),
            where('adminId', '==', userId)
        );
        const actionsSnapshot = await getDocs(actionsQuery);

        return {
            totalQuestions: questions.length,
            totalAnswers: answeredQuestions.length,
            totalArticles: articles.length,
            totalPolls: polls.length,
            moderationActions: actionsSnapshot.size
        };
    } catch (error) {
        console.error("Error fetching user activity stats:", error);
        return {
            totalQuestions: 0,
            totalAnswers: 0,
            totalArticles: 0,
            totalPolls: 0,
            moderationActions: 0
        };
    }
}

// --- AUTHENTICATION FUNCTIONS ---

export async function signUpUser(email: string, password: string): Promise<{success: boolean, user?: FirebaseUser, error?: string}> {
    try {
        if (!auth) {
            throw new Error('Firebase Auth is not initialized. Please check your Firebase configuration.');
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        return { success: true, user: userCredential.user };
    } catch (error: any) {
        console.error('Sign up error:', error);
        return { success: false, error: error.message };
    }
}

export async function signInUser(email: string, password: string): Promise<{success: boolean, user?: FirebaseUser, error?: string}> {
    try {
        if (!auth) {
            throw new Error('Firebase Auth is not initialized. Please check your Firebase configuration.');
        }
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return { success: true, user: userCredential.user };
    } catch (error: any) {
        console.error('Sign in error:', error);
        return { success: false, error: error.message };
    }
}

export async function signOutUser(): Promise<{success: boolean, error?: string}> {
    try {
        if (!auth) {
            throw new Error('Firebase Auth is not initialized. Please check your Firebase configuration.');
        }
        await signOut(auth);
        return { success: true };
    } catch (error: any) {
        console.error('Sign out error:', error);
        return { success: false, error: error.message };
    }
}

export function getCurrentAuthUser(): FirebaseUser | null {
    try {
        if (!auth) {
            console.error('Firebase Auth is not initialized. Please check your Firebase configuration.');
            return null;
        }
        return auth.currentUser;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

export function onAuthStateChange(callback: (user: FirebaseUser | null) => void): () => void {
    try {
        if (!auth) {
            console.error('Firebase Auth is not initialized. Please check your Firebase configuration.');
            return () => {};
        }
        return onAuthStateChanged(auth, callback);
    } catch (error) {
        console.error('Error setting up auth state listener:', error);
        return () => {};
    }
}

// --- CONTENT SCHEDULER FUNCTIONS ---

export async function scheduleContentInDB(schedulerData: any): Promise<string> {
    const schedulerRef = await addDoc(collection(db, 'content_schedulers'), {
        ...schedulerData,
        scheduledFor: Timestamp.fromDate(schedulerData.scheduledFor)
    });
    return schedulerRef.id;
}

export async function getDueScheduledContent(limitCount: number = 10): Promise<any[]> {
    const now = new Date();
    const scheduledQuery = query(
        collection(db, 'content_schedulers'),
        where('scheduledFor', '<=', Timestamp.fromDate(now)),
        where('status', '==', 'pending'),
        orderBy('scheduledFor', 'asc'),
        limit(limitCount)
    );
    
    const snapshot = await getDocs(scheduledQuery);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function updateSchedulerStatus(schedulerId: string, newStatus: string, data: any = {}): Promise<void> {
    const contentRef = doc(db, 'content_schedulers', schedulerId);
    if (data.completedAt) data.completedAt = Timestamp.fromDate(data.completedAt);
    if (data.failedAt) data.failedAt = Timestamp.fromDate(data.failedAt);
    if (data.scheduledFor) data.scheduledFor = Timestamp.fromDate(data.scheduledFor);

    await updateDoc(contentRef, {
        status: newStatus,
        ...data
    });
}

export async function publishScheduledContent(scheduler: any): Promise<void> {
    const contentDoc = await getDoc(doc(db, 'generated_content', scheduler.contentId));
    
    if (!contentDoc.exists()) {
        throw new Error('Content not found');
    }
    
    const contentData = contentDoc.data();
    
    const publishData = {
        ...contentData,
        authorId: scheduler.userId,
        publishedAt: Timestamp.now(),
        status: 'published',
        scheduledBy: 'ai_scheduler'
    };
    
    let targetCollection = '';
    switch (contentData.type) {
        case 'question':
            targetCollection = 'questions';
            break;
        case 'article':
            targetCollection = 'articles';
            break;
        case 'poll':
            targetCollection = 'polls';
            break;
        case 'comment':
            targetCollection = 'comments';
            break;
        default:
            throw new Error(`Unknown content type: ${contentData.type}`);
    }
    
    await addDoc(collection(db, targetCollection), publishData);
    
    await updateDoc(doc(db, 'generated_content', contentDoc.id), {
        status: 'published',
        publishedAt: Timestamp.now()
    });
}

export async function getDBScheduledContentCount(): Promise<number> {
    const schedulersQuery = query(
        collection(db, 'content_schedulers'),
        where('status', '==', 'pending')
    );
    const snapshot = await getDocs(schedulersQuery);
    return snapshot.size;
}

export async function getDBScheduledContent(limitCount: number = 20): Promise<any[]> {
    const schedulersQuery = query(
        collection(db, 'content_schedulers'),
        where('status', '==', 'pending'),
        orderBy('scheduledFor', 'asc'),
        limit(limitCount)
    );
    const snapshot = await getDocs(schedulersQuery);
    
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            contentId: data.contentId,
            userId: data.userId,
            scheduledFor: data.scheduledFor?.toDate(),
            status: data.status,
            retryCount: data.retryCount,
            maxRetries: data.maxRetries
        };
    });
}

export async function getDBSchedulerStats(): Promise<any> {
    const [pendingSnapshot, completedSnapshot, failedSnapshot] = await Promise.all([
        getDocs(query(collection(db, 'content_schedulers'), where('status', '==', 'pending'))),
        getDocs(query(collection(db, 'content_schedulers'), where('status', '==', 'completed'))),
        getDocs(query(collection(db, 'content_schedulers'), where('status', '==', 'failed')))
    ]);
    
    return {
        pending: pendingSnapshot.size,
        completed: completedSnapshot.size,
        failed: failedSnapshot.size,
        total: pendingSnapshot.size + completedSnapshot.size + failedSnapshot.size
    };
}

export async function cancelDBScheduledContent(schedulerId: string): Promise<void> {
    await updateDoc(doc(db, 'content_schedulers', schedulerId), {
        status: 'cancelled',
        cancelledAt: Timestamp.now()
    });
}

export async function rescheduleDBScheduledContent(schedulerId: string, newScheduledTime: Date): Promise<void> {
    await updateDoc(doc(db, 'content_schedulers', schedulerId), {
        scheduledFor: Timestamp.fromDate(newScheduledTime),
        status: 'pending',
        retryCount: 0
    });
}

export async function isEmailUnique(email: string): Promise<boolean> {
    const usersQuery = query(collection(db, 'users'), where('email', '==', email));
    const snapshot = await getDocs(usersQuery);
    return snapshot.empty;
}

export async function storeDBUser(user: any): Promise<void> {
    await addDoc(collection(db, 'users'), user);
}

export async function getGeneratedUsersCount(): Promise<number> {
    const usersQuery = query(collection(db, 'users'), where('createdBy', '==', 'ai_agent'));
    const snapshot = await getDocs(usersQuery);
    return snapshot.size;
}

export async function getRecentDBUsers(limitCount: number = 10): Promise<any[]> {
    const usersQuery = query(
        collection(db, 'users'),
        where('createdBy', '==', 'ai_agent')
    );
    const snapshot = await getDocs(usersQuery);
    
    const users: any[] = [];
    snapshot.docs.forEach(doc => {
        const data = doc.data();
        users.push({
            name: data.name,
            email: data.email,
            bio: data.bio,
            avatarUrl: data.avatarUrl,
            interests: data.interests || [],
            location: data.location,
            joinDate: data.joinDate?.toDate() || new Date(),
            isActive: data.isActive
        });
    });
    
    return users.slice(0, limitCount);
}

export async function updateContentWithSEODB(contentId: string, seoData: any, agentId: string): Promise<void> {
    const contentQuery = query(collection(db, 'generated_content'), where('id', '==', contentId));
    const contentSnapshot = await getDocs(contentQuery);
    
    if (!contentSnapshot.empty) {
        await updateDoc(doc(db, 'generated_content', contentSnapshot.docs[0].id), {
            seoData,
            updatedAt: new Date(),
            seoOptimizedBy: agentId
        });
    }
}

export async function getSEOOptimizedContentCountDB(agentId: string): Promise<number> {
    const contentQuery = query(
        collection(db, 'generated_content'),
        where('seoOptimizedBy', '==', agentId)
    );
    const snapshot = await getDocs(contentQuery);
    return snapshot.size;
}

export async function getRecentSEOOptimizationsDB(agentId: string, limitCount: number = 10): Promise<any[]> {
    const contentQuery = query(
        collection(db, 'generated_content'),
        where('seoOptimizedBy', '==', agentId),
        orderBy('updatedAt', 'desc'),
        limit(limitCount)
    );
    const snapshot = await getDocs(contentQuery);
    
    const content: any[] = [];
    snapshot.docs.forEach(doc => {
        const data = doc.data();
        content.push({
            id: doc.id,
            type: data.type,
            title: data.title,
            content: data.content,
            authorId: data.authorId,
            tags: data.tags,
            metadata: data.metadata,
            seoData: data.seoData,
            scheduledFor: data.scheduledFor?.toDate(),
            status: data.status,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date()
        });
    });
    
    return content;
}


// --- AI AGENT FUNCTIONS ---

export async function getAIAgents(): Promise<any[]> {
    try {
        const agentsSnapshot = await getDocs(collection(db, 'ai_agents'));
        return agentsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error("Error fetching AI agents:", error);
        return [];
    }
}

export async function getAIAgentById(agentId: string): Promise<any | null> {
    try {
        const agentDoc = await getDoc(doc(db, 'ai_agents', agentId));
        if (agentDoc.exists()) {
            return { id: agentDoc.id, ...agentDoc.data() };
        }
        return null;
    } catch (error) {
        console.error("Error fetching AI agent:", error);
        return null;
    }
}

export async function updateAIAgent(agentId: string, data: any): Promise<{success: boolean, error?: string}> {
    try {
        await updateDoc(doc(db, 'ai_agents', agentId), {
            ...data,
            updatedAt: new Date()
        });
        return { success: true };
    } catch (error: any) {
        console.error("Error updating AI agent:", error);
        return { success: false, error: error.message };
    }
}

export async function createAIAgent(data: any): Promise<{success: boolean, id?: string, error?: string}> {
    try {
        const docRef = await addDoc(collection(db, 'ai_agents'), {
            ...data,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        return { success: true, id: docRef.id };
    } catch (error: any) {
        console.error("Error creating AI agent:", error);
        return { success: false, error: error.message };
    }
}

export async function getActiveAIAgents(): Promise<any[]> {
    try {
        const activeAgentsQuery = query(
            collection(db, 'ai_agents'),
            where('isActive', '==', true)
        );
        const snapshot = await getDocs(activeAgentsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error("Error fetching active AI agents:", error);
        return [];
    }
}

export async function logAgentActivity(activity: any): Promise<{success: boolean, error?: string}> {
    try {
        await addDoc(collection(db, 'agent_activities'), {
            ...activity,
            timestamp: new Date()
        });
        return { success: true };
    } catch (error: any) {
        console.error("Error logging agent activity:", error);
        return { success: false, error: error.message };
    }
}

export async function getGeneratedContent(): Promise<any[]> {
    try {
        const contentQuery = query(
            collection(db, 'generated_content'),
            orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(contentQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate(),
            updatedAt: doc.data().updatedAt?.toDate()
        }));
    } catch (error) {
        console.error("Error fetching generated content:", error);
        return [];
    }
}

export async function getGeneratedContentById(contentId: string): Promise<any | null> {
    try {
        const contentDoc = await getDoc(doc(db, 'generated_content', contentId));
        if (contentDoc.exists()) {
            const data = contentDoc.data();
            return {
                id: contentDoc.id,
                ...data,
                createdAt: data.createdAt?.toDate(),
                updatedAt: data.updatedAt?.toDate()
            };
        }
        return null;
    } catch (error) {
        console.error("Error fetching generated content:", error);
        return null;
    }
}

export async function updateGeneratedContent(contentId: string, data: any): Promise<{success: boolean, error?: string}> {
    try {
        await updateDoc(doc(db, 'generated_content', contentId), {
            ...data,
            updatedAt: new Date()
        });
        return { success: true };
    } catch (error: any) {
        console.error("Error updating generated content:", error);
        return { success: false, error: error.message };
    }
}

export async function createGeneratedContent(data: any): Promise<{success: boolean, id?: string, error?: string}> {
    try {
        const docRef = await addDoc(collection(db, 'generated_content'), {
            ...data,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        return { success: true, id: docRef.id };
    } catch (error: any) {
        console.error("Error creating generated content:", error);
        return { success: false, error: error.message };
    }
}

export async function getRandomUserId(): Promise<string> {
    try {
        const usersQuery = query(collection(db, 'users'), limit(50));
        const snapshot = await getDocs(usersQuery);
        
        if (snapshot.empty) {
            return 'default_user';
        }
        
        const randomIndex = Math.floor(Math.random() * snapshot.docs.length);
        return snapshot.docs[randomIndex].id;
    } catch (error) {
        console.error('Failed to get random user ID:', error);
        return 'default_user';
    }
}

export async function getAgentActivities(limitCount: number = 50): Promise<any[]> {
    try {
        const activitiesQuery = query(
            collection(db, 'agent_activities'),
            orderBy('timestamp', 'desc'),
            limit(limitCount)
        );
        const snapshot = await getDocs(activitiesQuery);
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            timestamp: doc.data().timestamp?.toDate()
        }));
    } catch (error) {
        console.error("Error fetching agent activities:", error);
        return [];
    }
}

export async function getAIProviderConfigs(): Promise<any[]> {
    try {
        const configsSnapshot = await getDocs(collection(db, 'ai_providers'));
        return configsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error("Error fetching AI provider configs:", error);
        return [];
    }
}

export async function updateAIProviderConfig(providerId: string, data: any): Promise<{success: boolean, error?: string}> {
    try {
        await updateDoc(doc(db, 'ai_providers', providerId), {
            ...data,
            updatedAt: new Date()
        });
        return { success: true };
    } catch (error: any) {
        console.error("Error updating AI provider config:", error);
        return { success: false, error: error.message };
    }
}

export async function createAIProviderConfig(data: any): Promise<{success: boolean, id?: string, error?: string}> {
    try {
        const docRef = await addDoc(collection(db, 'ai_providers'), {
            ...data,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        return { success: true, id: docRef.id };
    } catch (error: any) {
        console.error("Error creating AI provider config:", error);
        return { success: false, error: error.message };
    }
}

export async function deleteAIProviderConfig(providerId: string): Promise<{success: boolean, error?: string}> {
    try {
        await deleteDoc(doc(db, 'ai_providers', providerId));
        return { success: true };
    } catch (error: any) {
        console.error("Error deleting AI provider config:", error);
        return { success: false, error: error.message };
    }
}

// --- INTERACTION FUNCTIONS ---

export async function createInteraction(interaction: any): Promise<{success: boolean, id?: string, error?: string}> {
    try {
        const docRef = await addDoc(collection(db, 'interactions'), {
            ...interaction,
            createdAt: new Date()
        });
        return { success: true, id: docRef.id };
    } catch (error: any) {
        console.error("Error creating interaction:", error);
        return { success: false, error: error.message };
    }
}

export async function getInteractionsByType(type: string): Promise<any[]> {
    try {
        const interactionsQuery = query(
            collection(db, 'interactions'),
            where('type', '==', type)
        );
        const snapshot = await getDocs(interactionsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error("Error fetching interactions by type:", error);
        return [];
    }
}

export async function deleteAIAgent(agentId: string): Promise<{success: boolean, error?: string}> {
    try {
        await deleteDoc(doc(db, 'ai_agents', agentId));
        return { success: true };
    } catch (error: any) {
        console.error("Error deleting AI agent:", error);
        return { success: false, error: error.message };
    }
}

// --- SYSTEM REPORTS FUNCTIONS ---

export async function createSystemReport(report: any): Promise<{success: boolean, id?: string, error?: string}> {
    try {
        const docRef = await addDoc(collection(db, 'system_reports'), {
            ...report,
            createdAt: new Date()
        });
        return { success: true, id: docRef.id };
    } catch (error: any) {
        console.error("Error creating system report:", error);
        return { success: false, error: error.message };
    }
}

// --- CONTENT REVIEWS FUNCTIONS ---

export async function createContentReview(review: any): Promise<{success: boolean, id?: string, error?: string}> {
    try {
        const docRef = await addDoc(collection(db, 'content_reviews'), {
            ...review,
            createdAt: new Date()
        });
        return { success: true, id: docRef.id };
    } catch (error: any) {
        console.error("Error creating content review:", error);
        return { success: false, error: error.message };
    }
}

export async function getContentReviews(): Promise<any[]> {
    try {
        const reviewsQuery = query(collection(db, 'content_reviews'));
        const snapshot = await getDocs(reviewsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate()
        }));
    } catch (error) {
        console.error("Error fetching content reviews:", error);
        return [];
    }
}

// --- INTERACTIONS FUNCTIONS ---

export async function getInteractions(): Promise<any[]> {
    try {
        const interactionsQuery = query(collection(db, 'interactions'));
        const snapshot = await getDocs(interactionsQuery);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error("Error fetching interactions:", error);
        return [];
    }
}

// Answer Functions
export async function postAnswer(questionId: string, content: string, userId: string): Promise<{ success: boolean; answerId?: string; error?: string }> {
    try {
        if (!db) {
            throw new Error("Database not initialized");
        }

        // Get user data
        const userDoc = await getUserById(userId);
        if (!userDoc) {
            throw new Error("User not found");
        }

        // Create answer data
        const answerData = {
            content,
            author: {
                id: userDoc.id,
                name: userDoc.name,
                avatarUrl: userDoc.avatarUrl
            },
            questionId,
            upvotes: 0,
            downvotes: 0,
            comments: [],
            createdAt: new Date().toISOString(),
            sortDate: new Date().toISOString()
        };

        // Add answer to answers collection
        const answerRef = await addDoc(collection(db, 'answers'), answerData);
        
        // Update question's answer count
        const questionRef = doc(db, 'questions', questionId);
        await updateDoc(questionRef, {
            answerCount: increment(1)
        });

        return { success: true, answerId: answerRef.id };
    } catch (error) {
        console.error("Error posting answer:", error);
        return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
}

// Comment Functions
export async function postComment(contentType: 'articles' | 'polls', contentId: string, content: string, userId: string): Promise<{ success: boolean; commentId?: string; error?: string }> {
    try {
        if (!db) {
            throw new Error("Database not initialized");
        }

        // Get user data
        const userDoc = await getUserById(userId);
        if (!userDoc) {
            throw new Error("User not found");
        }

        // Create comment data
        const commentData = {
            content,
            author: {
                id: userDoc.id,
                name: userDoc.name,
                avatarUrl: userDoc.avatarUrl
            },
            contentType,
            contentId,
            upvotes: 0,
            downvotes: 0,
            createdAt: new Date().toISOString(),
            sortDate: new Date().toISOString()
        };

        // Add comment to comments collection
        const commentRef = await addDoc(collection(db, 'comments'), commentData);
        
        // Update content's comment count
        const contentRef = doc(db, contentType, contentId);
        await updateDoc(contentRef, {
            commentCount: increment(1)
        });

        return { success: true, commentId: commentRef.id };
    } catch (error) {
        console.error("Error posting comment:", error);
        return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
}

export async function getCommentsByContent(contentType: 'articles' | 'polls', contentId: string): Promise<any[]> {
    try {
        if (!db) {
            throw new Error("Database not initialized");
        }

        // First get all comments for this content, then sort in JavaScript
        // This avoids the need for a composite index
        const commentsQuery = query(
            collection(db, 'comments'),
            where('contentType', '==', contentType),
            where('contentId', '==', contentId)
        );
        
        const snapshot = await getDocs(commentsQuery);
        const comments = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as any[];
        
        // Sort by sortDate in descending order (newest first)
        return comments.sort((a, b) => {
            const dateA = new Date(a.sortDate || a.createdAt);
            const dateB = new Date(b.sortDate || b.createdAt);
            return dateB.getTime() - dateA.getTime();
        });
    } catch (error) {
        console.error("Error fetching comments:", error);
        return [];
    }
}
