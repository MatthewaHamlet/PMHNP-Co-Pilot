import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Modal } from 'react-native';
import { useState, useEffect } from 'react';
import { Shield, Users, Database, TrendingUp, AlertCircle, DollarSign, CreditCard, MessageSquare, Plus, BarChart3, X, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import { NeuronNetworkIcon } from '@/components/AppIcon';

export default function AdminDashboard() {
  const router = useRouter();
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showRevenue, setShowRevenue] = useState(false);
  const [revenueView, setRevenueView] = useState<'monthly' | 'yearly'>('monthly');
  const [stats, setStats] = useState({
    activeSubscribers: 0,
    revenueToday: 0,
    revenueMonth: 0,
    revenueYear: 0,
    errorReports: 0,
    pendingComments: 0,
    totalQuestions: 0,
    activeUsers: 0,
  });

  useEffect(() => {
    setStats({
      activeSubscribers: 142,
      revenueToday: 324.50,
      revenueMonth: 8450.00,
      revenueYear: 89250.00,
      errorReports: 3,
      pendingComments: 7,
      totalQuestions: 0,
      activeUsers: 0,
    });
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.appHeader}>
          <View style={styles.iconTitleRow}>
            <NeuronNetworkIcon size={40} />
            <View>
              <Text style={styles.appTitle}>PMHNP Co-Pilot</Text>
              <Text style={styles.tagline}>Admin Panel</Text>
            </View>
          </View>
        </View>

        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Shield size={32} color={colors.primary} />
            <Text style={styles.title}>Dashboard</Text>
          </View>
          <Text style={styles.subtitle}>System Overview & Management</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subscription Metrics</Text>
          <View style={styles.statsGrid}>
            <StatCard
              icon={<CreditCard size={24} color={colors.accent} />}
              label="Active Subscribers"
              value={stats.activeSubscribers.toString()}
              trend="+12 this month"
            />
            <StatCard
              icon={<DollarSign size={24} color={colors.success} />}
              label="Revenue Today"
              value={`$${stats.revenueToday.toFixed(2)}`}
              trend="Last 24 hours"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Revenue Overview</Text>
          <TouchableOpacity onPress={() => setShowRevenue(true)} activeOpacity={0.7}>
            <Card style={styles.revenueCard}>
              <View style={styles.revenueRow}>
                <Text style={styles.revenueLabel}>Monthly Revenue</Text>
                <View style={styles.revenueRowRight}>
                  <Text style={styles.revenueValue}>${stats.revenueMonth.toLocaleString()}</Text>
                  <ChevronRight size={20} color={colors.text.tertiary} />
                </View>
              </View>
              <View style={styles.revenueRow}>
                <Text style={styles.revenueLabel}>Yearly Revenue</Text>
                <View style={styles.revenueRowRight}>
                  <Text style={styles.revenueValue}>${stats.revenueYear.toLocaleString()}</Text>
                  <ChevronRight size={20} color={colors.text.tertiary} />
                </View>
              </View>
            </Card>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>User Feedback</Text>
          <View style={styles.statsGrid}>
            <StatCard
              icon={<AlertCircle size={24} color={colors.warning} />}
              label="Error Reports"
              value={stats.errorReports.toString()}
              trend="Needs attention"
            />
            <StatCard
              icon={<MessageSquare size={24} color={colors.primary} />}
              label="Question Comments"
              value={stats.pendingComments.toString()}
              trend="Pending review"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Stats</Text>
          <View style={styles.statsGrid}>
            <StatCard
              icon={<Database size={24} color={colors.primary} />}
              label="Total Questions"
              value={stats.totalQuestions.toString()}
              trend="+0 this week"
            />
            <StatCard
              icon={<Users size={24} color={colors.accent} />}
              label="Active Users"
              value={stats.activeUsers.toString()}
              trend="+0 this week"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <TouchableOpacity onPress={() => router.push('/admin/questions')} activeOpacity={0.7}>
            <Card style={styles.actionCard}>
              <View style={styles.actionIcon}>
                <Plus size={24} color={colors.primary} />
              </View>
              <Text style={styles.actionTitle}>Add Questions</Text>
              <Text style={styles.actionDescription}>
                Upload new questions to the question bank
              </Text>
            </Card>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/admin/users')} activeOpacity={0.7}>
            <Card style={styles.actionCard}>
              <View style={styles.actionIcon}>
                <Users size={24} color={colors.primary} />
              </View>
              <Text style={styles.actionTitle}>Manage Users</Text>
              <Text style={styles.actionDescription}>
                View and manage user accounts and permissions
              </Text>
            </Card>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowAnalytics(true)} activeOpacity={0.7}>
            <Card style={styles.actionCard}>
              <View style={styles.actionIcon}>
                <BarChart3 size={24} color={colors.primary} />
              </View>
              <Text style={styles.actionTitle}>Review Analytics</Text>
              <Text style={styles.actionDescription}>
                View detailed usage statistics and performance metrics
              </Text>
            </Card>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={showRevenue}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowRevenue(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Revenue Breakdown</Text>
              <TouchableOpacity onPress={() => setShowRevenue(false)}>
                <X size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.viewToggle}>
              <TouchableOpacity
                style={[styles.toggleButton, revenueView === 'monthly' && styles.toggleButtonActive]}
                onPress={() => setRevenueView('monthly')}
              >
                <Text style={[styles.toggleText, revenueView === 'monthly' && styles.toggleTextActive]}>
                  Monthly
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleButton, revenueView === 'yearly' && styles.toggleButtonActive]}
                onPress={() => setRevenueView('yearly')}
              >
                <Text style={[styles.toggleText, revenueView === 'yearly' && styles.toggleTextActive]}>
                  Yearly
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              <View style={styles.revenueBreakdown}>
                <Text style={styles.breakdownTitle}>By User Type</Text>
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Premium Users (85)</Text>
                  <Text style={styles.breakdownValue}>
                    ${revenueView === 'monthly' ? '5,950' : '71,400'}
                  </Text>
                </View>
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Standard Users (57)</Text>
                  <Text style={styles.breakdownValue}>
                    ${revenueView === 'monthly' ? '2,500' : '17,850'}
                  </Text>
                </View>

                <Text style={[styles.breakdownTitle, { marginTop: spacing.xl }]}>
                  {revenueView === 'monthly' ? 'This Month' : 'This Year'}
                </Text>
                <View style={styles.graphPlaceholder}>
                  <View style={[styles.graphBar, { height: '80%' }]}>
                    <Text style={styles.graphLabel}>Week 1</Text>
                  </View>
                  <View style={[styles.graphBar, { height: '60%' }]}>
                    <Text style={styles.graphLabel}>Week 2</Text>
                  </View>
                  <View style={[styles.graphBar, { height: '90%' }]}>
                    <Text style={styles.graphLabel}>Week 3</Text>
                  </View>
                  <View style={[styles.graphBar, { height: '70%' }]}>
                    <Text style={styles.graphLabel}>Week 4</Text>
                  </View>
                </View>

                <Text style={[styles.breakdownTitle, { marginTop: spacing.xl }]}>Top Revenue Users</Text>
                {[
                  { email: 'user1@example.com', revenue: '$1,200', type: 'Premium' },
                  { email: 'user2@example.com', revenue: '$1,150', type: 'Premium' },
                  { email: 'user3@example.com', revenue: '$450', type: 'Standard' },
                ].map((user, idx) => (
                  <View key={idx} style={styles.userRow}>
                    <View>
                      <Text style={styles.userEmail}>{user.email}</Text>
                      <Text style={styles.userType}>{user.type}</Text>
                    </View>
                    <Text style={styles.userRevenue}>{user.revenue}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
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
  trend,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: string;
}) {
  return (
    <Card style={styles.statCard}>
      <View style={styles.statIcon}>{icon}</View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statTrend}>{trend}</Text>
    </Card>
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  statIcon: {
    marginBottom: spacing.sm,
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
    marginBottom: spacing.xs,
  },
  statTrend: {
    fontSize: 10,
    color: colors.text.tertiary,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  actionCard: {
    marginBottom: spacing.md,
  },
  actionIcon: {
    marginBottom: spacing.sm,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  actionDescription: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  revenueCard: {
    padding: spacing.lg,
  },
  revenueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  revenueRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  revenueLabel: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  revenueValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.success,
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
    maxHeight: '80%',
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
  modalScroll: {
    maxHeight: '85%',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: 4,
    marginBottom: spacing.lg,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  toggleButtonActive: {
    backgroundColor: colors.primary,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  toggleTextActive: {
    color: colors.surface,
  },
  revenueBreakdown: {
    paddingBottom: spacing.xl,
  },
  breakdownTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  breakdownLabel: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  breakdownValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.success,
  },
  graphPlaceholder: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 150,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  graphBar: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    marginHorizontal: spacing.xs,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: spacing.xs,
  },
  graphLabel: {
    fontSize: 10,
    color: colors.surface,
    fontWeight: '600',
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  userEmail: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  userType: {
    fontSize: 12,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  userRevenue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.success,
  },
});
