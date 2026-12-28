import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import QuantitySelector from '@/components/QuantitySelector';
import { Colors } from '@/constants/theme';
import type { CartItem } from '@/types/cart';
import { formatRupees } from '@/utils/cart';

type CartRowProps = {
  item: CartItem;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
};

export default function CartRow({ item, onDecrease, onIncrease, onRemove }: CartRowProps) {
  const { product, count } = item;

  return (
    <View style={styles.row}>
      <Image
        source={{ uri: product.image }}
        style={styles.image}
        accessibilityLabel={product.name}
      />

      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.meta}>
          {product.quantity} · {formatRupees(product.price)} each
        </Text>

        <View style={styles.bottomRow}>
          <QuantitySelector
            name={product.name}
            count={count}
            onDecrease={onDecrease}
            onIncrease={onIncrease}
          />
          <Text style={styles.lineTotal}>{formatRupees(product.price * count)}</Text>
        </View>

        <Pressable
          style={styles.remove}
          onPress={onRemove}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${product.name} from cart`}>
          <Text style={styles.removeText}>Remove</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 14,
    backgroundColor: Colors.card,
  },
  image: {
    width: 84,
    height: 84,
    borderRadius: 10,
    backgroundColor: Colors.inkSoft,
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  meta: {
    marginTop: 2,
    fontSize: 13,
    color: Colors.textMuted,
  },
  bottomRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 10,
  },
  lineTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  remove: {
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  removeText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.accent,
  },
});
