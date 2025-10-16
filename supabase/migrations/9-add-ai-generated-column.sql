-- Add is_ai_generated column to users table for tracking AI-generated users

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS is_ai_generated boolean DEFAULT false;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_users_is_ai_generated ON users(is_ai_generated);

-- Add comment
COMMENT ON COLUMN users.is_ai_generated IS 'Indicates if this user was created by the AI system for content generation and engagement simulation';