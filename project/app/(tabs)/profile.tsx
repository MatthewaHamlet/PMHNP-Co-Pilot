import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Modal } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { User, Settings, LogOut, Award, TrendingUp, Calendar, Camera } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { NeuronNetworkIcon } from '@/components/AppIcon';
import { useAuth } from '@/contexts/AuthContext';

const AVATARS = [
  { id: '1', emoji: '👨‍⚕️', label: 'Doctor' },
  { id: '2', emoji: '👩‍⚕️', label: 'Nurse' },
  { id: '3', emoji: '🧑‍🎓', label: 'Student' },
  { id: '4', emoji: '👨‍💼', label: 'Professional' },
  { id: '5', emoji: '👩‍💼', label: 'Professional' },
  { id: '6', emoji: '🦸', label: 'Hero' },
  { id: '7', emoji: '🧠', label: 'Brain' },
  { id: '8', emoji: '💚', label: 'Heart' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState('👨‍⚕️');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerType, setDatePickerType] = useState<'test' | 'graduation'>('test');
  const [testDate, setTestDate] = useState('June 15, 2025');
  const [graduationDate, setGraduationDate] = useState('May 10, 2025');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [showDayPicker, setShowDayPicker] = useState(false);

  const handleAvatarSelect = (emoji: string) => {
    setSelectedAvatar(emoji);
    setShowAvatarPicker(false);
  };

  const openDatePicker = (type: 'test' | 'graduation') => {
    setDatePickerType(type);
    setShowDatePicker(true);
  };

  const handleMonthYearSelect = (month: string, year: string) => {
    setSelectedMonth(month);
    setSelectedYear(year);
    setShowDayPicker(true);
  };

  const handleDaySelect = (day: number) => {
    const selectedDate = `${selectedMonth} ${day}, ${selectedYear}`;
    if (datePickerType === 'test') {
      setTestDate(selectedDate);
    } else {
      setGraduationDate(selectedDate);
    }
    setShowDatePicker(false);
    setShowDayPicker(false);
  };

  const getDaysInMonth = (month: string, year: string) => {
    const monthIndex = months.indexOf(month);
    const daysInMonth = new Date(parseInt(year), monthIndex + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  };

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const years = Array.from({ length: 5 }, (_, i) => (new Date().getFullYear() + i).toString());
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
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={() => setShowAvatarPicker(true)}
          >
            <Text style={styles.avatarEmoji}>{selectedAvatar}</Text>
            <View style={styles.cameraIcon}>
              <Camera size={16} color={colors.surface} />
            </View>
          </TouchableOpacity>
          <Text style={styles.name}>Student Name</Text>
          <Text style={styles.email}>student@example.com</Text>
        </View>

        <Card>
          <View style={styles.statsRow}>
            <StatItem icon={<Award size={20} color={colors.success} />} label="Questions" value="240" />
            <StatItem icon={<TrendingUp size={20} color={colors.accent} />} label="Accuracy" value="78%" />
            <StatItem icon={<Calendar size={20} color={colors.primary} />} label="Streak" value="7 days" />
          </View>
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Study Profile</Text>

          <Card style={styles.infoCard}>
            <Text style={styles.infoLabel}>Study Stage</Text>
            <Text style={styles.infoValue}>Mid-program</Text>
          </Card>

          <TouchableOpacity onPress={() => openDatePicker('test')}>
            <Card style={styles.infoCard}>
              <Text style={styles.infoLabel}>Target Exam Date</Text>
              <Text style={styles.infoValue}>{testDate}</Text>
            </Card>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => openDatePicker('graduation')}>
            <Card style={styles.infoCard}>
              <Text style={styles.infoLabel}>Graduation Date</Text>
              <Text style={styles.infoValue}>{graduationDate}</Text>
            </Card>
          </TouchableOpacity>

          <Card style={styles.infoCard}>
            <Text style={styles.infoLabel}>Focus Areas</Text>
            <Text style={styles.infoValue}>Psychopharmacology, Child/Adolescent</Text>
          </Card>
        </View>

        <Card style={styles.studyPlanCard}>
          <Text style={styles.studyPlanTitle}>AI Study Plan</Text>
          <Text style={styles.studyPlanDescription}>
            Get a personalized study plan based on your test date and progress
          </Text>
          <Button
            label="View Study Plan"
            onPress={() => router.push('/study-plan')}
            variant="secondary"
            size="md"
          />
        </Card>

        <View style={styles.actionsSection}>
          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/settings')}>
            <Settings size={20} color={colors.text.secondary} />
            <Text style={styles.actionText}>Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={signOut}>
            <LogOut size={20} color={colors.error} />
            <Text style={[styles.actionText, { color: colors.error }]}>Log Out</Text>
          </TouchableOpacity>
        </View>

        <Modal
          visible={showAvatarPicker}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAvatarPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Choose Avatar</Text>
                <TouchableOpacity onPress={() => setShowAvatarPicker(false)}>
                  <Text style={styles.closeText}>Done</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.avatarGrid}>
                {AVATARS.map((avatar) => (
                  <TouchableOpacity
                    key={avatar.id}
                    style={[
                      styles.avatarOption,
                      selectedAvatar === avatar.emoji && styles.avatarOptionSelected,
                    ]}
                    onPress={() => handleAvatarSelect(avatar.emoji)}
                  >
                    <Text style={styles.avatarOptionEmoji}>{avatar.emoji}</Text>
                    <Text style={styles.avatarOptionLabel}>{avatar.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          visible={showDatePicker}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  Select {datePickerType === 'test' ? 'Test' : 'Graduation'} Date
                </Text>
                <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                  <Text style={styles.closeText}>Cancel</Text>
                </TouchableOpacity>
              </View>

              {!showDayPicker ? (
                <ScrollView style={styles.datePickerScroll}>
                  {years.map((year) => (
                    <View key={year} style={styles.yearSection}>
                      <Text style={styles.yearHeader}>{year}</Text>
                      <View style={styles.monthsGrid}>
                        {months.map((month) => (
                          <TouchableOpacity
                            key={`${month}-${year}`}
                            style={styles.monthOption}
                            onPress={() => handleMonthYearSelect(month, year)}
                          >
                            <Text style={styles.monthText}>{month}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  ))}
                </ScrollView>
              ) : (
                <View style={styles.dayPickerContainer}>
                  <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => setShowDayPicker(false)}
                  >
                    <Text style={styles.backButtonText}>← Back to Months</Text>
                  </TouchableOpacity>
                  <Text style={styles.dayPickerTitle}>{selectedMonth} {selectedYear}</Text>
                  <View style={styles.daysGrid}>
                    {getDaysInMonth(selectedMonth, selectedYear).map((day) => (
                      <TouchableOpacity
                        key={day}
                        style={styles.dayOption}
                        onPress={() => handleDaySelect(day)}
                      >
                        <Text style={styles.dayText}>{day}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.statItem}>
      {icon}
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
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
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  email: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
  },
  statLabel: {
    fontSize: 12,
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
  studyPlanCard: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.accent + '10',
    borderWidth: 2,
    borderColor: colors.accent,
  },
  studyPlanTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  studyPlanDescription: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  actionsSection: {
    gap: spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    gap: spacing.md,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  avatarEmoji: {
    fontSize: 40,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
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
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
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
  closeText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  avatarOption: {
    width: '22%',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.border,
  },
  avatarOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  avatarOptionEmoji: {
    fontSize: 36,
    marginBottom: spacing.xs,
  },
  avatarOptionLabel: {
    fontSize: 10,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  datePickerScroll: {
    maxHeight: 400,
  },
  yearSection: {
    marginBottom: spacing.lg,
  },
  yearHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.md,
  },
  monthsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  monthOption: {
    width: '30%',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  monthText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  dayPickerContainer: {
    padding: spacing.md,
  },
  backButton: {
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  backButtonText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  dayPickerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  dayOption: {
    width: 45,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dayText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
});
