import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { CheckCircle2, Circle, X } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Button from '@/components/Button';
import Card from '@/components/Card';
import { NeuronNetworkIcon } from '@/components/AppIcon';
import { getRandomQuestions, startQuizAttempt, submitQuestionResponse, completeQuizAttempt, QuizQuestion } from '@/services/quizService';
import { supabase } from '@/lib/supabase';

export default function QuizScreen() {
  const router = useRouter();
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showRationale, setShowRationale] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quizAttemptId, setQuizAttemptId] = useState<string | null>(null);
  const [correctAnswers, setCorrectAnswers] = useState(0);

  useEffect(() => {
    loadQuiz();
  }, []);

  const loadQuiz = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('Please sign in to take quizzes');
        return;
      }

      const fetchedQuestions = await getRandomQuestions(10);

      if (fetchedQuestions.length === 0) {
        setError('No questions available. Please contact support.');
        return;
      }

      setQuestions(fetchedQuestions);

      const attempt = await startQuizAttempt(user.id, 'practice', fetchedQuestions.length);
      setQuizAttemptId(attempt.id);
    } catch (err) {
      console.error('Error loading quiz:', err);
      setError('Failed to load quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleExit = () => {
    router.back();
  };

  const handleSubmit = async () => {
    if (!selectedOption || !questions[currentQuestionIndex]) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const currentQuestion = questions[currentQuestionIndex];
      const isCorrect = selectedOption === currentQuestion.correct_answer;

      if (isCorrect) {
        setCorrectAnswers(prev => prev + 1);
      }

      await submitQuestionResponse(
        user.id,
        currentQuestion.id,
        currentQuestion.subject_id,
        selectedOption,
        currentQuestion.correct_answer,
        quizAttemptId || undefined
      );

      setShowRationale(true);
    } catch (err) {
      console.error('Error submitting answer:', err);
    }
  };

  const handleNext = async () => {
    if (currentQuestionIndex === questions.length - 1) {
      if (quizAttemptId) {
        await completeQuizAttempt(quizAttemptId, correctAnswers, questions.length);
      }
      router.push('/test-results');
      return;
    }

    setCurrentQuestionIndex(prev => prev + 1);
    setSelectedOption(null);
    setShowRationale(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, styles.centerContent]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading quiz questions...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, styles.centerContent]}>
          <Text style={styles.errorText}>{error}</Text>
          <Button label="Go Back" onPress={() => router.back()} size="md" style={{ marginTop: spacing.lg }} />
        </View>
      </SafeAreaView>
    );
  }

  if (questions.length === 0) {
    return null;
  }

  const currentQuestion = questions[currentQuestionIndex];
  const isCorrect = selectedOption === currentQuestion.correct_answer;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.appHeader}>
          <View style={styles.iconTitleRow}>
            <NeuronNetworkIcon size={36} />
            <View>
              <Text style={styles.appTitle}>PMHNP Co-Pilot</Text>
              <Text style={styles.tagline}>Your Study Partner</Text>
            </View>
          </View>
        </View>

        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.progress}>
              Question {currentQuestionIndex + 1} of {questions.length}
            </Text>
            <TouchableOpacity onPress={handleExit} style={styles.exitButton}>
              <X size={20} color={colors.error} />
            </TouchableOpacity>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }]} />
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Card>
            <Text style={styles.stem}>{currentQuestion.stem}</Text>
          </Card>

          <View style={styles.optionsContainer}>
            {['A', 'B', 'C', 'D'].map((key) => {
              const optionKey = `option_${key.toLowerCase()}` as keyof QuizQuestion;
              const optionText = currentQuestion[optionKey] as string;

              return (
                <OptionCard
                  key={key}
                  letter={key}
                  text={optionText}
                  selected={selectedOption === key}
                  correct={showRationale && key === currentQuestion.correct_answer}
                  incorrect={showRationale && selectedOption === key && key !== currentQuestion.correct_answer}
                  disabled={showRationale}
                  onPress={() => setSelectedOption(key)}
                />
              );
            })}
          </View>

          {showRationale && (
            <Card style={styles.rationaleCard}>
              <View style={styles.rationaleHeader}>
                {isCorrect ? (
                  <CheckCircle2 size={24} color={colors.success} />
                ) : (
                  <Circle size={24} color={colors.error} />
                )}
                <Text style={[styles.rationaleTitle, isCorrect ? styles.correct : styles.incorrect]}>
                  {isCorrect ? 'Correct!' : 'Incorrect'}
                </Text>
              </View>

              {['A', 'B', 'C', 'D'].map((key) => {
                const rationaleKey = `rationale_${key.toLowerCase()}` as keyof QuizQuestion;
                const rationale = currentQuestion[rationaleKey] as string;

                return (
                  <View key={key} style={styles.rationaleItem}>
                    <Text style={styles.rationaleLabel}>
                      Option {key}:{' '}
                      {key === currentQuestion.correct_answer && (
                        <Text style={styles.correctLabel}>(Correct)</Text>
                      )}
                    </Text>
                    <Text style={styles.rationaleText}>{rationale}</Text>
                  </View>
                );
              })}
            </Card>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {!showRationale ? (
            <Button
              label="Submit Answer"
              onPress={handleSubmit}
              disabled={!selectedOption}
              size="lg"
              style={{ width: '100%' }}
            />
          ) : (
            <Button
              label={currentQuestionIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
              onPress={handleNext}
              variant="secondary"
              size="lg"
              style={{ width: '100%' }}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

function OptionCard({
  letter,
  text,
  selected,
  correct,
  incorrect,
  disabled,
  onPress,
}: {
  letter: string;
  text: string;
  selected: boolean;
  correct: boolean;
  incorrect: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const borderColor = correct
    ? colors.success
    : incorrect
    ? colors.error
    : selected
    ? colors.primary
    : colors.border;

  const backgroundColor = correct
    ? colors.success + '10'
    : incorrect
    ? colors.error + '10'
    : selected
    ? colors.primary + '10'
    : colors.surface;

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.7}>
      <View style={[styles.optionCard, { borderColor, backgroundColor }]}>
        <View style={[styles.optionLetter, { borderColor }]}>
          <Text style={[styles.optionLetterText, { color: borderColor }]}>{letter}</Text>
        </View>
        <Text style={styles.optionText}>{text}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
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
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  tagline: {
    fontSize: 10,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  header: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  progress: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  exitButton: {
    padding: spacing.xs,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  stem: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.text.primary,
  },
  optionsContainer: {
    gap: spacing.md,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 2,
    gap: spacing.md,
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetterText: {
    fontSize: 16,
    fontWeight: '700',
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text.primary,
  },
  rationaleCard: {
    backgroundColor: colors.surfaceAlt,
    marginTop: spacing.lg,
  },
  rationaleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  rationaleTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  correct: {
    color: colors.success,
  },
  incorrect: {
    color: colors.error,
  },
  rationaleItem: {
    marginBottom: spacing.md,
  },
  rationaleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  correctLabel: {
    color: colors.success,
    fontWeight: '700',
  },
  rationaleText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.secondary,
  },
  footer: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: colors.text.secondary,
    marginTop: spacing.lg,
  },
  errorText: {
    fontSize: 16,
    color: colors.error,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
});
