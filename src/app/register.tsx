import { useRouter } from 'expo-router';
import { useState } from 'react';

import AppHeader from '../components/AppHeader';
import ActionButton from '../components/ActionButton';
import InputField from '../components/InputField';
import ProfileFields, { validProfile } from '../components/ProfileFields';
import RequestStatus from '../components/RequestStatus';
import ScreenContent from '../components/ScreenContent';
import ScreenHeading from '../components/ScreenHeading';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';
import type { ProfileInput } from '../types/account';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [profile, setProfile] = useState<ProfileInput>({
    email: '', name: '', farmName: '', location: '', region: '', searchRegion: null,
  });
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (busy) return;
    if (!validProfile(profile)) {
      setError('Vul alle gegevens in, kies een provincie of gewest en geef een geldig e-mailadres op.');
      return;
    }
    if (password.length < 8 || password.trim() === '') {
      setError('Kies een wachtwoord van minstens 8 tekens.');
      return;
    }
    if (password !== confirmation) {
      setError('De wachtwoorden komen niet overeen.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await register({ ...profile, email: profile.email.trim() }, password);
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
        <InputField label="Wachtwoord" value={password} onChangeText={setPassword} autoComplete="new-password" secureTextEntry maxLength={72} />
        <InputField label="Bevestig je wachtwoord" value={confirmation} onChangeText={setConfirmation} secureTextEntry maxLength={72} />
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
