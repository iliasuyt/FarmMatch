import { Stack, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StatusBar, StyleSheet } from 'react-native';

import { colors, spacing } from '../constants/theme';
import { FarmMatchProvider } from '../context/FarmMatchContext';
import { AuthProvider, useAuth } from '../context/AuthContext';

function BackButton({ fallback }: { fallback: '/' | '/my-animals' | '/matches' }) {
  const router = useRouter();

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(fallback);
    }
  }

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Terug" onPress={goBack} style={styles.back}>
      <SymbolView name={{ android: 'arrow_back', ios: 'arrow.left' }} size={22} tintColor={colors.primary} />
    </Pressable>
  );
}

function RootNavigator() {
  const { user } = useAuth();

  return (
    <FarmMatchProvider key={user?.id ?? 'guest'}>
      <StatusBar barStyle="dark-content" />
      <Stack screenOptions={{
        headerBackVisible: false,
        headerTintColor: colors.primary,
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
      }}>
        <Stack.Protected guard={Boolean(user)}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="animal/[id]" options={{ title: 'Dierdetails', headerLeft: () => <BackButton fallback="/" /> }} />
          <Stack.Screen name="animal/add" options={{ title: 'Dier toevoegen', headerLeft: () => <BackButton fallback="/my-animals" /> }} />
          <Stack.Screen name="animal/edit/[id]" options={{ title: 'Dier bewerken', headerLeft: () => <BackButton fallback="/my-animals" /> }} />
          <Stack.Screen name="filters" options={{ title: 'Filters', headerLeft: () => <BackButton fallback="/" /> }} />
          <Stack.Screen name="chat/[id]" options={{ title: 'Gesprek', headerLeft: () => <BackButton fallback="/matches" /> }} />
        </Stack.Protected>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="register" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </FarmMatchProvider>
  );
}

export default function RootLayout() {
  return <AuthProvider><RootNavigator /></AuthProvider>;
}

const styles = StyleSheet.create({
  back: { minWidth: 48, minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.small },
});
