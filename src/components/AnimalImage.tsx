import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { animalPhotos } from '../data/animalOptions';
import type { AnimalPhoto } from '../types/animal';

type AnimalImageProps = {
  photo: AnimalPhoto;
  style: StyleProp<ImageStyle>;
  label?: string;
};

export default function AnimalImage({ photo, style, label }: AnimalImageProps) {
  const image = animalPhotos.find((item) => item.id === photo) ?? animalPhotos[0];
  return (
    <Image
      source={image.source}
      style={style}
      resizeMode="contain"
      accessible={Boolean(label)}
      accessibilityLabel={label}
    />
  );
}
