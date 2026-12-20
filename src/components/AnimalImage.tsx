import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { animalPhotos } from '../data/animalOptions';
import type { AnimalPhoto } from '../types/animal';

export default function AnimalImage({ photo, style, label }: {
  photo: AnimalPhoto;
  style: StyleProp<ImageStyle>;
  label?: string;
}) {
  const illustration = animalPhotos.find((item) => item.id === photo) ?? animalPhotos[0];
  return <Image source={illustration.source} style={style} resizeMode="contain"
    accessible={Boolean(label)} accessibilityLabel={label} />;
}
