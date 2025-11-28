/*
  # Add Subscriptions, Revenue, Error Reports, and Question Comments

  ## New Tables
  
  ### `subscriptions`
    - `id` (uuid, primary key)
    - `user_id` (uuid, references profiles)
    - `status` (text) - active, cancelled, expired
    - `plan` (text) - monthly, yearly
    - `amount` (numeric) - subscription price
    - `currency` (text) - USD, EUR, etc.
    - `start_date` (timestamptz)
    - `end_date` (timestamptz)
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)

  ### `revenue_transactions`
    - `id` (uuid, primary key)
    - `subscription_id` (uuid, references subscriptions)
    - `user_id` (uuid, references profiles)
    - `amount` (numeric)
    - `currency` (text)
    - `transaction_type` (text) - subscription, renewal, refund
    - `transaction_date` (timestamptz)
    - `created_at` (timestamptz)

  ### `error_reports`
    - `id` (uuid, primary key)
    - `user_id` (uuid, references profiles)
    - `error_type` (text) - bug, crash, ui_issue, other
    - `title` (text)
    - `description` (text)
    - `screen` (text) - which screen the error occurred on
    - `status` (text) - new, in_progress, resolved, closed
    - `admin_notes` (text, nullable)
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)

  ### `question_comments`
    - `id` (uuid, primary key)
    - `question_id` (uuid) - reference to quiz question
    - `user_id` (uuid, references profiles)
    - `comment` (text)
    - `status` (text) - pending, reviewed, resolved
    - `admin_response` (text, nullable)
    - `admin_id` (uuid, nullable, references profiles)
    - `responded_at` (timestamptz, nullable)
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)

  ## Security
    - Enable RLS on all new tables
    - Users can view their own subscriptions, transactions, error reports, and comments
    - Users can create error reports and question comments
    - Admins can view and manage all records
    - Admins can respond to question comments and error reports

  ## Important Notes
    1. All tables use RLS to ensure data security
    2. Timestamps use `timestamptz` for timezone awareness
    3. Foreign keys maintain data integrity
    4. Admin actions are tracked with admin_id
*/

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  status text NOT NULL CHECK (status IN ('active', 'cancelled', 'expired')),
  plan text NOT NULL CHECK (plan IN ('monthly', 'yearly')),
  amount numeric(10, 2) NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  start_date timestamptz NOT NULL DEFAULT now(),
  end_date timestamptz NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscriptions"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

CREATE POLICY "Admins can manage subscriptions"
  ON subscriptions FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

-- Create revenue_transactions table
CREATE TABLE IF NOT EXISTS revenue_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id uuid REFERENCES subscriptions(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  amount numeric(10, 2) NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  transaction_type text NOT NULL CHECK (transaction_type IN ('subscription', 'renewal', 'refund')),
  transaction_date timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE revenue_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON revenue_transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

CREATE POLICY "Admins can manage transactions"
  ON revenue_transactions FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

-- Create error_reports table
CREATE TABLE IF NOT EXISTS error_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  error_type text NOT NULL CHECK (error_type IN ('bug', 'crash', 'ui_issue', 'other')),
  title text NOT NULL,
  description text NOT NULL,
  screen text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved', 'closed')),
  admin_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE error_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own error reports"
  ON error_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

CREATE POLICY "Users can create error reports"
  ON error_reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage error reports"
  ON error_reports FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

-- Create question_comments table
CREATE TABLE IF NOT EXISTS question_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  comment text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
  admin_response text,
  admin_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  responded_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE question_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own comments"
  ON question_comments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

CREATE POLICY "Users can create comments"
  ON question_comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
  ON question_comments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all comments"
  ON question_comments FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_revenue_transactions_user_id ON revenue_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_revenue_transactions_date ON revenue_transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_error_reports_user_id ON error_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_error_reports_status ON error_reports(status);
CREATE INDEX IF NOT EXISTS idx_question_comments_question_id ON question_comments(question_id);
CREATE INDEX IF NOT EXISTS idx_question_comments_user_id ON question_comments(user_id);
CREATE INDEX IF NOT EXISTS idx_question_comments_status ON question_comments(status);
