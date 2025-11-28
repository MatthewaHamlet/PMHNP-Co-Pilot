import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ChevronDown, ChevronRight, Infinity, Target, CheckCircle2 } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { NeuronNetworkIcon } from '@/components/AppIcon';

const STUDY_AREAS = [
  'All Topics',
  'Psychopharmacology',
  'Child & Adolescent',
  'Adult Mental Health',
  'Geriatric Psychiatry',
  'Substance Use Disorders',
  'Diagnosis & Assessment',
  'Therapeutic Modalities',
  'Ethics & Legal Issues',
];

const QUESTION_COUNTS = [10, 20, 30, 50, 100];

export default function StudyScreen() {
  const router = useRouter();
  const [selectedAreas, setSelectedAreas] = useState<string[]>(['All Topics']);
  const [selectedCount, setSelectedCount] = useState(20);
  const [showAreaPicker, setShowAreaPicker] = useState(false);
  const [showCountPicker, setShowCountPicker] = useState(false);
  const [freeMode, setFreeMode] = useState(false);

  const toggleArea = (area: string) => {
    if (area === 'All Topics') {
      setSelectedAreas(['All Topics']);
    } else {
      const withoutAll = selectedAreas.filter(a => a !== 'All Topics');
      if (withoutAll.includes(area)) {
        const newAreas = withoutAll.filter(a => a !== area);
        setSelectedAreas(newAreas.length > 0 ? newAreas : ['All Topics']);
      } else {
        setSelectedAreas([...withoutAll, area]);
      }
    }
  };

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
          <Text style={styles.title}>Configure Study Session</Text>
          <Text style={styles.subtitle}>Customize your learning experience</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.push('/custom-quiz')}
        >
          <Card style={styles.customQuizBanner}>
            <View style={styles.bannerContent}>
              <Target size={32} color={colors.primary} />
              <View style={styles.bannerText}>
                <Text style={styles.bannerTitle}>Create Custom Quiz</Text>
                <Text style={styles.bannerDescription}>
                  Select specific subjects and practice your weak areas
                </Text>
              </View>
              <ChevronRight size={24} color={colors.primary} />
            </View>
          </Card>
        </TouchableOpacity>

        <Card>
          <Text style={styles.sectionLabel}>Study Areas (Select Multiple)</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => setShowAreaPicker(!showAreaPicker)}
            activeOpacity={0.7}
          >
            <Text style={styles.pickerText} numberOfLines={2}>
              {selectedAreas.join(', ')}
            </Text>
            <ChevronDown size={20} color={colors.text.secondary} />
          </TouchableOpacity>

          {showAreaPicker && (
            <View style={styles.pickerOptions}>
              {STUDY_AREAS.map((area) => (
                <TouchableOpacity
                  key={area}
                  style={[
                    styles.pickerOption,
                    selectedAreas.includes(area) && styles.pickerOptionSelected,
                  ]}
                  onPress={() => toggleArea(area)}
                >
                  <Text
                    style={[
                      styles.pickerOptionText,
                      selectedAreas.includes(area) && styles.pickerOptionTextSelected,
                    ]}
                  >
                    {area}
                  </Text>
                  {selectedAreas.includes(area) && (
                    <CheckCircle2 size={18} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={styles.doneButton}
                onPress={() => setShowAreaPicker(false)}
              >
                <Text style={styles.doneButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          )}
        </Card>

        <Card>
          <Text style={styles.sectionLabel}>Number of Questions</Text>

          <TouchableOpacity
            style={[styles.modeToggle, freeMode && styles.modeToggleActive]}
            onPress={() => setFreeMode(!freeMode)}
            activeOpacity={0.7}
          >
            <View style={styles.modeToggleContent}>
              <Infinity size={24} color={freeMode ? colors.surface : colors.accent} />
              <View style={styles.modeToggleText}>
                <Text style={[styles.modeToggleTitle, freeMode && styles.modeToggleTitleActive]}>
                  Free Mode
                </Text>
                <Text style={[styles.modeToggleDesc, freeMode && styles.modeToggleDescActive]}>
                  Answer unlimited questions
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {!freeMode && (
            <>
              <TouchableOpacity
                style={styles.picker}
                onPress={() => setShowCountPicker(!showCountPicker)}
                activeOpacity={0.7}
              >
                <Text style={styles.pickerText}>{selectedCount} Questions</Text>
                <ChevronDown size={20} color={colors.text.secondary} />
              </TouchableOpacity>

              {showCountPicker && (
                <View style={styles.pickerOptions}>
                  {QUESTION_COUNTS.map((count) => (
                    <TouchableOpacity
                      key={count}
                      style={[
                        styles.pickerOption,
                        selectedCount === count && styles.pickerOptionSelected,
                      ]}
                      onPress={() => {
                        setSelectedCount(count);
                        setShowCountPicker(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.pickerOptionText,
                          selectedCount === count && styles.pickerOptionTextSelected,
                        ]}
                      >
                        {count} Questions
                      </Text>
                      {selectedCount === count && (
                        <ChevronRight size={18} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </>
          )}
        </Card>

        <View style={styles.actions}>
          <Button
            label="Start Session"
            onPress={() => router.push(`/quiz?areas=${encodeURIComponent(selectedAreas.join(','))}&count=${freeMode ? 'unlimited' : selectedCount}`)}
            size="lg"
            style={{ flex: 1 }}
          />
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
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  picker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pickerText: {
    fontSize: 16,
    color: colors.text.primary,
    fontWeight: '500',
  },
  pickerOptions: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  pickerOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pickerOptionSelected: {
    backgroundColor: colors.primary + '10',
  },
  pickerOptionText: {
    fontSize: 15,
    color: colors.text.primary,
  },
  pickerOptionTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  doneButton: {
    padding: spacing.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    marginTop: spacing.sm,
    borderRadius: radius.md,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  modeToggle: {
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  modeToggleActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  modeToggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  modeToggleText: {
    flex: 1,
  },
  modeToggleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  modeToggleTitleActive: {
    color: colors.surface,
  },
  modeToggleDesc: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  modeToggleDescActive: {
    color: colors.surface,
    opacity: 0.9,
  },
  actions: {
    marginTop: spacing.lg,
  },
  customQuizBanner: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.secondary,
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  bannerText: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs / 2,
  },
  bannerDescription: {
    fontSize: 13,
    color: colors.text.secondary,
    lineHeight: 18,
  },
});
