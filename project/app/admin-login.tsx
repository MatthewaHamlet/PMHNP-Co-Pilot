import { View, Text, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { useState } from 'react';
import { Shield } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Button from '@/components/Button';
import TextInput from '@/components/TextInput';
import { useAuth } from '@/contexts/AuthContext';

export default function AdminLoginScreen() {
  const { signIn, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleLogin = async () => {
    const newErrors: Record<string, string> = {};
    if (!email) newErrors.email = 'Email is required';
    if (!password) newErrors.password = 'Password is required';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      await signIn(email, password);
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'Invalid credentials or insufficient permissions');
      setErrors({ email: ' ' });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Shield size={48} color={colors.primary} />
          </View>
          <Text style={styles.title}>Admin Access</Text>
          <Text style={styles.subtitle}>Restricted Area</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            label="Admin Email"
            placeholder="admin@example.com"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
          />

          <TextInput
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
          />

          <Button
            label={isLoading ? 'Authenticating...' : 'Sign In'}
            onPress={handleLogin}
            disabled={isLoading}
            size="lg"
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>This area is restricted to administrators only.</Text>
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
  container: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: colors.text.secondary,
  },
  form: {
    marginBottom: spacing.xxl,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    color: colors.text.tertiary,
    fontSize: 12,
    textAlign: 'center',
  },
});
