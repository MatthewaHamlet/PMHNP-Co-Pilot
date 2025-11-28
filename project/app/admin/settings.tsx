import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { LogOut, Database, Users, FileText, Settings as SettingsIcon } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';

export default function AdminSettings() {
  const router = useRouter();

  const handleLogout = () => {
    router.replace('/admin-login');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Admin Settings</Text>
          <Text style={styles.subtitle}>Configuration and system management</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Information</Text>

          <Card style={styles.infoCard}>
            <Text style={styles.infoLabel}>Database Status</Text>
            <Text style={styles.infoValue}>Connected</Text>
          </Card>

          <Card style={styles.infoCard}>
            <Text style={styles.infoLabel}>App Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </Card>

          <Card style={styles.infoCard}>
            <Text style={styles.infoLabel}>Last Backup</Text>
            <Text style={styles.infoValue}>Never</Text>
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Management</Text>

          <TouchableOpacity style={styles.actionButton}>
            <Database size={20} color={colors.text.secondary} />
            <Text style={styles.actionText}>Export Question Database</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Users size={20} color={colors.text.secondary} />
            <Text style={styles.actionText}>Export User Data</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <FileText size={20} color={colors.text.secondary} />
            <Text style={styles.actionText}>Generate Reports</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <SettingsIcon size={20} color={colors.text.secondary} />
            <Text style={styles.actionText}>System Configuration</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          <TouchableOpacity style={styles.actionButton} onPress={handleLogout}>
            <LogOut size={20} color={colors.error} />
            <Text style={[styles.actionText, { color: colors.error }]}>Log Out</Text>
          </TouchableOpacity>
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
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text.secondary,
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
  infoCard: {
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.text.tertiary,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 16,
    color: colors.text.primary,
    fontWeight: '600',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.secondary,
  },
});
