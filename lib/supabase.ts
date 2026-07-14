// lib/supabase.ts
// ---------------------------------------------------------------------------
// Supabase client factory.
//
// Configured with the public publishable (anon) key. Row Level Security
// restricts the anon role to INSERT-only on `public.bookings`, so this key is
// safe to use even server-side. The /api/bookings route is the only caller.
// ---------------------------------------------------------------------------

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE } from "./config";

export function createSupabaseClient(): SupabaseClient {
  return createClient(SUPABASE.url, SUPABASE.anonKey, {
    auth: {
      // No user auth on this site — don't touch storage or refresh tokens.
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
