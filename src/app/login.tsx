import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import AppHeader from '../components/AppHeader';
import ActionButton from '../components/ActionButton';
import InputField from '../components/InputField';
import RequestStatus from '../components/RequestStatus';
import ScreenContent from '../components/ScreenContent';
import ScreenHeading from '../components/ScreenHeading';
import { colors } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';

export default function LoginScreen() {
  const router = useRouter();
  const { registered } = useLocalSearchParams<{ registered?: string }>();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (busy) return;
    if (!email.trim() || !password) {
      setError('Vul je e-mailadres en wachtwoord in.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await login(email.trim(), password);
      setPassword('');
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AppHeader />
      <ScreenContent bottomSafeArea>
        <ScreenHeading category="FARMMATCH" title="Inloggen" />
        {registered && <Text style={styles.message}>Je account is aangemaakt. Je kunt nu inloggen.</Text>}
        <InputField label="E-mailadres" value={email} onChangeText={setEmail} autoCapitalize="none"
          keyboardType="email-address" autoComplete="email" maxLength={254} editable={!busy} />
        <InputField label="Wachtwoord" value={password} onChangeText={setPassword} secureTextEntry
          autoComplete="current-password" maxLength={72} editable={!busy} onSubmitEditing={submit} />
        <RequestStatus error={error} />
        <ActionButton label={busy ? 'Bezig met inloggen…' : 'Inloggen'} disabled={busy} onPress={submit} />
        <ActionButton label="Maak een account" disabled={busy} onPress={() => router.push('/register')} secondary />
      </ScreenContent>
    </>
  );
}

const styles = StyleSheet.create({
  message: { color: colors.primary, fontSize: 16 },
});
