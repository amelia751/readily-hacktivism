import { getCurrentUser, getUserCourses, getUserProfile, updateUserProfile } from './appwrite';

export type User = { id?: string; username?: string; avatar?: string; email?: string; role?: string };
export type Course = { current_instruct?: string; current_learn?: string; current_level?: number; role?: string };
export type SwitchCourseArgs = { code: string };

export async function fetchUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new Error('No user');
  const profile = await getUserProfile(user.$id);
  if (!profile) throw new Error('No profile');
  return { email: user.email, id: user.$id, username: profile.username || '', avatar: profile.avatar || '', role: profile.role };
}

export async function fetchCourse(): Promise<Course> {
  const user = await getCurrentUser();
  if (!user || !user.$id) throw new Error('No user');
  const profile = await getUserProfile(user.$id);
  if (!profile) throw new Error('No profile');
  return {
    current_instruct: profile.current_instruct,
    current_learn: profile.current_learn,
    current_level: profile.current_level,
    role: profile.role,
  };
}

export async function switchCourse({ code }: SwitchCourseArgs) {
  const user = await getCurrentUser();
  if (!user || !user.$id) throw new Error('No user');
  const courses = await getUserCourses(user.$id);
  const courseDoc = courses.find((c: any) => c.learnLang === code);
  const level = courseDoc?.level ?? 0;
  await updateUserProfile(user.$id, { current_learn: code, current_level: level });
  return await fetchCourse();
} 