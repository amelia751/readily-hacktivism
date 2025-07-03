import ChatBubble from '@/components/ChatBubble';
import ConnectionStatus from '@/components/ConnectionStatus';
import { CourseToggle } from '@/components/courseToggle';
import LoadingRoleplay from '@/components/loading/loadingRoleplay';
import WordModal from '@/components/WordModal';
import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import { account, client, databases, fetchWithJwt, Query, RealtimeResponseEvent, restoreConsoleLogging, storage, suppressAppwriteErrors } from '@/lib/appwrite';
import { useCourse } from '@/lib/queries';
import { retryConfig, withRetry } from '@/utils/retryUtils';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { ArrowLeft, Lightbulb, Send } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import uuid from 'react-native-uuid';

const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_ROLEPLAY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_COLLECTION_ID;
const APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID;
const APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID;
const APPWRITE_SCENARIO_IMAGE_BUCKET_ID = '685c72430037f398c21c';
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';
const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

// Function to get authenticated image URL for scenario images
const getAuthenticatedScenarioImageUrl = (imageID: string) => {
  if (!APPWRITE_SCENARIO_IMAGE_BUCKET_ID || !imageID) {
    return null;
  }
  
  return storage.getFileView(APPWRITE_SCENARIO_IMAGE_BUCKET_ID, imageID).toString();
};

// Debug environment variables
console.log('🔧 [ENV] Environment variables check:');
console.log('🔧 [ENV] APPWRITE_RESOURCE_DATABASE_ID:', !!APPWRITE_RESOURCE_DATABASE_ID);
console.log('🔧 [ENV] APPWRITE_ROLEPLAY_COLLECTION_ID:', !!APPWRITE_ROLEPLAY_COLLECTION_ID);
console.log('🔧 [ENV] APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID:', !!APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID);
console.log('🔧 [ENV] APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID:', !!APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID);
console.log('🔧 [ENV] APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID value:', APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID);
console.log('🔧 [ENV] GOOGLE_TTS_FUNCTION_URL:', GOOGLE_TTS_FUNCTION_URL);

interface RoleplayScenario {
  $id: string;
  scenario: string;
  your_role: string;
  bot_role: string;
  scenario_translate: string[];
  your_role_translate: string[];
  bot_role_translate: string[];
  bot_gender: string;
  bot_voice: string;
  your_gender: string;
  your_voice: string;
  tags: string[];
  tags_translate: string[];
  private: boolean;
  creator: string;
  scenario_image?: string;
}

interface RoleplayMessage {
  id: string;
  text: string;
  translation: string;
  tokens?: string[];
  clickableTokens?: string[];
  staticTokens?: string[];
  sender: 'me' | 'other';
  timestamp: string;
  language: string;
  sender_role: 'user' | 'bot';
  audioID?: string[];
  saved?: boolean;
}

// Helper function to strip code fences from LLM output
function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
}

// Translation and tokenization function - translates FROM source language TO target language
async function translateAndTokenize(message: string, fromLanguage: string, toLanguage: string): Promise<{ 
  translation: string; 
  allTokens: string[]; 
  clickableTokens: string[]; 
  staticTokens: string[] 
}> {
  return withRetry(async () => {
    const prompt = `You are a multilingual expert language assistant. 

Given the following message in ${fromLanguage}, please perform these 4 tasks:

1. TRANSLATE the message into ${toLanguage} language (natural, conversational, appropriate for roleplay chat)

2. TOKENIZE the TRANSLATED sentence into the most natural language learning units:
   - For Chinese (zh-CN): Split into characters and meaningful units like ["我", "每天", "吃", "一个", "苹果", "！"]
   - For Japanese (ja): Split into meaningful units including hiragana, katakana, kanji like ["私", "は", "学生", "です", "。"]
   - For Korean (ko): Split into meaningful syllables and words like ["안녕", "하세요", "저", "는", "학생", "입니다", "."]
   - For Arabic (ar): Split into meaningful words respecting RTL like ["أنا", "أحب", "القراءة", "。"]
   - For Thai (th): Split into meaningful words (no spaces) like ["ฉัน", "ชอบ", "อ่าน", "หนังสือ", "."]
   - For Hindi (hi): Split into meaningful words and morphemes like ["मैं", "हिंदी", "सीख", "रहा", "हूँ", "।"]
   - For Russian (ru): Split into meaningful words like ["Я", "изучаю", "русский", "язык", "."]
   - For other languages: Split into meaningful words/tokens like ["I", "love", "reading", "books", "!"]

3. CATEGORIZE CLICKABLE TOKENS: From the tokenized translation, identify tokens that are:
   - NOT punctuation marks (like ！？。，;:()[]{}""''...)
   - ARE actual words/characters that belong to the target language

4. CATEGORIZE STATIC TOKENS: From the tokenized translation, identify tokens that are:
   - Punctuation marks (！？。，;:()[]{}""''...)
   - Foreign words/names that don't belong to the target language

Return ONLY a JSON object in this exact format:
{
  "translation": "translated text here",
  "allTokens": ["complete", "list", "of", "all", "tokens", "！"],
  "clickableTokens": ["only", "language", "words", "here"],
  "staticTokens": ["punctuation", "！", "foreign", "words"]
}

Original message: "${message}"
From language: ${fromLanguage}
To language: ${toLanguage}`;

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

// Generate TTS audio
async function generateTTSAudio(text: string, voiceName: string, languageCode: string): Promise<string | null> {
  console.log('🎵 [TTS] Starting audio generation:', {
    text,
    voiceName,
    languageCode,
    bucketId: APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID
  });

  try {
    const langConfig = GOOGLE_TTS_CHIRP_CODES[languageCode as keyof typeof GOOGLE_TTS_CHIRP_CODES];
    if (!langConfig) {
      console.log('❌ [TTS] No language config found for:', languageCode);
      return null;
    }
    console.log('✅ [TTS] Language config found:', langConfig.languageCode);

    const voice = langConfig.voices.find(v => v.name === voiceName);
    if (!voice) {
      console.log('❌ [TTS] No voice found for:', voiceName, 'Available voices:', langConfig.voices.map(v => v.name));
      return null;
    }
    console.log('✅ [TTS] Voice found:', voice.voice);

    const audioID = uuid.v4() as string;
    console.log('🆔 [TTS] Generated audioID:', audioID);
    
    return await withRetry(async () => {
      const requestBody = {
        text,
        langCode: langConfig.languageCode,
        voiceName: voice.voice,
      };
      console.log('📤 [TTS] Sending request to Google TTS:', requestBody);

      const response = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      console.log('📥 [TTS] Response status:', response.status);
      const data = await response.json();
      console.log('📥 [TTS] Response data keys:', Object.keys(data));
      
      // Log detailed error information if request failed
      if (response.status !== 200) {
        console.error('❌ [TTS] Google TTS API Error:', {
          status: response.status,
          error: data.error,
          details: data.details,
          requestBody
        });
        throw new Error(`TTS API Error: ${response.status} - ${data.error || 'Unknown error'}`);
      }

      if (!data.audioContent) {
        console.error('❌ [TTS] No audio content in response:', data);
        throw new Error('No audio content received from TTS API');
      }

      console.log('✅ [TTS] Audio content received, length:', data.audioContent.length);

      // Upload to Appwrite storage
      if (!APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID) {
        console.error('❌ [TTS] Missing bucket ID');
        throw new Error('Missing audio bucket configuration');
      }

      // Save audio to local cache first
      const localAudioFile = (FileSystem.cacheDirectory || '') + `${audioID}.mp3`;
      console.log('💾 [TTS] Saving to local file:', localAudioFile);
      
      await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { 
        encoding: FileSystem.EncodingType.Base64 
      });
      console.log('✅ [TTS] Local file saved successfully');

      // Get file info for upload
      const fileInfo = await FileSystem.getInfoAsync(localAudioFile, { size: true });
      console.log('📊 [TTS] File info:', fileInfo);
      
      if (!fileInfo.exists) {
        throw new Error('Local audio file does not exist after writing');
      }
      
      console.log('📤 [TTS] Uploading to Appwrite storage...');
      const uploadResult = await storage.createFile(
        APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID,
        audioID,
        {
          name: `${audioID}.mp3`,
          type: 'audio/mpeg',
          size: fileInfo.size || 0,
          uri: localAudioFile,
        } as any
      );
      
      console.log('✅ [TTS] Audio uploaded successfully:', uploadResult.$id);
      return audioID;
    }, retryConfig.tts);

  } catch (error) {
    console.error('💥 [TTS] Audio generation failed after retries:', error);
    return null;
  }
}

export default function RolePlayChat() {
  const { chatID } = useLocalSearchParams();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<RoleplayMessage[]>([]);
  const [selectedWord, setSelectedWord] = useState<{ word: string; definition: string; pronunciation: string } | null>(null);
  const [scenario, setScenario] = useState<RoleplayScenario | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [conversationStarted, setConversationStarted] = useState(false);
  const [messagesLoaded, setMessagesLoaded] = useState(false);
  const [loadingRoleplay, setLoadingRoleplay] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [batchTranslating, setBatchTranslating] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const navigation = useNavigation();
  
  // Audio playback state
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [audioUris, setAudioUris] = useState<{ [key: string]: string }>({});
  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);
  
  // Real-time subscription refs
  const messageSubscriptionRef = useRef<(() => void) | null>(null);
  
  // Connection state tracking
  const [connectionState, setConnectionState] = useState<'connected' | 'disconnected' | 'reconnecting'>('disconnected');
  const [showConnectionStatus, setShowConnectionStatus] = useState(false);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;
  
  // Get course data for language settings
  const { data: course = {} } = useCourse();
  const current_learn = course.current_learn || 'en';
  const current_instruct = course.current_instruct || 'en';
  const courseLearnLanguage = course.current_learn || '';
  const [currentLearnLanguage, setCurrentLearnLanguage] = useState<string>('');

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages, aiGenerating]);

  useEffect(() => {
    navigation.setOptions?.({
      tabBarStyle: { display: 'none' },
    });
  }, [navigation]);

  useEffect(() => {
    if (chatID) {
      setMessagesLoaded(false); // Reset when loading new chat
      loadScenarioAndMessages();
    }
  }, [chatID]);

  // Initialize current language on component mount
  useEffect(() => {
    if (courseLearnLanguage && !currentLearnLanguage) {
      setCurrentLearnLanguage(courseLearnLanguage);
    }
  }, [courseLearnLanguage, currentLearnLanguage]);

  // Watch for language changes and reload messages
  useEffect(() => {
    if (current_learn && chatID && messagesLoaded) {
      console.log('🌐 [LANGUAGE] Language is now:', current_learn);
      // Always reload messages when language changes to ensure proper translation context
      if (typeof chatID === 'string') {
        loadMessages(chatID, current_learn);
      }
    }
  }, [current_learn, chatID, messagesLoaded]);

  // Monitor current_learn changes for background translation when already in chatID room
  useEffect(() => {
    if (current_learn && messages.length > 0 && messagesLoaded && scenario) {
      console.log('🌐 [LANGUAGE] Checking for missing translations in language:', current_learn);
      
      // Find messages that need translation (have 'Translating...' as translation)
      const messagesToTranslate = messages.filter(msg => {
        return msg.translation === 'Translating...' || !msg.translation;
      });

      if (messagesToTranslate.length > 0) {
        console.log(`🌐 [LANGUAGE] Found ${messagesToTranslate.length} messages needing translation for ${current_learn}`);
        
        // These messages already have "Translating..." set, so we can directly start translation
        // We need to simulate the database structure for translateMessagesInBackground
        const messagesToTranslateWithDB = messagesToTranslate.map(msg => ({
          doc: {
            $id: msg.id,
            message: msg.text, // Use original text for translation
            sender_role: msg.sender_role
          },
          existingTranslations: [], // Empty since we're adding new language
          existingAllTokens: [],
          existingClickableTokens: [],
          existingStaticTokens: [],
          existingAudioIDs: msg.audioID || []
        }));

        // Start background translation
        translateMessagesInBackground(messagesToTranslateWithDB, current_learn);
      }
    }
  }, [current_learn, messages.length, messagesLoaded, scenario]);

  // Only start conversation if we have a scenario, messages are loaded, no messages exist, and we haven't started yet
  useEffect(() => {
    if (scenario && messagesLoaded && messages.length === 0 && !conversationStarted) {
      console.log('🎬 [CONVERSATION] Starting new conversation - no existing messages found');
      startConversation();
    }
  }, [scenario, messagesLoaded, messages.length, conversationStarted]);

  // Setup real-time subscriptions
  useEffect(() => {
    if (chatID && APPWRITE_RESOURCE_DATABASE_ID && APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID) {
      // Suppress Appwrite error notifications
      suppressAppwriteErrors();
      setupRealtimeSubscriptions();
    }
    
    return () => {
      cleanupSubscriptions();
      // Restore normal logging when component unmounts
      restoreConsoleLogging();
    };
  }, [chatID]);

  // Monitor connection health and attempt reconnection when app comes back to foreground
  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active') {
        console.log('📱 [REALTIME] App became active');
        
        // Reset attempts when app becomes active and try to reconnect if disconnected
        if (connectionState === 'disconnected') {
          console.log('📱 [REALTIME] App became active, attempting to reconnect...');
          reconnectAttemptsRef.current = 0;
          setupRealtimeSubscriptions();
        }
        
        // Also reset attempts if we were in reconnecting state for too long
        if (connectionState === 'reconnecting') {
          reconnectAttemptsRef.current = Math.max(0, reconnectAttemptsRef.current - 1);
        }
      } else if (nextAppState === 'background') {
        console.log('📱 [REALTIME] App went to background');
        // Don't immediately disconnect, but stop aggressive reconnection
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [connectionState]);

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

  const handleRealtimeError = () => {
    setConnectionState('disconnected');
    setShowConnectionStatus(true); // Show custom UI
    
    // Clear any existing reconnect timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    // Only attempt reconnection if we haven't exceeded max attempts
    if (reconnectAttemptsRef.current < maxReconnectAttempts) {
      reconnectAttemptsRef.current += 1;
      setConnectionState('reconnecting');
      
      // Progressive delays: 1s, 2s, 5s, 10s, 30s
      const delays = [1000, 2000, 5000, 10000, 30000];
      const delay = delays[Math.min(reconnectAttemptsRef.current - 1, delays.length - 1)];
      
      console.log(`🔄 [REALTIME] Attempting reconnection ${reconnectAttemptsRef.current}/${maxReconnectAttempts} in ${delay}ms`);
      
      reconnectTimeoutRef.current = setTimeout(() => {
        cleanupSubscriptions();
        setupRealtimeSubscriptions();
      }, delay);
    } else {
      console.log('❌ [REALTIME] Max reconnection attempts reached. Will retry when app becomes active.');
      setConnectionState('disconnected');
    }
  };

  const setupRealtimeSubscriptions = () => {
    try {
      console.log('🔄 [REALTIME] Setting up realtime subscriptions...');
      
      const messageSubscription = client.subscribe(
        `databases.${APPWRITE_RESOURCE_DATABASE_ID}.collections.${APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID}.documents`,
        (response: RealtimeResponseEvent<any>) => {
          try {
            // Check for error events first
            if (response.events.some(event => event.includes('error') || event.includes('disconnect'))) {
              console.log('🔄 [REALTIME] Connection error detected (suppressed)');
              handleRealtimeError();
              return;
            }
            
            // Handle successful events
            if (response.events.includes('databases.*.collections.*.documents.*.create')) {
              const newMessage = response.payload;
              if (newMessage.scenarioID === chatID && newMessage.userID === currentUserId) {
                handleNewRealtimeMessage(newMessage);
              }
            }
          } catch (error) {
            console.log('🔄 [REALTIME] Message handling error:', error);
            handleRealtimeError();
          }
        }
      );

      messageSubscriptionRef.current = () => {
        try {
          messageSubscription();
        } catch (error) {
          console.log('🔄 [REALTIME] Unsubscribe error (handled silently):', error);
        }
      };
      
      // Mark as connected and reset retry attempts
      setConnectionState('connected');
      reconnectAttemptsRef.current = 0;
      console.log('✅ [REALTIME] Successfully connected to realtime');
      
      // Show brief success message then hide
      setShowConnectionStatus(true);
      setTimeout(() => {
        setShowConnectionStatus(false);
      }, 2000);
      
    } catch (error) {
      console.log('❌ [REALTIME] Failed to setup subscriptions:', error);
      handleRealtimeError();
    }
  };

  const cleanupSubscriptions = () => {
    console.log('🧹 [REALTIME] Cleaning up subscriptions');
    
    if (messageSubscriptionRef.current) {
      messageSubscriptionRef.current();
      messageSubscriptionRef.current = null;
    }
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    setConnectionState('disconnected');
  };

  const handleNewRealtimeMessage = async (newMessage: any) => {
    try {
      // Mark connection as healthy when receiving messages
      if (connectionState !== 'connected') {
        setConnectionState('connected');
        reconnectAttemptsRef.current = 0;
        // Hide connection status since we're receiving messages
        setShowConnectionStatus(false);
      }
      
      const findByLanguage = (array: string[], language: string) => {
        if (!array || !Array.isArray(array)) return '';
        const item = array.find(t => t.startsWith(`${language}:`));
        return item ? item.substring(language.length + 1) : '';
      };

      const translation = findByLanguage(newMessage.translations, current_learn) || newMessage.message;
      const allTokensStr = findByLanguage(newMessage.all_tokens, current_learn);
      const clickableTokensStr = findByLanguage(newMessage.clickable_tokens, current_learn);
      const staticTokensStr = findByLanguage(newMessage.static_tokens, current_learn);

      let allTokens: string[] = [];
      let clickableTokens: string[] = [];
      let staticTokens: string[] = [];

      try {
        allTokens = allTokensStr ? JSON.parse(allTokensStr) : [];
        clickableTokens = clickableTokensStr ? JSON.parse(clickableTokensStr) : [];
        staticTokens = staticTokensStr ? JSON.parse(staticTokensStr) : [];
      } catch (parseError) {
        console.error('Failed to parse tokens:', parseError);
      }

      const messageObj: RoleplayMessage = {
        id: newMessage.$id,
        text: newMessage.message,
        translation,
        tokens: allTokens,
        clickableTokens,
        staticTokens,
        sender: newMessage.sender_role === 'user' ? 'me' : 'other',
        timestamp: new Date(newMessage.$createdAt).toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        language: current_learn,
        sender_role: newMessage.sender_role,
        audioID: newMessage.audioID || [],
        saved: newMessage.saved || false
      };

      setMessages(prev => {
        const exists = prev.some(msg => msg.id === messageObj.id);
        if (exists) return prev;
        
        // Hide loading screen when first message arrives
        if (prev.length === 0 && messageObj.sender_role === 'bot') {
          setLoadingRoleplay(false);
        }
        
        return [...prev, messageObj];
      });
    } catch (error) {
      console.error('Failed to handle new real-time message:', error);
    }
  };

  const getTranslation = (translateArray: string[], languageCode: string): string => {
    if (!translateArray || !Array.isArray(translateArray)) return '';
    const translation = translateArray.find(t => t.startsWith(`${languageCode}:`));
    return translation ? translation.substring(languageCode.length + 1) : '';
  };

  const loadScenarioAndMessages = async () => {
    try {
      setLoading(true);
      
      if (!APPWRITE_RESOURCE_DATABASE_ID || !APPWRITE_ROLEPLAY_COLLECTION_ID) {
        console.error('Missing database configuration');
        return;
      }

      // Get current user
      const user = await account.get();
      setCurrentUserId(user.$id);

      // Load scenario
      const scenarioResponse = await databases.getDocument(
        APPWRITE_RESOURCE_DATABASE_ID,
        APPWRITE_ROLEPLAY_COLLECTION_ID,
        chatID as string
      );

      setScenario(scenarioResponse as unknown as RoleplayScenario);

      // Load existing messages
      if (APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID) {
        const messagesResponse = await databases.listDocuments(
          APPWRITE_RESOURCE_DATABASE_ID,
          APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID,
          [
            Query.equal('scenarioID', chatID as string),
            Query.equal('userID', user.$id),
            Query.orderAsc('$createdAt')
          ]
        );

        const loadedMessages: RoleplayMessage[] = messagesResponse.documents.map(doc => {
          const findByLanguage = (array: string[], language: string) => {
            if (!array || !Array.isArray(array)) return '';
            const item = array.find(t => t.startsWith(`${language}:`));
            return item ? item.substring(language.length + 1) : '';
          };

          const translation = findByLanguage(doc.translations, current_learn) || doc.message;
          const allTokensStr = findByLanguage(doc.all_tokens, current_learn);
          const clickableTokensStr = findByLanguage(doc.clickable_tokens, current_learn);
          const staticTokensStr = findByLanguage(doc.static_tokens, current_learn);

          let allTokens: string[] = [];
          let clickableTokens: string[] = [];
          let staticTokens: string[] = [];

          try {
            allTokens = allTokensStr ? JSON.parse(allTokensStr) : [];
            clickableTokens = clickableTokensStr ? JSON.parse(clickableTokensStr) : [];
            staticTokens = staticTokensStr ? JSON.parse(staticTokensStr) : [];
          } catch (parseError) {
            console.error('Failed to parse tokens:', parseError);
          }

          return {
            id: doc.$id,
            text: doc.message,
            translation,
            tokens: allTokens,
            clickableTokens,
            staticTokens,
            sender: doc.sender_role === 'user' ? 'me' : 'other',
            timestamp: new Date(doc.$createdAt).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
            language: current_learn,
            sender_role: doc.sender_role,
            audioID: doc.audioID || [],
            saved: doc.saved || false
          };
        });

        setMessages(loadedMessages);
        setConversationStarted(loadedMessages.length > 0);
        setMessagesLoaded(true);
        
        console.log('📥 [LOAD] Loaded messages:', {
          messagesCount: loadedMessages.length,
          conversationStarted: loadedMessages.length > 0,
          scenarioId: chatID
        });
        
        // If no messages exist, we'll show loading screen when AI starts conversation
        if (loadedMessages.length === 0) {
          setLoadingRoleplay(true);
        }
      }
    } catch (error) {
      console.error('Failed to load scenario and messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const startConversation = async () => {
    if (!scenario || conversationStarted || !currentUserId) {
      console.log('🚫 [CONVERSATION] Blocking conversation start:', {
        hasScenario: !!scenario,
        conversationStarted,
        hasUserId: !!currentUserId,
        messagesCount: messages.length
      });
      return;
    }

    console.log('🎬 [CONVERSATION] Starting conversation for scenario:', scenario.$id);

    try {
      setAiGenerating(true); // Show loading state for initial conversation
      
      const scenarioName = getTranslation(scenario.scenario_translate, current_learn) || scenario.scenario;
      const yourRole = getTranslation(scenario.your_role_translate, current_learn) || scenario.your_role;
      const botRole = getTranslation(scenario.bot_role_translate, current_learn) || scenario.bot_role;

      const prompt = `You are an AI language learning assistant engaging in a roleplay scenario. 

SCENARIO: ${scenarioName}
YOUR ROLE: ${botRole}
USER'S ROLE: ${yourRole}

You should:
1. Start the conversation with a natural greeting appropriate for this scenario
2. Stay in character as ${botRole}
3. Respond in ${current_learn} language
4. Keep responses conversational and engaging for language learning
5. Encourage the user to practice speaking as ${yourRole}

Start the conversation now with an appropriate opening message (2-3 sentences maximum):`;

      const aiMessage = await withRetry(async () => {
        const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });

        if (!response.ok) {
          throw new Error(`AI API Error: ${response.status}`);
        }

        const data = await response.json();
        const message = data.reply || data.answer || data.choices?.[0]?.message?.content;
        
        if (!message) {
          throw new Error('No AI response received');
        }

        return message;
      }, retryConfig.ai);

      // Send AI's opening message
      await sendAIMessage(aiMessage);
      setConversationStarted(true);
    } catch (error) {
      console.error('Failed to start conversation after retries:', error);
      // Send a fallback opening message if AI generation completely fails
      await sendAIMessage('Hello! Let\'s start our roleplay.');
      setConversationStarted(true);
    } finally {
      setAiGenerating(false); // Hide loading state
    }
  };

  const sendMessage = async () => {
    if (!message.trim() || sending || !scenario || !currentUserId) return;

    const messageToSend = message.trim();
    console.log('📨 [USER MSG] Sending user message:', messageToSend);
    console.log('🎭 [USER MSG] Scenario voices - user:', scenario.your_voice, 'bot:', scenario.bot_voice);
    console.log('🌍 [USER MSG] Languages - learn:', current_learn, 'instruct:', current_instruct);
    
      setMessage('');
    setSending(true);

    try {
      // For user messages: translate from current_learn to current_instruct
      // The user types in learning language, we store instruction language as original message
      const { translation: instructTranslation } = await translateAndTokenize(messageToSend, current_learn, current_instruct);
      
      // Also get tokenization for the learning language version (for display)
      const { translation: learnTranslation, allTokens, clickableTokens, staticTokens } = await translateAndTokenize(messageToSend, current_learn, current_learn);
      
      console.log('📝 [USER MSG] Translations completed');
      console.log('🎵 [USER MSG] Starting TTS generation for user message...');
      
      // Generate TTS audio for user message (in learning language)
      const userAudioID = await generateTTSAudio(messageToSend, scenario.your_voice, current_learn);
      console.log('🎵 [USER MSG] User TTS result:', userAudioID);
      
      const audioArray = userAudioID ? [`${current_learn}:${userAudioID}`] : [];
      console.log('🎵 [USER MSG] Audio array for database:', audioArray);

      // Save user message to database
      if (APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID && APPWRITE_RESOURCE_DATABASE_ID) {
        const docId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        console.log('💾 [USER MSG] Saving to database with docId:', docId);
        
        await withRetry(async () => {
          await databases.createDocument(
            APPWRITE_RESOURCE_DATABASE_ID,
            APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID,
            docId,
            {
              userID: currentUserId,
              scenarioID: chatID,
              sender_role: 'user',
              message: instructTranslation, // Store instruction language version as original
              translations: [`${current_learn}:${messageToSend}`], // Store learning language version in translations
              all_tokens: [`${current_learn}:${JSON.stringify(allTokens)}`],
              clickable_tokens: [`${current_learn}:${JSON.stringify(clickableTokens)}`],
              static_tokens: [`${current_learn}:${JSON.stringify(staticTokens)}`],
              audioID: audioArray,
              saved: false
            }
          );
        }, retryConfig.database);

        console.log('✅ [USER MSG] Message saved to database successfully');

        // Add message to local state immediately as backup if realtime is slow
        const messageObj: RoleplayMessage = {
          id: docId,
          text: instructTranslation,
          translation: messageToSend,
          tokens: allTokens,
          clickableTokens,
          staticTokens,
          sender: 'me',
          timestamp: new Date().toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          language: current_learn,
          sender_role: 'user',
          audioID: audioArray,
          saved: false
        };
        
        setMessages(prev => {
          // Check if message already exists (avoid duplicates)
          const exists = prev.some(msg => msg.id === messageObj.id);
          if (exists) return prev;
          
          console.log('🔄 [USER MSG] Adding message to local state as backup');
          return [...prev, messageObj];
        });

        // Generate AI response
        setTimeout(() => {
          console.log('🤖 [USER MSG] Triggering AI response generation...');
          generateAIResponse(messageToSend);
        }, 1000);
      }
    } catch (error) {
      console.error('💥 [USER MSG] Failed to send message:', error);
      setMessage(messageToSend);
    } finally {
      setSending(false);
    }
  };

  const sendAIMessage = async (aiMessage: string) => {
    if (!scenario || !currentUserId) return;

    console.log('🤖 [AI MSG] Sending AI message:', aiMessage);
    console.log('🎭 [AI MSG] Bot voice:', scenario.bot_voice);
    console.log('🌍 [AI MSG] Current learn language:', current_learn);

    try {
      // For AI messages: aiMessage is already in current_learn, translate to current_instruct for storage
      const { translation: instructTranslation } = await translateAndTokenize(aiMessage, current_learn, current_instruct);
      
      // Get tokenization for the learning language version (for display)
      const { allTokens, clickableTokens, staticTokens } = await translateAndTokenize(aiMessage, current_learn, current_learn);
      
      console.log('📝 [AI MSG] Translations completed');
      console.log('🎵 [AI MSG] Starting TTS generation for AI message...');
      
      // Generate TTS audio for AI message (in learning language)
      const botAudioID = await generateTTSAudio(aiMessage, scenario.bot_voice, current_learn);
      console.log('🎵 [AI MSG] Bot TTS result:', botAudioID);
      
      const audioArray = botAudioID ? [`${current_learn}:${botAudioID}`] : [];
      console.log('🎵 [AI MSG] Audio array for database:', audioArray);

      // Save AI message to database
      if (APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID && APPWRITE_RESOURCE_DATABASE_ID) {
        const docId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        console.log('💾 [AI MSG] Saving to database with docId:', docId);
        
        await withRetry(async () => {
          await databases.createDocument(
            APPWRITE_RESOURCE_DATABASE_ID,
            APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID,
            docId,
            {
              userID: currentUserId,
              scenarioID: chatID,
              sender_role: 'bot',
              message: instructTranslation, // Store instruction language version as original
              translations: [`${current_learn}:${aiMessage}`], // Store learning language version in translations
              all_tokens: [`${current_learn}:${JSON.stringify(allTokens)}`],
              clickable_tokens: [`${current_learn}:${JSON.stringify(clickableTokens)}`],
              static_tokens: [`${current_learn}:${JSON.stringify(staticTokens)}`],
              audioID: audioArray,
              saved: false
            }
          );
        }, retryConfig.database);
        
        console.log('✅ [AI MSG] AI message saved to database successfully');
        
        // Add backup mechanism to dismiss loading screen if realtime doesn't work
        if (loadingRoleplay) {
          console.log('🔄 [AI MSG] Dismissing loading screen as backup mechanism');
          setLoadingRoleplay(false);
        }
        
        // Add message to local state immediately as backup if realtime is slow
        const messageObj: RoleplayMessage = {
          id: docId,
          text: instructTranslation,
          translation: aiMessage,
          tokens: allTokens,
          clickableTokens,
          staticTokens,
          sender: 'other',
          timestamp: new Date().toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          language: current_learn,
          sender_role: 'bot',
          audioID: audioArray,
          saved: false
        };
        
        setMessages(prev => {
          // Check if message already exists (avoid duplicates)
          const exists = prev.some(msg => msg.id === messageObj.id);
          if (exists) return prev;
          
          console.log('🔄 [AI MSG] Adding message to local state as backup');
          return [...prev, messageObj];
        });
      }
    } catch (error) {
      console.error('💥 [AI MSG] Failed to send AI message:', error);
    }
  };

  const generateAIResponse = async (userMessage: string) => {
    if (!scenario) return;

    try {
      setAiGenerating(true); // Show loading state
      
      const scenarioName = getTranslation(scenario.scenario_translate, current_learn) || scenario.scenario;
      const yourRole = getTranslation(scenario.your_role_translate, current_learn) || scenario.your_role;
      const botRole = getTranslation(scenario.bot_role_translate, current_learn) || scenario.bot_role;

      // Get conversation history for context
      const conversationHistory = messages.slice(-6).map(msg => 
        `${msg.sender_role === 'user' ? yourRole : botRole}: ${msg.text}`
      ).join('\n');

      const prompt = `You are an AI language learning assistant engaging in a roleplay scenario.

SCENARIO: ${scenarioName}
YOUR ROLE: ${botRole}
USER'S ROLE: ${yourRole}

CONVERSATION HISTORY:
${conversationHistory}
${yourRole}: ${userMessage}

Respond as ${botRole} in ${current_learn} language. Keep your response:
1. MUST be under 500 characters (this is critical - count your characters!)
2. Natural and conversational (2-3 sentences maximum)
3. Appropriate for the roleplay scenario
4. Engaging for language learning
5. In character as ${botRole}

IMPORTANT: If the user asks something that would require a very long explanation, politely deflect by saying something like "That's quite complex to explain in our chat. Let's focus on simpler topics for now" or similar brief response in ${current_learn} language.

Your response:`;

      const aiMessage = await withRetry(async () => {
        const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });

        if (!response.ok) {
          throw new Error(`AI API Error: ${response.status}`);
        }

        const data = await response.json();
        const message = data.reply || data.answer || data.choices?.[0]?.message?.content;
        
        if (!message) {
          throw new Error('No AI response received');
        }

        return message;
      }, retryConfig.ai);

      await sendAIMessage(aiMessage);
    } catch (error) {
      console.error('Failed to generate AI response after retries:', error);
      // Send a fallback message if AI generation completely fails
      await sendAIMessage('I apologize, but I\'m having trouble responding right now. Please try again.');
    } finally {
      setAiGenerating(false); // Hide loading state
    }
  };

  const playAudio = async (messageId: string, audioIds: string[]) => {
    try {
      if (playingAudioId === messageId) {
        // Stop current audio
        setPlayingAudioId(null);
        return;
      }

      const audioId = audioIds.find(id => id.startsWith(`${current_learn}:`))?.substring(current_learn.length + 1);
      if (!audioId || !APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID) return;

      setPlayingAudioId(messageId);

      // Check if audio is already cached locally
      let localAudioFile = audioUris[audioId];
      
      if (!localAudioFile) {
        // Download audio from storage
        localAudioFile = (FileSystem.cacheDirectory || '') + `${audioId}.mp3`;
        
        try {
          await withRetry(async () => {
            const fileUrl = storage.getFileView(APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID, audioId).toString();
            const downloadResult = await FileSystem.downloadAsync(fileUrl, localAudioFile);
            
            if (downloadResult.status !== 200) {
              throw new Error(`Download failed with status: ${downloadResult.status}`);
            }
            
            setAudioUris(prev => ({ ...prev, [audioId]: localAudioFile }));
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
          return;
        }
      }

      // Play audio
      player.replace({ uri: localAudioFile });
      player.play();

      // Stop playing state when audio ends
      const checkStatus = () => {
        if (status.isLoaded && !status.playing && status.currentTime === 0) {
          setPlayingAudioId(null);
        }
      };

      const interval = setInterval(checkStatus, 500);
      setTimeout(() => clearInterval(interval), 30000); // Clear after 30 seconds max

    } catch (error) {
      console.error('Failed to play audio:', error);
      setPlayingAudioId(null);
    }
  };

  const handleWordPress = (word: string) => {
    // Mock word definitions - in a real app, this would fetch from a dictionary API
    const definitions: { [key: string]: { definition: string; pronunciation: string } } = {
      'hello': { definition: 'A greeting used when meeting someone', pronunciation: '/həˈloʊ/' },
      'welcome': { definition: 'To greet someone in a friendly way', pronunciation: '/ˈwɛlkəm/' },
      'practice': { definition: 'To do something repeatedly to improve', pronunciation: '/ˈpræktɪs/' },
      'excited': { definition: 'Feeling very happy and enthusiastic', pronunciation: '/ɪkˈsaɪtɪd/' },
    };

    const cleanWord = word.toLowerCase().replace(/[¿¡.,!?]/g, '');
    const wordInfo = definitions[cleanWord];
    
    if (wordInfo) {
      setSelectedWord({
        word: cleanWord,
        definition: wordInfo.definition,
        pronunciation: wordInfo.pronunciation,
      });
    }
  };

  const generateSuggestions = async () => {
    if (!scenario || messages.length === 0) return;
    
    setLoadingSuggestions(true);
    
    try {
      // Get the last few messages for context
      const recentMessages = messages.slice(-5).map(msg => 
        `${msg.sender_role === 'user' ? 'User' : 'AI'}: ${msg.text}`
      ).join('\n');
      
      const yourRole = getTranslation(scenario.your_role_translate, current_learn) || scenario.your_role;
      const botRole = getTranslation(scenario.bot_role_translate, current_learn) || scenario.bot_role;
      const scenarioDescription = getTranslation(scenario.scenario_translate, current_learn) || scenario.scenario;
      
      const prompt = `You are helping a language learner practice ${current_learn}. They are roleplaying as "${yourRole}" in this scenario: "${scenarioDescription}". The AI character is "${botRole}".

CONTEXT - Recent conversation:
${recentMessages}

TASK: Generate exactly 3 short, natural reply suggestions for the user to respond to the AI's last message. Each suggestion should:
- Be in ${current_learn} language
- Stay in character as "${yourRole}"
- Be contextually appropriate to the conversation
- Be 5-15 words long
- Sound natural and conversational
- Advance the roleplay scenario

CRITICAL: Your response must be EXACTLY in this format (no numbering, no extra text, no explanations):
[suggestion 1]###[suggestion 2]###[suggestion 3]

EXAMPLE OUTPUT:
好的，我想要一杯咖啡###请给我看看菜单###这里有什么特色饮品吗？

Your response:`;

      for (let attempt = 1; attempt <= 3; attempt++) {
        const response = await withRetry(async () => {
          const result = await fetchWithJwt(GEMINI_FUNCTION_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt })
          });

          if (!result.ok) {
            throw new Error(`Suggestion generation failed: ${result.status}`);
          }

          return await result.json();
        }, retryConfig.ai);

        const aiResponse = response.reply || response.answer || response.choices?.[0]?.message?.content || '';
        const cleanResponse = stripCodeFences(aiResponse.trim());
        
        // Validate format: should contain exactly 2 pipe characters (3 suggestions)
        const parts = cleanResponse.split('###');
        if (parts.length === 3 && parts.every(part => part.trim().length > 0 && part.trim().length <= 100)) {
          const validSuggestions = parts.map(part => part.trim());
          setSuggestions(validSuggestions);
          setShowSuggestions(true);
          console.log('✅ [SUGGESTIONS] Generated successfully:', validSuggestions);
          return;
        } else {
          console.log(`❌ [SUGGESTIONS] Invalid format (attempt ${attempt}/3):`, cleanResponse);
          if (attempt === 3) {
            throw new Error('Failed to generate properly formatted suggestions after 3 attempts');
          }
        }
      }
    } catch (error) {
      console.error('💥 [SUGGESTIONS] Generation failed:', error);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const selectSuggestion = (suggestion: string) => {
    setMessage(suggestion);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const handleBookmarkPress = async (messageId: string, currentSaved: boolean) => {
    try {
      const newSavedState = !currentSaved;
      
      // Update UI immediately for better UX
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, saved: newSavedState } : msg
      ));

      // Update database
      await withRetry(async () => {
        if (APPWRITE_RESOURCE_DATABASE_ID && APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID) {
          await databases.updateDocument(
            APPWRITE_RESOURCE_DATABASE_ID,
            APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID,
            messageId,
            {
              saved: newSavedState
            }
          );
        }
      }, retryConfig.database);

      console.log(`Message ${messageId} bookmark ${newSavedState ? 'saved' : 'removed'}`);
    } catch (error) {
      console.error('Failed to update bookmark status:', error);
      // Revert UI change on error
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, saved: currentSaved } : msg
      ));
    }
  };

  const loadMessages = async (scenarioId: string, language: string) => {
    if (!scenarioId || !language.trim()) return;

    try {
      console.log(`Loading messages for scenario ${scenarioId} in language ${language}`);
      
      const response = await databases.listDocuments(
        APPWRITE_RESOURCE_DATABASE_ID!,
        APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID!,
        [
          Query.equal('scenarioID', scenarioId),
          Query.equal('userID', currentUserId!),
          Query.orderAsc('$createdAt')
        ]
      );

      console.log(`Found ${response.documents.length} messages`);
      
      const messagesToTranslate: any[] = [];
      const formattedMessages: RoleplayMessage[] = [];

      for (const doc of response.documents) {
        const findByLanguage = (array: string[], language: string) => {
          if (!Array.isArray(array)) return null;
          const item = array.find(item => item.startsWith(`${language}:`));
          return item ? item.split(':').slice(1).join(':') : null;
        };

        const existingTranslations = Array.isArray(doc.translations) ? doc.translations : [];
        const existingAllTokens = Array.isArray(doc.all_tokens) ? doc.all_tokens : [];
        const existingClickableTokens = Array.isArray(doc.clickable_tokens) ? doc.clickable_tokens : [];
        const existingStaticTokens = Array.isArray(doc.static_tokens) ? doc.static_tokens : [];
        const existingAudioIDs = Array.isArray(doc.audioID) ? doc.audioID : [];

        const translation = findByLanguage(existingTranslations, language);
        const allTokensStr = findByLanguage(existingAllTokens, language);
        const clickableTokensStr = findByLanguage(existingClickableTokens, language);
        const staticTokensStr = findByLanguage(existingStaticTokens, language);
        const audioIDStr = findByLanguage(existingAudioIDs, language);

        let allTokens: string[] = [];
        let clickableTokens: string[] = [];
        let staticTokens: string[] = [];

        try {
          if (allTokensStr) allTokens = JSON.parse(allTokensStr);
          if (clickableTokensStr) clickableTokens = JSON.parse(clickableTokensStr);
          if (staticTokensStr) staticTokens = JSON.parse(staticTokensStr);
        } catch (e) {
          console.error('Error parsing tokens:', e);
        }

        const audioArray = audioIDStr ? [`${language}:${audioIDStr}`] : [];

        const formattedMessage: RoleplayMessage = {
          id: doc.$id,
          text: doc.message,
          translation: translation || 'Translating...',
          tokens: allTokens.length > 0 ? allTokens : undefined,
          clickableTokens: clickableTokens.length > 0 ? clickableTokens : undefined,
          staticTokens: staticTokens.length > 0 ? staticTokens : undefined,
          sender: doc.sender_role === 'user' ? 'me' : 'other',
          timestamp: new Date(doc.$createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          language: language,
          sender_role: doc.sender_role,
          audioID: audioArray.length > 0 ? audioArray : undefined,
          saved: doc.saved || false
        };

        formattedMessages.push(formattedMessage);

        // Queue for translation if needed
        if (!translation || translation === 'Translating...') {
          messagesToTranslate.push({
            doc,
            existingTranslations,
            existingAllTokens,
            existingClickableTokens,
            existingStaticTokens,
            existingAudioIDs
          });
        }
      }

      // Display messages immediately (some with "Translating...")
      setMessages(formattedMessages);
      setConversationStarted(formattedMessages.length > 0);
      setMessagesLoaded(true);

      // Process translations in background
      if (messagesToTranslate.length > 0 && language.trim()) {
        translateMessagesInBackground(messagesToTranslate, language);
      }

    } catch (error) {
      console.error('Failed to load messages:', error);
      setMessages([]);
    }
  };

  const translateMessagesInBackground = async (messagesToTranslate: any[], language: string) => {
    if (!scenario || messagesToTranslate.length === 0) return;

    try {
      setBatchTranslating(true);
      console.log(`🚀 [BATCH ROLEPLAY] Starting batch translation for ${messagesToTranslate.length} messages`);
      
      // Import the batch translation utilities
      const { batchTranslateMessages, batchGenerateAudio, batchUpdateChatMessages } = await import('@/utils/batchTranslation');
      
      // Step 1: Get translations first
      const translationRequests = messagesToTranslate.map(({ doc }) => ({
        messageId: doc.$id,
        text: doc.message,
        fromLanguage: 'auto',
        toLanguage: language
      }));
      
      const translationResults = await batchTranslateMessages(translationRequests);
      console.log(`✅ [BATCH ROLEPLAY] Got translation results:`, translationResults.length);
      
      // Step 2: Generate audio for translations
      const audioRequests = translationResults.map((result, idx) => {
        const doc = messagesToTranslate[idx].doc;
        const isUserMessage = doc.sender_role === 'user';
        const voiceName = isUserMessage ? scenario.your_voice : scenario.bot_voice;

        return {
          messageId: result.messageId,
          text: result.translation,
          language,
          voiceName,
          bucketId: APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID!
        };
      });

      const audioResults = await batchGenerateAudio(audioRequests);
      console.log(`✅ [BATCH ROLEPLAY] Generated audio for ${audioResults.length} messages`);
      
      // Step 3: Update UI immediately with translations and audio (don't wait for database)
      setMessages(prev => prev.map(msg => {
        const translationResult = translationResults.find(r => r.messageId === msg.id);
        const audioResult = audioResults.find(r => r.messageId === msg.id);
        
        if (translationResult) {
          const audioArray = audioResult?.audioID ? [`${language}:${audioResult.audioID}`] : [];
          return {
            ...msg,
            translation: translationResult.translation,
            tokens: translationResult.allTokens,
            clickableTokens: translationResult.clickableTokens,
            staticTokens: translationResult.staticTokens,
            audioID: audioArray.length > 0 ? audioArray : msg.audioID
          };
        }
        return msg;
      }));
      
      console.log(`✅ [BATCH ROLEPLAY] Updated UI with translations and audio`);
      
      // Step 4: Update database in background
      const dbUpdates = messagesToTranslate.map((item, idx) => {
        const translationResult = translationResults[idx];
        const audioResult = audioResults[idx];

        return {
          messageId: item.doc.$id,
          databaseId: APPWRITE_RESOURCE_DATABASE_ID!,
          collectionId: APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID!,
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
      console.log(`✅ [BATCH ROLEPLAY] Updated database successfully`);
      
    } catch (error) {
      console.error('❌ [BATCH ROLEPLAY] Batch translation failed:', error);
      
      // Fallback: update UI to show translation failed for all messages
      const messageIds = messagesToTranslate.map(({ doc }) => doc.$id);
      setMessages(prev => prev.map(msg => 
        messageIds.includes(msg.id)
          ? { ...msg, translation: 'Translation failed' } 
          : msg
      ));
    } finally {
      setBatchTranslating(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text className="text-gray-600 mt-4">Loading scenario...</Text>
      </SafeAreaView>
    );
  }

  if (!scenario) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-900 text-lg">Scenario not found</Text>
        <Text className="text-gray-600 mt-2">ID: {chatID}</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4 px-4 py-2 bg-indigo-600 rounded-lg">
          <Text className="text-white">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Get scenario details in the current language
  const scenarioName = getTranslation(scenario.scenario_translate, current_learn) || scenario.scenario;
  const yourRole = getTranslation(scenario.your_role_translate, current_learn) || scenario.your_role;
  const botRole = getTranslation(scenario.bot_role_translate, current_learn) || scenario.bot_role;

  // Show loading screen for new conversations
  if (loadingRoleplay) {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
        <LoadingRoleplay visible={true} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView 
        className="flex-1" 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#111827" strokeWidth={2} />
        </TouchableOpacity>
          <Image 
            source={(() => {
              // Check if scenario has an image ID
              if (scenario?.scenario_image && APPWRITE_SCENARIO_IMAGE_BUCKET_ID) {
                const authenticatedUrl = getAuthenticatedScenarioImageUrl(scenario.scenario_image);
                if (authenticatedUrl) {
                  return { 
                    uri: authenticatedUrl,
                    cache: Platform.OS === 'android' ? 'force-cache' : 'default'
                  };
                }
              }
              // Fallback to default image
              return require('@/assets/images/interactive-chat.png');
            })()}
            className="w-10 h-10 rounded-full mr-3"
            resizeMode="cover"
            defaultSource={Platform.OS === 'android' ? require('@/assets/images/interactive-chat.png') : undefined}
            fadeDuration={Platform.OS === 'android' ? 300 : 0}
            onError={(error) => {
              console.log('Header scenario image loading error:', error.nativeEvent.error);
            }}
          />
        <View className="flex-1">
          <Text className="text-gray-900 font-semibold font-['Inter-SemiBold']">{scenarioName}</Text>
          <View className="flex-row items-center">
            <Text className="text-gray-500 text-sm font-['Inter-Regular']">{yourRole} ↔ {botRole}</Text>
            {/* Subtle connection status indicator */}
            {connectionState === 'reconnecting' && (
              <View className="flex-row items-center ml-2">
                <View className="w-2 h-2 bg-yellow-400 rounded-full mr-1" />
                <Text className="text-xs text-yellow-600">Reconnecting...</Text>
          </View>
            )}
            {connectionState === 'connected' && (
              <View className="w-2 h-2 bg-green-400 rounded-full ml-2" />
            )}
        </View>
      </View>
        <View className={Platform.OS === 'android' ? "mr-3" : "mr-1"}>
          <CourseToggle />
        </View>
      </View>
        
      {/* Messages */}
      <ScrollView 
        ref={scrollViewRef}
        className="flex-1 px-4 py-2"
        showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
      >
        {messages.map((msg) => (
            <View key={msg.id} className="mb-4">
          <ChatBubble
            message={msg}
            onWordPress={handleWordPress}
                onAudioPress={playAudio}
                isPlayingAudio={playingAudioId === msg.id}
                isRoleplayChat={true}
                onBookmarkPress={handleBookmarkPress}
          />
            </View>
        ))}
        
        {/* AI Loading Bubble */}
        {aiGenerating && (
          <View className="mb-4">
            <View className="flex-row items-start">
              <Image 
                source={(() => {
                  // Check if scenario has an image ID
                  if (scenario?.scenario_image && APPWRITE_SCENARIO_IMAGE_BUCKET_ID) {
                    const authenticatedUrl = getAuthenticatedScenarioImageUrl(scenario.scenario_image);
                    if (authenticatedUrl) {
                      return { 
                        uri: authenticatedUrl,
                        cache: Platform.OS === 'android' ? 'force-cache' : 'default'
                      };
                    }
                  }
                  // Fallback to default image
                  return require('@/assets/images/interactive-chat.png');
                })()}
                className="w-8 h-8 rounded-full mr-3 mt-1"
                resizeMode="cover"
                defaultSource={Platform.OS === 'android' ? require('@/assets/images/interactive-chat.png') : undefined}
              />
              <View className="bg-white rounded-lg px-4 py-3 max-w-[75%] border border-gray-100">
                <View className="flex-row items-center space-x-1">
                  <View className="w-2 h-2 bg-gray-400 rounded-full animate-pulse mr-1" />
                  <View className="w-2 h-2 bg-gray-400 rounded-full animate-pulse mr-1" style={{ animationDelay: '0.2s' }} />
                  <View className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
        
      {/* Input */}
        <View className="px-4 py-3 bg-white border-t border-gray-200" 
              style={{ paddingBottom: Platform.OS === 'android' ? 12 : 12 }}>
          
          {/* Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <View className="mb-3">
              {suggestions.map((suggestion, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => selectSuggestion(suggestion)}
                  className="mb-2 active:opacity-80"
                >
                  <View className="flex-row justify-end">
                    <View className="bg-indigo-500 rounded-lg px-4 py-3 max-w-[85%] shadow-sm">
                      <Text className="text-white text-sm font-['Inter-Regular']">{suggestion}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                onPress={() => setShowSuggestions(false)}
                className="mt-1"
              >
                <Text className="text-gray-400 text-xs text-center">Dismiss</Text>
              </TouchableOpacity>
            </View>
          )}
          
          <View className="flex-row items-start">
            <View className="flex-1 mr-2">
        <TextInput
          value={message}
          onChangeText={(text) => {
            setMessage(text);
            // Hide suggestions when user starts typing their own message
            if (showSuggestions && text.length > 0) {
              setShowSuggestions(false);
              setSuggestions([]);
            }
          }}
          placeholder="Type a message..."
          placeholderTextColor="#9ca3af"
                className="bg-gray-100 rounded-lg px-4 py-3 text-gray-900 font-['Inter-Regular'] min-h-[44px]"
          multiline
                maxLength={300}
                style={{
                  maxHeight: 120,
                  textAlignVertical: Platform.OS === 'android' ? 'top' : 'center',
                  paddingTop: Platform.OS === 'android' ? 12 : 12,
                  paddingBottom: Platform.OS === 'android' ? 12 : 12,
                }}
                onFocus={() => {
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, Platform.OS === 'android' ? 300 : 100);
                }}
              />
              <View className="mt-1 px-1">
                {message.length <= 250 ? (
                  <Text className="text-gray-600 text-xs font-['Inter-Regular']">
                    {250 - message.length} characters remaining
                  </Text>
                ) : (
                  <Text className="text-red-600 text-xs font-['Inter-Regular']">
                    {message.length - 250} characters exceeded
                  </Text>
                )}
              </View>
            </View>
        <TouchableOpacity
          onPress={generateSuggestions}
          className="bg-yellow-400 p-3 rounded-full mr-2"
          style={{ 
            opacity: (!loadingSuggestions && messages.length > 0 && !aiGenerating) ? 1 : 0.5,
            marginTop: 0
          }}
          disabled={loadingSuggestions || messages.length === 0 || aiGenerating}
        >
          {loadingSuggestions ? (
            <ActivityIndicator size={20} color="white" />
          ) : (
            <Lightbulb size={20} color="white" strokeWidth={2} />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={sendMessage}
              className="bg-indigo-600 p-3 rounded-full"
              style={{ 
                opacity: (message.trim() && message.length <= 250 && !sending) ? 1 : 0.5,
                marginTop: 0
              }}
              disabled={!message.trim() || message.length > 250 || sending}
            >
              {sending ? (
                <ActivityIndicator size={20} color="white" />
              ) : (
                <Send size={20} color="white" strokeWidth={2} />
              )}
        </TouchableOpacity>
      </View>
        </View>
        
      {/* Word Modal */}
      <WordModal
        word={selectedWord}
        visible={!!selectedWord}
        onClose={() => setSelectedWord(null)}
      />
      
      {/* Connection Status */}
      <ConnectionStatus
        isVisible={showConnectionStatus}
        status={connectionState}
        onTimeout={() => setShowConnectionStatus(false)}
        onRetry={() => {
          setConnectionState('reconnecting');
          reconnectAttemptsRef.current = 0; // Reset attempts on manual retry
          setupRealtimeSubscriptions();
        }}
        timeoutDuration={connectionState === 'connected' ? 2000 : 0} // Auto-hide success, keep others visible
      />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}