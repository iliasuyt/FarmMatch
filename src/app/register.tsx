import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { colors } from '../constants/theme';

import AppHeader from '../components/AppHeader';
import ActionButton from '../components/ActionButton';
import ProfileFields, { validProfile } from '../components/ProfileFields';
import RequestStatus from '../components/RequestStatus';
import ScreenContent from '../components/ScreenContent';
import ScreenHeading from '../components/ScreenHeading';
import { useFarmMatch } from '../context/FarmMatchContext';
import { demoCode } from '../data/demoData';
import { errorMessage } from '../services/errorMessage';
import type { ProfileInput } from '../types/account';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useFarmMatch();
  const [profile, setProfile] = useState<ProfileInput>({
    email: '', name: '', farmName: '', location: '', region: '', searchRegion: null,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (busy) return;
    if (!validProfile(profile)) {
      setError('Vul alle gegevens in, kies een provincie of gewest en geef een fictief @example.test-adres op.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await register(profile);
      router.replace({ pathname: '/login', params: { registered: '1' } });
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
        <ScreenHeading title="Account aanmaken" />
        <ProfileFields value={profile} onChange={setProfile} />
        <Text style={{ color: colors.primary, fontSize: 16 }}>Gebruik fictieve gegevens. Je logt in met de democode {demoCode}.</Text>
        <RequestStatus error={error} />
        <ActionButton label={busy ? 'Account aanmaken…' : 'Registreren'} disabled={busy} onPress={submit} />
        <ActionButton label="Naar inloggen" disabled={busy} onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/login');
        }} secondary />
      </ScreenContent>
    </>
  );
}
