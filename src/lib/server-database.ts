import { createSupabaseServerClient } from './supabase-server';
import type { Question, User } from '@/lib/types';

// Helper to convert ISO timestamp to readable string like "2 days ago"
const formatTimeAgo = (timestamp: string | Date): string => {
  let date: Date;

  if (typeof timestamp === 'string') {
    date = new Date(timestamp);
  } else {
    date = timestamp;
  }

  if (isNaN(date.getTime())) {
    return 'Invalid date';
  }

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)} months ago`;
  return `${Math.floor(diffInSeconds / 31536000)} years ago`;
};

export async function getQuestionByIdServer(id: string): Promise<Question | undefined> {
  try {
    console.log('🔍 [Server] Fetching question with ID:', id);
    
    const supabase = await createSupabaseServerClient();
    
    // Check if user is authenticated
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    console.log('🔐 [Server] Session status:', { hasSession: !!session, sessionError });
    
    // First, get the basic question data
    const { data: questionData, error: questionError } = await supabase
      .from('questions')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    console.log('📄 [Server] Question data result:', { questionData, questionError });

    if (questionError) {
      console.error('❌ [Server] Question error:', questionError);
      throw questionError;
    }
    if (!questionData) {
      console.log('❌ [Server] No question found with ID:', id);
      return undefined;
    }

    // Get the author separately
    console.log('👤 [Server] Fetching author with ID:', questionData.author_id);
    const { data: authorData, error: authorError } = await supabase
      .from('users')
      .select('*')
      .eq('id', questionData.author_id)
      .maybeSingle();

    console.log('👤 [Server] Author data result:', { authorData, authorError });

    if (authorError) {
      console.error('❌ [Server] Error fetching author:', authorError);
    }

    // Get tags separately
    console.log('🏷️ [Server] Fetching tags for question ID:', id);
    const { data: tagData, error: tagError } = await supabase
      .from('question_tags')
      .select('tags(*)')
      .eq('question_id', id);

    console.log('🏷️ [Server] Tag data result:', { tagData, tagError });

    if (tagError) {
      console.error('❌ [Server] Error fetching tags:', tagError);
    }

    // Get answers separately
    const { data: answersData, error: answersError } = await supabase
      .from('answers')
      .select('*')
      .eq('question_id', id)
      .order('created_at', { ascending: false });

    console.log('💬 [Server] Answers data result:', { answersCount: answersData?.length, answersError });

    const questionResult = {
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
      answers: answersData?.map((answer: any) => ({
        id: answer.id,
        content: answer.content,
        author: {
          id: answer.author_id,
          name: 'Unknown User', // We'd need another query for answer authors
          email: '',
          avatarUrl: '',
          bio: '',
          reputation: 0,
          badges: [],
        },
        upvotes: answer.upvotes,
        downvotes: answer.downvotes,
        createdAt: formatTimeAgo(answer.created_at),
        sortDate: answer.created_at,
        comments: [], // Add missing comments property
        isAccepted: false,
      })) || [],
      moderationStatus: questionData.moderation_status,
      createdAt: formatTimeAgo(questionData.created_at),
      sortDate: questionData.created_at,
      seo: questionData.seo_title ? {
        title: questionData.seo_title,
        description: questionData.seo_description,
        keywords: questionData.seo_keywords || [],
      } : undefined,
    } as Question;

    console.log('✅ [Server] Successfully constructed question object for ID:', id);
    return questionResult;
  } catch (error) {
    console.error('❌ [Server] Error fetching question:', error);
    return undefined;
  }
}