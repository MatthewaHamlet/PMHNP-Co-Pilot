import { View, Text, StyleSheet, ScrollView, SafeAreaView, TextInput, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { Send, Bot, User } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';

export default function AITutorScreen() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: '1',
      sender: 'ai',
      text: 'Hi! I am your AI study assistant. Ask me anything about PMHNP topics, exam strategies, or help with specific questions.',
    },
  ]);

  const handleSend = () => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: message,
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage('');

    setTimeout(() => {
      const aiResponse = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: 'This is a mock response. The AI will be connected to provide real answers soon.',
      };
      setMessages((prev) => [...prev, aiResponse]);
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Bot size={28} color={colors.primary} />
          <View>
            <Text style={styles.title}>PMHNP Co-Pilot</Text>
            <Text style={styles.subtitle}>AI Study Assistant</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.messagesContainer}>
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ask a question..."
            value={message}
            onChangeText={setMessage}
            placeholderTextColor={colors.text.tertiary}
            multiline
          />
          <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
            <Send size={20} color={colors.surface} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

function MessageBubble({ message }: { message: { id: string; sender: string; text: string } }) {
  const isAI = message.sender === 'ai';

  return (
    <View style={[styles.messageBubble, isAI ? styles.aiBubble : styles.userBubble]}>
      <View style={styles.messageHeader}>
        {isAI ? (
          <Bot size={16} color={colors.primary} />
        ) : (
          <User size={16} color={colors.surface} />
        )}
        <Text style={[styles.messageSender, isAI ? styles.aiSender : styles.userSender]}>
          {isAI ? 'AI Assistant' : 'You'}
        </Text>
      </View>
      <Text style={[styles.messageText, isAI ? styles.aiText : styles.userText]}>
        {message.text}
      </Text>
    </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 12,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  messagesContainer: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  messageSender: {
    fontSize: 12,
    fontWeight: '600',
  },
  aiSender: {
    color: colors.primary,
  },
  userSender: {
    color: colors.surface,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  aiText: {
    color: colors.text.primary,
  },
  userText: {
    color: colors.surface,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'flex-end',
    gap: spacing.md,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.text.primary,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
