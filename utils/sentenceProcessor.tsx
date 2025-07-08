import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import {
  APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
  arrayToTranslations,
  fetchWithJwt,
  getSentenceEntry,
  saveSentenceToAppwrite,
  storage
} from '@/lib/appwrite';
import * as FileSystem from 'expo-file-system';
import uuid from 'react-native-uuid';

const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
}

// Randomly pick a gender ('Male' or 'Female')
function getRandomGender() {
  return Math.random() < 0.5 ? "Male" : "Female";
}

function pickRandomVoice(language: string, gender: "Male" | "Female") {
  const config = GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES];
  if (!config || !config.voices?.length) throw new Error("No voices for this language");
  const candidates = config.voices.filter(v => v.gender === gender);
  if (!candidates.length) throw new Error("No voices for this gender/language");
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx].voice;
}

// Generate & upload a single TTS
async function generateAndUploadSentenceAudio(
  sentence: string,
  language: string,
  voiceName: string
) {
  const audioID = uuid.v4() as string;
  const langInfo = GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES] || {};
  const languageCode = langInfo.languageCode || language;
  const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: sentence,
      langCode: languageCode,
      voiceName: voiceName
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

// Main processor function (NO LAZY LOADING! All at once, 1 random voice)
export async function processSentence({
  sentence,
  language,
  gender, // "Male" | "Female"
}: {
  sentence: string;
  language: string;
  gender?: "Male" | "Female"; // Optional, if not provided, randomize
}) {
  // 1. Check for existing sentence in Appwrite
  const existing = await getSentenceEntry({ language, sentence });

  if (existing && Array.isArray(existing.translations) && existing.translations.length > 0) {
    // Check if it's in the new array format or old JSON format
    const firstTranslation = existing.translations[0];
    let translations: Record<string, string>;
    
    if (firstTranslation.startsWith('{')) {
      // Old JSON format - parse it
      translations = JSON.parse(firstTranslation);
    } else {
      // New array format - convert to object
      const translationObjects = arrayToTranslations(existing.translations);
      translations = Object.fromEntries(
        Object.entries(translationObjects).map(([lang, obj]) => [lang, obj.definition])
      );
    }

    return {
      ...existing,
      tokens: JSON.parse(existing.tokens),
      translations,
    };
  }

  // 2. If not found, generate ALL translations & tokens at once
  const prompt = `
You are an expert multilingual language assistant.

Given the following sentence in the language ${language}, do the following:
1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
2. Translate the sentence into ALL of these languages, as natural as possible:
  ar, bn, zh-CN, zh-TW, cs, da, nl, en, et, fil, fi, fr, de, el, gu, he, hi, hu, id, it, ja, kn, ko, lv, lt, ms, ml, mr, no, pl, pt, ro, ru, sk, sl, es, sv, ta, te, th, tr, uk, ur, vi

Return your result as a JSON object in this structure (replace all values with real content):

{
 "sentence": "ORIGINAL_SENTENCE_HERE",
 "language": "LANGUAGE_CODE",
 "tokens": ["TOKEN1", "TOKEN2", "..."],
 "translations": {
   "ar": "Arabic translation.",
   "bn": "Bengali translation.",
   "zh-CN": "Chinese (Simplified) translation.",
   "zh-TW": "Chinese (Traditional) translation.",
   "cs": "Czech translation.",
   "da": "Danish translation.",
   "nl": "Dutch translation.",
   "en": "English translation.",
   "et": "Estonian translation.",
   "fil": "Filipino translation.",
   "fi": "Finnish translation.",
   "fr": "French translation.",
   "de": "German translation.",
   "el": "Greek translation.",
   "gu": "Gujarati translation.",
   "he": "Hebrew translation.",
   "hi": "Hindi translation.",
   "hu": "Hungarian translation.",
   "id": "Indonesian translation.",
   "it": "Italian translation.",
   "ja": "Japanese translation.",
   "kn": "Kannada translation.",
   "ko": "Korean translation.",
   "lv": "Latvian translation.",
   "lt": "Lithuanian translation.",
   "ms": "Malay translation.",
   "ml": "Malayalam translation.",
   "mr": "Marathi translation.",
   "no": "Norwegian translation.",
   "pl": "Polish translation.",
   "pt": "Portuguese translation.",
   "ro": "Romanian translation.",
   "ru": "Russian translation.",
   "sk": "Slovak translation.",
   "sl": "Slovenian translation.",
   "es": "Spanish translation.",
   "sv": "Swedish translation.",
   "ta": "Tamil translation.",
   "te": "Telugu translation.",
   "th": "Thai translation.",
   "tr": "Turkish translation.",
   "uk": "Ukrainian translation.",
   "ur": "Urdu translation.",
   "vi": "Vietnamese translation."
 }
}

The output must always use this JSON format and fill in every language.
Here is the sentence: "${sentence}"
`;

  let parsed: any = null, tries = 0, lastErr = '';
  while (tries < 3) {
    tries += 1;
    let output = '';
    try {
      const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      const data = await response.json();
      output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
      output = stripCodeFences(typeof output === 'string' ? output : '');
      parsed = JSON.parse(output);
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
    } catch (err: any) {
      lastErr = String(err);
    }
  }
  if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

  // 3. Pick random gender if not provided
  const chosenGender = gender || getRandomGender();
  // 4. Pick a random voice for that gender/language
  const voiceName = pickRandomVoice(language, chosenGender);
  // 5. Generate and upload audio
  const audioID = await generateAndUploadSentenceAudio(sentence, language, voiceName);

  // 6. Save in Appwrite with ALL translations, chosen voice and audio
  await saveSentenceToAppwrite({
    sentence,
    language,
    tokens: parsed.tokens,
    translations: parsed.translations,
    voice: voiceName,
    audio: audioID,
  });

  return {
    sentence,
    language,
    tokens: parsed.tokens,
    translations: parsed.translations,
    voice: voiceName,
    audio: audioID,
  };
}


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا ہوں۔",
//    "id": "Saya makan apel setiap hari.",
//    "de": "Ich esse jeden Tag einen Apfel.",
//    "ja": "私は毎日りんごを食べます。",
//    "mr": "मी रोज एक सफरचंद खातो.",
//    "te": "నేను ప్రతిరోజూ ఒక ఆపిల్ తింటాను.",
//    "tr": "Her gün bir elma yerim.",
//    "ta": "நான் ஒவ்வொரு நாளும் ஒரு ஆப்பிள் சாப்பிடுவேன்.",
//    "vi": "Tôi ăn một quả táo mỗi ngày.",
//    "th": "ฉันกินแอปเปิ้ลทุกวัน",
//    "it": "Mangio una mela ogni giorno."
//  }
// }

// - The "tokens" array must be the most natural segmentation for the language.
// - All translations must be full natural sentences, as used by a native speaker.
// - The output must always use this JSON format and fill in every language.
// Here is the sentence: "${sentence}"
// `;

//   let parsed: any = null, tries = 0, lastErr = '';
//   while (tries < 3) {
//     tries += 1;
//     let output = '';
//     try {
//       const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ prompt })
//       });
//       const data = await response.json();
//       output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
//       output = stripCodeFences(typeof output === 'string' ? output : '');
//       parsed = JSON.parse(output);
//       if (parsed && typeof parsed === 'object' && Array.isArray(parsed.tokens) && parsed.translations && typeof parsed.translations === 'object') break;
//     } catch (err: any) {
//       lastErr = String(err);
//     }
//   }
//   if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

//   // Generate 4 voices
//   const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
//   const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
//   if (!voices || voices.length < 4) throw new Error('No TTS voice info for this language');
//   const [male1, male2, female1, female2] = await Promise.all([
//     generateAndUploadSentenceAudio(sentence, language, voices[0].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[1].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[2].voice),
//     generateAndUploadSentenceAudio(sentence, language, voices[3].voice),
//   ]);

//   // Save in Appwrite with ALL translations
//   await saveSentenceToAppwrite({
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     male1, male2, female1, female2,
//     translations: parsed.translations
//   });

//   return {
//     sentence,
//     language,
//     tokens: parsed.tokens,
//     translations: parsed.translations,
//     male1, male2, female1, female2,
//   };
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import {
//   APPWRITE_SENTENCE_AUDIO_BUCKET_ID,
//   fetchWithJwt,
//   getSentenceEntry,
//   saveSentenceToAppwrite,
//   storage
// } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
// const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// const SUPPORTED_TRANSLATION_ATTRS = [
//   "en", "zh-CN", "hi", "es", "fr", "ar", "bn", "pt", "ru", "ur",
//   "id", "de", "ja", "mr", "te", "tr", "ta", "vi", "th", "it"
// ];

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
// }

// // Generate & upload a single TTS
// async function generateAndUploadSentenceAudio(
//   sentence: string,
//   language: string,
//   voiceName: string
// ) {
//   const audioID = uuid.v4() as string;
//   const langInfo = {
//     languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
//     voice: voiceName,
//   };
//   const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       text: sentence,
//       langCode: langInfo.languageCode,
//       voiceName: langInfo.voice
//     }),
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

// // Main processor function (NO LAZY LOADING! All at once)
// export async function processSentence({
//   sentence,
//   language,
// }: {
//   sentence: string;
//   language: string;
// }) {
//   // 1. Check for existing sentence in Appwrite
//   const existing = await getSentenceEntry({ language, sentence });

//   if (existing && Array.isArray(existing.translations) && existing.translations[0]) {
//     // Already exists, just return parsed result
//     return {
//       ...existing,
//       tokens: JSON.parse(existing.tokens),
//       translations: JSON.parse(existing.translations[0]),
//     };
//   }

//   // 2. If not found, generate ALL translations & tokens at once
//   const prompt = `
// You are an expert multilingual language assistant.

// Given the following sentence in the language ${language}, do the following:
// 1. Tokenize the sentence into the most natural language units (tokens), output as an array of strings, e.g. for Chinese: ["我", "每天", "吃", "一个", "苹果", "。"]
// 2. Translate the sentence into ALL of these languages, as natural as possible:
//   en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

// Return your result as a JSON object in this structure (replace all values with real content):

// {
//  "sentence": "ORIGINAL_SENTENCE_HERE",
//  "language": "LANGUAGE_CODE",
//  "tokens": ["TOKEN1", "TOKEN2", "..."],
//  "translations": {
//    "en": "English translation.",
//    "zh-CN": "Chinese translation.",
//    "hi": "Hindi translation.",
//    "es": "Spanish translation.",
//    "fr": "French translation.",
//    "ar": "Arabic translation.",
//    "bn": "Bengali translation.",
//    "pt": "Portuguese translation.",
//    "ru": "Russian translation.",
//    "ur": "Urdu translation.",
//    "id": "Indonesian translation.",
//    "de": "German translation.",
//    "ja": "Japanese translation.",
//    "mr": "Marathi translation.",
//    "te": "Telugu translation.",
//    "tr": "Turkish translation.",
//    "ta": "Tamil translation.",
//    "vi": "Vietnamese translation.",
//    "th": "Thai translation.",
//    "it": "Italian translation."
//  }
// }

// For example, for the Chinese sentence "我每天吃一个苹果。", language code "zh-CN", your response should look like:

// {
//  "sentence": "我每天吃一个苹果。",
//  "language": "zh-CN",
//  "tokens": ["我", "每天", "吃", "一个", "苹果", "。"],
//  "translations": {
//    "en": "I eat an apple every day.",
//    "zh-CN": "我每天吃一个苹果。",
//    "hi": "मैं हर दिन एक सेब खाता हूँ।",
//    "es": "Como una manzana todos los días.",
//    "fr": "Je mange une pomme tous les jours.",
//    "ar": "آكل تفاحة كل يوم.",
//    "bn": "আমি প্রতিদিন একটি আপেল খাই।",
//    "pt": "Eu como uma maçã todos os dias.",
//    "ru": "Я ем яблоко каждый день.",
//    "ur": "میں ہر روز ایک سیب کھاتا 