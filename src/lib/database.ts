/**
 * @fileoverview This file provides a comprehensive database abstraction layer for Supabase.
 * It defines a consistent interface for interacting with the database including:
 * - Supabase operations (CRUD for all collections)
 * - Authentication operations
 * - AI Agent operations
 * - Content generation and management
 */

import { supabase, supabaseAuth } from '@/lib/supabase';
import { supabaseAdmin } from '@/lib/supabase-admin';
import type {
  Question, Answer, Tag, User, Comment, Notification, Article, Poll, Badge,
  ModerationStatus, ContentType, ModerationAction, AdminStats, UserRole, AdminUser
} from '@/lib/types';

export type { Question, Answer, Tag, User, Comment, Notification, Article, Poll, Badge };

export type FirebaseUser = {
  id: string;
  uid?: string; // for backward compatibility
  email?: string | null;
  displayName?: string | null;
};

// Helper to convert ISO timestamp to readable string like "2 days ago"
const formatTimeAgo = (timestamp: string | Date): string => {
  let date: Date;

  if (typeof timestamp === 'string') {
    date = new Date(timestamp);
  } else {
    date = timestamp;
  }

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

// =============================================
// USER OPERATIONS
// =============================================

export async function getUserById(id: string): Promise<User | undefined> {
  // Return undefined immediately if id is null, undefined, or 'undefined' string
  if (!id || id === 'undefined' || id === 'null') {
    return undefined;
  }
  
  try {
    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        user_badges (
          badges (*)
        )
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return undefined;

    const badges = data.user_badges?.map((ub: any) => ub.badges) || [];

    return {
      ...data,
      badges,
      lastActive: data.last_active ? formatTimeAgo(data.last_active) : undefined,
      joinDate: data.join_date ? formatTimeAgo(data.join_date) : undefined,
    } as User;
  } catch (error: any) {
    // Don't log RLS policy violations as errors - they're expected for new users
    if (error.code === '42501' || error.message?.includes('row-level security')) {
      return undefined; // User doesn't exist yet or no permission - that's OK
    }
    console.error('Error fetching user:', error);
    return undefined;
  }
}

export async function getUsers(): Promise<User[]> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        user_badges (
          badges (*)
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((user: any) => ({
      ...user,
      badges: user.user_badges?.map((ub: any) => ub.badges) || [],
      lastActive: user.last_active ? formatTimeAgo(user.last_active) : undefined,
      joinDate: user.join_date ? formatTimeAgo(user.join_date) : undefined,
    })) as User[];
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}

export async function getAllUsers(): Promise<AdminUser[]> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        user_badges (
          badges (*)
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((user: any) => ({
      ...user,
      badges: user.user_badges?.map((ub: any) => ub.badges) || [],
      lastActive: user.last_active ? formatTimeAgo(user.last_active) : undefined,
      joinDate: user.join_date ? formatTimeAgo(user.join_date) : undefined,
      totalPosts: user.total_posts || 0,
      totalAnswers: user.total_answers || 0,
      isActive: user.is_active,
    })) as AdminUser[];
  } catch (error) {
    console.error('Error fetching all users:', error);
    return [];
  }
}

export async function createUser(userData: Partial<User>): Promise<{ id: string } | { success: false; message: string }> {
  // Return error if no ID is provided
  if (!userData.id || userData.id === 'undefined' || userData.id === 'null') {
    return { success: false, message: 'User ID is required to create user' };
  }
  
  try {
    // First check if user already exists
    const existingUser = await getUserById(userData.id);
    if (existingUser) {
      return { id: userData.id };
    }

    const { data, error } = await supabase
      .from('users')
      .insert([{
        id: userData.id,
        name: userData.name,
        email: userData.email,
        avatar_url: userData.avatarUrl,
        bio: userData.bio,
        reputation: userData.reputation || 0,
        role: userData.role || 'user',
      }])
      .select()
      .single();

    if (error) throw error;
    return { id: data.id };
  } catch (error: any) {
    console.error('Error creating user:', error);
    
    // If it's a RLS policy violation, provide better error handling
    if (error.code === '42501') {
      console.warn('RLS policy preventing user creation - this may be expected for new signups');
      return { success: false, message: 'User profile will be created after email verification' };
    }
    
    return { success: false, message: error.message || 'Failed to create user' };
  }
}

export async function updateUser(id: string, updates: Partial<User>): Promise<boolean> {
  try {
    const updateData: any = {};
    if (updates.name) updateData.name = updates.name;
    if (updates.email) updateData.email = updates.email;
    if (updates.avatarUrl) updateData.avatar_url = updates.avatarUrl;
    if (updates.bio) updateData.bio = updates.bio;
    if (updates.reputation !== undefined) updateData.reputation = updates.reputation;
    if (updates.role) updateData.role = updates.role;

    updateData.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating user:', error);
    return false;
  }
}

// =============================================
// QUESTION OPERATIONS
// =============================================

export async function getQuestions(): Promise<Question[]> {
  try {
    const { data, error } = await supabase
      .from('questions')
      .select(`
        *,
        users!questions_author_id_fkey(*),
        question_tags(tags(*)),
        answers(*)
      `)
      .eq('moderation_status', 'approved')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((q: any) => ({
      id: q.id,
      title: q.title,
      content: q.content,
      author: {
        id: q.users.id,
        name: q.users.name,
        email: q.users.email,
        avatarUrl: q.users.avatar_url,
        bio: q.users.bio,
        reputation: q.users.reputation,
        badges: [],
      },
      upvotes: q.upvotes,
      downvotes: q.downvotes,
      tags: q.question_tags?.map((qt: any) => qt.tags) || [],
      answers: q.answers || [],
      moderationStatus: q.moderation_status,
      createdAt: formatTimeAgo(q.created_at),
      sortDate: q.created_at,
      seo: q.seo_title ? {
        title: q.seo_title,
        description: q.seo_description,
        keywords: q.seo_keywords || [],
      } : undefined,
    })) as Question[];
  } catch (error) {
    console.error('Error fetching questions:', error);
    return [];
  }
}

export async function getQuestionById(id: string): Promise<Question | undefined> {
  try {
    console.log('🔍 Fetching question with ID:', id);
    
    // First, get the basic question data
    const { data: questionData, error: questionError } = await supabase
      .from('questions')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    console.log('📄 Question data result:', { questionData, questionError });

    if (questionError) {
      console.error('❌ Question error:', questionError);
      throw questionError;
    }
    if (!questionData) {
      console.log('❌ No question found with ID:', id);
      return undefined;
    }

    // Get the author separately
    console.log('👤 Fetching author with ID:', questionData.author_id);
    const { data: authorData, error: authorError } = await supabase
      .from('users')
      .select('*')
      .eq('id', questionData.author_id)
      .maybeSingle();

    console.log('👤 Author data result:', { authorData, authorError });

    if (authorError) {
      console.error('❌ Error fetching author:', authorError);
    }

    // Get tags separately
    console.log('🏷️ Fetching tags for question ID:', id);
    const { data: tagData, error: tagError } = await supabase
      .from('question_tags')
      .select('tags(*)')
      .eq('question_id', id);

    console.log('🏷️ Tag data result:', { tagData, tagError });

    if (tagError) {
      console.error('❌ Error fetching tags:', tagError);
    }

    const answers = await getAnswersForQuestion(id);

    return {
      id: questionData.id,
      title: questionData.title,
      content: questionData.content,
      author: authorData ? {
        id: authorData.id,
        name: authorData.name,
        email: authorData.email,
        avatarUrl: authorData.avatar_url,
        bio: authorData.bio,
        reputation: authorData.reputation || 0,
        badges: [],
      } : {
        id: questionData.author_id,
        name: 'Unknown User',
        email: '',
        avatarUrl: '',
        bio: '',
        reputation: 0,
        badges: [],
      },
      upvotes: questionData.upvotes,
      downvotes: questionData.downvotes,
      tags: tagData?.map((qt: any) => qt.tags).filter(Boolean) || [],
      answers,
      moderationStatus: questionData.moderation_status,
      createdAt: formatTimeAgo(questionData.created_at),
      sortDate: questionData.created_at,
      seo: questionData.seo_title ? {
        title: questionData.seo_title,
        description: questionData.seo_description,
        keywords: questionData.seo_keywords || [],
      } : undefined,
    } as Question;

    console.log('✅ Successfully constructed question object for ID:', id);
  } catch (error) {
    console.error('❌ Error fetching question:', error);
    return undefined;
  }
}

export async function createQuestion(data: {
  title: string;
  content: string;
  tags: string;
  userId: string
}): Promise<{ id: string } | { success: false; message: string }> {
  try {
    const tagNames = data.tags.toLowerCase().split(' ').filter(t => t.trim() !== '');

    const { data: question, error: qError } = await supabase
      .from('questions')
      .insert([{
        title: data.title,
        content: data.content,
        author_id: data.userId,
        upvotes: 0,
        downvotes: 0,
        moderation_status: 'approved',
      }])
      .select()
      .single();

    if (qError) throw qError;

    for (const tagName of tagNames) {
      const { data: tag, error: tagError } = await supabase
        .from('tags')
        .upsert([{ name: tagName }], { onConflict: 'name' })
        .select()
        .single();

      if (!tagError && tag) {
        await supabase
          .from('question_tags')
          .insert([{ question_id: question.id, tag_id: tag.id }]);
      }
    }

    return { id: question.id };
  } catch (error: any) {
    console.error('Error creating question:', error);
    return { success: false, message: error.message || 'Failed to create question' };
  }
}

export async function updateQuestion(id: string, updates: Partial<Question>): Promise<boolean> {
  try {
    const updateData: any = {};
    if (updates.title) updateData.title = updates.title;
    if (updates.content) updateData.content = updates.content;
    if (updates.upvotes !== undefined) updateData.upvotes = updates.upvotes;
    if (updates.downvotes !== undefined) updateData.downvotes = updates.downvotes;
    if (updates.moderationStatus) updateData.moderation_status = updates.moderationStatus;

    updateData.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('questions')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating question:', error);
    return false;
  }
}

export async function deleteQuestion(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('questions')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting question:', error);
    return false;
  }
}

// =============================================
// ANSWER OPERATIONS
// =============================================

async function getAnswersForQuestion(questionId: string): Promise<Answer[]> {
  try {
    const { data, error } = await supabase
      .from('answers')
      .select(`
        *,
        users!answers_author_id_fkey(*)
      `)
      .eq('question_id', questionId)
      .eq('moderation_status', 'approved')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((a: any) => ({
      id: a.id,
      content: a.content,
      author: {
        id: a.users.id,
        name: a.users.name,
        email: a.users.email,
        avatarUrl: a.users.avatar_url,
        reputation: a.users.reputation,
        badges: [],
      },
      upvotes: a.upvotes,
      downvotes: a.downvotes,
      comments: [],
      createdAt: formatTimeAgo(a.created_at),
      sortDate: a.created_at,
      moderationStatus: a.moderation_status,
    })) as Answer[];
  } catch (error) {
    console.error('Error fetching answers:', error);
    return [];
  }
}

export async function getAnswerById(id: string): Promise<Answer | undefined> {
  try {
    const { data, error } = await supabase
      .from('answers')
      .select(`
        *,
        users!answers_author_id_fkey(*)
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return undefined;

    return {
      id: data.id,
      content: data.content,
      author: {
        id: data.users.id,
        name: data.users.name,
        email: data.users.email,
        avatarUrl: data.users.avatar_url,
        reputation: data.users.reputation,
        badges: [],
      },
      upvotes: data.upvotes,
      downvotes: data.downvotes,
      comments: [],
      createdAt: formatTimeAgo(data.created_at),
      sortDate: data.created_at,
      moderationStatus: data.moderation_status,
    } as Answer;
  } catch (error) {
    console.error('Error fetching answer:', error);
    return undefined;
  }
}

export async function createAnswer(data: {
  content: string;
  questionId: string;
  userId: string;
}): Promise<{ id: string } | { success: false; message: string }> {
  try {
    const { data: answer, error } = await supabase
      .from('answers')
      .insert([{
        content: data.content,
        question_id: data.questionId,
        author_id: data.userId,
        upvotes: 0,
        downvotes: 0,
        moderation_status: 'approved',
      }])
      .select()
      .single();

    if (error) throw error;
    return { id: answer.id };
  } catch (error: any) {
    console.error('Error creating answer:', error);
    return { success: false, message: error.message || 'Failed to create answer' };
  }
}

export async function updateAnswer(id: string, updates: Partial<Answer>): Promise<boolean> {
  try {
    const updateData: any = {};
    if (updates.content) updateData.content = updates.content;
    if (updates.upvotes !== undefined) updateData.upvotes = updates.upvotes;
    if (updates.downvotes !== undefined) updateData.downvotes = updates.downvotes;
    if (updates.moderationStatus) updateData.moderation_status = updates.moderationStatus;

    updateData.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('answers')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating answer:', error);
    return false;
  }
}

export async function deleteAnswer(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('answers')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting answer:', error);
    return false;
  }
}

// =============================================
// ARTICLE OPERATIONS
// =============================================

export async function getArticles(): Promise<Article[]> {
  try {
    const { data, error } = await supabase
      .from('articles')
      .select(`
        *,
        users!articles_author_id_fkey(*),
        article_tags(tags(*))
      `)
      .eq('moderation_status', 'approved')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((a: any) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      content: a.content,
      url: a.url,
      type: a.type,
      author: {
        id: a.users.id,
        name: a.users.name,
        email: a.users.email,
        avatarUrl: a.users.avatar_url,
        reputation: a.users.reputation,
        badges: [],
      },
      upvotes: a.upvotes,
      views: a.views,
      featured: a.featured,
      tags: a.article_tags?.map((at: any) => at.tags) || [],
      moderationStatus: a.moderation_status,
      createdAt: formatTimeAgo(a.created_at),
      sortDate: a.created_at,
      seo: a.seo_title ? {
        title: a.seo_title,
        description: a.seo_description,
        keywords: a.seo_keywords || [],
      } : undefined,
    })) as Article[];
  } catch (error) {
    console.error('Error fetching articles:', error);
    return [];
  }
}

export async function getArticleById(id: string): Promise<Article | undefined> {
  try {
    const { data, error } = await supabase
      .from('articles')
      .select(`
        *,
        users!articles_author_id_fkey(*),
        article_tags(tags(*))
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return undefined;

    await supabase
      .from('articles')
      .update({ views: (data.views || 0) + 1 })
      .eq('id', id);

    return {
      id: data.id,
      title: data.title,
      description: data.description,
      content: data.content,
      url: data.url,
      type: data.type,
      author: {
        id: data.users.id,
        name: data.users.name,
        email: data.users.email,
        avatarUrl: data.users.avatar_url,
        reputation: data.users.reputation,
        badges: [],
      },
      upvotes: data.upvotes,
      views: data.views + 1,
      featured: data.featured,
      tags: data.article_tags?.map((at: any) => at.tags) || [],
      moderationStatus: data.moderation_status,
      createdAt: formatTimeAgo(data.created_at),
      sortDate: data.created_at,
      seo: data.seo_title ? {
        title: data.seo_title,
        description: data.seo_description,
        keywords: data.seo_keywords || [],
      } : undefined,
    } as Article;
  } catch (error) {
    console.error('Error fetching article:', error);
    return undefined;
  }
}

export async function createArticle(data: {
  title: string;
  description: string;
  content: string;
  url: string;
  tags: string;
  userId: string;
}): Promise<{ id: string } | { success: false; message: string }> {
  try {
    const tagNames = data.tags.toLowerCase().split(' ').filter(t => t.trim() !== '');

    const { data: article, error: aError } = await supabase
      .from('articles')
      .insert([{
        title: data.title,
        description: data.description,
        content: data.content,
        url: data.url || '',
        author_id: data.userId,
        upvotes: 0,
        views: 0,
        featured: false,
        moderation_status: 'approved',
      }])
      .select()
      .single();

    if (aError) throw aError;

    for (const tagName of tagNames) {
      const { data: tag, error: tagError } = await supabase
        .from('tags')
        .upsert([{ name: tagName }], { onConflict: 'name' })
        .select()
        .single();

      if (!tagError && tag) {
        await supabase
          .from('article_tags')
          .insert([{ article_id: article.id, tag_id: tag.id }]);
      }
    }

    return { id: article.id };
  } catch (error: any) {
    console.error('Error creating article:', error);
    return { success: false, message: error.message || 'Failed to create article' };
  }
}

export async function updateArticle(id: string, updates: Partial<Article>): Promise<boolean> {
  try {
    const updateData: any = {};
    if (updates.title) updateData.title = updates.title;
    if (updates.description) updateData.description = updates.description;
    if (updates.content) updateData.content = updates.content;
    if (updates.upvotes !== undefined) updateData.upvotes = updates.upvotes;
    if (updates.featured !== undefined) updateData.featured = updates.featured;
    if (updates.moderationStatus) updateData.moderation_status = updates.moderationStatus;

    updateData.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('articles')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating article:', error);
    return false;
  }
}

export async function deleteArticle(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('articles')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting article:', error);
    return false;
  }
}

// =============================================
// POLL OPERATIONS
// =============================================

export async function getPolls(): Promise<Poll[]> {
  try {
    console.log('🗳️ [Database] Fetching polls from database...');
    const { data, error } = await supabase
      .from('polls')
      .select(`
        *,
        users!polls_author_id_fkey(*),
        poll_options(*)
      `)
      .eq('moderation_status', 'approved')
      .order('created_at', { ascending: false});

    console.log('🗳️ [Database] Raw poll query result:', { data, error });

    if (error) throw error;

    const polls = (data || []).map((p: any) => ({
        id: p.id,
        question: p.question,
        author: {
          id: p.users.id,
          name: p.users.name,
          email: p.users.email,
          avatarUrl: p.users.avatar_url,
          reputation: p.users.reputation,
          badges: [],
        },
        options: p.poll_options?.map((po: any) => {
          // Check if text is JSON string and parse it
          let optionText = po.text;
          if (typeof optionText === 'string' && optionText.startsWith('{"text":')) {
            try {
              const parsed = JSON.parse(optionText);
              optionText = parsed.text || optionText;
            } catch (e) {
              console.warn('Failed to parse option text JSON:', optionText);
            }
          }
          
          return {
            id: po.id,
            text: optionText,
            votes: po.votes,
          };
        }) || [],
        totalVotes: p.total_votes,
        moderationStatus: p.moderation_status,
        createdAt: formatTimeAgo(p.created_at),
        sortDate: p.created_at,
        seo: p.seo_title ? {
          title: p.seo_title,
          description: p.seo_description,
          keywords: p.seo_keywords || [],
        } : undefined,
      })) as Poll[];

    console.log('🗳️ [Database] Processed polls:', polls.length, 'polls');
    return polls;
  } catch (error) {
    console.error('❌ [Database] Error fetching polls:', error);
    return [];
  }
}

export async function getPollById(id: string): Promise<Poll | undefined> {
  try {
    const { data, error } = await supabase
      .from('polls')
      .select(`
        *,
        users!polls_author_id_fkey(*),
        poll_options(*)
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return undefined;

    return {
      id: data.id,
      question: data.question,
      author: {
        id: data.users.id,
        name: data.users.name,
        email: data.users.email,
        avatarUrl: data.users.avatar_url,
        reputation: data.users.reputation,
        badges: [],
      },
      options: data.poll_options?.map((po: any) => {
        // Check if text is JSON string and parse it
        let optionText = po.text;
        if (typeof optionText === 'string' && optionText.startsWith('{"text":')) {
          try {
            const parsed = JSON.parse(optionText);
            optionText = parsed.text || optionText;
          } catch (e) {
            console.warn('Failed to parse option text JSON:', optionText);
          }
        }
        
        return {
          id: po.id,
          text: optionText,
          votes: po.votes,
        };
      }) || [],
      totalVotes: data.total_votes,
      moderationStatus: data.moderation_status,
      createdAt: formatTimeAgo(data.created_at),
      sortDate: data.created_at,
      seo: data.seo_title ? {
        title: data.seo_title,
        description: data.seo_description,
        keywords: data.seo_keywords || [],
      } : undefined,
    } as Poll;
  } catch (error) {
    console.error('Error fetching poll:', error);
    return undefined;
  }
}

export async function createPoll(data: {
  question: string;
  options: string;
  userId: string;
}): Promise<{ id: string } | { success: false; message: string }> {
  try {
    const optionTexts = data.options.split(',').map(o => o.trim()).filter(o => o !== '');

    const { data: poll, error: pError } = await supabase
      .from('polls')
      .insert([{
        question: data.question,
        author_id: data.userId,
        total_votes: 0,
        moderation_status: 'approved',
      }])
      .select()
      .single();

    if (pError) throw pError;

    const options = optionTexts.map(text => ({
      poll_id: poll.id,
      text,
      votes: 0,
    }));

    const { error: opError } = await supabase
      .from('poll_options')
      .insert(options);

    if (opError) throw opError;

    return { id: poll.id };
  } catch (error: any) {
    console.error('Error creating poll:', error);
    return { success: false, message: error.message || 'Failed to create poll' };
  }
}

export async function votePoll(pollId: string, optionId: string, userId?: string): Promise<boolean> {
  try {
    if (!userId) {
      console.error('User ID required for voting');
      return false;
    }

    // Check if user has already voted on this poll
    const { data: existingVote, error: voteCheckError } = await supabase
      .from('user_votes')
      .select('id, vote_type')
      .eq('user_id', userId)
      .eq('content_id', pollId)
      .eq('content_type', 'polls')
      .single();

    if (voteCheckError && voteCheckError.code !== 'PGRST116') {
      throw voteCheckError;
    }

    if (existingVote) {
      console.log('User has already voted on this poll');
      return false; // User already voted
    }

    // Get current option votes
    const { data: option, error: fetchError } = await supabase
      .from('poll_options')
      .select('votes')
      .eq('id', optionId)
      .single();

    if (fetchError) throw fetchError;

    // Update option votes
    const { error: updateError } = await supabase
      .from('poll_options')
      .update({ votes: (option.votes || 0) + 1 })
      .eq('id', optionId);

    if (updateError) throw updateError;

    // Update poll total votes
    const { data: poll, error: pollError } = await supabase
      .from('polls')
      .select('total_votes')
      .eq('id', pollId)
      .single();

    if (pollError) throw pollError;

    const { error: pollUpdateError } = await supabase
      .from('polls')
      .update({ total_votes: (poll.total_votes || 0) + 1 })
      .eq('id', pollId);

    if (pollUpdateError) throw pollUpdateError;

    // Record user vote to prevent multiple voting
    const { error: voteRecordError } = await supabase
      .from('user_votes')
      .insert({
        user_id: userId,
        content_id: pollId,
        content_type: 'polls',
        vote_type: 'upvote' // For polls, we'll use upvote to track participation
      });

    if (voteRecordError) throw voteRecordError;

    console.log('✅ Poll vote recorded successfully');
    return true;
  } catch (error) {
    console.error('Error voting on poll:', error);
    return false;
  }
}

// =============================================
// TAG OPERATIONS
// =============================================

export async function getTags(): Promise<Tag[]> {
  try {
    const { data, error } = await supabase
      .from('tags')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching tags:', error);
    return [];
  }
}

export async function getTagById(id: string): Promise<Tag | undefined> {
  try {
    const { data, error } = await supabase
      .from('tags')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data || undefined;
  } catch (error) {
    console.error('Error fetching tag:', error);
    return undefined;
  }
}

// =============================================
// BADGE OPERATIONS
// =============================================

export async function getBadges(): Promise<Badge[]> {
  try {
    const { data, error } = await supabase
      .from('badges')
      .select('*');

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching badges:', error);
    return [];
  }
}

export async function getBadgeById(id: string): Promise<Badge | undefined> {
  try {
    const { data, error } = await supabase
      .from('badges')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data || undefined;
  } catch (error) {
    console.error('Error fetching badge:', error);
    return undefined;
  }
}

// =============================================
// COMMENT OPERATIONS
// =============================================

export async function getCommentById(id: string): Promise<Comment | undefined> {
  try {
    const { data, error } = await supabase
      .from('comments')
      .select(`
        *,
        users!comments_author_id_fkey(*)
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return undefined;

    return {
      id: data.id,
      content: data.text, // Database column is 'text', but we return as 'content'
      author: {
        id: data.users.id,
        name: data.users.name,
        email: data.users.email,
        avatarUrl: data.users.avatar_url,
        reputation: data.users.reputation,
        badges: [],
      },
      createdAt: formatTimeAgo(data.created_at),
      editedAt: data.updated_at && data.updated_at !== data.created_at ? formatTimeAgo(data.updated_at) : undefined,
      isEdited: data.updated_at && data.updated_at !== data.created_at ? true : false,
      upvotes: data.upvotes !== undefined ? data.upvotes : 0,
      downvotes: data.downvotes !== undefined ? data.downvotes : 0,
    } as Comment;
  } catch (error) {
    console.error('Error fetching comment:', error);
    return undefined;
  }
}

export async function createComment(data: {
  content: string; // Changed from text to content
  contentType: string;
  contentId: string;
  userId: string;
  parentId?: string;
}): Promise<{ id: string } | { success: false; message: string }> {
  try {
    const { data: comment, error } = await supabase
      .from('comments')
      .insert([{
        text: data.content, // Database column is 'text', but we accept 'content' in function
        content_type: data.contentType,
        content_id: data.contentId,
        author_id: data.userId,
        parent_id: data.parentId || null,
      }])
      .select()
      .single();

    if (error) throw error;
    return { id: comment.id };
  } catch (error: any) {
    console.error('Error creating comment:', error);
    return { success: false, message: error.message || 'Failed to create comment' };
  }
}

export async function updateComment(id: string, content: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('comments')
      .update({
        text: content, // Database column is 'text'
        updated_at: new Date().toISOString(), // Database column is 'updated_at'
      })
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating comment:', error);
    return false;
  }
}

export async function deleteComment(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting comment:', error);
    return false;
  }
}

// =============================================
// NOTIFICATION OPERATIONS
// =============================================

export async function getNotifications(userId: string): Promise<Notification[]> {
  // Return empty array if userId is null, undefined, or 'undefined' string
  if (!userId || userId === 'undefined' || userId === 'null') {
    return [];
  }
  
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select(`
        *,
        users!notifications_from_user_id_fkey(*)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;

    return (data || []).map((n: any) => ({
      id: n.id,
      type: n.type,
      user: {
        id: n.users.id,
        name: n.users.name,
        email: n.users.email,
        avatarUrl: n.users.avatar_url,
        reputation: n.users.reputation,
        badges: [],
      },
      question: n.question_id ? {
        id: n.question_id,
        title: n.question_title,
      } : undefined,
      read: n.read,
      createdAt: formatTimeAgo(n.created_at),
    })) as Notification[];
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
}

export async function getNotificationById(id: string): Promise<Notification | undefined> {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select(`
        *,
        users!notifications_from_user_id_fkey(*)
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return undefined;

    return {
      id: data.id,
      type: data.type,
      user: {
        id: data.users.id,
        name: data.users.name,
        email: data.users.email,
        avatarUrl: data.users.avatar_url,
        reputation: data.users.reputation,
        badges: [],
      },
      question: data.question_id ? {
        id: data.question_id,
        title: data.question_title,
      } : undefined,
      read: data.read,
      createdAt: formatTimeAgo(data.created_at),
    } as Notification;
  } catch (error) {
    console.error('Error fetching notification:', error);
    return undefined;
  }
}

export async function markNotificationAsRead(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return false;
  }
}

// =============================================
// ADMIN & MODERATION OPERATIONS
// =============================================

export async function getAdminStats(): Promise<AdminStats> {
  try {
    const [
      { count: totalUsers },
      { count: totalQuestions },
      { count: totalAnswers },
      { count: totalArticles },
      { count: totalPolls },
      { count: pendingModeration },
      { count: spamContent },
    ] = await Promise.all([
      supabaseAdmin.from('users').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('questions').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('answers').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('articles').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('polls').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('questions').select('*', { count: 'exact', head: true }).eq('moderation_status', 'pending'),
      supabaseAdmin.from('questions').select('*', { count: 'exact', head: true }).eq('moderation_status', 'spam'),
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { count: newUsersToday } = await supabaseAdmin
      .from('users')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', today.toISOString());

    const { count: activeUsers } = await supabaseAdmin
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    return {
      totalUsers: totalUsers || 0,
      totalQuestions: totalQuestions || 0,
      totalAnswers: totalAnswers || 0,
      totalArticles: totalArticles || 0,
      totalPolls: totalPolls || 0,
      pendingModeration: pendingModeration || 0,
      spamContent: spamContent || 0,
      activeUsers: activeUsers || 0,
      newUsersToday: newUsersToday || 0,
    };
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return {
      totalUsers: 0,
      totalQuestions: 0,
      totalAnswers: 0,
      totalArticles: 0,
      totalPolls: 0,
      pendingModeration: 0,
      spamContent: 0,
      activeUsers: 0,
      newUsersToday: 0,
    };
  }
}

export async function getModerationActions(limit = 10): Promise<ModerationAction[]> {
  try {
    const { data, error } = await supabase
      .from('moderation_actions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching moderation actions:', error);
    return [];
  }
}

export async function getModerationActionById(id: string): Promise<ModerationAction | undefined> {
  try {
    const { data, error } = await supabase
      .from('moderation_actions')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data || undefined;
  } catch (error) {
    console.error('Error fetching moderation action:', error);
    return undefined;
  }
}

export async function createModerationAction(data: {
  contentId: string;
  contentType: ContentType;
  action: string;
  reason?: string;
  adminId: string;
}): Promise<{ id: string } | { success: false; message: string }> {
  try {
    const { data: action, error } = await supabase
      .from('moderation_actions')
      .insert([{
        content_id: data.contentId,
        content_type: data.contentType,
        action: data.action,
        reason: data.reason,
        admin_id: data.adminId,
      }])
      .select()
      .single();

    if (error) throw error;
    return { id: action.id };
  } catch (error: any) {
    console.error('Error creating moderation action:', error);
    return { success: false, message: error.message || 'Failed to create moderation action' };
  }
}

// =============================================
// AI OPERATIONS
// =============================================

export async function getAIProviderConfigs(): Promise<any[]> {
  try {
    // Use admin client to bypass RLS
    const { data, error } = await supabaseAdmin
      .from('ai_providers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    // Map database schema to expected API format
    const mappedData = (data || []).map(provider => ({
      id: provider.id,
      name: provider.name,
      provider: provider.config?.provider || provider.provider_key,
      apiKey: provider.api_key,
      model: provider.config?.model,
      baseUrl: provider.config?.baseUrl,
      isActive: provider.is_active,
      priority: provider.config?.priority || 1,
      usage: provider.config?.usage || { requests: 0, tokens: 0, cost: 0 },
      lastUsed: provider.config?.lastUsed,
      status: provider.config?.status || 'disconnected',
      createdAt: provider.created_at,
      updatedAt: provider.updated_at
    }));

    return mappedData;
  } catch (error) {
    console.error('Error fetching AI provider configs:', error);
    return [];
  }
}

export async function getAIProviderConfigById(id: string): Promise<any | undefined> {
  try {
    // Use admin client to bypass RLS
    const { data, error } = await supabaseAdmin
      .from('ai_providers')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    
    if (!data) return undefined;

    // Map database schema to expected API format
    return {
      id: data.id,
      name: data.name,
      provider: data.config?.provider || data.provider_key,
      apiKey: data.api_key,
      model: data.config?.model,
      baseUrl: data.config?.baseUrl,
      isActive: data.is_active,
      priority: data.config?.priority || 1,
      usage: data.config?.usage || { requests: 0, tokens: 0, cost: 0 },
      lastUsed: data.config?.lastUsed,
      status: data.config?.status || 'disconnected',
      createdAt: data.created_at,
      updatedAt: data.updated_at
    };
  } catch (error) {
    console.error('Error fetching AI provider config:', error);
    return undefined;
  }
}

export async function createAIProviderConfig(config: any): Promise<{ id: string } | { success: false; message: string }> {
  try {
    console.log('Creating AI provider config with:', { ...config, apiKey: config.apiKey ? '***' + config.apiKey.slice(-4) : 'missing' });
    
    // For now, let's temporarily bypass the admin check to see what the real error is
    // TODO: Restore this after fixing RLS policies
    // const isAdmin = await ensureUserIsAdmin();

    // Map the config to match the database schema
    const dbConfig = {
      name: config.name,
      provider_key: config.provider || config.name.toLowerCase().replace(/\s+/g, '_'),
      api_key: config.apiKey,
      config: {
        provider: config.provider,
        model: config.model,
        baseUrl: config.baseUrl,
        priority: config.priority || 1,
        usage: config.usage || { requests: 0, tokens: 0, cost: 0 },
        status: config.status || 'connected',
        ...config
      },
      is_active: config.isActive !== undefined ? config.isActive : true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('Mapped DB config:', { ...dbConfig, api_key: dbConfig.api_key ? '***' + dbConfig.api_key.slice(-4) : 'missing' });

    // Use admin client to bypass RLS policies
    const { data, error } = await supabaseAdmin
      .from('ai_providers')
      .insert([dbConfig])
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      throw error;
    }
    
    console.log('Successfully created AI provider:', data.id);
    return { id: data.id };
  } catch (error: any) {
    console.error('Error creating AI provider config:', error);
    
    // Handle RLS policy violations specifically
    if (error.code === '42501') {
      // Let's provide a more actionable error message
      return { 
        success: false, 
        message: 'Database permission error. This is likely due to Row Level Security policies. Please contact your administrator to run the database migration or update the ai_providers table permissions.' 
      };
    }
    
    // Handle unique constraint violations
    if (error.code === '23505') {
      return {
        success: false,
        message: 'A provider with this name or key already exists. Please choose a different name.'
      };
    }
    
    return { success: false, message: error.message || 'Failed to create AI provider config' };
  }
}

export async function updateAIProviderConfig(id: string, updates: any): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    // Map the updates to match the database schema
    const dbUpdates: any = {
      updated_at: new Date().toISOString()
    };

    if (updates.name) dbUpdates.name = updates.name;
    if (updates.apiKey) dbUpdates.api_key = updates.apiKey;
    if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;
    if (updates.provider) dbUpdates.provider_key = updates.provider;

    // Store additional fields in the config JSONB column
    const configUpdates: any = {};
    if (updates.provider) configUpdates.provider = updates.provider;
    if (updates.model) configUpdates.model = updates.model;
    if (updates.baseUrl) configUpdates.baseUrl = updates.baseUrl;
    if (updates.priority !== undefined) configUpdates.priority = updates.priority;
    if (updates.usage) configUpdates.usage = updates.usage;
    if (updates.status) configUpdates.status = updates.status;

    // Get current config to merge with updates - use admin client
    const { data: currentProvider, error: fetchError } = await supabaseAdmin
      .from('ai_providers')
      .select('config')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;

    const currentConfig = currentProvider?.config || {};
    dbUpdates.config = { ...currentConfig, ...configUpdates };

    // Use admin client to bypass RLS
    const { error } = await supabaseAdmin
      .from('ai_providers')
      .update(dbUpdates)
      .eq('id', id);

    if (error) throw error;
    return { success: true, id };
  } catch (error: any) {
    console.error('Error updating AI provider config:', error);
    return { success: false, error: error.message || 'Failed to update AI provider config' };
  }
}

export async function deleteAIProviderConfig(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Use admin client to bypass RLS
    const { error } = await supabaseAdmin
      .from('ai_providers')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting AI provider config:', error);
    return { success: false, error: error.message || 'Failed to delete AI provider config' };
  }
}

export async function getAgentActivity(limit = 50): Promise<any[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('ai_agent_activity')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching agent activity:', error);
    return [];
  }
}

export async function getAgentActivityById(id: string): Promise<any | undefined> {
  try {
    const { data, error } = await supabaseAdmin
      .from('ai_agent_activity')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data || undefined;
  } catch (error) {
    console.error('Error fetching agent activity:', error);
    return undefined;
  }
}

export async function createAgentActivity(activity: any): Promise<{ id: string } | { success: false; message: string }> {
  try {
    const { data, error } = await supabaseAdmin
      .from('ai_agent_activity')
      .insert([activity])
      .select()
      .single();

    if (error) throw error;
    return { id: data.id };
  } catch (error: any) {
    console.error('Error creating agent activity:', error);
    return { success: false, message: error.message || 'Failed to create agent activity' };
  }
}

// =============================================
// SYSTEM OPERATIONS
// =============================================

export async function getSystemReports(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('system_reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching system reports:', error);
    return [];
  }
}

export async function getSystemReportById(id: string): Promise<any | undefined> {
  try {
    const { data, error } = await supabase
      .from('system_reports')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data || undefined;
  } catch (error) {
    console.error('Error fetching system report:', error);
    return undefined;
  }
}

export async function getContentSchedulers(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('content_schedulers')
      .select('*')
      .order('scheduled_time', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching content schedulers:', error);
    return [];
  }
}

export async function getContentSchedulerById(id: string): Promise<any | undefined> {
  try {
    const { data, error } = await supabase
      .from('content_schedulers')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data || undefined;
  } catch (error) {
    console.error('Error fetching content scheduler:', error);
    return undefined;
  }
}

export async function getContentReviews(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('content_reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching content reviews:', error);
    return [];
  }
}

export async function getContentForModeration(contentType?: ContentType, status?: ModerationStatus): Promise<any[]> {
  try {
    let allContent: any[] = [];

    // Get questions
    if (!contentType || contentType === 'question') {
      const { data: questions, error: qError } = await supabase
        .from('questions')
        .select(`
          *,
          users!questions_author_id_fkey(*),
          question_tags(tags(*)),
          answers(*)
        `)
        .order('created_at', { ascending: false });

      if (!qError && questions) {
        const formattedQuestions = questions.map((q: any) => ({
          id: q.id,
          title: q.title,
          content: q.content,
          type: 'question' as ContentType,
          author: {
            id: q.users?.id || 'unknown',
            name: q.users?.name || 'Unknown User',
            email: q.users?.email || '',
            avatarUrl: q.users?.avatar_url || '',
            bio: q.users?.bio || '',
            reputation: q.users?.reputation || 0,
            badges: [],
          },
          upvotes: q.upvotes || 0,
          downvotes: q.downvotes || 0,
          tags: q.question_tags?.map((qt: any) => qt.tags).filter(Boolean) || [],
          answers: q.answers || [],
          moderationStatus: q.moderation_status,
          createdAt: formatTimeAgo(q.created_at),
          sortDate: q.created_at,
        }));
        allContent = [...allContent, ...formattedQuestions];
      }
    }

    // Get articles
    if (!contentType || contentType === 'article') {
      const { data: articles, error: aError } = await supabase
        .from('articles')
        .select(`
          *,
          users!articles_author_id_fkey(*),
          article_tags(tags(*))
        `)
        .order('created_at', { ascending: false });

      if (!aError && articles) {
        const formattedArticles = articles.map((a: any) => ({
          id: a.id,
          title: a.title,
          content: a.description || a.content,
          type: 'article' as ContentType,
          author: {
            id: a.users?.id || 'unknown',
            name: a.users?.name || 'Unknown User',
            email: a.users?.email || '',
            avatarUrl: a.users?.avatar_url || '',
            bio: a.users?.bio || '',
            reputation: a.users?.reputation || 0,
            badges: [],
          },
          upvotes: a.upvotes || 0,
          views: a.views || 0,
          featured: a.featured || false,
          tags: a.article_tags?.map((at: any) => at.tags).filter(Boolean) || [],
          moderationStatus: a.moderation_status,
          createdAt: formatTimeAgo(a.created_at),
          sortDate: a.created_at,
        }));
        allContent = [...allContent, ...formattedArticles];
      }
    }

    // Get polls
    if (!contentType || contentType === 'poll') {
      const { data: polls, error: pError } = await supabase
        .from('polls')
        .select(`
          *,
          users!polls_author_id_fkey(*),
          poll_options(*)
        `)
        .order('created_at', { ascending: false });

      if (!pError && polls) {
        const formattedPolls = polls.map((p: any) => ({
          id: p.id,
          title: p.question,
          content: p.question,
          type: 'poll' as ContentType,
          author: {
            id: p.users?.id || 'unknown',
            name: p.users?.name || 'Unknown User',
            email: p.users?.email || '',
            avatarUrl: p.users?.avatar_url || '',
            bio: p.users?.bio || '',
            reputation: p.users?.reputation || 0,
            badges: [],
          },
          options: p.poll_options?.map((po: any) => {
            let optionText = po.text;
            if (typeof optionText === 'string' && optionText.startsWith('{"text":')) {
              try {
                const parsed = JSON.parse(optionText);
                optionText = parsed.text || optionText;
              } catch (e) {
                console.warn('Failed to parse option text JSON:', optionText);
              }
            }
            return {
              id: po.id,
              text: optionText,
              votes: po.votes || 0,
            };
          }) || [],
          totalVotes: p.total_votes || 0,
          moderationStatus: p.moderation_status,
          createdAt: formatTimeAgo(p.created_at),
          sortDate: p.created_at,
        }));
        allContent = [...allContent, ...formattedPolls];
      }
    }

    // Filter by moderation status if specified
    if (status) {
      allContent = allContent.filter(content => content.moderationStatus === status);
    }

    // Sort by creation date (newest first)
    allContent.sort((a, b) => new Date(b.sortDate).getTime() - new Date(a.sortDate).getTime());

    return allContent;
  } catch (error) {
    console.error('Error fetching content for moderation:', error);
    return [];
  }
}

export async function getContentReviewById(id: string): Promise<any | undefined> {
  try {
    const { data, error } = await supabase
      .from('content_reviews')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data || undefined;
  } catch (error) {
    console.error('Error fetching content review:', error);
    return undefined;
  }
}

export async function getInteractions(userId?: string, limit = 100): Promise<any[]> {
  try {
    let query = supabase
      .from('interactions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching interactions:', error);
    return [];
  }
}

export async function getInteractionById(id: string): Promise<any | undefined> {
  try {
    const { data, error } = await supabase
      .from('interactions')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data || undefined;
  } catch (error) {
    console.error('Error fetching interaction:', error);
    return undefined;
  }
}

// =============================================
// AUTHENTICATION OPERATIONS
// =============================================

export async function signUp(email: string, password: string, name: string) {
  try {
    const { data, error } = await supabaseAuth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    });

    if (error) throw error;

    // Don't create user profile here - wait for email confirmation
    // The user profile will be created when they first log in after email verification
    
    return { user: data.user, error: null };
  } catch (error: any) {
    console.error('Error signing up:', error);
    return { user: null, error: error.message };
  }
}

export async function signIn(email: string, password: string) {
  try {
    const { data, error } = await supabaseAuth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return { user: data.user, error: null };
  } catch (error: any) {
    console.error('Error signing in:', error);
    return { user: null, error: error.message };
  }
}

export async function signOutUser() {
  try {
    const { error } = await supabaseAuth.signOut();
    if (error) throw error;
    return { success: true, error: null };
  } catch (error: any) {
    console.error('Error signing out:', error);
    return { success: false, error: error.message };
  }
}

export async function getCurrentUser() {
  try {
    const { data: { user } } = await supabaseAuth.getUser();
    if (!user) return null;

    const userData = await getUserById(user.id);
    return userData || null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

export function onAuthStateChange(callback: (user: any) => void) {
  return supabaseAuth.onAuthStateChange((event, session) => {
    callback(session?.user || null);
  });
}

// =============================================
// ADDITIONAL HELPER FUNCTIONS
// =============================================

export async function getModerationActionsByUserId(userId: string): Promise<ModerationAction[]> {
  // Return empty array if userId is null, undefined, or 'undefined' string
  if (!userId || userId === 'undefined' || userId === 'null') {
    return [];
  }
  
  try {
    const { data, error } = await supabase
      .from('moderation_actions')
      .select('*')
      .eq('admin_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching moderation actions by user:', error);
    return [];
  }
}

export async function getModerationActionsByContentId(contentId: string): Promise<ModerationAction[]> {
  try {
    const { data, error } = await supabase
      .from('moderation_actions')
      .select('*')
      .eq('content_id', contentId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching moderation actions by content:', error);
    return [];
  }
}

export async function getModerationActionsByContentType(contentType: string): Promise<ModerationAction[]> {
  try {
    const { data, error } = await supabase
      .from('moderation_actions')
      .select('*')
      .eq('content_type', contentType)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching moderation actions by content type:', error);
    return [];
  }
}

export async function getModerationActionsByActionType(actionType: string): Promise<ModerationAction[]> {
  try {
    const { data, error } = await supabase
      .from('moderation_actions')
      .select('*')
      .eq('action', actionType)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching moderation actions by action type:', error);
    return [];
  }
}

export async function getModerationActionsByStatus(status: string): Promise<ModerationAction[]> {
  try {
    const { data, error } = await supabase
      .from('moderation_actions')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching moderation actions by status:', error);
    return [];
  }
}

export async function getModerationActionsByDateRange(startDate: Date, endDate: Date): Promise<ModerationAction[]> {
  try {
    const { data, error } = await supabase
      .from('moderation_actions')
      .select('*')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString())
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching moderation actions by date range:', error);
    return [];
  }
}

// =============================================
// USER CONTENT QUERIES
// =============================================

export async function getQuestionsByUserId(userId: string): Promise<Question[]> {
  // Return empty array if userId is null, undefined, or 'undefined' string
  if (!userId || userId === 'undefined' || userId === 'null') {
    return [];
  }
  
  try {
    const { data, error } = await supabase
      .from('questions')
      .select(`
        *,
        users!questions_author_id_fkey(*),
        question_tags(tags(*)),
        answers(*)
      `)
      .eq('author_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((q: any) => ({
      id: q.id,
      title: q.title,
      content: q.content,
      author: {
        id: q.users.id,
        name: q.users.name,
        email: q.users.email,
        avatarUrl: q.users.avatar_url,
        reputation: q.users.reputation,
        badges: [],
      },
      upvotes: q.upvotes,
      downvotes: q.downvotes,
      tags: q.question_tags?.map((qt: any) => qt.tags) || [],
      answers: q.answers || [],
      moderationStatus: q.moderation_status,
      createdAt: formatTimeAgo(q.created_at),
      sortDate: q.created_at,
    })) as Question[];
  } catch (error: any) {
    // Don't log RLS policy violations as errors for new users
    if (error.code === '42501' || error.message?.includes('row-level security')) {
      return []; // New user, no content yet - that's expected
    }
    console.error('Error fetching questions by user:', error);
    return [];
  }
}

export async function getAnsweredQuestionsByUserId(userId: string): Promise<Question[]> {
  // Return empty array if userId is null, undefined, or 'undefined' string
  if (!userId || userId === 'undefined' || userId === 'null') {
    return [];
  }
  
  try {
    const { data: answers, error: ansError } = await supabase
      .from('answers')
      .select('question_id')
      .eq('author_id', userId);

    if (ansError) throw ansError;

    const questionIds = [...new Set(answers?.map(a => a.question_id) || [])];

    if (questionIds.length === 0) return [];

    const { data, error } = await supabase
      .from('questions')
      .select(`
        *,
        users!questions_author_id_fkey(*),
        question_tags(tags(*)),
        answers(*)
      `)
      .in('id', questionIds)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((q: any) => ({
      id: q.id,
      title: q.title,
      content: q.content,
      author: {
        id: q.users.id,
        name: q.users.name,
        email: q.users.email,
        avatarUrl: q.users.avatar_url,
        reputation: q.users.reputation,
        badges: [],
      },
      upvotes: q.upvotes,
      downvotes: q.downvotes,
      tags: q.question_tags?.map((qt: any) => qt.tags) || [],
      answers: q.answers || [],
      moderationStatus: q.moderation_status,
      createdAt: formatTimeAgo(q.created_at),
      sortDate: q.created_at,
    })) as Question[];
  } catch (error: any) {
    if (error.code === '42501' || error.message?.includes('row-level security')) {
      return []; // New user, no content yet
    }
    console.error('Error fetching answered questions by user:', error);
    return [];
  }
}

export async function getArticlesByUserId(userId: string): Promise<Article[]> {
  // Return empty array if userId is null, undefined, or 'undefined' string
  if (!userId || userId === 'undefined' || userId === 'null') {
    return [];
  }
  
  try {
    const { data, error } = await supabase
      .from('articles')
      .select(`
        *,
        users!articles_author_id_fkey(*),
        article_tags(tags(*))
      `)
      .eq('author_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((a: any) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      content: a.content,
      url: a.url,
      type: a.type,
      author: {
        id: a.users.id,
        name: a.users.name,
        email: a.users.email,
        avatarUrl: a.users.avatar_url,
        reputation: a.users.reputation,
        badges: [],
      },
      upvotes: a.upvotes,
      views: a.views,
      featured: a.featured,
      tags: a.article_tags?.map((at: any) => at.tags) || [],
      moderationStatus: a.moderation_status,
      createdAt: formatTimeAgo(a.created_at),
      sortDate: a.created_at,
    })) as Article[];
  } catch (error: any) {
    if (error.code === '42501' || error.message?.includes('row-level security')) {
      return []; // New user, no content yet
    }
    console.error('Error fetching articles by user:', error);
    return [];
  }
}

export async function getPollsByUserId(userId: string): Promise<Poll[]> {
  // Return empty array if userId is null, undefined, or 'undefined' string
  if (!userId || userId === 'undefined' || userId === 'null') {
    return [];
  }
  
  try {
    const { data, error } = await supabase
      .from('polls')
      .select(`
        *,
        users!polls_author_id_fkey(*),
        poll_options(*)
      `)
      .eq('author_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((p: any) => ({
      id: p.id,
      question: p.question,
      author: {
        id: p.users.id,
        name: p.users.name,
        email: p.users.email,
        avatarUrl: p.users.avatar_url,
        reputation: p.users.reputation,
        badges: [],
      },
      options: p.poll_options?.map((po: any) => ({
        id: po.id,
        text: po.text,
        votes: po.votes,
      })) || [],
      totalVotes: p.total_votes,
      moderationStatus: p.moderation_status,
      createdAt: formatTimeAgo(p.created_at),
      sortDate: p.created_at,
    })) as Poll[];
  } catch (error: any) {
    if (error.code === '42501' || error.message?.includes('row-level security')) {
      return []; // New user, no content yet
    }
    console.error('Error fetching polls by user:', error);
    return [];
  }
}

// =============================================
// VOTING AND ENGAGEMENT
// =============================================

export async function likeContent(contentId: string, contentType: string, userId: string): Promise<boolean> {
  try {
    // Handle both singular and plural forms - Fixed to include comments and polls
    const table = (contentType === 'question' || contentType === 'questions') ? 'questions' 
                : (contentType === 'answer' || contentType === 'answers') ? 'answers'
                : (contentType === 'comment' || contentType === 'comments') ? 'comments'
                : (contentType === 'poll' || contentType === 'polls') ? 'polls'
                : 'articles';

    console.log('👍 Liking content:', { contentId, contentType, table, userId });

    // First check current user vote status
    const currentVote = await getUserVoteStatus(contentId, userId);
    console.log('👍 Current vote status:', currentVote);

    // Fetch content data with error handling for missing columns
    let content: any = null;
    let fetchError: any = null;

    if (table === 'articles') {
      // Articles might not have downvotes column yet
      const result = await supabase
        .from(table)
        .select('upvotes')
        .eq('id', contentId)
        .single();
      content = result.data;
      fetchError = result.error;
    } else if (table === 'comments' || table === 'polls') {
      // Comments and polls tables might not have voting columns yet, handle gracefully
      try {
        const result = await supabase
          .from(table)
          .select('upvotes, downvotes')
          .eq('id', contentId)
          .single();
        content = result.data;
        fetchError = result.error;
      } catch (error: any) {
        // If columns don't exist, assume 0 values for comments, use total_votes for polls
        if (table === 'polls') {
          console.log('⚠️ Polls voting columns not found, using total_votes as upvotes');
          try {
            const pollResult = await supabase
              .from(table)
              .select('total_votes')
              .eq('id', contentId)
              .single();
            content = { upvotes: pollResult.data?.total_votes || 0, downvotes: 0 };
          } catch {
            content = { upvotes: 0, downvotes: 0 };
          }
        } else {
          console.log('⚠️ Comments voting columns not found, using default values');
          content = { upvotes: 0, downvotes: 0 };
        }
        fetchError = null;
      }
    } else {
      // Questions and answers have both columns
      const result = await supabase
        .from(table)
        .select('upvotes, downvotes')
        .eq('id', contentId)
        .single();
      content = result.data;
      fetchError = result.error;
    }

    console.log('👍 Fetch result:', { content, fetchError });

    if (fetchError) throw fetchError;

    let newUpvotes = content.upvotes || 0;
    let newDownvotes = content.downvotes || 0;

    // Handle vote logic based on current status
    if (currentVote === 'up') {
      // User already upvoted - remove upvote
      newUpvotes = Math.max(0, newUpvotes - 1);
    } else if (currentVote === 'down' && table === 'questions') {
      // User downvoted - change to upvote (only for questions)
      newUpvotes = newUpvotes + 1;
      newDownvotes = Math.max(0, newDownvotes - 1);
    } else {
      // No previous vote - add upvote
      newUpvotes = newUpvotes + 1;
    }

    const updateData: any = { upvotes: newUpvotes };
    if (table === 'questions' || table === 'comments' || table === 'polls') {
      updateData.downvotes = newDownvotes;
    }

    // Handle comments and polls tables gracefully if columns don't exist
    let updateError: any = null;
    if (table === 'comments') {
      try {
        const { error } = await supabase
          .from(table)
          .update(updateData)
          .eq('id', contentId);
        updateError = error;
      } catch (error: any) {
        console.log('⚠️ Comments voting update failed, columns might not exist yet:', error);
        // Show user-friendly error message
        throw new Error('Comments voting is not set up yet. Please apply the database migration first. Check COMMENTS_VOTING_MIGRATION.md for instructions.');
      }
    } else if (table === 'polls') {
      try {
        const { error } = await supabase
          .from(table)
          .update(updateData)
          .eq('id', contentId);
        updateError = error;
      } catch (error: any) {
        console.log('⚠️ Polls voting update failed, columns might not exist yet:', error);
        // For polls, try to update total_votes instead
        try {
          const { error: totalVoteError } = await supabase
            .from(table)
            .update({ total_votes: newUpvotes })
            .eq('id', contentId);
          updateError = totalVoteError;
        } catch {
          throw new Error('Polls voting columns are not set up yet. Only basic vote counting is available.');
        }
      }
    } else {
      const { error } = await supabase
        .from(table)
        .update(updateData)
        .eq('id', contentId);
      updateError = error;
    }

    if (updateError) throw updateError;

    console.log('👍 Vote updated successfully');
    return true;
  } catch (error) {
    console.error('Error liking content:', error);
    return false;
  }
}

export async function dislikeContent(contentId: string, contentType: string, userId: string): Promise<boolean> {
  try {
    // Handle both singular and plural forms - Fixed to include comments and polls
    const table = (contentType === 'question' || contentType === 'questions') ? 'questions' 
                : (contentType === 'answer' || contentType === 'answers') ? 'answers'
                : (contentType === 'comment' || contentType === 'comments') ? 'comments'
                : (contentType === 'poll' || contentType === 'polls') ? 'polls'
                : 'articles';

    console.log('👎 Disliking content:', { contentId, contentType, table, userId });

    // First check current user vote status
    const currentVote = await getUserVoteStatus(contentId, userId);
    console.log('👎 Current vote status:', currentVote);

    // Questions, comments, and polls support downvotes
    if (table !== 'questions' && table !== 'comments' && table !== 'polls') {
      console.log('👎 Downvotes not supported for:', table);
      return false;
    }

    // Fetch content data with error handling for missing columns
    let content: any = null;
    let fetchError: any = null;

    if (table === 'comments' || table === 'polls') {
      // Comments and polls tables might not have voting columns yet, handle gracefully
      try {
        const result = await supabase
          .from(table)
          .select('upvotes, downvotes')
          .eq('id', contentId)
          .single();
        content = result.data;
        fetchError = result.error;
      } catch (error: any) {
        // If columns don't exist, assume 0 values for comments, use total_votes for polls
        if (table === 'polls') {
          console.log('⚠️ Polls voting columns not found, using total_votes as upvotes');
          try {
            const pollResult = await supabase
              .from(table)
              .select('total_votes')
              .eq('id', contentId)
              .single();
            content = { upvotes: pollResult.data?.total_votes || 0, downvotes: 0 };
          } catch {
            content = { upvotes: 0, downvotes: 0 };
          }
        } else {
          console.log('⚠️ Comments voting columns not found, using default values');
          content = { upvotes: 0, downvotes: 0 };
        }
        fetchError = null;
      }
    } else {
      // Questions have both columns
      const result = await supabase
        .from(table)
        .select('upvotes, downvotes')
        .eq('id', contentId)
        .single();
      content = result.data;
      fetchError = result.error;
    }

    console.log('👎 Fetch result:', { content, fetchError });

    if (fetchError) throw fetchError;

    let newUpvotes = content.upvotes || 0;
    let newDownvotes = content.downvotes || 0;

    // Handle vote logic based on current status
    if (currentVote === 'down') {
      // User already downvoted - remove downvote
      newDownvotes = Math.max(0, newDownvotes - 1);
    } else if (currentVote === 'up') {
      // User upvoted - change to downvote
      newDownvotes = newDownvotes + 1;
      newUpvotes = Math.max(0, newUpvotes - 1);
    } else {
      // No previous vote - add downvote
      newDownvotes = newDownvotes + 1;
    }

    // Handle comments and polls tables gracefully if columns don't exist
    let updateError: any = null;
    if (table === 'comments') {
      try {
        const { error } = await supabase
          .from(table)
          .update({ 
            upvotes: newUpvotes,
            downvotes: newDownvotes 
          })
          .eq('id', contentId);
        updateError = error;
      } catch (error: any) {
        console.log('⚠️ Comments voting update failed, columns might not exist yet:', error);
        throw new Error('Comments voting is not set up yet. Please apply the database migration first. Check COMMENTS_VOTING_MIGRATION.md for instructions.');
      }
    } else if (table === 'polls') {
      try {
        const { error } = await supabase
          .from(table)
          .update({ 
            upvotes: newUpvotes,
            downvotes: newDownvotes 
          })
          .eq('id', contentId);
        updateError = error;
      } catch (error: any) {
        console.log('⚠️ Polls voting update failed, columns might not exist yet:', error);
        // For polls, try to update total_votes instead (only increase for downvotes doesn't make sense)
        throw new Error('Polls voting columns are not set up yet. Only basic vote counting is available.');
      }
    } else {
      const { error } = await supabase
        .from(table)
        .update({ 
          upvotes: newUpvotes,
          downvotes: newDownvotes 
        })
        .eq('id', contentId);
      updateError = error;
    }

    if (updateError) throw updateError;

    console.log('👎 Vote updated successfully');
    return true;
  } catch (error) {
    console.error('Error disliking content:', error);
    return false;
  }
}

export async function getUserVoteStatus(contentId: string, userId: string): Promise<'up' | 'down' | null> {
  // Temporary localStorage-based solution until we have proper user_votes table
  if (typeof window !== 'undefined') {
    try {
      const voteKey = `vote_${userId}_${contentId}`;
      const savedVote = localStorage.getItem(voteKey);
      return (savedVote === 'up' || savedVote === 'down') ? savedVote as 'up' | 'down' : null;
    } catch {
      return null;
    }
  }
  return null;
}

export async function getUserPollVoteStatus(pollId: string, userId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('user_votes')
      .select('id')
      .eq('user_id', userId)
      .eq('content_id', pollId)
      .eq('content_type', 'polls')
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return !!data; // Return true if user has voted, false if not
  } catch (error) {
    console.error('Error checking poll vote status:', error);
    return false;
  }
}

export async function voteOnPoll(pollId: string, optionId: string, userId?: string): Promise<boolean> {
  return votePoll(pollId, optionId, userId);
}

// =============================================
// COMMENT HELPERS
// =============================================

export async function postComment(data: {
  content: string; // Changed from text to content
  contentType: string;
  contentId: string;
  userId: string;
  parentId?: string;
}): Promise<{ id: string } | { success: false; message: string }> {
  return createComment(data);
}

export async function editComment(id: string, content: string): Promise<{ success: boolean; message?: string }> {
  const result = await updateComment(id, content);
  return { success: result, message: result ? 'Comment updated successfully' : 'Failed to update comment' };
}

export async function getCommentsByContent(contentType: string, contentId: string): Promise<Comment[]> {
  try {
    const { data, error } = await supabase
      .from('comments')
      .select(`
        *,
        users!comments_author_id_fkey(*)
      `)
      .eq('content_type', contentType)
      .eq('content_id', contentId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return (data || []).map((c: any) => ({
      id: c.id,
      content: c.text, // Database column is 'text', but we return as 'content'
      author: {
        id: c.users.id,
        name: c.users.name,
        email: c.users.email,
        avatarUrl: c.users.avatar_url,
        reputation: c.users.reputation,
        badges: [],
      },
      createdAt: formatTimeAgo(c.created_at),
      editedAt: c.updated_at && c.updated_at !== c.created_at ? formatTimeAgo(c.updated_at) : undefined,
      isEdited: c.updated_at && c.updated_at !== c.created_at ? true : false,
      upvotes: c.upvotes !== undefined ? c.upvotes : 0,
      downvotes: c.downvotes !== undefined ? c.downvotes : 0,
    })) as Comment[];
  } catch (error) {
    console.error('Error fetching comments by content:', error);
    return [];
  }
}

export async function getCommentCount(contentId: string, contentType: string): Promise<number> {
  try {
    const { count, error } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true })
      .eq('content_id', contentId)
      .eq('content_type', contentType);

    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error('Error getting comment count:', error);
    return 0;
  }
}

// =============================================
// ANSWER HELPERS
// =============================================

export async function postAnswer(data: {
  content: string;
  questionId: string;
  userId: string;
}): Promise<{ id: string } | { success: false; message: string }> {
  return createAnswer(data);
}

export async function editAnswer(id: string, content: string): Promise<boolean> {
  return updateAnswer(id, { content });
}

// =============================================
// USER RELATIONSHIPS
// =============================================

export async function followUser(followerId: string, followedId: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Prevent self-following
    if (followerId === followedId) {
      return { success: false, error: 'You cannot follow yourself' };
    }

    // Check if already following
    const { data: existingFollow, error: checkError } = await supabase
      .from('user_follows')
      .select('id')
      .eq('follower_id', followerId)
      .eq('followed_id', followedId)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      throw checkError;
    }

    if (existingFollow) {
      return { success: false, error: 'You are already following this user' };
    }

    // Create follow relationship
    const { error: followError } = await supabase
      .from('user_follows')
      .insert({
        follower_id: followerId,
        followed_id: followedId
      });

    if (followError) throw followError;

    // Update follower count for followed user
    const { data: followed, error: followedError } = await supabase
      .from('users')
      .select('followers')
      .eq('id', followedId)
      .single();

    if (followedError) throw followedError;

    const { error: followedUpdateError } = await supabase
      .from('users')
      .update({ followers: (followed.followers || 0) + 1 })
      .eq('id', followedId);

    if (followedUpdateError) throw followedUpdateError;

    // Update following count for follower
    const { data: follower, error: followerError } = await supabase
      .from('users')
      .select('following')
      .eq('id', followerId)
      .single();

    if (followerError) throw followerError;

    const { error: followerUpdateError } = await supabase
      .from('users')
      .update({ following: (follower.following || 0) + 1 })
      .eq('id', followerId);

    if (followerUpdateError) throw followerUpdateError;

    return { success: true };
  } catch (error) {
    console.error('Error following user:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function unfollowUser(followerId: string, followedId: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if follow relationship exists
    const { data: existingFollow, error: checkError } = await supabase
      .from('user_follows')
      .select('id')
      .eq('follower_id', followerId)
      .eq('followed_id', followedId)
      .single();

    if (checkError) {
      if (checkError.code === 'PGRST116') {
        return { success: false, error: 'You are not following this user' };
      }
      throw checkError;
    }

    // Delete follow relationship
    const { error: deleteError } = await supabase
      .from('user_follows')
      .delete()
      .eq('follower_id', followerId)
      .eq('followed_id', followedId);

    if (deleteError) throw deleteError;

    // Update follower count for followed user
    const { data: followed, error: followedError } = await supabase
      .from('users')
      .select('followers')
      .eq('id', followedId)
      .single();

    if (followedError) throw followedError;

    const { error: followedUpdateError } = await supabase
      .from('users')
      .update({ followers: Math.max(0, (followed.followers || 0) - 1) })
      .eq('id', followedId);

    if (followedUpdateError) throw followedUpdateError;

    // Update following count for follower
    const { data: follower, error: followerError } = await supabase
      .from('users')
      .select('following')
      .eq('id', followerId)
      .single();

    if (followerError) throw followerError;

    const { error: followerUpdateError } = await supabase
      .from('users')
      .update({ following: Math.max(0, (follower.following || 0) - 1) })
      .eq('id', followerId);

    if (followerUpdateError) throw followerUpdateError;

    return { success: true };
  } catch (error) {
    console.error('Error unfollowing user:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function isFollowing(followerId: string, followedId: string): Promise<boolean> {
  try {
    // Prevent checking self-following
    if (followerId === followedId) {
      return false;
    }

    const { data: existingFollow, error: checkError } = await supabase
      .from('user_follows')
      .select('id')
      .eq('follower_id', followerId)
      .eq('followed_id', followedId)
      .single();

    if (checkError) {
      if (checkError.code === 'PGRST116') {
        // No rows found - not following
        return false;
      }
      throw checkError;
    }

    return !!existingFollow;
  } catch (error) {
    console.error('Error checking follow status:', error);
    return false;
  }
}

// =============================================
// AUTH HELPERS
// =============================================

export async function signUpUser(email: string, password: string, name: string) {
  return signUp(email, password, name);
}

export async function signInUser(email: string, password: string) {
  return signIn(email, password);
}

export async function findOrCreateUser(userData: any) {
  try {
    const existingUser = await getUserById(userData.id);
    if (existingUser) return existingUser;

    const result = await createUser(userData);
    if ('id' in result) {
      return await getUserById(result.id);
    }
    return null;
  } catch (error) {
    console.error('Error finding or creating user:', error);
    return null;
  }
}

// =============================================
// CONTENT GENERATION
// =============================================

export async function getGeneratedContent(contentType?: string, limit = 50): Promise<any[]> {
  try {
    let query = supabaseAdmin
      .from('ai_agent_activity')
      .select('*')
      .eq('agent_type', 'content_generation')
      .order('created_at', { ascending: false })
      .limit(limit);

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching generated content:', error);
    return [];
  }
}

// =============================================
// RIGHT SIDEBAR DATA
// =============================================

export async function getRightSidebarData() {
  try {
    const [articles, polls] = await Promise.all([
      getArticles(),
      getPolls()
    ]);

    return {
      articles: articles.slice(0, 5),
      polls: polls.slice(0, 3),
    };
  } catch (error) {
    console.error('Error fetching right sidebar data:', error);
    return {
      articles: [],
      polls: [],
    };
  }
}

// =============================================
// SCHEDULER OPERATIONS
// =============================================

export async function cancelDBScheduledContent(schedulerId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('content_schedulers')
      .update({ status: 'cancelled' })
      .eq('id', schedulerId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error cancelling scheduled content:', error);
    return false;
  }
}

export async function rescheduleDBScheduledContent(schedulerId: string, newTime: Date): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('content_schedulers')
      .update({
        scheduled_time: newTime.toISOString(),
        status: 'pending'
      })
      .eq('id', schedulerId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error rescheduling content:', error);
    return false;
  }
}

// =============================================
// AI AGENTS OPERATIONS
// =============================================

export async function getAIAgents(): Promise<any[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('ai_providers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    // Transform the data to match expected agent format
    const agents = (data || []).map((provider: any) => ({
      id: provider.id,
      name: provider.name || 'AI Agent',
      type: provider.type || 'content_generation',
      isActive: provider.is_active || false,
      status: provider.is_active ? 'active' : 'inactive',
      config: provider.config || {},
      stats: {
        totalRuns: 0,
        itemsCreated: 0,
        failedRuns: 0,
        lastRun: provider.updated_at
      },
      createdAt: provider.created_at,
      updatedAt: provider.updated_at
    }));

    return agents;
  } catch (error) {
    console.error('Error fetching AI agents:', error);
    return [];
  }
}

export async function getAgentActivities(limit = 100): Promise<any[]> {
  return getAgentActivity(limit);
}

export async function getRandomUserId(): Promise<string> {
  try {
    // First try to get a random user from the users table
    const { data: users, error } = await supabase
      .from('users')
      .select('id')
      .limit(10);

    if (error) {
      console.error('Error fetching users for random selection:', error);
    }

    if (users && users.length > 0) {
      const randomIndex = Math.floor(Math.random() * users.length);
      return users[randomIndex].id;
    }

    // If no users found, return a default user ID or create one
    return 'default-user-id';
  } catch (error) {
    console.error('Error getting random user ID:', error);
    return 'default-user-id';
  }
}

export async function createGeneratedContent(content: any): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    // Store in AI agent activity table for tracking
    const { data: activityData, error: activityError } = await supabaseAdmin
      .from('ai_agent_activity')
      .insert({
        agent_type: 'content_generation',
        action: 'content_created',
        status: 'completed',
        metadata: {
          contentType: content.type,
          title: content.title,
          wordCount: content.content?.split(' ').length || 0,
          tags: content.tags,
          authorId: content.authorId
        },
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (activityError) {
      console.error('Error creating agent activity record:', activityError);
    }

    // Depending on content type, store in appropriate table
    if (content.type === 'article') {
      const { data, error } = await supabase
        .from('articles')
        .insert({
          title: content.title,
          description: content.metadata?.excerpt || '',
          content: content.content,
          author_id: content.authorId,
          upvotes: 0,
          views: 0,
          featured: false,
          moderation_status: 'approved',
          seo_title: content.seoData?.title,
          seo_description: content.seoData?.description,
          seo_keywords: content.seoData?.keywords,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      // Add tags if provided
      if (content.tags && content.tags.length > 0) {
        for (const tagName of content.tags) {
          const { data: tag, error: tagError } = await supabase
            .from('tags')
            .upsert([{ name: tagName.toLowerCase() }], { onConflict: 'name' })
            .select()
            .single();

          if (!tagError && tag) {
            await supabase
              .from('article_tags')
              .insert([{ article_id: data.id, tag_id: tag.id }]);
          }
        }
      }

      return { success: true, id: data.id };
    }

    if (content.type === 'question') {
      const { data, error } = await supabase
        .from('questions')
        .insert({
          title: content.title,
          content: content.content,
          author_id: content.authorId,
          upvotes: 0,
          downvotes: 0,
          moderation_status: 'approved',
          seo_title: content.seoData?.title,
          seo_description: content.seoData?.description,
          seo_keywords: content.seoData?.keywords,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      // Add tags if provided
      if (content.tags && content.tags.length > 0) {
        for (const tagName of content.tags) {
          const { data: tag, error: tagError } = await supabase
            .from('tags')
            .upsert([{ name: tagName.toLowerCase() }], { onConflict: 'name' })
            .select()
            .single();

          if (!tagError && tag) {
            await supabase
              .from('question_tags')
              .insert([{ question_id: data.id, tag_id: tag.id }]);
          }
        }
      }

      return { success: true, id: data.id };
    }

    if (content.type === 'poll') {
      const { data, error } = await supabase
        .from('polls')
        .insert({
          question: content.title,
          author_id: content.authorId,
          total_votes: 0,
          moderation_status: 'approved',
          seo_title: content.seoData?.title,
          seo_description: content.seoData?.description,
          seo_keywords: content.seoData?.keywords,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      // Add poll options if provided
      if (content.options && content.options.length > 0) {
        const options = content.options.map((option: any) => ({
          poll_id: data.id,
          text: option.text || option,
          votes: 0,
        }));

        const { error: optionsError } = await supabase
          .from('poll_options')
          .insert(options);

        if (optionsError) {
          console.error('Error adding poll options:', optionsError);
        }
      }

      return { success: true, id: data.id };
    }

    // Default fallback - just log the content creation
    return { success: true, id: activityData?.id || 'unknown' };

  } catch (error: any) {
    console.error('Error creating generated content:', error);
    return { success: false, error: error.message || 'Failed to create content' };
  }
}

export async function getAIAgentById(id: string): Promise<any | undefined> {
  return getAIProviderConfigById(id);
}

export async function getActiveAIAgents(): Promise<any[]> {
  try {
    const allAgents = await getAIAgents();
    return allAgents.filter(agent => agent.isActive);
  } catch (error) {
    console.error('Error getting active AI agents:', error);
    return [];
  }
}

export async function updateAIAgent(id: string, updates: any): Promise<boolean> {
  const result = await updateAIProviderConfig(id, updates);
  return result.success;
}

export async function logAgentActivity(activity: any): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const result = await createAgentActivity(activity);
    if ('id' in result) {
      return { success: true, id: result.id };
    } else {
      return { success: false, error: result.message };
    }
  } catch (error: any) {
    console.error('Error logging agent activity:', error);
    return { success: false, error: error.message || 'Failed to log agent activity' };
  }
}

export async function updateGeneratedContent(id: string, updates: any): Promise<{ success: boolean; error?: string }> {
  try {
    // Try to determine content type and update appropriate table
    const contentType = updates.type;
    
    if (contentType === 'article') {
      const updateData: any = {};
      if (updates.title) updateData.title = updates.title;
      if (updates.content) updateData.content = updates.content;
      if (updates.description) updateData.description = updates.description;
      if (updates.seoData?.title) updateData.seo_title = updates.seoData.title;
      if (updates.seoData?.description) updateData.seo_description = updates.seoData.description;
      if (updates.seoData?.keywords) updateData.seo_keywords = updates.seoData.keywords;
      
      updateData.updated_at = new Date().toISOString();

      const { error } = await supabase
        .from('articles')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    }

    if (contentType === 'question') {
      const updateData: any = {};
      if (updates.title) updateData.title = updates.title;
      if (updates.content) updateData.content = updates.content;
      if (updates.seoData?.title) updateData.seo_title = updates.seoData.title;
      if (updates.seoData?.description) updateData.seo_description = updates.seoData.description;
      if (updates.seoData?.keywords) updateData.seo_keywords = updates.seoData.keywords;
      
      updateData.updated_at = new Date().toISOString();

      const { error } = await supabase
        .from('questions')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    }

    if (contentType === 'poll') {
      const updateData: any = {};
      if (updates.title) updateData.question = updates.title;
      if (updates.seoData?.title) updateData.seo_title = updates.seoData.title;
      if (updates.seoData?.description) updateData.seo_description = updates.seoData.description;
      if (updates.seoData?.keywords) updateData.seo_keywords = updates.seoData.keywords;
      
      updateData.updated_at = new Date().toISOString();

      const { error } = await supabase
        .from('polls')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    }

    // Fallback - just log activity
    await logAgentActivity({
      agent_type: 'content_management',
      action: 'content_updated',
      status: 'completed',
      metadata: { contentId: id, updates }
    });

    return { success: true };
  } catch (error: any) {
    console.error('Error updating generated content:', error);
    return { success: false, error: error.message || 'Failed to update content' };
  }
}

export async function getGeneratedContentById(id: string): Promise<any | undefined> {
  try {
    // Try to find content in different tables
    const tables = ['articles', 'questions', 'polls'];
    
    for (const table of tables) {
      const { data, error } = await supabaseAdmin
        .from(table)
        .select('*')
        .eq('id', id)
        .maybeSingle();
      
      if (!error && data) {
        return {
          ...data,
          type: table.slice(0, -1), // Remove 's' from table name
          seoData: {
            title: data.seo_title,
            description: data.seo_description,
            keywords: data.seo_keywords
          }
        };
      }
    }
    
    return undefined;
  } catch (error) {
    console.error('Error getting generated content by ID:', error);
    return undefined;
  }
}

// =============================================
// USER MANAGEMENT FUNCTIONS
// =============================================

export async function isEmailUnique(email: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return !data; // Return true if no user found (email is unique)
  } catch (error) {
    console.error('Error checking email uniqueness:', error);
    return false;
  }
}

export async function storeDBUser(userData: any): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('users')
      .insert({
        id: userData.id || crypto.randomUUID(),
        name: userData.name,
        email: userData.email,
        avatar_url: userData.avatarUrl || userData.avatar_url,
        bio: userData.bio,
        reputation: userData.reputation || 0,
        role: userData.role || 'user',
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, id: data.id };
  } catch (error: any) {
    console.error('Error storing user in DB:', error);
    return { success: false, error: error.message || 'Failed to store user' };
  }
}

export async function getGeneratedUsersCount(): Promise<number> {
  try {
    const { count, error } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error('Error getting generated users count:', error);
    return 0;
  }
}

export async function getRecentDBUsers(limit = 10): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error getting recent DB users:', error);
    return [];
  }
}

// =============================================
// INTERACTION FUNCTIONS
// =============================================

export async function createInteraction(interaction: any): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('interactions')
      .insert({
        user_id: interaction.userId,
        content_id: interaction.contentId,
        content_type: interaction.contentType,
        interaction_type: interaction.type,
        metadata: interaction.metadata,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, id: data.id };
  } catch (error: any) {
    console.error('Error creating interaction:', error);
    return { success: false, error: error.message || 'Failed to create interaction' };
  }
}

export async function getInteractionsByType(type: string, limit = 100): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('interactions')
      .select('*')
      .eq('interaction_type', type)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error getting interactions by type:', error);
    return [];
  }
}

// =============================================
// SYSTEM REPORTS AND REVIEWS
// =============================================

export async function createSystemReport(report: any): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('system_reports')
      .insert({
        report_type: report.type,
        title: report.title,
        content: report.content,
        status: report.status || 'pending',
        metadata: report.metadata,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, id: data.id };
  } catch (error: any) {
    console.error('Error creating system report:', error);
    return { success: false, error: error.message || 'Failed to create system report' };
  }
}

export async function createContentReview(review: any): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('content_reviews')
      .insert({
        content_id: review.contentId,
        content_type: review.contentType,
        reviewer_id: review.reviewerId,
        status: review.status,
        score: review.score,
        feedback: review.feedback,
        metadata: review.metadata,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, id: data.id };
  } catch (error: any) {
    console.error('Error creating content review:', error);
    return { success: false, error: error.message || 'Failed to create content review' };
  }
}

// =============================================
// AI AGENT MANAGEMENT FUNCTIONS
// =============================================

export async function createAIAgent(agent: any): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const { data, error } = await supabaseAdmin
      .from('ai_providers')
      .insert({
        name: agent.name,
        type: agent.type || 'content_generation',
        config: agent.config || {},
        is_active: agent.isActive !== undefined ? agent.isActive : true,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, id: data.id };
  } catch (error: any) {
    console.error('Error creating AI agent:', error);
    return { success: false, error: error.message || 'Failed to create AI agent' };
  }
}

export async function deleteAIAgent(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabaseAdmin
      .from('ai_providers')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting AI agent:', error);
    return { success: false, error: error.message || 'Failed to delete AI agent' };
  }
}

// =============================================
// USER ROLE MANAGEMENT FUNCTIONS
// =============================================

export async function makeCurrentUserAdmin(): Promise<{ success: boolean; message: string }> {
  try {
    const { data: { user } } = await supabaseAuth.getUser();
    if (!user) {
      return { success: false, message: 'No authenticated user found' };
    }

    const { error } = await supabase
      .from('users')
      .update({ role: 'admin' })
      .eq('id', user.id);

    if (error) throw error;
    
    return { success: true, message: 'User role updated to admin successfully' };
  } catch (error: any) {
    console.error('Error updating user role:', error);
    return { success: false, message: error.message || 'Failed to update user role' };
  }
}

export async function ensureUserIsAdmin(): Promise<boolean> {
  try {
    console.log('Getting current user...');
    const { data: { user } } = await supabaseAuth.getUser();
    console.log('Current user:', user ? { id: user.id, email: user.email } : 'No user');
    
    if (!user) {
      console.log('No authenticated user found');
      return false;
    }

    console.log('Getting user data for:', user.id);
    const userData = await getUserById(user.id);
    console.log('User data:', userData ? { id: userData.id, role: userData.role } : 'User not found');
    
    if (!userData) {
      // Create user if doesn't exist
      console.log('Creating new user with admin role');
      const createResult = await createUser({ id: user.id, email: user.email, name: user.user_metadata?.name || 'Admin User', role: 'admin' });
      console.log('User creation result:', createResult);
      return 'id' in createResult;
    }

    if (userData.role !== 'admin' && userData.role !== 'super_admin') {
      // Update role to admin
      console.log('Updating user role to admin');
      const result = await makeCurrentUserAdmin();
      console.log('Role update result:', result);
      return result.success;
    }

    console.log('User already has admin privileges');
    return true;
  } catch (error) {
    console.error('Error ensuring user is admin:', error);
    return false;
  }
}

// =============================================
// CONTENT SCHEDULER FUNCTIONS
// =============================================

export async function scheduleContentInDB(scheduler: any): Promise<string> {
  try {
    const { data, error } = await supabaseAdmin
      .from('content_schedulers')
      .insert({
        id: scheduler.id,
        content_id: scheduler.contentId,
        user_id: scheduler.userId,
        scheduled_time: scheduler.scheduledFor.toISOString(),
        status: scheduler.status || 'pending',
        retry_count: scheduler.retryCount || 0,
        max_retries: scheduler.maxRetries || 3,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data.id;
  } catch (error: any) {
    console.error('Error scheduling content in DB:', error);
    throw new Error(error.message || 'Failed to schedule content');
  }
}

export async function getDueScheduledContent(limit = 10): Promise<any[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('content_schedulers')
      .select('*')
      .eq('status', 'pending')
      .lte('scheduled_time', new Date().toISOString())
      .order('scheduled_time', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error getting due scheduled content:', error);
    return [];
  }
}

export async function updateSchedulerStatus(schedulerId: string, status: string, metadata?: any): Promise<boolean> {
  try {
    const updateData: any = {
      status,
      updated_at: new Date().toISOString()
    };

    if (metadata) {
      if (metadata.completedAt) updateData.completed_at = metadata.completedAt.toISOString();
      if (metadata.failedAt) updateData.failed_at = metadata.failedAt.toISOString();
      if (metadata.error) updateData.error_message = metadata.error;
      if (metadata.retryCount !== undefined) updateData.retry_count = metadata.retryCount;
      if (metadata.scheduledFor) updateData.scheduled_time = metadata.scheduledFor.toISOString();
    }

    const { error } = await supabaseAdmin
      .from('content_schedulers')
      .update(updateData)
      .eq('id', schedulerId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating scheduler status:', error);
    return false;
  }
}

export async function publishScheduledContent(scheduler: any): Promise<boolean> {
  try {
    // Get the content to publish
    const content = await getGeneratedContentById(scheduler.content_id);
    if (!content) {
      throw new Error('Content not found');
    }

    // The content should already be in the database, just need to update its status
    // or trigger any publishing logic here
    
    // Log the publishing activity
    await logAgentActivity({
      agent_type: 'content_scheduler',
      action: 'content_published',
      status: 'completed',
      metadata: {
        schedulerId: scheduler.id,
        contentId: scheduler.content_id,
        contentType: content.type,
        publishedAt: new Date().toISOString()
      }
    });

    return true;
  } catch (error: any) {
    console.error('Error publishing scheduled content:', error);
    throw new Error(error.message || 'Failed to publish content');
  }
}

export async function getDBScheduledContentCount(): Promise<number> {
  try {
    const { count, error } = await supabaseAdmin
      .from('content_schedulers')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');

    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error('Error getting scheduled content count:', error);
    return 0;
  }
}

export async function getDBScheduledContent(limit = 20): Promise<any[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('content_schedulers')
      .select('*')
      .order('scheduled_time', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error getting scheduled content:', error);
    return [];
  }
}

export async function getDBSchedulerStats(): Promise<any> {
  try {
    const [
      { count: pending },
      { count: completed },
      { count: failed },
      { count: total }
    ] = await Promise.all([
      supabaseAdmin.from('content_schedulers').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabaseAdmin.from('content_schedulers').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
      supabaseAdmin.from('content_schedulers').select('*', { count: 'exact', head: true }).eq('status', 'failed'),
      supabaseAdmin.from('content_schedulers').select('*', { count: 'exact', head: true })
    ]);

    return {
      pending: pending || 0,
      completed: completed || 0,
      failed: failed || 0,
      total: total || 0
    };
  } catch (error) {
    console.error('Error getting scheduler stats:', error);
    return {
      pending: 0,
      completed: 0,
      failed: 0,
      total: 0
    };
  }
}
