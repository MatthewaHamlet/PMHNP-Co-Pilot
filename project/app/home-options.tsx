import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Flame, TrendingUp, CheckCircle2, Calendar } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Button from '@/components/Button';
import Card from '@/components/Card';
import {
  BrainLeafIcon,
  BookBrainIcon,
  MindGrowthIcon,
  StudyHeartIcon,
  NeuronNetworkIcon,
} from '@/components/AppIcon';

export function HomeOption1() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerCentered}>
          <BrainLeafIcon size={48} />
          <Text style={styles.appTitle}>PMHNP Co-Pilot</Text>
          <Text style={styles.tagline}>Your Study Partner</Text>
        </View>

        <View style={styles.greeting}>
          <Text style={styles.greetingText}>Hello, Student</Text>
          <Text style={styles.subheading}>Keep up the momentum</Text>
        </View>

        <Card>
          <Button label="Start Study Session" onPress={() => {}} size="lg" style={{ width: '100%' }} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

export function HomeOption2() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerLeft}>
          <View style={styles.iconTitleRow}>
            <BookBrainIcon size={40} />
            <View>
              <Text style={styles.appTitleSmall}>PMHNP Co-Pilot</Text>
              <Text style={styles.taglineSmall}>Your Study Partner</Text>
            </View>
          </View>
        </View>

        <View style={styles.greeting}>
          <Text style={styles.greetingText}>Hello, Student</Text>
          <Text style={styles.subheading}>Keep up the momentum</Text>
        </View>

        <Card>
          <Button label="Start Study Session" onPress={() => {}} size="lg" style={{ width: '100%' }} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

export function HomeOption3() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerBar}>
        <MindGrowthIcon size={36} />
        <Text style={styles.appTitleBar}>PMHNP Co-Pilot</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.greeting}>
          <Text style={styles.greetingText}>Hello, Student</Text>
          <Text style={styles.subheading}>Keep up the momentum</Text>
        </View>

        <Card>
          <Button label="Start Study Session" onPress={() => {}} size="lg" style={{ width: '100%' }} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function HomeOptionsPreview() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView>
        <View style={styles.previewContainer}>
          <Text style={styles.previewTitle}>Option 1: Centered Header</Text>
          <View style={styles.previewBox}>
            <HomeOption1 />
          </View>
        </View>

        <View style={styles.previewContainer}>
          <Text style={styles.previewTitle}>Option 2: Left-Aligned Row</Text>
          <View style={styles.previewBox}>
            <HomeOption2 />
          </View>
        </View>

        <View style={styles.previewContainer}>
          <Text style={styles.previewTitle}>Option 3: Top Bar</Text>
          <View style={styles.previewBox}>
            <HomeOption3 />
          </View>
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
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerCentered: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingTop: spacing.md,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    marginTop: spacing.md,
  },
  tagline: {
    fontSize: 12,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
    fontWeight: '500',
  },
  headerLeft: {
    marginBottom: spacing.lg,
  },
  iconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  appTitleSmall: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  taglineSmall: {
    fontSize: 11,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  appTitleBar: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
  },
  greeting: {
    marginBottom: spacing.xl,
  },
  greetingText: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  subheading: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  previewContainer: {
    padding: spacing.lg,
    borderBottomWidth: 4,
    borderBottomColor: colors.border,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  previewBox: {
    height: 400,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.border,
  },
});
