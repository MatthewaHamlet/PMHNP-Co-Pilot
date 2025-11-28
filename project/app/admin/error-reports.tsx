import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';

type ErrorReport = {
  id: string;
  user_email: string;
  error_type: string;
  title: string;
  description: string;
  screen: string;
  status: 'new' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
};

export default function ErrorReportsScreen() {
  const [reports, setReports] = useState<ErrorReport[]>([]);
  const [filter, setFilter] = useState<'all' | 'new' | 'in_progress' | 'resolved'>('all');

  useEffect(() => {
    setReports([
      {
        id: '1',
        user_email: 'user1@example.com',
        error_type: 'bug',
        title: 'Quiz timer not working',
        description: 'The quiz timer stops randomly during the test.',
        screen: 'Quiz Screen',
        status: 'new',
        created_at: '2025-11-24T10:30:00Z',
      },
      {
        id: '2',
        user_email: 'user2@example.com',
        error_type: 'ui_issue',
        title: 'Button overlapping text',
        description: 'On small screens, the submit button overlaps with question text.',
        screen: 'Study Screen',
        status: 'in_progress',
        created_at: '2025-11-23T15:45:00Z',
      },
      {
        id: '3',
        user_email: 'user3@example.com',
        error_type: 'crash',
        title: 'App crashes on review',
        description: 'App crashes when trying to review wrong answers.',
        screen: 'Review Screen',
        status: 'new',
        created_at: '2025-11-25T08:20:00Z',
      },
    ]);
  }, []);

  const filteredReports = filter === 'all'
    ? reports
    : reports.filter(r => r.status === filter);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new':
        return <AlertCircle size={20} color={colors.warning} />;
      case 'in_progress':
        return <Clock size={20} color={colors.accent} />;
      case 'resolved':
        return <CheckCircle size={20} color={colors.success} />;
      case 'closed':
        return <XCircle size={20} color={colors.text.tertiary} />;
      default:
        return <AlertCircle size={20} color={colors.text.secondary} />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'bug':
        return colors.error;
      case 'crash':
        return colors.warning;
      case 'ui_issue':
        return colors.accent;
      default:
        return colors.text.secondary;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Error Reports</Text>
          <Text style={styles.subtitle}>{filteredReports.length} reports</Text>
        </View>

        <View style={styles.filterRow}>
          <FilterButton
            label="All"
            active={filter === 'all'}
            onPress={() => setFilter('all')}
            count={reports.length}
          />
          <FilterButton
            label="New"
            active={filter === 'new'}
            onPress={() => setFilter('new')}
            count={reports.filter(r => r.status === 'new').length}
          />
          <FilterButton
            label="In Progress"
            active={filter === 'in_progress'}
            onPress={() => setFilter('in_progress')}
            count={reports.filter(r => r.status === 'in_progress').length}
          />
          <FilterButton
            label="Resolved"
            active={filter === 'resolved'}
            onPress={() => setFilter('resolved')}
            count={reports.filter(r => r.status === 'resolved').length}
          />
        </View>

        {filteredReports.map((report) => (
          <Card key={report.id} style={styles.reportCard}>
            <View style={styles.reportHeader}>
              <View style={styles.statusRow}>
                {getStatusIcon(report.status)}
                <Text style={styles.statusText}>{report.status.replace('_', ' ')}</Text>
              </View>
              <View style={[styles.typeBadge, { backgroundColor: getTypeColor(report.error_type) + '20' }]}>
                <Text style={[styles.typeText, { color: getTypeColor(report.error_type) }]}>
                  {report.error_type.replace('_', ' ')}
                </Text>
              </View>
            </View>

            <Text style={styles.reportTitle}>{report.title}</Text>
            <Text style={styles.reportDescription}>{report.description}</Text>

            <View style={styles.reportFooter}>
              <Text style={styles.footerText}>Screen: {report.screen}</Text>
              <Text style={styles.footerText}>By: {report.user_email}</Text>
            </View>

            <Text style={styles.dateText}>
              {new Date(report.created_at).toLocaleDateString()} at {new Date(report.created_at).toLocaleTimeString()}
            </Text>
          </Card>
        ))}

        {filteredReports.length === 0 && (
          <View style={styles.emptyState}>
            <AlertCircle size={48} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No error reports found</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function FilterButton({
  label,
  active,
  onPress,
  count
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  count: number;
}) {
  return (
    <TouchableOpacity
      style={[styles.filterButton, active && styles.filterButtonActive]}
      onPress={onPress}
    >
      <Text style={[styles.filterText, active && styles.filterTextActive]}>
        {label} ({count})
      </Text>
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
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  filterButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.secondary,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  reportCard: {
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.secondary,
    textTransform: 'capitalize',
  },
  typeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  reportDescription: {
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  reportFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  footerText: {
    fontSize: 12,
    color: colors.text.tertiary,
    marginBottom: spacing.xs,
  },
  dateText: {
    fontSize: 11,
    color: colors.text.tertiary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl * 2,
  },
  emptyText: {
    fontSize: 16,
    color: colors.text.tertiary,
    marginTop: spacing.md,
  },
});
