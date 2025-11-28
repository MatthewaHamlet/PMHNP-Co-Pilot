import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Trophy, TrendingUp, Clock, Target, ChevronRight, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';

type SubjectBreakdown = {
  id: string;
  name: string;
  color: string;
  correct: number;
  total: number;
  percentage: number;
};

type QuestionReview = {
  id: string;
  number: number;
  isCorrect: boolean;
  userAnswer: string;
  correctAnswer: string;
  subject: string;
};

export default function TestResultsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState({
    score: 0,
    totalQuestions: 0,
    scorePercentage: 0,
    passed: false,
    passingScore: 70,
    timeSpent: 0,
    averageTimePerQuestion: 0,
  });
  const [subjectBreakdown, setSubjectBreakdown] = useState<SubjectBreakdown[]>([]);
  const [incorrectQuestions, setIncorrectQuestions] = useState<QuestionReview[]>([]);

  useEffect(() => {
    loadResults();
  }, [id]);

  const loadResults = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('Please sign in to view results');
        return;
      }

      let examId = id;
      if (!examId) {
        const { data: latestExam } = await supabase
          .from('practice_exams')
          .select('id')
          .eq('user_id', user.id)
          .order('completed_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        examId = latestExam?.id;
      }

      if (!examId) {
        setError('No exam found');
        return;
      }

      const { data: exam, error: examError } = await supabase
        .from('practice_exams')
        .select('*')
        .eq('id', examId)
        .single();

      if (examError) throw examError;

      const avgTime = exam.time_spent_seconds > 0 && exam.total_questions > 0
        ? Math.round(exam.time_spent_seconds / exam.total_questions)
        : 0;

      setResults({
        score: exam.correct_answers,
        totalQuestions: exam.total_questions,
        scorePercentage: exam.score_percentage,
        passed: exam.score_percentage >= 70,
        passingScore: 70,
        timeSpent: exam.time_spent_seconds || 0,
        averageTimePerQuestion: avgTime,
      });

      const { data: examQuestions } = await supabase
        .from('exam_questions')
        .select(`
          *,
          question:quiz_questions(
            id,
            stem,
            subject:subjects(id, name, color)
          )
        `)
        .eq('exam_id', examId);

      if (examQuestions) {
        const subjectStats: Record<string, { correct: number; total: number; name: string; color: string }> = {};
        const incorrect: QuestionReview[] = [];

        examQuestions.forEach((eq: any, index) => {
          if (eq.question?.subject) {
            const subjectId = eq.question.subject.id;
            const subjectName = eq.question.subject.name;
            const subjectColor = eq.question.subject.color || colors.primary;

            if (!subjectStats[subjectId]) {
              subjectStats[subjectId] = { correct: 0, total: 0, name: subjectName, color: subjectColor };
            }
            subjectStats[subjectId].total++;
            if (eq.is_correct) {
              subjectStats[subjectId].correct++;
            } else {
              incorrect.push({
                id: eq.question_id,
                number: eq.question_number,
                isCorrect: false,
                userAnswer: eq.selected_answer || '',
                correctAnswer: '',
                subject: subjectName,
              });
            }
          }
        });

        const breakdown: SubjectBreakdown[] = Object.entries(subjectStats).map(([id, stats]) => ({
          id,
          name: stats.name,
          color: stats.color,
          correct: stats.correct,
          total: stats.total,
          percentage: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
        }));

        setSubjectBreakdown(breakdown);
        setIncorrectQuestions(incorrect);
      }
    } catch (err) {
      console.error('Error loading results:', err);
      setError('Failed to load test results');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ marginTop: spacing.lg, color: colors.text.secondary }}>Loading results...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: colors.error, textAlign: 'center', paddingHorizontal: spacing.xl }}>{error}</Text>
          <Button label="Go Back" onPress={() => router.back()} size="md" style={{ marginTop: spacing.lg }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Test Results</Text>
        <View style={styles.placeholder} />
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            {results.passed ? (
              <Trophy size={48} color={colors.success} />
            ) : (
              <Target size={48} color={colors.warning} />
            )}
          </View>
          <Text style={styles.title}>
            {results.passed ? 'Congratulations!' : 'Keep Practicing!'}
          </Text>
          <Text style={styles.subtitle}>
            {results.passed
              ? 'You passed the practice exam'
              : 'You need more practice to reach passing score'}
          </Text>
        </View>

        <Card style={results.passed ? {...styles.scoreCard, ...styles.scoreCardPassed} : {...styles.scoreCard, ...styles.scoreCardFailed}}>
          <View style={styles.scoreMain}>
            <Text style={results.passed ? {...styles.scorePercentage, ...styles.scorePassed} : {...styles.scorePercentage, ...styles.scoreFailed}}>
              {results.scorePercentage}%
            </Text>
            <Text style={styles.scoreText}>
              {results.score} / {results.totalQuestions} correct
            </Text>
          </View>
          <View
            style={[
              styles.passedBadge,
              results.passed ? styles.passedBadgeSuccess : styles.passedBadgeFailed,
            ]}
          >
            <Text
              style={[
                styles.passedBadgeText,
                results.passed ? styles.passedBadgeTextSuccess : styles.passedBadgeTextFailed,
              ]}
            >
              {results.passed ? 'PASSED' : 'FAILED'}
            </Text>
          </View>
        </Card>

        <Card style={styles.statsCard}>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Clock size={20} color={colors.primary} />
              <Text style={styles.statValue}>{formatTime(results.timeSpent)}</Text>
              <Text style={styles.statLabel}>Total Time</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <TrendingUp size={20} color={colors.accent} />
              <Text style={styles.statValue}>{results.averageTimePerQuestion}s</Text>
              <Text style={styles.statLabel}>Avg per Question</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Target size={20} color={colors.success} />
              <Text style={styles.statValue}>{results.passingScore}%</Text>
              <Text style={styles.statLabel}>Passing Score</Text>
            </View>
          </View>
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance by Subject</Text>
          <Text style={styles.sectionSubtitle}>
            Identify your strengths and areas for improvement
          </Text>
        </View>

        {subjectBreakdown.map((subject) => (
          <Card key={subject.id} style={styles.subjectCard}>
            <View style={styles.subjectHeader}>
              <View style={styles.subjectInfo}>
                <View style={[styles.subjectDot, { backgroundColor: subject.color }]} />
                <Text style={styles.subjectName}>{subject.name}</Text>
              </View>
              <Text style={styles.subjectScore}>
                {subject.correct}/{subject.total}
              </Text>
            </View>
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${subject.percentage}%`,
                      backgroundColor: subject.color,
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.percentageText,
                  {
                    color:
                      subject.percentage >= 80
                        ? colors.success
                        : subject.percentage >= 70
                        ? colors.warning
                        : colors.error,
                  },
                ]}
              >
                {subject.percentage.toFixed(1)}%
              </Text>
            </View>
          </Card>
        ))}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Questions to Review</Text>
          <Text style={styles.sectionSubtitle}>
            {incorrectQuestions.length} questions marked for review
          </Text>
        </View>

        {incorrectQuestions.map((question) => (
          <TouchableOpacity
            key={question.id}
            activeOpacity={0.7}
            onPress={() => router.push(`/(tabs)/review?questionId=${question.id}`)}
          >
            <Card style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <View style={styles.reviewInfo}>
                  <View style={styles.reviewIconContainer}>
                    <XCircle size={20} color={colors.error} />
                  </View>
                  <View>
                    <Text style={styles.reviewQuestion}>Question {question.number}</Text>
                    <Text style={styles.reviewSubject}>{question.subject}</Text>
                  </View>
                </View>
                <ChevronRight size={20} color={colors.text.tertiary} />
              </View>
              <View style={styles.reviewAnswers}>
                <Text style={styles.reviewAnswerText}>
                  Your answer: <Text style={styles.reviewAnswerWrong}>{question.userAnswer}</Text>
                </Text>
                <Text style={styles.reviewAnswerText}>
                  Correct answer: <Text style={styles.reviewAnswerCorrect}>{question.correctAnswer}</Text>
                </Text>
              </View>
            </Card>
          </TouchableOpacity>
        ))}

        <View style={styles.actions}>
          <Button
            label="Review All Questions"
            onPress={() => router.push('/(tabs)/review')}
            variant="outline"
            size="lg"
          />
          <Button
            label="Back to Tests"
            onPress={() => router.back()}
            size="lg"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: spacing.sm,
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  placeholder: {
    width: 40,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  headerIcon: {
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  scoreCard: {
    padding: spacing.xl,
    marginBottom: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreCardPassed: {
    backgroundColor: colors.success + '10',
    borderWidth: 2,
    borderColor: colors.success,
  },
  scoreCardFailed: {
    backgroundColor: colors.error + '10',
    borderWidth: 2,
    borderColor: colors.error,
  },
  scoreMain: {
    flex: 1,
  },
  scorePercentage: {
    fontSize: 48,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  scorePassed: {
    color: colors.success,
  },
  scoreFailed: {
    color: colors.error,
  },
  scoreText: {
    fontSize: 16,
    color: colors.text.secondary,
  },
  passedBadge: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  passedBadgeSuccess: {
    backgroundColor: colors.success + '30',
  },
  passedBadgeFailed: {
    backgroundColor: colors.error + '30',
  },
  passedBadgeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  passedBadgeTextSuccess: {
    color: colors.success,
  },
  passedBadgeTextFailed: {
    color: colors.error,
  },
  statsCard: {
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: 11,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  subjectCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  subjectInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  subjectDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  subjectScore: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.sm,
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '700',
    minWidth: 50,
    textAlign: 'right',
  },
  reviewCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  reviewInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  reviewIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.error + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewQuestion: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  reviewSubject: {
    fontSize: 12,
    color: colors.text.tertiary,
  },
  reviewAnswers: {
    gap: spacing.xs,
  },
  reviewAnswerText: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  reviewAnswerWrong: {
    fontWeight: '700',
    color: colors.error,
  },
  reviewAnswerCorrect: {
    fontWeight: '700',
    color: colors.success,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
});
