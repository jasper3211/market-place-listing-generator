/**
 * Supabase connection config, shared by the browser, server, and middleware
 * clients. The anon key is public by design — Row Level Security is what
 * actually protects the data (see supabase/migrations/0001_listings.sql).
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/**
 * True only when real credentials are present (not the .env.example
 * placeholders). Lets the public generator keep working before Supabase is
 * wired up — auth UI and middleware short-circuit when this is false.
 */
export const isSupabaseConfigured =
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_URL.includes(".supabase.co") &&
  !SUPABASE_URL.includes("your-project-ref") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.startsWith("your-");
