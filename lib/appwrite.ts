import * as Linking from 'expo-linking';
import { openAuthSessionAsync } from 'expo-web-browser';
import { Account, Client, Databases, ID, OAuthProvider, Query, Storage } from 'react-native-appwrite';

export const config = {
  platform: 'com.readily.learn-readily',
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
  projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID,
};

export const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID!;
export const APPWRITE_COURSE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_COURSE_C0LLECTION_ID!;
export const APPWRITE_VOCAB_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_VOCAB_AUDIO_BUCKET_ID!;
export const APPWRITE_SENTENCE_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_SENTENCE_AUDIO_BUCKET_ID!;
export const APPWRITE_DICTIONARY_C0LLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_DICTIONARY_C0LLECTION_ID!;
export const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID!;
export const APPWRITE_SENTENCE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_SENTENCE_C0LLECTION_ID!;
export const APPWRITE_PROFILE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_PROFILE_C0LLECTION_ID!;

const client = new Client();
client
  .setEndpoint(config.endpoint!)
  .setProject(config.projectId!)
  .setPlatform(config.platform!);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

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

// --- Auth functions as before ---

export async function loginWithGoogle() {
  try {
    const redirectUri = Linking.createURL('/');
    const response = await account.createOAuth2Token(
      OAuthProvider.Google,
      redirectUri
    );
    if (!response) throw new Error('Create OAuth2 token failed');

    const browserResult = await openAuthSessionAsync(
      response.toString(),
      redirectUri
    );
    if (browserResult.type !== 'success')
      throw new Error('Create OAuth2 token failed');

    const url = new URL(browserResult.url);
    const secret = url.searchParams.get('secret')?.toString();
    const userId = url.searchParams.get('userId')?.toString();
    if (!secret || !userId) throw new Error('Create OAuth2 token failed');

    const session = await account.createSession(userId, secret);
    if (!session) throw new Error('Failed to create session');

    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

export async function loginWithFacebook() {
  try {
    const redirectUri = Linking.createURL('/');
    const response = await account.createOAuth2Token(
      OAuthProvider.Facebook,
      redirectUri
    );
    if (!response) throw new Error('Create OAuth2 token failed');

    const browserResult = await openAuthSessionAsync(
      response.toString(),
      redirectUri
    );
    if (browserResult.type !== 'success')
      throw new Error('Create OAuth2 token failed');

    const url = new URL(browserResult.url);
    const secret = url.searchParams.get('secret')?.toString();
    const userId = url.searchParams.get('userId')?.toString();
    if (!secret || !userId) throw new Error('Create OAuth2 token failed');

    const session = await account.createSession(userId, secret);
    if (!session) throw new Error('Failed to create session');

    return true;
  } catch (error) {
    console.error(error);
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
    return await account.updateName(name);
  } catch (error) {
    throw error;
  }
}

export async function logout() {
  try {
    await account.deleteSession('current');
    return true;
  } catch (error) {
    console.error(error);
    return false;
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
  learnLang,
  level
}: {
  uid: string,
  learnLang: string,
  level: number
}) {
  return await databases.createDocument(
    APPWRITE_USER_DATABASE_ID,
    APPWRITE_COURSE_COLLECTION_ID,
    ID.unique(),
    { uid, learnLang, level }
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

export async function saveTermToAppwrite({
  audioID,
  language,
  term,
  partOfSpeech,
  usage,
  definitionAttr, // e.g. "vi"
  definitionValue, // e.g. "chạy"
  source, // e.g. "en"
  pronunciation // e.g. "chạy" (IPA, Pinyin, etc.)
}: {
  audioID: string;
  language: string;
  term: string;
  partOfSpeech: string;
  usage: string;
  definitionAttr: string;
  definitionValue: string;
  source: string;
  pronunciation: string;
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
      pronunciation, // <-- added here
      [definitionAttr]: definitionValue,
      source,
    }
  );
}


export async function updateTermDefinition({
  docId,
  definitionAttr,
  definitionValue
}: {
  docId: string;
  definitionAttr: string;
  definitionValue: string;
}) {
  return await databases.updateDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_DICTIONARY_C0LLECTION_ID,
    docId,
    {
      [definitionAttr]: definitionValue
    }
  );
}

// Query ALL dictionary entries for a term/language (multiple meanings)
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
    return result.documents; // May be []
  } catch (error) {
    console.error('Failed to fetch dictionary entries:', error);
    return [];
  }
}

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

export async function saveSentenceToAppwrite({
  sentence,
  language,
  tokens,
  male1,
  male2,
  female1,
  female2,
  translationAttr, // e.g., "en"
  translationValue // e.g., "Hello!"
}: {
  sentence: string;
  language: string;
  tokens: string[];
  male1: string;
  male2: string;
  female1: string;
  female2: string;
  translationAttr: string; // e.g. "vi"
  translationValue: string;
}) {
  return await databases.createDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_SENTENCE_COLLECTION_ID,
    ID.unique(),
    {
      sentence,
      language,
      tokens,
      male1,
      male2,
      female1,
      female2,
      [translationAttr]: translationValue, // dynamically set only the requested translation
    }
  );
}

export async function updateSentenceTranslation({
  docId,
  translationAttr,
  translationValue
}: {
  docId: string;
  translationAttr: string;
  translationValue: string;
}) {
  return await databases.updateDocument(
    APPWRITE_RESOURCE_DATABASE_ID,
    APPWRITE_SENTENCE_COLLECTION_ID,
    docId,
    {
      [translationAttr]: translationValue
    }
  );
}

export async function getSentenceEntries({ language, sentence }: { language: string; sentence: string }) {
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
    const doc = result.documents[0];
    return doc;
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

export async function updateUserProfile(id: string, updates: Partial<{ username: string, avatar: string, current_instruct: string, current_learn: string, current_level: number }>) {
  return await databases.updateDocument(
    APPWRITE_USER_DATABASE_ID,
    APPWRITE_PROFILE_COLLECTION_ID,
    id,
    updates
  );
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
