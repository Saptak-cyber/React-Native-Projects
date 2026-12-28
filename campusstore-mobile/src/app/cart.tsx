import { Stack } from 'expo-router';

import StatusMessage from '@/components/StatusMessage';

export default function CartScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Your cart' }} />
      <StatusMessage title="Cart details are coming next" />
    </>
  );
}
