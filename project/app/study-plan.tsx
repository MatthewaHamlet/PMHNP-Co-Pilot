import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Switch, Modal } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ArrowLeft, Calendar, CheckCircle2, Bell, RefreshCw, Edit3, Clock, X } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';

type StudyTopic = {
  id: string;
  subject: string;
  daysPerWeek: number;
  questionsPerDay: number;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
};

export default function StudyPlanScreen() {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [studyDays, setStudyDays] = useState<string[]>(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  const [studyTime, setStudyTime] = useState('7:00 PM');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [studyTopics, setStudyTopics] = useState<StudyTopic[]>([
    { id: '1', subject: 'Pharmacology', daysPerWeek: 5, questionsPerDay: 20, priority: 'high', completed: false },
    { id: '2', subject: 'Psychotherapy', daysPerWeek: 4, questionsPerDay: 15, priority: 'high', completed: false },
    { id: '3', subject: 'Diagnostic Criteria', daysPerWeek: 4, questionsPerDay: 15, priority: 'medium', completed: false },
    { id: '4', subject: 'Neurobiology', daysPerWeek: 3, questionsPerDay: 10, priority: 'medium', completed: false },
    { id: '5', subject: 'Clinical Assessment', daysPerWeek: 3, questionsPerDay: 10, priority: 'low', completed: false },
    { id: '6', subject: 'Ethics & Law', daysPerWeek: 2, questionsPerDay: 10, priority: 'low', completed: false },
  ]);

  const handleRegeneratePlan = () => {
    alert('AI is regenerating your study plan based on your latest performance...');
  };

  const toggleTopicCompletion = (id: string) => {
    setStudyTopics(topics =>
      topics.map(topic =>
        topic.id === id ? { ...topic, completed: !topic.completed } : topic
      )
    );
  };

  const adjustDaysPerWeek = (id: string, delta: number) => {
    setStudyTopics(topics =>
      topics.map(topic =>
        topic.id === id
          ? { ...topic, daysPerWeek: Math.max(1, Math.min(7, topic.daysPerWeek + delta)) }
          : topic
      )
    );
  };

  const adjustQuestionsPerDay = (id: string, delta: number) => {
    setStudyTopics(topics =>
      topics.map(topic =>
        topic.id === id
          ? { ...topic, questionsPerDay: Math.max(5, Math.min(50, topic.questionsPerDay + delta)) }
          : topic
      )
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return colors.error;
      case 'medium': return colors.warning;
      case 'low': return colors.accent;
      default: return colors.text.secondary;
    }
  };

  const toggleStudyDay = (day: string) => {
    if (studyDays.includes(day)) {
      setStudyDays(studyDays.filter(d => d !== day));
    } else {
      setStudyDays([...studyDays, day]);
    }
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutes = ['00', '15', '30', '45'];
  const periods = ['AM', 'PM'];

  const handleTimeSelect = (hour: number, minute: string, period: string) => {
    setStudyTime(`${hour}:${minute} ${period}`);
    setShowTimePicker(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>AI Study Plan</Text>
        <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(!isEditing)}>
          <Edit3 size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <Card style={styles.headerCard}>
          <View style={styles.headerRow}>
            <Calendar size={24} color={colors.primary} />
            <View style={styles.headerInfo}>
              <Text style={styles.headerTitle}>Your Personalized Plan</Text>
              <Text style={styles.headerSubtitle}>Target Exam: June 2025</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>84</Text>
              <Text style={styles.statLabel}>Days Until Exam</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>1,680</Text>
              <Text style={styles.statLabel}>Total Questions</Text>
            </View>
          </View>
        </Card>

        <Card style={styles.notificationCard}>
          <View style={styles.notificationRow}>
            <View style={styles.notificationInfo}>
              <Bell size={20} color={colors.text.secondary} />
              <Text style={styles.notificationText}>Study Reminders</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
            />
          </View>
          {notificationsEnabled && (
            <>
              <TouchableOpacity
                style={styles.timeSelector}
                onPress={() => setShowTimePicker(true)}
              >
                <Clock size={18} color={colors.primary} />
                <Text style={styles.timeSelectorText}>Reminder Time: {studyTime}</Text>
              </TouchableOpacity>
              <View style={styles.daysSelector}>
                <Text style={styles.daysSelectorTitle}>Select Study Days</Text>
                <View style={styles.daysGrid}>
                  {daysOfWeek.map((day) => (
                    <TouchableOpacity
                      key={day}
                      style={[
                        styles.dayButton,
                        studyDays.includes(day) && styles.dayButtonSelected,
                      ]}
                      onPress={() => toggleStudyDay(day)}
                    >
                      <Text
                        style={[
                          styles.dayButtonText,
                          studyDays.includes(day) && styles.dayButtonTextSelected,
                        ]}
                      >
                        {day.substring(0, 3)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.selectedDaysText}>
                  {studyDays.length} {studyDays.length === 1 ? 'day' : 'days'} selected
                </Text>
              </View>
            </>
          )}
        </Card>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Weekly Study Schedule</Text>
            <TouchableOpacity onPress={handleRegeneratePlan}>
              <View style={styles.regenerateButton}>
                <RefreshCw size={16} color={colors.primary} />
                <Text style={styles.regenerateText}>Regenerate</Text>
              </View>
            </TouchableOpacity>
          </View>

          {studyTopics.map((topic) => (
            <Card key={topic.id} style={styles.topicCard}>
              <View style={styles.topicHeader}>
                <View style={styles.topicInfo}>
                  <TouchableOpacity onPress={() => toggleTopicCompletion(topic.id)}>
                    {topic.completed ? (
                      <CheckCircle2 size={24} color={colors.success} />
                    ) : (
                      <View style={styles.uncheckedCircle} />
                    )}
                  </TouchableOpacity>
                  <View style={styles.topicTextContainer}>
                    <Text style={[styles.topicName, topic.completed && styles.topicCompleted]}>
                      {topic.subject}
                    </Text>
                    <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(topic.priority) + '20' }]}>
                      <Text style={[styles.priorityText, { color: getPriorityColor(topic.priority) }]}>
                        {topic.priority.toUpperCase()} PRIORITY
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {isEditing && (
                <View style={styles.adjustmentSection}>
                  <View style={styles.adjustmentRow}>
                    <Text style={styles.adjustmentLabel}>Days per week:</Text>
                    <View style={styles.adjustmentControls}>
                      <TouchableOpacity
                        style={styles.adjustButton}
                        onPress={() => adjustDaysPerWeek(topic.id, -1)}
                      >
                        <Text style={styles.adjustButtonText}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.adjustmentValue}>{topic.daysPerWeek}</Text>
                      <TouchableOpacity
                        style={styles.adjustButton}
                        onPress={() => adjustDaysPerWeek(topic.id, 1)}
                      >
                        <Text style={styles.adjustButtonText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.adjustmentRow}>
                    <Text style={styles.adjustmentLabel}>Questions per day:</Text>
                    <View style={styles.adjustmentControls}>
                      <TouchableOpacity
                        style={styles.adjustButton}
                        onPress={() => adjustQuestionsPerDay(topic.id, -5)}
                      >
                        <Text style={styles.adjustButtonText}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.adjustmentValue}>{topic.questionsPerDay}</Text>
                      <TouchableOpacity
                        style={styles.adjustButton}
                        onPress={() => adjustQuestionsPerDay(topic.id, 5)}
                      >
                        <Text style={styles.adjustButtonText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}

              {!isEditing && (
                <View style={styles.topicStats}>
                  <Text style={styles.topicStat}>{topic.daysPerWeek}x per week</Text>
                  <Text style={styles.topicStat}>•</Text>
                  <Text style={styles.topicStat}>{topic.questionsPerDay} questions/day</Text>
                </View>
              )}
            </Card>
          ))}
        </View>

        {isEditing && (
          <Button
            label="Save Changes"
            onPress={() => {
              setIsEditing(false);
              alert('Study plan updated!');
            }}
            size="lg"
          />
        )}
      </ScrollView>

      <Modal
        visible={showTimePicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTimePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Set Reminder Time</Text>
              <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                <X size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.timePickerContainer}>
              <ScrollView style={styles.timeColumn}>
                {hours.map((hour) => (
                  <TouchableOpacity
                    key={hour}
                    style={styles.timeOption}
                    onPress={() => {
                      const [_, minute, period] = studyTime.match(/(\d+):(\d+)\s(\w+)/) || ['', '00', 'PM'];
                      handleTimeSelect(hour, minute, period);
                    }}
                  >
                    <Text style={styles.timeOptionText}>{hour}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <ScrollView style={styles.timeColumn}>
                {minutes.map((minute) => (
                  <TouchableOpacity
                    key={minute}
                    style={styles.timeOption}
                    onPress={() => {
                      const [_, hour, __, period] = studyTime.match(/(\d+):(\d+)\s(\w+)/) || ['', '7', '00', 'PM'];
                      handleTimeSelect(parseInt(hour), minute, period);
                    }}
                  >
                    <Text style={styles.timeOptionText}>{minute}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <ScrollView style={styles.timeColumn}>
                {periods.map((period) => (
                  <TouchableOpacity
                    key={period}
                    style={styles.timeOption}
                    onPress={() => {
                      const [_, hour, minute] = studyTime.match(/(\d+):(\d+)/) || ['', '7', '00'];
                      handleTimeSelect(parseInt(hour), minute, period);
                    }}
                  >
                    <Text style={styles.timeOptionText}>{period}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: spacing.sm,
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  editButton: {
    padding: spacing.sm,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
  },
  headerCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceAlt,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs / 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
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
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  notificationCard: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  notificationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  notificationText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  notificationDescription: {
    fontSize: 13,
    color: colors.text.secondary,
    marginTop: spacing.sm,
    lineHeight: 18,
  },
  daysSelector: {
    marginTop: spacing.lg,
  },
  daysSelectorTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dayButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minWidth: 60,
    alignItems: 'center',
  },
  dayButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '20',
  },
  dayButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  dayButtonTextSelected: {
    color: colors.primary,
  },
  selectedDaysText: {
    fontSize: 13,
    color: colors.text.tertiary,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  timeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.primary + '10',
    borderRadius: radius.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  timeSelectorText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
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
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  timePickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: spacing.md,
  },
  timeColumn: {
    flex: 1,
    maxHeight: 200,
  },
  timeOption: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  timeOptionText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
  },
  regenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  regenerateText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  topicCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  topicHeader: {
    marginBottom: spacing.sm,
  },
  topicInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  uncheckedCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
  },
  topicTextContainer: {
    flex: 1,
  },
  topicName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  topicCompleted: {
    textDecorationLine: 'line-through',
    color: colors.text.tertiary,
  },
  priorityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: radius.sm,
    alignSelf: 'flex-start',
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700',
  },
  topicStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  topicStat: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  adjustmentSection: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  adjustmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  adjustmentLabel: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  adjustmentControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  adjustButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.surface,
  },
  adjustmentValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    minWidth: 30,
    textAlign: 'center',
  },
});
