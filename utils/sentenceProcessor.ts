// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   getSentenceEntries,
//   saveSentenceToAppwrite,
//   storage,
//   updateSentenceTranslation
// } from '@/lib/appwrite';

// const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
// const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
// const GEMINI_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/sentenceProcessor`;
// const GOOGLE_TTS_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/googleTTS`;

// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// // Only accept valid language codes you support
// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// function isValidSentenceJson(json: any) {
//   return (
//     typeof json === 'object' &&
//     typeof json.sentence === 'string' &&
//     typeof json.language === 'string' &&
//     Array.isArray(json.tokens) &&
//     typeof json.translation === 'string'
//   );
// }

// async function generateAndUploadSentenceAudio(sentence: string, language: string, voiceName: string) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetch(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//     },
//     body: JSON.stringify({ text: sentence, langCode: langInfo.languageCode, voiceName: langInfo.voice }),
//   });
//   const data = await resp.json();
//   if (!data.audioContent) throw new Error('TTS audioContent missing');
//   if (!FileSystem.cacheDirectory) throw new Error('No cache directory available');
//   const localAudioFile = FileSystem.cacheDirectory + audioID + '.mp3';
//   await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
//   const info = await FileSystem.getInfoAsync(localAudioFile, { size: true });
//   const fileSize = (info && 'size' in info && typeof info.size === 'number') ? info.size : 0;
//   await storage.createFile(
//     APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//     audioID,
//     {
//       uri: localAudioFile,
//       name: audioID + '.mp3',
//       type: 'audio/mpeg',
//       size: fileSize,
//     }
//   );
//   return audioID;
// }

// // Main function to process (or extend) a sentence entry
// export async function processSentence({
//   sentence,
//   language,
//   current_instruct,
//   userId,
// }: {
//   sentence: string;
//   language: string;
//   current_instruct: string;
//   userId: string;
// }) {
//   if (!SUPPORTED_TRANSLATION_ATTRS.includes(current_instruct)) {
//     throw new Error('Unsupported instruct language');
//   }

//   const existing = await getSentenceEntries({ language, sentence });

//   // If not found, create new document with tokens, 4 voices, and only the needed translation
//   if (!existing) {
//     // Prompt for tokens + ONLY needed translation
//     const prompt = `
// You are a multilingual language teacher.

// Given the sentence "${sentence}" in "${language}", do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), as an array of strings.
// 2. Translate the sentence into "${current_instruct}" only, as natural as possible.

// Return ONLY the following JSON object (fill in the values):

// {
//   "sentence": "original sentence here",
//   "language": "language code here",
//   "tokens": ["array", "of", "tokens"],
//   "translation": "the translated sentence in ${current_instruct}"
// }
// `;

//     let parsed: any = null, tries = 0, lastErr = '';
//     while (tries < 3) {
//       tries += 1;
//       let output = '';
//       try {
//         const response = await fetch(GEMINI_FUNCTION_URL, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//           },
//           body: JSON.stringify({ prompt, userId }),
//         });
//         const data = await response.json();
//         output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//         output = stripCodeFences(output);
//         parsed = JSON.parse(output);
//         if (isValidSentenceJson(parsed)) break;
//       } catch (err: any) {
//         lastErr = String(err);
//       }
//     }
//     if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//     // Generate 4 voices
//     const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//     const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//     if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//     const [male1, male2, female1, female2] = await Promise.all([
//       generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//       generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//       generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//       generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//     ]);

//     // Save in Appwrite (only this translation, others null)
//     await saveSentenceToAppwrite({
//       sentence,
//       language,
//       tokens: parsed.tokens,
//       male1, male2, female1, female2,
//       translationAttr: current_instruct,
//       translationValue: parsed.translation
//     });

//     // Return the full doc in expected format
//     return {
//       sentence,
//       language,
//       tokens: parsed.tokens,
//       male1, male2, female1, female2,
//       [current_instruct]: parsed.translation,
//     };
//   }

//   // Found! If translation missing, update it, else return.
//   if (!existing[current_instruct]) {
//     // Only prompt Gemini for missing translation (don't redo tokens/voices)
//     const prompt = `
// You are a multilingual language teacher.
// Given the sentence "${sentence}" in "${language}", translate it as naturally as possible into "${current_instruct}". Return ONLY a string (the translation), no JSON, no formatting.
//     `.trim();

//     let translation = '', tries = 0, lastErr = '';
//     while (tries < 3) {
//       tries += 1;
//       try {
//         const response = await fetch(GEMINI_FUNCTION_URL, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//           },
//           body: JSON.stringify({ prompt, userId }),
//         });
//         const data = await response.json();
//         translation = (data.reply || data.answer || '').trim();
//         if (translation && translation.length > 0 && translation.length < 500) break;
//       } catch (err: any) {
//         lastErr = String(err);
//       }
//     }
//     if (!translation) throw new Error('Gemini failed to generate translation: ' + lastErr);

//     // Update in Appwrite
//     await updateSentenceTranslation({
//       docId: existing.$id,
//       translationAttr: current_instruct,
//       translationValue: translation
//     });

//     // Return updated doc
//     return {
//       ...existing,
//       [current_instruct]: translation
//     };
//   }

//   // All good, return as-is
//   return existing;
// }


import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import {
  APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
  getSentenceEntries,
  saveSentenceToAppwrite,
  storage,
  updateSentenceTranslation
} from '@/lib/appwrite';

const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const GEMINI_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/sentenceProcessor`;
const GOOGLE_TTS_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/googleTTS`;

import * as FileSystem from 'expo-file-system';
import uuid from 'react-native-uuid';

// Only accept valid language codes you support
const SUPPORTED_TRANSLATION_ATTRS = [
  "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
  "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
];

function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
}

function isValidSentenceJson(json: any) {
  return (
    typeof json === 'object' &&
    typeof json.sentence === 'string' &&
    typeof json.language === 'string' &&
    Array.isArray(json.tokens) &&
    typeof json.translation === 'string'
  );
}

async function generateAndUploadSentenceAudio(
  sentence: string,
  language: string,
  voiceName: string,
  userId: string // <--- ADD userId
) {
  const audioID = uuid.v4() as string;
  const langInfo = {
    languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
    voice: voiceName,
  };
  const resp = await fetch(GOOGLE_TTS_FUNCTION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({
      text: sentence,
      langCode: langInfo.languageCode,
      voiceName: langInfo.voice,
      userId, // <--- Pass userId here
    }),
  });
  const data = await resp.json();
  if (!data.audioContent) throw new Error('TTS audioContent missing');
  if (!FileSystem.cacheDirectory) throw new Error('No cache directory available');
  const localAudioFile = FileSystem.cacheDirectory + audioID + '.mp3';
  await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
  const info = await FileSystem.getInfoAsync(localAudioFile, { size: true });
  const fileSize = (info && 'size' in info && typeof info.size === 'number') ? info.size : 0;
  await storage.createFile(
    APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
    audioID,
    {
      uri: localAudioFile,
      name: audioID + '.mp3',
      type: 'audio/mpeg',
      size: fileSize,
    }
  );
  return audioID;
}

// Main function to process (or extend) a sentence entry
export async function processSentence({
  sentence,
  language,
  current_instruct,
  userId,
}: {
  sentence: string;
  language: string;
  current_instruct: string;
  userId: string;
}) {
  if (!SUPPORTED_TRANSLATION_ATTRS.includes(current_instruct)) {
    throw new Error('Unsupported instruct language');
  }

  const existing = await getSentenceEntries({ language, sentence });

  // If not found, create new document with tokens, 4 voices, and only the needed translation
  if (!existing) {
    // Prompt for tokens + ONLY needed translation
    const prompt = `
You are a multilingual language teacher.

Given the sentence "${sentence}" in "${language}", do the following:
1. Tokenize the sentence into the most natural language units (tokens), as an array of strings.
2. Translate the sentence into "${current_instruct}" only, as natural as possible.

Return ONLY the following JSON object (fill in the values):

{
  "sentence": "original sentence here",
  "language": "language code here",
  "tokens": ["array", "of", "tokens"],
  "translation": "the translated sentence in ${current_instruct}"
}
`;

    let parsed: any = null, tries = 0, lastErr = '';
    while (tries < 3) {
      tries += 1;
      let output = '';
      try {
        const response = await fetch(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ prompt, userId }),
        });
        const data = await response.json();
        output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
        output = stripCodeFences(output);
        parsed = JSON.parse(output);
        if (isValidSentenceJson(parsed)) break;
      } catch (err: any) {
        lastErr = String(err);
      }
    }
    if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

    // Generate 4 voices (now pass userId)
    const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
    const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
    if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
    const [male1, male2, female1, female2] = await Promise.all([
      generateAndUploadSentenceAudio(sentence, language, voices[0].voice, userId),
      generateAndUploadSentenceAudio(sentence, language, voices[1].voice, userId),
      generateAndUploadSentenceAudio(sentence, language, voices[2].voice, userId),
      generateAndUploadSentenceAudio(sentence, language, voices[3].voice, userId),
    ]);

    // Save in Appwrite (only this translation, others null)
    await saveSentenceToAppwrite({
      sentence,
      language,
      tokens: parsed.tokens,
      male1, male2, female1, female2,
      translationAttr: current_instruct,
      translationValue: parsed.translation
    });

    // Return the full doc in expected format
    return {
      sentence,
      language,
      tokens: parsed.tokens,
      male1, male2, female1, female2,
      [current_instruct]: parsed.translation,
    };
  }

  // Found! If translation missing, update it, else return.
  if (!existing[current_instruct]) {
    // Only prompt Gemini for missing translation (don't redo tokens/voices)
    const prompt = `
You are a multilingual language teacher.
Given the sentence "${sentence}" in "${language}", translate it as naturally as possible into "${current_instruct}". Return ONLY a string (the translation), no JSON, no formatting.
    `.trim();

    let translation = '', tries = 0, lastErr = '';
    while (tries < 3) {
      tries += 1;
      try {
        const response = await fetch(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ prompt, userId }),
        });
        const data = await response.json();
        translation = (data.reply || data.answer || '').trim();
        if (translation && translation.length > 0 && translation.length < 500) break;
      } catch (err: any) {
        lastErr = String(err);
      }
    }
    if (!translation) throw new Error('Gemini failed to generate translation: ' + lastErr);

    // Update in Appwrite
    await updateSentenceTranslation({
      docId: existing.$id,
      translationAttr: current_instruct,
      translationValue: translation
    });

    // Return updated doc
    return {
      ...existing,
      [current_instruct]: translation
    };
  }

  // All good, return as-is
  return existing;
}
