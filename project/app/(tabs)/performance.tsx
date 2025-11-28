import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { getUserSubjectStats } from '@/services/quizService';
import { TrendingUp, Target, Award, ChevronRight } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';

type SubjectPerformance = {
  id: string;
  name: string;
  color: string;
  totalQuestions: number;
  correctAnswers: number;
  accuracyPercentage: number;
  lastPracticed: string | null;
};

export default function PerformanceScreen() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<SubjectPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overallStats, setOverallStats] = useState({
    totalQuestions: 0,
    correctAnswers: 0,
    overallAccuracy: 0,
  });

  useEffect(() => {
    loadPerformanceData();
  }, []);

  const loadPerformanceData = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('Please sign in to view performance');
        return;
      }

      const subjectStats = await getUserSubjectStats(user.id);

      if (!subjectStats || subjectStats.length === 0) {
        setSubjects([]);
        setOverallStats({
          totalQuestions: 0,
          correctAnswers: 0,
          overallAccuracy: 0,
        });
        setLoading(false);
        return;
      }

      const formattedSubjects: SubjectPerformance[] = subjectStats.map((stat: any) => ({
        id: stat.subject_id,
        name: stat.subject?.name || 'Unknown Subject',
        color: stat.subject?.color || colors.primary,
        totalQuestions: stat.total_questions_answered,
        correctAnswers: stat.correct_answers,
        accuracyPercentage: Math.round(stat.accuracy_percentage * 10) / 10,
        lastPracticed: stat.last_practiced_at,
      }));

      const totalQ = formattedSubjects.reduce((sum, s) => sum + s.totalQuestions, 0);
      const totalC = formattedSubjects.reduce((sum, s) => sum + s.correctAnswers, 0);
      const overallAcc = totalQ > 0 ? Math.round((totalC / totalQ) * 1000) / 10 : 0;

      setSubjects(formattedSubjects);
      setOverallStats({
        totalQuestions: totalQ,
        correctAnswers: totalC,
        overallAccuracy: overallAcc,
      });
    } catch (err) {
      console.error('Error loading performance data:', err);
      setError('Failed to load performance data');
    } finally {
      setLoading(false);
    }
  };

  const getPerformanceLevel = (accuracy: number) => {
    if (accuracy >= 85) return { label: 'Excellent', color: colors.success };
    if (accuracy >= 75) return { label: 'Good', color: colors.accent };
    if (accuracy >= 65) return { label: 'Fair', color: colors.warning };
    return { label: 'Needs Work', color: colors.error };
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ marginTop: spacing.lg, color: colors.text.secondary }}>Loading performance data...</Text>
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

  if (subjects.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Your Performance</Text>
            <Text style={styles.subtitle}>Track your progress by subject</Text>
          </View>
          <Card style={{ padding: spacing.xl, alignItems: 'center' }}>
            <Target size={48} color={colors.text.tertiary} />
            <Text style={{ marginTop: spacing.lg, fontSize: 16, fontWeight: '600', color: colors.text.primary, textAlign: 'center' }}>
              No Performance Data Yet
            </Text>
            <Text style={{ marginTop: spacing.sm, fontSize: 14, color: colors.text.secondary, textAlign: 'center' }}>
              Start answering questions to track your performance by subject
            </Text>
            <Button
              label="Start Quiz"
              onPress={() => router.push('/(tabs)/quiz')}
              size="md"
              style={{ marginTop: spacing.lg }}
            />
          </Card>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Your Performance</Text>
          <Text style={styles.subtitle}>Track your progress by subject</Text>
        </View>

        <Card style={styles.overallCard}>
          <View style={styles.overallHeader}>
            <Award size={32} color={colors.primary} />
            <Text style={styles.overallTitle}>Overall Statistics</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{overallStats.totalQuestions}</Text>
              <Text style={styles.statLabel}>Questions Answered</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{overallStats.correctAnswers}</Text>
              <Text style={styles.statLabel}>Correct</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.success }]}>
                {overallStats.overallAccuracy}%
              </Text>
              <Text style={styles.statLabel}>Accuracy</Text>
            </View>
          </View>
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance by Subject</Text>
          <Text style={styles.sectionSubtitle}>
            Focus on subjects where you need more practice
          </Text>
        </View>

        {subjects.map((subject) => {
          const performance = getPerformanceLevel(subject.accuracyPercentage);
          return (
            <TouchableOpacity
              key={subject.id}
              activeOpacity={0.7}
              onPress={() => router.push('/study')}
            >
              <Card style={styles.subjectCard}>
                <View style={styles.subjectHeader}>
                  <View style={styles.subjectInfo}>
                    <View style={[styles.subjectDot, { backgroundColor: subject.color }]} />
                    <View style={styles.subjectTextContainer}>
                      <Text style={styles.subjectName}>{subject.name}</Text>
                      <Text style={styles.subjectStats}>
                        {subject.correctAnswers}/{subject.totalQuestions} correct
                      </Text>
                    </View>
                  </View>
                  <ChevronRight size={20} color={colors.text.tertiary} />
                </View>

                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${subject.accuracyPercentage}%`,
                          backgroundColor: subject.color,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.accuracyText, { color: performance.color }]}>
                    {subject.accuracyPercentage}%
                  </Text>
                </View>

                <View style={styles.subjectFooter}>
                  <View style={[styles.performanceBadge, { backgroundColor: performance.color + '20' }]}>
                    <Text style={[styles.performanceText, { color: performance.color }]}>
                      {performance.label}
                    </Text>
                  </View>
                  {subject.lastPracticed && (
                    <Text style={styles.lastPracticed}>
                      Last: {new Date(subject.lastPracticed).toLocaleDateString()}
                    </Text>
                  )}
                  {!subject.lastPracticed && (
                    <Text style={styles.notPracticed}>Not yet practiced</Text>
                  )}
                </View>
              </Card>
            </TouchableOpacity>
          );
        })}

        <Button
          label="Create Custom Quiz"
          onPress={() => router.push('/study')}
          size="lg"
          style={styles.createQuizButton}
        />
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
  overallCard: {
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },
  overallHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  overallTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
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
    fontSize: 12,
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
    flex: 1,
  },
  subjectDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  subjectTextContainer: {
    flex: 1,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  subjectStats: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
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
  accuracyText: {
    fontSize: 14,
    fontWeight: '700',
    minWidth: 45,
    textAlign: 'right',
  },
  subjectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  performanceBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  performanceText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  lastPracticed: {
    fontSize: 11,
    color: colors.text.tertiary,
  },
  notPracticed: {
    fontSize: 11,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  createQuizButton: {
    marginTop: spacing.lg,
  },
});
