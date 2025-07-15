import SecondaryHeader from '@/components/secondaryHeader';
import CustomAlert from '@/components/ui/CustomAlert';
import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { account, fetchWithJwt, generateTranslateTTSAudio, getTranslateEntries, saveTranslateToAppwrite, storage, updateTranslateSaved } from '@/lib/appwrite';
import { Course, fetchCourse } from '@/lib/queries';
import { retryConfig, withRetry } from '@/utils/retryUtils';
import { SmartTokenizedText } from '@/utils/smartToken';
import { useQuery } from '@tanstack/react-query';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system';
import { useRouter } from 'expo-router';
import { ArrowUpDown, Bookmark, Copy, RotateCcw, Trash2, Volume2 } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, FlatList, Image, LayoutChangeEvent, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView, PanGestureHandler, State } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';
const APPWRITE_TRANSLATE_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_TRANSLATE_AUDIO_BUCKET_ID;

// Helper function to strip code fences from LLM output
function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
}

// Helper function to pick a random voice label for a language (like "Charon", "Zephyr")
function pickRandomVoiceLabel(language: string): string {
  const config = GOOGLE_TTS_CHIRP_CODES[language as keyof typeof GOOGLE_TTS_CHIRP_CODES];
  if (!config || !config.voices?.length) {
    // Fallback to English if language not supported
    const enConfig = GOOGLE_TTS_CHIRP_CODES['en'];
    const randomIndex = Math.floor(Math.random() * enConfig.voices.length);
    return enConfig.voices[randomIndex].name; // Return just the name/label
  }
  const randomIndex = Math.floor(Math.random() * config.voices.length);
  return config.voices[randomIndex].name; // Return just the name/label
}

// Translation function for any language to target language with proper token categorization
async function translateAndTokenize(message: string, targetLanguage: string): Promise<{ 
  translation: string; 
  allTokens: string[]; 
  clickableTokens: string[]; 
  staticTokens: string[] 
}> {
  return withRetry(async () => {
    const prompt = `You are a multilingual expert language assistant. 

IMPORTANT LANGUAGE MAPPING - Translate to the specified target language only:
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

Given the following message, please perform these 4 tasks:

1. TRANSLATE the message into ${targetLanguage} language (natural, conversational, appropriate for translation purposes)

2. TOKENIZE the TRANSLATED sentence into the most natural language learning units:
   - For Chinese (zh-CN): Split into characters and meaningful units like ["我", "每天", "吃", "一个", "苹果", "！"]
   - For Japanese (ja): Split into meaningful units including hiragana, katakana, kanji like ["私", "は", "学生", "です", "。"]
   - For Arabic (ar): Split into meaningful words respecting RTL like ["أنا", "أحب", "القراءة", "。"]
   - For other languages: Split into meaningful words/tokens like ["I", "love", "reading", "books", "!"]

3. CATEGORIZE CLICKABLE TOKENS: From the tokenized translation, identify tokens that are:
   - NOT punctuation marks (like ！？。，;:()[]{}""''...)
   - ARE actual words/characters that belong to the target language
   - Examples for Chinese: "我喜欢看Netflix！" → clickable: ["我", "喜欢", "看"] (Netflix is foreign, ！ is punctuation)
   - Examples for English: "I love café music!" → clickable: ["I", "love", "café", "music"] (! is punctuation)

4. CATEGORIZE STATIC TOKENS: From the tokenized translation, identify tokens that are:
   - Punctuation marks (！？。，;:()[]{}""''...)
   - Foreign words/names that don't belong to the target language
   - Examples: ["Netflix", "！", "?", "McDonald's", "。"]

Return ONLY a JSON object in this exact format:
{
  "translation": "translated text here",
  "allTokens": ["complete", "list", "of", "all", "tokens", "！"],
  "clickableTokens": ["only", "language", "words", "here"],
  "staticTokens": ["punctuation", "！", "foreign", "words"]
}

IMPORTANT: allTokens = clickableTokens + staticTokens (combined in original order)

Original message: "${message}"
Target language: ${targetLanguage}`;

    const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });

    const data = await response.json();
    const output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
    const cleanOutput = stripCodeFences(typeof output === 'string' ? output : '');
    
    const parsed = JSON.parse(cleanOutput);
    
    return {
      translation: parsed.translation || 'Translation unavailable',
      allTokens: Array.isArray(parsed.allTokens) ? parsed.allTokens : [],
      clickableTokens: Array.isArray(parsed.clickableTokens) ? parsed.clickableTokens : [],
      staticTokens: Array.isArray(parsed.staticTokens) ? parsed.staticTokens : []
    };
  }, retryConfig.translation).catch(error => {
    console.error('Translation failed after retries:', error);
    return {
      translation: 'Translation unavailable',
      allTokens: [],
      clickableTokens: [],
      staticTokens: []
    };
  });
}

interface Translation {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  timestamp: string;
  allTokens?: string[];
  clickableTokens?: string[];
  staticTokens?: string[];
  audioID?: string; // Parsed from database array for current language
  voice?: string; // Voice label like "Charon", "Zephyr"
  saved?: boolean;
  docId?: string; // Appwrite document ID for database operations
}

// Separate component for saved phrase items to handle state properly
const SavedPhraseItem = ({ 
  item, 
  onDelete, 
  onAudioPress, 
  audioStatus, 
  audioLoading, 
  playingAudioId 
}: { 
  item: Translation; 
  onDelete: (phrase: Translation) => void; 
  onAudioPress: (text: string, language: string, audioId?: string) => void;
  audioStatus: any;
  audioLoading: boolean;
  playingAudioId: string | null;
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const [isRevealed, setIsRevealed] = useState(false);
  
  // Get language info for flags
  const allLanguages = [...NATIVE_LANGUAGES, ...LEARN_LANGUAGES];
  const sourceLang = allLanguages.find(l => l.code === item.sourceLanguage);
  const targetLang = allLanguages.find(l => l.code === item.targetLanguage);

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    { useNativeDriver: true }
  );

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.state === State.END) {
      const { translationX, velocityX } = event.nativeEvent;
      
      // Only handle horizontal swipes with significant movement or velocity
      if (Math.abs(translationX) > 20 || Math.abs(velocityX) > 500) {
        if (translationX < -80 || velocityX < -500) {
          // Swipe left to reveal delete button
          setIsRevealed(true);
          Animated.spring(translateX, {
            toValue: -80,
            useNativeDriver: true,
          }).start();
        } else if ((translationX > 20 || velocityX > 500) && isRevealed) {
          // Swipe right to hide delete button
          setIsRevealed(false);
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        } else {
          // Snap back to current state
          Animated.spring(translateX, {
            toValue: isRevealed ? -80 : 0,
            useNativeDriver: true,
          }).start();
        }
      } else {
        // Snap back to current state for small movements
        Animated.spring(translateX, {
          toValue: isRevealed ? -80 : 0,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  const isPlaying = playingAudioId === item.audioID;

  return (
    <View style={{ position: 'relative', marginHorizontal: 16, marginVertical: 4 }}>
      {/* Delete button background */}
      {isRevealed && (
        <View className="absolute right-1 top-0 bottom-0 w-20 bg-red-500 rounded-xl justify-center items-center z-10 ml-0.5">
          <TouchableOpacity
            onPress={() => onDelete(item)}
            className="w-full h-full justify-center items-center"
            style={{ height: '100%' }}
          >
            <Trash2 size={24} color="white" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      )}

      {/* Main content */}
      <PanGestureHandler
        onGestureEvent={onGestureEvent}
        onHandlerStateChange={onHandlerStateChange}
        activeOffsetX={[-10, 10]}
        failOffsetY={[-5, 5]}
      >
        <Animated.View 
          style={{ 
            transform: [{ translateX }], 
            backgroundColor: 'white',
            borderRadius: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
            elevation: 2,
            zIndex: 2,
            minHeight: 80
          }}
        >
          <View style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontFamily: 'Inter-Regular', color: '#111827', marginBottom: 4 }}>
                  {item.sourceText}
                </Text>
                <Text style={{ fontSize: 14, fontFamily: 'Inter-Regular', color: '#6b7280', fontStyle: 'italic' }}>
                  {item.translatedText}
                </Text>
              </View>
              {/* Voice button */}
              <TouchableOpacity
                onPress={() => onAudioPress(item.translatedText, item.targetLanguage, item.audioID)}
                style={{
                  padding: 8,
                  backgroundColor: isPlaying ? '#ede9fe' : '#f9fafb',
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: isPlaying ? '#6366f1' : '#e5e7eb',
                }}
                disabled={audioLoading}
                accessible={true}
                accessibilityLabel="Play pronunciation"
              >
                {audioLoading && isPlaying ? (
                  <ActivityIndicator size="small" color="#6b7280" />
                ) : (
                  <Volume2 
                    size={20} 
                    color={isPlaying ? "#4f46e5" : "#6b7280"} 
                    strokeWidth={2} 
                  />
                )}
              </TouchableOpacity>
            </View>
            {/* Language flags */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Image 
                source={{ uri: sourceLang?.flag }} 
                style={{ width: 20, height: 20, borderRadius: 10, marginRight: 4 }}
              />
              <ArrowUpDown size={12} color="#6b7280" strokeWidth={2} style={{ marginRight: 8 }} />
              <Image 
                source={{ uri: targetLang?.flag }} 
                style={{ width: 20, height: 20, borderRadius: 10, marginRight: 4 }}
              />
            </View>
          </View>
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
};

export default function TranslateScreen() {
  const router = useRouter();
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course: Course = courseRaw || {};
  
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [recentTranslations, setRecentTranslations] = useState<Translation[]>([]);
  const [currentTokens, setCurrentTokens] = useState<{
    allTokens: string[];
    clickableTokens: string[];
    staticTokens: string[];
  } | null>(null);
  const [userId, setUserId] = useState<string>('');
  
  // Audio playback state
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [audioUris, setAudioUris] = useState<{ [key: string]: string }>({});
  const [audioLoading, setAudioLoading] = useState(false);
  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);
  
  // Language switching state - start with current_instruct -> current_learn
  const [isSwapped, setIsSwapped] = useState(false);
  
  // Get current languages from user settings
  const current_instruct = course.current_instruct || 'en';
  const current_learn = course.current_learn || 'zh-CN';
  
  // Determine source and target languages based on swap state
  const sourceLanguage = isSwapped ? current_learn : current_instruct;
  const targetLanguage = isSwapped ? current_instruct : current_learn;
  
  // Get language info from both constants
  const getAllLanguages = () => [...NATIVE_LANGUAGES, ...LEARN_LANGUAGES];
  const allLanguages = getAllLanguages();
  
  const sourceLang = allLanguages.find(l => l.code === sourceLanguage);
  const targetLang = allLanguages.find(l => l.code === targetLanguage);

  // Load user ID on component mount
  useEffect(() => {
    const loadUserId = async () => {
      try {
        const user = await account.get();
        setUserId(user.$id);
      } catch (error) {
        console.error('Failed to load user ID:', error);
        setUserId('');
      }
    };
    loadUserId();
  }, []);

  // Load recent translations when user is loaded OR when target language changes
  useEffect(() => {
    if (userId) {
      loadRecentTranslations();
    }
  }, [userId, targetLanguage]); // Added targetLanguage dependency

  // Clear text fields when language combination changes
  useEffect(() => {
    setSourceText('');
    setTranslatedText('');
    setCurrentTokens(null);
    setPlayingAudioId(null);
  }, [sourceLanguage, targetLanguage]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      Object.values(audioUris).forEach(uri => {
        if (uri.startsWith(FileSystem.cacheDirectory || '')) {
          FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {});
        }
      });
    };
  }, [audioUris]);

  // Monitor audio status to reset playing state when audio finishes
  useEffect(() => {
    if (playingAudioId && status && status.isLoaded && !status.playing) {
      // Audio has finished playing
      const timer = setTimeout(() => {
        setPlayingAudioId(null);
      }, 100); // Small delay to ensure status is stable
      
      return () => clearTimeout(timer);
    }
  }, [status?.playing, status?.isLoaded, playingAudioId]);

  const loadRecentTranslations = async () => {
    if (!userId) return;

    try {
      const docs = await getTranslateEntries({ creator: userId, limit: 5 });
      
      // Helper function to find tokens by language code (same as roleplay/chat)
      const findByLanguage = (array: string[], language: string): string => {
        if (!array || !Array.isArray(array)) return '';
        const item = array.find(t => t.startsWith(`${language}:`));
        return item ? item.substring(language.length + 1) : '';
      };

      const translationsToProcess: any[] = []; // For background translation
      const translations: Translation[] = docs.map(doc => {
        const translateMessageArray = doc.translate_message || [];
        
        // Get all available translations for this document
        const availableTranslations: { [lang: string]: string } = {};
        translateMessageArray.forEach((item: string) => {
          const [lang, ...textParts] = item.split(':');
          availableTranslations[lang] = textParts.join(':');
        });
        
        // Determine the correct source and target based on current language direction
        let actualSourceText = doc.original_message;
        let actualSourceLanguage = sourceLanguage;
        let actualTargetLanguage = targetLanguage;
        let translatedText = '';
        
        // Logic to determine what to display:
        // 1. If we're translating TO current_instruct, show the learning language as source
        // 2. If we're translating TO current_learn, show the instruction language as source
        // 3. Handle edge cases for other languages
        
        if (targetLanguage === current_instruct) {
          // Translating TO instruction language - check if we have a translation in the learning language
          if (availableTranslations[current_learn]) {
            // Show learning language text as source, instruction language as target
            actualSourceText = availableTranslations[current_learn];
            actualSourceLanguage = current_learn;
            actualTargetLanguage = current_instruct;
            // Look for instruction language translation, if not found use original message
            translatedText = availableTranslations[current_instruct] || doc.original_message;
          } else {
            // Fall back to trying to translate the original message to instruction language
            actualSourceText = doc.original_message;
            actualSourceLanguage = 'auto'; // We don't know the original language
            actualTargetLanguage = current_instruct;
            translatedText = availableTranslations[current_instruct] || '';
          }
        } else if (targetLanguage === current_learn) {
          // Translating TO learning language - show instruction language as source
          actualSourceText = doc.original_message;
          actualSourceLanguage = current_instruct;
          actualTargetLanguage = current_learn;
          translatedText = availableTranslations[current_learn] || '';
        } else {
          // Translating to some other language
          actualSourceText = doc.original_message;
          actualSourceLanguage = 'auto';
          actualTargetLanguage = targetLanguage;
          translatedText = availableTranslations[targetLanguage] || '';
        }

        // Parse token arrays for the target language
        const allTokensStr = findByLanguage(doc.all_tokens || [], actualTargetLanguage);
        const clickableTokensStr = findByLanguage(doc.clickable_tokens || [], actualTargetLanguage);
        const staticTokensStr = findByLanguage(doc.static_tokens || [], actualTargetLanguage);
        
        // Parse audioID array - look for audio in the learning language
        const audioIDArray = doc.audioID || [];
        let audioIDStr = '';
        
        // Audio is always generated for the learning language, so look for it there first
        if (actualTargetLanguage === current_learn) {
          // If target is learning language, audio should be saved with learning language prefix
          audioIDStr = findByLanguage(audioIDArray, current_learn);
        } else if (actualSourceLanguage === current_learn) {
          // If source is learning language, audio should be saved with learning language prefix
          audioIDStr = findByLanguage(audioIDArray, current_learn);
        } else {
          // Fallback: look in target language (for backwards compatibility)
          audioIDStr = findByLanguage(audioIDArray, actualTargetLanguage);
        }

        let allTokens: string[] = [];
        let clickableTokens: string[] = [];
        let staticTokens: string[] = [];

        try {
          if (allTokensStr) allTokens = JSON.parse(allTokensStr);
          if (clickableTokensStr) clickableTokens = JSON.parse(clickableTokensStr);
          if (staticTokensStr) staticTokens = JSON.parse(staticTokensStr);
        } catch (parseError) {
          console.error('Failed to parse tokens:', parseError);
        }

        // Check if translation exists for current target language
        const hasTranslation = !!translatedText;
        
        // If no translation exists, queue for background translation
        if (!hasTranslation) {
          translationsToProcess.push({
            ...doc,
            actualSourceText,
            actualTargetLanguage
          });
        }

        return {
          id: doc.$id,
          sourceText: actualSourceText,
          translatedText: hasTranslation ? translatedText : 'Translating...',
          sourceLanguage: actualSourceLanguage,
          targetLanguage: actualTargetLanguage,
          timestamp: new Date(doc.$createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          allTokens,
          clickableTokens,
          staticTokens,
          audioID: audioIDStr,
          voice: doc.voice,
          saved: doc.saved || false,
          docId: doc.$id
        };
      });
      
      setRecentTranslations(translations);

      // Process missing translations in background
      if (translationsToProcess.length > 0) {
        console.log(`Found ${translationsToProcess.length} translations to process for ${targetLanguage}`);
        for (const doc of translationsToProcess) {
          translateTranslationInBackground(doc, doc.actualTargetLanguage);
        }
      }
    } catch (error) {
      console.error('Failed to load recent translations:', error);
    }
  };

  // Background translation function for when user switches languages
  const translateTranslationInBackground = async (doc: any, newTargetLanguage: string) => {
    try {
      // Use the actual source text if provided, otherwise fall back to original_message
      const sourceTextToTranslate = doc.actualSourceText || doc.original_message;
      console.log(`Generating translation for ${newTargetLanguage} from source: ${sourceTextToTranslate}`);
      
      const result = await translateAndTokenize(sourceTextToTranslate, newTargetLanguage);
      
      // Generate random voice for new language
      const randomVoice = pickRandomVoiceLabel(newTargetLanguage);
      
      // Generate TTS audio for the new translation
      let audioID = '';
      try {
        audioID = await generateTranslateTTSAudio(result.translation, newTargetLanguage, randomVoice);
        console.log('Generated TTS audio for background translation:', audioID);
      } catch (audioError) {
        console.error('TTS generation failed for background translation:', audioError);
      }

      // Update the document with new language translation
      const { databases, APPWRITE_RESOURCE_DATABASE_ID, APPWRITE_TRANSLATE_COLLECTION_ID } = await import('@/lib/appwrite');
      
      // Get the current document to append the new language translation
      const currentDoc = await databases.getDocument(
        APPWRITE_RESOURCE_DATABASE_ID,
        APPWRITE_TRANSLATE_COLLECTION_ID,
        doc.$id
      );

      // Update arrays with new language data
      const existingTranslateMessage = currentDoc.translate_message || [];
      const existingAllTokens = currentDoc.all_tokens || [];
      const existingClickableTokens = currentDoc.clickable_tokens || [];
      const existingStaticTokens = currentDoc.static_tokens || [];
      const existingAudioIDs = currentDoc.audioID || [];

      const updatedTranslateMessage = [...existingTranslateMessage, `${newTargetLanguage}:${result.translation}`];
      const updatedAllTokens = [...existingAllTokens, `${newTargetLanguage}:${JSON.stringify(result.allTokens)}`];
      const updatedClickableTokens = [...existingClickableTokens, `${newTargetLanguage}:${JSON.stringify(result.clickableTokens)}`];
      const updatedStaticTokens = [...existingStaticTokens, `${newTargetLanguage}:${JSON.stringify(result.staticTokens)}`];
      const updatedAudioIDs = audioID ? [...existingAudioIDs, `${newTargetLanguage}:${audioID}`] : existingAudioIDs;

      await databases.updateDocument(
        APPWRITE_RESOURCE_DATABASE_ID,
        APPWRITE_TRANSLATE_COLLECTION_ID,
        doc.$id,
        {
          translate_message: updatedTranslateMessage,
          all_tokens: updatedAllTokens,
          clickable_tokens: updatedClickableTokens,
          static_tokens: updatedStaticTokens,
          voice: randomVoice,
          audioID: updatedAudioIDs
        }
      );

      console.log(`Background translation completed for ${newTargetLanguage}:`, result.translation);
      
      // Refresh the translations list to show the new translation
      loadRecentTranslations();
    } catch (error) {
      console.error('Failed to translate in background:', error);
    }
  };

  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
    onConfirm?: () => void;
    onCancel?: () => void;
  }>({
    title: '',
    text: '',
    type: 'info'
  });

  const handleBookmarkTranslation = async (translation: Translation) => {
    if (!translation.docId) return;

    try {
      const newSavedState = !translation.saved;
      await updateTranslateSaved({
        docId: translation.docId,
        saved: newSavedState
      });

      // Update local state
      setRecentTranslations(prev => 
        prev.map(t => 
          t.id === translation.id 
            ? { ...t, saved: newSavedState }
            : t
        )
      );

      console.log(`Translation ${newSavedState ? 'bookmarked' : 'unbookmarked'}`);
    } catch (error) {
      console.error('Failed to update bookmark status:', error);
      setAlertConfig({
        title: 'Bookmark Failed',
        text: 'Failed to update bookmark status',
        type: 'error'
      });
      setShowAlert(true);
    }
  };

  const handlePlayAudio = async (text: string, language: string, audioID?: string) => {
    try {
      if (audioLoading) return; // Prevent multiple simultaneous audio requests
      
      // For source text (no audioID), generate TTS on-the-fly
      if (!audioID) {
        if (language !== current_learn) {
          console.log('TTS only available for learning language');
          return;
        }
        
        setAudioLoading(true);
        try {
          const randomVoice = pickRandomVoiceLabel(language);
          const generatedAudioID = await generateTranslateTTSAudio(text, language, randomVoice);
          console.log('Generated on-the-fly TTS audio:', generatedAudioID);
          
          // Now play the generated audio
          if (generatedAudioID) {
            await handlePlayAudio(text, language, generatedAudioID);
          }
        } catch (ttsError) {
          console.error('Failed to generate TTS audio:', ttsError);
        } finally {
          setAudioLoading(false);
        }
        return;
      }
      
      if (!APPWRITE_TRANSLATE_AUDIO_BUCKET_ID) {
        console.log('Audio bucket not configured');
        return;
      }

      // Check if this audio is currently playing (toggle behavior)
      if (playingAudioId === audioID) {
        setPlayingAudioId(null);
        await player.pause();
        return;
      }

      setAudioLoading(true);
      setPlayingAudioId(audioID);

      // Check if audio is already cached locally
      let localAudioFile = audioUris[audioID];
      
      if (!localAudioFile) {
        // Download audio from storage
        localAudioFile = (FileSystem.cacheDirectory || '') + `${audioID}.mp3`;
        
        try {
          await withRetry(async () => {
            const fileUrl = storage.getFileView(APPWRITE_TRANSLATE_AUDIO_BUCKET_ID, audioID).toString();
            const downloadResult = await FileSystem.downloadAsync(fileUrl, localAudioFile);
            
            if (downloadResult.status !== 200) {
              throw new Error(`Download failed with status: ${downloadResult.status}`);
            }
            
            setAudioUris(prev => ({ ...prev, [audioID]: localAudioFile }));
          }, {
            maxAttempts: 3,
            delay: 1000,
            backoff: true,
            onRetry: (attempt: number, error: any) => {
              console.log(`🔄 [AUDIO RETRY] Download attempt ${attempt} failed:`, error);
            }
          });
        } catch (downloadError) {
          console.error('Failed to download audio after retries:', downloadError);
          setPlayingAudioId(null);
          setAudioLoading(false);
          return;
        }
      }

      // Play audio
      player.replace({ uri: localAudioFile });
      await player.play();

    } catch (error) {
      console.error('Failed to play audio:', error);
      setPlayingAudioId(null);
    } finally {
      setAudioLoading(false);
    }
  };

  const handleTranslate = async () => {
    if (!sourceText.trim()) {
      setAlertConfig({
        title: 'Missing Text',
        text: 'Please enter text to translate',
        type: 'warning'
      });
      setShowAlert(true);
      return;
    }

    if (sourceText.length > 500) {
      setAlertConfig({
        title: 'Text Too Long',
        text: 'Text is too long. Please keep it under 500 characters.',
        type: 'warning'
      });
      setShowAlert(true);
      return;
    }

    if (!userId) {
      setAlertConfig({
        title: 'Login Required',
        text: 'Please log in to use translation features',
        type: 'warning'
      });
      setShowAlert(true);
      return;
    }

    setIsTranslating(true);
    
    try {
      // Step 1: Translate and tokenize the text
      const { translation, allTokens, clickableTokens, staticTokens } = await translateAndTokenize(sourceText, targetLanguage);
      setTranslatedText(translation);
      setCurrentTokens({ allTokens, clickableTokens, staticTokens });

      // Step 2: Generate audio for the learning language (either source or target)
      let audioID = '';
      let randomVoice = '';
      let audioLanguage = ''; // Track which language the audio is for
      
      if (targetLanguage === current_learn) {
        // Translating TO learning language - generate audio for translation
        randomVoice = pickRandomVoiceLabel(targetLanguage);
        audioLanguage = targetLanguage;
        try {
          audioID = await generateTranslateTTSAudio(translation, targetLanguage, randomVoice);
          console.log('Generated TTS audio for target (learning language):', audioID);
        } catch (audioError) {
          console.error('TTS generation failed for target:', audioError);
        }
      } else if (sourceLanguage === current_learn) {
        // Translating FROM learning language - generate audio for source text
        randomVoice = pickRandomVoiceLabel(sourceLanguage);
        audioLanguage = sourceLanguage;
        try {
          audioID = await generateTranslateTTSAudio(sourceText, sourceLanguage, randomVoice);
          console.log('Generated TTS audio for source (learning language):', audioID);
        } catch (audioError) {
          console.error('TTS generation failed for source:', audioError);
        }
      }

      // Step 3: Prepare translation array in language:message format
      const translateMessage = [`${targetLanguage}:${translation}`];

      // Step 4: Save to database
      try {
        const savedDoc = await saveTranslateToAppwrite({
          originalMessage: sourceText,
          translateMessage,
          creator: userId,
          voice: randomVoice,
          audioID,
          allTokens,
          clickableTokens,
          staticTokens,
          targetLanguage: audioLanguage || targetLanguage, // Use audioLanguage for correct prefix
          saved: false
        });

        console.log('Translation saved to database:', savedDoc.$id);

        // Step 5: Add to recent translations with database info
        const newTranslation: Translation = {
          id: Date.now().toString(),
          sourceText,
          translatedText: translation,
          sourceLanguage,
          targetLanguage,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          allTokens,
          clickableTokens,
          staticTokens,
          audioID,
          voice: randomVoice,
          saved: false,
          docId: savedDoc.$id
        };

        setRecentTranslations(prev => [newTranslation, ...prev.slice(0, 4)]); // Keep last 5
        
      } catch (dbError) {
        console.error('Failed to save to database:', dbError);
        // Still show translation even if database save fails
        const newTranslation: Translation = {
          id: Date.now().toString(),
          sourceText,
          translatedText: translation,
          sourceLanguage,
          targetLanguage,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          allTokens,
          clickableTokens,
          staticTokens,
          audioID,
          voice: randomVoice,
          saved: false
        };

        setRecentTranslations(prev => [newTranslation, ...prev.slice(0, 4)]);
      }
      
    } catch (error) {
      console.error('Translation error:', error);
      setAlertConfig({
        title: 'Translation Failed',
        text: 'Failed to translate text. Please try again.',
        type: 'error'
      });
      setShowAlert(true);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSwapLanguages = () => {
    console.log('Before swap - sourceText:', sourceText, 'translatedText:', translatedText);
    
    // Just swap the languages - the useEffect will handle clearing the text fields
    setIsSwapped(!isSwapped);
    
    console.log('Language swapped - text fields will be cleared by useEffect');
  };

  const handleCopyText = async (text: string) => {
    await Clipboard.setStringAsync(text);
    setAlertConfig({
      title: 'Success',
      text: 'Text copied to clipboard',
      type: 'success'
    });
    setShowAlert(true);
  };

  const handleClearText = () => {
    setSourceText('');
    setTranslatedText('');
    setCurrentTokens(null);
  };

  const handleBackPress = () => {
    router.push('/(tabs)/');
  };

  // Helper function to check if a specific translation audio is playing
  const isTranslationPlaying = (translationText: string, targetLang: string): boolean => {
    if (!playingAudioId) return false;
    const translation = recentTranslations.find(t => 
      t.translatedText === translationText && 
      t.targetLanguage === targetLang && 
      t.audioID === playingAudioId
    );
    return !!translation;
  };

  // Add tab state and animations
  const [activeTab, setActiveTab] = useState<'translate' | 'saved'>('translate');
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
  const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
  const [tabPositions, setTabPositions] = useState<{ [key: string]: number }>({});

  // Measure tab layout
  const onTabLayout = (event: LayoutChangeEvent, tab: 'translate' | 'saved') => {
    const { width, x } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [tab]: width }));
    setTabPositions(prev => ({ ...prev, [tab]: x }));
  };

  // Handle tab change with animation
  const handleTabChange = (newTab: 'translate' | 'saved') => {
    // Animate the tab indicator
    Animated.spring(tabIndicatorAnim, {
      toValue: tabPositions[newTab] || 0,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Start fade out
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: newTab === 'translate' ? -20 : 20,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start(() => {
      setActiveTab(newTab);
      // Reset slide position for entrance animation
      slideAnim.setValue(newTab === 'translate' ? 20 : -20);
      // Start fade in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    });
  };

  const [savedTranslations, setSavedTranslations] = useState<Translation[]>([]);
  const [savedTranslationsLoading, setSavedTranslationsLoading] = useState(false);

  // Load saved translations when tab changes
  useEffect(() => {
    if (activeTab === 'saved' && userId) {
      loadSavedTranslations();
    }
  }, [activeTab, userId, sourceLanguage, targetLanguage]);

  const loadSavedTranslations = async () => {
    if (!userId) return;
    
    setSavedTranslationsLoading(true);
    try {
      const docs = await getTranslateEntries({ creator: userId, limit: 100 });
      
      // Filter saved translations after fetching
      const savedDocs = docs.filter(doc => doc.saved);
      
      // Helper function to find tokens by language code
      const findByLanguage = (array: string[], language: string): string => {
        if (!array || !Array.isArray(array)) return '';
        const item = array.find(t => t.startsWith(`${language}:`));
        return item ? item.substring(language.length + 1) : '';
      };

      const translationsToProcess: any[] = [];
      const translations: Translation[] = savedDocs.map(doc => {
        // Parse the translate_message array to get translation for target language
        const translateMessageArray = doc.translate_message || [];
        const translatedText = findByLanguage(translateMessageArray, targetLanguage);

        // Parse token arrays
        const allTokensStr = findByLanguage(doc.all_tokens || [], targetLanguage);
        const clickableTokensStr = findByLanguage(doc.clickable_tokens || [], targetLanguage);
        const staticTokensStr = findByLanguage(doc.static_tokens || [], targetLanguage);
        
        // Parse audioID array to get audioID for target language
        const audioIDArray = doc.audioID || [];
        const audioIDStr = findByLanguage(audioIDArray, targetLanguage);

        let allTokens: string[] = [];
        let clickableTokens: string[] = [];
        let staticTokens: string[] = [];

        try {
          if (allTokensStr) allTokens = JSON.parse(allTokensStr);
          if (clickableTokensStr) clickableTokens = JSON.parse(clickableTokensStr);
          if (staticTokensStr) staticTokens = JSON.parse(staticTokensStr);
        } catch (parseError) {
          console.error('Failed to parse tokens:', parseError);
        }

        // Check if translation exists for current target language
        const hasTranslation = !!translatedText;
        
        // If no translation exists, queue for background translation
        if (!hasTranslation) {
          translationsToProcess.push(doc);
        }

        return {
          id: doc.$id,
          sourceText: doc.original_message,
          translatedText: hasTranslation ? translatedText : 'Translating...',
          sourceLanguage: sourceLanguage,
          targetLanguage: targetLanguage,
          timestamp: new Date(doc.$createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          allTokens,
          clickableTokens,
          staticTokens,
          audioID: audioIDStr,
          voice: doc.voice,
          saved: doc.saved || false,
          docId: doc.$id
        };
      });
      
      setSavedTranslations(translations);

      // Process missing translations in background
      if (translationsToProcess.length > 0) {
        console.log(`Found ${translationsToProcess.length} saved translations to process for ${targetLanguage}`);
        for (const doc of translationsToProcess) {
          translateTranslationInBackground(doc, targetLanguage);
        }
      }
    } catch (error) {
      console.error('Failed to load saved translations:', error);
      setSavedTranslations([]);
    } finally {
      setSavedTranslationsLoading(false);
    }
  };

  const handleDeleteSavedTranslation = async (translation: Translation) => {
    try {
      if (!translation.docId) return;

      await updateTranslateSaved({ docId: translation.docId, saved: false });
      setSavedTranslations(prev => prev.filter(t => t.docId !== translation.docId));
      console.log(`Removed saved translation: ${translation.docId}`);
    } catch (error) {
      console.error('Failed to delete saved translation:', error);
    }
  };

  const showDeleteConfirmation = (translation: Translation) => {
    setAlertConfig({
      title: 'Delete Saved Translation',
      text: 'Are you sure you want to delete this saved translation? This action cannot be undone.',
      type: 'warning',
      onConfirm: () => {
        handleDeleteSavedTranslation(translation);
        setShowAlert(false);
      },
      onCancel: () => setShowAlert(false)
    });
    setShowAlert(true);
  };

  const renderSavedTranslation = ({ item }: { item: Translation }) => {
    return (
      <SavedPhraseItem 
        item={item} 
        onDelete={showDeleteConfirmation}
        onAudioPress={handlePlayAudio}
        audioStatus={status}
        audioLoading={audioLoading}
        playingAudioId={playingAudioId}
      />
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['bottom']}>
      <SecondaryHeader
        icon={require('../../../assets/features/translate.png')}
        label="Translate"
        onBackPress={handleBackPress}
      />

      {/* Tabs */}
      <View className="flex-row border-b border-gray-200 bg-white relative">
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('translate')}
          onLayout={(e) => onTabLayout(e, 'translate')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'translate' ? 'text-indigo-600' : 'text-gray-400'}`}>
            Translate
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('saved')}
          onLayout={(e) => onTabLayout(e, 'saved')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'saved' ? 'text-indigo-600' : 'text-gray-400'}`}>
            Saved Phrases
          </Text>
        </TouchableOpacity>
        
        {/* Animated tab indicator */}
        <Animated.View 
          className="absolute bottom-0 h-0.5 bg-indigo-600"
          style={{
            transform: [{ translateX: tabIndicatorAnim }],
            width: tabWidths[activeTab] || 0,
          }}
        />
      </View>

      {/* Content based on active tab */}
      <Animated.View 
        style={{ 
          flex: 1,
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }]
        }}
      >
        {activeTab === 'translate' ? (
          <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
            {/* Language Info Section */}
            <View className="bg-white rounded-2xl p-4 mb-4 border border-slate-200 shadow-sm">
              <View className="flex-row items-center justify-between">
                <View className="flex-1 items-center gap-2">
                  <Image 
                    source={{ uri: sourceLang?.flag }} 
                    style={{ width: 32, height: 32, borderRadius: 16 }}
                    defaultSource={{ uri: 'https://via.placeholder.com/32x32.png?text=🌐' }}
                  />
                  <Text className="text-sm font-semibold text-gray-700 font-inter-semibold text-center">
                    {sourceLang?.label || sourceLanguage}
                  </Text>
                </View>

                <TouchableOpacity
                  className="w-11 h-11 bg-slate-50 rounded-full items-center justify-center border border-slate-200 mx-4"
                  onPress={handleSwapLanguages}
                >
                  <ArrowUpDown size={20} color="#6b7280" strokeWidth={2} />
                </TouchableOpacity>

                <View className="flex-1 items-center gap-2">
                  <Image 
                    source={{ uri: targetLang?.flag }} 
                    style={{ width: 32, height: 32, borderRadius: 16 }}
                    defaultSource={{ uri: 'https://via.placeholder.com/32x32.png?text=🌐' }}
                  />
                  <Text className="text-sm font-semibold text-gray-700 font-inter-semibold text-center">
                    {targetLang?.label || targetLanguage}
                  </Text>
                </View>
              </View>
            </View>

            {/* Source Text Input */}
            <View key={`source-${sourceLanguage}`} className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-4">
              <View className="flex-row items-center justify-between px-4 pt-4 pb-2">
                <Text className="text-sm font-semibold text-gray-700 font-inter-semibold">
                  Enter text in {sourceLang?.label || sourceLanguage}
                </Text>
                <View className="flex-row gap-2">
                  {sourceText.length > 0 && (
                    <>
                      <TouchableOpacity 
                        className="p-2 bg-slate-50 rounded-lg border border-slate-200" 
                        onPress={handleClearText}
                      >
                        <RotateCcw size={16} color="#6b7280" strokeWidth={2} />
                      </TouchableOpacity>
                      {/* Only show voice button if source language is the learning language (has audio) */}
                      {sourceLanguage === current_learn && (
                        <TouchableOpacity 
                          className="p-2 rounded-lg border"
                          style={{
                            backgroundColor: (() => {
                              const existingTranslation = recentTranslations.find(t => 
                                t.sourceText === sourceText && t.sourceLanguage === sourceLanguage
                              );
                              return playingAudioId && existingTranslation?.audioID === playingAudioId ? '#ede9fe' : '#f9fafb';
                            })(),
                            borderColor: (() => {
                              const existingTranslation = recentTranslations.find(t => 
                                t.sourceText === sourceText && t.sourceLanguage === sourceLanguage
                              );
                              return playingAudioId && existingTranslation?.audioID === playingAudioId ? '#6366f1' : '#e5e7eb';
                            })(),
                          }}
                          onPress={() => {
                            // Look for existing audio in recent translations first
                            const existingTranslation = recentTranslations.find(t => 
                              t.sourceText === sourceText && t.sourceLanguage === sourceLanguage
                            );
                            handlePlayAudio(sourceText, sourceLanguage, existingTranslation?.audioID);
                          }}
                          disabled={audioLoading}
                        >
                          {(() => {
                            const existingTranslation = recentTranslations.find(t => 
                              t.sourceText === sourceText && t.sourceLanguage === sourceLanguage
                            );
                            const isPlaying = playingAudioId && existingTranslation?.audioID === playingAudioId;
                            
                            if (audioLoading && isPlaying) {
                              return <ActivityIndicator size={16} color="#6b7280" />;
                            } else {
                              return <Volume2 size={16} color={isPlaying ? "#4f46e5" : "#6b7280"} strokeWidth={2} />;
                            }
                          })()}
                        </TouchableOpacity>
                      )}
                    </>
                  )}
                </View>
              </View>
              
              <TextInput
                key={`input-${sourceLanguage}-${targetLanguage}`}
                className="px-4 py-3 text-base text-slate-800 font-inter-regular min-h-[120px] max-h-[200px]"
                placeholder={`Type text in ${sourceLang?.label || sourceLanguage}...`}
                placeholderTextColor="#9ca3af"
                value={sourceText}
                onChangeText={setSourceText}
                multiline
                textAlignVertical="top"
                maxLength={500}
              />
              
              <View className="flex-row items-center justify-between px-4 pb-4">
                <Text className={`text-xs font-inter-regular ${
                  sourceText.length > 500 ? 'text-red-500' : 'text-gray-400'
                }`}>
                  {sourceText.length}/500
                </Text>
                <TouchableOpacity
                  className={`flex-row items-center gap-2 px-5 py-2.5 rounded-xl ${
                    (!sourceText.trim() || isTranslating || sourceText.length > 500) 
                      ? 'bg-gray-400' 
                      : 'bg-indigo-600'
                  }`}
                  onPress={handleTranslate}
                  disabled={!sourceText.trim() || isTranslating || sourceText.length > 500}
                >
                  {isTranslating ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : null}
                  <Text className="text-white text-sm font-semibold font-inter-semibold">
                    {isTranslating ? 'Translating...' : 'Translate'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Translation Output */}
            <View key={`output-${targetLanguage}`} className="bg-white border border-gray-200 rounded-2xl shadow-sm mb-4">
              <View className="flex-row items-center justify-between px-4 pt-4 pb-2">
                <Text className="text-sm font-semibold text-gray-700 font-inter-semibold">
                  Translation in {targetLang?.label || targetLanguage}
                </Text>
                <View className="flex-row gap-2">
                  {translatedText.length > 0 && (
                    <>
                      <TouchableOpacity 
                        className="p-2 bg-slate-50 rounded-lg border border-slate-200"
                        onPress={() => handleCopyText(translatedText)}
                      >
                        <Copy size={16} color="#6b7280" strokeWidth={2} />
                      </TouchableOpacity>
                      {/* Only show voice button if target language is the learning language (has audio) */}
                      {targetLanguage === current_learn && (
                        <TouchableOpacity 
                          className="p-2 rounded-lg border"
                          style={{
                            backgroundColor: playingAudioId && recentTranslations.find(t => t.translatedText === translatedText && t.targetLanguage === targetLanguage && playingAudioId === t.audioID) ? '#ede9fe' : '#f9fafb',
                            borderColor: playingAudioId && recentTranslations.find(t => t.translatedText === translatedText && t.targetLanguage === targetLanguage && playingAudioId === t.audioID) ? '#6366f1' : '#e5e7eb',
                          }}
                          onPress={() => {
                            // Find the audioID for the current translation
                            const currentTranslation = recentTranslations.find(t => t.translatedText === translatedText && t.targetLanguage === targetLanguage);
                            handlePlayAudio(translatedText, targetLanguage, currentTranslation?.audioID);
                          }}
                          disabled={audioLoading}
                        >
                          {audioLoading && playingAudioId && recentTranslations.find(t => t.translatedText === translatedText && t.targetLanguage === targetLanguage && playingAudioId === t.audioID) ? (
                            <ActivityIndicator size={16} color="#6b7280" />
                          ) : (
                            <Volume2 
                              size={16} 
                              color={playingAudioId && recentTranslations.find(t => t.translatedText === translatedText && t.targetLanguage === targetLanguage && playingAudioId === t.audioID) ? "#4f46e5" : "#6b7280"} 
                              strokeWidth={2} 
                            />
                          )}
                        </TouchableOpacity>
                      )}
                    </>
                  )}
                </View>
              </View>

              <View className="px-4 py-3 min-h-[120px] justify-center">
                {translatedText && translatedText.trim().length > 0 ? (
                  // If translating from instruction language to learning language, make it clickable
                  targetLanguage === current_learn && userId ? (
                    <SmartTokenizedText
                      text={translatedText}
                      userId={userId}
                      languageCode={current_learn}
                      fontSize={16}
                      fontFamily="Inter-Regular"
                      textStyle={{ 
                        lineHeight: 24, 
                        color: '#1e293b' 
                      }}
                      containerStyle={{ 
                        flexDirection: 'row', 
                        flexWrap: 'wrap', 
                        alignItems: 'baseline' 
                      }}
                      tokenizeFunction={(text: string) => {
                        // Use the tokens from AI if available, otherwise use default tokenizer
                        if (currentTokens?.allTokens && currentTokens.allTokens.length > 0) {
                          return currentTokens.allTokens;
                        }
                        // Fallback to simple tokenization
                        return text.split(/(\s+|[！。？，、；：\s])/).filter((token: string) => token.trim().length > 0);
                      }}
                    />
                  ) : (
                    // For other directions or when no user, show plain text
                    <Text className="text-base text-slate-800 font-inter-regular leading-6">
                      {translatedText}
                    </Text>
                  )
                ) : (
                  <Text className="text-base text-gray-400 font-inter-regular italic text-center">
                    Translation will appear here after you tap Translate
                  </Text>
                )}
              </View>
            </View>

            {/* Recent Translations */}
            {recentTranslations.length > 0 && (
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm mb-5">
                <Text className="text-base font-semibold text-gray-700 font-inter-semibold mb-3">
                  Recent Translations
                </Text>
                
                {recentTranslations.map((translation) => {
                  // Get language info for each translation
                  const recentSourceLang = allLanguages.find(l => l.code === translation.sourceLanguage);
                  const recentTargetLang = allLanguages.find(l => l.code === translation.targetLanguage);
                  
                  return (
                  <View
                    key={translation.id}
                    className="bg-white rounded-xl p-3 mb-2 border border-slate-200"
                  >
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-row items-center gap-2">
                        <Image 
                          source={{ uri: recentSourceLang?.flag }} 
                          style={{ width: 16, height: 16, borderRadius: 4 }}
                          defaultSource={{ uri: 'https://via.placeholder.com/16x16.png?text=🌐' }}
                        />
                        <ArrowUpDown size={12} color="#9ca3af" strokeWidth={2} />
                        <Image 
                          source={{ uri: recentTargetLang?.flag }} 
                          style={{ width: 16, height: 16, borderRadius: 4 }}
                          defaultSource={{ uri: 'https://via.placeholder.com/16x16.png?text=🌐' }}
                        />
                      </View>
                      <View className="flex-row items-center gap-2">
                        <Text className="text-xs text-gray-500 font-inter-regular">
                          {translation.timestamp}
                        </Text>
                        {/* Bookmark button */}
                        <TouchableOpacity
                          className="p-1"
                          onPress={() => handleBookmarkTranslation(translation)}
                        >
                          <Bookmark 
                            size={14} 
                            color={translation.saved ? "#facc15" : "#6b7280"} 
                            strokeWidth={2}
                            fill={translation.saved ? "#facc15" : "transparent"}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                    
                    <TouchableOpacity
                      onPress={() => {
                        setSourceText(translation.sourceText);
                        setTranslatedText(translation.translatedText);
                        if (translation.allTokens && translation.clickableTokens && translation.staticTokens) {
                          setCurrentTokens({
                            allTokens: translation.allTokens,
                            clickableTokens: translation.clickableTokens,
                            staticTokens: translation.staticTokens
                          });
                        } else {
                          setCurrentTokens(null);
                        }
                      }}
                    >
                      <Text className="text-sm text-gray-800 font-inter-medium mb-1" numberOfLines={2}>
                        {translation.sourceText}
                      </Text>
                      <Text className="text-sm text-gray-600 font-inter-regular" numberOfLines={2}>
                        {translation.translatedText}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  );
                })}
              </View>
            )}
          </ScrollView>
        ) : (
          <GestureHandlerRootView style={{ flex: 1 }}>
            {savedTranslationsLoading ? (
              <View className="flex-1 justify-center items-center">
                <ActivityIndicator size="large" color="#4f46e5" />
                <Text className="text-gray-600 mt-4">Loading saved translations...</Text>
              </View>
            ) : savedTranslations.length > 0 ? (
              <FlatList
                data={savedTranslations}
                renderItem={renderSavedTranslation}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingVertical: 8 }}
                showsVerticalScrollIndicator={false}
              />
            ) : (
              <View className="flex-1 justify-center items-center mb-20">
                <Text className="font-bold text-xl text-gray-900 mb-2 text-center">
                  No saved translations yet
                </Text>
                <Text className="text-gray-600 text-base text-center max-w-xs">
                  Save translations to review them later
                </Text>
              </View>
            )}
          </GestureHandlerRootView>
        )}
      </Animated.View>

      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
        onConfirm={alertConfig.onConfirm}
        onCancel={alertConfig.onCancel}
      />
    </SafeAreaView>
  );
}