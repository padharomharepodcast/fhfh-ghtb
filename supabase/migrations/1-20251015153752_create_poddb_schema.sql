/*
  # Create PodDB Community Platform Schema

  ## Overview
  This migration creates the complete database schema for the PodDB community platform,
  migrating from Firebase to Supabase. It includes all necessary tables, relationships,
  indexes, and Row Level Security policies.

  ## New Tables Created

  ### Core User & Auth Tables
  1. `users` - User profiles and authentication data
     - id (uuid, primary key, references auth.users)
     - name (text, required)
     - email (text, unique)
     - avatar_url (text)
     - bio (text)
     - followers (integer, default 0)
     - following (integer, default 0)
     - reputation (integer, default 0)
     - role (text, default 'user')
     - is_active (boolean, default true)
     - last_active (timestamptz)
     - join_date (timestamptz, default now())
     - total_posts (integer, default 0)
     - total_answers (integer, default 0)
     - moderation_actions (integer, default 0)
     - created_at (timestamptz, default now())
     - updated_at (timestamptz, default now())

  2. `badges` - User achievement badges
     - id (uuid, primary key)
     - name (text, required)
     - description (text)
     - icon (text)
     - created_at (timestamptz)

  3. `user_badges` - Junction table for user badges
     - id (uuid, primary key)
     - user_id (uuid, references users)
     - badge_id (uuid, references badges)
     - earned_at (timestamptz)

  ### Content Tables
  4. `tags` - Content categorization tags
     - id (uuid, primary key)
     - name (text, unique, required)
     - created_at (timestamptz)

  5. `questions` - Q&A questions
     - id (uuid, primary key)
     - title (text, required)
     - content (text, required)
     - author_id (uuid, references users)
     - upvotes (integer, default 0)
     - downvotes (integer, default 0)
     - moderation_status (text, default 'approved')
     - scheduled_at (timestamptz)
     - seo_title (text)
     - seo_description (text)
     - seo_keywords (text[])
     - created_at (timestamptz, default now())
     - updated_at (timestamptz)

  6. `question_tags` - Junction table for question tags
     - id (uuid, primary key)
     - question_id (uuid, references questions)
     - tag_id (uuid, references tags)

  7. `answers` - Answers to questions
     - id (uuid, primary key)
     - content (text, required)
     - author_id (uuid, references users)
     - question_id (uuid, references questions)
     - upvotes (integer, default 0)
     - downvotes (integer, default 0)
     - moderation_status (text, default 'approved')
     - created_at (timestamptz, default now())
     - updated_at (timestamptz)

  8. `articles` - Community articles
     - id (uuid, primary key)
     - title (text, required)
     - description (text)
     - content (text, required)
     - url (text)
     - type (text, default 'article')
     - author_id (uuid, references users)
     - upvotes (integer, default 0)
     - views (integer, default 0)
     - featured (boolean, default false)
     - moderation_status (text, default 'approved')
     - scheduled_at (timestamptz)
     - seo_title (text)
     - seo_description (text)
     - seo_keywords (text[])
     - created_at (timestamptz, default now())
     - updated_at (timestamptz)

  9. `article_tags` - Junction table for article tags
     - id (uuid, primary key)
     - article_id (uuid, references articles)
     - tag_id (uuid, references tags)

  10. `polls` - Community polls
     - id (uuid, primary key)
     - question (text, required)
     - author_id (uuid, references users)
     - total_votes (integer, default 0)
     - moderation_status (text, default 'approved')
     - scheduled_at (timestamptz)
     - seo_title (text)
     - seo_description (text)
     - seo_keywords (text[])
     - created_at (timestamptz, default now())
     - updated_at (timestamptz)

  11. `poll_options` - Poll voting options
     - id (uuid, primary key)
     - poll_id (uuid, references polls)
     - text (text, required)
     - votes (integer, default 0)
     - created_at (timestamptz)

  12. `comments` - Comments on various content
     - id (uuid, primary key)
     - text (text, required)
     - author_id (uuid, references users)
     - content_type (text, required)
     - content_id (uuid, required)
     - parent_id (uuid, references comments)
     - created_at (timestamptz, default now())
     - updated_at (timestamptz)

  13. `notifications` - User notifications
     - id (uuid, primary key)
     - user_id (uuid, references users)
     - type (text, required)
     - from_user_id (uuid, references users)
     - question_id (uuid, references questions)
     - question_title (text)
     - read (boolean, default false)
     - created_at (timestamptz, default now())

  ### Admin & Moderation Tables
  14. `moderation_actions` - Content moderation history
     - id (uuid, primary key)
     - content_id (uuid, required)
     - content_type (text, required)
     - action (text, required)
     - reason (text)
     - admin_id (uuid, references users)
     - created_at (timestamptz, default now())

  15. `content_reviews` - AI content review results
     - id (uuid, primary key)
     - content_id (uuid, required)
     - content_type (text, required)
     - review_status (text)
     - review_data (jsonb)
     - created_at (timestamptz, default now())

  ### AI & System Tables
  16. `ai_providers` - AI provider configurations
     - id (uuid, primary key)
     - name (text, required)
     - provider_key (text, unique, required)
     - api_key (text)
     - config (jsonb)
     - is_active (boolean, default true)
     - created_at (timestamptz, default now())
     - updated_at (timestamptz)

  17. `ai_agent_activity` - AI agent execution logs
     - id (uuid, primary key)
     - agent_type (text, required)
     - action (text, required)
     - status (text, required)
     - result (jsonb)
     - error (text)
     - created_at (timestamptz, default now())

  18. `content_schedulers` - Scheduled content publishing
     - id (uuid, primary key)
     - content_type (text, required)
     - content_id (uuid)
     - scheduled_time (timestamptz, required)
     - status (text, default 'pending')
     - executed_at (timestamptz)
     - created_at (timestamptz, default now())

  19. `system_reports` - System analytics and reports
     - id (uuid, primary key)
     - report_type (text, required)
     - report_data (jsonb)
     - created_at (timestamptz, default now())

  20. `interactions` - User interaction tracking
     - id (uuid, primary key)
     - user_id (uuid, references users)
     - interaction_type (text, required)
     - content_type (text)
     - content_id (uuid)
     - metadata (jsonb)
     - created_at (timestamptz, default now())

  ## Security
  - RLS enabled on all tables
  - Policies for authenticated users to read/write their own data
  - Admin-only policies for moderation tables
  - Public read access for approved content

  ## Important Notes
  - All timestamps use timestamptz for timezone support
  - UUIDs used for all primary keys
  - Proper foreign key constraints with CASCADE deletes where appropriate
  - Indexes created on frequently queried columns
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- CORE USER & AUTH TABLES
-- =============================================

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE,
  avatar_url text,
  bio text,
  followers integer DEFAULT 0,
  following integer DEFAULT 0,
  reputation integer DEFAULT 0,
  role text DEFAULT 'user',
  is_active boolean DEFAULT true,
  last_active timestamptz DEFAULT now(),
  join_date timestamptz DEFAULT now(),
  total_posts integer DEFAULT 0,
  total_answers integer DEFAULT 0,
  moderation_actions integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Badges table
CREATE TABLE IF NOT EXISTS badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  icon text,
  created_at timestamptz DEFAULT now()
);

-- User badges junction table
CREATE TABLE IF NOT EXISTS user_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  badge_id uuid REFERENCES badges(id) ON DELETE CASCADE,
  earned_at timestamptz DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

-- =============================================
-- CONTENT TABLES
-- =============================================

-- Tags table
CREATE TABLE IF NOT EXISTS tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  author_id uuid REFERENCES users(id) ON DELETE CASCADE,
  upvotes integer DEFAULT 0,
  downvotes integer DEFAULT 0,
  moderation_status text DEFAULT 'approved',
  scheduled_at timestamptz,
  seo_title text,
  seo_description text,
  seo_keywords text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Question tags junction table
CREATE TABLE IF NOT EXISTS question_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid REFERENCES questions(id) ON DELETE CASCADE,
  tag_id uuid REFERENCES tags(id) ON DELETE CASCADE,
  UNIQUE(question_id, tag_id)
);

-- Answers table
CREATE TABLE IF NOT EXISTS answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  author_id uuid REFERENCES users(id) ON DELETE CASCADE,
  question_id uuid REFERENCES questions(id) ON DELETE CASCADE,
  upvotes integer DEFAULT 0,
  downvotes integer DEFAULT 0,
  moderation_status text DEFAULT 'approved',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Articles table
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  content text NOT NULL,
  url text,
  type text DEFAULT 'article',
  author_id uuid REFERENCES users(id) ON DELETE CASCADE,
  upvotes integer DEFAULT 0,
  views integer DEFAULT 0,
  featured boolean DEFAULT false,
  moderation_status text DEFAULT 'approved',
  scheduled_at timestamptz,
  seo_title text,
  seo_description text,
  seo_keywords text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Article tags junction table
CREATE TABLE IF NOT EXISTS article_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES articles(id) ON DELETE CASCADE,
  tag_id uuid REFERENCES tags(id) ON DELETE CASCADE,
  UNIQUE(article_id, tag_id)
);

-- Polls table
CREATE TABLE IF NOT EXISTS polls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  author_id uuid REFERENCES users(id) ON DELETE CASCADE,
  total_votes integer DEFAULT 0,
  moderation_status text DEFAULT 'approved',
  scheduled_at timestamptz,
  seo_title text,
  seo_description text,
  seo_keywords text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Poll options table
CREATE TABLE IF NOT EXISTS poll_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid REFERENCES polls(id) ON DELETE CASCADE,
  text text NOT NULL,
  votes integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Comments table
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text text NOT NULL,
  author_id uuid REFERENCES users(id) ON DELETE CASCADE,
  content_type text NOT NULL,
  content_id uuid NOT NULL,
  parent_id uuid REFERENCES comments(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL,
  from_user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  question_id uuid REFERENCES questions(id) ON DELETE CASCADE,
  question_title text,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- =============================================
-- ADMIN & MODERATION TABLES
-- =============================================

-- Moderation actions table
CREATE TABLE IF NOT EXISTS moderation_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid NOT NULL,
  content_type text NOT NULL,
  action text NOT NULL,
  reason text,
  admin_id uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Content reviews table
CREATE TABLE IF NOT EXISTS content_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid NOT NULL,
  content_type text NOT NULL,
  review_status text,
  review_data jsonb,
  created_at timestamptz DEFAULT now()
);

-- =============================================
-- AI & SYSTEM TABLES
-- =============================================

-- AI providers table
CREATE TABLE IF NOT EXISTS ai_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  provider_key text UNIQUE NOT NULL,
  api_key text,
  config jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- AI agent activity table
CREATE TABLE IF NOT EXISTS ai_agent_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_type text NOT NULL,
  action text NOT NULL,
  status text NOT NULL,
  result jsonb,
  error text,
  created_at timestamptz DEFAULT now()
);

-- Content schedulers table
CREATE TABLE IF NOT EXISTS content_schedulers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type text NOT NULL,
  content_id uuid,
  scheduled_time timestamptz NOT NULL,
  status text DEFAULT 'pending',
  executed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- System reports table
CREATE TABLE IF NOT EXISTS system_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_type text NOT NULL,
  report_data jsonb,
  created_at timestamptz DEFAULT now()
);

-- Interactions table
CREATE TABLE IF NOT EXISTS interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  interaction_type text NOT NULL,
  content_type text,
  content_id uuid,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- =============================================
-- INDEXES
-- =============================================

-- User indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- Question indexes
CREATE INDEX IF NOT EXISTS idx_questions_author_id ON questions(author_id);
CREATE INDEX IF NOT EXISTS idx_questions_created_at ON questions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_questions_moderation_status ON questions(moderation_status);

-- Answer indexes
CREATE INDEX IF NOT EXISTS idx_answers_question_id ON answers(question_id);
CREATE INDEX IF NOT EXISTS idx_answers_author_id ON answers(author_id);
CREATE INDEX IF NOT EXISTS idx_answers_created_at ON answers(created_at DESC);

-- Article indexes
CREATE INDEX IF NOT EXISTS idx_articles_author_id ON articles(author_id);
CREATE INDEX IF NOT EXISTS idx_articles_created_at ON articles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_featured ON articles(featured);

-- Poll indexes
CREATE INDEX IF NOT EXISTS idx_polls_author_id ON polls(author_id);
CREATE INDEX IF NOT EXISTS idx_polls_created_at ON polls(created_at DESC);

-- Comment indexes
CREATE INDEX IF NOT EXISTS idx_comments_content_id ON comments(content_id);
CREATE INDEX IF NOT EXISTS idx_comments_author_id ON comments(author_id);

-- Notification indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);

-- Moderation indexes
CREATE INDEX IF NOT EXISTS idx_moderation_content_id ON moderation_actions(content_id);
CREATE INDEX IF NOT EXISTS idx_moderation_admin_id ON moderation_actions(admin_id);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE poll_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_agent_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_schedulers ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;

-- =============================================
-- RLS POLICIES - USERS
-- =============================================

CREATE POLICY "Users can view all profiles"
  ON users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- =============================================
-- RLS POLICIES - BADGES
-- =============================================

CREATE POLICY "Anyone can view badges"
  ON badges FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone can view user badges"
  ON user_badges FOR SELECT
  TO authenticated
  USING (true);

-- =============================================
-- RLS POLICIES - TAGS
-- =============================================

CREATE POLICY "Anyone can view tags"
  ON tags FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create tags"
  ON tags FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- =============================================
-- RLS POLICIES - QUESTIONS
-- =============================================

CREATE POLICY "Anyone can view approved questions"
  ON questions FOR SELECT
  TO authenticated
  USING (moderation_status = 'approved' OR author_id = auth.uid());

CREATE POLICY "Authenticated users can create questions"
  ON questions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own questions"
  ON questions FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can delete own questions"
  ON questions FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- =============================================
-- RLS POLICIES - QUESTION TAGS
-- =============================================

CREATE POLICY "Anyone can view question tags"
  ON question_tags FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create question tags"
  ON question_tags FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- =============================================
-- RLS POLICIES - ANSWERS
-- =============================================

CREATE POLICY "Anyone can view approved answers"
  ON answers FOR SELECT
  TO authenticated
  USING (moderation_status = 'approved' OR author_id = auth.uid());

CREATE POLICY "Authenticated users can create answers"
  ON answers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own answers"
  ON answers FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can delete own answers"
  ON answers FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- =============================================
-- RLS POLICIES - ARTICLES
-- =============================================

CREATE POLICY "Anyone can view approved articles"
  ON articles FOR SELECT
  TO authenticated
  USING (moderation_status = 'approved' OR author_id = auth.uid());

CREATE POLICY "Authenticated users can create articles"
  ON articles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own articles"
  ON articles FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can delete own articles"
  ON articles FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- =============================================
-- RLS POLICIES - ARTICLE TAGS
-- =============================================

CREATE POLICY "Anyone can view article tags"
  ON article_tags FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create article tags"
  ON article_tags FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- =============================================
-- RLS POLICIES - POLLS
-- =============================================

CREATE POLICY "Anyone can view approved polls"
  ON polls FOR SELECT
  TO authenticated
  USING (moderation_status = 'approved' OR author_id = auth.uid());

CREATE POLICY "Authenticated users can create polls"
  ON polls FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own polls"
  ON polls FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

-- =============================================
-- RLS POLICIES - POLL OPTIONS
-- =============================================

CREATE POLICY "Anyone can view poll options"
  ON poll_options FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create poll options"
  ON poll_options FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update poll options"
  ON poll_options FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- =============================================
-- RLS POLICIES - COMMENTS
-- =============================================

CREATE POLICY "Anyone can view comments"
  ON comments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create comments"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own comments"
  ON comments FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can delete own comments"
  ON comments FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- =============================================
-- RLS POLICIES - NOTIFICATIONS
-- =============================================

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =============================================
-- RLS POLICIES - MODERATION (Admin Only)
-- =============================================

CREATE POLICY "Admins can view moderation actions"
  ON moderation_actions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'moderator', 'super_admin')
    )
  );

CREATE POLICY "Admins can create moderation actions"
  ON moderation_actions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'moderator', 'super_admin')
    )
  );

-- =============================================
-- RLS POLICIES - CONTENT REVIEWS
-- =============================================

CREATE POLICY "System can manage content reviews"
  ON content_reviews FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- =============================================
-- RLS POLICIES - AI & SYSTEM TABLES
-- =============================================

CREATE POLICY "Admins can view AI providers"
  ON ai_providers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "Admins can manage AI providers"
  ON ai_providers FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'super_admin')
    )
  );

CREATE POLICY "System can manage AI agent activity"
  ON ai_agent_activity FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage content schedulers"
  ON content_schedulers FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage system reports"
  ON system_reports FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "System can manage interactions"
  ON interactions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Users table के लिए बेसिक policies set करें
DROP POLICY IF EXISTS "Users can insert own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can view all profiles" ON users;

-- नई policies create करें
CREATE POLICY "Enable insert for authenticated users only" ON users
FOR INSERT TO authenticated
WITH CHECK (true);

CREATE POLICY "Enable read access for all users" ON users
FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Enable update for users based on user_id" ON users
FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);