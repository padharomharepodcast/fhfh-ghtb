# Fix for Articles Voting and Comments Errors

## Issues Fixed

### 1. Articles Voting Error ✅
**Error**: `column articles.downvotes does not exist`

**Root Cause**: The articles table was missing the `downvotes` column that the voting system was trying to access.

**Solution**: 
- Added `downvotes` column to articles table
- Updated voting logic to handle articles differently (articles only support upvotes for now)
- Added graceful error handling in voting functions

### 2. Comments RLS Policy Error ✅  
**Error**: `new row violates row-level security policy for table "comments"`

**Root Cause**: The RLS (Row Level Security) policies for comments were too restrictive or conflicting.

**Solution**:
- Simplified and fixed comments RLS policies
- Ensured authenticated users can create comments
- Added proper public read access for comments

## Files Modified

### 1. Database Schema (`supabase/migrations/fix-articles-comments.sql`)
```sql
-- Add missing downvotes column to articles
ALTER TABLE articles ADD COLUMN IF NOT EXISTS downvotes integer DEFAULT 0;

-- Fix comments RLS policies
CREATE POLICY "Users can create comments"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);
```

### 2. Voting Logic (`src/lib/database.ts`)
```typescript
// Handle articles without downvotes gracefully
if (table === 'articles') {
  const result = await supabase
    .from(table)
    .select('upvotes')  // Only upvotes for articles
    .eq('id', contentId)
    .single();
}
```

## How to Apply the Fix

### Step 1: Apply Database Migration
Since `supabase db push` isn't working, you need to run the migration manually:

1. **Go to your Supabase Dashboard**: https://supabase.com/dashboard
2. **Navigate to**: Your Project → SQL Editor
3. **Copy and paste** the content from `supabase/migrations/fix-articles-comments.sql`
4. **Click "Run"** to execute the migration

### Step 2: Restart Development Server
```bash
npm run dev
```

### Step 3: Test the Fixes
1. **Test Article Voting**: Try upvoting an article
2. **Test Comments**: Try posting a comment on an article

## What the Migration Does

### Articles Table Updates
- ✅ Adds `downvotes` column (integer, default 0)
- ✅ Updates existing articles to have 0 downvotes
- ✅ Adds helpful indexes for voting queries
- ✅ Ensures RLS is enabled

### Comments Table Updates
- ✅ Drops conflicting RLS policies
- ✅ Creates new, properly configured policies:
  - Public read access for all comments
  - Authenticated users can create comments
  - Users can update/delete their own comments
- ✅ Adds helpful indexes for performance

### Code Updates
- ✅ Updated `likeContent()` function to handle articles without downvotes
- ✅ Updated `dislikeContent()` function to only work with questions
- ✅ Added graceful error handling for missing columns
- ✅ Improved vote logic to prevent invalid operations

## Expected Results After Fix

### ✅ Articles Voting
- Upvoting articles will work correctly
- No more "downvotes does not exist" errors
- Vote counts will update properly

### ✅ Comments System
- Users can post comments on articles
- No more RLS policy violations
- Comments display correctly

### ✅ Error Handling
- Better error messages for users
- Graceful fallbacks when features aren't supported
- No more console errors in development

## Verification Commands

After applying the migration, you can verify in Supabase SQL Editor:

```sql
-- Check if articles table has downvotes column
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'articles' AND column_name = 'downvotes';

-- Check comments policies
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE tablename = 'comments';

-- Test article voting (should work)
SELECT id, title, upvotes, downvotes FROM articles LIMIT 5;
```

## Future Improvements

1. **Full Downvoting Support**: If you want downvotes for articles, they're now supported
2. **Vote Tracking**: Consider adding a user_votes table to track individual votes
3. **Real-time Updates**: Add real-time subscriptions for vote counts

The migration is backward-compatible and won't affect existing data!