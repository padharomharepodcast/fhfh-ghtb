-- Create user_follows table with proper constraints to prevent self-following
-- This migration adds a proper relationship table for user follows/followers

-- Create user_follows table
CREATE TABLE IF NOT EXISTS user_follows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  followed_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  
  -- Prevent users from following themselves
  CONSTRAINT prevent_self_follow CHECK (follower_id != followed_id),
  
  -- Prevent duplicate follows (unique combination)
  CONSTRAINT unique_follow_relationship UNIQUE (follower_id, followed_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_follows_follower_id ON user_follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_user_follows_followed_id ON user_follows(followed_id);
CREATE INDEX IF NOT EXISTS idx_user_follows_created_at ON user_follows(created_at DESC);

-- Add RLS policies for user_follows table
ALTER TABLE user_follows ENABLE ROW LEVEL SECURITY;

-- Allow users to see their own follow relationships
CREATE POLICY "Users can view own follow relationships"
  ON user_follows FOR SELECT
  TO authenticated
  USING (
    follower_id = auth.uid() OR followed_id = auth.uid()
  );

-- Allow users to create follow relationships (but not self-follows due to CHECK constraint)
CREATE POLICY "Users can create follow relationships"
  ON user_follows FOR INSERT
  TO authenticated
  WITH CHECK (
    follower_id = auth.uid() AND follower_id != followed_id
  );

-- Allow users to delete their own follow relationships
CREATE POLICY "Users can delete own follow relationships"
  ON user_follows FOR DELETE
  TO authenticated
  USING (follower_id = auth.uid());

-- Allow public to view follow counts (for follower/following counts)
CREATE POLICY "Public can view follow counts"
  ON user_follows FOR SELECT
  TO public
  USING (true);

-- Create function to get follower count
CREATE OR REPLACE FUNCTION get_follower_count(user_id uuid)
RETURNS integer AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)::integer
    FROM user_follows
    WHERE followed_id = user_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get following count
CREATE OR REPLACE FUNCTION get_following_count(user_id uuid)
RETURNS integer AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)::integer
    FROM user_follows
    WHERE follower_id = user_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user A follows user B
CREATE OR REPLACE FUNCTION is_following(follower_id uuid, followed_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM user_follows
    WHERE user_follows.follower_id = $1 AND user_follows.followed_id = $2
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update existing users table to make follower/following counts computed
-- Note: We'll keep the columns for now but they should be computed from user_follows table
COMMENT ON COLUMN users.followers IS 'Computed from user_follows table - use get_follower_count() function';
COMMENT ON COLUMN users.following IS 'Computed from user_follows table - use get_following_count() function';