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