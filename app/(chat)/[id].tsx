import ChatBubble from '@/components/ChatBubble';
import ConnectionStatus from '@/components/ConnectionStatus';
import { CourseToggle } from '@/components/courseToggle';
import { avatarMap } from '@/constants/preloadedAvatars';
import { account, client, databases, fetchWithJwt, getDictionaryEntries, Query, RealtimeResponseEvent, restoreConsoleLogging, suppressAppwriteErrors } from '@/lib/appwrite';
import { fetchCourse, useCourse } from '@/lib/queries';
import { useDictionaryStore } from '@/store/useDictionaryStore';
import { retryConfig, withRetry } from '@/utils/retryUtils';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { ArrowLeft, Send } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import uuid from 'react-native-uuid';

const APPWRITE_CHAT_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_CHAT_DATABASE_ID!;
const APPWRITE_ROOM_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROOM_COLLECTION_ID!;
const APPWRITE_MESSAGE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_MESSAGE_COLLECTION_ID!;
const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID!;
const APPWRITE_FRIEND_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_FRIEND_COLLECTION_ID!;

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';

// Skeleton Components
const ChatLoadingSkeleton = () => (
  <SafeAreaView className="flex-1 bg-white">
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}>
      {/* Header Skeleton */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <View className="w-6 h-6 bg-gray-200 rounded mr-3" />
        <View className="relative mr-3">
          <View className="w-10 h-10 bg-gray-200 rounded-full" />
          <View className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-gray-200 rounded-full border-2 border-white" />
        </View>
        <View className="flex-1">
          <View className="h-4 bg-gray-200 rounded mb-1" style={{ width: '60%' }} />
          <View className="h-3 bg-gray-200 rounded" style={{ width: '40%' }} />
        </View>
        <View className="w-16 h-8 bg-gray-200 rounded" />
      </View>

      {/* Messages Skeleton */}
      <ScrollView className="flex-1 px-4 py-2">
        {Array.from({ length: 8 }).map((_, index) => {
          const isMe = Math.random() > 0.5;
          const messageHeight = Math.random() * 40 + 60; // Random height between 60-100
          const messageWidth = Math.random() * 100 + 180; // Random width between 180-280
          return (
            <View key={index} className={`flex-row items-start mb-4 ${isMe ? 'justify-end' : 'justify-start'}`}>
              {!isMe && (
                <View className="w-8 h-8 bg-gray-200 rounded-full mr-3" />
              )}
              <View 
                className={`bg-gray-200 rounded-lg`}
                style={{ 
                  height: messageHeight, 
                  width: messageWidth,
                  maxWidth: '75%'
                }}
              />
              {isMe && (
                <View className="w-8 h-8 bg-gray-200 rounded-full ml-3" />
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Input Skeleton */}
      <View className="px-4 py-3 bg-white border-t border-gray-200">
        <View className="flex-row items-start">
          <View className="flex-1 mr-2">
            <View className="bg-gray-200 rounded-lg px-4 py-3 h-11" />
            <View className="mt-1 px-1">
              <View className="h-3 bg-gray-200 rounded" style={{ width: '60%' }} />
            </View>
          </View>
          <View className="w-11 h-11 bg-gray-200 rounded-full" />
        </View>
      </View>
    </KeyboardAvoidingView>
  </SafeAreaView>
);

const LoadMoreMessagesSkeleton = () => (
  <View className="mb-4">
    {Array.from({ length: 3 }).map((_, index) => {
      const isMe = Math.random() > 0.5;
      const messageHeight = Math.random() * 40 + 60; // Random height between 60-100
      const messageWidth = Math.random() * 100 + 180; // Random width between 180-280
      return (
        <View key={index} className={`flex-row items-start mb-4 ${isMe ? 'justify-end' : 'justify-start'}`}>
          {!isMe && (
            <View className="w-8 h-8 bg-gray-200 rounded-full mr-3" />
          )}
          <View 
            className={`bg-gray-200 rounded-lg`}
            style={{ 
              height: messageHeight, 
              width: messageWidth,
              maxWidth: '75%'
            }}
          />
          {isMe && (
            <View className="w-8 h-8 bg-gray-200 rounded-full ml-3" />
          )}
        </View>
      );
    })}
  </View>
);

// Helper function to strip code fences from LLM output
function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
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

CRITICAL INSTRUCTION: You MUST translate the message to EXACTLY ${targetLanguage} language. Do NOT translate to any other language, even if the message is short or unclear. If the target language is Chinese (zh-CN), translate ONLY to Chinese. If the target language is English (en), translate ONLY to English. Never deviate from the specified target language.

Given the following message, please perform these 4 tasks:

1. TRANSLATE the message into ${targetLanguage} language ONLY (natural, conversational, appropriate for friendly chat between language learners). 
   - IMPORTANT: If ${targetLanguage} is "zh-CN" or contains "Chinese", translate ONLY to Chinese
   - IMPORTANT: If ${targetLanguage} is "en" or contains "English", translate ONLY to English
   - IMPORTANT: If ${targetLanguage} is "es" or contains "Spanish", translate ONLY to Spanish
   - IMPORTANT: If ${targetLanguage} is "fr" or contains "French", translate ONLY to French
   - IMPORTANT: If ${targetLanguage} is "ja" or contains "Japanese", translate ONLY to Japanese
   - IMPORTANT: If ${targetLanguage} is "ko" or contains "Korean", translate ONLY to Korean
   - Never translate to a different language than specified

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
   - Examples for Chinese: "我喜欢看Netflix！" → clickable: ["我", "喜欢", "看"] (Netflix is foreign, ！ is punctuation)
   - Examples for English: "I love café music!" → clickable: ["I", "love", "café", "music"] (! is punctuation)
   - Examples for Korean: "저는 Netflix를 봅니다." → clickable: ["저는", "를", "봅니다"] (Netflix is foreign, . is punctuation)
   - Examples for Arabic: "أنا أشاهد Netflix." → clickable: ["أنا", "أشاهد"] (Netflix is foreign, . is punctuation)
   - Examples for Thai: "ฉันดู Netflix." → clickable: ["ฉัน", "ดู"] (Netflix is foreign, . is punctuation)
   - Examples for Hindi: "मैं Netflix देखता हूँ।" → clickable: ["मैं", "देखता", "हूँ"] (Netflix is foreign, । is punctuation)
   - Examples for Russian: "Я смотрю Netflix." → clickable: ["Я", "смотрю"] (Netflix is foreign, . is punctuation)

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
Target language: ${targetLanguage}
REMINDER: Translate ONLY to ${targetLanguage}, no other language allowed.`;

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
    // console.error('Translation failed after retries:', error);
    return {
      translation: 'Translation unavailable',
      allTokens: [],
      clickableTokens: [],
      staticTokens: []
    };
  });
}

interface ChatMessage {
  id: string;
  text: string;
  translation: string;
  tokens?: string[];
  clickableTokens?: string[];
  staticTokens?: string[];
  sender: 'me' | 'other';
  timestamp: string;
  language: string;
  have_read?: boolean;
  isLastMessage?: boolean;
  saved?: boolean;
}

interface ChatRoom {
  $id: string;
  participants: string[];
  just_created: boolean;
  last_read_message: string;
  typing_users: string[];
}

interface Friend {
  name: string;
  username: string;
  avatar: string;
  language: string;
  flag: string;
  status?: 'online' | 'offline';
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [chatRoom, setChatRoom] = useState<ChatRoom | null>(null);
  const [friend, setFriend] = useState<Friend | null>(null);
  const [friendAccountDeleted, setFriendAccountDeleted] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentLearnLanguage, setCurrentLearnLanguage] = useState<string>('');
  const [isTyping, setIsTyping] = useState(false);
  const [friendTyping, setFriendTyping] = useState(false);
  const [connectionState, setConnectionState] = useState<'connected' | 'disconnected' | 'reconnecting'>('connected');
  const [showConnectionStatus, setShowConnectionStatus] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const navigation = useNavigation();
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // 🚀 OPTIMIZATION 1: Message Pagination State
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [loadingOlderMessages, setLoadingOlderMessages] = useState(false);
  const [oldestMessageId, setOldestMessageId] = useState<string | null>(null);
  const INITIAL_MESSAGE_LOAD = 25;
  const MESSAGE_BATCH_SIZE = 20;
  
  // Add suggestion system like roleplay
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Add reactive course data
  const { data: course = {} } = useCourse();
  const courseLearnLanguage = course.current_learn || '';

  // Real-time subscriptions cleanup refs
  const messageSubscriptionRef = useRef<(() => void) | null>(null);
  const roomSubscriptionRef = useRef<(() => void) | null>(null);
  const friendSubscriptionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  useEffect(() => {
    navigation.setOptions?.({
      tabBarStyle: { display: 'none' },
    });
  }, [navigation]);

  useEffect(() => {
    if (id) {
      loadChatData();
    }
  }, [id]);

  // Watch for language changes and reload messages
  useEffect(() => {
    if (courseLearnLanguage && currentUserId && id && courseLearnLanguage !== currentLearnLanguage) {
      // console.log('Language changed from', currentLearnLanguage, 'to', courseLearnLanguage);
      setCurrentLearnLanguage(courseLearnLanguage);
      
      // Check for failed translations before reloading
      if (messages.length > 0) {
        checkAndRetryFailedTranslations(courseLearnLanguage);
      }
      
      // Reload all chat data with new language
      loadChatData();
    }
  }, [courseLearnLanguage, currentUserId, id, currentLearnLanguage]);

  // New function to check and retry failed translations
  const checkAndRetryFailedTranslations = async (language: string) => {
    try {
      // Import the retry utilities
      const { detectFailedTranslations, retryFailedTranslations } = await import('@/utils/batchTranslation');
      
      // Get all messages from database for failure detection
      const allMessagesResponse = await databases.listDocuments(
        APPWRITE_CHAT_DATABASE_ID,
        APPWRITE_MESSAGE_COLLECTION_ID,
        [
          Query.equal('room', id as string),
          Query.orderAsc('$createdAt')
        ]
      );

      const failedMessageIds = detectFailedTranslations(allMessagesResponse.documents, language);
      
      if (failedMessageIds.length > 0) {
        // console.log(`🔄 [CHAT RETRY] Found ${failedMessageIds.length} failed translations for ${language}`);
        
        const retryResults = await retryFailedTranslations(
          failedMessageIds,
          allMessagesResponse.documents,
          language,
          APPWRITE_CHAT_DATABASE_ID,
          APPWRITE_MESSAGE_COLLECTION_ID
        );

        if (retryResults.length > 0) {
          console.log(`✅ [CHAT RETRY] Successfully retried ${retryResults.length} translations`);
          
          // Update UI immediately with retry results
          setMessages(prev => prev.map(msg => {
            const retryResult = retryResults.find(r => r.messageId === msg.id);
            if (retryResult) {
              return {
                ...msg,
                translation: retryResult.translation,
                tokens: retryResult.allTokens,
                clickableTokens: retryResult.clickableTokens,
                staticTokens: retryResult.staticTokens
              };
            }
            return msg;
          }));
          
          console.log(`🔄 [LANGUAGE RETRY IMMEDIATE] Updated UI for ${retryResults.length} retried messages`);
        }
      }
    } catch (error) {
      // console.error('❌ [CHAT RETRY] Failed to retry failed translations:', error);
    }
  };

  // Mark messages as read when chat is viewed
  useEffect(() => {
    const markMessagesAsRead = async () => {
      if (!currentUserId || !id || !APPWRITE_MESSAGE_COLLECTION_ID) return;

      try {
        // Get unread messages from other users in this room
        const unreadResponse = await databases.listDocuments(
          APPWRITE_CHAT_DATABASE_ID,
          APPWRITE_MESSAGE_COLLECTION_ID,
          [
            Query.equal('room', id as string),
            Query.equal('have_read', false),
            Query.notEqual('sender', currentUserId)
          ]
        );

        // Mark each unread message as read
        const updatePromises = unreadResponse.documents.map(message =>
          databases.updateDocument(
            APPWRITE_CHAT_DATABASE_ID,
            APPWRITE_MESSAGE_COLLECTION_ID,
            message.$id,
            { have_read: true }
          )
        );

        await Promise.all(updatePromises);
        
        if (unreadResponse.documents.length > 0) {
          // console.log(`Marked ${unreadResponse.documents.length} messages as read`);
        }
      } catch (error) {
        // console.error('Failed to mark messages as read:', error);
      }
    };

    // Mark messages as read when component loads and when returning to chat
    markMessagesAsRead();
  }, [currentUserId, id]);

  // Setup real-time subscriptions
  useEffect(() => {
    if (id && currentUserId) {
      // Suppress Appwrite error notifications
      suppressAppwriteErrors();
      setupRealtimeSubscriptions();
    }

    // Cleanup subscriptions on unmount
    return () => {
      cleanupSubscriptions();
      // Restore normal logging when component unmounts
      restoreConsoleLogging();
    };
  }, [id, currentUserId]);

  const setupRealtimeSubscriptions = () => {
    console.log('🔄 [REALTIME] Setting up real-time subscriptions for room:', id);

    // 1. Subscribe to new messages in this room
    try {
      const messageUnsubscribe = client.subscribe(
        [`databases.${APPWRITE_CHAT_DATABASE_ID}.collections.${APPWRITE_MESSAGE_COLLECTION_ID}.documents`],
        (response: RealtimeResponseEvent<any>) => {
          try {
            // Check for error events first
            if (response.events.some(event => event.includes('error') || event.includes('disconnect'))) {
              console.log('🔄 [REALTIME] Connection error detected (suppressed)');
              setConnectionState('disconnected');
              setShowConnectionStatus(true);
              return;
            }
            
            console.log('✅ [REALTIME] Message event received:', response.events);
            
            const createEvent = `databases.${APPWRITE_CHAT_DATABASE_ID}.collections.${APPWRITE_MESSAGE_COLLECTION_ID}.documents.*.create`;
            const updateEvent = `databases.${APPWRITE_CHAT_DATABASE_ID}.collections.${APPWRITE_MESSAGE_COLLECTION_ID}.documents.*.update`;
            
            if (response.events.some(event => event.includes('.create'))) {
              // New message created
              const newMessage = response.payload;
              if (newMessage.room === id) {
                console.log('🔄 [REALTIME] Handling new message:', newMessage.$id);
                handleNewRealtimeMessage(newMessage);
              }
            } else if (response.events.some(event => event.includes('.update'))) {
              // Message updated (e.g., marked as read, translation added)
              const updatedMessage = response.payload;
              if (updatedMessage.room === id) {
                console.log('🔄 [REALTIME] Handling updated message:', updatedMessage.$id);
                handleUpdatedRealtimeMessage(updatedMessage);
              }
            }
          } catch (error) {
            console.error('❌ [REALTIME] Message handling error:', error);
            setConnectionState('disconnected');
            setShowConnectionStatus(true);
          }
        }
      );

      messageSubscriptionRef.current = messageUnsubscribe;
      console.log('✅ [REALTIME] Message subscription established');
      
      // Mark as connected when subscription succeeds
      setConnectionState('connected');
      setShowConnectionStatus(false);
      
    } catch (error) {
      console.error('❌ [REALTIME] Failed to subscribe to messages:', error);
      setConnectionState('disconnected');
      setShowConnectionStatus(true);
    }

    // 2. Subscribe to room updates (typing indicators, etc.)
    try {
      const roomUnsubscribe = client.subscribe(
        [`databases.${APPWRITE_CHAT_DATABASE_ID}.collections.${APPWRITE_ROOM_COLLECTION_ID}.documents.${id}`],
        (response: RealtimeResponseEvent<any>) => {
          try {
            // Check for error events first
            if (response.events.some(event => event.includes('error') || event.includes('disconnect'))) {
              console.log('🔄 [REALTIME] Room connection error detected (suppressed)');
              setConnectionState('disconnected');
              setShowConnectionStatus(true);
              return;
            }
            
            // console.log('✅ [REALTIME] Room event:', response.events);
            
            if (response.events.includes('databases.*.collections.*.documents.*.update')) {
              const updatedRoom = response.payload;
              handleRoomUpdate(updatedRoom);
            }
          } catch (error) {
            console.error('❌ [REALTIME] Room handling error:', error);
            setConnectionState('disconnected');
            setShowConnectionStatus(true);
          }
        }
      );

      roomSubscriptionRef.current = roomUnsubscribe;
      console.log('✅ [REALTIME] Room subscription established');
    } catch (error) {
      console.error('❌ [REALTIME] Failed to subscribe to room updates:', error);
      setConnectionState('disconnected');
      setShowConnectionStatus(true);
    }

    // 3. Subscribe to friend status updates
    if (friend) {
      try {
        const friendId = chatRoom?.participants.find(p => p !== currentUserId);
        if (friendId) {
          const friendUnsubscribe = client.subscribe(
            [`databases.${APPWRITE_USER_DATABASE_ID}.collections.${APPWRITE_FRIEND_COLLECTION_ID}.documents.${friendId}`],
            (response: RealtimeResponseEvent<any>) => {
              try {
                // Check for error events first
                if (response.events.some(event => event.includes('error') || event.includes('disconnect'))) {
                  console.log('🔄 [REALTIME] Friend connection error detected (suppressed)');
                  setConnectionState('disconnected');
                  setShowConnectionStatus(true);
                  return;
                }
                
                // console.log('✅ [REALTIME] Friend status event:', response.events);
                
                if (response.events.includes('databases.*.collections.*.documents.*.update')) {
                  const updatedFriend = response.payload;
                  setFriend(prev => prev ? { ...prev, status: updatedFriend.status || 'offline' } : null);
                }
              } catch (error) {
                console.error('❌ [REALTIME] Friend handling error:', error);
                setConnectionState('disconnected');
                setShowConnectionStatus(true);
              }
            }
          );

          friendSubscriptionRef.current = friendUnsubscribe;
          console.log('✅ [REALTIME] Friend subscription established');
        }
      } catch (error) {
        console.error('❌ [REALTIME] Failed to subscribe to friend updates:', error);
        setConnectionState('disconnected');
        setShowConnectionStatus(true);
      }
    }
    
    console.log('✅ [REALTIME] All subscriptions established successfully');
  };

  const cleanupSubscriptions = () => {
    console.log('Cleaning up real-time subscriptions');
    
    if (messageSubscriptionRef.current) {
      messageSubscriptionRef.current();
      messageSubscriptionRef.current = null;
    }
    
    if (roomSubscriptionRef.current) {
      roomSubscriptionRef.current();
      roomSubscriptionRef.current = null;
    }
    
    if (friendSubscriptionRef.current) {
      friendSubscriptionRef.current();
      friendSubscriptionRef.current = null;
    }
  };

  const handleNewRealtimeMessage = async (newMessage: any) => {
    // console.log('Handling new real-time message:', newMessage);
    
    // Mark connection as healthy when receiving messages
    setConnectionState('connected');
    setShowConnectionStatus(false);
    
    // Convert UTC timestamp to local timezone
    const utcDate = new Date(newMessage.$createdAt);
    const localTime = utcDate.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
    });

    // Check if translation exists for current language
    const findByLanguage = (array: string[], language: string) => {
      const found = array.find(item => item.startsWith(`${language}:`));
      return found ? found.substring(language.length + 1) : null;
    };

    const existingTranslations = newMessage.translations || [];
    const existingAllTokens = newMessage.all_tokens || [];
    const existingClickableTokens = newMessage.clickable_tokens || [];
    const existingStaticTokens = newMessage.static_tokens || [];

    const existingTranslation = findByLanguage(existingTranslations, currentLearnLanguage);
    const existingAllTokensStr = findByLanguage(existingAllTokens, currentLearnLanguage);
    const existingClickableTokensStr = findByLanguage(existingClickableTokens, currentLearnLanguage);
    const existingStaticTokensStr = findByLanguage(existingStaticTokens, currentLearnLanguage);

    let chatMessage: ChatMessage;

    if (existingTranslation && existingAllTokensStr && existingClickableTokensStr && existingStaticTokensStr) {
      // Translation exists
      let allTokens: string[] = [];
      let clickableTokens: string[] = [];
      let staticTokens: string[] = [];
      
      try {
        allTokens = JSON.parse(existingAllTokensStr);
        clickableTokens = JSON.parse(existingClickableTokensStr);
        staticTokens = JSON.parse(existingStaticTokensStr);
      } catch (error) {
        // console.error('Failed to parse existing tokens:', error);
      }

      chatMessage = {
        id: newMessage.$id,
        text: newMessage.message,
        translation: existingTranslation,
        tokens: allTokens,
        clickableTokens: clickableTokens,
        staticTokens: staticTokens,
        sender: newMessage.sender === currentUserId ? 'me' : 'other',
        timestamp: localTime,
        language: currentLearnLanguage,
        have_read: newMessage.have_read || false,
        saved: newMessage.saved || false,
      };
    } else {
      // No translation, show "Translating..." and translate in background
      chatMessage = {
        id: newMessage.$id,
        text: newMessage.message,
        translation: 'Translating...',
        tokens: [],
        clickableTokens: [],
        staticTokens: [],
        sender: newMessage.sender === currentUserId ? 'me' : 'other',
        timestamp: localTime,
        language: currentLearnLanguage,
        have_read: newMessage.have_read || false,
        saved: newMessage.saved || false,
      };

      // Translate in background
      if (currentLearnLanguage) {
        translateMessageInBackground(newMessage, currentLearnLanguage);
      }
    }

    // Add message to state with proper deduplication
    setMessages(prev => {
      // Check if message already exists in current state
      const existingIndex = prev.findIndex(msg => msg.id === newMessage.$id);
      if (existingIndex !== -1) {
        // console.log('Message already exists in state, skipping duplicate');
        return prev;
      }

      const updated = [...prev, chatMessage];
      // Mark the last message for read status display
      return updated.map((msg, index) => ({
        ...msg,
        isLastMessage: index === updated.length - 1 && msg.sender === 'me'
      }));
    });

    // Mark as read if it's from the other user
    if (newMessage.sender !== currentUserId) {
      markMessageAsRead(newMessage.$id);
    }

    // Clear friend typing indicator if they sent a message
    if (newMessage.sender !== currentUserId) {
      setFriendTyping(false);
    }
  };

  const handleUpdatedRealtimeMessage = (updatedMessage: any) => {
    console.log('🔄 [REALTIME] Handling updated real-time message:', updatedMessage.$id);
    
    setMessages(prev => prev.map(msg => {
      if (msg.id === updatedMessage.$id) {
        // Check if translation was added for current language
        const findByLanguage = (array: string[], language: string) => {
          const found = array.find(item => item.startsWith(`${language}:`));
          return found ? found.substring(language.length + 1) : null;
        };

        const existingTranslations = updatedMessage.translations || [];
        const existingAllTokens = updatedMessage.all_tokens || [];
        const existingClickableTokens = updatedMessage.clickable_tokens || [];
        const existingStaticTokens = updatedMessage.static_tokens || [];

        const newTranslation = findByLanguage(existingTranslations, currentLearnLanguage);
        const newAllTokensStr = findByLanguage(existingAllTokens, currentLearnLanguage);
        const newClickableTokensStr = findByLanguage(existingClickableTokens, currentLearnLanguage);
        const newStaticTokensStr = findByLanguage(existingStaticTokens, currentLearnLanguage);

        if (newTranslation && newAllTokensStr && newClickableTokensStr && newStaticTokensStr) {
          let allTokens: string[] = [];
          let clickableTokens: string[] = [];
          let staticTokens: string[] = [];
          
          try {
            allTokens = JSON.parse(newAllTokensStr);
            clickableTokens = JSON.parse(newClickableTokensStr);
            staticTokens = JSON.parse(newStaticTokensStr);
          } catch (error) {
            // console.error('Failed to parse updated tokens:', error);
          }

          return {
            ...msg,
            translation: newTranslation,
            tokens: allTokens,
            clickableTokens: clickableTokens,
            staticTokens: staticTokens,
            have_read: updatedMessage.have_read,
            saved: updatedMessage.saved
          };
        }

        // Update read status
        return {
          ...msg,
          have_read: updatedMessage.have_read,
          saved: updatedMessage.saved
        };
      }
      return msg;
    }));
  };

  const handleRoomUpdate = (updatedRoom: any) => {
    // console.log('Handling room update:', updatedRoom);
    
    // Update local room state
    setChatRoom(updatedRoom);
    
    // Handle typing indicators (only if typing_users attribute exists)
    if (updatedRoom.hasOwnProperty('typing_users') && updatedRoom.typing_users) {
      const typingUsers = updatedRoom.typing_users || [];
      const friendTypingNow = typingUsers.some((userId: string) => userId !== currentUserId);
      setFriendTyping(friendTypingNow);
      // console.log(`👁️ Friend typing status: ${friendTypingNow}`);
    }
  };

  const markMessageAsRead = async (messageId: string) => {
    try {
      await databases.updateDocument(
        APPWRITE_CHAT_DATABASE_ID,
        APPWRITE_MESSAGE_COLLECTION_ID,
        messageId,
        { have_read: true }
      );
    } catch (error) {
      // console.error('Failed to mark message as read:', error);
    }
  };

  const translateMessageInBackground = async (messageDoc: any, language: string) => {
    try {
      const result = await translateAndTokenize(messageDoc.message, language);
      
      // Update the message document with translation
      const existingTranslations = messageDoc.translations || [];
      const existingAllTokens = messageDoc.all_tokens || [];
      const existingClickableTokens = messageDoc.clickable_tokens || [];
      const existingStaticTokens = messageDoc.static_tokens || [];

      const updatedTranslations = [...existingTranslations, `${language}:${result.translation}`];
      const updatedAllTokens = [...existingAllTokens, `${language}:${JSON.stringify(result.allTokens)}`];
      const updatedClickableTokens = [...existingClickableTokens, `${language}:${JSON.stringify(result.clickableTokens)}`];
      const updatedStaticTokens = [...existingStaticTokens, `${language}:${JSON.stringify(result.staticTokens)}`];

      await databases.updateDocument(
        APPWRITE_CHAT_DATABASE_ID,
        APPWRITE_MESSAGE_COLLECTION_ID,
        messageDoc.$id,
        {
          translations: updatedTranslations,
          all_tokens: updatedAllTokens,
          clickable_tokens: updatedClickableTokens,
          static_tokens: updatedStaticTokens
        }
      );

      console.log(`✅ Background translation completed for ${language}: "${result.translation}"`);
      
      // Update UI immediately after successful database update
      setMessages(prev => prev.map(msg => {
        if (msg.id === messageDoc.$id) {
          return {
            ...msg,
            translation: result.translation,
            tokens: result.allTokens,
            clickableTokens: result.clickableTokens,
            staticTokens: result.staticTokens
          };
        }
        return msg;
      }));
      
      console.log(`🔄 [IMMEDIATE] Updated UI for message ${messageDoc.$id} with translation: "${result.translation}"`);
    } catch (error) {
      console.error('❌ Failed to translate message in background:', error);
      
      // Update UI to show translation failed
      setMessages(prev => prev.map(msg => {
        if (msg.id === messageDoc.$id) {
          return {
            ...msg,
            translation: 'Translation failed - tap to retry'
          };
        }
        return msg;
      }));
    }
  };

  // Update typing indicator
  const updateTypingIndicator = async (typing: boolean) => {
    try {
      if (!chatRoom || !currentUserId) return;

      const currentTypingUsers = chatRoom.typing_users || [];
      let updatedTypingUsers;

      if (typing) {
        // Add user to typing list if not already there
        if (!currentTypingUsers.includes(currentUserId)) {
          updatedTypingUsers = [...currentTypingUsers, currentUserId];
        } else {
          return; // Already typing
        }
      } else {
        // Remove user from typing list
        updatedTypingUsers = currentTypingUsers.filter((userId: string) => userId !== currentUserId);
      }

      // Try to update typing_users, but don't fail if attribute doesn't exist
      try {
        await databases.updateDocument(
          APPWRITE_CHAT_DATABASE_ID,
          APPWRITE_ROOM_COLLECTION_ID,
          id as string,
          { typing_users: updatedTypingUsers }
        );

        setIsTyping(typing);
        // console.log(`✅ Typing indicator updated: ${typing ? 'started' : 'stopped'} typing`);
      } catch (updateError: any) {
        // Check if it's a schema/attribute error
        if (updateError.message?.includes('typing_users') || updateError.message?.includes('Unknown attribute')) {
          // console.log('⚠️ typing_users attribute not found in database schema. Skipping typing indicator.');
          // Still update local state for UI feedback
          setIsTyping(typing);
          return;
        }
        throw updateError; // Re-throw if it's a different error
      }
    } catch (error: any) {
      // console.error('Failed to update typing indicator:', error);
      // Don't show this error to users since typing indicators are not critical
    }
  };

  // Handle text input changes with typing indicators
  const handleMessageChange = (text: string) => {
    setMessage(text);

    if (text.trim() && !isTyping) {
      updateTypingIndicator(true);
    }

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping) {
        updateTypingIndicator(false);
      }
    }, 1000); // Stop typing after 1 second of inactivity
  };

  // 🚀 OPTIMIZATION 2: Parallel Loading with Pagination
  const loadChatData = async () => {
    try {
      setLoading(true);

      if (!APPWRITE_CHAT_DATABASE_ID || !APPWRITE_ROOM_COLLECTION_ID || !APPWRITE_USER_DATABASE_ID || !APPWRITE_FRIEND_COLLECTION_ID) {
        console.error('Missing database configuration');
        return;
      }

      // Get current user
      const user = await account.get();
      setCurrentUserId(user.$id);

      // Get course data to fetch the current learning language
      let userLearnLanguage = '';
      try {
        const courseData = await fetchCourse();
        userLearnLanguage = courseData.current_learn || '';
        setCurrentLearnLanguage(userLearnLanguage);
        console.log('Current learning language:', userLearnLanguage);
      } catch (error) {
        console.error('Failed to fetch course data:', error);
      }

      // 🚀 PARALLEL LOADING: Load room data and messages simultaneously
      const [roomDoc, messagesResponse] = await Promise.all([
        // Fetch the chat room
        databases.getDocument(
          APPWRITE_CHAT_DATABASE_ID,
          APPWRITE_ROOM_COLLECTION_ID,
          id as string
        ),
        // Load initial batch of messages if we have language
        userLearnLanguage && APPWRITE_MESSAGE_COLLECTION_ID ? databases.listDocuments(
          APPWRITE_CHAT_DATABASE_ID,
          APPWRITE_MESSAGE_COLLECTION_ID,
          [
            Query.equal('room', id as string),
            Query.orderDesc('$createdAt'), // Latest first for pagination
            Query.limit(INITIAL_MESSAGE_LOAD)
          ]
        ) : { documents: [] }
      ]);

      console.log('✅ [PARALLEL LOAD] Room and messages loaded simultaneously');
      setChatRoom(roomDoc as unknown as ChatRoom);

      // Find the other participant (friend)
      const friendId = roomDoc.participants.find((participantId: string) => participantId !== user.$id);
      
      if (friendId) {
        try {
          // Get friend info from friends collection
          const friendDoc = await databases.getDocument(
            APPWRITE_USER_DATABASE_ID,
            APPWRITE_FRIEND_COLLECTION_ID,
            friendId
          );

          setFriend({
            name: friendDoc.name || 'Unknown',
            username: friendDoc.username || 'unknown',
            avatar: friendDoc.avatar || '',
            language: 'Language Exchange', // Could be enhanced with actual language preference
            flag: '', // Remove the global flag
            status: friendDoc.status || 'offline' // Add friend's online status
          });
        } catch (error) {
          console.log('⚠️ Friend info not found (user may have deleted account), using fallback');
          // Fallback for deleted users - gray avatar and "User" name
          setFriendAccountDeleted(true);
          setFriend({
            name: 'User',
            username: 'user',
            avatar: '', // Empty avatar will show gray circle
            language: 'Language Exchange',
            flag: '',
            status: 'offline'
          });
        }
      }

      // Process messages if we got any
      if (userLearnLanguage && messagesResponse.documents.length > 0) {
        const processedMessages = processMessagesForDisplay(messagesResponse.documents.reverse(), user.$id, userLearnLanguage);
        
        // Set pagination state
        setOldestMessageId(messagesResponse.documents[messagesResponse.documents.length - 1].$id);
        setHasMoreMessages(messagesResponse.documents.length === INITIAL_MESSAGE_LOAD);
        
        setMessages(processedMessages);
        
        console.log('📥 [PAGINATION] Loaded initial messages:', {
          messagesCount: processedMessages.length,
          hasMore: messagesResponse.documents.length === INITIAL_MESSAGE_LOAD,
          oldestId: messagesResponse.documents[messagesResponse.documents.length - 1].$id
        });
        
        // Handle translations in background
        const messagesToTranslate = findMessagesToTranslate(messagesResponse.documents, userLearnLanguage);
        if (messagesToTranslate.length > 0) {
          translateMessagesInBackground(messagesToTranslate, userLearnLanguage);
        }

        // Prefetch dictionary entries for all clickable tokens
        const tokensToPrefetch = new Set<string>();
        processedMessages.forEach(message => {
          if (message.clickableTokens) {
            message.clickableTokens.forEach(token => {
              if (token && token.trim()) tokensToPrefetch.add(token.trim());
            });
          }
        });

        if (tokensToPrefetch.size > 0) {
          console.log(`🚀 [CHAT PREFETCH] Starting dictionary prefetch for ${tokensToPrefetch.size} tokens`);
          console.log('📝 [CHAT PREFETCH] Tokens:', Array.from(tokensToPrefetch));
          
          const startTime = Date.now();
          const defs: any[] = [];
          let successCount = 0;
          let failureCount = 0;
          
          await Promise.all(Array.from(tokensToPrefetch).map(async (token) => {
            try {
              const entries = await getDictionaryEntries({ language: userLearnLanguage, term: token });
              if (entries && entries.length > 0) {
                defs.push({ language: userLearnLanguage, term: token, definition: entries[0] });
                successCount++;
                console.log(`✅ [CHAT PREFETCH] Fetched "${token}"`);
              } else {
                failureCount++;
                console.log(`⚠️ [CHAT PREFETCH] No definition found for "${token}"`);
              }
            } catch (error) {
              failureCount++;
              console.error(`❌ [CHAT PREFETCH] Failed to fetch "${token}":`, error);
            }
          }));

          const duration = Date.now() - startTime;
          
          if (defs.length > 0) {
            useDictionaryStore.getState().setDefinitions(defs);
            console.log(`
🎯 [CHAT PREFETCH] Summary:
- Total tokens: ${tokensToPrefetch.size}
- Successful: ${successCount}
- Failed: ${failureCount}
- Cache rate: ${Math.round((successCount / tokensToPrefetch.size) * 100)}%
- Duration: ${duration}ms
- Avg time per token: ${Math.round(duration / tokensToPrefetch.size)}ms`);
          }
        }

        // Mark unread messages as read
        processedMessages.forEach(msg => {
          if (msg.sender === 'other' && !msg.have_read) {
            markMessageAsRead(msg.id);
          }
        });
      } else {
        setMessages([]);
        setHasMoreMessages(false);
      }

    } catch (error) {
      console.error('Failed to load chat data:', error);
      setChatRoom(null);
      setFriend(null);
    } finally {
      setLoading(false);
    }
  };

  // 🚀 OPTIMIZATION 1: Load More Messages (Pagination)
  const loadMoreMessages = async () => {
    if (!hasMoreMessages || loadingOlderMessages || !oldestMessageId || !currentUserId || !currentLearnLanguage) return;
    
    setLoadingOlderMessages(true);
    try {
      console.log('📥 [PAGINATION] Loading more messages before:', oldestMessageId);
      
      const olderMessagesResponse = await databases.listDocuments(
        APPWRITE_CHAT_DATABASE_ID,
        APPWRITE_MESSAGE_COLLECTION_ID,
        [
          Query.equal('room', id as string),
          Query.orderDesc('$createdAt'),
          Query.cursorBefore(oldestMessageId), // Load messages before the oldest we have
          Query.limit(MESSAGE_BATCH_SIZE)
        ]
      );

      if (olderMessagesResponse.documents.length > 0) {
        const olderMessages = processMessagesForDisplay(olderMessagesResponse.documents.reverse(), currentUserId, currentLearnLanguage);
        
        // Prepend older messages to the beginning
        setMessages(prev => [...olderMessages, ...prev]);
        
        // Update pagination state
        setOldestMessageId(olderMessagesResponse.documents[olderMessagesResponse.documents.length - 1].$id);
        setHasMoreMessages(olderMessagesResponse.documents.length === MESSAGE_BATCH_SIZE);
        
        console.log('📥 [PAGINATION] Loaded older messages:', {
          count: olderMessages.length,
          hasMore: olderMessagesResponse.documents.length === MESSAGE_BATCH_SIZE,
          newOldestId: olderMessagesResponse.documents[olderMessagesResponse.documents.length - 1].$id
        });

        // Handle translations for new messages
        const messagesToTranslate = findMessagesToTranslate(olderMessagesResponse.documents, currentLearnLanguage);
        if (messagesToTranslate.length > 0) {
          translateMessagesInBackground(messagesToTranslate, currentLearnLanguage);
        }

        // Prefetch dictionary entries for all clickable tokens
        const tokensToPrefetch = new Set<string>();
        olderMessages.forEach(message => {
          if (message.clickableTokens) {
            message.clickableTokens.forEach(token => {
              if (token && token.trim()) tokensToPrefetch.add(token.trim());
            });
          }
        });

        if (tokensToPrefetch.size > 0) {
          console.log(`🚀 [CHAT PREFETCH] Starting dictionary prefetch for ${tokensToPrefetch.size} tokens`);
          console.log('📝 [CHAT PREFETCH] Tokens:', Array.from(tokensToPrefetch));
          
          const startTime = Date.now();
          const defs: any[] = [];
          let successCount = 0;
          let failureCount = 0;
          
          await Promise.all(Array.from(tokensToPrefetch).map(async (token) => {
            try {
              const entries = await getDictionaryEntries({ language: currentLearnLanguage, term: token });
              if (entries && entries.length > 0) {
                defs.push({ language: currentLearnLanguage, term: token, definition: entries[0] });
                successCount++;
                console.log(`✅ [CHAT PREFETCH] Fetched "${token}"`);
              } else {
                failureCount++;
                console.log(`⚠️ [CHAT PREFETCH] No definition found for "${token}"`);
              }
            } catch (error) {
              failureCount++;
              console.error(`❌ [CHAT PREFETCH] Failed to fetch "${token}":`, error);
            }
          }));

          const duration = Date.now() - startTime;
          
          if (defs.length > 0) {
            useDictionaryStore.getState().setDefinitions(defs);
            console.log(`
🎯 [CHAT PREFETCH] Summary:
- Total tokens: ${tokensToPrefetch.size}
- Successful: ${successCount}
- Failed: ${failureCount}
- Cache rate: ${Math.round((successCount / tokensToPrefetch.size) * 100)}%
- Duration: ${duration}ms
- Avg time per token: ${Math.round(duration / tokensToPrefetch.size)}ms`);
          }
        }

        // Mark unread messages as read
        olderMessages.forEach(msg => {
          if (msg.sender === 'other' && !msg.have_read) {
            markMessageAsRead(msg.id);
          }
        });
      } else {
        setHasMoreMessages(false);
        console.log('📥 [PAGINATION] No more messages to load');
      }
    } catch (error) {
      console.error('Failed to load more messages:', error);
    } finally {
      setLoadingOlderMessages(false);
    }
  };

  // Helper function to process messages for display
  const processMessagesForDisplay = (documents: any[], currentUserId: string, language: string): ChatMessage[] => {
    const formattedMessages: ChatMessage[] = [];

    for (const doc of documents) {
      const findByLanguage = (array: string[], language: string) => {
        if (!Array.isArray(array)) return null;
        const item = array.find(item => item.startsWith(`${language}:`));
        return item ? item.split(':').slice(1).join(':') : null;
      };

      const existingTranslations = Array.isArray(doc.translations) ? doc.translations : [];
      const existingAllTokens = Array.isArray(doc.all_tokens) ? doc.all_tokens : [];
      const existingClickableTokens = Array.isArray(doc.clickable_tokens) ? doc.clickable_tokens : [];
      const existingStaticTokens = Array.isArray(doc.static_tokens) ? doc.static_tokens : [];

      const translation = findByLanguage(existingTranslations, language);
      const allTokensStr = findByLanguage(existingAllTokens, language);
      const clickableTokensStr = findByLanguage(existingClickableTokens, language);
      const staticTokensStr = findByLanguage(existingStaticTokens, language);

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

      // Convert UTC timestamp to local timezone
      const utcDate = new Date(doc.$createdAt);
      const localTime = utcDate.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
      });

      const formattedMessage: ChatMessage = {
        id: doc.$id,
        text: doc.message,
        translation: translation || 'Translating...',
        tokens: allTokens.length > 0 ? allTokens : undefined,
        clickableTokens: clickableTokens.length > 0 ? clickableTokens : undefined,
        staticTokens: staticTokens.length > 0 ? staticTokens : undefined,
        sender: doc.sender === currentUserId ? 'me' : 'other',
        timestamp: localTime,
        language: language,
        have_read: doc.have_read,
        isLastMessage: false, // Will be set later
        saved: doc.saved || false
      };

      formattedMessages.push(formattedMessage);
    }

    // Mark the last message sent by current user
    for (let i = formattedMessages.length - 1; i >= 0; i--) {
      if (formattedMessages[i].sender === 'me') {
        formattedMessages[i].isLastMessage = true;
        break;
      }
    }

    return formattedMessages;
  };

  // Helper function to find messages that need translation
  const findMessagesToTranslate = (documents: any[], language: string) => {
    const messagesToTranslate: any[] = [];

    for (const doc of documents) {
      const findByLanguage = (array: string[], language: string) => {
        if (!Array.isArray(array)) return null;
        const item = array.find(item => item.startsWith(`${language}:`));
        return item ? item.split(':').slice(1).join(':') : null;
      };

      const existingTranslations = Array.isArray(doc.translations) ? doc.translations : [];
      const existingAllTokens = Array.isArray(doc.all_tokens) ? doc.all_tokens : [];
      const existingClickableTokens = Array.isArray(doc.clickable_tokens) ? doc.clickable_tokens : [];
      const existingStaticTokens = Array.isArray(doc.static_tokens) ? doc.static_tokens : [];

      const translation = findByLanguage(existingTranslations, language);

      // Queue for translation if needed
      if (!translation || translation === 'Translating...') {
        messagesToTranslate.push({
          doc,
          existingTranslations,
          existingAllTokens,
          existingClickableTokens,
          existingStaticTokens
        });
      }
    }

    return messagesToTranslate;
  };

  const translateMessagesInBackground = async (messagesToTranslate: any[], language: string) => {
    try {
      console.log(`🚀 [BATCH CHAT] Starting batch translation for ${messagesToTranslate.length} messages`);
      
      // Import the batch translation utility
      const { batchTranslateMessages } = await import('@/utils/batchTranslation');
      
      // Step 1: Get translations first
      const translationRequests = messagesToTranslate.map(({ doc }) => ({
        messageId: doc.$id,
        text: doc.message,
        fromLanguage: 'auto',
        toLanguage: language
      }));
      
      const translationResults = await batchTranslateMessages(translationRequests);
      console.log(`✅ [BATCH CHAT] Got translation results:`, translationResults.length);
      
      // Step 2: Don't update UI immediately - let real-time subscription handle it
      console.log(`✅ [BATCH CHAT] Got translations, updating database...`);
      
      // Step 3: Only update database with successful translations
      const { batchUpdateChatMessages } = await import('@/utils/batchTranslation');
      const successfulTranslations = translationResults.filter(result => 
        result.translation !== 'Translation failed' && 
        result.translation !== 'Translation unavailable'
      );

      if (successfulTranslations.length > 0) {
        const dbUpdates = messagesToTranslate
          .filter((item, idx) => {
            const result = translationResults[idx];
            return result.translation !== 'Translation failed' && result.translation !== 'Translation unavailable';
          })
          .map((item, idx) => {
            const result = successfulTranslations[idx];
            return {
              messageId: item.doc.$id,
              databaseId: APPWRITE_CHAT_DATABASE_ID,
              collectionId: APPWRITE_MESSAGE_COLLECTION_ID,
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
        console.log(`✅ [BATCH CHAT] Updated database with ${successfulTranslations.length} successful translations`);
        
        // Update UI immediately after successful database updates
        setMessages(prev => prev.map(msg => {
          const result = translationResults.find(r => r.messageId === msg.id);
          if (result && result.translation !== 'Translation failed' && result.translation !== 'Translation unavailable') {
            return {
              ...msg,
              translation: result.translation,
              tokens: result.allTokens,
              clickableTokens: result.clickableTokens,
              staticTokens: result.staticTokens
            };
          }
          return msg;
        }));
        
        console.log(`🔄 [BATCH IMMEDIATE] Updated UI for ${successfulTranslations.length} messages`);
      }

      // Step 4: Schedule retry for failed translations
      const failedTranslations = translationResults.filter(result => 
        result.translation === 'Translation failed' || 
        result.translation === 'Translation unavailable'
      );

      if (failedTranslations.length > 0) {
        console.log(`⏰ [BATCH CHAT] Scheduling retry for ${failedTranslations.length} failed translations`);
        
        // Retry after a delay
        setTimeout(async () => {
          try {
            const { retryFailedTranslations } = await import('@/utils/batchTranslation');
            const failedMessageIds = failedTranslations.map(f => f.messageId);
            const allMessagesResponse = await databases.listDocuments(
              APPWRITE_CHAT_DATABASE_ID,
              APPWRITE_MESSAGE_COLLECTION_ID,
              [Query.equal('room', id as string)]
            );

            const retryResults = await retryFailedTranslations(
              failedMessageIds,
              allMessagesResponse.documents,
              language,
              APPWRITE_CHAT_DATABASE_ID,
              APPWRITE_MESSAGE_COLLECTION_ID
            );

            if (retryResults.length > 0) {
              console.log(`✅ [BATCH CHAT RETRY] Successfully retried ${retryResults.length} translations`);
              
              // Update UI immediately with retry results
              setMessages(prev => prev.map(msg => {
                const retryResult = retryResults.find(r => r.messageId === msg.id);
                if (retryResult) {
                  return {
                    ...msg,
                    translation: retryResult.translation,
                    tokens: retryResult.allTokens,
                    clickableTokens: retryResult.clickableTokens,
                    staticTokens: retryResult.staticTokens
                  };
                }
                return msg;
              }));
              
              console.log(`🔄 [RETRY IMMEDIATE] Updated UI for ${retryResults.length} retried messages`);
            }
          } catch (retryError) {
            console.error('❌ [BATCH CHAT] Retry attempt failed:', retryError);
          }
        }, 5000); // Retry after 5 seconds
      }
      
    } catch (error) {
      console.error('❌ [BATCH CHAT] Batch translation failed:', error);
      
      // Fallback: update UI to show translation failed for all messages
      const messageIds = messagesToTranslate.map(({ doc }) => doc.$id);
      setMessages(prev => prev.map(msg => 
        messageIds.includes(msg.id)
          ? { ...msg, translation: 'Translation failed - tap to retry' } 
          : msg
      ));
    }
  };

  const sendMessage = async () => {
    if (!message.trim() || !chatRoom || !currentUserId || message.length > 250 || sending) return;

    const messageToSend = message.trim();
    setMessage('');
    setSending(true);
    
    // Clear typing indicator when sending message
    if (isTyping) {
      updateTypingIndicator(false);
    }

    if (currentLearnLanguage) {
      try {
        // Generate translation and tokens
        const result = await translateAndTokenize(messageToSend, currentLearnLanguage);
        
        const translation = result.translation;
        const allTokens = result.allTokens;
        const clickableTokens = result.clickableTokens;
        const staticTokens = result.staticTokens;

        // Create new message document
        const docId = uuid.v4() as string;
        
        // Add to UI immediately for better UX
        const newMessage: ChatMessage = {
          id: docId,
          text: messageToSend,
          translation: translation,
          tokens: allTokens,
          clickableTokens: clickableTokens,
          staticTokens: staticTokens,
          sender: 'me',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                language: currentLearnLanguage,
          have_read: false,
          isLastMessage: true,
          saved: false
        };

        // Update previous messages to remove isLastMessage flag
        setMessages(prev => [
          ...prev.map(msg => ({ ...msg, isLastMessage: false })),
          newMessage
        ]);

        // Save to database
        await withRetry(async () => {
          await databases.createDocument(
            APPWRITE_CHAT_DATABASE_ID,
            APPWRITE_MESSAGE_COLLECTION_ID,
            docId,
            {
              room: chatRoom.$id,
              sender: currentUserId!,
              message: messageToSend,
              translations: [`${currentLearnLanguage}:${translation}`], // Store with language code
              all_tokens: [`${currentLearnLanguage}:${JSON.stringify(allTokens)}`], // Store with language code
              clickable_tokens: [`${currentLearnLanguage}:${JSON.stringify(clickableTokens)}`], // Store with language code
              static_tokens: [`${currentLearnLanguage}:${JSON.stringify(staticTokens)}`], // Store with language code
              have_read: false, // Default to unread for the recipient
              saved: false
            }
          );
        }, retryConfig.database);

          // Update room's last message
        await withRetry(async () => {
          await databases.updateDocument(
            APPWRITE_CHAT_DATABASE_ID,
            APPWRITE_ROOM_COLLECTION_ID,
            chatRoom.$id,
            {
              last_read_message: messageToSend,
              just_created: false
            }
          );
        }, retryConfig.database);
      } catch (error) {
        console.error('Failed to send message:', error);
        // Show error to user (could add error state/toast here)
        setMessage(messageToSend); // Restore the message
      } finally {
        setSending(false);
      }
    } else {
      setSending(false);
    }
  };

  const renderAvatarImage = (avatar: string) => {
    if (avatar && avatarMap[avatar]) {
      return <Image source={avatarMap[avatar]} className="w-10 h-10 rounded-full" />;
    } else if (avatar && !avatarMap[avatar]) {
      return <Image source={{ uri: avatar }} className="w-10 h-10 rounded-full" />;
    } else {
      return <View className="w-10 h-10 rounded-full bg-slate-200" />;
    }
  };

  // Handle bookmark toggle
  const handleBookmarkPress = async (messageId: string, currentSaved: boolean) => {
    try {
      const newSavedState = !currentSaved;
      
      // Update UI immediately for better UX
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, saved: newSavedState } : msg
      ));

      // Update database
      await withRetry(async () => {
        await databases.updateDocument(
          APPWRITE_CHAT_DATABASE_ID,
          APPWRITE_MESSAGE_COLLECTION_ID,
          messageId,
          {
            saved: newSavedState
          }
        );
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

  // Generate conversation suggestions
  const generateSuggestions = async () => {
    if (!friend || messages.length === 0) return;
    
    try {
      // Get the last few messages for context
      const recentMessages = messages.slice(-5).map(msg => 
        `${msg.sender === 'me' ? 'You' : friend.name}: ${msg.text}`
      ).join('\n');
      
      const prompt = `You are a multilingual language learning assistant helping a user practice ${currentLearnLanguage} in a friendly chat conversation.

CRITICAL LANGUAGE INSTRUCTION: You MUST generate ALL suggestions in EXACTLY ${currentLearnLanguage} language. Do NOT use any other language under any circumstances.

IMPORTANT LANGUAGE MAPPING - Generate suggestions ONLY in the specified target language:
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

TARGET LANGUAGE ENFORCEMENT FOR ${currentLearnLanguage}:
- ALL suggestions must be in ${currentLearnLanguage} ONLY
- If ${currentLearnLanguage} is "zh-CN" or contains "Chinese", ALL suggestions must be in Chinese
- If ${currentLearnLanguage} is "en" or contains "English", ALL suggestions must be in English  
- If ${currentLearnLanguage} is "es" or contains "Spanish", ALL suggestions must be in Spanish
- If ${currentLearnLanguage} is "fr" or contains "French", ALL suggestions must be in French
- If ${currentLearnLanguage} is "ja" or contains "Japanese", ALL suggestions must be in Japanese
- If ${currentLearnLanguage} is "ko" or contains "Korean", ALL suggestions must be in Korean
- NEVER mix languages in your response

CONTEXT:
- You're chatting with: "${friend.name}"
- Learning language: ${currentLearnLanguage}
- This is a friendly language exchange conversation

RECENT CONVERSATION:
${recentMessages}

TASK: Generate exactly 3 short, natural reply suggestions for the user to respond to their friend's last message. Each suggestion MUST:
- Be written in ${currentLearnLanguage} language ONLY
- Be contextually appropriate to the conversation
- Be 5-15 words long
- Sound natural and conversational for friends chatting
- Advance the conversation naturally
- NOT contain any words from other languages

CRITICAL FORMATTING: Your response must be EXACTLY in this format (no numbering, no extra text, no explanations, no other languages):
[suggestion 1 in ${currentLearnLanguage}]###[suggestion 2 in ${currentLearnLanguage}]###[suggestion 3 in ${currentLearnLanguage}]

REMINDER: ALL suggestions must be in ${currentLearnLanguage} language ONLY. Do not use English, Chinese, or any other language if the target is different.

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
        
        // Validate format: should contain exactly 2 ### separators (3 suggestions)
        const parts = cleanResponse.split('###');
        if (parts.length === 3 && parts.every(part => part.trim().length > 0 && part.trim().length <= 100)) {
          const validSuggestions = parts.map(part => part.trim());
          setSuggestions(validSuggestions);
          setShowSuggestions(true);
          console.log(`✅ [CHAT SUGGESTIONS] Generated valid suggestions in ${currentLearnLanguage}:`, validSuggestions);
          return;
        } else {
          console.warn(`⚠️ [CHAT SUGGESTIONS] Invalid format: expected 3 parts, got ${parts.length}, retrying...`);
        }
        
        if (attempt === 3) {
          throw new Error('Failed to generate properly formatted suggestions in correct language after 3 attempts');
        }
      }
    } catch (error) {
      console.error('❌ [CHAT SUGGESTIONS] Failed to generate suggestions:', error);
    }
  };

  const selectSuggestion = (suggestion: string) => {
    setMessage(suggestion);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  if (loading) {
    return <ChatLoadingSkeleton />;
  }

  if (!chatRoom || !friend) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-900 text-lg">Chat not found</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4 px-4 py-2 bg-indigo-600 rounded-lg">
          <Text className="text-white">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView 
        className="flex-1" 
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        enabled={true}
      >
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#111827" strokeWidth={2} />
        </TouchableOpacity>
        <View className="relative mr-3">
          {renderAvatarImage(friend.avatar)}
          {friend.status === 'online' && (
            <View className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white" />
          )}
        </View>
        <View className="flex-1">
          <Text className="text-gray-900 font-semibold font-['Inter-SemiBold']">{friend.name}</Text>
          <Text className="text-gray-500 text-sm font-['Inter-Regular']">@{friend.username}</Text>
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
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* 🚀 OPTIMIZATION 1: Load More Messages Button */}
        {hasMoreMessages && (
          <View className="mb-4">
            <TouchableOpacity
              onPress={loadMoreMessages}
              disabled={loadingOlderMessages}
              className="bg-gray-100 border border-gray-200 rounded-lg py-3 px-4 items-center"
              activeOpacity={0.7}
            >
              {loadingOlderMessages ? (
                <View className="flex-row items-center">
                  <ActivityIndicator size="small" color="#6b7280" className="mr-2" />
                  <Text className="text-gray-600 font-medium">Loading older messages...</Text>
                </View>
              ) : (
                <Text className="text-gray-700 font-medium">Load {MESSAGE_BATCH_SIZE} more messages</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Show skeleton messages when loading older messages */}
        {loadingOlderMessages && <LoadMoreMessagesSkeleton />}

        {messages.length === 0 ? (
          <View className="flex-1 justify-center items-center py-20">
            <Text className="text-gray-500 text-center">No messages yet. Start the conversation!</Text>
          </View>
        ) : (
          <>
            {messages.map((msg, index) => (
              <ChatBubble
                key={`${msg.id}-${index}`}
                message={msg}
                onBookmarkPress={handleBookmarkPress}
              />
            ))}
            {friendTyping && (
              <View className="flex-row items-start mb-4">
                <View className="mr-3">
                  {renderAvatarImage(friend.avatar)}
                </View>
                <View className="bg-gray-100 rounded-lg px-4 py-3 max-w-[75%]">
                  <View className="flex-row items-center space-x-1">
                    <View className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" />
                    <View className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                    <View className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                  </View>
                  <Text className="text-gray-500 text-xs mt-1">{friend.name} is typing...</Text>
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
        
      {/* Input */}
      {friendAccountDeleted ? (
        <View className="px-4 py-4 bg-gray-50 border-t border-gray-200">
          <View className="bg-gray-50 rounded-lg px-4 py-3 items-center">
            <Text className="text-gray-500 text-sm font-['Inter-Regular'] text-center">
              This user is no longer available. You can't send new messages.
            </Text>
          </View>
        </View>
      ) : (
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
      )}
      
      {/* Connection Status */}
      <ConnectionStatus
        isVisible={showConnectionStatus}
        status={connectionState}
        onTimeout={() => setShowConnectionStatus(false)}
        onRetry={() => {
          setConnectionState('reconnecting');
          setShowConnectionStatus(true);
          setupRealtimeSubscriptions();
        }}
        timeoutDuration={connectionState === 'connected' ? 2000 : 0} // Auto-hide success, keep others visible
      />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}