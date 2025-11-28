import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, TextInput as RNTextInput, Alert, Linking } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mail, Phone, MessageCircle, Send } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';

export default function ContactSupportScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = () => {
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    Alert.alert(
      'Message Sent',
      'Thank you for contacting us! We\'ll get back to you within 24 hours.',
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  const handleEmailPress = () => {
    Linking.openURL('mailto:support@pmhnpcopilot.com');
  };

  const handlePhonePress = () => {
    Linking.openURL('tel:+18007646671');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Contact Support</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.headerText}>
          We're here to help! Reach out to us through any of the following channels.
        </Text>

        <View style={styles.contactMethodsSection}>
          <TouchableOpacity onPress={handleEmailPress}>
            <Card style={styles.contactCard}>
              <Mail size={24} color={colors.primary} />
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Email</Text>
                <Text style={styles.contactValue}>support@pmhnpcopilot.com</Text>
              </View>
            </Card>
          </TouchableOpacity>

          <TouchableOpacity onPress={handlePhonePress}>
            <Card style={styles.contactCard}>
              <Phone size={24} color={colors.primary} />
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Phone</Text>
                <Text style={styles.contactValue}>1-800-PMHNP-1 (1-800-764-6671)</Text>
              </View>
            </Card>
          </TouchableOpacity>

          <Card style={styles.contactCard}>
            <MessageCircle size={24} color={colors.primary} />
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Response Time</Text>
              <Text style={styles.contactValue}>Within 24 hours</Text>
            </View>
          </Card>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.formTitle}>Send us a message</Text>

          <Text style={styles.inputLabel}>Name</Text>
          <RNTextInput
            style={styles.input}
            placeholder="Your name"
            placeholderTextColor={colors.text.tertiary}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.inputLabel}>Email</Text>
          <RNTextInput
            style={styles.input}
            placeholder="your.email@example.com"
            placeholderTextColor={colors.text.tertiary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.inputLabel}>Subject</Text>
          <RNTextInput
            style={styles.input}
            placeholder="What can we help you with?"
            placeholderTextColor={colors.text.tertiary}
            value={subject}
            onChangeText={setSubject}
          />

          <Text style={styles.inputLabel}>Message</Text>
          <RNTextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your issue or question..."
            placeholderTextColor={colors.text.tertiary}
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />

          <Button
            label="Send Message"
            onPress={handleSubmit}
            size="lg"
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
  placeholder: {
    width: 40,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
  },
  headerText: {
    fontSize: 16,
    color: colors.text.secondary,
    lineHeight: 24,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  contactMethodsSection: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    color: colors.text.tertiary,
    marginBottom: spacing.xs / 2,
    fontWeight: '600',
  },
  contactValue: {
    fontSize: 14,
    color: colors.text.primary,
    fontWeight: '600',
  },
  formSection: {
    marginTop: spacing.lg,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.lg,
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
  textArea: {
    minHeight: 120,
    marginBottom: spacing.lg,
  },
});
