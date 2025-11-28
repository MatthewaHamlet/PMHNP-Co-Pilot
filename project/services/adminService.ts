import { supabase } from '@/lib/supabase';

export type AdminQuestion = {
  id?: string;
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
  created_at?: string;
};

export type AdminUser = {
  id: string;
  email: string;
  full_name?: string;
  role: 'user' | 'admin';
  created_at: string;
  updated_at: string;
};

export async function getAllQuestions(searchQuery?: string) {
  try {
    let query = supabase
      .from('quiz_questions')
      .select(`
        *,
        subject:subjects(id, name, color)
      `)
      .order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    if (searchQuery) {
      return data.filter(
        (q: any) =>
          q.stem.toLowerCase().includes(searchQuery.toLowerCase()) ||
          q.subject?.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return data;
  } catch (error) {
    console.error('Error fetching questions:', error);
    throw error;
  }
}

export async function createQuestion(question: AdminQuestion) {
  try {
    const { data, error } = await supabase
      .from('quiz_questions')
      .insert(question)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating question:', error);
    throw error;
  }
}

export async function updateQuestion(id: string, question: Partial<AdminQuestion>) {
  try {
    const { data, error } = await supabase
      .from('quiz_questions')
      .update(question)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating question:', error);
    throw error;
  }
}

export async function deleteQuestion(id: string) {
  try {
    const { error } = await supabase.from('quiz_questions').delete().eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting question:', error);
    throw error;
  }
}

export async function getAllUsers(searchQuery?: string) {
  try {
    let query = supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    if (searchQuery) {
      return data.filter(
        (u: any) =>
          u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return data as AdminUser[];
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
}

export async function getUserStats(userId: string) {
  try {
    const { data: attempts, error: attemptsError } = await supabase
      .from('user_quiz_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('started_at', { ascending: false });

    if (attemptsError) throw attemptsError;

    const { data: responses, error: responsesError } = await supabase
      .from('user_question_responses')
      .select('*')
      .eq('user_id', userId);

    if (responsesError) throw responsesError;

    const totalQuestions = responses?.length || 0;
    const correctAnswers = responses?.filter((r: any) => r.is_correct).length || 0;
    const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

    return {
      attempts: attempts || [],
      totalQuestions,
      correctAnswers,
      accuracy,
    };
  } catch (error) {
    console.error('Error fetching user stats:', error);
    throw error;
  }
}

export async function updateUserRole(userId: string, role: 'user' | 'admin') {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({ role, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
}

export async function getRevenueStats() {
  try {
    const { data: transactions, error } = await supabase
      .from('revenue_transactions')
      .select(`
        *,
        profile:profiles(email, full_name)
      `)
      .order('transaction_date', { ascending: false });

    if (error) throw error;

    const totalRevenue = transactions?.reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0) || 0;
    const monthlyRevenue = transactions?.filter((t: any) => {
      const date = new Date(t.transaction_date);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0) || 0;

    return {
      totalRevenue,
      monthlyRevenue,
      transactions: transactions || [],
    };
  } catch (error) {
    console.error('Error fetching revenue stats:', error);
    throw error;
  }
}

export async function getSubscriptionStats() {
  try {
    const { data: subscriptions, error } = await supabase
      .from('subscriptions')
      .select(`
        *,
        profile:profiles(email, full_name)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const active = subscriptions?.filter((s: any) => s.status === 'active').length || 0;
    const cancelled = subscriptions?.filter((s: any) => s.status === 'cancelled').length || 0;
    const expired = subscriptions?.filter((s: any) => s.status === 'expired').length || 0;

    return {
      active,
      cancelled,
      expired,
      subscriptions: subscriptions || [],
    };
  } catch (error) {
    console.error('Error fetching subscription stats:', error);
    throw error;
  }
}

export async function getErrorReports() {
  try {
    const { data, error } = await supabase
      .from('error_reports')
      .select(`
        *,
        profile:profiles(email, full_name)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching error reports:', error);
    throw error;
  }
}

export async function updateErrorReportStatus(
  reportId: string,
  status: 'new' | 'in_progress' | 'resolved' | 'closed',
  adminNotes?: string
) {
  try {
    const { data, error } = await supabase
      .from('error_reports')
      .update({
        status,
        admin_notes: adminNotes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', reportId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating error report:', error);
    throw error;
  }
}

export async function getQuestionComments() {
  try {
    const { data, error } = await supabase
      .from('question_comments')
      .select(`
        *,
        user:profiles!question_comments_user_id_fkey(email, full_name),
        admin:profiles!question_comments_admin_id_fkey(email, full_name)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching question comments:', error);
    throw error;
  }
}

export async function respondToComment(commentId: string, adminId: string, response: string) {
  try {
    const { data, error } = await supabase
      .from('question_comments')
      .update({
        admin_response: response,
        admin_id: adminId,
        status: 'reviewed',
        responded_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', commentId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error responding to comment:', error);
    throw error;
  }
}
