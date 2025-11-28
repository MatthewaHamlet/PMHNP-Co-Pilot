import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Clock, FileText, TrendingUp, AlertCircle, ChevronRight, Trophy, BookOpen, Target, PlayCircle } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { supabase } from '@/lib/supabase';

type TestHistory = {
  id: string;
  date: string;
  score: number;
  scorePercentage: number;
  passed: boolean;
  totalQuestions: number;
  timeSpent: number;
};

type InProgressTest = {
  id: string;
  exam_type: string;
  total_questions: number;
  time_spent_seconds: number;
  time_limit_minutes: number;
  started_at: string;
};

export default function TestScreen() {
  const router = useRouter();
  const [recentTests, setRecentTests] = useState<TestHistory[]>([]);
  const [inProgressTests, setInProgressTests] = useState<InProgressTest[]>([]);
  const [stats, setStats] = useState({
    totalTests: 0,
    averageScore: 0,
    highestScore: 0,
    passRate: 0,
  });
  const [studyModeQuestions, setStudyModeQuestions] = useState(50);
  const [simulationQuestions, setSimulationQuestions] = useState(150);

  const questionOptions = [25, 50, 75, 100, 150, 175];

  useEffect(() => {
    loadInProgressTests();

    // Mock in-progress test for demonstration
    setInProgressTests([
      {
        id: 'mock-1',
        exam_type: 'full',
        total_questions: 150,
        time_spent_seconds: 2400,
        time_limit_minutes: 180,
        started_at: new Date().toISOString(),
      },
    ]);

    setRecentTests([
      {
        id: '1',
        date: '2025-11-22',
        score: 128,
        scorePercentage: 85.3,
        passed: true,
        totalQuestions: 150,
        timeSpent: 8400,
      },
      {
        id: '2',
        date: '2025-11-15',
        score: 112,
        scorePercentage: 74.7,
        passed: true,
        totalQuestions: 150,
        timeSpent: 9200,
      },
      {
        id: '3',
        date: '2025-11-08',
        score: 98,
        scorePercentage: 65.3,
        passed: false,
        totalQuestions: 150,
        timeSpent: 8800,
      },
    ]);

    setStats({
      totalTests: 8,
      averageScore: 75.8,
      highestScore: 88.7,
      passRate: 75.0,
    });
  }, []);

  const loadInProgressTests = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('practice_exams')
        .select('*')
        .eq('user_id', user.id)
        .is('completed_at', null)
        .order('started_at', { ascending: false });

      if (error) throw error;
      setInProgressTests(data || []);
    } catch (error) {
      console.error('Error loading in-progress tests:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Practice Exams</Text>
          <Text style={styles.subtitle}>Full-length PMHNP certification practice tests</Text>
        </View>

        {inProgressTests.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Resume Test</Text>
            <Text style={styles.sectionSubtitle}>Continue where you left off</Text>
            {inProgressTests.map((test) => (
              <TouchableOpacity
                key={test.id}
                activeOpacity={0.7}
                onPress={() => router.push(`/test-exam?examId=${test.id}&mode=${test.exam_type === 'full' ? 'simulation' : 'study'}&count=${test.total_questions}`)}
              >
                <Card style={styles.inProgressCard}>
                  <View style={styles.inProgressHeader}>
                    <View style={styles.inProgressIcon}>
                      <PlayCircle size={24} color={colors.accent} />
                    </View>
                    <View style={styles.inProgressInfo}>
                      <Text style={styles.inProgressTitle}>
                        {test.exam_type === 'full' ? 'Simulation' : 'Study'} Mode - {test.total_questions} Questions
                      </Text>
                      <Text style={styles.inProgressDetails}>
                        Started {new Date(test.started_at).toLocaleDateString()}
                      </Text>
                      <Text style={styles.inProgressProgress}>
                        Time spent: {Math.floor(test.time_spent_seconds / 60)} min
                      </Text>
                    </View>
                    <ChevronRight size={20} color={colors.text.tertiary} />
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Card style={styles.statsCard}>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <FileText size={24} color={colors.primary} />
              <Text style={styles.statValue}>{stats.totalTests}</Text>
              <Text style={styles.statLabel}>Tests Taken</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <TrendingUp size={24} color={colors.success} />
              <Text style={styles.statValue}>{stats.averageScore}%</Text>
              <Text style={styles.statLabel}>Average Score</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Trophy size={24} color={colors.accent} />
              <Text style={styles.statValue}>{stats.highestScore}%</Text>
              <Text style={styles.statLabel}>Highest Score</Text>
            </View>
          </View>
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Your Mode</Text>
          <Text style={styles.sectionSubtitle}>Select study or simulation mode</Text>
        </View>

        <Card style={styles.modeCard}>
          <View style={styles.modeHeader}>
            <View style={styles.modeIconContainer}>
              <BookOpen size={28} color={colors.accent} />
            </View>
            <View style={styles.modeInfo}>
              <Text style={styles.modeTitle}>Study Mode</Text>
              <Text style={styles.modeDescription}>
                See rationales and get AI help after each answer. Perfect for learning.
              </Text>
            </View>
          </View>

          <View style={styles.modeFeatures}>
            <View style={styles.featureRow}>
              <AlertCircle size={14} color={colors.text.secondary} />
              <Text style={styles.featureText}>Instant feedback with rationales</Text>
            </View>
            <View style={styles.featureRow}>
              <AlertCircle size={14} color={colors.text.secondary} />
              <Text style={styles.featureText}>AI tutor available for each question</Text>
            </View>
            <View style={styles.featureRow}>
              <AlertCircle size={14} color={colors.text.secondary} />
              <Text style={styles.featureText}>No time pressure</Text>
            </View>
          </View>

          <View style={styles.questionSelector}>
            <Text style={styles.questionSelectorLabel}>Number of Questions:</Text>
            <View style={styles.questionOptions}>
              {questionOptions.map((count) => (
                <TouchableOpacity
                  key={count}
                  style={[
                    styles.questionOption,
                    studyModeQuestions === count && styles.questionOptionSelected,
                  ]}
                  onPress={() => setStudyModeQuestions(count)}
                >
                  <Text
                    style={[
                      styles.questionOptionText,
                      studyModeQuestions === count && styles.questionOptionTextSelected,
                    ]}
                  >
                    {count}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Button
            label={`Start Study Mode (${studyModeQuestions} Questions)`}
            onPress={() => router.push(`/test-exam?mode=study&count=${studyModeQuestions}`)}
            variant="secondary"
            size="lg"
          />
        </Card>

        <Card style={styles.modeCard}>
          <View style={styles.modeHeader}>
            <View style={styles.modeIconContainer}>
              <Target size={28} color={colors.primary} />
            </View>
            <View style={styles.modeInfo}>
              <Text style={styles.modeTitle}>Simulation Mode</Text>
              <Text style={styles.modeDescription}>
                Real exam conditions with timer. Test your readiness.
              </Text>
            </View>
          </View>

          <View style={styles.examDetails}>
            <View style={styles.detailRow}>
              <Clock size={16} color={colors.text.secondary} />
              <Text style={styles.detailText}>{Math.round(simulationQuestions * 1.2)} minutes</Text>
            </View>
            <View style={styles.detailRow}>
              <FileText size={16} color={colors.text.secondary} />
              <Text style={styles.detailText}>{simulationQuestions} questions</Text>
            </View>
            <View style={styles.detailRow}>
              <AlertCircle size={16} color={colors.text.secondary} />
              <Text style={styles.detailText}>70% passing score</Text>
            </View>
          </View>

          <View style={styles.questionSelector}>
            <Text style={styles.questionSelectorLabel}>Number of Questions:</Text>
            <View style={styles.questionOptions}>
              {questionOptions.map((count) => (
                <TouchableOpacity
                  key={count}
                  style={[
                    styles.questionOption,
                    simulationQuestions === count && styles.questionOptionSelected,
                  ]}
                  onPress={() => setSimulationQuestions(count)}
                >
                  <Text
                    style={[
                      styles.questionOptionText,
                      simulationQuestions === count && styles.questionOptionTextSelected,
                    ]}
                  >
                    {count}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Button
            label={`Start Simulation (${simulationQuestions} Questions)`}
            onPress={() => router.push(`/test-exam?mode=simulation&count=${simulationQuestions}`)}
            size="lg"
          />
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Test History</Text>
          {recentTests.length > 0 ? (
            <>
              {recentTests.map((test) => (
                <TouchableOpacity
                  key={test.id}
                  activeOpacity={0.7}
                  onPress={() => router.push(`/test-results?id=${test.id}`)}
                >
                  <Card style={styles.historyCard}>
                    <View style={styles.historyHeader}>
                      <View style={styles.historyInfo}>
                        <Text style={styles.historyDate}>
                          {new Date(test.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </Text>
                        <Text style={styles.historyDetails}>
                          {test.totalQuestions} questions • {formatTime(test.timeSpent)}
                        </Text>
                      </View>
                      <ChevronRight size={20} color={colors.text.tertiary} />
                    </View>

                    <View style={styles.historyScore}>
                      <View style={styles.scoreInfo}>
                        <Text style={[styles.scorePercentage, test.passed ? styles.scorePassed : styles.scoreFailed]}>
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
                  </Card>
                </TouchableOpacity>
              ))}
              <Button
                label="View All Test History"
                onPress={() => router.push('/test-history')}
                variant="outline"
                size="md"
                style={styles.viewAllButton}
              />
            </>
          ) : (
            <Card style={styles.emptyCard}>
              <FileText size={48} color={colors.text.tertiary} />
              <Text style={styles.emptyText}>No test history yet</Text>
              <Text style={styles.emptySubtext}>
                Start your first practice exam to track your progress
              </Text>
            </Card>
          )}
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
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
  },
  header: {
    marginBottom: spacing.lg,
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
  },
  statsCard: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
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
    fontSize: 20,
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
    marginBottom: spacing.md,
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
  modeCard: {
    padding: spacing.xl,
    marginBottom: spacing.lg,
    backgroundColor: colors.surfaceAlt,
  },
  modeHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  modeIconContainer: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeInfo: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  modeDescription: {
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  modeFeatures: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  featureText: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  questionSelector: {
    marginBottom: spacing.lg,
  },
  questionSelectorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  questionOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  questionOption: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    minWidth: 60,
    alignItems: 'center',
  },
  questionOptionSelected: {
    backgroundColor: colors.primary + '10',
    borderColor: colors.primary,
  },
  questionOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  questionOptionTextSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  examDetails: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  detailText: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  historyCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  historyInfo: {
    flex: 1,
  },
  historyDate: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  historyDetails: {
    fontSize: 12,
    color: colors.text.tertiary,
  },
  historyScore: {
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
  viewAllButton: {
    marginTop: spacing.sm,
  },
  emptyCard: {
    padding: spacing.xxl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.secondary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  inProgressCard: {
    padding: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.accent + '10',
    borderWidth: 2,
    borderColor: colors.accent,
  },
  inProgressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  inProgressIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inProgressInfo: {
    flex: 1,
  },
  inProgressTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  inProgressDetails: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs / 2,
  },
  inProgressProgress: {
    fontSize: 12,
    color: colors.text.tertiary,
  },
});
