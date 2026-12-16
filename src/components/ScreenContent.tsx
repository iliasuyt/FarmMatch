import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '../constants/theme';

type ScreenContentProps = {
  children: ReactNode;
  bottomSafeArea?: boolean;
  footer?: ReactNode;
};

export default function ScreenContent({ children, bottomSafeArea, footer }: ScreenContentProps) {
  return (
    <SafeAreaView edges={bottomSafeArea ? ['left', 'right', 'bottom'] : ['left', 'right']} style={styles.screen}>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {children}
      </ScrollView>
      {footer && <View style={styles.footer}>{footer}</View>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.large,
    paddingVertical: spacing.extraLarge,
    gap: spacing.large,
  },
  footer: {
    paddingHorizontal: spacing.large,
    paddingVertical: spacing.medium,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
