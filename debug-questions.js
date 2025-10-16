const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://vxqsnydytnzaukyfvonr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ4cXNueWR5dG56YXVreWZ2b25yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1MTMxOTEsImV4cCI6MjA3NjA4OTE5MX0.BUiDBaqH0ThnahwGQ9tQFWGZUsnTWZ8tbmzub2WmZoc'
);

async function checkQuestions() {
  console.log('🔍 Checking all questions...');
  
  const { data: questions, error } = await supabase
    .from('questions')
    .select('id, title, author_id, created_at')
    .limit(10);
    
  if (error) {
    console.error('❌ Error:', error);
    return;
  }
  
  console.log('📋 Questions found:', questions?.length || 0);
  questions?.forEach(q => {
    console.log(`  - ${q.id}: "${q.title}" by ${q.author_id} at ${q.created_at}`);
  });
  
  // Also check users
  console.log('\n👥 Checking users...');
  const { data: users, error: userError } = await supabase
    .from('users')
    .select('id, name, email')
    .limit(10);
    
  if (userError) {
    console.error('❌ Users error:', userError);
  } else {
    console.log('👥 Users found:', users?.length || 0);
    users?.forEach(u => {
      console.log(`  - ${u.id}: ${u.name} (${u.email})`);
    });
  }
  
  // Check specific problematic IDs
  const problematicIds = [
    'b35fca66-3e1b-4ee0-96df-8cae0593f9ab',
    '1dff12e8-5328-4562-b4f5-5cfc240fda7d'
  ];
  
  for (const id of problematicIds) {
    console.log(`\n🔍 Checking question ${id}:`);
    
    const { data: question, error: qError } = await supabase
      .from('questions')
      .select('*')
      .eq('id', id)
      .maybeSingle();
      
    if (qError) {
      console.log(`  ❌ Error: ${qError.message}`);
    } else if (!question) {
      console.log(`  ❌ Not found`);
    } else {
      console.log(`  ✅ Found: "${question.title}" by ${question.author_id}`);
      
      // Check if author exists
      const { data: author, error: aError } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('id', question.author_id)
        .maybeSingle();
        
      if (aError) {
        console.log(`    👤 Author error: ${aError.message}`);
      } else if (!author) {
        console.log(`    👤 Author not found: ${question.author_id}`);
      } else {
        console.log(`    👤 Author found: ${author.name} (${author.email})`);
      }
    }
  }
}

async function testInsert() {
  console.log('\n🧪 Testing direct insert...');
  
  // Try to insert a test user (let Supabase generate the UUID)
  const testUser = {
    name: 'Test User',
    email: 'test@example.com',
    reputation: 0
  };
  
  const { data: userData, error: userError } = await supabase
    .from('users')
    .insert([testUser])
    .select()
    .single();
    
  console.log('👤 User insert result:', { userData, userError });
  
  if (userData) {
    // Try to insert a test question
    const testQuestion = {
      title: 'Test Question',
      content: 'This is a test question content',
      author_id: userData.id,
      upvotes: 0,
      downvotes: 0,
      moderation_status: 'approved'
    };
    
    const { data: questionData, error: questionError } = await supabase
      .from('questions')
      .insert([testQuestion])
      .select()
      .single();
      
    console.log('❓ Question insert result:', { questionData, questionError });
  }
}

checkQuestions().then(testInsert).catch(console.error);