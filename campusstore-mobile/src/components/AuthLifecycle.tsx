import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { useCart } from '@/context/CartContext';
import { supabase } from '../../utils/supabase';

/** Session housekeeping for the whole app. Renders nothing. */
export default function AuthLifecycle() {
  const { clearCart } = useCart();

  // Phones pause timers in the background, so token refresh runs only while the app is in front.
  useEffect(() => {
    if (!supabase || Platform.OS === 'web') return;
    const { auth } = supabase;

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void auth.startAutoRefresh();
      } else {
        void auth.stopAutoRefresh();
      }
    });

    return () => subscription.remove();
  }, []);

  // The next person on this phone must not see the last person's cart, so it is emptied when a
  // signed-in student logs out or a different one signs in. A guest's cart survives signing in.
  useEffect(() => {
    if (!supabase) return;

    let currentUserId: string | null = null;

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUserId = session?.user.id ?? null;
      if (currentUserId && nextUserId !== currentUserId) clearCart();
      currentUserId = nextUserId;
    });

    return () => data.subscription.unsubscribe();
  }, [clearCart]);

  return null;
}
