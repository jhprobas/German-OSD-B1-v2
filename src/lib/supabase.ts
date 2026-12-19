"use client";
import type { SupabaseClient } from "@supabase/supabase-js";

// The URL and publishable key are public by design (safe in the browser); access is
// limited by Row Level Security in the database. Env vars override them if set.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://vehxteqgrgmwwhqmossj.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_90BRN6jUhg5XqPtGnsqIOQ_gDepwTTg";

// The client is loaded on demand (about 60 KB), so learners who never sign in do not download it.
let client: Promise<SupabaseClient> | null = null;
export function supabase(): Promise<SupabaseClient> {
  if (!client) client = import("@supabase/supabase-js").then(({ createClient }) => createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "b1praxis2-auth" } }));
  return client;
}
