import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseConfigured, supabaseUrl } from "./config";

export function createClient() {
  if (!supabaseConfigured) return null;
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
