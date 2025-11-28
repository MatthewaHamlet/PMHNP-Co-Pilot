import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, spacing, radius } from '@/constants/colors';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  style?: ViewStyle;
}

export default function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  style,
}: ButtonProps) {
  const baseStyle: any[] = [styles.button];

  if (variant === 'primary') {
    baseStyle.push(styles.primary);
  } else if (variant === 'secondary') {
    baseStyle.push(styles.secondary);
  } else if (variant === 'outline') {
    baseStyle.push(styles.outline);
  }

  if (size === 'sm') {
    baseStyle.push(styles.sm);
  } else if (size === 'lg') {
    baseStyle.push(styles.lg);
  }

  if (disabled) {
    baseStyle.push(styles.disabled);
  }

  const textColor =
    variant === 'primary' ? colors.surface :
    variant === 'secondary' ? colors.surface :
    colors.primary;

  return (
    <TouchableOpacity
      style={[...baseStyle, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.accent,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  sm: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  lg: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
});
