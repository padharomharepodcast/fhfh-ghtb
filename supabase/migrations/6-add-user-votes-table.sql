-- Add user_votes table to track voting
-- This prevents users from voting multiple times on the same content

CREATE TABLE IF NOT EXISTS user_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  content_id uuid NOT NULL,
  content_type text NOT NULL, -- 'questions', 'articles', 'answers'
  vote_type text NOT NULL CHECK (vote_type IN ('upvote', 'downvote')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, content_id, content_type) -- Prevent duplicate votes
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_user_votes_user_content ON user_votes(user_id, content_id, content_type);
CREATE INDEX IF NOT EXISTS idx_user_votes_content ON user_votes(content_id, content_type);

-- Enable RLS
ALTER TABLE user_votes ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_votes
CREATE POLICY "Users can view their own votes"
  ON user_votes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own votes"
  ON user_votes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own votes"
  ON user_votes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own votes"
  ON user_votes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);