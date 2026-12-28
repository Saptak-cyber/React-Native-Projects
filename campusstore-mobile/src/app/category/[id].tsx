import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import StatusMessage from '@/components/StatusMessage';
import { Colors } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { MISSING_CONFIG_MESSAGE, supabase } from '../../../utils/supabase';

type Status = 'loading' | 'error' | 'not-found' | 'ready';

/** A real product, or an empty cell that keeps the last card at half width. */
type GridCell = { key: string; product: Product | null };

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addToCart, cartItems } = useCart();
  const [status, setStatus] = useState<Status>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Set to false on cleanup, so a slow response for an old id is ignored.
    let active = true;

    async function loadCategory() {
      setStatus('loading');
      setCategory(null);
      setProducts([]);

      if (!supabase) {
        setErrorMessage(MISSING_CONFIG_MESSAGE);
        setStatus('error');
        return;
      }

      // Ids are whole numbers. Postgres rejects anything else with an error, not an empty result.
      if (!/^\d{1,18}$/.test(id)) {
        setStatus('not-found');
        return;
      }

      const [categoryResult, productsResult] = await Promise.all([
        supabase.from('category').select('id, name, image').eq('id', id).maybeSingle(),
        supabase
          .from('products')
          .select('id, category_id, name, price, quantity, image')
          .eq('category_id', id)
          .order('id'),
      ]);

      if (!active) return;

      if (categoryResult.error || productsResult.error) {
        setErrorMessage('Could not load this category. Check your connection and try again.');
        setStatus('error');
        return;
      }

      if (!categoryResult.data) {
        setStatus('not-found');
        return;
      }

      setCategory({ ...categoryResult.data, id: String(categoryResult.data.id) });
      setProducts(
        productsResult.data.map((row) => ({
          ...row,
          id: String(row.id),
          category_id: String(row.category_id),
          price: Number(row.price),
        })),
      );
      setStatus('ready');
    }

    void loadCategory();

    return () => {
      active = false;
    };
  }, [id, attempt]);

  const cells: GridCell[] = products.map((product) => ({ key: product.id, product }));
  if (cells.length % 2 === 1) {
    cells.push({ key: 'empty-cell', product: null });
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {status === 'loading' && <StatusMessage loading title="Loading products..." />}

      {status === 'error' && (
        <StatusMessage
          title="Something went wrong"
          message={errorMessage}
          actionLabel="Try again"
          onAction={() => setAttempt((current) => current + 1)}
        />
      )}

      {status === 'not-found' && (
        <StatusMessage
          title="Category not found"
          message={`We could not find a category with ID ${id}. Go back and pick one from Home.`}
        />
      )}

      {status === 'ready' && category && (
        <FlatList
          data={cells}
          keyExtractor={(cell) => cell.key}
          renderItem={({ item }) => (
            <View style={styles.cell}>
              {item.product && <ProductCard product={item.product} onAdd={addToCart} />}
            </View>
          )}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={styles.heading}>{category.name}</Text>
              <Text style={styles.count}>
                {products.length} {products.length === 1 ? 'product' : 'products'}
              </Text>
              {/* Temporary check for A11, replaced by the cart bar in A13. */}
              <Text style={styles.count}>
                In cart: {cartItems.reduce((total, item) => total + item.count, 0)}
              </Text>
            </View>
          }
          ListEmptyComponent={
            <StatusMessage
              title="Nothing on this shelf yet"
              message={`${category.name} is a real category, but it has no products right now.`}
            />
          }
        />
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
  },
  listHeader: {
    marginBottom: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
  },
  count: {
    marginTop: 4,
    fontSize: 15,
    color: Colors.textMuted,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  // Equal shares of the row, whatever the length of the product name.
  cell: {
    flex: 1,
    minWidth: 0,
  },
});
