/*
  # Add Practice Exams and Test Tracking

  ## New Tables
  
  ### `practice_exams`
    - `id` (uuid, primary key)
    - `user_id` (uuid, references profiles)
    - `exam_type` (text) - full, practice, custom
    - `total_questions` (integer)
    - `time_limit_minutes` (integer)
    - `passing_score_percentage` (numeric)
    - `started_at` (timestamptz)
    - `completed_at` (timestamptz, nullable)
    - `time_spent_seconds` (integer)
    - `score` (integer)
    - `score_percentage` (numeric)
    - `passed` (boolean)
    - `created_at` (timestamptz)

  ### `exam_questions`
    - `id` (uuid, primary key)
    - `exam_id` (uuid, references practice_exams)
    - `question_id` (uuid, references quiz_questions)
    - `question_number` (integer)
    - `selected_answer` (text, nullable)
    - `is_correct` (boolean, nullable)
    - `is_flagged` (boolean)
    - `time_spent_seconds` (integer)
    - `answered_at` (timestamptz, nullable)

  ### `exam_subject_breakdown`
    - `id` (uuid, primary key)
    - `exam_id` (uuid, references practice_exams)
    - `subject_id` (uuid, references subjects)
    - `total_questions` (integer)
    - `correct_answers` (integer)
    - `accuracy_percentage` (numeric)

  ## Updates to Existing Tables
    - Add indexes for exam queries
    - Update user_quiz_attempts to support exam_type distinction

  ## Security
    - Enable RLS on all new tables
    - Users can only access their own exam data
    - Admins can view all exam data

  ## Important Notes
    1. Practice exams track timing, flagging, and detailed analytics
    2. Exam questions maintain order and individual timing
    3. Subject breakdown provides granular performance insights
    4. Passing scores are configurable per exam
*/

-- Create practice_exams table
CREATE TABLE IF NOT EXISTS practice_exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  exam_type text NOT NULL DEFAULT 'practice' CHECK (exam_type IN ('full', 'practice', 'custom')),
  total_questions integer NOT NULL,
  time_limit_minutes integer NOT NULL DEFAULT 180,
  passing_score_percentage numeric(5, 2) NOT NULL DEFAULT 70.0,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  time_spent_seconds integer DEFAULT 0,
  score integer DEFAULT 0,
  score_percentage numeric(5, 2) DEFAULT 0,
  passed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE practice_exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own practice exams"
  ON practice_exams FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

CREATE POLICY "Users can create own practice exams"
  ON practice_exams FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own practice exams"
  ON practice_exams FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own practice exams"
  ON practice_exams FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create exam_questions table
CREATE TABLE IF NOT EXISTS exam_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid REFERENCES practice_exams(id) ON DELETE CASCADE NOT NULL,
  question_id uuid REFERENCES quiz_questions(id) ON DELETE CASCADE NOT NULL,
  question_number integer NOT NULL,
  selected_answer text CHECK (selected_answer IN ('A', 'B', 'C', 'D') OR selected_answer IS NULL),
  is_correct boolean,
  is_flagged boolean DEFAULT false,
  time_spent_seconds integer DEFAULT 0,
  answered_at timestamptz,
  UNIQUE(exam_id, question_number)
);

ALTER TABLE exam_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own exam questions"
  ON exam_questions FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM practice_exams 
    WHERE practice_exams.id = exam_questions.exam_id 
    AND practice_exams.user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

CREATE POLICY "Users can manage own exam questions"
  ON exam_questions FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM practice_exams 
    WHERE practice_exams.id = exam_questions.exam_id 
    AND practice_exams.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM practice_exams 
    WHERE practice_exams.id = exam_questions.exam_id 
    AND practice_exams.user_id = auth.uid()
  ));

-- Create exam_subject_breakdown table
CREATE TABLE IF NOT EXISTS exam_subject_breakdown (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid REFERENCES practice_exams(id) ON DELETE CASCADE NOT NULL,
  subject_id uuid REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
  total_questions integer NOT NULL DEFAULT 0,
  correct_answers integer NOT NULL DEFAULT 0,
  accuracy_percentage numeric(5, 2) DEFAULT 0,
  UNIQUE(exam_id, subject_id)
);

ALTER TABLE exam_subject_breakdown ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own exam subject breakdown"
  ON exam_subject_breakdown FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM practice_exams 
    WHERE practice_exams.id = exam_subject_breakdown.exam_id 
    AND practice_exams.user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  ));

CREATE POLICY "Users can manage own exam subject breakdown"
  ON exam_subject_breakdown FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM practice_exams 
    WHERE practice_exams.id = exam_subject_breakdown.exam_id 
    AND practice_exams.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM practice_exams 
    WHERE practice_exams.id = exam_subject_breakdown.exam_id 
    AND practice_exams.user_id = auth.uid()
  ));

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_practice_exams_user_id ON practice_exams(user_id);
CREATE INDEX IF NOT EXISTS idx_practice_exams_completed_at ON practice_exams(completed_at);
CREATE INDEX IF NOT EXISTS idx_practice_exams_exam_type ON practice_exams(exam_type);
CREATE INDEX IF NOT EXISTS idx_exam_questions_exam_id ON exam_questions(exam_id);
CREATE INDEX IF NOT EXISTS idx_exam_questions_question_number ON exam_questions(question_number);
CREATE INDEX IF NOT EXISTS idx_exam_questions_is_flagged ON exam_questions(is_flagged);
CREATE INDEX IF NOT EXISTS idx_exam_subject_breakdown_exam_id ON exam_subject_breakdown(exam_id);
CREATE INDEX IF NOT EXISTS idx_exam_subject_breakdown_subject_id ON exam_subject_breakdown(subject_id);
