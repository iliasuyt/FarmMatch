import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '../constants/theme';

export default function AppHeader() {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.header}>
      <View style={styles.row}>
        <View style={styles.mark} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <SymbolView name={{ android: 'grass', ios: 'leaf.fill' }} size={20} tintColor={colors.surface} />
        </View>
        <Text style={styles.name}>FarmMatch</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.medium,
    paddingHorizontal: spacing.large,
    paddingVertical: spacing.medium,
  },
  mark: {
    width: 36,
    height: 36,
    borderRadius: radius.small,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    color: colors.primary,
    fontSize: 21,
    fontWeight: '700',
    flexShrink: 1,
  },
});
