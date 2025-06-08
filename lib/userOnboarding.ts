import { supabase } from './supabaseClient';

export async function ensureUserInSupabase(userId: string): Promise<'new' | 'existing'> {
  // Check if user exists
  const { data, error } = await supabase
    .from('users')
    .select('id')
    .eq('id', userId)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116: No rows found
    throw error;
  }

  if (!data) {
    // User does not exist, create
    const { error: insertError } = await supabase
      .from('users')
      .insert([{ id: userId }]);
    if (insertError) throw insertError;
    return 'new';
  }
  return 'existing';
} 