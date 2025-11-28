import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '@/constants/colors';
import { NeuronNetworkIcon } from './AppIcon';

export default function AdminHeader() {
  return (
    <View style={styles.appHeader}>
      <View style={styles.iconTitleRow}>
        <NeuronNetworkIcon size={40} />
        <View>
          <Text style={styles.appTitle}>PMHNP Co-Pilot</Text>
          <Text style={styles.tagline}>Admin Panel</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  appHeader: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
});
