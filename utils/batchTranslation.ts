import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import { databases, fetchWithJwt, storage } from '@/lib/appwrite';
import * as FileSystem from 'expo-file-system';
import uuid from 'react-native-uuid';

const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

interface TranslationRequest {
  messageId: string;
  text: string;
  fromLanguage: string;
  toLanguage: string;
}

interface TranslationResult {
  messageId: string;
  translation: string;
  allTokens: string[];
  clickableTokens: string[];
  staticTokens: string[];
}

interface AudioRequest {
  messageId: string;
  text: string;
  language: string;
  voiceName: string;
  bucketId: string;
}

interface AudioResult {
  messageId: string;
  audioID: string | null;
}

function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
}

// Batch translate multiple messages at once
export async function batchTranslateMessages(requests: TranslationRequest[]): Promise<TranslationResult[]> {
  if (requests.length === 0) return [];

  // Group requests by target language to avoid cross-language contamination
  const groupedRequests = new Map<string, TranslationRequest[]>();
  requests.forEach(req => {
    const key = req.toLanguage;
    if (!groupedRequests.has(key)) {
      groupedRequests.set(key, []);
    }
    groupedRequests.get(key)!.push(req);
  });

  console.log(`🌐 [BATCH] Grouped ${requests.length} requests into ${groupedRequests.size} language groups`);

  // Process each language group separately
  const allResults: TranslationResult[] = [];
  
  for (const [targetLanguage, languageRequests] of groupedRequests) {
    console.log(`🌐 [BATCH] Processing ${languageRequests.length} requests for language: ${targetLanguage}`);
    
    try {
      const batchPrompt = `You are a multilingual expert language assistant. 

CRITICAL INSTRUCTION: You MUST translate ALL messages below to EXACTLY ${targetLanguage} language. Do NOT translate to any other language. Every single translation in your response must be in ${targetLanguage}.

IMPORTANT LANGUAGE MAPPING - ONLY translate to the specified target language:
- ar = Arabic language ONLY
- bn = Bengali language ONLY  
- zh-CN = Chinese (Simplified) language ONLY
- nl = Dutch language ONLY
- en = English language ONLY
- fr = French language ONLY
- de = German language ONLY
- gu = Gujarati language ONLY
- hi = Hindi language ONLY
- id = Indonesian language ONLY
- it = Italian language ONLY
- ja = Japanese language ONLY
- kn = Kannada language ONLY
- ko = Korean language ONLY
- ml = Malayalam language ONLY
- mr = Marathi language ONLY
- pl = Polish language ONLY
- pt = Portuguese language ONLY
- ru = Russian language ONLY
- es = Spanish language ONLY
- sw = Swahili language ONLY
- ta = Tamil language ONLY
- te = Telugu language ONLY
- th = Thai language ONLY
- tr = Turkish language ONLY
- uk = Ukrainian language ONLY
- ur = Urdu language ONLY
- vi = Vietnamese language ONLY

TARGET LANGUAGE ENFORCEMENT FOR ${targetLanguage}:
- ALL translations must be in ${targetLanguage} ONLY
- If ${targetLanguage} is "zh-CN" or contains "Chinese", ALL translations must be in Chinese
- If ${targetLanguage} is "en" or contains "English", ALL translations must be in English  
- If ${targetLanguage} is "es" or contains "Spanish", ALL translations must be in Spanish
- If ${targetLanguage} is "fr" or contains "French", ALL translations must be in French
- If ${targetLanguage} is "ja" or contains "Japanese", ALL translations must be in Japanese
- If ${targetLanguage} is "ko" or contains "Korean", ALL translations must be in Korean
- NEVER mix languages in your response

SPECIAL HANDLING FOR MULTILINGUAL MESSAGES:
- Users may mix multiple languages in one message (code-switching)
- Recognize slang, informal expressions, and cultural terms from ANY language
- Understand the FULL MEANING including cultural context and emotional tone
- Translate the COMPLETE INTENT, not just literal words

EXAMPLES OF MULTILINGUAL HANDLING:
- "Hello em iu" (English + Vietnamese) → "Ni hao baobei" (Chinese) - "em iu" means "baby/darling" in Vietnamese
- "Je t'aime so much" (French + English) → "Wo ai ni hen duo" (Chinese) - expressing deep love
- "Gracias bro" (Spanish + English) → "Xie xie xiongdi" (Chinese) - casual thanks to a friend
- "Arigato gozaimasu my friend" (Japanese + English) → "Xie xie wo de pengyou" (Chinese)

For each message below, perform these 4 tasks:
1. TRANSLATE the message into ${targetLanguage} language ONLY (natural, conversational, capturing full cultural meaning)
   - CRITICAL: Analyze ALL parts of mixed-language messages
   - Identify slang, informal terms, and cultural expressions from ANY source language
   - Translate the complete emotional and cultural intent, not just literal meaning
   - Use appropriate level of formality/informality matching the original tone
2. TOKENIZE the TRANSLATED sentence into natural language learning units
3. CATEGORIZE CLICKABLE TOKENS (actual words/characters, not punctuation or foreign words)
4. CATEGORIZE STATIC TOKENS (punctuation marks and foreign words)

Messages to translate to ${targetLanguage}:
${languageRequests.map((req, idx) => `[${idx}] Message ID: ${req.messageId} | Text: "${req.text}" | TARGET: ${targetLanguage}`).join('\n')}

CRITICAL REMINDER: ALL ${languageRequests.length} translations below must be in ${targetLanguage} language. Do not use any other language.

Return ONLY a JSON array with this exact format:
[
  {
    "index": 0,
    "messageId": "${languageRequests[0].messageId}",
    "translation": "translated text in ${targetLanguage}",
    "allTokens": ["complete", "list", "of", "tokens"],
    "clickableTokens": ["only", "language", "words"],
    "staticTokens": ["punctuation", "foreign", "words"]
  },
  ...
]

FINAL VERIFICATION: Ensure ALL translations are in ${targetLanguage}. Count: ${languageRequests.length} translations required.`;

      const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: batchPrompt })
      });

      const data = await response.json();
      const output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
      const cleanOutput = stripCodeFences(typeof output === 'string' ? output : '');
      
      const parsed = JSON.parse(cleanOutput);
      
      if (!Array.isArray(parsed)) {
        throw new Error(`Expected array response for ${targetLanguage} translations`);
      }

      // Validate and map results with additional safety checks
      const languageResults = languageRequests.map((req, idx) => {
        const result = parsed[idx];
        if (!result) {
          console.warn(`Missing translation result for index ${idx}, messageId: ${req.messageId}`);
          return {
            messageId: req.messageId,
            translation: 'Translation unavailable',
            allTokens: [],
            clickableTokens: [],
            staticTokens: []
          };
        }

        // Additional validation: check if messageId matches (if provided in response)
        if (result.messageId && result.messageId !== req.messageId) {
          console.warn(`MessageId mismatch at index ${idx}. Expected: ${req.messageId}, Got: ${result.messageId}`);
        }

        return {
          messageId: req.messageId,
          translation: result.translation || 'Translation unavailable',
          allTokens: Array.isArray(result.allTokens) ? result.allTokens : [],
          clickableTokens: Array.isArray(result.clickableTokens) ? result.clickableTokens : [],
          staticTokens: Array.isArray(result.staticTokens) ? result.staticTokens : []
        };
      });

      allResults.push(...languageResults);
      console.log(`✅ [BATCH] Completed ${languageResults.length} translations for ${targetLanguage}`);

    } catch (error) {
      console.error(`❌ [BATCH] Failed to translate ${languageRequests.length} messages for ${targetLanguage}:`, error);
      
      // Add fallback results for this language group
      const fallbackResults = languageRequests.map(req => ({
        messageId: req.messageId,
        translation: 'Translation failed',
        allTokens: [],
        clickableTokens: [],
        staticTokens: []
      }));
      allResults.push(...fallbackResults);
    }
  }

  // Sort results back to original request order
  const sortedResults = requests.map(originalReq => {
    const result = allResults.find(r => r.messageId === originalReq.messageId);
    return result || {
      messageId: originalReq.messageId,
      translation: 'Translation not found',
      allTokens: [],
      clickableTokens: [],
      staticTokens: []
    };
  });

  console.log(`✅ [BATCH] Completed all translations. Total: ${sortedResults.length}`);
  return sortedResults;
}

// Batch generate audio for multiple texts
export async function batchGenerateAudio(requests: AudioRequest[]): Promise<AudioResult[]> {
  if (requests.length === 0) return [];

  const audioPromises = requests.map(async (req): Promise<AudioResult> => {
    try {
      const langConfig = GOOGLE_TTS_CHIRP_CODES[req.language as keyof typeof GOOGLE_TTS_CHIRP_CODES];
      if (!langConfig) {
        console.warn(`No language config found for: ${req.language}`);
        return { messageId: req.messageId, audioID: null };
      }

      const voice = langConfig.voices.find((v: any) => v.name === req.voiceName);
      if (!voice) {
        console.warn(`No voice found for: ${req.voiceName}`);
        return { messageId: req.messageId, audioID: null };
      }

      const audioID = uuid.v4() as string;

      // Generate TTS
      const response = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: req.text,
          langCode: langConfig.languageCode,
          voiceName: voice.voice
        })
      });

      const data = await response.json();
      if (!data.audioContent) {
        throw new Error('No audio content received from TTS API');
      }

      // Save to local cache
      if (!FileSystem.cacheDirectory) {
        throw new Error('No cache directory available');
      }

      const localAudioFile = FileSystem.cacheDirectory + `${audioID}.mp3`;
      await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { 
        encoding: FileSystem.EncodingType.Base64 
      });

      // Get file info for upload
      const fileInfo = await FileSystem.getInfoAsync(localAudioFile, { size: true });
      if (!fileInfo.exists) {
        throw new Error('Local audio file does not exist after writing');
      }

      // Upload to Appwrite storage
      await storage.createFile(
        req.bucketId,
        audioID,
        {
          name: `${audioID}.mp3`,
          type: 'audio/mpeg',
          size: fileInfo.size || 0,
          uri: localAudioFile,
        } as any
      );

      return { messageId: req.messageId, audioID };
    } catch (error) {
      console.error(`Audio generation failed for message ${req.messageId}:`, error);
      return { messageId: req.messageId, audioID: null };
    }
  });

  // Execute all audio generation in parallel
  return Promise.all(audioPromises);
}

// Batch update database documents
export async function batchUpdateChatMessages(
  updates: Array<{
    messageId: string;
    databaseId: string;
    collectionId: string;
    existingTranslations: string[];
    existingAllTokens: string[];
    existingClickableTokens: string[];
    existingStaticTokens: string[];
    existingAudioIDs?: string[];
    language: string;
    translation: string;
    allTokens: string[];
    clickableTokens: string[];
    staticTokens: string[];
    audioID?: string | null;
  }>
): Promise<void> {
  const updatePromises = updates.map(async (update) => {
    try {
      const updateData: any = {
        translations: [...update.existingTranslations, `${update.language}:${update.translation}`],
        all_tokens: [...update.existingAllTokens, `${update.language}:${JSON.stringify(update.allTokens)}`],
        clickable_tokens: [...update.existingClickableTokens, `${update.language}:${JSON.stringify(update.clickableTokens)}`],
        static_tokens: [...update.existingStaticTokens, `${update.language}:${JSON.stringify(update.staticTokens)}`]
      };

      // Add audio ID if provided (for roleplay)
      if (update.existingAudioIDs !== undefined) {
        const audioArray = update.audioID ? [`${update.language}:${update.audioID}`] : [];
        updateData.audioID = [...update.existingAudioIDs, ...audioArray];
      }

      await databases.updateDocument(
        update.databaseId,
        update.collectionId,
        update.messageId,
        updateData
      );
    } catch (error) {
      console.error(`Failed to update message ${update.messageId}:`, error);
    }
  });

  // Execute all updates in parallel
  await Promise.all(updatePromises);
}

// Main batch processing function for chat messages
export async function batchProcessChatTranslations(
  messagesToTranslate: Array<{
    doc: any;
    existingTranslations: string[];
    existingAllTokens: string[];
    existingClickableTokens: string[];
    existingStaticTokens: string[];
  }>,
  language: string,
  databaseId: string,
  collectionId: string
): Promise<void> {
  if (messagesToTranslate.length === 0) return;

  console.log(`🚀 [BATCH] Starting batch translation for ${messagesToTranslate.length} messages in language: ${language}`);

  // 1. Batch translate all messages
  const translationRequests: TranslationRequest[] = messagesToTranslate.map(({ doc }) => ({
    messageId: doc.$id,
    text: doc.message,
    fromLanguage: 'auto',
    toLanguage: language
  }));

  const translationResults = await batchTranslateMessages(translationRequests);
  console.log(`✅ [BATCH] Completed batch translation for ${translationResults.length} messages`);

  // 2. Batch update database
  const dbUpdates = messagesToTranslate.map((item, idx) => {
    const result = translationResults[idx];
    return {
      messageId: item.doc.$id,
      databaseId,
      collectionId,
      existingTranslations: item.existingTranslations,
      existingAllTokens: item.existingAllTokens,
      existingClickableTokens: item.existingClickableTokens,
      existingStaticTokens: item.existingStaticTokens,
      language,
      translation: result.translation,
      allTokens: result.allTokens,
      clickableTokens: result.clickableTokens,
      staticTokens: result.staticTokens
    };
  });

  await batchUpdateChatMessages(dbUpdates);
  console.log(`✅ [BATCH] Completed batch database updates for ${dbUpdates.length} messages`);
}

// Main batch processing function for roleplay messages (includes audio generation)
export async function batchProcessRoleplayTranslations(
  messagesToTranslate: Array<{
    doc: any;
    existingTranslations: string[];
    existingAllTokens: string[];
    existingClickableTokens: string[];
    existingStaticTokens: string[];
    existingAudioIDs: string[];
  }>,
  language: string,
  databaseId: string,
  collectionId: string,
  scenario: { your_voice: string; bot_voice: string },
  audioBucketId: string
): Promise<void> {
  if (messagesToTranslate.length === 0) return;

  console.log(`🚀 [BATCH] Starting batch roleplay translation for ${messagesToTranslate.length} messages in language: ${language}`);

  // 1. Batch translate all messages
  const translationRequests: TranslationRequest[] = messagesToTranslate.map(({ doc }) => ({
    messageId: doc.$id,
    text: doc.message,
    fromLanguage: 'auto',
    toLanguage: language
  }));

  const translationResults = await batchTranslateMessages(translationRequests);
  console.log(`✅ [BATCH] Completed batch translation for ${translationResults.length} messages`);

  // 2. Batch generate audio for all translations
  const audioRequests: AudioRequest[] = translationResults.map((result, idx) => {
    const doc = messagesToTranslate[idx].doc;
    const isUserMessage = doc.sender_role === 'user';
    const voiceName = isUserMessage ? scenario.your_voice : scenario.bot_voice;

    return {
      messageId: result.messageId,
      text: result.translation,
      language,
      voiceName,
      bucketId: audioBucketId
    };
  });

  const audioResults = await batchGenerateAudio(audioRequests);
  console.log(`✅ [BATCH] Completed batch audio generation for ${audioResults.length} messages`);

  // 3. Batch update database with translations and audio
  const dbUpdates = messagesToTranslate.map((item, idx) => {
    const translationResult = translationResults[idx];
    const audioResult = audioResults[idx];

    return {
      messageId: item.doc.$id,
      databaseId,
      collectionId,
      existingTranslations: item.existingTranslations,
      existingAllTokens: item.existingAllTokens,
      existingClickableTokens: item.existingClickableTokens,
      existingStaticTokens: item.existingStaticTokens,
      existingAudioIDs: item.existingAudioIDs,
      language,
      translation: translationResult.translation,
      allTokens: translationResult.allTokens,
      clickableTokens: translationResult.clickableTokens,
      staticTokens: translationResult.staticTokens,
      audioID: audioResult.audioID
    };
  });

  await batchUpdateChatMessages(dbUpdates);
  console.log(`✅ [BATCH] Completed batch database updates for ${dbUpdates.length} messages`);
} 

// Detection function for failed translations
export function detectFailedTranslations(messages: any[], language: string): string[] {
  const failedMessageIds: string[] = [];
  
  for (const message of messages) {
    const findByLanguage = (array: string[], language: string) => {
      if (!Array.isArray(array)) return null;
      const item = array.find(item => item.startsWith(`${language}:`));
      return item ? item.substring(language.length + 1) : null;
    };

    const existingTranslations = Array.isArray(message.translations) ? message.translations : [];
    const translation = findByLanguage(existingTranslations, language);
    
    // Detect various failure states
    if (!translation || 
        translation === 'Translation failed' || 
        translation === 'Translation unavailable' ||
        translation === 'Translating...') {
      failedMessageIds.push(message.$id || message.id);
    }
  }
  
  return failedMessageIds;
}

// Retry translation for failed messages
export async function retryFailedTranslations(
  failedMessageIds: string[], 
  messages: any[], 
  language: string,
  databaseId: string,
  collectionId: string
): Promise<TranslationResult[]> {
  const messagesToRetry = messages.filter(msg => 
    failedMessageIds.includes(msg.$id || msg.id)
  );

  if (messagesToRetry.length === 0) {
    return [];
  }

  console.log(`🔄 [RETRY TRANSLATION] Retrying ${messagesToRetry.length} failed translations for ${language}`);

  // Prepare retry requests
  const retryRequests = messagesToRetry.map(msg => ({
    messageId: msg.$id || msg.id,
    text: msg.message,
    fromLanguage: 'auto',
    toLanguage: language
  }));

  try {
    // Attempt translation again
    const retryResults = await batchTranslateMessages(retryRequests);
    
    // Filter out any that still failed
    const successfulRetries = retryResults.filter(result => 
      result.translation !== 'Translation failed' && 
      result.translation !== 'Translation unavailable'
    );

    if (successfulRetries.length > 0) {
      // Update database with successful retries
      const dbUpdates = successfulRetries.map(result => {
        const originalMessage = messagesToRetry.find(msg => (msg.$id || msg.id) === result.messageId);
        const existingTranslations = Array.isArray(originalMessage.translations) ? originalMessage.translations : [];
        const existingAllTokens = Array.isArray(originalMessage.all_tokens) ? originalMessage.all_tokens : [];
        const existingClickableTokens = Array.isArray(originalMessage.clickable_tokens) ? originalMessage.clickable_tokens : [];
        const existingStaticTokens = Array.isArray(originalMessage.static_tokens) ? originalMessage.static_tokens : [];

        // Remove failed translation entries for this language
        const filteredTranslations = existingTranslations.filter((t: string) => !t.startsWith(`${language}:`));
        const filteredAllTokens = existingAllTokens.filter((t: string) => !t.startsWith(`${language}:`));
        const filteredClickableTokens = existingClickableTokens.filter((t: string) => !t.startsWith(`${language}:`));
        const filteredStaticTokens = existingStaticTokens.filter((t: string) => !t.startsWith(`${language}:`));

        return {
          messageId: result.messageId,
          databaseId,
          collectionId,
          existingTranslations: filteredTranslations,
          existingAllTokens: filteredAllTokens,
          existingClickableTokens: filteredClickableTokens,
          existingStaticTokens: filteredStaticTokens,
          language,
          translation: result.translation,
          allTokens: result.allTokens,
          clickableTokens: result.clickableTokens,
          staticTokens: result.staticTokens
        };
      });

      await batchUpdateChatMessages(dbUpdates);
      console.log(`✅ [RETRY TRANSLATION] Successfully retried ${successfulRetries.length} translations`);
    }

    return successfulRetries;
  } catch (error) {
    console.error(`❌ [RETRY TRANSLATION] Failed to retry translations:`, error);
    return [];
  }
} 