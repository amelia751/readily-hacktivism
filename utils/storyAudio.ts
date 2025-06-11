// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import * as FileSystem from 'expo-file-system';
// const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
// const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
// const GOOGLE_TTS_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/googleTTS`;

// export async function generateStoryAudio(story: string, language: string): Promise<{ audioUri: string, voiceLabel: string, voiceName: string }> {
//   if (!SUPABASE_ANON_KEY || !SUPABASE_URL) {
//     throw new Error('Missing Supabase environment variables.');
//   }
//   const langInfo = GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES];
//   if (!langInfo || !langInfo.voices || langInfo.voices.length < 4) {
//     throw new Error('No TTS voice info for this language');
//   }
//   // Pick a random voice
//   const idx = Math.floor(Math.random() * 4);
//   const { label: voiceLabel, voice: voiceName } = langInfo.voices[idx];
//   const languageCode = langInfo.languageCode;
//   // Call /googleTTS
//   const resp = await fetch(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//     },
//     body: JSON.stringify({ text: story, langCode: languageCode, voiceName }),
//   });
//   const data = await resp.json();
//   if (!data.audioContent) throw new Error('TTS audioContent missing');
//   if (!FileSystem.cacheDirectory) throw new Error('No cache directory available');
//   const fileName = `story-audio-${language}-${voiceLabel}-${Date.now()}.mp3`;
//   const localAudioFile = FileSystem.cacheDirectory + fileName;
//   await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
//   return { audioUri: localAudioFile, voiceLabel, voiceName };
// } 


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import { storage } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
// const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
// const GOOGLE_TTS_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/googleTTS`;
// const STORY_AUDIO_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/storyAudio`;
// const APPWRITE_STORY_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_AUDIO_BUCKET_ID;

// export async function generateStoryAudio(
//   story: string,
//   language: string,
//   userId: string
// ): Promise<{ audioUri: string, voiceLabel: string, voiceName: string, audioID: string, fileUrl: string }> {
//   if (!SUPABASE_ANON_KEY || !SUPABASE_URL || !APPWRITE_STORY_AUDIO_BUCKET_ID) {
//     throw new Error('Missing Supabase or Appwrite environment variables.');
//   }
//   const langInfo = GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES];
//   if (!langInfo || !langInfo.voices || langInfo.voices.length < 4) {
//     throw new Error('No TTS voice info for this language');
//   }
//   // Pick a random voice
//   const idx = Math.floor(Math.random() * 4);
//   const { label: voiceLabel, voice: voiceName } = langInfo.voices[idx];
//   const languageCode = langInfo.languageCode;
//   let lastErr = null;
//   for (let attempt = 1; attempt <= 3; attempt++) {
//     try {
//       // Try /googleTTS first
//       let data;
//       try {
//         const resp = await fetch(GOOGLE_TTS_FUNCTION_URL, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//           },
//           body: JSON.stringify({
//             text: story,
//             langCode: languageCode,
//             voiceName,
//             userId,
//           }),
//         });
//         data = await resp.json();
//         if (!data.audioContent) throw new Error('TTS audioContent missing');
//       } catch (err) {
//         // Fallback to /storyAudio
//         const resp2 = await fetch(STORY_AUDIO_FUNCTION_URL, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//           },
//           body: JSON.stringify({
//             text: story,
//             langCode: languageCode,
//             voiceName,
//             userId,
//           }),
//         });
//         data = await resp2.json();
//         if (!data.audioContent) throw new Error('TTS audioContent missing (storyAudio fallback)');
//       }
//       if (!FileSystem.cacheDirectory) throw new Error('No cache directory available');
//       const audioID = uuid.v4() as string;
//       const fileName = `${audioID}.mp3`;
//       const localAudioFile = FileSystem.cacheDirectory + fileName;
//       await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
//       const info = await FileSystem.getInfoAsync(localAudioFile, { size: true });
//       const fileSize = (info && 'size' in info && typeof info.size === 'number') ? info.size : 0;
//       // Upload to Appwrite bucket (retry up to 3 times)
//       let uploadErr = null;
//       for (let uploadAttempt = 1; uploadAttempt <= 3; uploadAttempt++) {
//         try {
//           const file = await storage.createFile(
//             APPWRITE_STORY_AUDIO_BUCKET_ID,
//             audioID,
//             {
//               uri: localAudioFile,
//               name: fileName,
//               type: 'audio/mpeg',
//               size: fileSize,
//             }
//           );
//           // Construct file URL (Appwrite preview endpoint)
//           const fileUrl = `${SUPABASE_URL}/storage/buckets/${APPWRITE_STORY_AUDIO_BUCKET_ID}/files/${audioID}/view?project=${process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID}`;
//           return { audioUri: localAudioFile, voiceLabel, voiceName, audioID, fileUrl };
//         } catch (err) {
//           uploadErr = err;
//         }
//       }
//       throw uploadErr;
//     } catch (err) {
//       lastErr = err;
//     }
//   }
//   throw lastErr || new Error('Failed to generate and upload story audio after 3 attempts.');
// }


import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import { storage } from '@/lib/appwrite';
import * as FileSystem from 'expo-file-system';
import uuid from 'react-native-uuid';

const APPWRITE_STORY_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_AUDIO_BUCKET_ID;
const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

export async function generateStoryAudio(
  story: string,
  language: string
): Promise<{ audioUri: string, voiceLabel: string, voiceName: string, audioID: string, fileUrl: string }> {
  if (!APPWRITE_STORY_AUDIO_BUCKET_ID) {
    throw new Error('Missing Appwrite environment variables.');
  }
  const langInfo = GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES];
  if (!langInfo || !langInfo.voices || langInfo.voices.length < 4) {
    throw new Error('No TTS voice info for this language');
  }
  // Pick a random voice
  const idx = Math.floor(Math.random() * 4);
  const { label: voiceLabel, voice: voiceName } = langInfo.voices[idx];
  const languageCode = langInfo.languageCode;
  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      // Only call GOOGLE_TTS_FUNCTION_URL, do not send userId
      const resp = await fetch(GOOGLE_TTS_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: story,
          langCode: languageCode,
          voiceName,
        }),
      });
      const data = await resp.json();
      if (!data.audioContent) throw new Error('TTS audioContent missing');
      if (!FileSystem.cacheDirectory) throw new Error('No cache directory available');
      const audioID = uuid.v4() as string;
      const fileName = `${audioID}.mp3`;
      const localAudioFile = FileSystem.cacheDirectory + fileName;
      await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
      const info = await FileSystem.getInfoAsync(localAudioFile, { size: true });
      const fileSize = (info && 'size' in info && typeof info.size === 'number') ? info.size : 0;
      // Upload to Appwrite bucket (retry up to 3 times)
      let uploadErr = null;
      for (let uploadAttempt = 1; uploadAttempt <= 3; uploadAttempt++) {
        try {
          await storage.createFile(
            APPWRITE_STORY_AUDIO_BUCKET_ID,
            audioID,
            {
              uri: localAudioFile,
              name: fileName,
              type: 'audio/mpeg',
              size: fileSize,
            }
          );
          // Construct file URL (Appwrite preview endpoint)
          const fileUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/buckets/${APPWRITE_STORY_AUDIO_BUCKET_ID}/files/${audioID}/view?project=${process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID}`;
          return { audioUri: localAudioFile, voiceLabel, voiceName, audioID, fileUrl };
        } catch (err) {
          uploadErr = err;
        }
      }
      throw uploadErr;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Failed to generate and upload story audio after 3 attempts.');
}
