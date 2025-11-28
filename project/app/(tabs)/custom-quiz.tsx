import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { CheckSquare, Square, Plus, Minus, X } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';

type Subject = {
  id: string;
  name: string;
  color: string;
  description: string;
  availableQuestions: number;
};

export default function CustomQuizScreen() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<Set<string>>(new Set());
  const [questionCount, setQuestionCount] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: subjectsData, error: subjectsError } = await supabase
        .from('subjects')
        .select('id, name, description, color');

      if (subjectsError) throw subjectsError;

      const { data: questionsCount, error: countError } = await supabase
        .from('quiz_questions')
        .select('subject_id');

      if (countError) throw countError;

      const questionCountsBySubject: Record<string, number> = {};
      questionsCount?.forEach(q => {
        questionCountsBySubject[q.subject_id] = (questionCountsBySubject[q.subject_id] || 0) + 1;
      });

      const formattedSubjects: Subject[] = (subjectsData || []).map(subject => ({
        id: subject.id,
        name: subject.name,
        color: subject.color || colors.primary,
        description: subject.description || '',
        availableQuestions: questionCountsBySubject[subject.id] || 0,
      }));

      setSubjects(formattedSubjects);
    } catch (err) {
      console.error('Error loading subjects:', err);
      setError('Failed to load subjects. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSubject = (subjectId: string) => {
    const newSelected = new Set(selectedSubjects);
    if (newSelected.has(subjectId)) {
      newSelected.delete(subjectId);
    } else {
      newSelected.add(subjectId);
    }
    setSelectedSubjects(newSelected);
  };

  const adjustQuestionCount = (delta: number) => {
    const newCount = questionCount + delta;
    if (newCount >= 5 && newCount <= 50) {
      setQuestionCount(newCount);
    }
  };

  const getTotalAvailableQuestions = () => {
    return subjects
      .filter(s => selectedSubjects.has(s.id))
      .reduce((sum, s) => sum + s.availableQuestions, 0);
  };

  const canStartQuiz = selectedSubjects.size > 0 && questionCount <= getTotalAvailableQuestions();

  const handleStartQuiz = () => {
    if (canStartQuiz) {
      router.push('/quiz');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ marginTop: spacing.lg, color: colors.text.secondary }}>Loading subjects...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: colors.error, textAlign: 'center', paddingHorizontal: spacing.xl }}>{error}</Text>
          <Button label="Go Back" onPress={() => router.back()} size="md" style={{ marginTop: spacing.lg }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.exitButton} onPress={() => router.back()}>
          <X size={24} color={colors.text.primary} />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Custom Quiz</Text>
          <Text style={styles.subtitle}>
            Select subjects and number of questions
          </Text>
        </View>

        <Card style={styles.questionCountCard}>
          <Text style={styles.cardTitle}>Number of Questions</Text>
          <View style={styles.counterContainer}>
            <TouchableOpacity
              style={[styles.counterButton, questionCount <= 5 && styles.counterButtonDisabled]}
              onPress={() => adjustQuestionCount(-5)}
              disabled={questionCount <= 5}
            >
              <Minus size={20} color={questionCount <= 5 ? colors.text.tertiary : colors.primary} />
            </TouchableOpacity>

            <View style={styles.counterDisplay}>
              <Text style={styles.counterValue}>{questionCount}</Text>
              <Text style={styles.counterLabel}>questions</Text>
            </View>

            <TouchableOpacity
              style={[styles.counterButton, questionCount >= 50 && styles.counterButtonDisabled]}
              onPress={() => adjustQuestionCount(5)}
              disabled={questionCount >= 50}
            >
              <Plus size={20} color={questionCount >= 50 ? colors.text.tertiary : colors.primary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.rangeText}>Choose between 5 and 50 questions</Text>
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Subjects</Text>
          <Text style={styles.sectionSubtitle}>
            {selectedSubjects.size === 0
              ? 'Choose at least one subject'
              : `${selectedSubjects.size} subject${selectedSubjects.size > 1 ? 's' : ''} selected`}
          </Text>
        </View>

        {subjects.map((subject) => {
          const isSelected = selectedSubjects.has(subject.id);
          return (
            <TouchableOpacity
              key={subject.id}
              activeOpacity={0.7}
              onPress={() => toggleSubject(subject.id)}
            >
              <Card style={isSelected ? {...styles.subjectCard, ...styles.subjectCardSelected} : styles.subjectCard}>
                <View style={styles.subjectHeader}>
                  <View style={styles.subjectInfo}>
                    <View style={[styles.subjectDot, { backgroundColor: subject.color }]} />
                    <View style={styles.subjectTextContainer}>
                      <Text style={styles.subjectName}>{subject.name}</Text>
                      <Text style={styles.subjectDescription}>{subject.description}</Text>
                    </View>
                  </View>
                  {isSelected ? (
                    <CheckSquare size={24} color={colors.primary} />
                  ) : (
                    <Square size={24} color={colors.text.tertiary} />
                  )}
                </View>
                <Text style={styles.availableQuestions}>
                  {subject.availableQuestions} questions available
                </Text>
              </Card>
            </TouchableOpacity>
          );
        })}

        {selectedSubjects.size > 0 && (
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Quiz Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Selected subjects:</Text>
              <Text style={styles.summaryValue}>{selectedSubjects.size}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total questions:</Text>
              <Text style={styles.summaryValue}>{questionCount}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Available questions:</Text>
              <Text style={styles.summaryValue}>{getTotalAvailableQuestions()}</Text>
            </View>
          </Card>
        )}

        <Button
          label={canStartQuiz ? 'Start Quiz' : 'Select subjects to continue'}
          onPress={handleStartQuiz}
          disabled={!canStartQuiz}
          size="lg"
          style={styles.startButton}
        />
      </ScrollView>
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
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  exitButton: {
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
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
  questionCountCard: {
    padding: spacing.xl,
    marginBottom: spacing.xl,
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
    marginBottom: spacing.md,
  },
  counterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  counterButtonDisabled: {
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  counterDisplay: {
    alignItems: 'center',
    minWidth: 100,
  },
  counterValue: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.primary,
  },
  counterLabel: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  rangeText: {
    fontSize: 12,
    color: colors.text.tertiary,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  subjectCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  subjectCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '05',
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  subjectInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  subjectDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  subjectTextContainer: {
    flex: 1,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  subjectDescription: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  availableQuestions: {
    fontSize: 11,
    color: colors.text.tertiary,
  },
  summaryCard: {
    padding: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
    backgroundColor: colors.surfaceAlt,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  startButton: {
    marginTop: spacing.md,
  },
});
