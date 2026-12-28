import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/utils/cart';

/**
 * Basket summary shown under the catalogue. It sits below the list in the layout instead of on top
 * of it, so it can never cover the last product or the tab bar.
 */
export default function FloatingCartBar() {
  const router = useRouter();
  const { totalItems, totalAmount } = useCart();

  if (totalItems === 0) {
    return null;
  }

  const itemsLabel = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

  return (
    <View style={styles.container}>
      <Pressable
        style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
        onPress={() => router.push('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${itemsLabel}, ${formatRupees(totalAmount)}`}>
        <View>
          <Text style={styles.items}>{itemsLabel}</Text>
          <Text style={styles.amount}>{formatRupees(totalAmount)}</Text>
        </View>
        <Text style={styles.action}>View Cart ›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: Colors.ink,
    elevation: 4,
  },
  pressed: {
    opacity: 0.8,
  },
  items: {
    fontSize: 13,
    color: Colors.inkSoft,
  },
  amount: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.onDark,
  },
  action: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.onDark,
  },
});
