import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// Verify keys exist and are not placeholder samples
export const isSupabaseAvailable = 
  !!supabaseUrl && 
  !!supabaseAnonKey && 
  supabaseUrl !== "https://your-project-id.supabase.co" &&
  supabaseAnonKey !== "your-anon-key-here";

export const supabase = isSupabaseAvailable
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
