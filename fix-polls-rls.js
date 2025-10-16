const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Supabase configuration - using anon key for now
const supabaseUrl = 'https://pexvjzbygnktgqjykrjg.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBleHZqemJ5Z25rdGdxanlrcmpnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mjg5NTI5NzEsImV4cCI6MjA0NDUyODk3MX0.DCEhxUpir-wbhHIvBNq8yTXhs0qc4ZnHtlofaGXeAZw';

const supabase = createClient(supabaseUrl, anonKey);

async function testCurrentPolicies() {
  console.log('� Testing current RLS policies...');
  
  try {
    // Test polls access
    console.log('Testing polls access...');
    const { data: polls, error: pollsError } = await supabase
      .from('polls')
      .select('id, question, moderation_status')
      .limit(5);
    
    console.log('Polls result:', { count: polls?.length || 0, error: pollsError?.message });
    
    // Test articles access  
    console.log('Testing articles access...');
    const { data: articles, error: articlesError } = await supabase
      .from('articles')
      .select('id, title, moderation_status')
      .limit(5);
      
    console.log('Articles result:', { count: articles?.length || 0, error: articlesError?.message });
    
    // Test questions access
    console.log('Testing questions access...');
    const { data: questions, error: questionsError } = await supabase
      .from('questions')
      .select('id, title, moderation_status')
      .limit(5);
      
    console.log('Questions result:', { count: questions?.length || 0, error: questionsError?.message });
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

async function readSqlFile() {
  try {
    const sqlContent = fs.readFileSync('./supabase/migrations/fix-polls-public-access.sql', 'utf8');
    console.log('📄 SQL Migration file content:');
    console.log(sqlContent);
    console.log('\n⚠️ This needs to be executed manually in the Supabase dashboard SQL editor.');
    console.log('1. Go to https://supabase.com/dashboard');
    console.log('2. Select your project');
    console.log('3. Go to SQL Editor');
    console.log('4. Paste the above SQL and execute it');
  } catch (error) {
    console.error('❌ Failed to read SQL file:', error);
  }
}

console.log('🚀 Starting RLS policy diagnosis and fix...\n');
testCurrentPolicies().then(() => {
  console.log('\n📋 SQL Migration needed:');
  readSqlFile();
});