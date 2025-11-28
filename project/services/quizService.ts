import { supabase } from '@/lib/supabase';

export type QuizQuestion = {
  id: string;
  subject_id: string;
  stem: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  rationale_a: string;
  rationale_b: string;
  rationale_c: string;
  rationale_d: string;
  difficulty?: string;
  subject?: {
    id: string;
    name: string;
    color?: string;
  };
};

export type QuizAttempt = {
  id: string;
  user_id: string;
  quiz_type: string;
  total_questions: number;
  correct_answers: number;
  score_percentage: number;
  started_at: string;
  completed_at?: string;
};

export async function getRandomQuestions(count: number = 10, subjectId?: string) {
  try {
    let query = supabase
      .from('quiz_questions')
      .select(`
        *,
        subject:subjects(id, name, color)
      `);

    if (subjectId) {
      query = query.eq('subject_id', subjectId);
    }

    const { data, error } = await query.limit(count);

    if (error) throw error;
    return data as QuizQuestion[];
  } catch (error) {
    console.error('Error fetching questions:', error);
    throw error;
  }
}

export async function startQuizAttempt(userId: string, quizType: string = 'practice', totalQuestions: number) {
  try {
    const { data, error } = await supabase
      .from('user_quiz_attempts')
      .insert({
        user_id: userId,
        quiz_type: quizType,
        total_questions: totalQuestions,
        correct_answers: 0,
        score_percentage: 0,
      })
      .select()
      .single();

    if (error) throw error;
    return data as QuizAttempt;
  } catch (error) {
    console.error('Error starting quiz attempt:', error);
    throw error;
  }
}

export async function submitQuestionResponse(
  userId: string,
  questionId: string,
  subjectId: string,
  selectedAnswer: string,
  correctAnswer: string,
  quizAttemptId?: string
) {
  try {
    const isCorrect = selectedAnswer === correctAnswer;

    const { data, error } = await supabase
      .from('user_question_responses')
      .insert({
        user_id: userId,
        question_id: questionId,
        subject_id: subjectId,
        quiz_attempt_id: quizAttemptId,
        selected_answer: selectedAnswer,
        is_correct: isCorrect,
        time_spent_seconds: 0,
      })
      .select()
      .single();

    if (error) throw error;

    await updateSubjectStats(userId, subjectId, isCorrect);

    return data;
  } catch (error) {
    console.error('Error submitting response:', error);
    throw error;
  }
}

export async function updateSubjectStats(userId: string, subjectId: string, isCorrect: boolean) {
  try {
    const { data: existing } = await supabase
      .from('user_subject_stats')
      .select('*')
      .eq('user_id', userId)
      .eq('subject_id', subjectId)
      .maybeSingle();

    if (existing) {
      const newTotal = existing.total_questions_answered + 1;
      const newCorrect = existing.correct_answers + (isCorrect ? 1 : 0);
      const newAccuracy = (newCorrect / newTotal) * 100;

      await supabase
        .from('user_subject_stats')
        .update({
          total_questions_answered: newTotal,
          correct_answers: newCorrect,
          accuracy_percentage: newAccuracy,
          last_practiced_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id);
    } else {
      await supabase.from('user_subject_stats').insert({
        user_id: userId,
        subject_id: subjectId,
        total_questions_answered: 1,
        correct_answers: isCorrect ? 1 : 0,
        accuracy_percentage: isCorrect ? 100 : 0,
        last_practiced_at: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error('Error updating subject stats:', error);
  }
}

export async function completeQuizAttempt(attemptId: string, correctAnswers: number, totalQuestions: number) {
  try {
    const scorePercentage = (correctAnswers / totalQuestions) * 100;

    const { data, error } = await supabase
      .from('user_quiz_attempts')
      .update({
        correct_answers: correctAnswers,
        score_percentage: scorePercentage,
        completed_at: new Date().toISOString(),
      })
      .eq('id', attemptId)
      .select()
      .single();

    if (error) throw error;
    return data as QuizAttempt;
  } catch (error) {
    console.error('Error completing quiz attempt:', error);
    throw error;
  }
}

export async function getUserQuizHistory(userId: string, limit: number = 10) {
  try {
    const { data, error } = await supabase
      .from('user_quiz_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('started_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data as QuizAttempt[];
  } catch (error) {
    console.error('Error fetching quiz history:', error);
    throw error;
  }
}

export async function getUserSubjectStats(userId: string) {
  try {
    const { data, error } = await supabase
      .from('user_subject_stats')
      .select(`
        *,
        subject:subjects(id, name, color)
      `)
      .eq('user_id', userId)
      .order('last_practiced_at', { ascending: false });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching subject stats:', error);
    throw error;
  }
}
