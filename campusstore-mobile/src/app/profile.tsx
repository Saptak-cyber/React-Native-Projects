import { isAuthRetryableFetchError, type User } from '@supabase/supabase-js';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import StatusMessage from '@/components/StatusMessage';
import { Colors } from '@/constants/theme';
import { displayName, initialsOf, memberSince } from '@/utils/profile';
import { MISSING_CONFIG_MESSAGE, supabase } from '../../utils/supabase';

/** The user exists only in the 'ready' state, so no other state can show private details. */
type ProfileState =
  | { status: 'loading' }
  | { status: 'missing-config' }
  | { status: 'offline' }
  | { status: 'session-invalid' }
  | { status: 'ready'; user: User };

export default function ProfileScreen() {
  const router = useRouter();
  const [state, setState] = useState<ProfileState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  // Runs every time the screen comes into view, so returning with Back or a deep link is re-checked.
  const checkSession = useCallback(() => {
    // Set to false on cleanup, so a late response cannot update a screen that has gone away.
    let active = true;

    async function loadProfile() {
      setState({ status: 'loading' });

      if (!supabase) {
        setState({ status: 'missing-config' });
        return;
      }

      // getSession reads what is stored on this device.
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (!active) return;

      if (sessionError) {
        setState({
          status: isAuthRetryableFetchError(sessionError) ? 'offline' : 'session-invalid',
        });
        return;
      }

      if (!sessionData.session) {
        router.replace('/signup');
        return;
      }

      // getUser asks the Auth server, so a deleted or revoked account is caught here.
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (!active) return;

      if (userError) {
        if (isAuthRetryableFetchError(userError)) {
          setState({ status: 'offline' });
          return;
        }
        // The server refused this session, so remove it from the phone too.
        setState({ status: 'session-invalid' });
        await supabase.auth.signOut({ scope: 'local' });
        return;
      }

      setState({ status: 'ready', user: userData.user });
    }

    void loadProfile();

    return () => {
      active = false;
    };
    // attempt is listed so that "Try again" runs the check again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, attempt]);

  useFocusEffect(checkSession);

  const handleLogout = async () => {
    if (!supabase || loggingOut) return;

    setLoggingOut(true);
    setLogoutError('');

    // 'local' signs out this device only. AuthLifecycle empties the cart when the session goes.
    await supabase.auth.signOut({ scope: 'local' });

    // Offline, signOut removes the session here but still returns an error because the server was not
    // told. What matters to the person holding the phone is whether a session is left, so check that.
    const { data } = await supabase.auth.getSession();

    setLoggingOut(false);
    if (data.session) {
      setLogoutError('Could not log out, so you are still signed in. Please try again.');
      return;
    }

    setState({ status: 'loading' });
    router.replace({ pathname: '/signup', params: { mode: 'sign-in' } });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Profile' }} />

      {state.status === 'loading' && <StatusMessage loading title="Checking your session..." />}

      {state.status === 'missing-config' && (
        <StatusMessage title="Accounts are unavailable" message={MISSING_CONFIG_MESSAGE} />
      )}

      {state.status === 'offline' && (
        <StatusMessage
          title="Could not reach the server"
          message="You may be offline. Check your connection and try again."
          actionLabel="Try again"
          onAction={() => setAttempt((current) => current + 1)}
        />
      )}

      {state.status === 'session-invalid' && (
        <StatusMessage
          title="Your session has ended"
          message="Sign in again to see your profile."
          actionLabel="Sign in"
          onAction={() => router.replace({ pathname: '/signup', params: { mode: 'sign-in' } })}
        />
      )}

      {state.status === 'ready' && <ProfileDetails user={state.user} />}

      <Pressable
        style={({ pressed }) => [styles.homeButton, pressed && styles.pressed]}
        onPress={() => router.dismissTo('/')}
        accessibilityRole="button">
        <Text style={styles.homeText}>Back to Home</Text>
      </Pressable>

      {state.status === 'ready' && (
        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            (pressed || loggingOut) && styles.pressed,
          ]}
          onPress={handleLogout}
          disabled={loggingOut}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          accessibilityState={{ disabled: loggingOut, busy: loggingOut }}>
          {loggingOut ? (
            <ActivityIndicator color={Colors.accent} />
          ) : (
            <Text style={styles.logoutText}>Log out</Text>
          )}
        </Pressable>
      )}
      {logoutError !== '' && (
        <Text style={styles.logoutError} accessibilityRole="alert">
          {logoutError}
        </Text>
      )}
    </ScrollView>
  );
}

function ProfileDetails({ user }: { user: User }) {
  const name = displayName(user.user_metadata.full_name);

  return (
    <View style={styles.card}>
      <View style={styles.avatar} accessible={false}>
        <Text style={styles.initials}>{initialsOf(name)}</Text>
      </View>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.email}>{user.email ?? 'No email on this account'}</Text>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Member since</Text>
        <Text style={styles.detailValue}>{memberSince(user.created_at)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    padding: 20,
    gap: 16,
  },
  card: {
    alignItems: 'center',
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 16,
    backgroundColor: Colors.card,
  },
  avatar: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 40,
    backgroundColor: Colors.ink,
  },
  initials: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.onDark,
  },
  name: {
    marginTop: 14,
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
    color: Colors.text,
  },
  email: {
    marginTop: 2,
    fontSize: 15,
    textAlign: 'center',
    color: Colors.textMuted,
  },
  detailRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'stretch',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.line,
  },
  detailLabel: {
    fontSize: 15,
    color: Colors.textMuted,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  homeButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Colors.ink,
  },
  pressed: {
    opacity: 0.7,
  },
  homeText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.onDark,
  },
  logoutButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.accent,
    borderRadius: 12,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.accent,
  },
  logoutError: {
    padding: 12,
    borderRadius: 10,
    fontSize: 14,
    color: Colors.accent,
    backgroundColor: Colors.accentSoft,
  },
});
