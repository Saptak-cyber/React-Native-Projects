import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <Image
        source={{ uri: product.image }}
        style={styles.image}
        accessibilityLabel={product.name}
      />
      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={styles.quantity}>{product.quantity}</Text>

      <View style={styles.bottomRow}>
        <Text style={styles.price}>₹{product.price}</Text>
        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          onPress={() => onAdd(product)}
          accessibilityRole="button"
          accessibilityLabel={`Add ${product.name}`}>
          <Text style={styles.addText}>ADD</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 14,
    backgroundColor: Colors.card,
  },
  // The background shows through if the photo cannot be downloaded.
  image: {
    width: '100%',
    aspectRatio: 1.1,
    borderRadius: 10,
    backgroundColor: Colors.inkSoft,
  },
  name: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  quantity: {
    marginTop: 2,
    marginBottom: 10,
    fontSize: 13,
    color: Colors.textMuted,
  },
  // marginTop 'auto' keeps prices aligned when one name wraps and its neighbour does not.
  bottomRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 'auto',
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  addButton: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.accent,
    borderRadius: 8,
    backgroundColor: Colors.accentSoft,
  },
  pressed: {
    opacity: 0.6,
  },
  addText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.accent,
  },
});
