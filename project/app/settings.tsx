import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Switch, TextInput as RNTextInput, Modal, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ArrowLeft, Moon, Sun, Mail, Lock, Trash2, MessageCircle, ChevronRight } from 'lucide-react-native';
import { getColors, colors as staticColors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { useTheme } from '@/contexts/ThemeContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { isDark, toggleTheme } = useTheme();
  const colors = getColors(isDark);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [email, setEmail] = useState('student@example.com');
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleResetProgress = () => {
    Alert.alert(
      'Reset Progress',
      'Are you sure you want to reset all your progress? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Success', 'Your progress has been reset.');
          },
        },
      ]
    );
  };

  const handleUpdateEmail = () => {
    if (!newEmail.trim()) return;
    setEmail(newEmail);
    setNewEmail('');
    setShowEmailModal(false);
    Alert.alert('Success', 'Email updated successfully');
  };

  const handleUpdatePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordModal(false);
    Alert.alert('Success', 'Password updated successfully');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <Card>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                {isDark ? <Moon size={20} color={colors.text.secondary} /> : <Sun size={20} color={colors.text.secondary} />}
                <Text style={styles.settingLabel}>Dark Mode</Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.surface}
              />
            </View>
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          <TouchableOpacity onPress={() => setShowEmailModal(true)}>
            <Card style={styles.settingCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                  <Mail size={20} color={colors.text.secondary} />
                  <View>
                    <Text style={styles.settingLabel}>Email</Text>
                    <Text style={styles.settingValue}>{email}</Text>
                  </View>
                </View>
                <ChevronRight size={20} color={colors.text.tertiary} />
              </View>
            </Card>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setShowPasswordModal(true)}>
            <Card style={styles.settingCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                  <Lock size={20} color={colors.text.secondary} />
                  <View>
                    <Text style={styles.settingLabel}>Password</Text>
                    <Text style={styles.settingValue}>Change your password</Text>
                  </View>
                </View>
                <ChevronRight size={20} color={colors.text.tertiary} />
              </View>
            </Card>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>

          <TouchableOpacity onPress={() => router.push('/contact-support')}>
            <Card style={styles.settingCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                  <MessageCircle size={20} color={colors.text.secondary} />
                  <Text style={styles.settingLabel}>Contact Support</Text>
                </View>
                <ChevronRight size={20} color={colors.text.tertiary} />
              </View>
            </Card>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>

          <TouchableOpacity onPress={handleResetProgress}>
            <Card style={styles.settingCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                  <Trash2 size={20} color={colors.error} />
                  <Text style={[styles.settingLabel, { color: colors.error }]}>Reset Progress</Text>
                </View>
                <ChevronRight size={20} color={colors.text.tertiary} />
              </View>
            </Card>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={showEmailModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEmailModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Update Email</Text>
            <Text style={styles.modalDescription}>Enter your new email address</Text>

            <RNTextInput
              style={styles.input}
              placeholder="New email"
              placeholderTextColor={colors.text.tertiary}
              value={newEmail}
              onChangeText={setNewEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <View style={styles.modalActions}>
              <Button
                label="Cancel"
                onPress={() => {
                  setNewEmail('');
                  setShowEmailModal(false);
                }}
                variant="secondary"
                size="md"
              />
              <Button
                label="Update"
                onPress={handleUpdateEmail}
                disabled={!newEmail.trim()}
                size="md"
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={showPasswordModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Change Password</Text>
            <Text style={styles.modalDescription}>Enter your current and new password</Text>

            <RNTextInput
              style={styles.input}
              placeholder="Current password"
              placeholderTextColor={colors.text.tertiary}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry
            />

            <RNTextInput
              style={styles.input}
              placeholder="New password"
              placeholderTextColor={colors.text.tertiary}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
            />

            <RNTextInput
              style={styles.input}
              placeholder="Confirm new password"
              placeholderTextColor={colors.text.tertiary}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />

            <View style={styles.modalActions}>
              <Button
                label="Cancel"
                onPress={() => {
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setShowPasswordModal(false);
                }}
                variant="secondary"
                size="md"
              />
              <Button
                label="Update"
                onPress={handleUpdatePassword}
                size="md"
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: staticColors.background,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: staticColors.surface,
    borderBottomWidth: 1,
    borderBottomColor: staticColors.border,
  },
  backButton: {
    padding: spacing.sm,
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: staticColors.primary,
  },
  placeholder: {
    width: 40,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: staticColors.text.primary,
    marginBottom: spacing.md,
  },
  settingCard: {
    marginBottom: spacing.sm,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: staticColors.text.primary,
  },
  settingValue: {
    fontSize: 14,
    color: staticColors.text.secondary,
    marginTop: spacing.xs / 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: staticColors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: staticColors.primary,
    marginBottom: spacing.sm,
  },
  modalDescription: {
    fontSize: 14,
    color: staticColors.text.secondary,
    marginBottom: spacing.lg,
  },
  input: {
    borderWidth: 1,
    borderColor: staticColors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 16,
    color: staticColors.text.primary,
    backgroundColor: staticColors.background,
    marginBottom: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'flex-end',
    marginTop: spacing.md,
  },
});
