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

  // Create a single prompt for all translations
  const batchPrompt = `You are a multilingual expert language assistant. Please translate and tokenize multiple messages at once.

For each message below, perform these 4 tasks:
1. TRANSLATE the message into the target language (natural, conversational)
2. TOKENIZE the TRANSLATED sentence into natural language learning units
3. CATEGORIZE CLICKABLE TOKENS (actual words/characters, not punctuation or foreign words)
4. CATEGORIZE STATIC TOKENS (punctuation marks and foreign words)

Input messages:
${requests.map((req, idx) => `[${idx}] From ${req.fromLanguage} to ${req.toLanguage}: "${req.text}"`).join('\n')}

Return ONLY a JSON array with this exact format:
[
  {
    "index": 0,
    "translation": "translated text here",
    "allTokens": ["complete", "list", "of", "tokens"],
    "clickableTokens": ["only", "language", "words"],
    "staticTokens": ["punctuation", "foreign", "words"]
  },
  ...
]`;

  try {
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
      throw new Error('Expected array response from batch translation');
    }

    // Map results back to messageIds
    return requests.map((req, idx) => {
      const result = parsed[idx];
      if (!result) {
        return {
          messageId: req.messageId,
          translation: 'Translation unavailable',
          allTokens: [],
          clickableTokens: [],
          staticTokens: []
        };
      }

      return {
        messageId: req.messageId,
        translation: result.translation || 'Translation unavailable',
        allTokens: Array.isArray(result.allTokens) ? result.allTokens : [],
        clickableTokens: Array.isArray(result.clickableTokens) ? result.clickableTokens : [],
        staticTokens: Array.isArray(result.staticTokens) ? result.staticTokens : []
      };
    });
  } catch (error) {
    console.error('Batch translation failed:', error);
    // Return fallback results for all messages
    return requests.map(req => ({
      messageId: req.messageId,
      translation: 'Translation failed',
      allTokens: [],
      clickableTokens: [],
      staticTokens: []
    }));
  }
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