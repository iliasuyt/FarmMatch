import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import ActionButton from '../../components/ActionButton';
import ChoiceChip from '../../components/ChoiceChip';
import ProfileFields, { validProfile } from '../../components/ProfileFields';
import RequestStatus from '../../components/RequestStatus';
import ScreenContent from '../../components/ScreenContent';
import ScreenHeading from '../../components/ScreenHeading';
import { colors, radius, spacing } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useFarmMatch } from '../../context/FarmMatchContext';
import { regions } from '../../data/animalOptions';
import { errorMessage } from '../../services/api';
import type { ProfileInput } from '../../types/account';

export default function ProfileScreen() {
  const { user, updateProfile, logout } = useAuth();
  const { ownAnimals, filters, applyFilters, loading, loadError } = useFarmMatch();
  const [draft, setDraft] = useState<ProfileInput | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!user) return null;
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase();

  async function save() {
    if (!draft || busy) return;
    if (!validProfile(draft)) {
      setError('Vul alle gegevens in en controleer je e-mailadres en regio.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const saved = await updateProfile({ ...draft, email: draft.email.trim() });
      if (saved.searchRegion !== user?.searchRegion) {
        applyFilters({ ...filters, region: saved.searchRegion });
      }
      setDraft(null);
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScreenContent>
      <ScreenHeading category="ACCOUNT" title="Mijn profiel" />
      {draft ? (
        <View style={styles.card}>
          <ProfileFields value={draft} onChange={setDraft} />
          <Text accessibilityRole="header" style={styles.title}>Standaard zoekregio</Text>
          <View style={styles.choices}>
            <ChoiceChip label="Alle regio’s" selected={draft.searchRegion === null} onPress={() => setDraft({ ...draft, searchRegion: null })} />
            {regions.map((searchRegion) => (
              <ChoiceChip key={searchRegion} label={searchRegion} selected={draft.searchRegion === searchRegion}
                onPress={() => setDraft({ ...draft, searchRegion })} />
            ))}
          </View>
          <RequestStatus error={error} />
          <ActionButton label={busy ? 'Opslaan…' : 'Wijzigingen opslaan'} onPress={save} disabled={busy} />
          <ActionButton label="Annuleren" onPress={() => { setDraft(null); setError(''); }} disabled={busy} secondary />
        </View>
      ) : (
        <>
          <View style={styles.card}>
            <View style={styles.identity}>
              <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Text style={styles.initials} maxFontSizeMultiplier={1.5}>{initials}</Text>
              </View>
              <View style={styles.identityCopy}>
                <Text accessibilityRole="header" style={styles.title}>{user.name}</Text>
                <Text style={styles.copy}>{user.farmName}</Text>
                <Text style={styles.copy}>{user.location} · {user.region}</Text>
              </View>
            </View>
            {!loading && !loadError && <Text style={styles.copy}>Eigen dieren · {ownAnimals.length}</Text>}
          </View>
          <View style={styles.card}>
            <Text accessibilityRole="header" style={styles.title}>Contact en voorkeuren</Text>
            <Text style={styles.copy}>E-mailadres · {user.email}</Text>
            <Text style={styles.copy}>Standaard zoekregio · {user.searchRegion ?? 'Alle regio’s'}</Text>
            <ActionButton label="Profiel bewerken" onPress={() => setDraft({
              name: user.name, farmName: user.farmName, email: user.email,
              location: user.location, region: user.region, searchRegion: user.searchRegion,
            })} disabled={loading} secondary />
          </View>
        </>
      )}
      <ActionButton label="Afmelden" onPress={logout} secondary />
    </ScreenContent>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.large, padding: spacing.large, gap: spacing.medium },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.medium },
  identityCopy: { flex: 1, gap: 4 },
  avatar: {
    width: 52, height: 52, borderRadius: radius.small, alignItems: 'center',
    justifyContent: 'center', backgroundColor: colors.primary,
  },
  initials: { color: colors.surface, fontSize: 18, fontWeight: '700' },
  title: { color: colors.primary, fontSize: 20, fontWeight: '700' },
  copy: { color: colors.text, fontSize: 16 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.small },
});
