import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;
const url = extra.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = extra.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anonKey);

// Si faltan variables, usamos valores dummy para no romper el arranque;
// la UI de login mostrará un aviso (ver supabaseConfigured).
export const supabase = createClient(url || 'http://localhost', anonKey || 'missing-key', {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
