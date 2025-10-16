-- Fix AI Providers RLS policies to allow authenticated users to manage providers
-- This is for development purposes - in production, you might want more restrictive policies

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Admins can view AI providers" ON ai_providers;
DROP POLICY IF EXISTS "Admins can manage AI providers" ON ai_providers;

-- Create more permissive policies for development
CREATE POLICY "Authenticated users can view AI providers"
  ON ai_providers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create AI providers"
  ON ai_providers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update AI providers"
  ON ai_providers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete AI providers"
  ON ai_providers FOR DELETE
  TO authenticated
  USING (true);

-- Alternative: If you want to keep admin-only access, uncomment the following
-- and make sure your user has the admin role in the users table

/*
-- Update the existing user to have admin role (replace with your actual user ID)
-- You can get your user ID from auth.users table or by checking auth.uid()
UPDATE users 
SET role = 'admin' 
WHERE id = auth.uid();

-- Keep the original admin-only policies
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
*/

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Admins can view AI providers" ON ai_providers;
DROP POLICY IF EXISTS "Admins can manage AI providers" ON ai_providers;

-- Create permissive policies for development
CREATE POLICY "Allow authenticated users to view AI providers"
  ON ai_providers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to create AI providers"
  ON ai_providers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update AI providers"
  ON ai_providers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete AI providers"
  ON ai_providers FOR DELETE
  TO authenticated
  USING (true);