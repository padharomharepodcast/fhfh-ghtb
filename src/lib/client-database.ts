'use client';

import { supabase } from '@/lib/supabase';

export async function createQuestionClient(data: {
  title: string;
  content: string;
  tags: string;
  userId: string;
}): Promise<{ success: boolean; id?: string; message?: string }> {
  try {
    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return { success: false, message: 'Authentication failed. Please log in again.' };
    }

    if (user.id !== data.userId) {
      return { success: false, message: 'User ID mismatch. Please log in again.' };
    }

    // Ensure user exists in users table
    console.log('👤 Checking if user exists:', data.userId);
    const { data: existingUser, error: userCheckError } = await supabase
      .from('users')
      .select('id')
      .eq('id', data.userId)
      .maybeSingle();

    console.log('👤 User check result:', { existingUser, userCheckError });

    if (userCheckError) {
      console.error('❌ Error checking user:', userCheckError);
      return { success: false, message: `User check failed: ${userCheckError.message}` };
    }

    if (!existingUser) {
      console.log('👤 Creating new user...');
      // Create user if doesn't exist
      const { data: newUser, error: userCreateError } = await supabase
        .from('users')
        .insert([{
          id: data.userId,
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          email: user.email || '',
          reputation: 0,
        }])
        .select()
        .single();

      console.log('👤 User creation result:', { newUser, userCreateError });

      if (userCreateError) {
        console.error('❌ Error creating user:', userCreateError);
        return { success: false, message: `User creation failed: ${userCreateError.message}` };
      }
    }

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

    console.log('📝 Question creation result:', { question, qError });

    if (qError) {
      console.error('❌ Error creating question:', qError);
      return { success: false, message: qError.message };
    }

    console.log('🏷️ Processing tags:', tagNames);

    // Insert tags
    for (const tagName of tagNames) {
      console.log('🏷️ Processing tag:', tagName);
      
      let { data: tag, error: tagError } = await supabase
        .from('tags')
        .select('id')
        .eq('name', tagName)
        .maybeSingle();

      console.log('🏷️ Tag lookup result:', { tag, tagError });

      let tagId;
      if (tagError || !tag) {
        console.log('🏷️ Creating new tag:', tagName);
        // Create tag if it doesn't exist
        const { data: newTag, error: createTagError } = await supabase
          .from('tags')
          .insert([{ name: tagName }])
          .select()
          .single();

        console.log('🏷️ Tag creation result:', { newTag, createTagError });

        if (createTagError) {
          console.error('❌ Error creating tag:', createTagError);
          continue; // Skip this tag but don't fail the whole operation
        }
        tagId = newTag.id;
      } else {
        tagId = tag.id;
      }

      console.log('🔗 Linking question to tag:', { questionId: question.id, tagId });

      // Link question to tag
      const { error: linkError } = await supabase
        .from('question_tags')
        .insert([{
          question_id: question.id,
          tag_id: tagId
        }]);

      console.log('🔗 Link result:', { linkError });

      if (linkError) {
        console.error('❌ Error linking question to tag:', linkError);
        // Continue with other tags
      }
    }

    console.log('✅ Question created successfully with ID:', question.id);
    return { success: true, id: question.id };
  } catch (error: any) {
    console.error('❌ Error creating question:', error);
    return { success: false, message: error.message || 'Failed to create question' };
  }
}

export async function createArticleClient(data: {
  title: string;
  description: string;
  content: string;
  url: string;
  tags: string;
  userId: string;
}): Promise<{ success: boolean; id?: string; message?: string }> {
  try {
    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return { success: false, message: 'Authentication failed. Please log in again.' };
    }

    if (user.id !== data.userId) {
      return { success: false, message: 'User ID mismatch. Please log in again.' };
    }

    const tagNames = data.tags.toLowerCase().split(' ').filter(t => t.trim() !== '');

    console.log('📄 Creating article with data:', {
      title: data.title,
      description: data.description?.substring(0, 100) + '...',
      url: data.url,
      author_id: data.userId
    });

    const { data: article, error: aError } = await supabase
      .from('articles')
      .insert([{
        title: data.title,
        description: data.description,
        content: data.content,
        url: data.url,
        author_id: data.userId,
        upvotes: 0,
        views: 0,
        moderation_status: 'approved',
      }])
      .select()
      .single();

    console.log('📄 Article insert result:', { article, aError });

    if (aError) {
      console.error('❌ Error creating article:', aError);
      return { success: false, message: aError.message };
    }

    // Insert tags (similar to question tags)
    for (const tagName of tagNames) {
      let { data: tag, error: tagError } = await supabase
        .from('tags')
        .select('id')
        .eq('name', tagName)
        .maybeSingle();

      let tagId;
      if (tagError || !tag) {
        const { data: newTag, error: createTagError } = await supabase
          .from('tags')
          .insert([{ name: tagName }])
          .select()
          .single();

        if (createTagError) {
          console.error('Error creating tag:', createTagError);
          continue;
        }
        tagId = newTag.id;
      } else {
        tagId = tag.id;
      }

      // Note: We would need article_tags table for this to work properly
      // For now, skip tag linking for articles
    }

    return { success: true, id: article.id };
  } catch (error: any) {
    console.error('Error creating article:', error);
    return { success: false, message: error.message || 'Failed to create article' };
  }
}

export async function createPollClient(data: {
  question: string;
  options: string;
  userId: string;
}): Promise<{ success: boolean; id?: string; message?: string }> {
  try {
    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return { success: false, message: 'Authentication failed. Please log in again.' };
    }

    if (user.id !== data.userId) {
      return { success: false, message: 'User ID mismatch. Please log in again.' };
    }

    // Parse options (assuming it's a JSON string)
    let parsedOptions;
    try {
      parsedOptions = JSON.parse(data.options);
    } catch {
      return { success: false, message: 'Invalid poll options format' };
    }

    console.log('📊 Creating poll with options:', { question: data.question, options: parsedOptions });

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

    console.log('📊 Poll creation result:', { poll, pError });

    if (pError) {
      console.error('❌ Error creating poll:', pError);
      return { success: false, message: pError.message };
    }

    // Create poll options in separate table
    console.log('📊 Creating poll options...');
    
    const pollOptionsData = parsedOptions.map((optionText: string) => ({
      poll_id: poll.id,
      text: optionText,
      votes: 0
    }));

    const { error: optionsError } = await supabase
      .from('poll_options')
      .insert(pollOptionsData);

    console.log('📊 Poll options creation result:', { optionsError });

    if (optionsError) {
      console.error('❌ Error creating poll options:', optionsError);
      // Poll was created but options failed - you might want to delete the poll or continue
      // For now, we'll continue and let the poll exist without options
    }

    return { success: true, id: poll.id };
  } catch (error: any) {
    console.error('Error creating poll:', error);
    return { success: false, message: error.message || 'Failed to create poll' };
  }
}