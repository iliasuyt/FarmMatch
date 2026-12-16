import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';

type EmptyStateProps = {
  icon: SymbolViewProps['name'];
  title?: string;
  description: string;
};

export default function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <View style={styles.card}>
      <View style={styles.icon} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <SymbolView name={icon} size={28} tintColor={colors.primary} />
      </View>
      <View style={styles.copy}>
        {title && <Text style={styles.title}>{title}</Text>}
        <Text style={styles.description}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 208,
    padding: spacing.extraLarge,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.medium,
    borderRadius: radius.large,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  icon: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.large,
    backgroundColor: colors.accent,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.sage,
  },
  copy: {
    gap: spacing.small,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    color: colors.secondaryText,
    fontSize: 16,
    textAlign: 'center',
  },
});
