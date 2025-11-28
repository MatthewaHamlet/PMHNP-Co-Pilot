import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { CheckCircle2, XCircle, Clock } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import { NeuronNetworkIcon } from '@/components/AppIcon';

export default function ReviewScreen() {
  const mockSessions = [
    {
      id: '1',
      mode: 'Quick Quiz',
      date: '2 hours ago',
      score: 8,
      total: 10,
      percent: 80,
    },
    {
      id: '2',
      mode: 'Timed Exam',
      date: 'Yesterday',
      score: 45,
      total: 60,
      percent: 75,
    },
    {
      id: '3',
      mode: 'Topic Focus',
      date: '2 days ago',
      score: 12,
      total: 15,
      percent: 80,
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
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
          <Text style={styles.title}>Review Sessions</Text>
          <Text style={styles.subtitle}>Track your progress over time</Text>
        </View>

        <View style={styles.sessionsContainer}>
          {mockSessions.map((session) => (
            <SessionCard key={session.id} session={session} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SessionCard({
  session,
}: {
  session: {
    id: string;
    mode: string;
    date: string;
    score: number;
    total: number;
    percent: number;
  };
}) {
  const isGood = session.percent >= 70;

  return (
    <TouchableOpacity activeOpacity={0.7}>
      <Card style={styles.sessionCard}>
        <View style={styles.sessionHeader}>
          <View style={styles.sessionInfo}>
            <Text style={styles.sessionMode}>{session.mode}</Text>
            <View style={styles.sessionMeta}>
              <Clock size={12} color={colors.text.tertiary} />
              <Text style={styles.sessionDate}>{session.date}</Text>
            </View>
          </View>
          <View style={[styles.scoreCircle, isGood ? styles.scoreGood : styles.scoreBad]}>
            {isGood ? (
              <CheckCircle2 size={20} color={colors.success} />
            ) : (
              <XCircle size={20} color={colors.error} />
            )}
          </View>
        </View>

        <View style={styles.sessionStats}>
          <Text style={styles.sessionScore}>
            {session.score}/{session.total}
          </Text>
          <Text style={[styles.sessionPercent, isGood ? styles.textGood : styles.textBad]}>
            {session.percent}%
          </Text>
        </View>

        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${session.percent}%` },
              isGood ? styles.progressGood : styles.progressBad,
            ]}
          />
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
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
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  sessionsContainer: {
    gap: spacing.lg,
  },
  sessionCard: {
    paddingVertical: spacing.lg,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionMode: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  sessionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sessionDate: {
    fontSize: 12,
    color: colors.text.tertiary,
  },
  scoreCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreGood: {
    backgroundColor: colors.success + '20',
  },
  scoreBad: {
    backgroundColor: colors.error + '20',
  },
  sessionStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sessionScore: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text.primary,
  },
  sessionPercent: {
    fontSize: 24,
    fontWeight: '700',
  },
  textGood: {
    color: colors.success,
  },
  textBad: {
    color: colors.error,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  progressGood: {
    backgroundColor: colors.success,
  },
  progressBad: {
    backgroundColor: colors.error,
  },
});
