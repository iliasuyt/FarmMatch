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
import { useFarmMatch } from '../context/FarmMatchContext';
import { demoCode, demoEmails } from '../data/demoData';
import { errorMessage } from '../services/errorMessage';

export default function LoginScreen() {
  const router = useRouter();
  const { registered } = useLocalSearchParams<{ registered?: string }>();
  const { login } = useFarmMatch();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  function submit() {
    if (!email.trim() || !code) {
      setError('Vul je demo-e-mailadres en democode in.');
      return;
    }
    try {
      login(email, code);
    } catch (problem) {
      setError(errorMessage(problem));
    }
  }

  return (
    <>
      <AppHeader />
      <ScreenContent bottomSafeArea>
        <ScreenHeading category="FARMMATCH" title="Inloggen" />
        {registered && <Text style={styles.message}>Je account is aangemaakt. Je kunt nu inloggen.</Text>}
        <Text style={styles.message}>{demoEmails.join(' of ')} · democode {demoCode}</Text>
        <InputField label="Demo-e-mailadres" value={email} onChangeText={setEmail} autoCapitalize="none"
          keyboardType="email-address" maxLength={254} />
        <InputField label="Democode" value={code} onChangeText={setCode}
          autoCapitalize="none" maxLength={30} onSubmitEditing={submit} />
        <RequestStatus error={error} />
        <ActionButton label="Inloggen" onPress={submit} />
        <ActionButton label="Maak een account" onPress={() => router.push('/register')} secondary />
      </ScreenContent>
    </>
  );
}

const styles = StyleSheet.create({
  message: { color: colors.primary, fontSize: 16 },
});
