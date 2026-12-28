import { isAuthRetryableFetchError, type AuthError } from '@supabase/supabase-js';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { initialWindowMetrics } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { MIN_PASSWORD_LENGTH, validateAuthForm, type AuthMode } from '@/utils/validation';
import { MISSING_CONFIG_MESSAGE, supabase } from '../../utils/supabase';

/** Turns an Auth error into a short message. Codes: https://supabase.com/docs/guides/auth/debugging/error-codes */
function describeAuthError(error: AuthError): string {
  if (isAuthRetryableFetchError(error)) {
    return 'Could not reach the server. Check your connection and try again.';
  }
  switch (error.code) {
    case 'invalid_credentials':
      return 'That email and password do not match an account.';
    case 'user_already_exists':
    case 'email_exists':
      return 'An account with this email already exists. Sign in instead.';
    case 'email_not_confirmed':
      return 'Confirm your email address first, then sign in.';
    default:
      return error.message;
  }
}

// Taken once at startup. The live inset grows to include the open keyboard on Android, and
// KeyboardAvoidingView already makes room for that, so using it would leave a large blank gap.
const BOTTOM_INSET = initialWindowMetrics?.insets.bottom ?? 0;

export default function SignupScreen() {
  const router = useRouter();
  const headerHeight = useHeaderHeight();
  // Screens that already know the student has an account open this with ?mode=sign-in.
  const params = useLocalSearchParams<{ mode?: AuthMode }>();
  const [mode, setMode] = useState<AuthMode>(params.mode === 'sign-in' ? 'sign-in' : 'sign-up');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // A ref changes immediately, so a second tap is blocked even before the button re-renders.
  const requestInFlight = useRef(false);

  const isSignUp = mode === 'sign-up';
  const title = isSignUp ? 'Create your account' : 'Welcome back';
  const submitLabel = isSignUp ? 'Create account' : 'Sign in';

  const switchMode = () => {
    setMode(isSignUp ? 'sign-in' : 'sign-up');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setNotice('');
  };

  const handleSubmit = async () => {
    if (requestInFlight.current) return;

    Keyboard.dismiss();
    setNotice('');

    const problem = validateAuthForm(mode, { fullName, email, password, confirmPassword });
    setError(problem ?? '');
    if (problem) return;

    if (!supabase) {
      setError(MISSING_CONFIG_MESSAGE);
      return;
    }

    requestInFlight.current = true;
    setSubmitting(true);

    try {
      const { data, error: authError } = isSignUp
        ? await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { full_name: fullName.trim() } },
          })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });

      if (authError) {
        setError(describeAuthError(authError));
        return;
      }

      setPassword('');
      setConfirmPassword('');

      // A user without a session is not signed in: the email still has to be confirmed.
      if (!data.session) {
        setNotice('Check your email to confirm your account, then sign in. You are not signed in yet.');
        return;
      }

      router.replace('/profile');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      requestInFlight.current = false;
      setSubmitting(false);
    }
  };

  return (
    // The view starts below the header, so its height is added to the keyboard calculation.
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}>
      <Stack.Screen options={{ title: isSignUp ? 'Sign up' : 'Sign in' }} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: BOTTOM_INSET + 24 }]}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>
          You can browse and fill your cart without an account.
        </Text>

        {isSignUp && (
          <View style={styles.field}>
            <Text style={styles.label}>Full name</Text>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              autoComplete="name"
              accessibilityLabel="Full name"
            />
          </View>
        )}

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            accessibilityLabel="Email"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            accessibilityLabel="Password"
          />
          {isSignUp && (
            <Text style={styles.hint}>At least {MIN_PASSWORD_LENGTH} characters</Text>
          )}
        </View>

        {isSignUp && (
          <View style={styles.field}>
            <Text style={styles.label}>Confirm password</Text>
            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              accessibilityLabel="Confirm password"
            />
          </View>
        )}

        {error !== '' && (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        )}
        {notice !== '' && (
          <Text style={styles.notice} accessibilityLiveRegion="polite">
            {notice}
          </Text>
        )}

        <Pressable
          style={({ pressed }) => [styles.submit, (pressed || submitting) && styles.pressed]}
          onPress={handleSubmit}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel={submitLabel}
          accessibilityState={{ disabled: submitting, busy: submitting }}>
          {submitting ? (
            <ActivityIndicator color={Colors.onDark} />
          ) : (
            <Text style={styles.submitText}>{submitLabel}</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.switch}
          onPress={switchMode}
          disabled={submitting}
          accessibilityRole="button">
          <Text style={styles.switchText}>
            {isSignUp ? 'I already have an account' : 'I need a new account'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    padding: 20,
    gap: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
  },
  subtitle: {
    marginTop: -8,
    fontSize: 15,
    color: Colors.textMuted,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  input: {
    height: 50,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: 12,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.card,
  },
  hint: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  error: {
    padding: 12,
    borderRadius: 10,
    fontSize: 14,
    color: Colors.accent,
    backgroundColor: Colors.accentSoft,
  },
  notice: {
    padding: 12,
    borderRadius: 10,
    fontSize: 14,
    color: Colors.ink,
    backgroundColor: Colors.inkSoft,
  },
  submit: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Colors.ink,
  },
  pressed: {
    opacity: 0.7,
  },
  submitText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.onDark,
  },
  switch: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.accent,
  },
});
