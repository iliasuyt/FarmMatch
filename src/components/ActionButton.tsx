import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';

type ActionButtonProps = {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
};

export default function ActionButton({ label, accessibilityLabel, onPress, secondary, disabled }: ActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      <Text style={[styles.label, secondary && styles.secondaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
    backgroundColor: colors.primary,
    borderRadius: radius.small,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  secondary: { backgroundColor: colors.surface, borderColor: colors.border },
  dimmed: { opacity: 0.6 },
  label: { color: colors.surface, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  secondaryLabel: { color: colors.primary },
});
