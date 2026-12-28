import { Stack } from 'expo-router';

import StatusMessage from '@/components/StatusMessage';

export default function ProfileScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Profile' }} />
      <StatusMessage title="Signed in" message="Your profile details are coming next." />
    </>
  );
}
