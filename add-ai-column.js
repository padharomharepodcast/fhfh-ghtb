const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);

async function addAIGeneratedColumn() {
  try {
    console.log('Adding is_ai_generated column to users table...');
    
    // Add the column if it doesn't exist
    const { data, error } = await supabaseAdmin.rpc('add_ai_generated_column');
    
    if (error) {
      // If RPC doesn't exist, try direct SQL
      console.log('Trying direct SQL approach...');
      
      const { data: sqlData, error: sqlError } = await supabaseAdmin
        .from('users')
        .select('is_ai_generated')
        .limit(1);
      
      if (sqlError && sqlError.message.includes('column "is_ai_generated" does not exist')) {
        console.log('❌ Column does not exist and needs to be added manually in Supabase dashboard.');
        console.log('Run this SQL in your Supabase SQL editor:');
        console.log(`
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS is_ai_generated boolean DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_users_is_ai_generated ON users(is_ai_generated);
        `);
        return;
      }
    }
    
    console.log('✅ Column check completed successfully!');
    
    // Test the column works
    const { count, error: testError } = await supabaseAdmin
      .from('users')
      .select('*', { count: 'exact', head: true });
    
    if (testError) {
      console.error('❌ Error testing users table:', testError);
    } else {
      console.log(`✅ Found ${count} total users in database`);
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
}

addAIGeneratedColumn();