// src/lib/supabaseClient.ts

import { createClient } from '@supabase/supabase-js';
// We can still import the auto-generated types!
import type { Database } from '@/integrations/supabase/types'; // <-- CORRECTED PATH

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Add a check to fail the build loudly if the variables are missing
if (!supabaseUrl || !supabaseKey) {
  throw new Error("VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are required.");
}

export const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});