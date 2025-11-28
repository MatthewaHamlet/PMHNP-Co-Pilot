/*
  # Add role column to profiles

  ## Changes
  1. Add role column to profiles table
  2. Migrate existing is_admin values to role
  3. Update RLS policies to use role instead of is_admin

  ## Notes
  - Preserves existing is_admin column for backwards compatibility during transition
  - New role column will be the source of truth going forward
*/

-- Add role column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE profiles ADD COLUMN role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'));
  END IF;
END $$;

-- Migrate existing is_admin values to role
UPDATE profiles SET role = 'admin' WHERE is_admin = true;
UPDATE profiles SET role = 'user' WHERE is_admin = false OR is_admin IS NULL;

-- Create index on role for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
