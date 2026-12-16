import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { colors, spacing } from '../constants/theme';

export default function BackButton({ fallback }: { fallback: '/' | '/my-animals' | '/matches' }) {
  const router = useRouter();

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(fallback);
    }
  }

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Terug" onPress={goBack} style={styles.button}>
      <SymbolView name={{ android: 'arrow_back', ios: 'arrow.left' }} size={22} tintColor={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minWidth: 48, minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.small },
});
