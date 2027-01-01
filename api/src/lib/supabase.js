// Public values, the same ones the app ships in utils/supabase.ts.
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://chzlmjsqkfjywnwoakzh.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_whcaj0FhRedFo2vzcI8sKA_x6AB-1cc';

module.exports = { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY };
