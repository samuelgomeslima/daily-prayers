import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Both values are public by design: they ship inside the app, and row level security in the
// database decides what each signed-in person can reach. Never put a secret key here.
const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://chzlmjsqkfjywnwoakzh.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_whcaj0FhRedFo2vzcI8sKA_x6AB-1cc';

let client: SupabaseClient | null = null;

/**
 * Created on first use, so that the static web export, which renders the screens in Node,
 * never opens a session. Call it from effects and event handlers, not while rendering.
 */
export function getSupabase() {
  client ??= createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });

  return client;
}
