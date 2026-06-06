import { createClient } from '@supabase/supabase-js';

let supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mock-supabase-cozyknots.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'mock-anon-key-cozyknots-12345';

// Clean up duplicate URL prefixes or mock settings safely
if (supabaseUrl.includes('mock') || !supabaseUrl.startsWith('http')) {
  supabaseUrl = 'https://mock-supabase-cozyknots.supabase.co';
} else if (supabaseUrl.startsWith('https:https://')) {
  supabaseUrl = supabaseUrl.replace('https:https://', 'https://');
} else if (supabaseUrl.startsWith('http:http://')) {
  supabaseUrl = supabaseUrl.replace('http:http://', 'http://');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export default supabase;
