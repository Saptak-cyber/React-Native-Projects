import { Stack, useRouter } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CartRow from '@/components/CartRow';
import StatusMessage from '@/components/StatusMessage';
import { Colors } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/utils/cart';

export default function CartScreen() {
  const router = useRouter();
  const {
    cartItems,
    totalItems,
    totalAmount,
    addToCart,
    decrementQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const confirmClear = () => {
    Alert.alert('Clear cart?', 'This removes every item from your cart.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearCart },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: 'Your cart' }} />

      {cartItems.length === 0 ? (
        <StatusMessage
          title="Your cart is empty"
          message="Add a few campus essentials and they will show up here."
          actionLabel="Start Shopping"
          onAction={() => router.dismissTo('/')}
        />
      ) : (
        <>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.product.id}
            renderItem={({ item }) => (
              <CartRow
                item={item}
                onDecrease={() => decrementQuantity(item.product.id)}
                onIncrease={() => addToCart(item.product)}
                onRemove={() => removeFromCart(item.product.id)}
              />
            )}
            contentContainerStyle={styles.listContent}
          />

          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <Text style={styles.items}>
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </Text>
              <Text style={styles.total}>{formatRupees(totalAmount)}</Text>
            </View>
            <Pressable
              style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
              onPress={confirmClear}
              accessibilityRole="button">
              <Text style={styles.clearText}>Clear cart</Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  footer: {
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.line,
    backgroundColor: Colors.card,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  items: {
    fontSize: 15,
    color: Colors.textMuted,
  },
  total: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
  },
  clearButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.accent,
    borderRadius: 10,
  },
  pressed: {
    opacity: 0.6,
  },
  clearText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.accent,
  },
});
