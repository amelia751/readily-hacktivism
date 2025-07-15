import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import {
  APPWRITE_USAGE_AUDIO_BUCKET_ID,
  arrayToTranslations,
  fetchWithJwt,
  getUsageEntry,
  saveUsageToAppwrite,
  storage,
  updateUsageTranslations
} from '@/lib/appwrite';
import * as FileSystem from 'expo-file-system';
import uuid from 'react-native-uuid';

const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

const SUPPORTED_TRANSLATION_ATTRS = [
  "ar", "bn", "zh-CN", "zh-TW", "cs", "da", "nl", "en", "et", "fil", "fi", "fr", "de", "el", "gu", "he", "hi", "hu", "id", "it", "ja", "kn", "ko", "lv", "lt", "ms", "ml", "mr", "no", "pl", "pt", "ro", "ru", "sk", "sl", "es", "sv", "ta", "te", "th", "tr", "uk", "ur", "vi"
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
    json.translations && 
    typeof json.translations === 'object'
  );
}

async function generateAndUploadUsageAudio(
  sentence: string,
  language: string,
  voiceName: string,
  speechRate: number = 1.0
) {
  const audioID = uuid.v4() as string;
  const langInfo = {
    languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
    voice: voiceName,
  };
  
  const requestBody = {
    text: sentence,
    langCode: langInfo.languageCode,
    voiceName: langInfo.voice,
    speakingRate: speechRate
  };
  
  console.log('🎵 [TTS] Generating audio with request:', requestBody);
  
  const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });
  const data = await resp.json();
  if (!data.audioContent) throw new Error('TTS audioContent missing');
  if (!FileSystem.cacheDirectory) throw new Error('No cache directory available');
  const localAudioFile = FileSystem.cacheDirectory + audioID + '.mp3';
  await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
  const info = await FileSystem.getInfoAsync(localAudioFile, { size: true });
  const fileSize = (info && 'size' in info && typeof info.size === 'number') ? info.size : 0;
  await storage.createFile(
    APPWRITE_USAGE_AUDIO_BUCKET_ID,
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

export async function processUsage({
  sentence,
  language,
  current_instruct,
}: {
  sentence: string;
  language: string;
  current_instruct: string;
}) {
  if (!SUPPORTED_TRANSLATION_ATTRS.includes(current_instruct)) {
    throw new Error('Unsupported instruct language');
  }

  const existing = await getUsageEntry({ language, sentence });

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

    // If we have the requested translation, return it
    if (translations[current_instruct]) {
    return {
        ...existing,
        tokens: JSON.parse(existing.tokens),
        translations,
        [current_instruct]: translations[current_instruct],
      };
    }

    // If we don't have the requested translation, generate it
    const prompt = `
You are a multilingual language teacher.
Given the sentence "${sentence}" in "${language}", translate it as naturally as possible into "${current_instruct}". Return ONLY a string (the translation), no JSON, no formatting.
    `.trim();

    let translation = '', tries = 0, lastErr = '';
    while (tries < 3) {
      tries += 1;
      try {
        const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prompt })
        });
        const data = await response.json();
        translation = (data.reply || data.answer || '').trim();
        if (translation && translation.length > 0 && translation.length < 500) break;
      } catch (err: any) {
        lastErr = String(err);
      }
    }
    if (!translation) throw new Error('Gemini failed to generate translation: ' + lastErr);

    // Add the new translation to existing translations
    translations[current_instruct] = translation;

    // Update in Appwrite with new translation added
    await updateUsageTranslations({
      docId: existing.$id,
      translations
    });

    return {
      ...existing,
      tokens: JSON.parse(existing.tokens),
      translations,
      [current_instruct]: translation,
    };
  }

  // No existing entry found, create a new one
  const prompt = `
You are a multilingual language teacher.

Given the sentence "${sentence}" in "${language}", do the following:
1. Tokenize the sentence into the most natural language units (tokens), as an array of strings.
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
        headers: {
          'Content-Type': 'application/json',
        },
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

  // Generate both normal and turtle audio (0.5 speech rate)
  const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
  const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
  if (!voices || voices.length < 1) throw new Error('No TTS voice info for this language');
  
  console.log('🎵 [USAGE] Generating normal speed audio for:', sentence);
  // Generate normal speed audio
  const audio = await generateAndUploadUsageAudio(sentence, language, voices[0].voice, 1.0);
  console.log('✅ [USAGE] Normal audio generated:', audio);
  
  console.log('🐢 [USAGE] Generating turtle speed audio (0.5 rate) for:', sentence);
  // Generate turtle speed audio (0.5 speech rate)
  const turtle_audio = await generateAndUploadUsageAudio(sentence, language, voices[0].voice, 0.5);
  console.log('✅ [USAGE] Turtle audio generated:', turtle_audio);

  await saveUsageToAppwrite({
    sentence,
    language,
    tokens: parsed.tokens,
    voice: voices[0].voice,
    audio,
    turtle_audio,
    translations: parsed.translations
  });

  return {
    sentence,
    language,
    tokens: parsed.tokens,
    voice: voices[0].voice,
    audio,
    turtle_audio,
    translations: parsed.translations,
    [current_instruct]: parsed.translations[current_instruct],
  };
} 

export async function testTurtleAudio(sentence: string, language: string) {
  console.log('🧪 [TEST] Testing turtle audio generation...');
  
  const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
  const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
  if (!voices || voices.length < 1) {
    throw new Error('No TTS voice info for this language');
  }
  
  try {
    // Test normal speed
    console.log('🎵 [TEST] Testing normal speed (1.0)...');
    const normalAudio = await generateAndUploadUsageAudio(sentence, language, voices[0].voice, 1.0);
    console.log('✅ [TEST] Normal audio generated:', normalAudio);
    
    // Test turtle speed
    console.log('🐢 [TEST] Testing turtle speed (0.5)...');
    const turtleAudio = await generateAndUploadUsageAudio(sentence, language, voices[0].voice, 0.5);
    console.log('✅ [TEST] Turtle audio generated:', turtleAudio);
    
    return { normalAudio, turtleAudio };
  } catch (error) {
    console.error('❌ [TEST] Test failed:', error);
    throw error;
  }
} 