# Database Migration Instructions

To fix the voting system and comments functionality, you need to apply these SQL migrations in your Supabase Dashboard.

## How to Apply Migrations

1. Go to your Supabase Dashboard
2. Select your project
3. Navigate to **SQL Editor**
4. Copy and paste each SQL block below in order
5. Click **Run** for each block

## Migration 1: Fix Articles and Comments RLS

```sql
-- Fix articles and comments issues
-- 1. Add missing downvotes column to articles table
-- 2. Fix comments RLS policies to allow authenticated users to create comments

-- =============================================
-- FIX ARTICLES TABLE - ADD DOWNVOTES COLUMN
-- =============================================

-- Add downvotes column to articles table if it doesn't exist
ALTER TABLE articles ADD COLUMN IF NOT EXISTS downvotes integer DEFAULT 0;

-- Update existing articles to have 0 downvotes if the column was just added
UPDATE articles SET downvotes = 0 WHERE downvotes IS NULL;

-- =============================================
-- FIX COMMENTS RLS POLICIES
-- =============================================

-- Drop existing comment policies that might be causing issues
DROP POLICY IF EXISTS "Anyone can view comments" ON comments;
DROP POLICY IF EXISTS "Public can view comments" ON comments;
DROP POLICY IF EXISTS "Authenticated users can create comments" ON comments;
DROP POLICY IF EXISTS "Users can update own comments" ON comments;
DROP POLICY IF EXISTS "Users can delete own comments" ON comments;

-- Create new, more permissive comment policies

-- Allow public to view comments
CREATE POLICY "Public can view comments"
  ON comments FOR SELECT
  TO public
  USING (true);

-- Allow authenticated users to create comments
CREATE POLICY "Users can create comments"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

-- Allow users to update their own comments
CREATE POLICY "Users can update own comments"
  ON comments FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

-- Allow users to delete their own comments
CREATE POLICY "Users can delete own comments"
  ON comments FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- =============================================
-- ENSURE RLS IS ENABLED
-- =============================================

-- Make sure RLS is enabled on both tables
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- =============================================
-- ADD HELPFUL INDEXES FOR VOTING
-- =============================================

-- Add index for article voting queries
CREATE INDEX IF NOT EXISTS idx_articles_upvotes ON articles(upvotes);
CREATE INDEX IF NOT EXISTS idx_articles_downvotes ON articles(downvotes);

-- Add index for comments by content
CREATE INDEX IF NOT EXISTS idx_comments_content ON comments(content_type, content_id);
CREATE INDEX IF NOT EXISTS idx_comments_author ON comments(author_id);

-- =============================================
-- COMMENTS FOR DOCUMENTATION
-- =============================================

COMMENT ON COLUMN articles.upvotes IS 'Number of upvotes for this article';
COMMENT ON COLUMN articles.downvotes IS 'Number of downvotes for this article';
COMMENT ON TABLE comments IS 'Comments on articles, questions, and other content';
```

## Migration 2: Add Voting Support to Comments

```sql
-- Add voting support to comments table
-- This migration adds upvotes and downvotes columns to the comments table

-- =============================================
-- ADD VOTING COLUMNS TO COMMENTS TABLE
-- =============================================

-- Add upvotes column to comments table
ALTER TABLE comments ADD COLUMN IF NOT EXISTS upvotes integer DEFAULT 0;

-- Add downvotes column to comments table  
ALTER TABLE comments ADD COLUMN IF NOT EXISTS downvotes integer DEFAULT 0;

-- Update existing comments to have 0 votes if the columns were just added
UPDATE comments SET upvotes = 0 WHERE upvotes IS NULL;
UPDATE comments SET downvotes = 0 WHERE downvotes IS NULL;

-- =============================================
-- ADD CONSTRAINTS FOR DATA INTEGRITY
-- =============================================

-- Ensure upvotes and downvotes are never negative
ALTER TABLE comments ADD CONSTRAINT comments_upvotes_positive CHECK (upvotes >= 0);
ALTER TABLE comments ADD CONSTRAINT comments_downvotes_positive CHECK (downvotes >= 0);

-- =============================================
-- ADD INDEXES FOR PERFORMANCE
-- =============================================

-- Add indexes for comment voting queries
CREATE INDEX IF NOT EXISTS idx_comments_upvotes ON comments(upvotes);
CREATE INDEX IF NOT EXISTS idx_comments_downvotes ON comments(downvotes);

-- =============================================
-- COMMENTS FOR DOCUMENTATION
-- =============================================

COMMENT ON COLUMN comments.upvotes IS 'Number of upvotes for this comment';
COMMENT ON COLUMN comments.downvotes IS 'Number of downvotes for this comment';
```

## What This Fixes

1. **Articles voting errors** - Adds missing `downvotes` column to articles table
2. **Comments RLS errors** - Fixes Row Level Security policies so authenticated users can create comments  
3. **Comments voting support** - Adds `upvotes` and `downvotes` columns to comments table
4. **NaN errors in VoteButtons** - Now comments will have proper numeric vote values instead of undefined

## Next Steps

After running these migrations:

1. Test article voting functionality
2. Test comment creation on articles
3. Test comment voting (if you want to enable it)
4. The VoteButtons component should no longer show NaN errors

The Comment type has been updated to match the database schema with `content` instead of `text` and includes the new voting fields.