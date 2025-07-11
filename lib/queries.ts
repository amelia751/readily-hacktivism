import { bookCache, dictionaryCache, smartDictionaryCache } from '@/lib/redis';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentUser, getDictionaryEntries, getUserCourses, getUserProfile, refreshUserSession, saveUserCourseData, updateUserProfile } from './appwrite';

export type User = { 
  id?: string; 
  username?: string; 
  displayName?: string;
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
  dictionary: (language: string, term: string) => ['dictionary', language, term.toLowerCase().trim()] as const,
  smartDictionary: (language: string, term: string) => ['smartDictionary', language, term.toLowerCase().trim()] as const,
  
  // Book reading query keys
  book: (bookId: string) => ['book', bookId] as const,
  bookChapters: (bookId: string) => ['bookChapters', bookId] as const,
  chapterParagraphs: (chapterId: string) => ['chapterParagraphs', chapterId] as const,
  chapterTokens: (chapterId: string) => ['chapterTokens', chapterId] as const,
  booksByLanguage: (languageCode: string, level?: number) => 
    level ? ['books', languageCode, 'level', level] as const : ['books', languageCode] as const,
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
    displayName: user.name || '',
    avatar: profile.avatar || '', 
    role: profile.role 
  };
}

export async function fetchCourse(): Promise<Course> {
  const user = await getCurrentUser();
  if (!user || !user.$id) throw new Error('No user');
  const profile = await getUserProfile(user.$id);
  if (!profile) throw new Error('No profile');
  
  // Check if current_learn course still exists
  if (profile.current_learn) {
    const courses = await getUserCourses(user.$id);
    const currentCourseExists = courses.some((course: any) => course.learn_lang === profile.current_learn);
    
    if (!currentCourseExists && courses.length > 0) {
      // Current course was deleted, fallback to most recently updated course
      const fallbackCourse = courses.sort((a: any, b: any) => 
        new Date(b.$updatedAt).getTime() - new Date(a.$updatedAt).getTime()
      )[0];
      
      // Update profile with fallback course
      await updateUserProfile(user.$id, {
        current_learn: fallbackCourse.learn_lang,
        current_level: fallbackCourse.level
      });
      
      return {
        current_instruct: profile.current_instruct,
        current_learn: fallbackCourse.learn_lang,
        current_level: fallbackCourse.level,
        role: profile.role,
      };
    }
  }
  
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
 * Hook to delete a course with cache invalidation
 */
export function useDeleteCourse() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ courseId, userId }: { courseId: string; userId: string }) => {
      // Import databases here to avoid circular dependency
      const { databases, APPWRITE_USER_DATABASE_ID, APPWRITE_COURSE_COLLECTION_ID, APPWRITE_PROFILE_COLLECTION_ID } = await import('./appwrite');
      const { Query } = await import('react-native-appwrite');
      
      // Get the course info BEFORE deletion
      const userCourses = await getUserCourses(userId);
      const deletedCourse = userCourses.find((c: any) => c.$id === courseId);
      
      // Get current profile
      const userProfile = await databases.getDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_PROFILE_COLLECTION_ID,
        userId
      );

      // Delete the course document
      await databases.deleteDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_COURSE_COLLECTION_ID,
        courseId
      );

      // Check if deleted course was the current active course
      if (userProfile.current_learn === deletedCourse?.learn_lang) {
        // Find the most recently updated course as fallback
        const remainingCourses = await databases.listDocuments(
          APPWRITE_USER_DATABASE_ID,
          APPWRITE_COURSE_COLLECTION_ID,
          [
            Query.equal('uid', userId),
            Query.orderDesc('$updatedAt'),
            Query.limit(1)
          ]
        );

        if (remainingCourses.documents.length > 0) {
          const fallbackCourse = remainingCourses.documents[0];
          await updateUserProfile(userId, {
            current_learn: fallbackCourse.learn_lang,
            current_level: fallbackCourse.level
          });
        }
      }

      return { courseId, userId, deletedCourse };
    },
    onSuccess: (data) => {
      // Invalidate user courses cache
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.userCourses(data.userId) 
      });
      
      // Invalidate course cache (current active course might have changed)
      queryClient.invalidateQueries({ queryKey: queryKeys.course });
      
      // Invalidate user cache as profile might have changed
      queryClient.invalidateQueries({ queryKey: queryKeys.user });
      
      console.log(`Successfully deleted course: ${data.courseId}`);
    },
    onError: (error) => {
      console.error('Failed to delete course:', error);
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
 * Utility function to manually clear all user-related caches
 * Useful for login/logout scenarios to prevent stale data
 */
export function useInvalidateUserCaches() {
  const queryClient = useQueryClient();
  
  return () => {
    // Clear all cached data completely to prevent stale data issues
    queryClient.clear();
    console.log('Cleared all React Query caches');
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

// Dictionary Query Functions

/**
 * Fetch dictionary entries with Redis caching fallback
 * This implements: TanStack Query -> Redis -> Database flow
 */
export async function fetchDictionaryEntries(language: string, term: string): Promise<any[]> {
  // Normalize term for consistent caching
  const normalizedTerm = term.toLowerCase().trim();
  
  // Step 1: Check Redis cache
  const cachedEntries = await dictionaryCache.get(language, normalizedTerm);
  if (cachedEntries && cachedEntries.length > 0) {
    console.log('📦 [REDIS] Dictionary entries found in Redis cache');
    return cachedEntries;
  }
  
  // Step 2: Check database and cache result
  const foundArr = await getDictionaryEntries({ language, term: normalizedTerm });
  if (foundArr && foundArr.length > 0) {
    console.log('💾 [DB] Dictionary entries found in database, caching to Redis');
    await dictionaryCache.set(language, normalizedTerm, foundArr);
    return foundArr;
  }
  
  // Return empty array if nothing found
  return [];
}

/**
 * Hook to fetch dictionary entries with multi-layer caching
 * Flow: TanStack Query (device) -> Redis (cloud) -> Database
 */
export function useDictionaryEntries(language: string, term: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.dictionary(language, term),
    queryFn: () => fetchDictionaryEntries(language, term),
    enabled: enabled && !!language && !!term.trim(),
    staleTime: 24 * 60 * 60 * 1000, // 24 hours - dictionary entries don't change
    gcTime: 7 * 24 * 60 * 60 * 1000, // Keep in cache for 7 days
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // Persist to AsyncStorage
    meta: {
      persist: true,
    },
  });
}

/**
 * Check if AI definition exists in cache (Redis only, no generation)
 */
export async function checkSmartDictionaryCache(language: string, term: string): Promise<string | null> {
  // Normalize term for consistent caching
  const normalizedTerm = term.toLowerCase().trim();
  return await smartDictionaryCache.get(language, normalizedTerm);
}

/**
 * Hook to check if smart dictionary definition is cached
 * This doesn't generate new definitions, just checks cache
 */
export function useSmartDictionaryCache(language: string, term: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.smartDictionary(language, term),
    queryFn: () => checkSmartDictionaryCache(language, term),
    enabled: enabled && !!language && !!term.trim(),
    staleTime: 7 * 24 * 60 * 60 * 1000, // 7 days - AI definitions are more stable
    gcTime: 30 * 24 * 60 * 60 * 1000, // Keep for 30 days
    retry: false, // Don't retry cache checks
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // Persist to AsyncStorage
    meta: {
      persist: true,
    },
  });
}

/**
 * Mutation to cache AI-generated definition
 */
export function useCacheSmartDictionary() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ language, term, definition }: { 
      language: string; 
      term: string; 
      definition: string; 
    }) => {
      // Normalize term for consistent caching
      const normalizedTerm = term.toLowerCase().trim();
      await smartDictionaryCache.set(language, normalizedTerm, definition);
      return definition;
    },
    onSuccess: (definition, variables) => {
      // Update the TanStack Query cache immediately
      queryClient.setQueryData(
        queryKeys.smartDictionary(variables.language, variables.term),
        definition
      );
      console.log('📦 [CACHE] AI definition cached to both Redis and TanStack Query');
    },
  });
}

/**
 * Mutation to cache dictionary entries
 */
export function useCacheDictionary() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ language, term, entries }: { 
      language: string; 
      term: string; 
      entries: any[]; 
    }) => {
      // Normalize term for consistent caching
      const normalizedTerm = term.toLowerCase().trim();
      await dictionaryCache.set(language, normalizedTerm, entries);
      return entries;
    },
    onSuccess: (entries, variables) => {
      // Update the TanStack Query cache immediately
      queryClient.setQueryData(
        queryKeys.dictionary(variables.language, variables.term),
        entries
      );
      console.log('📦 [CACHE] Dictionary entries cached to both Redis and TanStack Query');
    },
  });
}

// Token Tracking Query Functions

/**
 * Fetch user token document with caching
 * This replaces direct getUserTokenDocument calls with cached version
 */
export async function fetchUserTokenDocument(userId: string, languageCode: string): Promise<any> {
  // Import here to avoid circular dependency
  const { getUserTokenDocument } = await import('@/utils/tokenTracking');
  return await getUserTokenDocument(userId, languageCode);
}

/**
 * Fetch all user tokens for a language with calculated stats
 */
export async function fetchUserTokens(userId: string, languageCode: string): Promise<any[]> {
  // Import here to avoid circular dependency  
  const { getUserTokens } = await import('@/utils/tokenTracking');
  return await getUserTokens(userId, languageCode);
}

/**
 * Hook to fetch user token document with caching
 * This provides persistent caching for the user's token document per language
 */
export function useUserTokenDocument(userId: string, languageCode: string, enabled = true) {
  return useQuery({
    queryKey: ['userTokenDocument', userId, languageCode],
    queryFn: () => fetchUserTokenDocument(userId, languageCode),
    enabled: enabled && !!userId && !!languageCode,
    staleTime: 5 * 60 * 1000, // 5 minutes - token data changes frequently during learning
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // Persist to device storage
    meta: {
      persist: true,
    },
  });
}

/**
 * Hook to fetch all user tokens with caching and calculated stats
 * Flow: TanStack Query (device) -> Database only when needed
 */
export function useUserTokens(userId: string, languageCode: string, enabled = true) {
  return useQuery({
    queryKey: ['userTokens', userId, languageCode],
    queryFn: () => fetchUserTokens(userId, languageCode),
    enabled: enabled && !!userId && !!languageCode,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // Keep for 30 minutes
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // Persist to device storage
    meta: {
      persist: true,
    },
  });
}

/**
 * Hook to get vocabulary statistics with caching
 */
export function useVocabularyStats(userId: string, languageCode: string, enabled = true) {
  return useQuery({
    queryKey: ['vocabularyStats', userId, languageCode],
    queryFn: async () => {
      const { getVocabularyStats } = await import('@/utils/tokenTracking');
      return await getVocabularyStats(userId, languageCode);
    },
    enabled: enabled && !!userId && !!languageCode,
    staleTime: 2 * 60 * 1000, // 2 minutes - stats change when tokens are updated
    gcTime: 10 * 60 * 1000, // Keep for 10 minutes
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // Persist to device storage
    meta: {
      persist: true,
    },
  });
}

/**
 * Mutation for handling token clicks with optimistic updates
 */
export function useTokenClick() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ userId, languageCode, tokenText }: {
      userId: string;
      languageCode: string; 
      tokenText: string;
    }) => {
      const { handleTokenClick } = await import('@/utils/tokenTracking');
      return await handleTokenClick(userId, languageCode, tokenText);
    },
    onMutate: async ({ userId, languageCode, tokenText }) => {
      // Cancel any outgoing refetches for token data
      await queryClient.cancelQueries({ queryKey: ['userTokenDocument', userId, languageCode] });
      await queryClient.cancelQueries({ queryKey: ['userTokens', userId, languageCode] });
      
      // Snapshot the previous values for rollback
      const previousDocument = queryClient.getQueryData(['userTokenDocument', userId, languageCode]);
      const previousTokens = queryClient.getQueryData(['userTokens', userId, languageCode]);
      
      // Optimistically update the cache
      if (previousDocument) {
        queryClient.setQueryData(['userTokenDocument', userId, languageCode], (old: any) => {
          if (!old) return old;
          
          const tokens = old.tokens || [];
          const now = new Date().toISOString();
          
          // Find existing token or create new one
          const existingIndex = tokens.findIndex((tokenString: string) => 
            tokenString.startsWith(`${tokenText}:`)
          );
          
          if (existingIndex >= 0) {
            // Update existing token
            const [, dataJson] = tokens[existingIndex].split(':', 2);
            try {
              const existingData = JSON.parse(dataJson);
              const updatedTokenString = `${tokenText}:${JSON.stringify({
                ...existingData,
                last_clicked: now,
                click_count: existingData.click_count + 1
              })}`;
              const updatedTokens = [...tokens];
              updatedTokens[existingIndex] = updatedTokenString;
              return { ...old, tokens: updatedTokens };
            } catch (error) {
              console.error('Failed to parse existing token data for optimistic update:', error);
            }
          } else {
            // Add new token
            const newTokenString = `${tokenText}:${JSON.stringify({
              text: tokenText,
              first_encountered: now,
              last_clicked: now,
              click_count: 1
            })}`;
            return { ...old, tokens: [...tokens, newTokenString] };
          }
          
          return old;
        });
      }
      
      return { previousDocument, previousTokens };
    },
    onError: (err, variables, context) => {
      console.error('Token click failed, reverting optimistic update:', err);
      // Revert optimistic updates on error
      if (context?.previousDocument) {
        queryClient.setQueryData(['userTokenDocument', variables.userId, variables.languageCode], context.previousDocument);
      }
      if (context?.previousTokens) {
        queryClient.setQueryData(['userTokens', variables.userId, variables.languageCode], context.previousTokens);
      }
    },
    onSuccess: (updatedTokenData, variables) => {
      // Invalidate related queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['userTokens', variables.userId, variables.languageCode] });
      queryClient.invalidateQueries({ queryKey: ['vocabularyStats', variables.userId, variables.languageCode] });
      
      console.log(`✅ [CACHE] Token click processed: ${variables.tokenText}`);
    },
  });
}

/**
 * Mutation for deleting tokens with cache invalidation
 */
export function useDeleteToken() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ userId, languageCode, tokenText }: {
      userId: string;
      languageCode: string;
      tokenText: string;
    }) => {
      const { deleteTokenFromDatabase } = await import('@/utils/tokenTracking');
      return await deleteTokenFromDatabase(userId, languageCode, tokenText);
    },
    onSuccess: (_, variables) => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: ['userTokenDocument', variables.userId, variables.languageCode] });
      queryClient.invalidateQueries({ queryKey: ['userTokens', variables.userId, variables.languageCode] });
      queryClient.invalidateQueries({ queryKey: ['vocabularyStats', variables.userId, variables.languageCode] });
      
      console.log(`🗑️ [CACHE] Token deleted: ${variables.tokenText}`);
    },
    onError: (error) => {
      console.error('Failed to delete token:', error);
    },
  });
}

/**
 * Utility function to invalidate all token-related caches for a user
 */
export function useInvalidateTokenCaches() {
  const queryClient = useQueryClient();
  
  return (userId: string, languageCode?: string) => {
    if (languageCode) {
      // Invalidate specific language
      queryClient.invalidateQueries({ queryKey: ['userTokenDocument', userId, languageCode] });
      queryClient.invalidateQueries({ queryKey: ['userTokens', userId, languageCode] });
      queryClient.invalidateQueries({ queryKey: ['vocabularyStats', userId, languageCode] });
    } else {
      // Invalidate all languages for user
      queryClient.invalidateQueries({ queryKey: ['userTokenDocument', userId] });
      queryClient.invalidateQueries({ queryKey: ['userTokens', userId] });
      queryClient.invalidateQueries({ queryKey: ['vocabularyStats', userId] });
    }
    console.log(`🔄 [CACHE] Token caches invalidated for user: ${userId}`);
  };
}

/**
 * Hook to update course level with cache invalidation
 */
export function useUpdateCourseLevel() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ courseId, level, userId }: { 
      courseId: string; 
      level: number; 
      userId: string; 
    }) => {
      // Import dependencies here to avoid circular dependency
      const { databases, APPWRITE_USER_DATABASE_ID, APPWRITE_COURSE_COLLECTION_ID, APPWRITE_PROFILE_COLLECTION_ID } = await import('./appwrite');
      
      // Update the course document
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_COURSE_COLLECTION_ID,
        courseId,
        { level }
      );

      // Get the course to check if it's the current active course
      const course = await databases.getDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_COURSE_COLLECTION_ID,
        courseId
      );

      // Check if this is the current active course and update profile if needed
      const userProfile = await databases.getDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_PROFILE_COLLECTION_ID,
        userId
      );

      if (userProfile.current_learn === course.learn_lang) {
        // Update current_level in profile collection
        await databases.updateDocument(
          APPWRITE_USER_DATABASE_ID,
          APPWRITE_PROFILE_COLLECTION_ID,
          userId,
          { current_level: level }
        );
      }

      return { courseId, level, userId, isCurrentCourse: userProfile.current_learn === course.learn_lang };
    },
    onSuccess: (data) => {
      // Invalidate user courses cache
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.userCourses(data.userId) 
      });
      
      // If this was the current active course, invalidate course cache
      if (data.isCurrentCourse) {
        queryClient.invalidateQueries({ queryKey: queryKeys.course });
      }
      
      console.log(`Successfully updated course level: ${data.courseId}`);
    },
    onError: (error) => {
      console.error('Failed to update course level:', error);
    },
  });
} 

// Book Reading Query Functions with Multi-Layer Caching

/**
 * Fetch book data with Redis caching fallback
 * Flow: TanStack Query (device) -> Redis (cloud) -> Database
 */
export async function fetchBookData(bookId: string): Promise<any> {
  // Step 1: Check Redis cache
  const cachedBook = await bookCache.getBook(bookId);
  if (cachedBook) {
    return cachedBook;
  }
  
  // Step 2: Fetch from database and cache result
  const { databases } = await import('@/lib/appwrite');
  const APPWRITE_READ_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_READ_DATABASE_ID;
  const APPWRITE_BOOK_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_BOOK_COLLECTION_ID;
  
  if (!APPWRITE_READ_DATABASE_ID || !APPWRITE_BOOK_COLLECTION_ID) {
    throw new Error('Missing book database configuration');
  }
  
  const bookResponse = await databases.getDocument(
    APPWRITE_READ_DATABASE_ID,
    APPWRITE_BOOK_COLLECTION_ID,
    bookId
  );
  
  // Cache the result
  await bookCache.setBook(bookId, bookResponse);
  console.log('💾 [DB->REDIS] Book fetched from database and cached');
  
  return bookResponse;
}

/**
 * Fetch book chapters with Redis caching fallback
 * Flow: TanStack Query (device) -> Redis (cloud) -> Database
 */
export async function fetchBookChapters(bookId: string): Promise<any[]> {
  // Step 1: Check Redis cache
  const cachedChapters = await bookCache.getBookChapters(bookId);
  if (cachedChapters) {
    return cachedChapters;
  }
  
  // Step 2: Fetch from database and cache result
  const { databases, Query } = await import('@/lib/appwrite');
  const APPWRITE_READ_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_READ_DATABASE_ID;
  const APPWRITE_CHAPTER_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_CHAPTER_COLLECTION_ID;
  
  if (!APPWRITE_READ_DATABASE_ID || !APPWRITE_CHAPTER_COLLECTION_ID) {
    throw new Error('Missing chapter database configuration');
  }
  
  const chaptersResponse = await databases.listDocuments(
    APPWRITE_READ_DATABASE_ID,
    APPWRITE_CHAPTER_COLLECTION_ID,
    [
      Query.equal('bookID', bookId),
      Query.orderAsc('chapter_number')
    ]
  );
  
  const chapters = chaptersResponse.documents;
  
  // Cache the result
  await bookCache.setBookChapters(bookId, chapters);
  console.log(`💾 [DB->REDIS] Chapters fetched from database and cached (${chapters.length} chapters)`);
  
  return chapters;
}

/**
 * Fetch chapter paragraphs with Redis caching fallback
 * Flow: TanStack Query (device) -> Redis (cloud) -> Database
 */
export async function fetchChapterParagraphs(chapterId: string): Promise<any[]> {
  // Step 1: Check Redis cache
  const cachedParagraphs = await bookCache.getChapterParagraphs(chapterId);
  if (cachedParagraphs) {
    return cachedParagraphs;
  }
  
  // Step 2: Fetch from database and cache result
  const { databases, Query } = await import('@/lib/appwrite');
  const APPWRITE_READ_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_READ_DATABASE_ID;
  const APPWRITE_PARAGRAPH_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_PARAGRAPH_COLLECTION_ID;
  
  if (!APPWRITE_READ_DATABASE_ID || !APPWRITE_PARAGRAPH_COLLECTION_ID) {
    throw new Error('Missing paragraph database configuration');
  }
  
  const paragraphsResponse = await databases.listDocuments(
    APPWRITE_READ_DATABASE_ID,
    APPWRITE_PARAGRAPH_COLLECTION_ID,
    [
      Query.equal('chapterID', chapterId),
      Query.orderAsc('paragraph_number')
    ]
  );
  
  const paragraphs = paragraphsResponse.documents;
  
  // Cache the result
  await bookCache.setChapterParagraphs(chapterId, paragraphs);
  console.log(`💾 [DB->REDIS] Paragraphs fetched from database and cached (${paragraphs.length} paragraphs)`);
  
  return paragraphs;
}

/**
 * Extract and cache tokens from chapter content (paragraphs + chapter name)
 * This processes the token extraction and caches the result
 */
export async function fetchChapterTokens(chapterId: string, chapterData?: any, paragraphsData?: any[]): Promise<string[]> {
  // Step 1: Check Redis cache
  const cachedTokens = await bookCache.getChapterTokens(chapterId);
  if (cachedTokens) {
    return cachedTokens;
  }
  
  // Step 2: Extract tokens from chapter and paragraph data
  let chapter = chapterData;
  let paragraphs = paragraphsData;
  
  // Fetch data if not provided
  if (!chapter) {
    const { databases } = await import('@/lib/appwrite');
    const APPWRITE_READ_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_READ_DATABASE_ID;
    const APPWRITE_CHAPTER_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_CHAPTER_COLLECTION_ID;
    
    if (APPWRITE_READ_DATABASE_ID && APPWRITE_CHAPTER_COLLECTION_ID) {
      chapter = await databases.getDocument(
        APPWRITE_READ_DATABASE_ID,
        APPWRITE_CHAPTER_COLLECTION_ID,
        chapterId
      );
    }
  }
  
  if (!paragraphs) {
    paragraphs = await fetchChapterParagraphs(chapterId);
  }
  
  // Extract tokens
  const tokens: string[] = [];
  
  // Add chapter name tokens first
  if (chapter && chapter.name_tokens) {
    try {
      const chapterNameTokens = JSON.parse(chapter.name_tokens || '[]');
      if (Array.isArray(chapterNameTokens)) {
        chapterNameTokens.forEach(token => {
          if (typeof token === 'string' && token.trim() && !/^[.!?,:;]$/.test(token)) {
            tokens.push(token);
          }
        });
      }
    } catch (error) {
      console.error('Error parsing chapter name tokens:', error);
    }
  }
  
  // Add paragraph tokens
  paragraphs.forEach(paragraph => {
    try {
      const paragraphTokens = JSON.parse(paragraph.paragraph_tokens || '[]');
      if (Array.isArray(paragraphTokens)) {
        paragraphTokens.forEach(token => {
          if (typeof token === 'string' && token.trim() && !/^[.!?,:;]$/.test(token)) {
            tokens.push(token);
          }
        });
      }
    } catch (error) {
      console.error('Error parsing paragraph tokens:', error);
    }
  });
  
  // Remove duplicates
  const uniqueTokens = [...new Set(tokens)];
  
  // Cache the result
  await bookCache.setChapterTokens(chapterId, uniqueTokens);
  console.log(`💾 [EXTRACT->REDIS] Chapter tokens extracted and cached (${uniqueTokens.length} unique tokens)`);
  
  return uniqueTokens;
}

// React Query Hooks for Book Reading

/**
 * Hook to fetch book data with multi-layer caching
 * Flow: TanStack Query (device) -> Redis (cloud) -> Database
 */
export function useBookData(bookId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.book(bookId),
    queryFn: () => fetchBookData(bookId),
    enabled: enabled && !!bookId,
    staleTime: 60 * 60 * 1000, // 1 hour - books are very static
    gcTime: 24 * 60 * 60 * 1000, // Keep in cache for 24 hours
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // Persist to device storage
    meta: {
      persist: true,
    },
  });
}

/**
 * Hook to fetch book chapters with multi-layer caching
 * Flow: TanStack Query (device) -> Redis (cloud) -> Database
 */
export function useBookChapters(bookId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.bookChapters(bookId),
    queryFn: () => fetchBookChapters(bookId),
    enabled: enabled && !!bookId,
    staleTime: 60 * 60 * 1000, // 1 hour - chapters are very static
    gcTime: 24 * 60 * 60 * 1000, // Keep in cache for 24 hours
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // Persist to device storage
    meta: {
      persist: true,
    },
  });
}

/**
 * Hook to fetch chapter paragraphs with multi-layer caching
 * Flow: TanStack Query (device) -> Redis (cloud) -> Database
 */
export function useChapterParagraphs(chapterId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.chapterParagraphs(chapterId),
    queryFn: () => fetchChapterParagraphs(chapterId),
    enabled: enabled && !!chapterId,
    staleTime: 30 * 60 * 1000, // 30 minutes - paragraphs can be updated occasionally
    gcTime: 2 * 60 * 60 * 1000, // Keep in cache for 2 hours
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // Persist to device storage
    meta: {
      persist: true,
    },
  });
}

/**
 * Hook to get extracted chapter tokens with caching
 * This extracts all tokens from chapter name + paragraphs and caches the result
 */
export function useChapterTokens(chapterId: string, chapterData?: any, paragraphsData?: any[], enabled = true) {
  return useQuery({
    queryKey: queryKeys.chapterTokens(chapterId),
    queryFn: () => fetchChapterTokens(chapterId, chapterData, paragraphsData),
    enabled: enabled && !!chapterId,
    staleTime: 60 * 60 * 1000, // 1 hour - extracted tokens are very stable
    gcTime: 24 * 60 * 60 * 1000, // Keep in cache for 24 hours
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // Persist to device storage
    meta: {
      persist: true,
    },
  });
}

/**
 * Hook to prefetch book data (useful for preloading)
 */
export function usePrefetchBookData() {
  const queryClient = useQueryClient();
  
  return (bookId: string) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.book(bookId),
      queryFn: () => fetchBookData(bookId),
      staleTime: 60 * 60 * 1000,
    });
  };
}

/**
 * Hook to prefetch chapter content (useful for preloading next/previous chapters)
 */
export function usePrefetchChapterData() {
  const queryClient = useQueryClient();
  
  return (chapterId: string) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.chapterParagraphs(chapterId),
      queryFn: () => fetchChapterParagraphs(chapterId),
      staleTime: 30 * 60 * 1000,
    });
    
    queryClient.prefetchQuery({
      queryKey: queryKeys.chapterTokens(chapterId),
      queryFn: () => fetchChapterTokens(chapterId),
      staleTime: 60 * 60 * 1000,
    });
  };
}

/**
 * Utility function to invalidate book-related caches
 */
export function useInvalidateBookCaches() {
  const queryClient = useQueryClient();
  
  return (bookId?: string, chapterId?: string) => {
    if (bookId) {
      // Invalidate book and chapters
      queryClient.invalidateQueries({ queryKey: queryKeys.book(bookId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.bookChapters(bookId) });
    }
    
    if (chapterId) {
      // Invalidate chapter content
      queryClient.invalidateQueries({ queryKey: queryKeys.chapterParagraphs(chapterId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.chapterTokens(chapterId) });
    }
    
    if (!bookId && !chapterId) {
      // Clear all book caches
      queryClient.invalidateQueries({ queryKey: ['book'] });
      queryClient.invalidateQueries({ queryKey: ['bookChapters'] });
      queryClient.invalidateQueries({ queryKey: ['chapterParagraphs'] });
      queryClient.invalidateQueries({ queryKey: ['chapterTokens'] });
    }
    
    console.log(`🔄 [CACHE] Book caches invalidated`);
  };
} 