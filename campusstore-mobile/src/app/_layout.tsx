import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';
import AuthLifecycle from '@/components/AuthLifecycle';
import { CartProvider } from '@/context/CartContext';

// Keeps Home underneath a screen opened from a deep link, so Back does not close the app.
export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <CartProvider>
      <StatusBar style="light" />
      <AuthLifecycle />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.ink },
          headerTintColor: Colors.onDark,
          contentStyle: { backgroundColor: Colors.paper },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
        {/* Singular: a quick double tap must not stack two copies, which makes Back look broken. */}
        <Stack.Screen name="category/[id]" dangerouslySingular />
        <Stack.Screen name="cart" dangerouslySingular />
        <Stack.Screen name="signup" dangerouslySingular />
        <Stack.Screen name="profile" dangerouslySingular />
      </Stack>
    </CartProvider>
  );
}
