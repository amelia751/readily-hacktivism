import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey);

// Test function to check Supabase connection
export async function testSupabaseConnection() {
  // Query the 'users' table
  const { data, error } = await supabase.from('users').select('*').limit(1);
  if (error) {
    // console.error('Supabase connection error:', error.message);
    return false;
  }
  // console.log('Supabase connected!');
  return true;
}
