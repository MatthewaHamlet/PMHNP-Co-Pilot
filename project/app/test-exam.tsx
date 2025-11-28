import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert, Modal, TextInput as RNTextInput } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Clock, Flag, ChevronLeft, ChevronRight, Grid3x3, CheckCircle2, X, MessageSquare, CheckCircle, XCircle, Send } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Button from '@/components/Button';
import Card from '@/components/Card';
import { supabase } from '@/lib/supabase';
import { getRandomQuestions } from '@/services/quizService';

type Question = {
  id: string;
  number: number;
  stem: string;
  options: { A: string; B: string; C: string; D: string };
  correctAnswer: string;
  rationales: { A: string; B: string; C: string; D: string };
  selectedAnswer: string | null;
  isFlagged: boolean;
  timeSpent: number;
  showRationale: boolean;
};

export default function TestExamScreen() {
  const router = useRouter();
  const { mode = 'simulation', count = '150', examId } = useLocalSearchParams<{ mode?: string; count?: string; examId?: string }>();
  const isStudyMode = mode === 'study';
  const questionCount = parseInt(count, 10) || 150;
  const timeLimit = questionCount * 72;

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showNavigator, setShowNavigator] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(timeLimit);
  const [isPaused, setIsPaused] = useState(false);
  const [showAITutor, setShowAITutor] = useState(false);
  const [aiMessage, setAIMessage] = useState('');
  const [aiConversation, setAIConversation] = useState<Array<{ role: 'user' | 'ai'; message: string }>>([]);
  const [currentExamId, setCurrentExamId] = useState<string | null>(examId || null);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Array<{ id: string; author: string; text: string; date: string; likes: number }>>([
    { id: '1', author: 'Sarah M.', text: 'This question really tests your understanding of clinical assessment. Remember to always rule out medical causes first!', date: '3 days ago', likes: 15 },
    { id: '2', author: 'John D.', text: 'I got this wrong the first time. The key is understanding the timeline and presentation.', date: '1 week ago', likes: 9 },
  ]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const loadExam = async () => {
      if (examId) {
        try {
          const { data: exam } = await supabase
            .from('practice_exams')
            .select('*, exam_questions(*)')
            .eq('id', examId)
            .single();

          if (exam) {
            setTimeRemaining(exam.time_limit_minutes * 60 - exam.time_spent_seconds);
            // Load questions from exam_questions
            // For now, we'll still use mock data but in production would load from DB
          }
        } catch (error) {
          console.error('Error loading exam:', error);
        }
      }
    };

    loadExam();
    loadQuestions();

    async function loadQuestions() {
      try {
        const dbQuestions = await getRandomQuestions(questionCount);

        const formattedQuestions: Question[] = dbQuestions.map((q, i) => ({
          id: q.id,
          number: i + 1,
          stem: q.stem,
          options: {
            A: q.option_a,
            B: q.option_b,
            C: q.option_c,
            D: q.option_d,
          },
          correctAnswer: q.correct_answer,
          rationales: {
            A: q.rationale_a,
            B: q.rationale_b,
            C: q.rationale_c,
            D: q.rationale_d,
          },
          selectedAnswer: null,
          isFlagged: false,
          showRationale: isStudyMode,
          timeSpent: 0,
        }));

        setQuestions(formattedQuestions);
      } catch (error) {
        console.error('Error loading questions:', error);
        const mockQuestions: Question[] = Array.from({ length: questionCount }, (_, i) => ({
          id: `q${i + 1}`,
          number: i + 1,
          stem: `Question ${i + 1}: A 45-year-old patient presents with symptoms requiring psychiatric evaluation. What is the most appropriate next step?`,
          options: {
            A: 'Option A - First treatment approach',
            B: 'Option B - Second treatment approach',
            C: 'Option C - Third treatment approach',
            D: 'Option D - Fourth treatment approach',
          },
          correctAnswer: 'C',
          rationales: {
            A: 'This approach is not optimal because it does not address the underlying condition adequately.',
            B: 'While this is a reasonable consideration, it is not the most evidence-based first step.',
            C: 'This is the correct answer. This approach follows current clinical guidelines and best practices for this presentation.',
            D: 'This option may be considered later in treatment but is not appropriate as the initial intervention.',
          },
          selectedAnswer: null,
          isFlagged: false,
          showRationale: false,
          timeSpent: 0,
        }));
        setQuestions(mockQuestions);
      }
    }

    // Auto-save every 30 seconds
    saveTimerRef.current = setInterval(() => {
      saveProgress();
    }, 30000);

    return () => {
      if (saveTimerRef.current) {
        clearInterval(saveTimerRef.current);
      }
    };
  }, [questionCount, examId]);

  useEffect(() => {
    if (!isStudyMode && !isPaused && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleSubmitExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPaused, timeRemaining]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const selectAnswer = (answer: string) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestion].selectedAnswer = answer;
    if (isStudyMode) {
      updatedQuestions[currentQuestion].showRationale = true;
    }
    setQuestions(updatedQuestions);
  };

  const handleExit = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (saveTimerRef.current) {
      clearInterval(saveTimerRef.current);
    }
    await saveProgress();
    router.back();
  };

  const saveProgress = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      if (!currentExamId) {
        const { data: newExam, error: examError } = await supabase
          .from('practice_exams')
          .insert({
            user_id: user.id,
            exam_type: isStudyMode ? 'practice' : 'full',
            total_questions: questionCount,
            time_limit_minutes: Math.floor(timeLimit / 60),
            time_spent_seconds: timeLimit - timeRemaining,
          })
          .select()
          .single();

        if (examError || !newExam) return;
        setCurrentExamId(newExam.id);

        const examQuestions = questions.map((q, idx) => ({
          exam_id: newExam.id,
          question_id: q.id,
          question_number: idx + 1,
          selected_answer: q.selectedAnswer,
          is_flagged: q.isFlagged,
          time_spent_seconds: q.timeSpent,
          is_correct: q.selectedAnswer === q.correctAnswer,
          answered_at: q.selectedAnswer ? new Date().toISOString() : null,
        }));

        await supabase.from('exam_questions').insert(examQuestions);
      } else {
        await supabase
          .from('practice_exams')
          .update({ time_spent_seconds: timeLimit - timeRemaining })
          .eq('id', currentExamId);

        for (const q of questions) {
          await supabase
            .from('exam_questions')
            .update({
              selected_answer: q.selectedAnswer,
              is_flagged: q.isFlagged,
              time_spent_seconds: q.timeSpent,
              is_correct: q.selectedAnswer === q.correctAnswer,
              answered_at: q.selectedAnswer ? new Date().toISOString() : null,
            })
            .eq('exam_id', currentExamId)
            .eq('question_number', q.number);
        }
      }
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const toggleFlag = () => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestion].isFlagged = !updatedQuestions[currentQuestion].isFlagged;
    setQuestions(updatedQuestions);
  };

  const goToQuestion = (index: number) => {
    setCurrentQuestion(index);
    setShowNavigator(false);
  };

  const handleNext = () => {
    if (isStudyMode && questions[currentQuestion].selectedAnswer && !questions[currentQuestion].showRationale) {
      const updatedQuestions = [...questions];
      updatedQuestions[currentQuestion].showRationale = true;
      setQuestions(updatedQuestions);
      return;
    }
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmitExam = () => {
    Alert.alert(
      'Submit Exam',
      'Are you sure you want to submit? You cannot change your answers after submission.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          onPress: () => {
            if (timerRef.current) {
              clearInterval(timerRef.current);
            }
            router.push('/test-results');
          },
        },
      ]
    );
  };

  const handleOpenAITutor = () => {
    const question = questions[currentQuestion];
    const initialMessage = {
      role: 'ai' as const,
      message: `I'm here to help you understand this question better. The question is about: "${question.stem.substring(0, 100)}..."\n\nWhat would you like to know?`,
    };
    setAIConversation([initialMessage]);
    setShowAITutor(true);
  };

  const handleSendAIMessage = () => {
    if (!aiMessage.trim()) return;

    const userMessage = { role: 'user' as const, message: aiMessage };
    const mockAIResponse = {
      role: 'ai' as const,
      message: `That's a great question! Let me help clarify that for you. The key concept here relates to clinical assessment and diagnosis. Would you like me to explain the rationale behind the correct answer or discuss why the other options are less appropriate?`,
    };

    setAIConversation([...aiConversation, userMessage, mockAIResponse]);
    setAIMessage('');
  };

  const handleSubmitComment = () => {
    if (!commentText.trim()) return;
    const newComment = {
      id: Date.now().toString(),
      author: 'You',
      text: commentText,
      date: 'Just now',
      likes: 0,
    };
    setComments([newComment, ...comments]);
    setCommentText('');
    setShowCommentModal(false);
  };

  const getAnsweredCount = () => questions.filter((q) => q.selectedAnswer !== null).length;
  const getFlaggedCount = () => questions.filter((q) => q.isFlagged).length;

  if (questions.length === 0) {
    return null;
  }

  const question = questions[currentQuestion];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.exitButton} onPress={handleExit}>
            <X size={20} color={colors.error} />
          </TouchableOpacity>

          {!isStudyMode && (
            <View style={styles.timerContainer}>
              <Clock size={20} color={timeRemaining < 600 ? colors.error : colors.primary} />
              <Text style={[styles.timerText, timeRemaining < 600 && styles.timerWarning]}>
                {formatTime(timeRemaining)}
              </Text>
            </View>
          )}

          <View style={styles.progressInfo}>
            <Text style={styles.progressText}>
              {currentQuestion + 1} / {questions.length}
            </Text>
            {isStudyMode && (
              <Text style={styles.modeLabel}>Study Mode</Text>
            )}
          </View>

          <TouchableOpacity style={styles.navigatorButton} onPress={() => setShowNavigator(!showNavigator)}>
            <Grid3x3 size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {showNavigator ? (
          <View style={styles.navigatorContainer}>
            <ScrollView contentContainerStyle={styles.navigatorGrid}>
              {questions.map((q, index) => (
                <TouchableOpacity
                  key={q.id}
                  style={[
                    styles.navigatorItem,
                    index === currentQuestion && styles.navigatorItemCurrent,
                    q.selectedAnswer && styles.navigatorItemAnswered,
                    q.isFlagged && styles.navigatorItemFlagged,
                  ]}
                  onPress={() => goToQuestion(index)}
                >
                  <Text
                    style={[
                      styles.navigatorItemText,
                      index === currentQuestion && styles.navigatorItemTextCurrent,
                      q.selectedAnswer && styles.navigatorItemTextAnswered,
                    ]}
                  >
                    {q.number}
                  </Text>
                  {q.isFlagged && (
                    <View style={styles.navigatorFlag}>
                      <Flag size={10} color={colors.warning} fill={colors.warning} />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.navigatorStats}>
              <View style={styles.navigatorStat}>
                <View style={[styles.navigatorLegend, { backgroundColor: colors.success }]} />
                <Text style={styles.navigatorStatText}>Answered: {getAnsweredCount()}</Text>
              </View>
              <View style={styles.navigatorStat}>
                <View style={[styles.navigatorLegend, { backgroundColor: colors.warning }]} />
                <Text style={styles.navigatorStatText}>Flagged: {getFlaggedCount()}</Text>
              </View>
            </View>

            <Button label="Close Navigator" onPress={() => setShowNavigator(false)} variant="secondary" size="md" />
          </View>
        ) : (
          <>
            <ScrollView contentContainerStyle={styles.questionContainer}>
              <Card>
                <Text style={styles.questionNumber}>Question {question.number}</Text>
                <Text style={styles.questionStem}>{question.stem}</Text>
              </Card>

              <View style={styles.optionsContainer}>
                {Object.entries(question.options).map(([key, value]) => {
                  const isSelected = question.selectedAnswer === key;
                  const isCorrect = key === question.correctAnswer;
                  const showFeedback = isStudyMode && question.showRationale && question.selectedAnswer;

                  return (
                    <View key={key}>
                      <TouchableOpacity
                        onPress={() => !showFeedback && selectAnswer(key)}
                        activeOpacity={showFeedback ? 1 : 0.7}
                        style={[
                          styles.optionCard,
                          isSelected && styles.optionCardSelected,
                          showFeedback && isCorrect && styles.optionCardCorrect,
                          showFeedback && isSelected && !isCorrect && styles.optionCardIncorrect,
                        ]}
                      >
                        <View style={styles.optionHeader}>
                          <View
                            style={[
                              styles.optionRadio,
                              isSelected && styles.optionRadioSelected,
                            ]}
                          >
                            {isSelected && !showFeedback && (
                              <View style={styles.optionRadioDot} />
                            )}
                          </View>
                          {showFeedback && isCorrect && (
                            <CheckCircle size={24} color={colors.success} />
                          )}
                          {showFeedback && isSelected && !isCorrect && (
                            <XCircle size={24} color={colors.error} />
                          )}
                          <View style={styles.optionContent}>
                            <Text style={styles.optionLetter}>{key}.</Text>
                            <Text style={styles.optionText}>{value}</Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                      {showFeedback && (isCorrect || isSelected) && (
                        <Card style={styles.rationaleCard}>
                          <Text style={styles.rationaleLabel}>
                            {isCorrect ? 'Correct Answer Rationale:' : 'Why This is Incorrect:'}
                          </Text>
                          <Text style={styles.rationaleText}>{question.rationales[key as keyof typeof question.rationales]}</Text>
                        </Card>
                      )}
                    </View>
                  );
                })}
              </View>

              {isStudyMode && question.showRationale && (
                <View>
                  <Button
                    label="Ask AI Tutor"
                    onPress={handleOpenAITutor}
                    variant="outline"
                    size="md"
                    style={styles.aiButton}
                  />

                  <Card style={styles.commentsSection}>
                    <View style={styles.commentsSectionHeader}>
                      <Text style={styles.commentsSectionTitle}>Student Comments ({comments.length})</Text>
                      <TouchableOpacity onPress={() => setShowCommentModal(true)}>
                        <Text style={styles.addCommentText}>+ Add Comment</Text>
                      </TouchableOpacity>
                    </View>

                    {comments.length > 0 ? (
                      <View style={styles.commentsList}>
                        {comments.slice(0, showComments ? comments.length : 2).map((comment) => (
                          <View key={comment.id} style={styles.commentItem}>
                            <View style={styles.commentHeader}>
                              <Text style={styles.commentAuthor}>{comment.author}</Text>
                              <Text style={styles.commentDate}>{comment.date}</Text>
                            </View>
                            <Text style={styles.commentText}>{comment.text}</Text>
                            <Text style={styles.commentLikes}>{comment.likes} helpful</Text>
                          </View>
                        ))}
                        {comments.length > 2 && (
                          <TouchableOpacity onPress={() => setShowComments(!showComments)}>
                            <Text style={styles.showMoreText}>
                              {showComments ? 'Show less' : `Show ${comments.length - 2} more comments`}
                            </Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    ) : (
                      <Text style={styles.noCommentsText}>No comments yet. Be the first to comment!</Text>
                    )}
                  </Card>
                </View>
              )}
            </ScrollView>

            <View style={styles.bottomBar}>
              <TouchableOpacity style={styles.flagButton} onPress={toggleFlag}>
                <Flag
                  size={20}
                  color={question.isFlagged ? colors.warning : colors.text.tertiary}
                  fill={question.isFlagged ? colors.warning : 'none'}
                />
                <Text style={[styles.flagText, question.isFlagged && styles.flagTextActive]}>
                  {question.isFlagged ? 'Flagged' : 'Flag'}
                </Text>
              </TouchableOpacity>

              <View style={styles.navigationButtons}>
                <Button
                  label="Previous"
                  onPress={handlePrevious}
                  disabled={currentQuestion === 0}
                  variant="secondary"
                  size="md"
                />
                {currentQuestion === questions.length - 1 ? (
                  <Button label="Submit Exam" onPress={handleSubmitExam} size="md" />
                ) : (
                  <Button label="Next" onPress={handleNext} size="md" />
                )}
              </View>
            </View>
          </>
        )}
      </View>

      <Modal
        visible={showAITutor}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAITutor(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleContainer}>
              <MessageSquare size={24} color={colors.primary} />
              <Text style={styles.modalTitle}>AI Tutor</Text>
            </View>
            <TouchableOpacity onPress={() => setShowAITutor(false)} style={styles.modalCloseButton}>
              <X size={24} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.conversationContainer} contentContainerStyle={styles.conversationContent}>
            {aiConversation.map((msg, index) => (
              <View
                key={index}
                style={[
                  styles.messageCard,
                  msg.role === 'user' ? styles.userMessage : styles.aiMessage,
                ]}
              >
                <Text style={styles.messageRole}>{msg.role === 'user' ? 'You' : 'AI Tutor'}</Text>
                <Text style={styles.messageText}>{msg.message}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.inputContainer}>
            <RNTextInput
              style={styles.input}
              placeholder="Ask your question..."
              placeholderTextColor={colors.text.tertiary}
              value={aiMessage}
              onChangeText={setAIMessage}
              multiline
              maxLength={500}
            />
            <TouchableOpacity
              style={[styles.sendButton, !aiMessage.trim() && styles.sendButtonDisabled]}
              onPress={handleSendAIMessage}
              disabled={!aiMessage.trim()}
            >
              <Send size={20} color={aiMessage.trim() ? colors.primary : colors.text.tertiary} />
            </TouchableOpacity>
          </View>
        </View>
        </View>
      </Modal>

      <Modal
        visible={showCommentModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCommentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Comment</Text>
              <TouchableOpacity onPress={() => setShowCommentModal(false)}>
                <X size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDescription}>
              Share your thoughts, insights, or questions about this question with other students.
            </Text>

            <RNTextInput
              style={styles.input}
              placeholder="Write your comment..."
              placeholderTextColor={colors.text.tertiary}
              value={commentText}
              onChangeText={setCommentText}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />

            <View style={styles.modalActions}>
              <Button
                label="Cancel"
                onPress={() => {
                  setCommentText('');
                  setShowCommentModal(false);
                }}
                variant="secondary"
                size="md"
              />
              <Button
                label="Post Comment"
                onPress={handleSubmitComment}
                disabled={!commentText.trim()}
                size="md"
              />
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
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  timerText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  timerWarning: {
    color: colors.error,
  },
  exitButton: {
    padding: spacing.sm,
  },
  progressInfo: {
    flex: 1,
    alignItems: 'center',
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  modeLabel: {
    fontSize: 11,
    color: colors.accent,
    marginTop: spacing.xs / 2,
  },
  navigatorButton: {
    padding: spacing.sm,
  },
  questionContainer: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  questionNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  questionStem: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.text.primary,
  },
  optionsContainer: {
    gap: spacing.md,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
  },
  optionCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '05',
  },
  optionCardCorrect: {
    borderColor: colors.success,
    backgroundColor: colors.success + '10',
  },
  optionCardIncorrect: {
    borderColor: colors.error,
    backgroundColor: colors.error + '10',
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  optionRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  optionRadioSelected: {
    borderColor: colors.primary,
  },
  optionRadioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  optionContent: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  optionLetter: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text.primary,
  },
  rationaleCard: {
    marginTop: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surfaceAlt,
  },
  rationaleLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  rationaleText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.secondary,
  },
  aiButton: {
    marginTop: spacing.lg,
  },
  commentsSection: {
    marginTop: spacing.md,
    padding: spacing.lg,
  },
  commentsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  commentsSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
  },
  addCommentText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  commentsList: {
    gap: spacing.md,
  },
  commentItem: {
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  commentDate: {
    fontSize: 12,
    color: colors.text.tertiary,
  },
  commentText: {
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
    marginBottom: spacing.xs,
  },
  commentLikes: {
    fontSize: 12,
    color: colors.accent,
    fontWeight: '600',
  },
  showMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },
  noCommentsText: {
    fontSize: 14,
    color: colors.text.tertiary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  modalDescription: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'flex-end',
    marginTop: spacing.md,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  flagButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  flagText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.tertiary,
  },
  flagTextActive: {
    color: colors.warning,
  },
  navigationButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  navigatorContainer: {
    flex: 1,
    padding: spacing.lg,
  },
  navigatorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  navigatorItem: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  navigatorItemCurrent: {
    borderColor: colors.accent,
    backgroundColor: colors.accent + '10',
  },
  navigatorItemAnswered: {
    backgroundColor: colors.success + '20',
    borderColor: colors.success,
  },
  navigatorItemFlagged: {
    borderColor: colors.warning,
  },
  navigatorItemText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  navigatorItemTextCurrent: {
    color: colors.accent,
    fontWeight: '700',
  },
  navigatorItemTextAnswered: {
    color: colors.success,
    fontWeight: '700',
  },
  navigatorFlag: {
    position: 'absolute',
    top: 2,
    right: 2,
  },
  navigatorStats: {
    flexDirection: 'row',
    gap: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  navigatorStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  navigatorLegend: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  navigatorStatText: {
    fontSize: 13,
    color: colors.text.secondary,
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
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
  },
  modalCloseButton: {
    padding: spacing.sm,
  },
  conversationContainer: {
    flex: 1,
  },
  conversationContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  messageCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  userMessage: {
    backgroundColor: colors.primary + '10',
    alignSelf: 'flex-end',
    maxWidth: '80%',
  },
  aiMessage: {
    backgroundColor: colors.surface,
    alignSelf: 'flex-start',
    maxWidth: '80%',
  },
  messageRole: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text.primary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: spacing.md,
    fontSize: 15,
    color: colors.text.primary,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.primary + '10',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.background,
  },
});
