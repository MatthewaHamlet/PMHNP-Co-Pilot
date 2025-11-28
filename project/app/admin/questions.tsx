import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Modal, TextInput as RNTextInput, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, X, CheckCircle, Upload } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { NeuronNetworkIcon } from '@/components/AppIcon';
import { supabase } from '@/lib/supabase';

type Question = {
  id: string;
  stem: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  rationale_a: string;
  rationale_b: string;
  rationale_c: string;
  rationale_d: string;
  subject_id: string;
  difficulty?: string;
  subject?: {
    name: string;
    color: string;
  };
};

type Subject = {
  id: string;
  name: string;
  color: string;
};

export default function QuestionsManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [newQuestion, setNewQuestion] = useState({
    stem: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: 'A',
    rationaleA: '',
    rationaleB: '',
    rationaleC: '',
    rationaleD: '',
    subjectId: '',
  });

  useEffect(() => {
    loadQuestions();
    loadSubjects();
  }, []);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('quiz_questions')
        .select(`
          *,
          subject:subjects(name, color)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setQuestions(data || []);
    } catch (error) {
      console.error('Error loading questions:', error);
      Alert.alert('Error', 'Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const loadSubjects = async () => {
    try {
      const { data, error } = await supabase
        .from('subjects')
        .select('id, name, color')
        .order('name');

      if (error) throw error;
      setSubjects(data || []);
    } catch (error) {
      console.error('Error loading subjects:', error);
    }
  };

  const filteredQuestions = questions.filter(q =>
    q.stem.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.subject?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddQuestion = async () => {
    if (!newQuestion.stem || !newQuestion.optionA || !newQuestion.optionB ||
        !newQuestion.optionC || !newQuestion.optionD || !newQuestion.subjectId) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      const { error } = await supabase.from('quiz_questions').insert({
        stem: newQuestion.stem,
        option_a: newQuestion.optionA,
        option_b: newQuestion.optionB,
        option_c: newQuestion.optionC,
        option_d: newQuestion.optionD,
        correct_answer: newQuestion.correctAnswer,
        rationale_a: newQuestion.rationaleA || 'Rationale not provided',
        rationale_b: newQuestion.rationaleB || 'Rationale not provided',
        rationale_c: newQuestion.rationaleC || 'Rationale not provided',
        rationale_d: newQuestion.rationaleD || 'Rationale not provided',
        subject_id: newQuestion.subjectId,
      });

      if (error) throw error;

      Alert.alert('Success', 'Question added successfully!');
      setShowAddForm(false);
      resetForm();
      loadQuestions();
    } catch (error) {
      console.error('Error adding question:', error);
      Alert.alert('Error', 'Failed to add question');
    }
  };

  const handleEditQuestion = async () => {
    if (!editingQuestion) return;

    if (!newQuestion.stem || !newQuestion.optionA || !newQuestion.optionB ||
        !newQuestion.optionC || !newQuestion.optionD || !newQuestion.subjectId) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      const { error } = await supabase
        .from('quiz_questions')
        .update({
          stem: newQuestion.stem,
          option_a: newQuestion.optionA,
          option_b: newQuestion.optionB,
          option_c: newQuestion.optionC,
          option_d: newQuestion.optionD,
          correct_answer: newQuestion.correctAnswer,
          rationale_a: newQuestion.rationaleA,
          rationale_b: newQuestion.rationaleB,
          rationale_c: newQuestion.rationaleC,
          rationale_d: newQuestion.rationaleD,
          subject_id: newQuestion.subjectId,
        })
        .eq('id', editingQuestion.id);

      if (error) throw error;

      Alert.alert('Success', 'Question updated successfully!');
      setEditingQuestion(null);
      resetForm();
      loadQuestions();
    } catch (error) {
      console.error('Error updating question:', error);
      Alert.alert('Error', 'Failed to update question');
    }
  };

  const handleDeleteQuestion = (questionId: string) => {
    Alert.alert(
      'Delete Question',
      'Are you sure you want to delete this question? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('quiz_questions')
                .delete()
                .eq('id', questionId);

              if (error) throw error;

              Alert.alert('Success', 'Question deleted successfully');
              loadQuestions();
            } catch (error) {
              console.error('Error deleting question:', error);
              Alert.alert('Error', 'Failed to delete question');
            }
          },
        },
      ]
    );
  };

  const openEditForm = (question: Question) => {
    setEditingQuestion(question);
    setNewQuestion({
      stem: question.stem,
      optionA: question.option_a,
      optionB: question.option_b,
      optionC: question.option_c,
      optionD: question.option_d,
      correctAnswer: question.correct_answer,
      rationaleA: question.rationale_a,
      rationaleB: question.rationale_b,
      rationaleC: question.rationale_c,
      rationaleD: question.rationale_d,
      subjectId: question.subject_id,
    });
    setShowAddForm(true);
  };

  const resetForm = () => {
    setNewQuestion({
      stem: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctAnswer: 'A',
      rationaleA: '',
      rationaleB: '',
      rationaleC: '',
      rationaleD: '',
      subjectId: subjects[0]?.id || '',
    });
  };

  const closeForm = () => {
    setShowAddForm(false);
    setEditingQuestion(null);
    resetForm();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView>
        <View style={styles.container}>
          <View style={styles.appHeader}>
            <View style={styles.iconTitleRow}>
              <NeuronNetworkIcon size={40} />
              <View>
                <Text style={styles.appTitle}>PMHNP Co-Pilot</Text>
                <Text style={styles.tagline}>Admin Panel</Text>
              </View>
            </View>
          </View>

          <View style={styles.header}>
            <Text style={styles.title}>Question Bank</Text>
            <Text style={styles.subtitle}>
              {questions.length} question{questions.length !== 1 ? 's' : ''} in database
            </Text>
          </View>

        <View style={styles.toolbar}>
          <View style={styles.searchContainer}>
            <Search size={20} color={colors.text.tertiary} />
            <RNTextInput
              style={styles.searchInput}
              placeholder="Search questions..."
              placeholderTextColor={colors.text.tertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity style={styles.addButton} onPress={() => setShowAddForm(true)}>
            <Plus size={20} color={colors.surface} />
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading questions...</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {filteredQuestions.length === 0 ? (
              <Card style={styles.emptyState}>
                <Text style={styles.emptyTitle}>
                  {searchQuery ? 'No questions found' : 'No Questions Yet'}
                </Text>
                <Text style={styles.emptyText}>
                  {searchQuery
                    ? 'Try adjusting your search query'
                    : 'Start building your question bank by adding your first question.'}
                </Text>
                {!searchQuery && (
                  <Button
                    label="Add First Question"
                    onPress={() => setShowAddForm(true)}
                    style={{ marginTop: spacing.md }}
                  />
                )}
              </Card>
            ) : (
              filteredQuestions.map((question) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  onEdit={() => openEditForm(question)}
                  onDelete={() => handleDeleteQuestion(question.id)}
                />
              ))
            )}
          </ScrollView>
        )}

        <Modal
          visible={showAddForm}
          animationType="slide"
          transparent={true}
          onRequestClose={closeForm}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    {editingQuestion ? 'Edit Question' : 'Add New Question'}
                  </Text>
                  <TouchableOpacity onPress={closeForm}>
                    <X size={24} color={colors.text.secondary} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.formScroll}>
                <Text style={styles.formLabel}>Subject *</Text>
                <View style={styles.subjectPicker}>
                  {subjects.map((subject) => (
                    <TouchableOpacity
                      key={subject.id}
                      style={[
                        styles.subjectOption,
                        newQuestion.subjectId === subject.id && styles.subjectOptionActive,
                      ]}
                      onPress={() => setNewQuestion({ ...newQuestion, subjectId: subject.id })}
                    >
                      <View style={[styles.subjectDot, { backgroundColor: subject.color }]} />
                      <Text style={styles.subjectOptionText}>{subject.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.formLabel}>Question Text *</Text>
                <RNTextInput
                  style={styles.formTextArea}
                  placeholder="Enter question stem..."
                  placeholderTextColor={colors.text.tertiary}
                  value={newQuestion.stem}
                  onChangeText={(text) => setNewQuestion({ ...newQuestion, stem: text })}
                  multiline
                  numberOfLines={4}
                />

                <Text style={styles.formLabel}>Answer Options *</Text>
                {['A', 'B', 'C', 'D'].map((letter) => (
                  <View key={letter}>
                    <View style={styles.optionRow}>
                      <TouchableOpacity
                        style={[
                          styles.radioButton,
                          newQuestion.correctAnswer === letter && styles.radioButtonActive,
                        ]}
                        onPress={() => setNewQuestion({ ...newQuestion, correctAnswer: letter })}
                      >
                        {newQuestion.correctAnswer === letter && (
                          <CheckCircle size={16} color={colors.primary} />
                        )}
                      </TouchableOpacity>
                      <RNTextInput
                        style={styles.optionInput}
                        placeholder={`Option ${letter} *`}
                        placeholderTextColor={colors.text.tertiary}
                        value={newQuestion[`option${letter}` as keyof typeof newQuestion] as string}
                        onChangeText={(text) =>
                          setNewQuestion({ ...newQuestion, [`option${letter}`]: text })
                        }
                      />
                    </View>
                    <Text style={styles.rationaleLabel}>Rationale for {letter}</Text>
                    <RNTextInput
                      style={styles.rationaleInput}
                      placeholder={`Explain why option ${letter} is ${newQuestion.correctAnswer === letter ? 'correct' : 'incorrect'}...`}
                      placeholderTextColor={colors.text.tertiary}
                      value={newQuestion[`rationale${letter}` as keyof typeof newQuestion] as string}
                      onChangeText={(text) =>
                        setNewQuestion({ ...newQuestion, [`rationale${letter}`]: text })
                      }
                      multiline
                      numberOfLines={2}
                    />
                  </View>
                ))}

                <Button
                  label={editingQuestion ? 'Update Question' : 'Add Question'}
                  onPress={editingQuestion ? handleEditQuestion : handleAddQuestion}
                  size="lg"
                  style={{ marginTop: spacing.lg, marginBottom: spacing.xl }}
                />
              </ScrollView>
            </View>
          </View>
          </KeyboardAvoidingView>
        </Modal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function QuestionCard({
  question,
  onEdit,
  onDelete,
}: {
  question: Question;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card style={styles.questionCard}>
      <View style={styles.questionHeader}>
        <View style={styles.questionBadges}>
          {question.subject && (
            <View style={[styles.badge, { backgroundColor: question.subject.color + '30' }]}>
              <Text style={styles.badgeText}>{question.subject.name}</Text>
            </View>
          )}
          <View style={[styles.badge, styles.answerBadge]}>
            <Text style={styles.badgeText}>Answer: {question.correct_answer}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.questionStem} numberOfLines={2}>
        {question.stem}
      </Text>
      <View style={styles.questionActions}>
        <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
          <Edit size={16} color={colors.primary} />
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={onDelete}>
          <Trash2 size={16} color={colors.error} />
          <Text style={[styles.actionText, { color: colors.error }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </Card>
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
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text.primary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  loadingContainer: {
    padding: spacing.xxl,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 14,
    color: colors.text.secondary,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  questionCard: {
    marginBottom: spacing.md,
  },
  questionHeader: {
    marginBottom: spacing.md,
  },
  questionBadges: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  answerBadge: {
    backgroundColor: colors.accent + '20',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text.primary,
  },
  questionStem: {
    fontSize: 14,
    color: colors.text.primary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  questionActions: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionText: {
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
    maxHeight: '90%',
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
  formScroll: {
    maxHeight: '85%',
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  subjectPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  subjectOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.border,
  },
  subjectOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  subjectDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  subjectOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text.primary,
  },
  formTextArea: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 14,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  radioButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  optionInput: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 14,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rationaleLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
    marginTop: spacing.xs,
  },
  rationaleInput: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.sm,
    fontSize: 13,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border,
    textAlignVertical: 'top',
    marginBottom: spacing.sm,
    minHeight: 60,
  },
});
