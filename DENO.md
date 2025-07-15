// deno-lint-ignore-file no-explicit-any

import * as sdk from "https://deno.land/x/appwrite@7.0.0/mod.ts";

// ========== CONFIG/CONSTANTS ==========
const APPWRITE_ENDPOINT = "https://nyc.cloud.appwrite.io/v1";
const PROJECT_ID = "684138dd003307e0400c";
const RESOURCE_DB_ID = "68413ab0001d8892644b";
const STORY_SENTENCE_COLLECTION_ID = "684bae070035c1d9f776";
const DICTIONARY_COLLECTION_ID = "684ba5a4002d5da829ea";
const USAGE_COLLECTION_ID = "6859b789002300d3220a";
const APPWRITE_VOCAB_AUDIO_BUCKET_ID = "685993e5003d4fc53aca";
const APPWRITE_USAGE_AUDIO_BUCKET_ID = "6859b738001444a06928";
const GEMINI_FUNCTION_URL = "https://readily-gemini-admin.deno.dev";
const TTS_FUNCTION_URL = "https://readily-tts-admin.deno.dev";

// --- TTS Codes ---
const VOICE_BASES = [
  { name: "Charon", gender: "Male" }, { name: "Puck", gender: "Male" }, { name: "Fenrir", gender: "Male" },
  { name: "Aoede", gender: "Female" }, { name: "Kore", gender: "Female" }, { name: "Leda", gender: "Female" }, { name: "Zephyr", gender: "Female" }
];
const TTS_LANGUAGE_CODES: Record<string, string> = {
  "en": "en-US", "es": "es-ES", "fr": "fr-FR", "de": "de-DE", "ja": "ja-JP", "it": "it-IT", "ko": "ko-KR", "zh-CN": "cmn-CN",
  "ru": "ru-RU", "hi": "hi-IN", "pt": "pt-BR", "nl": "nl-NL", "vi": "vi-VN", "tr": "tr-TR", "id": "id-ID", "pl": "pl-PL",
  "ar": "ar-XA", "th": "th-TH", "sw": "sw-KE",
};
function getRandomVoice(language: string): { languageCode: string; voice: string } {
  const code = TTS_LANGUAGE_CODES[language] || language;
  const base = VOICE_BASES[Math.floor(Math.random() * VOICE_BASES.length)];
  return { languageCode: code, voice: `${code}-Chirp3-HD-${base.name}` };
}

const PUNCTUATION_SET = new Set([
  '.', ',', '!', '?', ';', ':', '…', '—', '-', '–', '(', ')', '[', ']', '{', '}', '"', '\'', '“', '”', '‘', '’',
  '«', '»', '‹', '›', '„', '‟', '‚', '‛', '。', '，', '！', '？', '；', '：', '、', '《', '》', '〈', '〉', '「', '」',
  '『', '』', '【', '】', '〜', '·', '•', '‧', '﹏', '﹑', '﹔', '﹕', '﹖', '﹗', '﹙', '﹚', '﹛', '﹜', '﹝', '﹞',
  '﹟', '﹠', '﹡', '﹢', '﹣', '﹤', '﹥', '﹦', '﹨', '﹩', '﹪', '﹫', '￥', '€', '£', '¥', '₩', '₽', '₺', '₪',
  '₫', '₴', '₦', '₲', '₵', '₡', '₢', '₠', '₣', '₤', '₧', '₨', '₯', '₰', '₱', '₳', '₴', '₵', '₸', '₺', '₼',
  '₽', '₾', '₿', '₹', '₠', '₡', '₢', '₣', '₤', '₥', '₦', '₧', '₨', '₩', '₪', '₫', '₭', '₮', '₯', '₰', '₱',
  '₲', '₳', '₴', '₵', '₸', '₺', '₼', '₽', '₾', '₿', '¡', '¿', '/', '\\', '|', '@', '#', '$', '%', '^', '&', '*',
  '_', '=', '+', '<', '>', '~', '`'
]);

function translationsToArray(translations: Record<string, { definition: string }>): string[] {
  return Object.entries(translations).map(([lang, obj]) => `${lang}:${obj.definition}`);
}
function usageTranslationsToArray(translations: Record<string, string>): string[] {
  return Object.entries(translations).map(([lang, val]) => `${lang}:${val}`);
}
function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

function buildPrompt(current_learn: string, text: string) {
  return `You are a multilingual language teacher.

Some words have multiple meanings, usages, or grammatical roles.
For the term "${text}" in the ${current_learn} language:

- If the term has only one major meaning/usage/role, output a single object (still in an array).
- If the term has more than one major meaning/usage/role (for example, noun/verb/adjective, or clearly distinct senses), output a separate object for each in a JSON array.

IMPORTANT: Keep definitions concise and minimal. Prefer single-word translations when possible. For example, for the definition of "普通", instead of defining it as "common, ordinary, general, average, normal", just use "common". Only include multiple synonyms if they represent truly different meanings.

When categorizing the part of speech, always use the English term for the part of speech. Possible part of speech categories include (but are not limited to):
  - noun
  - verb
  - adjective
  - adverb
  - pronoun
  - preposition
  - conjunction
  - interjection
  - determiner
  - article
  - auxiliary verb
  - modal verb
  - participle
  - gerund
  - infinitive
  - numeral
  - classifier
  - particle
  - proper noun
  - phrasal verb
  - idiom
  - expression
  - collocation
  - contraction
  - prefix
  - suffix
  - root
  - clause
  - sentence
  - phrase
  - abbreviation
  - acronym
  - exclamation
  - quantifier
  - possessive
  - comparative
  - superlative
  - other (if none of the above)

For each object, include:
   - "category" ("word", "idiom", "grammar", etc.)
   - "term" (the main word in ${current_learn})
   - "partOfSpeech" (for "word" category, always in English, chosen from the list above)
   - "pronunciation": For zh-CN, use pinyin; for hi/ja/ko, use romanized; for all others, use IPA.
   - "translations": definition of the term in **every language** in the following list, as an object with keys for each language code and { definition: ... } as value (see example below)
   - "usage": a natural usage sentence in ${current_learn} for this meaning/role (no translation)

**Return your response as a JSON array (with one or more objects as appropriate).**

Here is a sample output for the English word "command" (noun and verb):

[
  {
    "category": "word",
    "term": "command",
    "partOfSpeech": "noun",
    "pronunciation": "kəˈmænd",
    "translations": {
      "ar":   { "definition": "أمر" },
      "bn":   { "definition": "আদেশ" },
      "zh-CN":{ "definition": "命令" },
      "zh-TW":{ "definition": "命令" },
      "cs":   { "definition": "příkaz" },
      "da":   { "definition": "kommando" },
      "nl":   { "definition": "bevel" },
      "en":   { "definition": "an order" },
      "et":   { "definition": "käsk" },
      "fil":  { "definition": "utos" },
      "fi":   { "definition": "käsky" },
      "fr":   { "definition": "ordre" },
      "de":   { "definition": "Befehl" },
      "el":   { "definition": "εντολή" },
      "gu":   { "definition": "આદેશ" },
      "he":   { "definition": "פקודה" },
      "hi":   { "definition": "आदेश" },
      "hu":   { "definition": "parancs" },
      "id":   { "definition": "perintah" },
      "it":   { "definition": "comando" },
      "ja":   { "definition": "命令" },
      "kn":   { "definition": "ಆಜ್ಞೆ" },
      "ko":   { "definition": "명령" },
      "lv":   { "definition": "komanda" },
      "lt":   { "definition": "įsakymas" },
      "ms":   { "definition": "arahan" },
      "ml":   { "definition": "ആജ്ഞ" },
      "mr":   { "definition": "आदेश" },
      "no":   { "definition": "kommando" },
      "pl":   { "definition": "rozkaz" },
      "pt":   { "definition": "ordem" },
      "ro":   { "definition": "comandă" },
      "ru":   { "definition": "приказ" },
      "sk":   { "definition": "príkaz" },
      "sl":   { "definition": "ukaz" },
      "es":   { "definition": "orden" },
      "sv":   { "definition": "kommando" },
      "ta":   { "definition": "கட்டளை" },
      "te":   { "definition": "ఆదేశం" },
      "th":   { "definition": "คำสั่ง" },
      "tr":   { "definition": "emir" },
      "uk":   { "definition": "наказ" },
      "ur":   { "definition": "حکم" },
      "vi":   { "definition": "mệnh lệnh" }
    },
    "usage": "The general gave a command to the troops."
  },
  {
    "category": "word",
    "term": "command",
    "partOfSpeech": "verb",
    "pronunciation": "kəˈmænd",
    "translations": {
      "ar":   { "definition": "يأمر" },
      "bn":   { "definition": "আদেশ দেওয়া" },
      "zh-CN":{ "definition": "命令" },
      "zh-TW":{ "definition": "下令" },
      "cs":   { "definition": "přikázat" },
      "da":   { "definition": "befale" },
      "nl":   { "definition": "bevelen" },
      "en":   { "definition": "to order" },
      "et":   { "definition": "käskima" },
      "fil":  { "definition": "mag-utos" },
      "fi":   { "definition": "käskeä" },
      "fr":   { "definition": "ordonner" },
      "de":   { "definition": "befehlen" },
      "el":   { "definition": "διατάζω" },
      "gu":   { "definition": "આદેશ આપવો" },
      "he":   { "definition": "לצוות" },
      "hi":   { "definition": "आदेश देना" },
      "hu":   { "definition": "parancsolni" },
      "id":   { "definition": "memerintah" },
      "it":   { "definition": "comandare" },
      "ja":   { "definition": "命じる" },
      "kn":   { "definition": "ಆಜ್ಞೆ ನೀಡು" },
      "ko":   { "definition": "명령하다" },
      "lv":   { "definition": "komandēt" },
      "lt":   { "definition": "įsakyti" },
      "ms":   { "definition": "memerintah" },
      "ml":   { "definition": "ആജ്ഞാപിക്കുക" },
      "mr":   { "definition": "आदेश देणे" },
      "no":   { "definition": "befale" },
      "pl":   { "definition": "rozkazywać" },
      "pt":   { "definition": "ordenar" },
      "ro":   { "definition": "a comanda" },
      "ru":   { "definition": "приказывать" },
      "sk":   { "definition": "prikázať" },
      "sl":   { "definition": "ukazati" },
      "es":   { "definition": "ordenar" },
      "sv":   { "definition": "befalla" },
      "ta":   { "definition": "கட்டளையிடு" },
      "te":   { "definition": "ఆదేశించడం" },
      "th":   { "definition": "สั่ง" },
      "tr":   { "definition": "emretmek" },
      "uk":   { "definition": "наказувати" },
      "ur":   { "definition": "حکم دینا" },
      "vi":   { "definition": "ra lệnh" }
    },
    "usage": "He commands the army."
  }
]

ALWAYS include every language in translations, even if there is not a direct equivalent: use a concise descriptive definition.

IMPORTANT: If a single definition has multiple meanings or translations, separate them with commas, NOT semicolons. For example: English translation of "你好" should be "Hello, Hi" instead of "Hello; Hi".

Here is the term: "${text}";
`;
}

function buildUsagePrompt(sentence: string, language: string) {
  return `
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
   "en": "English translation.",
   "zh-CN": "Chinese translation.",
   ...
 }
}

The output must always use this JSON format and fill in every language.
Here is the sentence: "${sentence}"
`;
}

async function geminiSmartDictionary(token: string, language: string, instructLanguage: string) {
  try {
    const prompt = buildPrompt(language, token);
    const response = await fetch(GEMINI_FUNCTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    const respText = await response.text();
    let geminiArr;
    try {
      const gemini = JSON.parse(respText);
      const output = gemini.reply || gemini.answer || "";
      const cleaned = stripCodeFences(output);
      geminiArr = JSON.parse(cleaned);
    } catch (e) {
      console.error(`[GEMINI ERROR] Could not parse Gemini output for ${token}:`, respText);
      return null;
    }
    if (!Array.isArray(geminiArr) || geminiArr.length === 0) {
      console.error(`[GEMINI ERROR] No valid array output for ${token}`);
      return null;
    }
    return geminiArr;
  } catch (e) {
    console.error(`[GEMINI ERROR] Request failed for ${token}:`, e);
    return null;
  }
}
async function geminiUsage(sentence: string, language: string) {
  try {
    const prompt = buildUsagePrompt(sentence, language);
    const response = await fetch(GEMINI_FUNCTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    const respText = await response.text();
    let parsed;
    try {
      const gemini = JSON.parse(respText);
      const output = gemini.reply || gemini.answer || "";
      const cleaned = stripCodeFences(output);
      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.error(`[GEMINI USAGE ERROR] Could not parse Gemini usage output:`, respText);
      return null;
    }
    if (!parsed || typeof parsed !== "object" || !parsed.tokens || !parsed.translations) {
      console.error(`[GEMINI USAGE ERROR] No valid object output for sentence.`);
      return null;
    }
    return parsed;
  } catch (e) {
    console.error(`[GEMINI USAGE ERROR] Request failed for sentence:`, e);
    return null;
  }
}
async function ttsGenerateAndUploadAudio(term: string, language: string) {
  try {
    const { languageCode, voice } = getRandomVoice(language);
    const ttsResp = await fetch(TTS_FUNCTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: term,
        langCode: languageCode,
        voiceName: voice,
      }),
    });
    const ttsText = await ttsResp.text();
    let audioContent;
    try {
      audioContent = JSON.parse(ttsText).audioContent;
    } catch {
      audioContent = null;
    }
    if (!audioContent) return null;
    const ttsAudioId = crypto.randomUUID();
    const audioBuffer = Uint8Array.from(atob(audioContent), c => c.charCodeAt(0));
    const fileBlob = new Blob([audioBuffer], { type: "audio/mpeg" });
    const form = new FormData();
    form.append("fileId", ttsAudioId);
    // @ts-ignore
    form.append("file", fileBlob, `${ttsAudioId}.mp3`);
    await fetch(`${APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_VOCAB_AUDIO_BUCKET_ID}/files`, {
      method: "POST",
      headers: {
        "X-Appwrite-Project": PROJECT_ID,
        "X-Appwrite-Key": Deno.env.get("APPWRITE_API_KEY"),
      },
      body: form,
    });
    return ttsAudioId;
  } catch (err) {
    console.error(`[TTS ERROR] Could not generate/upload audio for ${term} (${language}):`, err);
    return null;
  }
}
async function ttsGenerateAndUploadUsageAudio(sentence: string, language: string, speechRate: number = 1.0) {
  try {
    const { languageCode, voice } = getRandomVoice(language);
    const requestBody = {
      text: sentence,
      langCode: languageCode,
      voiceName: voice,
      speakingRate: speechRate
    };
    
    console.log(`[TTS] Generating audio with request:`, requestBody);
    
    const ttsResp = await fetch(TTS_FUNCTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });
    const ttsText = await ttsResp.text();
    console.log(`[TTS] Response status:`, ttsResp.status);
    console.log(`[TTS] Response text:`, ttsText.substring(0, 200) + '...');
    
    let audioContent;
    try {
      audioContent = JSON.parse(ttsText).audioContent;
    } catch {
      audioContent = null;
    }
    if (!audioContent) {
      console.error(`[TTS] No audio content received for speech rate: ${speechRate}`);
      return null;
    }
    const ttsAudioId = crypto.randomUUID();
    const audioBuffer = Uint8Array.from(atob(audioContent), c => c.charCodeAt(0));
    const fileBlob = new Blob([audioBuffer], { type: "audio/mpeg" });
    console.log(`[TTS] Generated audio file size: ${fileBlob.size} bytes for speech rate: ${speechRate}`);
    
    const form = new FormData();
    form.append("fileId", ttsAudioId);
    // @ts-ignore
    form.append("file", fileBlob, `${ttsAudioId}.mp3`);
    await fetch(`${APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_USAGE_AUDIO_BUCKET_ID}/files`, {
      method: "POST",
      headers: {
        "X-Appwrite-Project": PROJECT_ID,
        "X-Appwrite-Key": Deno.env.get("APPWRITE_API_KEY"),
      },
      body: form,
    });
    return { audioID: ttsAudioId, voice };
  } catch (err) {
    console.error(`[TTS USAGE ERROR] Could not generate/upload audio for usage (${language}, rate: ${speechRate}):`, err);
    return null;
  }
}

async function ensureUsageEntryForUsageSentence(databases: any, usageSentence: string, language: string) {
  const usageResp = await databases.listDocuments(
    RESOURCE_DB_ID,
    USAGE_COLLECTION_ID,
    [sdk.Query.equal("sentence", usageSentence), sdk.Query.equal("language", language)]
  );
  if (usageResp.documents.length > 0) {
    // Check if existing entry has turtle_audio, if not, generate it
    const existingEntry = usageResp.documents[0];
    console.log(`[DEBUG] Existing entry turtle_audio value:`, existingEntry.turtle_audio);
    console.log(`[DEBUG] Existing entry turtle_audio type:`, typeof existingEntry.turtle_audio);
    if (!existingEntry.turtle_audio || existingEntry.turtle_audio === '' || existingEntry.turtle_audio === null) {
      console.log(`[TURTLE AUDIO] Generating turtle audio for existing entry: ${usageSentence}`);
      const turtleResult = await ttsGenerateAndUploadUsageAudio(usageSentence, language, 0.5);
      if (turtleResult) {
        try {
          await databases.updateDocument(
            RESOURCE_DB_ID,
            USAGE_COLLECTION_ID,
            existingEntry.$id,
            { turtle_audio: turtleResult.audioID }
          );
          console.log(`[TURTLE AUDIO] Added turtle audio to existing entry: ${turtleResult.audioID}`);
        } catch (err) {
          console.error(`[TURTLE AUDIO ERROR] Failed to update existing entry with turtle audio:`, err);
        }
      }
    }
    return true;
  }
  
  const parsed = await geminiUsage(usageSentence, language);
  if (!parsed) return false;
  
  // Generate both normal and turtle audio
  console.log(`[AUDIO] Generating normal speed audio for: ${usageSentence}`);
  const normalResult = await ttsGenerateAndUploadUsageAudio(usageSentence, language, 1.0);
  if (!normalResult) return false;
  
  console.log(`[TURTLE AUDIO] Generating turtle speed audio for: ${usageSentence}`);
  const turtleResult = await ttsGenerateAndUploadUsageAudio(usageSentence, language, 0.5);
  if (!turtleResult) return false;
  
  // Create usage entry with both audio versions
  await databases.createDocument(
    RESOURCE_DB_ID,
    USAGE_COLLECTION_ID,
    sdk.ID.unique(),
    {
      sentence: usageSentence,
      language,
      tokens: JSON.stringify(parsed.tokens),
      translations: usageTranslationsToArray(parsed.translations),
      voice: normalResult.voice,
      audio: normalResult.audioID,
      turtle_audio: turtleResult.audioID,
    }
  );
  
  console.log(`[SUCCESS] Created usage entry with normal audio: ${normalResult.audioID} and turtle audio: ${turtleResult.audioID}`);
  return true;
}

async function ensureDictionaryEntryAndUsage(databases: any, token: string, language: string, instructLanguage: string) {
  let dictResp = await databases.listDocuments(
    RESOURCE_DB_ID,
    DICTIONARY_COLLECTION_ID,
    [sdk.Query.equal("term", token), sdk.Query.equal("language", language)]
  );
  let dictionaryEntries = dictResp.documents;
  if (!dictionaryEntries.length) {
    const geminiArr = await geminiSmartDictionary(token, language, instructLanguage);
    if (!geminiArr) return false;
    for (const obj of geminiArr) {
      try {
        const audioID = await ttsGenerateAndUploadAudio(obj.term, language);
        if (!audioID) continue;
        await databases.createDocument(
          RESOURCE_DB_ID,
          DICTIONARY_COLLECTION_ID,
          sdk.ID.unique(),
          {
            audioID,
            language,
            term: obj.term,
            partOfSpeech: obj.partOfSpeech,
            usage: obj.usage,
            pronunciation: obj.pronunciation,
            translations: translationsToArray(obj.translations),
          }
        );
      } catch (err) {
        continue;
      }
    }
    dictResp = await databases.listDocuments(
      RESOURCE_DB_ID,
      DICTIONARY_COLLECTION_ID,
      [sdk.Query.equal("term", token), sdk.Query.equal("language", language)]
    );
    dictionaryEntries = dictResp.documents;
  }
  let allUsagesCompleted = true;
  for (const entry of dictionaryEntries) {
    const usageSentence = entry.usage;
    if (!usageSentence || typeof usageSentence !== "string" || !usageSentence.trim()) continue;
    try {
      const ok = await ensureUsageEntryForUsageSentence(databases, usageSentence, language);
      if (!ok) allUsagesCompleted = false;
    } catch (err) {
      allUsagesCompleted = false;
    }
  }
  return allUsagesCompleted;
}

export default async ({ req, res, log, error }: any) => {
  const API_KEY = Deno.env.get("APPWRITE_API_KEY");
  if (!API_KEY) return res.json({ error: "Missing APPWRITE_API_KEY" }, 500);

  const client = new sdk.Client().setEndpoint(APPWRITE_ENDPOINT).setProject(PROJECT_ID).setKey(API_KEY);
  const databases = new sdk.Databases(client);

  let sentences;
  try {
    const response = await databases.listDocuments(
      RESOURCE_DB_ID,
      STORY_SENTENCE_COLLECTION_ID,
      [
        sdk.Query.equal("tokens_translated", false),
        sdk.Query.orderAsc("$createdAt"),
        sdk.Query.limit(10)
      ]
    );
    sentences = response.documents;
    log(`[INFO] Fetched ${sentences.length} story sentences with tokens_translated == false.`);
  } catch (err) {
    error(`[ERROR] Fetching story sentences failed: ${err?.message || err}`);
    return res.json({ error: err?.message || String(err) }, 500);
  }

  let processed = [];
  for (const sentence of sentences) {
    let tokens: string[];
    try {
      tokens = JSON.parse(sentence.tokens);
      if (!Array.isArray(tokens)) throw new Error("Tokens not array");
    } catch (err) {
      error(`[ERROR] Failed to parse tokens for $id=${sentence.$id}: ${sentence.tokens}`);
      continue;
    }

    const language = sentence.language || "en";
    const instructLanguage = sentence.instructLanguage || "en";
    let allTokensCompleted = true;

    for (const token of tokens) {
      if (PUNCTUATION_SET.has(token)) continue;
      try {
        const ok = await ensureDictionaryEntryAndUsage(databases, token, language, instructLanguage);
        if (!ok) allTokensCompleted = false;
      } catch (err) {
        allTokensCompleted = false;
      }
    }

    if (allTokensCompleted) {
      try {
        await databases.updateDocument(
          RESOURCE_DB_ID,
          STORY_SENTENCE_COLLECTION_ID,
          sentence.$id,
          { tokens_translated: true }
        );
        log(`[COMPLETE] Marked tokens_translated for $id=${sentence.$id}`);
        processed.push(sentence.$id);
      } catch (err) {
        error(`[ERROR] Marking tokens_translated failed for $id=${sentence.$id}: ${err}`);
      }
    }
  }

  return res.json({
    message: `Processed ${processed.length} story sentences.`,
    completedSentenceIds: processed,
  });
};

Deno.cron("Check Story Tokens and Usages", "* * * * *", async () => {
  await checkTokensAndUsages();
}); 