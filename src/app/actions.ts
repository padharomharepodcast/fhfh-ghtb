'use server';

import { revalidatePath } from 'next/cache';
import { createQuestion, createArticle, createPoll, updateQuestion, updateArticle } from '@/lib/database';
import { ContentType, ModerationStatus } from '@/lib/types';
import { createSupabaseServerClient } from '@/lib/supabase-server';

// Helper function to create questions with authenticated client
async function createQuestionWithAuth(supabase: any, data: {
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

    // Insert tags
    for (const tagName of tagNames) {
      const { data: tag, error: tagError } = await supabase
        .from('tags')
        .select('id')
        .eq('name', tagName)
        .single();

      let tagId;
      if (tagError || !tag) {
        // Create tag if it doesn't exist
        const { data: newTag, error: createTagError } = await supabase
          .from('tags')
          .insert([{ name: tagName, description: `Tag for ${tagName}` }])
          .select()
          .single();

        if (createTagError) throw createTagError;
        tagId = newTag.id;
      } else {
        tagId = tag.id;
      }

      // Link question to tag
      const { error: linkError } = await supabase
        .from('question_tags')
        .insert([{
          question_id: question.id,
          tag_id: tagId
        }]);

      if (linkError) throw linkError;
    }

    return { id: question.id };
  } catch (error: any) {
    console.error('Error creating question:', error);
    return { success: false, message: error.message || 'Failed to create question' };
  }
}

export async function postQuestion(data: { title: string; content: string; tags: string; userId: string; }) {
  if (!data.userId) {
    return { success: false, message: 'You must be logged in to post a question.' };
  }

  try {
    // Verify user is authenticated on server side
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    console.log('Server auth check:', { user: user?.id, authError, clientUserId: data.userId });
    
    if (authError || !user) {
      console.error('Auth error:', authError);
      return { success: false, message: 'Authentication failed. Please log in again.' };
    }

    if (user.id !== data.userId) {
      console.error('User ID mismatch:', { serverUserId: user.id, clientUserId: data.userId });
      return { success: false, message: 'User ID mismatch. Please log in again.' };
    }

    // Use the authenticated server client for the database operation
    const result = await createQuestionWithAuth(supabase, {
      ...data,
    });

    if ('id' in result) {
      // Revalidate the home page to show the new question.
      revalidatePath('/');
      return { success: true, questionId: result.id };
    } else {
      return { success: false, message: result.message || 'An unknown error occurred.' };
    }
  } catch (error) {
    console.error('Error creating question:', error);
    return { success: false, message: 'An unexpected error occurred.' };
  }
}

export async function updateModerationStatus(
  contentId: string,
  contentType: ContentType,
  status: ModerationStatus
) {
  try {
    let success = false;
    
    switch (contentType) {
      case 'question':
        success = await updateQuestion(contentId, { moderationStatus: status });
        break;
      case 'article':
        success = await updateArticle(contentId, { moderationStatus: status });
        break;
      case 'poll':
        // For now, return error since updatePoll doesn't exist yet
        throw new Error('Poll moderation not implemented yet');
      default:
        throw new Error('Invalid content type');
    }

    if (success) {
      revalidatePath('/admin/content');
      return { success: true };
    } else {
      throw new Error('Failed to update moderation status');
    }
  } catch (error) {
    console.error('Error updating moderation status:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return { success: false, message: errorMessage };
  }
}

export async function updateContent(
  content: any,
  contentType: ContentType,
  isAiContent: boolean
) {
  try {
    let success = false;
    
    if (isAiContent) {
      // For AI generated content, we would need a separate function
      throw new Error('AI content update not implemented yet');
    } else {
      switch (contentType) {
        case 'question':
          success = await updateQuestion(content.id, content);
          break;
        case 'article':
          success = await updateArticle(content.id, content);
          break;
        case 'poll':
          // For now, return error since updatePoll doesn't exist yet
          throw new Error('Poll update not implemented yet');
        default:
          throw new Error('Invalid content type');
      }
    }

    if (success) {
      revalidatePath('/admin/content');
      return { success: true };
    } else {
      throw new Error('Failed to update content');
    }
  } catch (error) {
    console.error('Error updating content:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return { success: false, message: errorMessage };
  }
}

export async function postArticle(data: { title: string; content: string; bannerImage: string; tags: string; userId: string; }) {
  if (!data.userId) {
    return { success: false, message: 'You must be logged in to post an article.' };
  }

  try {
    // Verify user is authenticated on server side
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return { success: false, message: 'Authentication failed. Please log in again.' };
    }

    if (user.id !== data.userId) {
      return { success: false, message: 'User ID mismatch. Please log in again.' };
    }

    // Convert content to description by stripping HTML tags for the description field
    const description = data.content.replace(/<[^>]*>/g, '').substring(0, 200) + '...';
    
    const result = await createArticle({
      title: data.title,
      description,
      content: data.content,
      url: data.bannerImage, // Use banner image as the main image URL
      tags: data.tags,
      userId: data.userId
    });

    if ('id' in result) {
      revalidatePath('/articles');
      return { success: true };
    } else {
      return { success: false, message: result.message || 'An unknown error occurred.' };
    }
  } catch (error) {
    console.error('Error creating article:', error);
    return { success: false, message: 'An unexpected error occurred.' };
  }
}

export async function postPoll(data: { question: string; options: string; userId: string; }) {
  if (!data.userId) {
    return { success: false, message: 'You must be logged in to post a poll.' };
  }

  try {
    // Verify user is authenticated on server side
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return { success: false, message: 'Authentication failed. Please log in again.' };
    }

    if (user.id !== data.userId) {
      return { success: false, message: 'User ID mismatch. Please log in again.' };
    }

    const result = await createPoll(data);

    if ('id' in result) {
      revalidatePath('/polls');
      return { success: true };
    } else {
      return { success: false, message: result.message || 'An unknown error occurred.' };
    }
  } catch (error) {
    console.error('Error creating poll:', error);
    return { success: false, message: 'An unexpected error occurred.' };
  }
}
