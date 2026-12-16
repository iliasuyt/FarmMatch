import { launchImageLibraryAsync } from 'expo-image-picker';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';
import type { AnimalPhoto, SelectedPhoto } from '../types/animal';
import ActionButton from './ActionButton';
import AnimalImage from './AnimalImage';
import RequestStatus from './RequestStatus';

const maxPhotos = 4;
const maxBytes = 5 * 1024 * 1024;

type Props = {
  fallback: AnimalPhoto;
  photos: SelectedPhoto[];
  onChange: (photos: SelectedPhoto[]) => void;
  disabled: boolean;
};

export default function AnimalPhotoPicker({ fallback, photos, onChange, disabled }: Props) {
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState('');
  const locked = disabled || picking;

  async function pick(replaceIndex?: number) {
    const available = replaceIndex === undefined ? maxPhotos - photos.length : 1;
    if (locked || available <= 0) return;
    setPicking(true);
    setError('');
    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: available > 1,
        selectionLimit: available,
        quality: 0.8,
      });
      if (result.canceled) return;
      if (result.assets.length > available) {
        setError('Je kunt maximaal vier foto’s per dier opslaan.');
        return;
      }

      const selected: SelectedPhoto[] = [];
      for (const asset of result.assets) {
        if (asset.fileSize && asset.fileSize > maxBytes) {
          setError('Kies een foto van maximaal 5 MB.');
          return;
        }
        const type = asset.mimeType?.toLowerCase();
        if (type && type !== 'image/jpeg' && type !== 'image/png') {
          setError('Kies een JPEG- of PNG-foto.');
          return;
        }
        selected.push({ uri: asset.uri, type: type ?? 'application/octet-stream' });
      }
      if (!selected.length) return;
      onChange(replaceIndex === undefined
        ? [...photos, ...selected]
        : photos.map((photo, index) => index === replaceIndex ? selected[0] : photo));
    } catch {
      setError('De fotokiezer kon niet worden geopend. Controleer de fototoegang van FarmMatch in de toestelinstellingen.');
    } finally {
      setPicking(false);
    }
  }

  return (
    <View style={styles.group}>
      <Text style={styles.help}>Maximaal vier JPEG- of PNG-foto’s. De eerste is de hoofdafbeelding.</Text>
      {photos.length > 0 && (
        <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.thumbnails}>
          {photos.map((photo, index) => (
            <View key={index} style={styles.tile}>
              <AnimalImage photo={fallback} selection={photo} style={styles.image} label={`Foto ${index + 1}`} />
              <Text style={styles.help}>{index === 0 ? 'Hoofdfoto' : `Foto ${index + 1}`}</Text>
              <ActionButton label="Vervang" accessibilityLabel={`Vervang foto ${index + 1}`}
                disabled={locked} onPress={() => void pick(index)} secondary />
              <ActionButton label="Verwijder" accessibilityLabel={`Verwijder foto ${index + 1}`}
                disabled={locked} onPress={() => {
                  setError('');
                  onChange(photos.filter((_, position) => position !== index));
                }} secondary />
            </View>
          ))}
        </ScrollView>
      )}
      <RequestStatus error={error} />
      <ActionButton label={picking ? 'Fotokiezer openen…' : 'Foto’s kiezen'}
        disabled={locked || photos.length >= maxPhotos} onPress={() => void pick()} secondary />
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.small },
  help: { color: colors.secondaryText, fontSize: 15 },
  thumbnails: { gap: spacing.medium, paddingBottom: spacing.small },
  tile: { width: 140, gap: spacing.small },
  image: { width: '100%', height: 94, borderRadius: radius.small, backgroundColor: colors.accent },
});
