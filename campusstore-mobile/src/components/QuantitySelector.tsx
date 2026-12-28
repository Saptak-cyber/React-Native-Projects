import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

type QuantitySelectorProps = {
  /** Product name, used so screen readers say what is being changed. */
  name: string;
  count: number;
  onDecrease: () => void;
  onIncrease: () => void;
};

/** Minus, count and plus. It shows the count it is given and keeps no state of its own. */
export default function QuantitySelector({
  name,
  count,
  onDecrease,
  onIncrease,
}: QuantitySelectorProps) {
  return (
    <View style={styles.container}>
      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        onPress={onDecrease}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Remove one ${name}`}>
        <Text style={styles.symbol}>−</Text>
      </Pressable>

      <Text style={styles.count} accessibilityLabel={`${count} ${name} in cart`}>
        {count}
      </Text>

      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        onPress={onIncrease}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Add one more ${name}`}>
        <Text style={styles.symbol}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: Colors.accent,
  },
  button: {
    width: 32,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.5,
  },
  symbol: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.onDark,
  },
  count: {
    minWidth: 20,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
    color: Colors.onDark,
  },
});
