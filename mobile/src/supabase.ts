import "react-native-url-polyfill/auto";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Progress } from "./data";

/**
 * Supabase is configured at build time with EXPO_PUBLIC_* variables. They are
 * safe to ship in the client (the anon key is public by design); row-level
 * security protects every profile.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const cloudEnabled = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

if (url && anonKey) {
  try {
    client = createClient(url, anonKey, {
      auth: {
        storage: AsyncStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        flowType: "implicit",
      },
    });
  } catch {
    client = null;
  }
}

export const supabase = client;

export type RemoteProfile = {
  progress: Progress;
  displayName: string | null;
};

export async function loadRemoteProfile(
  userId: string
): Promise<RemoteProfile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("progress, display_name")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    progress: data.progress as Progress,
    displayName: (data.display_name as string | null) ?? null,
  };
}

export async function saveRemoteProfile(
  userId: string,
  progress: Progress
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from("profiles").upsert(
    {
      id: userId,
      display_name: progress.name || null,
      progress,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  if (error) throw error;
}
