import { createClient } from '@supabase/supabase-js'

// 1. Double-check these are your EXACT strings from the dashboard
const supabaseUrl = "https://your-project-id.supabase.co" 
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." 

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    headers: {
      'x-client-info': 'api-monitor-v1',
    },
  },
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
  }
})

// Let's log to the console so we know this file is active
console.log("🛠️ Supabase Client loaded with Bypass Headers");