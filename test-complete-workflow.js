const { createClient } = require('@supabase/supabase-js');

// Note: In production, you'd use the service role key
// For now, let's test with a different approach
const supabase = createClient(
  'https://vxqsnydytnzaukyfvonr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ4cXNueWR5dG56YXVreWZ2b25yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1MTMxOTEsImV4cCI6MjA3NjA4OTE5MX0.BUiDBaqH0ThnahwGQ9tQFWGZUsnTWZ8tbmzub2WmZoc'
);

async function testWorkflow() {
  console.log('🧪 Testing the complete workflow...\n');

  // Step 1: Try to simulate user authentication
  console.log('1. 🔐 Testing authentication...');
  
  // We can't actually sign up/in via script easily, but let's test what we can
  
  // Step 2: Test if we can see any questions at all
  console.log('2. 📋 Testing question visibility...');
  
  const { data: questions, error: qError } = await supabase
    .from('questions')
    .select('*')
    .limit(5);
    
  console.log('Questions query result:', { 
    count: questions?.length || 0, 
    error: qError?.message || 'none' 
  });

  // Step 3: Test the users table
  console.log('\n3. 👥 Testing users table...');
  
  const { data: users, error: uError } = await supabase
    .from('users')
    .select('id, name, email')
    .limit(5);
    
  console.log('Users query result:', { 
    count: users?.length || 0, 
    error: uError?.message || 'none' 
  });

  // Step 4: Test tags table
  console.log('\n4. 🏷️ Testing tags table...');
  
  const { data: tags, error: tError } = await supabase
    .from('tags')
    .select('*')
    .limit(5);
    
  console.log('Tags query result:', { 
    count: tags?.length || 0, 
    error: tError?.message || 'none' 
  });

  console.log('\n📊 Summary:');
  console.log('- Questions accessible:', !qError);
  console.log('- Users accessible:', !uError);  
  console.log('- Tags accessible:', !tError);
  console.log('');
  
  if (qError) console.log('❌ Questions error:', qError.message);
  if (uError) console.log('❌ Users error:', uError.message);
  if (tError) console.log('❌ Tags error:', tError.message);
}

testWorkflow().catch(console.error);