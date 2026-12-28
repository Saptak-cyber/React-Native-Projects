import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore campus</Text>
        <Text style={styles.subtitle}>Where the store fits into your day</Text>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📚 Library lawn</Text>
          <Text style={styles.cardText}>
            Stationery and study gear for long reading-room sessions.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>☕ Canteen corner</Text>
          <Text style={styles.cardText}>Quick snacks between back-to-back lectures.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🛏️ Hostel blocks</Text>
          <Text style={styles.cardText}>
            Lamps, pillows and the small things that make a shared room yours.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.ink,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.onDark,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 15,
    color: Colors.inkSoft,
  },
  body: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    padding: 20,
    gap: 12,
  },
  card: {
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 14,
    backgroundColor: Colors.card,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  cardText: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textMuted,
  },
});
