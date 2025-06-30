import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import {
  APPWRITE_STORY_SENTENCE_AUDIO_BUCKET_ID,
  arrayToTranslations,
  fetchWithJwt,
  getStorySentenceEntry,
  saveStorySentenceToAppwrite,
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
    APPWRITE_STORY_SENTENCE_AUDIO_BUCKET_ID,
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
  const existing = await getStorySentenceEntry({ language, sentence });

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
  en, zh-CN, hi, es, fr, ar, bn, pt, ru, ur, id, de, ja, mr, te, tr, ta, vi, th, it

Return your result as a JSON object in this structure (replace all values with real content):

{
 "sentence": "ORIGINAL_SENTENCE_HERE",
 "language": "LANGUAGE_CODE",
 "tokens": ["TOKEN1", "TOKEN2", "..."],
 "translations": {
   "en": "English translation.",
   "zh-CN": "Chinese translation.",
   "hi": "Hindi translation.",
   "es": "Spanish translation.",
   "fr": "French translation.",
   "ar": "Arabic translation.",
   "bn": "Bengali translation.",
   "pt": "Portuguese translation.",
   "ru": "Russian translation.",
   "ur": "Urdu translation.",
   "id": "Indonesian translation.",
   "de": "German translation.",
   "ja": "Japanese translation.",
   "mr": "Marathi translation.",
   "te": "Telugu translation.",
   "tr": "Turkish translation.",
   "ta": "Tamil translation.",
   "vi": "Vietnamese translation.",
   "th": "Thai translation.",
   "it": "Italian translation."
 }
}
...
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
  await saveStorySentenceToAppwrite({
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
