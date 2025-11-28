/*
  # Add Subjects and User Performance Tracking

  ## New Tables
  
  ### `subjects`
    - `id` (uuid, primary key)
    - `name` (text) - subject name (e.g., Pharmacology, Psychotherapy, etc.)
    - `description` (text, nullable)
    - `icon` (text, nullable) - icon identifier
    - `color` (text, nullable) - hex color for UI
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)

  ### `quiz_questions`
    - `id` (uuid, primary key)
    - `subject_id` (uuid, references subjects)
    - `stem` (text) - the question text
    - `option_a` (text)
    - `option_b` (text)
    - `option_c` (text)
    - `option_d` (text)
    - `correct_answer` (text) - A, B, C, or D
    - `rationale_a` (text)
    - `rationale_b` (text)
    - `rationale_c` (text)
    - `rationale_d` (text)
    - `difficulty` (text) - easy, medium, hard
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)

  ### `user_quiz_attempts`
    - `id` (uuid, primary key)
    - `user_id` (uuid, references profiles)
    - `quiz_type` (text) - practice, custom, full
    - `total_questions` (integer)
    - `correct_answers` (integer)
    - `score_percentage` (numeric)
    - `started_at` (timestamptz)
    - `completed_at` (timestamptz, nullable)
    - `created_at` (timestamptz)

  ### `user_question_responses`
    - `id` (uuid, primary key)
    - `user_id` (uuid, references profiles)
    - `question_id` (uuid, references quiz_questions)
    - `subject_id` (uuid, references subjects)
    - `quiz_attempt_id` (uuid, references user_quiz_attempts)
    - `selected_answer` (text) - A, B, C, or D
    - `is_correct` (boolean)
    - `time_spent_seconds` (integer)
    - `created_at` (timestamptz)

  ### `user_subject_stats`
    - `id` (uuid, primary key)
    - `user_id` (uuid, references profiles)
    - `subject_id` (uuid, references subjects)
    - `total_questions_answered` (integer)
    - `correct_answers` (integer)
    - `accuracy_percentage` (numeric)
    - `last_practiced_at` (timestamptz)
    - `updated_at` (timestamptz)

  ## Security
    - Enable RLS on all new tables
    - Users can view and create their own quiz attempts and responses
    - Users can view their own subject statistics
    - Admins can manage all records
    - Subjects and questions are readable by all authenticated users

  ## Important Notes
    1. User performance is tracked per subject for targeted practice
    2. Quiz attempts link to individual question responses
    3. Subject stats are aggregated from user responses
    4. Indexes optimize query performance for reporting
*/

-- Create subjects table
CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  icon text,
  color text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view subjects"
  ON subjects FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage subjects"
  ON subjects FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

-- Create quiz_questions table
CREATE TABLE IF NOT EXISTS quiz_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
  stem text NOT NULL,
  option_a text NOT NULL,
  option_b text NOT NULL,
  option_c text NOT NULL,
  option_d text NOT NULL,
  correct_answer text NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
  rationale_a text NOT NULL,
  rationale_b text NOT NULL,
  rationale_c text NOT NULL,
  rationale_d text NOT NULL,
  difficulty text DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view quiz questions"
  ON quiz_questions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage quiz questions"
  ON quiz_questions FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

-- Create user_quiz_attempts table
CREATE TABLE IF NOT EXISTS user_quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  quiz_type text NOT NULL DEFAULT 'practice',
  total_questions integer NOT NULL DEFAULT 0,
  correct_answers integer NOT NULL DEFAULT 0,
  score_percentage numeric(5, 2) DEFAULT 0,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE user_quiz_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own quiz attempts"
  ON user_quiz_attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

CREATE POLICY "Users can create own quiz attempts"
  ON user_quiz_attempts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own quiz attempts"
  ON user_quiz_attempts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create user_question_responses table
CREATE TABLE IF NOT EXISTS user_question_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  question_id uuid REFERENCES quiz_questions(id) ON DELETE CASCADE NOT NULL,
  subject_id uuid REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
  quiz_attempt_id uuid REFERENCES user_quiz_attempts(id) ON DELETE CASCADE,
  selected_answer text NOT NULL CHECK (selected_answer IN ('A', 'B', 'C', 'D')),
  is_correct boolean NOT NULL DEFAULT false,
  time_spent_seconds integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE user_question_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own responses"
  ON user_question_responses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

CREATE POLICY "Users can create own responses"
  ON user_question_responses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create user_subject_stats table
CREATE TABLE IF NOT EXISTS user_subject_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  subject_id uuid REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
  total_questions_answered integer NOT NULL DEFAULT 0,
  correct_answers integer NOT NULL DEFAULT 0,
  accuracy_percentage numeric(5, 2) DEFAULT 0,
  last_practiced_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, subject_id)
);

ALTER TABLE user_subject_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subject stats"
  ON user_subject_stats FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

CREATE POLICY "Users can manage own subject stats"
  ON user_subject_stats FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_quiz_questions_subject_id ON quiz_questions(subject_id);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_difficulty ON quiz_questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_user_quiz_attempts_user_id ON user_quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_user_quiz_attempts_completed ON user_quiz_attempts(completed_at);
CREATE INDEX IF NOT EXISTS idx_user_question_responses_user_id ON user_question_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_user_question_responses_subject_id ON user_question_responses(subject_id);
CREATE INDEX IF NOT EXISTS idx_user_question_responses_quiz_attempt ON user_question_responses(quiz_attempt_id);
CREATE INDEX IF NOT EXISTS idx_user_subject_stats_user_id ON user_subject_stats(user_id);

-- Insert sample subjects
INSERT INTO subjects (name, description, color) VALUES
  ('Pharmacology', 'Psychiatric medications, mechanisms of action, and side effects', '#6B8E7F'),
  ('Psychotherapy', 'Therapeutic approaches and interventions', '#E8865F'),
  ('Diagnostic Criteria', 'DSM-5 criteria and differential diagnosis', '#A8D5BA'),
  ('Neurobiology', 'Brain structure, function, and neurochemistry', '#D4A574'),
  ('Clinical Assessment', 'Patient evaluation and mental status examination', '#D17B6E'),
  ('Ethics & Law', 'Professional ethics, legal issues, and patient rights', '#8A9BA8')
ON CONFLICT (name) DO NOTHING;
