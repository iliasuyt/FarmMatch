import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';

type InputFieldProps = TextInputProps & { label: string };

export default function InputField({ label, multiline, ...inputProps }: InputFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.secondaryText}
        {...inputProps}
        multiline={multiline}
        style={[styles.input, multiline && styles.multiline]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.small },
  label: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  input: {
    minHeight: 48, paddingVertical: spacing.small, paddingHorizontal: spacing.medium,
    backgroundColor: colors.surface, borderRadius: radius.small, borderWidth: 1,
    borderColor: colors.border, color: colors.text, fontSize: 16,
  },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
});
