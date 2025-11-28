import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { colors, spacing, radius } from '@/constants/colors';
import {
  BrainLeafIcon,
  BookBrainIcon,
  MindGrowthIcon,
  StudyHeartIcon,
  NeuronNetworkIcon,
} from '@/components/AppIcon';
import Card from '@/components/Card';

export default function IconPreviewScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Choose Your App Icon</Text>
        <Text style={styles.subtitle}>Select the icon that best represents your study journey</Text>

        <Card style={styles.iconCard}>
          <BrainLeafIcon size={80} />
          <Text style={styles.iconName}>Brain Leaf</Text>
          <Text style={styles.iconDescription}>Growth and learning symbolized by organic brain shape</Text>
        </Card>

        <Card style={styles.iconCard}>
          <BookBrainIcon size={80} />
          <Text style={styles.iconName}>Book Brain</Text>
          <Text style={styles.iconDescription}>Knowledge meets mental health focus</Text>
        </Card>

        <Card style={styles.iconCard}>
          <MindGrowthIcon size={80} />
          <Text style={styles.iconName}>Mind Growth</Text>
          <Text style={styles.iconDescription}>Upward progress with friendly face</Text>
        </Card>

        <Card style={styles.iconCard}>
          <StudyHeartIcon size={80} />
          <Text style={styles.iconName}>Study Heart</Text>
          <Text style={styles.iconDescription}>Compassionate care with knowledge focus</Text>
        </Card>

        <Card style={styles.iconCard}>
          <NeuronNetworkIcon size={80} />
          <Text style={styles.iconName}>Neuron Network</Text>
          <Text style={styles.iconDescription}>Neural connections representing learning pathways</Text>
        </Card>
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: spacing.xl,
  },
  iconCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  iconName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  iconDescription: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
