-- Enable public read access to approved questions
-- This allows non-authenticated users to view approved questions

-- Drop existing restrictive policy
DROP POLICY IF EXISTS "Anyone can view approved questions" ON questions;

-- Create new public read policy for approved questions
CREATE POLICY "Public can view approved questions"
  ON questions FOR SELECT
  USING (moderation_status = 'approved');

-- Create policy for authenticated users to view their own questions
CREATE POLICY "Users can view own questions"
  ON questions FOR SELECT
  TO authenticated
  USING (author_id = auth.uid());

-- Also fix tags, question_tags to allow public access
DROP POLICY IF EXISTS "Anyone can view tags" ON tags;
CREATE POLICY "Public can view tags"
  ON tags FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Anyone can view question tags" ON question_tags;
CREATE POLICY "Public can view question tags"
  ON question_tags FOR SELECT
  USING (true);

-- Fix users table to allow public read of basic profile info
DROP POLICY IF EXISTS "Users can view all profiles" ON users;
CREATE POLICY "Public can view user profiles"
  ON users FOR SELECT
  USING (true);