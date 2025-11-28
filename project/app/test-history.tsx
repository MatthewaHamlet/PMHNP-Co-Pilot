import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { TrendingUp, TrendingDown, ChevronRight, Calendar, ArrowLeft } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';

type TestHistory = {
  id: string;
  date: string;
  score: number;
  scorePercentage: number;
  passed: boolean;
  totalQuestions: number;
  timeSpent: number;
};

export default function TestHistoryScreen() {
  const router = useRouter();
  const [tests, setTests] = useState<TestHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalTests: 0,
    averageScore: 0,
    highestScore: 0,
    lowestScore: 0,
    passRate: 0,
    improvement: 0,
  });

  useEffect(() => {
    loadTestHistory();
  }, []);

  const loadTestHistory = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('Please sign in to view test history');
        return;
      }

      const { data: exams, error: examsError } = await supabase
        .from('practice_exams')
        .select('*')
        .eq('user_id', user.id)
        .not('completed_at', 'is', null)
        .order('completed_at', { ascending: false });

      if (examsError) throw examsError;

      if (!exams || exams.length === 0) {
        setTests([]);
        setLoading(false);
        return;
      }

      const formattedTests: TestHistory[] = exams.map(exam => ({
        id: exam.id,
        date: exam.completed_at || exam.started_at,
        score: exam.correct_answers,
        scorePercentage: exam.score_percentage,
        passed: exam.score_percentage >= 70,
        totalQuestions: exam.total_questions,
        timeSpent: exam.time_spent_seconds || 0,
      }));

      setTests(formattedTests);
      calculateStats(formattedTests);
    } catch (err) {
      console.error('Error loading test history:', err);
      setError('Failed to load test history');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (testData: TestHistory[]) => {
    if (testData.length === 0) return;

    const passedTests = testData.filter((t) => t.passed).length;
    const scores = testData.map((t) => t.scorePercentage);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const recentCount = Math.min(3, testData.length);
    const olderCount = Math.min(3, testData.length - recentCount);
    const recentAvg = olderCount > 0 ? scores.slice(0, recentCount).reduce((a, b) => a + b, 0) / recentCount : avgScore;
    const olderAvg = olderCount > 0 ? scores.slice(recentCount, recentCount + olderCount).reduce((a, b) => a + b, 0) / olderCount : avgScore;

    setStats({
      totalTests: testData.length,
      averageScore: Math.round(avgScore * 10) / 10,
      highestScore: Math.max(...scores),
      lowestScore: Math.min(...scores),
      passRate: Math.round((passedTests / testData.length) * 100),
      improvement: Math.round((recentAvg - olderAvg) * 10) / 10,
    });
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ marginTop: spacing.lg, color: colors.text.secondary }}>Loading test history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: colors.error, textAlign: 'center', paddingHorizontal: spacing.xl }}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (tests.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>Test History</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: colors.text.secondary, textAlign: 'center', paddingHorizontal: spacing.xl }}>No completed tests yet. Start taking practice exams to see your history here!</Text>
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
        <Text style={styles.topBarTitle}>Test History</Text>
        <View style={styles.placeholder} />
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.subtitle}>Track your progress over time</Text>
        </View>

        <Card style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.totalTests}</Text>
              <Text style={styles.statLabel}>Total Tests</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.averageScore}%</Text>
              <Text style={styles.statLabel}>Average Score</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.passRate}%</Text>
              <Text style={styles.statLabel}>Pass Rate</Text>
            </View>
          </View>
        </Card>

        <Card style={styles.trendCard}>
          <View style={styles.trendHeader}>
            <Text style={styles.trendTitle}>Score Trend</Text>
            <View style={styles.trendBadge}>
              {stats.improvement >= 0 ? (
                <>
                  <TrendingUp size={16} color={colors.success} />
                  <Text style={[styles.trendText, styles.trendPositive]}>
                    +{stats.improvement}%
                  </Text>
                </>
              ) : (
                <>
                  <TrendingDown size={16} color={colors.error} />
                  <Text style={[styles.trendText, styles.trendNegative]}>
                    {stats.improvement}%
                  </Text>
                </>
              )}
            </View>
          </View>
          <Text style={styles.trendDescription}>
            {stats.improvement >= 0
              ? 'Your scores are improving! Keep up the great work.'
              : 'Focus on your weak areas to improve your scores.'}
          </Text>
        </Card>

        <Card style={styles.rangeCard}>
          <View style={styles.rangeRow}>
            <View style={styles.rangeItem}>
              <Text style={styles.rangeLabel}>Highest Score</Text>
              <Text style={[styles.rangeValue, { color: colors.success }]}>
                {stats.highestScore}%
              </Text>
            </View>
            <View style={styles.rangeItem}>
              <Text style={styles.rangeLabel}>Lowest Score</Text>
              <Text style={[styles.rangeValue, { color: colors.error }]}>
                {stats.lowestScore}%
              </Text>
            </View>
          </View>
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Tests</Text>
          <Text style={styles.sectionSubtitle}>{tests.length} practice exams completed</Text>
        </View>

        {tests.map((test, index) => (
          <TouchableOpacity
            key={test.id}
            activeOpacity={0.7}
            onPress={() => router.push(`/test-results?id=${test.id}`)}
          >
            <Card style={styles.testCard}>
              <View style={styles.testHeader}>
                <View style={styles.testInfo}>
                  <View style={styles.testIconContainer}>
                    <Calendar size={20} color={colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.testDate}>
                      {new Date(test.date).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                    <Text style={styles.testDetails}>
                      {test.totalQuestions} questions • {formatTime(test.timeSpent)}
                    </Text>
                  </View>
                </View>
                <ChevronRight size={20} color={colors.text.tertiary} />
              </View>

              <View style={styles.testScore}>
                <View style={styles.scoreInfo}>
                  <Text
                    style={[
                      styles.scorePercentage,
                      test.passed ? styles.scorePassed : styles.scoreFailed,
                    ]}
                  >
                    {test.scorePercentage}%
                  </Text>
                  <Text style={styles.scoreText}>
                    {test.score}/{test.totalQuestions} correct
                  </Text>
                </View>
                <View
                  style={[
                    styles.passedBadge,
                    test.passed ? styles.passedBadgeSuccess : styles.passedBadgeFailed,
                  ]}
                >
                  <Text
                    style={[
                      styles.passedBadgeText,
                      test.passed ? styles.passedBadgeTextSuccess : styles.passedBadgeTextFailed,
                    ]}
                  >
                    {test.passed ? 'PASSED' : 'FAILED'}
                  </Text>
                </View>
              </View>

              {index < tests.length - 1 && index > 0 && (
                <View style={styles.comparison}>
                  {test.scorePercentage > tests[index + 1].scorePercentage ? (
                    <View style={styles.comparisonBadge}>
                      <TrendingUp size={12} color={colors.success} />
                      <Text style={[styles.comparisonText, { color: colors.success }]}>
                        +{(test.scorePercentage - tests[index + 1].scorePercentage).toFixed(1)}% from last test
                      </Text>
                    </View>
                  ) : test.scorePercentage < tests[index + 1].scorePercentage ? (
                    <View style={styles.comparisonBadge}>
                      <TrendingDown size={12} color={colors.error} />
                      <Text style={[styles.comparisonText, { color: colors.error }]}>
                        {(test.scorePercentage - tests[index + 1].scorePercentage).toFixed(1)}% from last test
                      </Text>
                    </View>
                  ) : null}
                </View>
              )}
            </Card>
          </TouchableOpacity>
        ))}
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
    marginBottom: spacing.lg,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  statsCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text.primary,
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
  trendCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceAlt,
  },
  trendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  trendTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  trendText: {
    fontSize: 14,
    fontWeight: '700',
  },
  trendPositive: {
    color: colors.success,
  },
  trendNegative: {
    color: colors.error,
  },
  trendDescription: {
    fontSize: 13,
    color: colors.text.secondary,
    lineHeight: 18,
  },
  rangeCard: {
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  rangeRow: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  rangeItem: {
    flex: 1,
  },
  rangeLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  rangeValue: {
    fontSize: 20,
    fontWeight: '700',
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
  testCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  testHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  testInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  testIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  testDate: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  testDetails: {
    fontSize: 12,
    color: colors.text.tertiary,
  },
  testScore: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreInfo: {
    flex: 1,
  },
  scorePercentage: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: spacing.xs / 2,
  },
  scorePassed: {
    color: colors.success,
  },
  scoreFailed: {
    color: colors.error,
  },
  scoreText: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  passedBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  passedBadgeSuccess: {
    backgroundColor: colors.success + '20',
  },
  passedBadgeFailed: {
    backgroundColor: colors.error + '20',
  },
  passedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  passedBadgeTextSuccess: {
    color: colors.success,
  },
  passedBadgeTextFailed: {
    color: colors.error,
  },
  comparison: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  comparisonBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  comparisonText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
