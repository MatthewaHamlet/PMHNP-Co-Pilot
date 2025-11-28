import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Flame, TrendingUp, CheckCircle2, Calendar, X, ChevronRight, AlertTriangle } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Button from '@/components/Button';
import Card from '@/components/Card';
import { NeuronNetworkIcon } from '@/components/AppIcon';

type SubjectScore = {
  name: string;
  score: number;
  total: number;
  percentage: number;
  needsPractice: boolean;
};

type ExamData = {
  name: string;
  score: number;
  total: number;
  percentage: number;
  questionsAnswered: number;
  subjects: SubjectScore[];
};

export default function HomeScreen() {
  const router = useRouter();
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [selectedExam, setSelectedExam] = useState<ExamData | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    weekQuestions: 0,
    accuracy: 0,
    streak: 0,
    totalAnswered: 0,
  });

  const examsData: ExamData[] = [
    {
      name: '3P Exam',
      score: 72,
      total: 100,
      percentage: 72,
      questionsAnswered: 250,
      subjects: [
        { name: 'Pharmacology', score: 45, total: 60, percentage: 75, needsPractice: false },
        { name: 'Psychotherapy', score: 38, total: 50, percentage: 76, needsPractice: false },
        { name: 'Diagnostic Criteria', score: 32, total: 50, percentage: 64, needsPractice: true },
        { name: 'Clinical Assessment', score: 28, total: 40, percentage: 70, needsPractice: false },
        { name: 'Ethics & Law', score: 18, total: 30, percentage: 60, needsPractice: true },
      ],
    },
    {
      name: 'Boards',
      score: 80,
      total: 100,
      percentage: 80,
      questionsAnswered: 380,
      subjects: [
        { name: 'Pharmacology', score: 52, total: 60, percentage: 87, needsPractice: false },
        { name: 'Psychotherapy', score: 42, total: 50, percentage: 84, needsPractice: false },
        { name: 'Diagnostic Criteria', score: 44, total: 50, percentage: 88, needsPractice: false },
        { name: 'Neurobiology', score: 30, total: 45, percentage: 67, needsPractice: true },
        { name: 'Clinical Assessment', score: 35, total: 40, percentage: 88, needsPractice: false },
        { name: 'Ethics & Law', score: 25, total: 30, percentage: 83, needsPractice: false },
      ],
    },
  ];

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const { data: responses } = await supabase
        .from('user_question_responses')
        .select('is_correct, responded_at')
        .eq('user_id', user.id);

      if (responses) {
        const weekResponses = responses.filter(r => new Date(r.responded_at) >= oneWeekAgo);
        const correctCount = responses.filter(r => r.is_correct).length;
        const accuracy = responses.length > 0 ? Math.round((correctCount / responses.length) * 100) : 0;

        setStats({
          weekQuestions: weekResponses.length,
          accuracy,
          streak: 7,
          totalAnswered: responses.length,
        });
      }
    } catch (err) {
      console.error('Error loading stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExamPress = (exam: ExamData) => {
    setSelectedExam(exam);
    setShowBreakdown(true);
  };
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.appHeader}>
          <View style={styles.iconTitleRow}>
            <NeuronNetworkIcon size={40} />
            <View>
              <Text style={styles.appTitle}>PMHNP Co-Pilot</Text>
              <Text style={styles.tagline}>Your Study Partner</Text>
            </View>
          </View>
        </View>

        <View style={styles.header}>
          <Text style={styles.greeting}>Hello, Student</Text>
          <Text style={styles.subheading}>Keep up the momentum</Text>
        </View>

        <Card>
          <Button
            label="Start Study Session"
            onPress={() => router.push('/study')}
            size="lg"
            style={{ width: '100%' }}
          />
        </Card>

        {loading ? (
          <View style={{ padding: spacing.xl, alignItems: 'center' }}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : (
          <View style={styles.statsGrid}>
            <StatCard
              icon={<CheckCircle2 size={24} color={colors.success} />}
              label="This Week"
              value={`${stats.weekQuestions} questions`}
            />
            <StatCard
              icon={<TrendingUp size={24} color={colors.accent} />}
              label="Accuracy"
              value={`${stats.accuracy}%`}
            />
            <StatCard
              icon={<Flame size={24} color={colors.warning} />}
              label="Study Streak"
              value={`${stats.streak} days`}
            />
            <StatCard
              icon={<Calendar size={24} color={colors.primary} />}
              label="Total Answered"
              value={`${stats.totalAnswered} questions`}
            />
          </View>
        )}

        <View>
          <Text style={styles.sectionTitle}>Suggested Study Areas</Text>
          <Card style={styles.suggestedCard}>
            <Text style={styles.suggestedTitle}>Based on your performance, focus on:</Text>
            <View style={styles.suggestedList}>
              <View style={styles.suggestedItem}>
                <AlertTriangle size={16} color={colors.warning} />
                <Text style={styles.suggestedItemText}>Diagnostic Criteria (64%)</Text>
              </View>
              <View style={styles.suggestedItem}>
                <AlertTriangle size={16} color={colors.warning} />
                <Text style={styles.suggestedItemText}>Ethics & Law (60%)</Text>
              </View>
              <View style={styles.suggestedItem}>
                <AlertTriangle size={16} color={colors.warning} />
                <Text style={styles.suggestedItemText}>Neurobiology (67%)</Text>
              </View>
            </View>
            <Button
              label="Start Practice Session"
              onPress={() => router.push('/study')}
              size="sm"
              style={styles.suggestedButton}
            />
          </Card>
        </View>

        <View>
          <Text style={styles.sectionTitle}>Exam Readiness</Text>

          {examsData.map((exam) => (
            <TouchableOpacity key={exam.name} onPress={() => handleExamPress(exam)} activeOpacity={0.7}>
              <Card style={styles.readinessCard}>
                <View style={styles.readinessHeader}>
                  <Text style={styles.readinessExam}>{exam.name}</Text>
                  <View style={styles.scoreRow}>
                    <Text style={styles.readinessScore}>{exam.score}/{exam.total}</Text>
                    <ChevronRight size={20} color={colors.text.tertiary} />
                  </View>
                </View>
                <View style={styles.readinessBar}>
                  <View style={[styles.readinessProgress, { width: `${exam.percentage}%` }]} />
                </View>
                <Text style={styles.readinessDetail}>Based on {exam.questionsAnswered} questions</Text>
              </Card>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <Modal
        visible={showBreakdown}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowBreakdown(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedExam?.name} Breakdown</Text>
              <TouchableOpacity onPress={() => setShowBreakdown(false)}>
                <X size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.overallScore}>
              <Text style={styles.overallScoreLabel}>Overall Score</Text>
              <Text style={styles.overallScoreValue}>{selectedExam?.score}/{selectedExam?.total}</Text>
              <Text style={styles.overallScorePercentage}>{selectedExam?.percentage}%</Text>
            </View>

            <ScrollView style={styles.subjectsScroll}>
              <Text style={styles.subjectsTitle}>Subject Breakdown</Text>
              {selectedExam?.subjects.map((subject, index) => (
                <Card key={index} style={styles.subjectCard}>
                  <View style={styles.subjectHeader}>
                    <Text style={styles.subjectName}>{subject.name}</Text>
                    {subject.needsPractice && (
                      <View style={styles.needsPracticeBadge}>
                        <AlertTriangle size={14} color={colors.warning} />
                        <Text style={styles.needsPracticeText}>Needs Practice</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.subjectStats}>
                    <Text style={styles.subjectScore}>{subject.score}/{subject.total}</Text>
                    <Text style={styles.subjectPercentage}>{subject.percentage}%</Text>
                  </View>
                  <View style={styles.subjectBar}>
                    <View style={[
                      styles.subjectProgress,
                      { width: `${subject.percentage}%` },
                      subject.needsPractice && styles.subjectProgressWarning,
                    ]} />
                  </View>
                </Card>
              ))}
            </ScrollView>

            <Button
              label="Start Practice"
              onPress={() => {
                setShowBreakdown(false);
                router.push('/study');
              }}
              size="lg"
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.statCard}>
      {icon}
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  appHeader: {
    marginBottom: spacing.lg,
  },
  iconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  appTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  tagline: {
    fontSize: 11,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  header: {
    marginBottom: spacing.xxl,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  subheading: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 2,
  },
  statLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text.primary,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  suggestedCard: {
    padding: spacing.lg,
    marginBottom: spacing.xl,
    backgroundColor: colors.warning + '05',
  },
  suggestedTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  suggestedList: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  suggestedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  suggestedItemText: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  suggestedButton: {
    marginTop: spacing.sm,
  },
  readinessCard: {
    paddingVertical: spacing.md,
  },
  readinessHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  readinessExam: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  readinessScore: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  readinessBar: {
    height: 8,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  readinessProgress: {
    height: '100%',
    backgroundColor: colors.success,
  },
  readinessDetail: {
    fontSize: 12,
    color: colors.text.tertiary,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
  },
  overallScore: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.lg,
  },
  overallScoreLabel: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  overallScoreValue: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  overallScorePercentage: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  subjectsScroll: {
    marginBottom: spacing.lg,
  },
  subjectsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  subjectCard: {
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  subjectName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
  },
  needsPracticeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
    backgroundColor: colors.warning + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: radius.sm,
  },
  needsPracticeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.warning,
  },
  subjectStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  subjectScore: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  subjectPercentage: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  subjectBar: {
    height: 6,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  subjectProgress: {
    height: '100%',
    backgroundColor: colors.success,
  },
  subjectProgressWarning: {
    backgroundColor: colors.warning,
  },
});
