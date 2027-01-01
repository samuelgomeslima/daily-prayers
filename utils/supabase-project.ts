// Both values are public by design: they ship inside the app, and row level security in the
// database decides what each signed-in person can reach. Never put a secret key here.
export const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://chzlmjsqkfjywnwoakzh.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_whcaj0FhRedFo2vzcI8sKA_x6AB-1cc';
