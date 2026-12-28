import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import { Colors } from '@/constants/theme';
import { categories, type Category } from '@/data/categories';

export default function HomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.brand}>CampusStore</Text>
        <Text style={styles.tagline}>Ready for your next class</Text>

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

          <View style={styles.categoryGrid}>
            {categories.map((category) => (
              <View key={category.id} style={styles.categoryCell}>
                <CategoryCard category={category} onPress={handleCategoryPress} />
              </View>
            ))}
          </View>
        </ScrollView>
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
