import { Image, Pressable, StyleSheet, Text } from 'react-native';

import { Colors } from '@/constants/theme';
import type { Category } from '@/data/categories';

type CategoryCardProps = {
  category: Category;
  onPress: (category: Category) => void;
};

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={`Browse ${category.name}`}>
      <Image source={{ uri: category.image }} style={styles.image} />
      <Text style={styles.name} numberOfLines={2}>
        {category.name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 14,
    backgroundColor: Colors.card,
  },
  pressed: {
    opacity: 0.7,
  },
  // The background shows through if the photo cannot be downloaded.
  image: {
    width: '100%',
    aspectRatio: 1.4,
    backgroundColor: Colors.inkSoft,
  },
  name: {
    padding: 12,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
});
