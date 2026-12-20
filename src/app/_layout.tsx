import { Stack } from 'expo-router';
import { StatusBar } from 'react-native';

import RequestStatus from '../components/RequestStatus';
import ScreenContent from '../components/ScreenContent';
import BackButton from '../components/BackButton';
import { colors } from '../constants/theme';
import { FarmMatchProvider, useFarmMatch } from '../context/FarmMatchContext';

function RootNavigator() {
  const { user, loading, loadError, retryLoad } = useFarmMatch();
  if (loading || loadError) {
    return <ScreenContent bottomSafeArea><RequestStatus loading={loading} error={loadError} onRetry={retryLoad} /></ScreenContent>;
  }

  return (
    <>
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
          <Stack.Screen name="chat/[id]" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="register" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return <FarmMatchProvider><RootNavigator /></FarmMatchProvider>;
}
