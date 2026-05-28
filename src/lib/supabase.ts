import { createClient } from "@supabase/supabase-js";

const supabaseUrl = new URL(import.meta.env.VITE_SUPABASE_URL).origin;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
