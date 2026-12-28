import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

/**
 * null when .env has not been filled in, so screens can show a readable message.
 * EXPO_PUBLIC_ values ship inside the app: only the publishable key belongs here.
 */
export const supabase = url && key ? createClient(url, key) : null;

export const MISSING_CONFIG_MESSAGE =
  'Supabase is not configured. Copy .env.example to .env, fill in both values and restart Expo.';
