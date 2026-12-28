import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

/**
 * null when .env has not been filled in, so screens can show a readable message.
 * EXPO_PUBLIC_ values ship inside the app: only the publishable key belongs here.
 */
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          // Phones keep the session in AsyncStorage. Browsers use the SDK's own default.
          ...(Platform.OS === 'web' ? {} : { storage: AsyncStorage }),
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      })
    : null;

export const MISSING_CONFIG_MESSAGE =
  'Supabase is not configured. Copy .env.example to .env, fill in both values and restart Expo.';
