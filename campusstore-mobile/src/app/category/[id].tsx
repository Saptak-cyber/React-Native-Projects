import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = categories.find((item) => item.id === id);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <>
          <Text style={styles.heading}>{category.name}</Text>
          <Text style={styles.message}>Products coming next.</Text>
        </>
      ) : (
        <>
          <Text style={styles.heading}>Category not found</Text>
          <Text style={styles.message}>
            We could not find a category with ID {id}. Go back and pick one from Home.
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: Colors.paper,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
  },
  message: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 21,
    color: Colors.textMuted,
  },
});
