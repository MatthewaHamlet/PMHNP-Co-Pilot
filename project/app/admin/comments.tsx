import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, TextInput as RNTextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useState, useEffect } from 'react';
import { MessageSquare, Send, CheckCircle, Clock } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';

type QuestionComment = {
  id: string;
  question_id: string;
  question_text: string;
  user_email: string;
  comment: string;
  status: 'pending' | 'reviewed' | 'resolved';
  admin_response: string | null;
  created_at: string;
};

export default function QuestionCommentsScreen() {
  const [comments, setComments] = useState<QuestionComment[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed' | 'resolved'>('all');
  const [responseText, setResponseText] = useState<{ [key: string]: string }>({});
  const [expandedComment, setExpandedComment] = useState<string | null>(null);

  useEffect(() => {
    setComments([
      {
        id: '1',
        question_id: 'q1',
        question_text: 'Which medication is first-line for ADHD in adults?',
        user_email: 'student1@example.com',
        comment: 'I thought methylphenidate was first-line, but the answer says atomoxetine. Can you clarify?',
        status: 'pending',
        admin_response: null,
        created_at: '2025-11-24T14:30:00Z',
      },
      {
        id: '2',
        question_id: 'q2',
        question_text: 'What is the mechanism of action for SSRIs?',
        user_email: 'student2@example.com',
        comment: 'The explanation mentions serotonin reuptake, but I need more detail on how this affects mood.',
        status: 'reviewed',
        admin_response: 'Great question! SSRIs work by blocking the reuptake of serotonin in the synaptic cleft, which increases serotonin availability for neurotransmission. This leads to improved mood regulation over time.',
        created_at: '2025-11-23T10:15:00Z',
      },
      {
        id: '3',
        question_id: 'q3',
        question_text: 'Which antipsychotic has the highest risk of metabolic side effects?',
        user_email: 'student3@example.com',
        comment: 'Is olanzapine really worse than clozapine for weight gain?',
        status: 'pending',
        admin_response: null,
        created_at: '2025-11-25T09:45:00Z',
      },
    ]);
  }, []);

  const filteredComments = filter === 'all'
    ? comments
    : comments.filter(c => c.status === filter);

  const handleSendResponse = (commentId: string) => {
    const response = responseText[commentId];
    if (!response?.trim()) return;

    setComments(comments.map(c =>
      c.id === commentId
        ? { ...c, admin_response: response, status: 'reviewed' as const }
        : c
    ));
    setResponseText({ ...responseText, [commentId]: '' });
    setExpandedComment(null);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock size={20} color={colors.warning} />;
      case 'reviewed':
        return <MessageSquare size={20} color={colors.accent} />;
      case 'resolved':
        return <CheckCircle size={20} color={colors.success} />;
      default:
        return <MessageSquare size={20} color={colors.text.secondary} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Question Comments</Text>
          <Text style={styles.subtitle}>{filteredComments.length} comments</Text>
        </View>

        <View style={styles.filterRow}>
          <FilterButton
            label="All"
            active={filter === 'all'}
            onPress={() => setFilter('all')}
            count={comments.length}
          />
          <FilterButton
            label="Pending"
            active={filter === 'pending'}
            onPress={() => setFilter('pending')}
            count={comments.filter(c => c.status === 'pending').length}
          />
          <FilterButton
            label="Reviewed"
            active={filter === 'reviewed'}
            onPress={() => setFilter('reviewed')}
            count={comments.filter(c => c.status === 'reviewed').length}
          />
          <FilterButton
            label="Resolved"
            active={filter === 'resolved'}
            onPress={() => setFilter('resolved')}
            count={comments.filter(c => c.status === 'resolved').length}
          />
        </View>

        {filteredComments.map((comment) => (
          <Card key={comment.id} style={styles.commentCard}>
            <View style={styles.commentHeader}>
              <View style={styles.statusRow}>
                {getStatusIcon(comment.status)}
                <Text style={styles.statusText}>{comment.status}</Text>
              </View>
            </View>

            <View style={styles.questionSection}>
              <Text style={styles.questionLabel}>Question:</Text>
              <Text style={styles.questionText}>{comment.question_text}</Text>
            </View>

            <View style={styles.userCommentSection}>
              <Text style={styles.userLabel}>Student Comment:</Text>
              <Text style={styles.userComment}>{comment.comment}</Text>
              <Text style={styles.userEmail}>- {comment.user_email}</Text>
            </View>

            {comment.admin_response && (
              <View style={styles.adminResponseSection}>
                <Text style={styles.adminLabel}>Your Response:</Text>
                <Text style={styles.adminResponse}>{comment.admin_response}</Text>
              </View>
            )}

            {!comment.admin_response && (
              <View style={styles.responseSection}>
                {expandedComment === comment.id ? (
                  <View style={styles.responseForm}>
                    <RNTextInput
                      style={styles.responseInput}
                      placeholder="Type your response..."
                      placeholderTextColor={colors.text.tertiary}
                      value={responseText[comment.id] || ''}
                      onChangeText={(text) => setResponseText({ ...responseText, [comment.id]: text })}
                      multiline
                      numberOfLines={4}
                    />
                    <View style={styles.responseActions}>
                      <Button
                        label="Cancel"
                        onPress={() => setExpandedComment(null)}
                        variant="secondary"
                        size="sm"
                      />
                      <Button
                        label="Send Response"
                        onPress={() => handleSendResponse(comment.id)}
                        size="sm"
                      />
                    </View>
                  </View>
                ) : (
                  <Button
                    label="Respond"
                    onPress={() => setExpandedComment(comment.id)}
                    variant="outline"
                    size="sm"
                  />
                )}
              </View>
            )}

            <Text style={styles.dateText}>
              {new Date(comment.created_at).toLocaleDateString()} at {new Date(comment.created_at).toLocaleTimeString()}
            </Text>
          </Card>
        ))}

        {filteredComments.length === 0 && (
          <View style={styles.emptyState}>
            <MessageSquare size={48} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No comments found</Text>
          </View>
        )}
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FilterButton({
  label,
  active,
  onPress,
  count
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  count: number;
}) {
  return (
    <TouchableOpacity
      style={[styles.filterButton, active && styles.filterButtonActive]}
      onPress={onPress}
    >
      <Text style={[styles.filterText, active && styles.filterTextActive]}>
        {label} ({count})
      </Text>
    </TouchableOpacity>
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
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  filterButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.secondary,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  commentCard: {
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  commentHeader: {
    marginBottom: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.secondary,
    textTransform: 'capitalize',
  },
  questionSection: {
    marginBottom: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.secondary,
    borderRadius: radius.md,
  },
  questionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  questionText: {
    fontSize: 14,
    color: colors.text.primary,
    fontWeight: '500',
  },
  userCommentSection: {
    marginBottom: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accent,
    marginBottom: spacing.xs,
  },
  userComment: {
    fontSize: 14,
    color: colors.text.primary,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  userEmail: {
    fontSize: 12,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  adminResponseSection: {
    marginBottom: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.success + '10',
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
  },
  adminLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.success,
    marginBottom: spacing.xs,
  },
  adminResponse: {
    fontSize: 14,
    color: colors.text.primary,
    lineHeight: 20,
  },
  responseSection: {
    marginBottom: spacing.md,
  },
  responseForm: {
    gap: spacing.md,
  },
  responseInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 14,
    color: colors.text.primary,
    backgroundColor: '#FFFFFF',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  responseActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'flex-end',
  },
  dateText: {
    fontSize: 11,
    color: colors.text.tertiary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl * 2,
  },
  emptyText: {
    fontSize: 16,
    color: colors.text.tertiary,
    marginTop: spacing.md,
  },
});
