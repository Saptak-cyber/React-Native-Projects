import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';

export default function HomeScreen() {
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
          />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Everything between your hostel room and the lecture hall: stationery, snacks, study
            gear, bottles and room essentials.
          </Text>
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
});
