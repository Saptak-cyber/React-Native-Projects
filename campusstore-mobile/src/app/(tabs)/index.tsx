import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar from '@/components/FloatingCartBar';
import StatusMessage from '@/components/StatusMessage';
import { Colors } from '@/constants/theme';
import type { Category } from '@/types/category';
import { MISSING_CONFIG_MESSAGE, supabase } from '../../../utils/supabase';

type Status = 'loading' | 'error' | 'ready';

export default function HomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [attempt, setAttempt] = useState(0);

  // Runs once when Home mounts, and again each time "Try again" changes attempt.
  useEffect(() => {
    // Set to false on cleanup, so a late response cannot update an unmounted screen.
    let active = true;

    async function loadCategories() {
      setStatus('loading');

      if (!supabase) {
        setErrorMessage(MISSING_CONFIG_MESSAGE);
        setStatus('error');
        return;
      }

      const { data, error } = await supabase
        .from('category')
        .select('id, name, image')
        .order('id');

      if (!active) return;

      if (error) {
        setErrorMessage('Could not load categories. Check your connection and try again.');
        setStatus('error');
        return;
      }

      setCategories(data.map((row) => ({ ...row, id: String(row.id) })));
      setStatus('ready');
    }

    void loadCategories();

    return () => {
      active = false;
    };
  }, [attempt]);

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.brandBlock}>
            <Text style={styles.brand}>CampusStore</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.accountButton, pressed && styles.pressed]}
            onPress={() => router.push('/profile')}
            accessibilityRole="button"
            accessibilityLabel="Account">
            <Text style={styles.accountIcon}>👤</Text>
          </Pressable>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <View style={styles.locationDetails}>
            <Text style={styles.locationTitle}>North Campus</Text>
            <Text style={styles.locationText}>Hostel Block C, near the library</Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search campus essentials"
            placeholderTextColor={Colors.textMuted}
            accessibilityLabel="Search campus essentials"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Text style={styles.clearIcon}>✕</Text>
            </Pressable>
          )}
        </View>

        {searchQuery.trim().length > 0 && (
          <Text style={styles.searchPreview}>Searching for: {searchQuery.trim()}</Text>
        )}

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Everything between your hostel room and the lecture hall: stationery, snacks, study
            gear, bottles and room essentials.
          </Text>

          {status === 'loading' && <StatusMessage loading title="Loading categories..." />}

          {status === 'error' && (
            <StatusMessage
              title="Something went wrong"
              message={errorMessage}
              actionLabel="Try again"
              onAction={() => setAttempt((current) => current + 1)}
            />
          )}

          {status === 'ready' && categories.length === 0 && (
            <StatusMessage
              title="The store is empty"
              message="No categories have been added yet. Please check back soon."
            />
          )}

          <View style={styles.categoryGrid}>
            {categories.map((category) => (
              <View key={category.id} style={styles.categoryCell}>
                <CategoryCard category={category} onPress={handleCategoryPress} />
              </View>
            ))}
          </View>
        </ScrollView>

        <FloatingCartBar />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // The ink background also fills the area behind the status bar.
  safeArea: {
    flex: 1,
    backgroundColor: Colors.ink,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandBlock: {
    flex: 1,
  },
  accountButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: Colors.card,
  },
  pressed: {
    opacity: 0.7,
  },
  accountIcon: {
    fontSize: 20,
  },
  brand: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.onDark,
  },
  tagline: {
    marginTop: 2,
    fontSize: 15,
    color: Colors.inkSoft,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  locationIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  locationDetails: {
    flex: 1,
  },
  locationTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.onDark,
  },
  locationText: {
    fontSize: 13,
    color: Colors.inkSoft,
  },
  body: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 12,
    backgroundColor: Colors.card,
  },
  searchIcon: {
    fontSize: 17,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    paddingVertical: 0,
  },
  clearIcon: {
    marginLeft: 10,
    fontSize: 16,
    color: Colors.textMuted,
  },
  searchPreview: {
    marginHorizontal: 20,
    marginTop: 10,
    fontSize: 14,
    color: Colors.textMuted,
  },
  scrollContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: Colors.text,
  },
  sectionIntro: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
  },
  // Two cells of 50% fit on each row; the negative margin cancels the outer cell padding.
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    marginHorizontal: -6,
  },
  categoryCell: {
    width: '50%',
    padding: 6,
  },
});
