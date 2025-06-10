import { getCurrentUser, getUserCourses } from './appwrite';
import { supabase } from './supabaseClient';

export type User = { id?: string; username?: string; avatar?: string; email?: string; role?: string };
export type Course = { current_instruct?: string; current_learn?: string; current_level?: number; role?: string };
export type SwitchCourseArgs = { code: string };

export async function fetchUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new Error('No user');
  // Fetch username and avatar from Supabase
  const { data, error } = await supabase
    .from('users')
    .select('username, avatar, role')
    .eq('id', user.$id)
    .single();
  if (error) throw new Error(error.message);
  return { email: user.email, id: user.$id, username: data?.username || '', avatar: data?.avatar || '', role: data?.role };
}

export async function fetchCourse(): Promise<Course> {
  const user = await getCurrentUser();
  if (!user || !user.$id) throw new Error('No user');
  const { data, error } = await supabase
    .from('users')
    .select('current_instruct, current_learn, current_level')
    .eq('id', user.$id)
    .single();
  if (error) throw new Error(error.message);
  return data || {};
}

export async function switchCourse({ code }: SwitchCourseArgs) {
  const user = await getCurrentUser();
  if (!user || !user.$id) throw new Error('No user');
  const courses = await getUserCourses(user.$id);
  const courseDoc = courses.find((c: any) => c.learnLang === code);
  const level = courseDoc?.level ?? 0;
  // DO NOT update current_instruct!
  await supabase
    .from('users')
    .update({ current_learn: code, current_level: level })
    .eq('id', user.$id)
    .single();
  // Refetch the updated course info
  return await fetchCourse();
} 