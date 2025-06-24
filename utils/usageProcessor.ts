import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import {
    APPWRITE_USAGE_AUDIO_BUCKET_ID,
    fetchWithJwt,
    getUsageEntry,
    saveUsageToAppwrite,
    storage
} from '@/lib/appwrite';
import * as FileSystem from 'expo-file-system';
import uuid from 'react-native-uuid';

const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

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

async function generateAndUploadUsageAudio(
  sentence: string,
  language: string,
  voiceName: string
) {
  const audioID = uuid.v4() as string;
  const langInfo = {
    languageCode: GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.languageCode || language,
    voice: voiceName,
  };
  const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: sentence,
      langCode: langInfo.languageCode,
      voiceName: langInfo.voice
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

  if (!existing) {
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
        if (isValidSentenceJson(parsed)) break;
      } catch (err: any) {
        lastErr = String(err);
      }
    }
    if (!parsed) throw new Error('Gemini failed to generate sentence JSON: ' + lastErr);

    // Generate 1 voice (usage only needs one audio)
    const lang = language as keyof typeof GOOGLE_TTS_CHIRP_CODES;
    const voices = GOOGLE_TTS_CHIRP_CODES[lang]?.voices;
    if (!voices || voices.length < 1) throw new Error('No TTS voice info for this language');
    const audio = await generateAndUploadUsageAudio(sentence, language, voices[0].voice);

    await saveUsageToAppwrite({
      sentence,
      language,
      tokens: parsed.tokens,
      voice: voices[0].voice,
      audio,
      translations: { [current_instruct]: parsed.translation }
    });

    return {
      sentence,
      language,
      tokens: parsed.tokens,
      voice: voices[0].voice,
      audio,
      [current_instruct]: parsed.translation,
    };
  }

  // Found! If translation missing, update it, else return.
  if (!existing.translations?.[0]?.[current_instruct]) {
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

    // Update in Appwrite (not implemented here, but could be added)
    // await updateUsageTranslation({
    //   docId: existing.$id,
    //   translationAttr: current_instruct,
    //   translationValue: translation
    // });

    return {
      ...existing,
      [current_instruct]: translation,
    };
  }

  // Return existing
  return {
    ...existing,
    [current_instruct]: existing.translations?.[0]?.[current_instruct] || '',
  };
} 