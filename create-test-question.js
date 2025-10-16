const { createClient } = require('@supabase/supabase-js');

// We'll need to test with actual authentication
const supabase = createClient(
  'https://vxqsnydytnzaukyfvonr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ4cXNueWR5dG56YXVreWZ2b25yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1MTMxOTEsImV4cCI6MjA3NjA4OTE5MX0.BUiDBaqH0ThnahwGQ9tQFWGZUsnTWZ8tbmzub2WmZoc'
);

async function createTestData() {
  console.log('🧪 Creating test data to verify database operations...\n');

  try {
    // Step 1: Try to create a test user with a valid UUID
    console.log('1. 👤 Creating test user...');
    
    const testUserId = 'a0123456-7890-abcd-ef01-234567890abc'; // Valid UUID format
    
    const { data: user, error: userError } = await supabase
      .from('users')
      .upsert([{
        id: testUserId,
        name: 'Test User',
        email: 'test@example.com',
        reputation: 0
      }])
      .select()
      .single();

    console.log('👤 User creation result:', { user, userError });

    if (userError) {
      console.log('❌ User creation failed:', userError.message);
      return;
    }

    // Step 2: Try to create a test question
    console.log('\n2. 📝 Creating test question...');
    
    const { data: question, error: questionError } = await supabase
      .from('questions')
      .insert([{
        title: 'Test Question for Vote Testing',
        content: 'This is a test question created by script to test vote functionality.',
        author_id: testUserId,
        upvotes: 0,
        downvotes: 0,
        moderation_status: 'approved'
      }])
      .select()
      .single();

    console.log('📝 Question creation result:', { question, questionError });

    if (questionError) {
      console.log('❌ Question creation failed:', questionError.message);
      return;
    }

    // Step 3: Verify we can read the question back
    console.log('\n3. 🔍 Verifying question can be read...');
    
    const { data: readQuestion, error: readError } = await supabase
      .from('questions')
      .select('*')
      .eq('id', question.id)
      .single();

    console.log('🔍 Read result:', { found: !!readQuestion, readError });

    if (readQuestion) {
      console.log('\n✅ SUCCESS! Created test question with ID:', question.id);
      console.log('📋 Question details:');
      console.log('   - Title:', readQuestion.title);
      console.log('   - Author ID:', readQuestion.author_id);
      console.log('   - Upvotes:', readQuestion.upvotes);
      console.log('   - URL: http://localhost:3000/question/' + question.id);
    }

  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

createTestData().catch(console.error);