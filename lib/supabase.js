import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/** True when a Supabase project is configured for this build. */
export const supabaseConfigured = Boolean(url && anonKey)

/**
 * Browser Supabase client (auth session persisted in localStorage), or null
 * when the project is not configured — the app then falls back to local mode.
 */
export const supabase = supabaseConfigured ? createClient(url, anonKey) : null
