import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { StyleSheet, Text } from 'react-native';

import { Colors } from '@/constants/theme';

/** Browsers have no native tab bar, so web gets a simple one with the same two tabs. */
export default function AppTabs() {
  return (
    <Tabs style={styles.tabs}>
      <TabSlot />
      <TabList style={styles.bar}>
        <TabTrigger name="home" href="/" style={styles.tab}>
          <Text style={styles.label}>Home</Text>
        </TabTrigger>
        <TabTrigger name="explore" href="/explore" style={styles.tab}>
          <Text style={styles.label}>Explore</Text>
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flex: 1,
  },
  bar: {
    justifyContent: 'space-around',
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.line,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
  },
  label: {
    fontWeight: '700',
    color: Colors.ink,
  },
});
