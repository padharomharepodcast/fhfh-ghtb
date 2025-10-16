const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Use service role key for admin operations (note: this would normally be in env)
// For now, I'll use the anon key but we need to think about this differently
const supabase = createClient(
  'https://vxqsnydytnzaukyfvonr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ4cXNueWR5dG56YXVreWZ2b25yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1MTMxOTEsImV4cCI6MjA3NjA4OTE5MX0.BUiDBaqH0ThnahwGQ9tQFWGZUsnTWZ8tbmzub2WmZoc'
);

async function applyPolicyFixes() {
  console.log('🔧 Attempting to fix RLS policies...');
  
  try {
    // Since we don't have service role access, let's create a test question directly
    // to see if the creation process works when we're authenticated
    
    console.log('📝 Testing direct question creation...');
    
    // First, let's see what happens if we try to create a simple question
    const testQuestion = {
      title: 'Test Question from Script',
      content: 'This is a test question to verify database operations.',
      author_id: 'test-user-123', // This will fail, but let's see the error
      upvotes: 0,
      downvotes: 0,
      moderation_status: 'approved'
    };
    
    const { data, error } = await supabase
      .from('questions')
      .insert([testQuestion])
      .select()
      .single();
      
    console.log('📝 Insert result:', { data, error });
    
  } catch (error) {
    console.error('❌ Script error:', error);
  }
}

applyPolicyFixes().catch(console.error);