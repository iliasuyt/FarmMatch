import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../constants/theme';
import ActionButton from './ActionButton';

type RequestStatusProps = {
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
};

export default function RequestStatus({ loading, error, onRetry }: RequestStatusProps) {
  if (loading) {
    return (
      <View style={styles.status} accessibilityLabel="Laden" accessibilityRole="progressbar">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (!error) return null;

  return (
    <View style={styles.status}>
      <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.message}>{error}</Text>
      {onRetry && <ActionButton label="Opnieuw proberen" onPress={onRetry} secondary />}
    </View>
  );
}

const styles = StyleSheet.create({
  status: { alignItems: 'center', gap: spacing.small, padding: spacing.medium },
  message: { color: colors.primary, fontSize: 16, textAlign: 'center' },
});
