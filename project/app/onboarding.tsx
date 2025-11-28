import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, TextInput as RNTextInput, Switch } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ChevronDown, CheckCircle2, User, GraduationCap, School, Calendar, BookOpen, Target } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Button from '@/components/Button';
import Card from '@/components/Card';
import { NeuronNetworkIcon } from '@/components/AppIcon';

const SCHOOLS = ['University of Arizona', 'Johns Hopkins', 'Columbia', 'Vanderbilt', 'Duke', 'Yale', 'Other'];
const PROGRAMS = ['FNP to PMHNP', 'Direct Entry PMHNP', 'Post-Master\'s Certificate', 'DNP', 'Other'];
const STUDY_HABITS = ['Morning (6am-12pm)', 'Afternoon (12pm-6pm)', 'Evening (6pm-12am)', 'Late Night (12am-6am)'];
const FOCUS_AREAS = ['Pharmacology', 'Psychotherapy', 'Diagnostic Criteria', 'Neurobiology', 'Clinical Assessment', 'Ethics & Law'];

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  const [showSchoolPicker, setShowSchoolPicker] = useState(false);
  const [program, setProgram] = useState('');
  const [showProgramPicker, setShowProgramPicker] = useState(false);
  const [graduationDate, setGraduationDate] = useState('');
  const [testDate, setTestDate] = useState('');
  const [studyHabits, setStudyHabits] = useState<string[]>([]);
  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [takeAssessment, setTakeAssessment] = useState(false);

  const totalSteps = 4;

  const toggleStudyHabit = (habit: string) => {
    if (studyHabits.includes(habit)) {
      setStudyHabits(studyHabits.filter(h => h !== habit));
    } else {
      setStudyHabits([...studyHabits, habit]);
    }
  };

  const toggleFocusArea = (area: string) => {
    if (focusAreas.includes(area)) {
      setFocusAreas(focusAreas.filter(a => a !== area));
    } else {
      setFocusAreas([...focusAreas, area]);
    }
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = () => {
    if (takeAssessment) {
      router.replace('/test-exam?mode=assessment');
    } else {
      router.replace('/(tabs)');
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return name.trim().length > 0;
      case 2:
        return school.trim().length > 0 && program.trim().length > 0;
      case 3:
        return graduationDate.trim().length > 0 && testDate.trim().length > 0;
      case 4:
        return studyHabits.length > 0;
      default:
        return false;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <NeuronNetworkIcon size={40} />
        <Text style={styles.headerTitle}>Welcome to PMHNP Co-Pilot</Text>
        <Text style={styles.headerSubtitle}>Let's personalize your study experience</Text>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(step / totalSteps) * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>Step {step} of {totalSteps}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {step === 1 && (
          <Card style={styles.stepCard}>
            <View style={styles.stepIcon}>
              <User size={32} color={colors.primary} />
            </View>
            <Text style={styles.stepTitle}>Tell us about yourself</Text>
            <Text style={styles.stepDescription}>What should we call you?</Text>

            <Text style={styles.inputLabel}>Full Name</Text>
            <RNTextInput
              style={styles.input}
              placeholder="Enter your name"
              placeholderTextColor={colors.text.tertiary}
              value={name}
              onChangeText={setName}
              autoFocus
            />
          </Card>
        )}

        {step === 2 && (
          <Card style={styles.stepCard}>
            <View style={styles.stepIcon}>
              <School size={32} color={colors.primary} />
            </View>
            <Text style={styles.stepTitle}>Your Education</Text>
            <Text style={styles.stepDescription}>Help us understand your academic background</Text>

            <Text style={styles.inputLabel}>School</Text>
            <TouchableOpacity
              style={styles.picker}
              onPress={() => setShowSchoolPicker(!showSchoolPicker)}
            >
              <Text style={[styles.pickerText, !school && styles.pickerPlaceholder]}>
                {school || 'Select your school'}
              </Text>
              <ChevronDown size={20} color={colors.text.secondary} />
            </TouchableOpacity>

            {showSchoolPicker && (
              <View style={styles.pickerOptions}>
                {SCHOOLS.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={styles.pickerOption}
                    onPress={() => {
                      setSchool(s);
                      setShowSchoolPicker(false);
                    }}
                  >
                    <Text style={styles.pickerOptionText}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {school === 'Other' && (
              <>
                <Text style={styles.inputLabel}>School Name</Text>
                <RNTextInput
                  style={styles.input}
                  placeholder="Enter school name"
                  placeholderTextColor={colors.text.tertiary}
                  value={school}
                  onChangeText={setSchool}
                />
              </>
            )}

            <Text style={styles.inputLabel}>Program</Text>
            <TouchableOpacity
              style={styles.picker}
              onPress={() => setShowProgramPicker(!showProgramPicker)}
            >
              <Text style={[styles.pickerText, !program && styles.pickerPlaceholder]}>
                {program || 'Select your program'}
              </Text>
              <ChevronDown size={20} color={colors.text.secondary} />
            </TouchableOpacity>

            {showProgramPicker && (
              <View style={styles.pickerOptions}>
                {PROGRAMS.map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={styles.pickerOption}
                    onPress={() => {
                      setProgram(p);
                      setShowProgramPicker(false);
                    }}
                  >
                    <Text style={styles.pickerOptionText}>{p}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </Card>
        )}

        {step === 3 && (
          <Card style={styles.stepCard}>
            <View style={styles.stepIcon}>
              <Calendar size={32} color={colors.primary} />
            </View>
            <Text style={styles.stepTitle}>Important Dates</Text>
            <Text style={styles.stepDescription}>When are your key milestones?</Text>

            <Text style={styles.inputLabel}>Graduation Date</Text>
            <RNTextInput
              style={styles.input}
              placeholder="e.g., May 2025"
              placeholderTextColor={colors.text.tertiary}
              value={graduationDate}
              onChangeText={setGraduationDate}
            />

            <Text style={styles.inputLabel}>Target Exam Date</Text>
            <RNTextInput
              style={styles.input}
              placeholder="e.g., June 2025"
              placeholderTextColor={colors.text.tertiary}
              value={testDate}
              onChangeText={setTestDate}
            />

            <View style={styles.infoBox}>
              <Target size={20} color={colors.accent} />
              <Text style={styles.infoText}>
                We'll create a personalized study plan based on your timeline
              </Text>
            </View>
          </Card>
        )}

        {step === 4 && (
          <Card style={styles.stepCard}>
            <View style={styles.stepIcon}>
              <BookOpen size={32} color={colors.primary} />
            </View>
            <Text style={styles.stepTitle}>Study Preferences</Text>
            <Text style={styles.stepDescription}>When do you study best?</Text>

            <Text style={styles.sectionLabel}>Preferred Study Times (Select all that apply)</Text>
            <View style={styles.optionsGrid}>
              {STUDY_HABITS.map((habit) => (
                <TouchableOpacity
                  key={habit}
                  style={[
                    styles.optionButton,
                    studyHabits.includes(habit) && styles.optionButtonSelected,
                  ]}
                  onPress={() => toggleStudyHabit(habit)}
                >
                  {studyHabits.includes(habit) && (
                    <CheckCircle2 size={18} color={colors.primary} />
                  )}
                  <Text
                    style={[
                      styles.optionButtonText,
                      studyHabits.includes(habit) && styles.optionButtonTextSelected,
                    ]}
                  >
                    {habit}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Areas to Focus (Optional)</Text>
            <View style={styles.optionsGrid}>
              {FOCUS_AREAS.map((area) => (
                <TouchableOpacity
                  key={area}
                  style={[
                    styles.optionButton,
                    focusAreas.includes(area) && styles.optionButtonSelected,
                  ]}
                  onPress={() => toggleFocusArea(area)}
                >
                  {focusAreas.includes(area) && (
                    <CheckCircle2 size={18} color={colors.primary} />
                  )}
                  <Text
                    style={[
                      styles.optionButtonText,
                      focusAreas.includes(area) && styles.optionButtonTextSelected,
                    ]}
                  >
                    {area}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Card style={styles.assessmentCard}>
              <View style={styles.assessmentRow}>
                <View style={styles.assessmentInfo}>
                  <GraduationCap size={24} color={colors.accent} />
                  <View style={styles.assessmentTextContainer}>
                    <Text style={styles.assessmentTitle}>Take Assessment Test</Text>
                    <Text style={styles.assessmentDescription}>
                      Get a personalized study plan based on your current knowledge
                    </Text>
                  </View>
                </View>
                <Switch
                  value={takeAssessment}
                  onValueChange={setTakeAssessment}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor={colors.surface}
                />
              </View>
            </Card>
          </Card>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {step > 1 && (
          <Button
            label="Back"
            onPress={handleBack}
            variant="secondary"
            size="md"
            style={styles.footerButton}
          />
        )}
        <Button
          label={step === totalSteps ? (takeAssessment ? 'Start Assessment' : 'Get Started') : 'Next'}
          onPress={handleNext}
          disabled={!canProceed()}
          size="md"
          style={styles.footerButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  progressContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  progressText: {
    fontSize: 12,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
  },
  stepCard: {
    padding: spacing.xl,
  },
  stepIcon: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  stepTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  stepDescription: {
    fontSize: 15,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 16,
    color: colors.text.primary,
    backgroundColor: colors.surface,
  },
  picker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  pickerText: {
    fontSize: 15,
    color: colors.text.primary,
  },
  pickerPlaceholder: {
    color: colors.text.tertiary,
  },
  pickerOptions: {
    marginTop: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  pickerOption: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pickerOptionText: {
    fontSize: 15,
    color: colors.text.primary,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.accent + '10',
    borderRadius: radius.md,
    marginTop: spacing.lg,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: colors.text.secondary,
    lineHeight: 18,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  optionsGrid: {
    gap: spacing.sm,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  optionButtonText: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  optionButtonTextSelected: {
    color: colors.primary,
  },
  assessmentCard: {
    padding: spacing.md,
    marginTop: spacing.lg,
    backgroundColor: colors.surfaceAlt,
  },
  assessmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assessmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
    marginRight: spacing.md,
  },
  assessmentTextContainer: {
    flex: 1,
  },
  assessmentTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  assessmentDescription: {
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  footerButton: {
    flex: 1,
  },
});
