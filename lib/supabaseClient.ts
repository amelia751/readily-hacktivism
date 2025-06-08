import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey);

// Test function to check Supabase connection
export async function testSupabaseConnection() {
  // Query the 'users' table
  const { data, error } = await supabase.from('users').select('*').limit(1);
  if (error) {
    console.error('Supabase connection error:', error.message);
    return false;
  }
  console.log('Supabase connected!');
  return true;
}


export async function updateCurrentCourse({
  id,
  current_instruct,
  current_learn,
  current_level,
}: {
  id: string;
  current_instruct?: string;
  current_learn?: string;
  current_level?: number;
}) {
  // Only include fields that are actually provided
  const toUpdate: any = {};
  if (current_instruct !== undefined) toUpdate.current_instruct = current_instruct;
  if (current_learn !== undefined) toUpdate.current_learn = current_learn;
  if (current_level !== undefined) toUpdate.current_level = current_level;

  const { data, error } = await supabase
    .from('users')
    .update(toUpdate)
    .eq('id', id)
    .single();
  if (error) {
    throw new Error(error.message);
  }
  return data;
}
