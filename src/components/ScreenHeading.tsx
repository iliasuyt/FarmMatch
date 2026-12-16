import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../constants/theme';

type ScreenHeadingProps = {
  category?: string;
  title: string;
};

export default function ScreenHeading({ category, title }: ScreenHeadingProps) {
  return (
    <View style={styles.heading}>
      {category && <Text style={styles.category}>{category}</Text>}
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: spacing.small,
  },
  category: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  title: {
    color: colors.primary,
    fontSize: 32,
    fontWeight: '700',
  },
});
