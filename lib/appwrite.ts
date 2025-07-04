import * as Linking from 'expo-linking';
import { openAuthSessionAsync } from 'expo-web-browser';
import { Account, Client, Databases, ID, OAuthProvider, Query, RealtimeResponseEvent, Storage } from 'react-native-appwrite';
import uuid from 'react-native-uuid';

export const config = {
  platform: 'com.learnreadily.readily',
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
  projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID,
};

export const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID!;
export const APPWRITE_COURSE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_COURSE_COLLECTION_ID!;
export const APPWRITE_TOKEN_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_TOKEN_COLLECTION_ID!;
export const APPWRITE_VOCAB_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_VOCAB_AUDIO_BUCKET_ID!;
export const APPWRITE_SENTENCE_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_SENTENCE_AUDIO_BUCKET_ID!;
export const APPWRITE_SENTENCE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_SENTENCE_COLLECTION_ID!;
export const APPWRITE_DICTIONARY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_DICTIONARY_COLLECTION_ID!;
export const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID!;
export const APPWRITE_STORY_SENTENCE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_SENTENCE_COLLECTION_ID!;
export const APPWRITE_STORY_SENTENCE_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_SENTENCE_AUDIO_BUCKET_ID!;
export const APPWRITE_PROFILE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_PROFILE_COLLECTION_ID!;
export const APPWRITE_USAGE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_USAGE_COLLECTION_ID!;
export const APPWRITE_USAGE_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_USAGE_AUDIO_BUCKET_ID!;
export const APPWRITE_TRANSLATE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_TRANSLATE_COLLECTION_ID!;
export const APPWRITE_TRANSLATE_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_TRANSLATE_AUDIO_BUCKET_ID!;

const client = new Client();
client
  .setEndpoint(config.endpoint!)
  .setProject(config.projectId!)
  .setPlatform(config.platform!);

// Global error suppression for Appwrite realtime
let originalConsoleError: typeof console.error;
let originalConsoleWarn: typeof console.warn;
let suppressionActive = false;

export function suppressAppwriteErrors() {
  if (suppressionActive) return;
  
  suppressionActive = true;
  originalConsoleError = console.error;
  originalConsoleWarn = console.warn;
  
  console.error = (...args: any[]) => {
    const message = args.join(' ');
    // Only suppress very specific Appwrite realtime error messages
    if (message.includes('Realtime got disconnected. Reconnect will be attempted') || 
        message.includes('Stream end encountered') ||
        (message.includes('WebSocket') && message.includes('realtime')) ||
        message.includes('realtime subscription error')) {
      // Silently ignore these specific messages
      return;
    }
    // All other errors still get logged normally
    originalConsoleError(...args);
  };
  
  console.warn = (...args: any[]) => {
    const message = args.join(' ');
    // Only suppress very specific Appwrite realtime warning messages
    if (message.includes('Realtime connection warning') || 
        (message.includes('WebSocket') && message.includes('realtime'))) {
      return;
    }
    // All other warnings still get logged normally
    originalConsoleWarn(...args);
  };
}

export function restoreConsoleLogging() {
  if (!suppressionActive) return;
  
  suppressionActive = false;
  if (originalConsoleError) console.error = originalConsoleError;
  if (originalConsoleWarn) console.warn = originalConsoleWarn;
}

// Alternative: Scoped error suppression for specific operations
export function withSuppressedErrors<T>(operation: () => T): T {
  suppressAppwriteErrors();
  try {
    return operation();
  } finally {
    restoreConsoleLogging();
  }
}

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export { Query, RealtimeResponseEvent };

// Export the client for real-time subscriptions
    export { client };

export async function testAppwriteCourseCollection() {
  try {
    const result = await databases.listDocuments(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_COURSE_COLLECTION_ID,
      []
    );
    console.log('Appwrite collection connected! Documents:', result.documents);
    return true;
  } catch (error) {
    if (error instanceof Error) {
      console.error('Appwrite connection error:', error.message);
    } else {
      console.error('Appwrite connection error:', error);
    }
    return false;
  }
}

// --- Auth function for Expo Go---

// export async function loginWithGoogle() {
//   try {
//     const redirectUri = Linking.createURL('/');
//     const response = await account.createOAuth2Token(
//       OAuthProvider.Google,
//       redirectUri
//     );
//     if (!response) throw new Error('Create OAuth2 token failed');

//     const browserResult = await openAuthSessionAsync(
//       response.toString(),
//       redirectUri
//     );
//     if (browserResult.type !== 'success')
//       throw new Error('Create OAuth2 token failed');

//     const url = new URL(browserResult.url);
//     const secret = url.searchParams.get('secret')?.toString();
//     const userId = url.searchParams.get('userId')?.toString();
//     if (!secret || !userId) throw new Error('Create OAuth2 token failed');

//     const session = await account.createSession(userId, secret);
//     if (!session) throw new Error('Failed to create session');

//     return true;
//   } catch (error) {
//     console.error(error);
//     return false;
//   }
// }

// export async function loginWithFacebook() {
//   try {
//     const redirectUri = Linking.createURL('/');
//     const response = await account.createOAuth2Token(
//       OAuthProvider.Facebook,
//       redirectUri
//     );
//     if (!response) throw new Error('Create OAuth2 token failed');

//     const browserResult = await openAuthSessionAsync(
//       response.toString(),
//       redirectUri
//     );
//     if (browserResult.type !== 'success')
//       throw new Error('Create OAuth2 token failed');

//     const url = new URL(browserResult.url);
//     const secret = url.searchParams.get('secret')?.toString();
//     const userId = url.searchParams.get('userId')?.toString();
//     if (!secret || !userId) throw new Error('Create OAuth2 token failed');

//     const session = await account.createSession(userId, secret);
//     if (!session) throw new Error('Failed to create session');

//     return true;
//   } catch (error) {
//     console.error(error);
//     return false;
//   }
// }

export async function loginWithGoogle() {
  try {
    // Step 1: Build the redirect URI with a guaranteed hostname
    let redirectUri = new URL(Linking.createURL('/', { isTripleSlashed: false }));
    if (!redirectUri.hostname) {
      redirectUri.hostname = 'localhost';
    }
    // Debug output for redirectUri
    console.log("DEBUG: redirectUri:", redirectUri.toString());

    // Step 2: Start OAuth2 flow
    const response = await account.createOAuth2Token(
      OAuthProvider.Google,
      redirectUri.toString()
    );
    console.log("DEBUG: OAuth2Token response:", response);

    if (!response) throw new Error("Create OAuth2 token failed");

    // Step 3: Open auth session
    const browserResult = await openAuthSessionAsync(
      response.href ? response.href.toString() : response.toString(),
      redirectUri.toString()
    );
    console.log("DEBUG: browserResult:", browserResult);

    if (browserResult.type !== "success")
      throw new Error("OAuth2 token flow was cancelled or failed");

    // Step 4: Extract credentials from redirect
    const url = new URL(browserResult.url);
    const secret = url.searchParams.get('secret');
    const userId = url.searchParams.get('userId');
    console.log("DEBUG: secret:", secret, "userId:", userId);

    if (!secret || !userId) throw new Error("Missing secret/userId in redirect");

    // Step 5: Create Appwrite session
    const session = await account.createSession(userId, secret);
    console.log("DEBUG: Appwrite session created:", session);

    // Step 6: Optional - fetch user
    const user = await account.get();
    console.log("DEBUG: Authenticated user:", user);

    return user; // or true if you want just a flag
  } catch (error) {
    console.error("OAuth login failed:", error);
    return false;
  }
}

export async function loginWithFacebook() {
  try {
    // Step 1: Build the redirect URI with a guaranteed hostname
    let redirectUri = new URL(Linking.createURL('/', { isTripleSlashed: false }));
    if (!redirectUri.hostname) {
      redirectUri.hostname = 'localhost';
    }
    console.log("DEBUG: Facebook redirectUri:", redirectUri.toString());

    // Step 2: Start OAuth2 flow
    const response = await account.createOAuth2Token(
      OAuthProvider.Facebook,
      redirectUri.toString()
    );
    console.log("DEBUG: Facebook OAuth2Token response:", response);

    if (!response) throw new Error("Create OAuth2 token failed");

    // Step 3: Open auth session
    const browserResult = await openAuthSessionAsync(
      response.href ? response.href.toString() : response.toString(),
      redirectUri.toString()
    );
    console.log("DEBUG: Facebook browserResult:", browserResult);

    if (browserResult.type !== "success")
      throw new Error("OAuth2 token flow was cancelled or failed");

    // Step 4: Extract credentials from redirect
    const url = new URL(browserResult.url);
    const secret = url.searchParams.get('secret');
    const userId = url.searchParams.get('userId');
    console.log("DEBUG: Facebook secret:", secret, "userId:", userId);

    if (!secret || !userId) throw new Error("Missing secret/userId in redirect");

    // Step 5: Create Appwrite session
    const session = await account.createSession(userId, secret);
    console.log("DEBUG: Facebook Appwrite session created:", session);

    // Step 6: Optional - fetch user
    const user = await account.get();
    console.log("DEBUG: Facebook Authenticated user:", user);

    return user; // or true if you just want a flag
  } catch (error) {
    console.error("Facebook OAuth login failed:", error);
    return false;
  }
}
// --- Misc account helpers as before ---

export async function startEmailOtp(email: string) {
  try {
    const result = await account.createEmailToken(ID.unique(), email);
    return result;
  } catch (error) {
    throw error;
  }
}

export async function verifyEmailOtp(userId: string, secret: string) {
  try {
    const session = await account.createSession(userId, secret);
    return session;
  } catch (error) {
    throw error;
  }
}

export async function updateUserName(name: string) {
  try {
    const nameUpdate = await account.updateName(name);
    
    // Also update the name in friends collection
    try {
      const user = await getCurrentUser();
      if (user) {
        const userProfile = await getUserProfile(user.$id);
        if (userProfile) {
          // Use createUserFriendDocument which handles create-or-update automatically
          await createUserFriendDocument(
            user.$id,
            userProfile.username || '',
            name,
            userProfile.avatar || ''
          );
          console.log('Successfully updated friends collection with new display name');
        }
      }
    } catch (error) {
      console.error('Failed to update friends collection after name update:', error);
    }
    
    return nameUpdate;
  } catch (error) {
    throw error;
  }
}

export async function getCurrentUser() {
  try {
    return await account.get();
  } catch (error) {
    return null;
  }
} 

export async function saveUserCourseData({
  uid,
  learn_lang,
  level
}: {
  uid: string,
  learn_lang: string,
  level: number
}) {
  return await databases.createDocument(
    APPWRITE_USER_DATABASE_ID,
    APPWRITE_COURSE_COLLECTION_ID,
    ID.unique(),
    { uid, learn_lang, level }
  );
}

export async function getUserCourses(uid: string) {
  try {
    const result = await databases.listDocuments(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_COURSE_COLLECTION_ID,
      [
        Query.equal('uid', uid)
      ]
    );
    return result.documents;
  } catch (error) {
    console.error('Failed to fetch user courses:', error);
    return [];
  }
} 

// Helper function to convert translations object to array format
export function translationsToArray(translations: Record<string, { definition: string }>): string[] {
  return Object.entries(translations).map(([lang, obj]) => `${lang}:${obj.definition}`);
}

// Helper function to convert array format back to translations object
export function arrayToTranslations(translationsArray: string[]): Record<string, { definition: string }> {
  const result: Record<string, { definition: string }> = {};
  for (const item of translationsArray) {
    const colonIndex = item.indexOf(':');
    if (colonIndex > 0) {
      const lang = item.substring(0, colonIndex);
      const definition = item.substring(colonIndex + 1);
      result[lang] = { definition };
    }
  }
  return result;
}

// Helper function to get translation for a specific language from array format
export function getTranslationFromArray(translationsArray: string[], language: string): string | null {
  const item = translationsArray.find(item => item.startsWith(`${language}:`));
  return item ? item.substring(language.length + 1) : null;
}

// Save a new dictionary entry with all translations at once
export async function saveTermToAppwrite({
  audioID,
  language,
  term,
  partOfSpeech,
  usage,
  pronunciation,
  translations, // object
}: {
  audioID: string;
  language: string;
  term: string;
  partOfSpeech: string;
  usage: string;
  pronunciation: string;
  translations: Record<string, { definition: string }>;
}) {
  return await databases.createDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_DICTIONARY_COLLECTION_ID,
    ID.unique(),
    {
      audioID,
      language,
      term,
      partOfSpeech,
      usage,
      pronunciation,
      translations: translationsToArray(translations),
    }
  );
}

// Update translations for an existing entry
export async function updateTermTranslations({
  docId,
  translations
}: {
  docId: string;
  translations: Record<string, { definition: string }>;
}) {
  return await databases.updateDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_DICTIONARY_COLLECTION_ID,
    docId,
    {
      translations: translationsToArray(translations),
    }
  );
}

// Fetch all dictionary entries for a given language/term
export async function getDictionaryEntries({ language, term }: { language: string; term: string }) {
  try {
    // Validate inputs to prevent Appwrite query errors
    if (!language || !term || term.trim() === '') {
      console.warn('getDictionaryEntries: Invalid language or term provided', { language, term });
      return [];
    }

    const result = await databases.listDocuments(
      APPWRITE_RESOURCE_DATABASE_ID,
      APPWRITE_DICTIONARY_COLLECTION_ID,
      [
        Query.equal('language', language),
        Query.equal('term', term.trim()),
      ]
    );
    return result.documents || [];
  } catch (error) {
    console.error('Failed to fetch dictionary entries:', error);
    return [];
  }
}

// Save new sentence with one voice/audio per doc
export async function saveSentenceToAppwrite({
  sentence,
  language,
  tokens,
  translations, // object: { en: "...", zh-CN: "...", ... }
  voice,        // e.g. "th-TH-Chirp3-HD-Zephyr"
  audio,        // audioID string
}: {
  sentence: string;
  language: string;
  tokens: string[];
  translations: Record<string, string>;
  voice: string;
  audio: string;
}) {
  return await databases.createDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_SENTENCE_COLLECTION_ID,
    ID.unique(),
    {
      sentence,
      language,
      tokens: JSON.stringify(tokens),
      translations: [JSON.stringify(translations)],
      voice,
      audio,
    }
  );
}

// Update ALL translations at once (optional, rarely needed)
export async function updateSentenceTranslations({
  docId,
  translations
}: {
  docId: string;
  translations: Record<string, string>;
}) {
  return await databases.updateDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_SENTENCE_COLLECTION_ID,
    docId,
    {
      translations: [JSON.stringify(translations)],
    }
  );
}

// Fetch the sentence entry by language and sentence string
export async function getSentenceEntry({ language, sentence }: { language: string; sentence: string }) {
  try {
    const result = await databases.listDocuments(
      APPWRITE_RESOURCE_DATABASE_ID,
      APPWRITE_SENTENCE_COLLECTION_ID,
      [
        Query.equal('language', language),
        Query.equal('sentence', sentence),
      ]
    );
    if (!result.documents.length) return null;
    return result.documents[0];
  } catch (error) {
    console.error('Failed to fetch sentence entry:', error);
    return null;
  }
}

export async function getUserProfile(userId: string) {
  const result = await databases.listDocuments(
    APPWRITE_USER_DATABASE_ID,
    APPWRITE_PROFILE_COLLECTION_ID,
    [Query.equal('id', userId)]
  );
  return result.documents[0] || null;
}

export async function createUserProfile({ id, username = '', avatar = '', current_instruct = '', current_learn = '', current_level = 0 }: { id: string, username?: string, avatar?: string, current_instruct?: string, current_learn?: string, current_level?: number }) {
  return await databases.createDocument(
    APPWRITE_USER_DATABASE_ID,
    APPWRITE_PROFILE_COLLECTION_ID,
    id,
    { id, username, avatar, current_instruct, current_learn, current_level }
  );
}

export async function createUserFriendDocument(userId: string, username: string, name: string, avatar: string) {
  try {
    const friendCollectionId = process.env.EXPO_PUBLIC_APPWRITE_FRIEND_COLLECTION_ID;
    if (friendCollectionId) {
      try {
        // First try to get existing document
        const existingDoc = await databases.getDocument(
          APPWRITE_USER_DATABASE_ID,
          friendCollectionId,
          userId
        );
        
        // If document exists, update it instead
        console.log('Friend document already exists, updating instead...');
        return await databases.updateDocument(
          APPWRITE_USER_DATABASE_ID,
          friendCollectionId,
          userId,
          {
            username: username,
            name: name,
            avatar: avatar,
            // Preserve existing arrays
            friends: existingDoc.friends || [],
            pending: existingDoc.pending || [],
            request: existingDoc.request || []
          }
        );
      } catch (getError: any) {
        if (getError.code === 404) {
          // Document doesn't exist, create it
          console.log('Creating new friend document...');
          return await databases.createDocument(
            APPWRITE_USER_DATABASE_ID,
            friendCollectionId,
            userId,
            {
              id: userId,
              username: username,
              name: name,
              avatar: avatar,
              friends: [],
              pending: [],
              request: []
            }
          );
        } else {
          throw getError;
        }
      }
    }
  } catch (error) {
    console.error('Failed to create/update friend document:', error);
    throw error;
  }
}

export async function updateUserProfile(id: string, updates: Partial<{ username: string, avatar: string, current_instruct: string, current_learn: string, current_level: number }>) {
  try {
    // Debug: Check current user session
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      throw new Error('No user session found');
    }
    
    if (currentUser.$id !== id) {
      throw new Error(`User ID mismatch: session ${currentUser.$id} vs requested ${id}`);
    }
    
    console.log('Updating user profile for:', currentUser.$id, 'with updates:', updates);
    
    // Update the profile collection
    const profileUpdate = await databases.updateDocument(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_PROFILE_COLLECTION_ID,
      id,
      updates
    );

    // If username or avatar was updated, also update the friends collection
    if (updates.username !== undefined || updates.avatar !== undefined) {
      try {
        const friendCollectionId = process.env.EXPO_PUBLIC_APPWRITE_FRIEND_COLLECTION_ID;
        if (friendCollectionId) {
          // Prepare updates for friends collection (only username and avatar)
          const friendUpdates: any = {};
          if (updates.username !== undefined) friendUpdates.username = updates.username;
          if (updates.avatar !== undefined) friendUpdates.avatar = updates.avatar;

          try {
            // Try to update existing document
            await databases.updateDocument(
              APPWRITE_USER_DATABASE_ID,
              friendCollectionId,
              id,
              friendUpdates
            );
            console.log('Successfully updated friends collection with new profile data');
          } catch (updateError: any) {
            if (updateError.code === 404) {
              // Document doesn't exist, create it with profile data
              console.log('Friend document not found, creating new one...');
              const userProfile = await getUserProfile(id);
              await createUserFriendDocument(
                id,
                updates.username || userProfile?.username || '',
                userProfile?.name || '',
                updates.avatar || userProfile?.avatar || ''
              );
              console.log('Successfully created friends collection document');
            } else {
              // Log other errors but don't fail the entire operation
              console.error('Failed to update friends collection:', updateError);
            }
          }
        }
      } catch (error) {
        // Log error but don't fail the entire operation
        console.error('Failed to update/create friends collection:', error);
      }
    }

    return profileUpdate;
  } catch (error) {
    console.error('updateUserProfile failed:', error);
    console.error('Error details:', {
      id,
      updates,
      error: error instanceof Error ? error.message : error
    });
    throw error;
  }
}

export async function ensureUserProfile(userId: string) {
  const existing = await getUserProfile(userId);
  if (!existing) {
    await createUserProfile({ id: userId });
    return 'new';
  }
  return 'existing';
}

export { ID };

let jwtToken: string | null = null;
let jwtExpiry: number | null = null;

/** Get a new JWT from Appwrite, cache and return it */
export async function refreshJwt() {
  const { jwt } = await account.createJWT();
  jwtToken = jwt;
  jwtExpiry = Date.now() + 55 * 60 * 1000; // 55 minutes from now
  return jwtToken;
}

/** Use cached JWT if fresh, else refresh. Optionally force refresh. */
export async function getValidJwt(forceRefresh = false) {
  if (
    forceRefresh ||
    !jwtToken ||
    !jwtExpiry ||
    Date.now() > jwtExpiry - 60000
  ) {
    return await refreshJwt();
  }
  return jwtToken;
}

export async function fetchWithJwt(url: string, options: any = {}) {
  let token = await getValidJwt();
  options.headers = { ...(options.headers || {}), Authorization: `Bearer ${token}` };
  let resp = await fetch(url, options);
  if (resp.status === 401) {
    // Token expired? Force refresh once
    token = await getValidJwt(true);
    options.headers.Authorization = `Bearer ${token}`;
    resp = await fetch(url, options);
  }
  return resp;
}

export async function saveUsageToAppwrite({
  sentence,
  language,
  tokens,
  translations,
  voice,
  audio,
}: {
  sentence: string;
  language: string;
  tokens: string[];
  translations: Record<string, string>;
  voice: string;
  audio: string;
}) {
  // Convert translations object to array format
  const translationArray: string[] = [];
  for (const [languageCode, translation] of Object.entries(translations)) {
    if (translation && typeof translation === 'string') {
      translationArray.push(`${languageCode}:${translation}`);
    }
  }

  return await databases.createDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_USAGE_COLLECTION_ID,
    ID.unique(),
    {
      sentence,
      language,
      tokens: JSON.stringify(tokens),
      translations: translationArray,
      voice,
      audio,
    }
  );
}

export async function getUsageEntry({ language, sentence }: { language: string; sentence: string }) {
  try {
    const result = await databases.listDocuments(
      APPWRITE_RESOURCE_DATABASE_ID,
      APPWRITE_USAGE_COLLECTION_ID,
      [
        Query.equal('language', language),
        Query.equal('sentence', sentence),
      ]
    );
    if (!result.documents.length) return null;
    return result.documents[0];
  } catch (error) {
    console.error('Failed to fetch usage entry:', error);
    return null;
  }
}

export async function updateUsageTranslations({
  docId,
  translations
}: {
  docId: string;
  translations: Record<string, string>;
}) {
  // Convert translations object to array format
  const translationArray: string[] = [];
  for (const [languageCode, translation] of Object.entries(translations)) {
    if (translation && typeof translation === 'string') {
      translationArray.push(`${languageCode}:${translation}`);
    }
  }

  return await databases.updateDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_USAGE_COLLECTION_ID,
    docId,
    {
      translations: translationArray,
    }
  );
}

// ===============================
// STORY SENTENCE FUNCTIONS
// ===============================

export async function saveStorySentenceToAppwrite({
  sentence,
  language,
  tokens,
  translations,
}: {
  sentence: string;
  language: string;
  tokens: string[];
  translations: Record<string, string>;
}) {
  // Convert translations object to array format
  const translationArray: string[] = [];
  for (const [languageCode, translation] of Object.entries(translations)) {
    if (translation && typeof translation === 'string') {
      translationArray.push(`${languageCode}:${translation}`);
    }
  }

  return await databases.createDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_STORY_SENTENCE_COLLECTION_ID,
    ID.unique(),
    {
      sentence,
      language,
      tokens: JSON.stringify(tokens),
      translations: translationArray,
    }
  );
}

export async function updateStorySentenceTranslations({
  docId,
  translations
}: {
  docId: string;
  translations: Record<string, string>;
}) {
  // Convert translations object to array format
  const translationArray: string[] = [];
  for (const [languageCode, translation] of Object.entries(translations)) {
    if (translation && typeof translation === 'string') {
      translationArray.push(`${languageCode}:${translation}`);
    }
  }

  return await databases.updateDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_STORY_SENTENCE_COLLECTION_ID,
    docId,
    {
      translations: translationArray,
    }
  );
}

export async function getStorySentenceEntry({ language, sentence }: { language: string; sentence: string }) {
  try {
    const result = await databases.listDocuments(
      APPWRITE_RESOURCE_DATABASE_ID,
      APPWRITE_STORY_SENTENCE_COLLECTION_ID,
      [
        Query.equal('language', language),
        Query.equal('sentence', sentence),
      ]
    );
    if (!result.documents.length) return null;
    return result.documents[0];
  } catch (error) {
    console.error('Failed to fetch story sentence entry:', error);
    return null;
  }
}

export async function refreshUserSession() {
  try {
    // Get current session and refresh it
    const currentUser = await account.get();
    console.log('Current user session is valid:', currentUser.$id);
    return currentUser;
  } catch (error) {
    console.error('Session refresh failed:', error);
    throw new Error('User session is invalid. Please log in again.');
  }
}

// ===============================
// TRANSLATE FUNCTIONS
// ===============================

export async function saveTranslateToAppwrite({
  originalMessage,
  translateMessage,
  creator,
  voice,
  audioID,
  allTokens,
  clickableTokens,
  staticTokens,
  targetLanguage,
  saved = false
}: {
  originalMessage: string;
  translateMessage: string[];
  creator: string;
  voice: string;
  audioID: string;
  allTokens: string[];
  clickableTokens: string[];
  staticTokens: string[];
  targetLanguage: string;
  saved?: boolean;
}) {
  // Format tokens as arrays with language code prefixes (same as roleplay/chat)
  const allTokensArray = [`${targetLanguage}:${JSON.stringify(allTokens)}`];
  const clickableTokensArray = [`${targetLanguage}:${JSON.stringify(clickableTokens)}`];
  const staticTokensArray = [`${targetLanguage}:${JSON.stringify(staticTokens)}`];
  
  // Format audioID as array with language code prefix (same as roleplay/chat)
  const audioIDArray = audioID ? [`${targetLanguage}:${audioID}`] : [];

  return await databases.createDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_TRANSLATE_COLLECTION_ID,
    ID.unique(),
    {
      original_message: originalMessage,
      translate_message: translateMessage,
      creator,
      voice,
      audioID: audioIDArray,
      all_tokens: allTokensArray,
      clickable_tokens: clickableTokensArray,
      static_tokens: staticTokensArray,
      saved
    }
  );
}

// Helper function to find tokens by language code (same as roleplay/chat)
function findByLanguage(array: string[], language: string): string {
  if (!array || !Array.isArray(array)) return '';
  const item = array.find(t => t.startsWith(`${language}:`));
  return item ? item.substring(language.length + 1) : '';
}

export async function getTranslateEntries({ 
  creator, 
  limit = 10 
}: { 
  creator: string; 
  limit?: number; 
}) {
  const docs = await databases.listDocuments(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_TRANSLATE_COLLECTION_ID,
    [
      Query.equal('creator', creator),
      Query.orderDesc('$createdAt'),
      Query.limit(limit)
    ]
  );
  return docs.documents;
}

export async function updateTranslateSaved({
  docId,
  saved
}: {
  docId: string;
  saved: boolean;
}) {
  return await databases.updateDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_TRANSLATE_COLLECTION_ID,
    docId,
    {
      saved
    }
  );
}

// Helper function to generate TTS audio for translations
export async function generateTranslateTTSAudio(
  text: string,
  language: string,
  voiceLabel: string // Now accepts just the label like "Charon"
): Promise<string> {
  const audioID = uuid.v4() as string;
  
  try {
    const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";
    const { GOOGLE_TTS_CHIRP_CODES } = require('@/constants/googleTTSChirpCodes');
    const FileSystem = require('expo-file-system');
    
    const langConfig = GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES];
    if (!langConfig) {
      throw new Error(`No language config found for: ${language}`);
    }

    // Find voice by label name (like "Charon") and get the full voice name
    const voice = langConfig.voices.find((v: any) => v.name === voiceLabel);
    if (!voice) {
      throw new Error(`No voice found for label: ${voiceLabel}`);
    }

    const response = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        langCode: langConfig.languageCode,
        voiceName: voice.voice // Use the full voice name like "es-ES-Chirp3-HD-Charon"
      })
    });

    const data = await response.json();
    if (!data.audioContent) {
      throw new Error('No audio content received from TTS API');
    }

    // Save audio to local cache first
    if (!FileSystem.cacheDirectory) {
      throw new Error('No cache directory available');
    }

    const localAudioFile = FileSystem.cacheDirectory + `${audioID}.mp3`;
    await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { 
      encoding: FileSystem.EncodingType.Base64 
    });

    // Get file info for upload
    const fileInfo = await FileSystem.getInfoAsync(localAudioFile, { size: true });
    if (!fileInfo.exists) {
      throw new Error('Local audio file does not exist after writing');
    }

    // Upload to Appwrite storage
    await storage.createFile(
      APPWRITE_TRANSLATE_AUDIO_BUCKET_ID,
      audioID,
      {
        name: `${audioID}.mp3`,
        type: 'audio/mpeg',
        size: fileInfo.size || 0,
        uri: localAudioFile,
      } as any
    );

    console.log('Audio uploaded successfully to bucket:', APPWRITE_TRANSLATE_AUDIO_BUCKET_ID);
    return audioID;
  } catch (error) {
    console.error('Failed to generate TTS audio:', error);
    throw error;
  }
}

export async function updateTranslateWithNewLanguage({
  docId,
  translateMessage,
  allTokens,
  clickableTokens,
  staticTokens,
  targetLanguage,
  voice,
  audioID
}: {
  docId: string;
  translateMessage: string[];
  allTokens: string[];
  clickableTokens: string[];
  staticTokens: string[];
  targetLanguage: string;
  voice: string;
  audioID: string;
}) {
  // Get the current document
  const doc = await databases.getDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_TRANSLATE_COLLECTION_ID,
    docId
  );

  // Update arrays with new language data
  const existingTranslateMessage = doc.translate_message || [];
  const existingAllTokens = doc.all_tokens || [];
  const existingClickableTokens = doc.clickable_tokens || [];
  const existingStaticTokens = doc.static_tokens || [];
  const existingAudioIDs = doc.audioID || [];

  const updatedTranslateMessage = [...existingTranslateMessage, `${targetLanguage}:${translateMessage[0].split(':')[1]}`];
  const updatedAllTokens = [...existingAllTokens, `${targetLanguage}:${JSON.stringify(allTokens)}`];
  const updatedClickableTokens = [...existingClickableTokens, `${targetLanguage}:${JSON.stringify(clickableTokens)}`];
  const updatedStaticTokens = [...existingStaticTokens, `${targetLanguage}:${JSON.stringify(staticTokens)}`];
  const updatedAudioIDs = audioID ? [...existingAudioIDs, `${targetLanguage}:${audioID}`] : existingAudioIDs;

  return await databases.updateDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_TRANSLATE_COLLECTION_ID,
    docId,
    {
      translate_message: updatedTranslateMessage,
      all_tokens: updatedAllTokens,
      clickable_tokens: updatedClickableTokens,
      static_tokens: updatedStaticTokens,
      voice,
      audioID: updatedAudioIDs
    }
  );
}
