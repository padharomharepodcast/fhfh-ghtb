const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://vxqsnydytnzaukyfvonr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ4cXNueWR5dG56YXVreWZ2b25yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1MTMxOTEsImV4cCI6MjA3NjA4OTE5MX0.BUiDBaqH0ThnahwGQ9tQFWGZUsnTWZ8tbmzub2WmZoc'
);

async function checkRecentQuestions() {
  console.log('🔍 Checking for recent questions...');
  
  // Try to get questions without auth first
  const { data: publicQuestions, error: publicError } = await supabase
    .from('questions')
    .select('id, title, created_at')
    .order('created_at', { ascending: false })
    .limit(5);
    
  console.log('📋 Public query result:', { 
    count: publicQuestions?.length || 0, 
    error: publicError?.message || 'none' 
  });
  
  if (publicQuestions && publicQuestions.length > 0) {
    console.log('Recent questions:');
    publicQuestions.forEach(q => {
      console.log(`  - ${q.id}: "${q.title}" (${q.created_at})`);
    });
  }
  
  // Also check if we can see them by specific ID from your logs
  const testId = 'b619ddc3-bbf8-4356-b992-2f6ca20d6026';
  const { data: specificQuestion, error: specificError } = await supabase
    .from('questions')
    .select('*')
    .eq('id', testId)
    .maybeSingle();
    
  console.log(`\n🔍 Specific question (${testId}):`, {
    found: !!specificQuestion,
    error: specificError?.message || 'none'
  });
  
  if (specificQuestion) {
    console.log('Question details:', {
      title: specificQuestion.title,
      author_id: specificQuestion.author_id,
      moderation_status: specificQuestion.moderation_status
    });
  }
}

checkRecentQuestions().catch(console.error);