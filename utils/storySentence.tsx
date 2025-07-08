import {
    arrayToTranslations,
    fetchWithJwt,
    getStorySentenceEntry,
    saveStorySentenceToAppwrite,
} from '@/lib/appwrite';

const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";

function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
}

// Main processor function (NO LAZY LOADING! All at once)
export async function processSentence({
  sentence,
  language,
}: {
  sentence: string;
  language: string;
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

  // Save in Appwrite with ALL translations
  await saveStorySentenceToAppwrite({
    sentence,
    language,
    tokens: parsed.tokens,
    translations: parsed.translations,
  });

  return {
    sentence,
    language,
    tokens: parsed.tokens,
    translations: parsed.translations,
  };
}
