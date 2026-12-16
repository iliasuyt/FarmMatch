import { Stack } from 'expo-router';
import { StatusBar } from 'react-native';

import { colors } from '../constants/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar barStyle="dark-content" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
    </>
  );
}
