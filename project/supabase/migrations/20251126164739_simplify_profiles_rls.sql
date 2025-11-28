/*
  # Simplify Profiles RLS Policies

  1. Changes
    - Remove complex admin policies that cause recursion
    - Use simple, straightforward policies
    - Allow service role for admin operations

  2. Security
    - Users can read and update their own profile
    - Profile creation allowed for authenticated users
*/

-- Drop the problematic admin policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;

-- Update the user update policy to be simpler
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
