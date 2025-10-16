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