// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import { storage } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const APPWRITE_STORY_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_AUDIO_BUCKET_ID;
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// export async function generateStoryAudio(
//   story: string,
//   language: string
// ): Promise<{ audioUri: string, voiceLabel: string, voiceName: string, audioID: string, fileUrl: string }> {
//   if (!APPWRITE_STORY_AUDIO_BUCKET_ID) {
//     throw new Error('Missing Appwrite environment variables.');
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
//       // Only call GOOGLE_TTS_FUNCTION_URL, do not send userId
//       const resp = await fetch(GOOGLE_TTS_FUNCTION_URL, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           text: story,
//           langCode: languageCode,
//           voiceName,
//         }),
//       });
//       const data = await resp.json();
//       if (!data.audioContent) throw new Error('TTS audioContent missing');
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
//           await storage.createFile(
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
//           const fileUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/buckets/${APPWRITE_STORY_AUDIO_BUCKET_ID}/files/${audioID}/view?project=${process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID}`;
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


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import { getValidJwt, storage } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const APPWRITE_STORY_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_AUDIO_BUCKET_ID;
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// export async function generateStoryAudio(
//   story: string,
//   language: string
// ): Promise<{ audioUri: string, voiceLabel: string, voiceName: string, audioID: string, fileUrl: string }> {
//   if (!APPWRITE_STORY_AUDIO_BUCKET_ID) {
//     throw new Error('Missing Appwrite environment variables.');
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
//       // ---- Get valid JWT and send it in Authorization ----
//       const jwt = await getValidJwt();

//       const resp = await fetch(GOOGLE_TTS_FUNCTION_URL, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${jwt}`,
//         },
//         body: JSON.stringify({
//           text: story,
//           langCode: languageCode,
//           voiceName,
//         }),
//       });
//       const data = await resp.json();
//       if (!data.audioContent) throw new Error('TTS audioContent missing');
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
//           await storage.createFile(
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
//           const fileUrl = `${process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_STORY_AUDIO_BUCKET_ID}/files/${audioID}/view?project=${process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID}`;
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



// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import { fetchWithJwt, storage } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const APPWRITE_STORY_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_AUDIO_BUCKET_ID;
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// export async function generateStoryAudio(
//   story: string,
//   language: string
// ): Promise<{ audioUri: string, voiceLabel: string, voiceName: string, audioID: string, fileUrl: string }> {
//   if (!APPWRITE_STORY_AUDIO_BUCKET_ID) {
//     throw new Error('Missing Appwrite environment variables.');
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
//       // --- Use fetchWithJwt for TTS call ---
//       const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           text: story,
//           langCode: languageCode,
//           voiceName,
//         }),
//       });
//       const data = await resp.json();
//       if (!data.audioContent) throw new Error('TTS audioContent missing');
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
//           await storage.createFile(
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
//           const fileUrl = `${process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_STORY_AUDIO_BUCKET_ID}/files/${audioID}/view?project=${process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID}`;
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
import { fetchWithJwt, storage } from '@/lib/appwrite';
import * as FileSystem from 'expo-file-system';
import uuid from 'react-native-uuid';

const APPWRITE_STORY_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_AUDIO_BUCKET_ID;
const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

export async function generateStoryAudio(
  story: string,
  language: string
): Promise<{ audioUri: string, voiceLabel: string, voiceName: string, audioID: string, fileUrl: string, voiceGender: string }> {
  if (!APPWRITE_STORY_AUDIO_BUCKET_ID) {
    throw new Error('Missing Appwrite environment variables.');
  }
  const langInfo = GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES];
  if (!langInfo || !langInfo.voices || langInfo.voices.length === 0) {
    throw new Error('No TTS voice info for this language');
  }
  // Pick a random voice from all available
  const idx = Math.floor(Math.random() * langInfo.voices.length);
  const { name: voiceLabel, gender: voiceGender, voice: voiceName } = langInfo.voices[idx];
  const languageCode = langInfo.languageCode;

  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      // --- Use fetchWithJwt for TTS call ---
      const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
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
          const fileUrl = `${process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_STORY_AUDIO_BUCKET_ID}/files/${audioID}/view?project=${process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID}`;
          return { audioUri: localAudioFile, voiceLabel, voiceName, audioID, fileUrl, voiceGender };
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
