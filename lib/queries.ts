import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentUser, getUserCourses, getUserProfile, refreshUserSession, saveUserCourseData, updateUserProfile } from './appwrite';

export type User = { 
  id?: string; 
  username?: string; 
  avatar?: string; 
  email?: string; 
  role?: string;
};

export type Course = { 
  current_instruct?: string; 
  current_learn?: string; 
  current_level?: number; 
  role?: string;
};

export type UserCourse = {
  $id: string;
  learn_lang: string;
  level: number;
  creator: string;
  $createdAt: string;
  $updatedAt: string;
  [key: string]: any; // To accommodate Document type compatibility
};

export type SwitchCourseArgs = { code: string };
export type AddCourseArgs = { uid: string; learn_lang: string; level: number };

// Query Keys
export const queryKeys = {
  user: ['user'] as const,
  userProfile: (userId: string) => ['userProfile', userId] as const,
  course: ['course'] as const,
  userCourses: (userId: string) => ['userCourses', userId] as const,
};

// Base Functions (same as before)
export async function fetchUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new Error('No user');
  const profile = await getUserProfile(user.$id);
  if (!profile) throw new Error('No profile');
  return { 
    email: user.email, 
    id: user.$id, 
    username: profile.username || '', 
    avatar: profile.avatar || '', 
    role: profile.role 
  };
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

export async function fetchUserCourses(userId: string): Promise<any[]> {
  if (!userId) throw new Error('No user ID provided');
  return await getUserCourses(userId);
}

export async function switchCourse({ code }: SwitchCourseArgs): Promise<Course> {
  const user = await getCurrentUser();
  if (!user || !user.$id) throw new Error('No user');
  const courses = await getUserCourses(user.$id);
  const courseDoc = courses.find((c: any) => c.learn_lang === code);
  const level = courseDoc?.level ?? 0;
  await updateUserProfile(user.$id, { current_learn: code, current_level: level });
  return await fetchCourse();
}

export async function addCourse({ uid, learn_lang, level }: AddCourseArgs): Promise<void> {
  // Save course data
  await saveUserCourseData({ uid, learn_lang, level });
  
  // Get current profile to preserve current_instruct
  const profile = await getUserProfile(uid);
  const current_instruct = profile?.current_instruct;
  
  // Update current course in profile, preserving current_instruct
  await updateUserProfile(uid, { 
    current_learn: learn_lang, 
    current_level: level,
    ...(current_instruct && { current_instruct })
  });
}

// React Query Hooks

/**
 * Hook to fetch current user data with caching
 */
export function useUser() {
  return useQuery({
    queryKey: queryKeys.user,
    queryFn: fetchUser,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}

/**
 * Hook to fetch current course data with caching
 */
export function useCourse() {
  return useQuery({
    queryKey: queryKeys.course,
    queryFn: fetchCourse,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}

/**
 * Hook to fetch user's courses with caching
 */
export function useUserCourses(userId?: string) {
  return useQuery({
    queryKey: queryKeys.userCourses(userId || ''),
    queryFn: () => fetchUserCourses(userId!),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}

/**
 * Hook to switch course with cache invalidation
 */
export function useSwitchCourse() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: switchCourse,
    onSuccess: (newCourseData, variables) => {
      // Invalidate and refetch course data
      queryClient.invalidateQueries({ queryKey: queryKeys.course });
      
      // Optionally update the cache directly for immediate UI update
      queryClient.setQueryData(queryKeys.course, newCourseData);
      
      // Also invalidate user data as the profile might have changed
      queryClient.invalidateQueries({ queryKey: queryKeys.user });
      
      console.log(`Successfully switched to course: ${variables.code}`);
    },
    onError: (error) => {
      console.error('Failed to switch course:', error);
    },
  });
}

/**
 * Hook to add a new course with cache invalidation
 */
export function useAddCourse() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: addCourse,
    onSuccess: async (_, variables) => {
      // Directly update the course cache with new data
      const newCourseData = await fetchCourse();
      queryClient.setQueryData(queryKeys.course, newCourseData);
      
      // Invalidate and wait for course data refetch as this is critical for navigation
      await queryClient.invalidateQueries({ queryKey: queryKeys.course });
      
      // Invalidate user data as profile has been updated  
      await queryClient.invalidateQueries({ queryKey: queryKeys.user });
      
      // Invalidate user courses to show the new course
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.userCourses(variables.uid) 
      });
      
      console.log(`Successfully added course: ${variables.learn_lang}`);
    },
    onError: (error) => {
      console.error('Failed to add course:', error);
    },
  });
}

/**
 * Hook to update user profile with cache invalidation
 */
export function useUpdateUserProfile() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ userId, updates }: { 
      userId: string; 
      updates: Partial<{ 
        username: string; 
        avatar: string; 
        current_instruct: string; 
        current_learn: string; 
        current_level: number; 
      }> 
    }) => {
      try {
        return await updateUserProfile(userId, updates);
      } catch (error: any) {
        // If we get an authorization error, try refreshing the session and retrying once
        if (error.message && error.message.includes('not authorized')) {
          console.log('Authorization error detected, refreshing session and retrying...');
          try {
            await refreshUserSession();
            
            // Wait a bit for session to be fully refreshed
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Retry the operation
            return await updateUserProfile(userId, updates);
          } catch (retryError) {
            console.error('Retry after session refresh failed:', retryError);
            throw retryError;
          }
        }
        throw error;
      }
    },
    onSuccess: (_, variables) => {
      // Invalidate user data
      queryClient.invalidateQueries({ queryKey: queryKeys.user });
      
      // If course-related fields were updated, invalidate course data
      if (variables.updates.current_learn || 
          variables.updates.current_instruct || 
          variables.updates.current_level !== undefined) {
        queryClient.invalidateQueries({ queryKey: queryKeys.course });
      }
      
      console.log('Successfully updated user profile');
    },
    onError: (error) => {
      console.error('Failed to update user profile:', error);
    },
  });
}

/**
 * Utility function to manually invalidate all user-related caches
 * Useful for login/logout scenarios
 */
export function useInvalidateUserCaches() {
  const queryClient = useQueryClient();
  
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.user });
    queryClient.invalidateQueries({ queryKey: queryKeys.course });
    queryClient.invalidateQueries({ 
      predicate: (query) => query.queryKey[0] === 'userCourses' 
    });
    console.log('Invalidated all user-related caches');
  };
}

/**
 * Hook to prefetch user courses (useful for preloading)
 */
export function usePrefetchUserCourses() {
  const queryClient = useQueryClient();
  
  return (userId: string) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.userCourses(userId),
      queryFn: () => fetchUserCourses(userId),
      staleTime: 5 * 60 * 1000,
    });
  };
} 