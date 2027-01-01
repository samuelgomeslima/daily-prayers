import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/utils/supabase-project';

// The library's own default, spelled out so that readSavedUser() can find it.
const SESSION_STORAGE_KEY = `sb-${new URL(SUPABASE_URL).hostname.split('.')[0]}-auth-token`;

let client: SupabaseClient | null = null;

/**
 * Created on first use, so that the static web export, which renders the screens in Node,
 * never opens a session. Call it from effects and event handlers, not while rendering.
 */
export function getSupabase() {
  client ??= createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      storage: AsyncStorage,
      storageKey: SESSION_STORAGE_KEY,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });

  return client;
}

/**
 * The person whose session is saved on this device, even when it expired and there is no
 * internet to renew it. It says whose data to show and queue; the database still decides access.
 */
export async function readSavedUser(): Promise<{ id: string; email?: string } | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw)?.user ?? null) : null;
  } catch {
    return null;
  }
}

/** Signs this device out without asking the server, for when the account no longer exists. */
export async function forgetSavedSession() {
  await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
}
