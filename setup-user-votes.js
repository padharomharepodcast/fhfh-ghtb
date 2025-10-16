const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabase = createClient(
  'https://vxqsnydytnzaukyfvonr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ4cXNueWR5dG56YXVreWZ2b25yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1MTMxOTEsImV4cCI6MjA3NjA4OTE5MX0.BUiDBaqH0ThnahwGQ9tQFWGZUsnTWZ8tbmzub2WmZoc'
);

async function createUserVotesTable() {
  console.log('🗳️ Testing if user_votes table exists...\n');

  try {
    // Test if the table exists by querying it
    const { data, error } = await supabase
      .from('user_votes')
      .select('*')
      .limit(1);

    if (error && error.code === 'PGRST106') {
      console.log('❌ user_votes table does not exist');
      console.log('⚠️  We need service role access to create tables');
      console.log('📋 Please run the SQL from add-user-votes-table.sql manually in Supabase dashboard\n');
      
      // Show the SQL content
      const sqlContent = fs.readFileSync('./add-user-votes-table.sql', 'utf8');
      console.log('📝 SQL to execute:');
      console.log('================');
      console.log(sqlContent);
      console.log('================\n');
      
      return false;
    } else if (error) {
      console.log('❌ Other error:', error.message);
      return false;
    } else {
      console.log('✅ user_votes table already exists!');
      console.log(`📊 Current votes in table: ${data?.length || 0}`);
      return true;
    }
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    return false;
  }
}

createUserVotesTable().catch(console.error);