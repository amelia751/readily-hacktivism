import * as Linking from 'expo-linking';
import { openAuthSessionAsync } from 'expo-web-browser';
import { Account, Client, Databases, ID, OAuthProvider, Query, Storage } from 'react-native-appwrite';

export const config = {
  platform: 'com.learnreadily.readily',
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
  projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID,
};

export const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID!;
export const APPWRITE_COURSE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_COURSE_C0LLECTION_ID!;
export const APPWRITE_VOCAB_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_VOCAB_AUDIO_BUCKET_ID!;
export const APPWRITE_SENTENCE_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_SENTENCE_AUDIO_BUCKET_ID!;
export const APPWRITE_SENTENCE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_SENTENCE_C0LLECTION_ID!;
export const APPWRITE_DICTIONARY_C0LLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_DICTIONARY_C0LLECTION_ID!;
export const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID!;
export const APPWRITE_STORY_SENTENCE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_SENTENCE_C0LLECTION_ID!;
export const APPWRITE_STORY_SENTENCE_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_SENTENCE_AUDIO_BUCKET_ID!;
export const APPWRITE_PROFILE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_PROFILE_C0LLECTION_ID!;
export const APPWRITE_USAGE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_USAGE_C0LLECTION_ID!;
export const APPWRITE_USAGE_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_USAGE_AUDIO_BUCKET_ID!;

const client = new Client();
client
  .setEndpoint(config.endpoint!)
  .setProject(config.projectId!)
  .setPlatform(config.platform!);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export { Query };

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
    APPWRITE_DICTIONARY_C0LLECTION_ID,
    ID.unique(),
    {
      audioID,
      language,
      term,
      partOfSpeech,
      usage,
      pronunciation,
      translations: [JSON.stringify(translations)],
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
    APPWRITE_DICTIONARY_C0LLECTION_ID,
    docId,
    {
      translations: [JSON.stringify(translations)],
    }
  );
}

// Fetch all dictionary entries for a given language/term
export async function getDictionaryEntries({ language, term }: { language: string; term: string }) {
  try {
    const result = await databases.listDocuments(
      APPWRITE_RESOURCE_DATABASE_ID,
      APPWRITE_DICTIONARY_C0LLECTION_ID,
      [
        Query.equal('language', language),
        Query.equal('term', term),
      ]
    );
    return result.documents || [];
  } catch (error) {
    console.error('Failed to fetch dictionary entries:', error);
    return [];
  }
}


// export async function saveTermToAppwrite({
//   audioID,
//   language,
//   term,
//   partOfSpeech,
//   usage,
//   definitionAttr, // e.g. "vi"
//   definitionValue, // e.g. "chạy"
//   source, // e.g. "en"
//   pronunciation // e.g. "chạy" (IPA, Pinyin, etc.)
// }: {
//   audioID: string;
//   language: string;
//   term: string;
//   partOfSpeech: string;
//   usage: string;
//   definitionAttr: string;
//   definitionValue: string;
//   source: string;
//   pronunciation: string;
// }) {
//   return await databases.createDocument(
//     APPWRITE_RESOURCE_DATABASE_ID,
//     APPWRITE_DICTIONARY_C0LLECTION_ID,
//     ID.unique(),
//     {
//       audioID,
//       language,
//       term,
//       partOfSpeech,
//       usage,
//       pronunciation, // <-- added here
//       [definitionAttr]: definitionValue,
//       source,
//     }
//   );
// }


// export async function updateTermDefinition({
//   docId,
//   definitionAttr,
//   definitionValue
// }: {
//   docId: string;
//   definitionAttr: string;
//   definitionValue: string;
// }) {
//   return await databases.updateDocument(
//     APPWRITE_RESOURCE_DATABASE_ID,
//     APPWRITE_DICTIONARY_C0LLECTION_ID,
//     docId,
//     {
//       [definitionAttr]: definitionValue
//     }
//   );
// }

// // Query ALL dictionary entries for a term/language (multiple meanings)
// export async function getDictionaryEntries({ language, term }: { language: string; term: string }) {
//   try {
//     const result = await databases.listDocuments(
//       APPWRITE_RESOURCE_DATABASE_ID,
//       APPWRITE_DICTIONARY_C0LLECTION_ID,
//       [
//         Query.equal('language', language),
//         Query.equal('term', term),
//       ]
//     );
//     return result.documents; // May be []
//   } catch (error) {
//     console.error('Failed to fetch dictionary entries:', error);
//     return [];
//   }
// }

// export async function saveSentenceToAppwrite({
//   sentence,
//   language,
//   tokens,
//   translations,
//   audioID, // <- Optional!
// }: {
//   sentence: string;
//   language: string;
//   tokens: string[];
//   translations: Record<string, string>;
//   audioID?: string; // <- Optional!
// }) {
//   return await databases.createDocument(
//     APPWRITE_RESOURCE_DATABASE_ID,
//     APPWRITE_SENTENCE_COLLECTION_ID,
//     ID.unique(),
//     {
//       sentence,
//       language,
//       tokens,
//       translations: JSON.stringify(translations),
//       ...(audioID ? { audioID } : {}), // Only include if exists
//     }
//   );
// }

// export async function getSentenceEntries({ language, sentence }: { language: string; sentence: string }) {
//   try {
//     const result = await databases.listDocuments(
//       APPWRITE_RESOURCE_DATABASE_ID,
//       APPWRITE_SENTENCE_COLLECTION_ID,
//       [
//         Query.equal('language', language),
//         Query.equal('sentence', sentence),
//       ]
//     );
//     if (!result.documents.length) return null;
//     const doc = result.documents[0];
//     return {
//       ...doc,
//       translations: JSON.parse(doc.translations),
//     };
//   } catch (error) {
//     console.error('Failed to fetch sentence entry:', error);
//     return null;
//   }
// }

// export async function saveSentenceToAppwrite({
//   sentence,
//   language,
//   tokens,
//   translations,
//   male1,
//   male2,
//   female1,
//   female2,
// }: {
//   sentence: string;
//   language: string;
//   tokens: string[];
//   translations: Record<string, string>;
//   male1?: string;
//   male2?: string;
//   female1?: string;
//   female2?: string;
// }) {
//   return await databases.createDocument(
//     APPWRITE_RESOURCE_DATABASE_ID,
//     APPWRITE_SENTENCE_COLLECTION_ID,
//     ID.unique(),
//     {
//       sentence,
//       language,
//       tokens,
//       translations: JSON.stringify(translations),
//       ...(male1 ? { male1 } : {}),
//       ...(male2 ? { male2 } : {}),
//       ...(female1 ? { female1 } : {}),
//       ...(female2 ? { female2 } : {}),
//     }
//   );
// }

// export async function getSentenceEntries({ language, sentence }: { language: string; sentence: string }) {
//   try {
//     const result = await databases.listDocuments(
//       APPWRITE_RESOURCE_DATABASE_ID,
//       APPWRITE_SENTENCE_COLLECTION_ID,
//       [
//         Query.equal('language', language),
//         Query.equal('sentence', sentence),
//       ]
//     );
//     if (!result.documents.length) return null;
//     const doc = result.documents[0];
//     return {
//       ...doc,
//       translations: JSON.parse(doc.translations),
//       // Expose the TTS UUIDs if available
//       male1: doc.male1,
//       male2: doc.male2,
//       female1: doc.female1,
//       female2: doc.female2,
//     };
//   } catch (error) {
//     console.error('Failed to fetch sentence entry:', error);
//     return null;
//   }
// }

// export async function saveSentenceToAppwrite({
//   sentence,
//   language,
//   tokens,
//   male1,
//   male2,
//   female1,
//   female2,
//   translationAttr, // e.g., "en"
//   translationValue // e.g., "Hello!"
// }: {
//   sentence: string;
//   language: string;
//   tokens: string[];
//   male1: string;
//   male2: string;
//   female1: string;
//   female2: string;
//   translationAttr: string; // e.g. "vi"
//   translationValue: string;
// }) {
//   return await databases.createDocument(
//     APPWRITE_RESOURCE_DATABASE_ID,
//     APPWRITE_SENTENCE_COLLECTION_ID,
//     ID.unique(),
//     {
//       sentence,
//       language,
//       tokens,
//       male1,
//       male2,
//       female1,
//       female2,
//       [translationAttr]: translationValue, // dynamically set only the requested translation
//     }
//   );
// }

// export async function updateSentenceTranslation({
//   docId,
//   translationAttr,
//   translationValue
// }: {
//   docId: string;
//   translationAttr: string;
//   translationValue: string;
// }) {
//   return await databases.updateDocument(
//     APPWRITE_RESOURCE_DATABASE_ID,
//     APPWRITE_SENTENCE_COLLECTION_ID,
//     docId,
//     {
//       [translationAttr]: translationValue
//     }
//   );
// }

// export async function getSentenceEntries({ language, sentence }: { language: string; sentence: string }) {
//   try {
//     const result = await databases.listDocuments(
//       APPWRITE_RESOURCE_DATABASE_ID,
//       APPWRITE_SENTENCE_COLLECTION_ID,
//       [
//         Query.equal('language', language),
//         Query.equal('sentence', sentence),
//       ]
//     );
//     if (!result.documents.length) return null;
//     const doc = result.documents[0];
//     return doc;
//   } catch (error) {
//     console.error('Failed to fetch sentence entry:', error);
//     return null;
//   }
// }

// Save new sentence with all translations at once
// export async function saveSentenceToAppwrite({
//   sentence,
//   language,
//   tokens,
//   male1,
//   male2,
//   female1,
//   female2,
//   translations, // object: { en: "...", zh-CN: "...", ... }
// }: {
//   sentence: string;
//   language: string;
//   tokens: string[];
//   male1: string;
//   male2: string;
//   female1: string;
//   female2: string;
//   translations: Record<string, string>;
// }) {
//   return await databases.createDocument(
//     APPWRITE_RESOURCE_DATABASE_ID,
//     APPWRITE_SENTENCE_COLLECTION_ID,
//     ID.unique(),
//     {
//       sentence,
//       language,
//       tokens: JSON.stringify(tokens),
//       translations: [JSON.stringify(translations)],
//       male1,
//       male2,
//       female1,
//       female2,
//     }
//   );
// }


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

// Fetch the sentence entry by language and sentence string
// export async function getSentenceEntry({ language, sentence }: { language: string; sentence: string }) {
//   try {
//     const result = await databases.listDocuments(
//       APPWRITE_RESOURCE_DATABASE_ID,
//       APPWRITE_SENTENCE_COLLECTION_ID,
//       [
//         Query.equal('language', language),
//         Query.equal('sentence', sentence),
//       ]
//     );
//     if (!result.documents.length) return null;
//     return result.documents[0];
//   } catch (error) {
//     console.error('Failed to fetch sentence entry:', error);
//     return null;
//   }
// }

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
    const friendCollectionId = process.env.EXPO_PUBLIC_APPWRITE_FRIEND_C0LLECTION_ID;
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
        const friendCollectionId = process.env.EXPO_PUBLIC_APPWRITE_FRIEND_C0LLECTION_ID;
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
  return await databases.createDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_USAGE_COLLECTION_ID,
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

// ===============================
// STORY SENTENCE FUNCTIONS
// ===============================

export async function saveStorySentenceToAppwrite({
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
  return await databases.createDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_STORY_SENTENCE_COLLECTION_ID,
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

export async function updateStorySentenceTranslations({
  docId,
  translations
}: {
  docId: string;
  translations: Record<string, string>;
}) {
  return await databases.updateDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_STORY_SENTENCE_COLLECTION_ID,
    docId,
    {
      translations: [JSON.stringify(translations)],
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
