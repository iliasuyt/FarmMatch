import { useState } from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { animalPhotos } from '../data/animalOptions';
import type { AnimalPhoto, SelectedPhoto } from '../types/animal';

type AnimalImageProps = {
  photo: AnimalPhoto;
  style: StyleProp<ImageStyle>;
  label?: string;
  selection?: SelectedPhoto;
};

export default function AnimalImage({ photo, style, label, selection }: AnimalImageProps) {
  const { photoSource } = useAuth();
  const [failedUri, setFailedUri] = useState<string>();
  const fallback = animalPhotos.find((item) => item.id === photo) ?? animalPhotos[0];
  const selected = selection && ('uri' in selection ? { uri: selection.uri } : photoSource(selection.id));
  const source = selected?.uri && selected.uri !== failedUri ? selected : fallback.source;

  return (
    <Image
      source={source}
      onError={selected?.uri && source === selected ? () => setFailedUri(selected.uri) : undefined}
      style={style}
      resizeMode="contain"
      accessible={Boolean(label)}
      accessibilityLabel={label}
    />
  );
}
