-- Fix polls and articles RLS policies to allow public access to approved content
-- This allows anonymous users to view approved polls and articles

-- =============================================
-- POLLS RLS POLICIES
-- =============================================

-- Drop all existing policies for polls
DROP POLICY IF EXISTS "Anyone can view approved polls" ON polls;
DROP POLICY IF EXISTS "Public can view approved polls" ON polls;
DROP POLICY IF EXISTS "Authors can view own polls" ON polls;

-- Create new policy that allows public access to approved polls
CREATE POLICY "Public can view approved polls"
  ON polls FOR SELECT
  TO public
  USING (moderation_status = 'approved');

-- Create policy for authenticated users to view their own polls (even if not approved)
CREATE POLICY "Authors can view own polls"
  ON polls FOR SELECT
  TO authenticated
  USING (author_id = auth.uid());

-- Also fix poll_options to allow public access
DROP POLICY IF EXISTS "Anyone can view poll options" ON poll_options;
DROP POLICY IF EXISTS "Public can view poll options" ON poll_options;
DROP POLICY IF EXISTS "Authors can view own poll options" ON poll_options;

CREATE POLICY "Public can view poll options"
  ON poll_options FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM polls 
      WHERE polls.id = poll_options.poll_id 
      AND polls.moderation_status = 'approved'
    )
  );

CREATE POLICY "Authors can view own poll options"
  ON poll_options FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM polls 
      WHERE polls.id = poll_options.poll_id 
      AND polls.author_id = auth.uid()
    )
  );

-- =============================================
-- ARTICLES RLS POLICIES
-- =============================================

-- Drop all existing policies for articles
DROP POLICY IF EXISTS "Anyone can view approved articles" ON articles;
DROP POLICY IF EXISTS "Public can view approved articles" ON articles;
DROP POLICY IF EXISTS "Authors can view own articles" ON articles;

-- Create new policy that allows public access to approved articles
CREATE POLICY "Public can view approved articles"
  ON articles FOR SELECT
  TO public
  USING (moderation_status = 'approved');

-- Create policy for authenticated users to view their own articles (even if not approved)
CREATE POLICY "Authors can view own articles"
  ON articles FOR SELECT
  TO authenticated
  USING (author_id = auth.uid());

-- =============================================
-- QUESTIONS RLS POLICIES
-- =============================================

-- Also fix questions to allow public access (in case they have the same issue)
DROP POLICY IF EXISTS "Anyone can view approved questions" ON questions;
DROP POLICY IF EXISTS "Public can view approved questions" ON questions;
DROP POLICY IF EXISTS "Authors can view own questions" ON questions;

CREATE POLICY "Public can view approved questions"
  ON questions FOR SELECT
  TO public
  USING (moderation_status = 'approved');

CREATE POLICY "Authors can view own questions"
  ON questions FOR SELECT
  TO authenticated
  USING (author_id = auth.uid());

-- =============================================
-- ANSWERS RLS POLICIES
-- =============================================

-- Fix answers to allow public access
DROP POLICY IF EXISTS "Anyone can view approved answers" ON answers;
DROP POLICY IF EXISTS "Public can view approved answers" ON answers;
DROP POLICY IF EXISTS "Authors can view own answers" ON answers;

CREATE POLICY "Public can view approved answers"
  ON answers FOR SELECT
  TO public
  USING (moderation_status = 'approved');

CREATE POLICY "Authors can view own answers"
  ON answers FOR SELECT
  TO authenticated
  USING (author_id = auth.uid());

-- =============================================
-- COMMENTS RLS POLICIES
-- =============================================

-- Fix comments to allow public access
DROP POLICY IF EXISTS "Anyone can view comments" ON comments;
DROP POLICY IF EXISTS "Public can view comments" ON comments;

CREATE POLICY "Public can view comments"
  ON comments FOR SELECT
  TO public;