import ChatBubble from '@/components/ChatBubble';
import WordModal from '@/components/WordModal';
import { avatarMap } from '@/constants/preloadedAvatars';
import { account, databases, fetchWithJwt, Query } from '@/lib/appwrite';
import { fetchCourse } from '@/lib/queries';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { ArrowLeft, Languages, Send } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const APPWRITE_CHAT_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_CHAT_DATABASE_ID!;
const APPWRITE_ROOM_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROOM_COLLECTION_ID!;
const APPWRITE_MESSAGE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_MESSAGE_COLLECTION_ID!;
const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID!;
const APPWRITE_FRIEND_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_FRIEND_C0LLECTION_ID!;

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';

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
  const prompt = `You are a multilingual expert language assistant. 

Given the following message, please perform these 4 tasks:

1. TRANSLATE the message into ${targetLanguage} language (natural, conversational, appropriate for friendly chat between language learners)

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

  try {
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
  } catch (error) {
    console.error('Translation failed:', error);
    return {
      translation: 'Translation unavailable',
      allTokens: [],
      clickableTokens: [],
      staticTokens: []
    };
  }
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
}

interface ChatRoom {
  $id: string;
  participants: string[];
  just_created: boolean;
  last_read_message: string;
}

interface Friend {
  name: string;
  username: string;
  avatar: string;
  language: string;
  flag: string;
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedWord, setSelectedWord] = useState<{ word: string; definition: string; pronunciation: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatRoom, setChatRoom] = useState<ChatRoom | null>(null);
  const [friend, setFriend] = useState<Friend | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentLearnLanguage, setCurrentLearnLanguage] = useState<string>('');
  const scrollViewRef = useRef<ScrollView>(null);
  const navigation = useNavigation();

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

      // Fetch the chat room
      const roomDoc = await databases.getDocument(
        APPWRITE_CHAT_DATABASE_ID,
        APPWRITE_ROOM_COLLECTION_ID,
        id as string
      );

      setChatRoom(roomDoc as unknown as ChatRoom);

      // Find the other participant (friend)
      const friendId = roomDoc.participants.find((participantId: string) => participantId !== user.$id);
      
      if (friendId) {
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
          flag: '🌐' // Default flag, could be enhanced with actual country/language
        });
      }

      // Load messages if message collection exists - pass the language directly
      if (APPWRITE_MESSAGE_COLLECTION_ID && userLearnLanguage) {
        await loadMessages(id as string, user.$id, userLearnLanguage);
      }

    } catch (error) {
      console.error('Failed to load chat data:', error);
      setChatRoom(null);
      setFriend(null);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (roomId: string, currentUserId: string, language: string) => {
    try {
      if (!APPWRITE_CHAT_DATABASE_ID || !APPWRITE_MESSAGE_COLLECTION_ID) {
        return;
      }

      const messagesResponse = await databases.listDocuments(
        APPWRITE_CHAT_DATABASE_ID,
        APPWRITE_MESSAGE_COLLECTION_ID,
        [
          Query.equal('room', roomId),
          Query.orderAsc('$createdAt')
        ]
      );

      const formattedMessages: ChatMessage[] = [];
      const messagesToTranslate: any[] = [];

      // Helper function to find language-specific data
      const findByLanguage = (array: string[], language: string) => {
        const found = array.find(item => item.startsWith(`${language}:`));
        return found ? found.substring(language.length + 1) : null;
      };

      for (const doc of messagesResponse.documents) {
        // Check if we have translation for current user's language
        const existingTranslations = doc.translations || [];
        const existingAllTokens = doc.all_tokens || [];
        const existingClickableTokens = doc.clickable_tokens || [];
        const existingStaticTokens = doc.static_tokens || [];

        const existingTranslation = findByLanguage(existingTranslations, language);
        const existingAllTokensStr = findByLanguage(existingAllTokens, language);
        const existingClickableTokensStr = findByLanguage(existingClickableTokens, language);
        const existingStaticTokensStr = findByLanguage(existingStaticTokens, language);

        // Convert UTC timestamp to local timezone
        const utcDate = new Date(doc.$createdAt);
        const localTime = utcDate.toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit',
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
        });

        if (existingTranslation && existingAllTokensStr && existingClickableTokensStr && existingStaticTokensStr) {
          // Translation exists for current user's language, use it
          let allTokens: string[] = [];
          let clickableTokens: string[] = [];
          let staticTokens: string[] = [];
          
          try {
            allTokens = JSON.parse(existingAllTokensStr);
            clickableTokens = JSON.parse(existingClickableTokensStr);
            staticTokens = JSON.parse(existingStaticTokensStr);
          } catch (error) {
            console.error('Failed to parse existing tokens:', error);
          }

          formattedMessages.push({
            id: doc.$id,
            text: doc.message,
            translation: existingTranslation,
            tokens: allTokens,
            clickableTokens: clickableTokens,
            staticTokens: staticTokens,
            sender: doc.sender === currentUserId ? 'me' : 'other',
            timestamp: localTime,
            language: language,
          });
          
          console.log(`Using existing translation for ${language}:`, existingTranslation);
        } else {
          // No translation exists, show "Translating..." and add to queue
          formattedMessages.push({
            id: doc.$id,
            text: doc.message,
            translation: 'Translating...',
            tokens: [],
            clickableTokens: [],
            staticTokens: [],
            sender: doc.sender === currentUserId ? 'me' : 'other',
            timestamp: localTime,
            language: language,
          });

          // Add to translation queue
          messagesToTranslate.push({
            doc,
            existingTranslations,
            existingAllTokens,
            existingClickableTokens,
            existingStaticTokens
          });
        }
      }

      // Display messages immediately (some with "Translating...")
      setMessages(formattedMessages);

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
    for (const { doc, existingTranslations, existingAllTokens, existingClickableTokens, existingStaticTokens } of messagesToTranslate) {
      try {
        console.log(`Generating translation for ${language} from message: ${doc.message}`);
        const result = await translateAndTokenize(doc.message, language);
        
        const translation = result.translation;
        const allTokens = result.allTokens;
        const clickableTokens = result.clickableTokens;
        const staticTokens = result.staticTokens;

        // Update the specific message in the UI
        setMessages(prev => prev.map(msg => 
          msg.id === doc.$id 
            ? { 
                ...msg, 
                translation, 
                tokens: allTokens,
                clickableTokens,
                staticTokens
              } 
            : msg
        ));

        // Update the database
        const updatedTranslations = [...existingTranslations, `${language}:${translation}`];
        const updatedAllTokens = [...existingAllTokens, `${language}:${JSON.stringify(allTokens)}`];
        const updatedClickableTokens = [...existingClickableTokens, `${language}:${JSON.stringify(clickableTokens)}`];
        const updatedStaticTokens = [...existingStaticTokens, `${language}:${JSON.stringify(staticTokens)}`];

        await databases.updateDocument(
          APPWRITE_CHAT_DATABASE_ID,
          APPWRITE_MESSAGE_COLLECTION_ID,
          doc.$id,
          {
            translations: updatedTranslations,
            all_tokens: updatedAllTokens,
            clickable_tokens: updatedClickableTokens,
            static_tokens: updatedStaticTokens
          }
        );
        
        console.log(`Successfully added translation for ${language}:`, translation);
      } catch (error) {
        console.error('Failed to generate translation:', error);
        
        // Update the message with error state
        setMessages(prev => prev.map(msg => 
          msg.id === doc.$id 
            ? { ...msg, translation: 'Translation failed' } 
            : msg
        ));
      }
    }
  };

  const sendMessage = async () => {
    if (message.trim() && chatRoom && currentUserId) {
      const messageToSend = message; // Store message before clearing
      const tempMessageId = `temp_${Date.now()}`;
      
      try {
        // Optimistically add message to UI with pending translation
        const tempMessage: ChatMessage = {
          id: tempMessageId,
          text: messageToSend,
          translation: 'Translating...',
          tokens: [],
          sender: 'me',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language: 'en',
      };
        setMessages(prev => [...prev, tempMessage]);
      setMessage('');

        // Get translation and tokens using Gemini AI
        let translation = 'Translation unavailable';
        let allTokens: string[] = [];
        let clickableTokens: string[] = [];
        let staticTokens: string[] = [];
        
        if (currentLearnLanguage.trim()) {
          try {
            const result = await translateAndTokenize(messageToSend, currentLearnLanguage);
            translation = result.translation;
            allTokens = result.allTokens;
            clickableTokens = result.clickableTokens;
            staticTokens = result.staticTokens;
            console.log('Translation result:', translation);
            console.log('All tokens:', allTokens);
            console.log('Clickable tokens:', clickableTokens);
            console.log('Static tokens:', staticTokens);
          } catch (error) {
            console.error('Translation error:', error);
          }
        }

        // Update the message with translation and tokens (using allTokens for display)
        setMessages(prev => prev.map(msg => 
          msg.id === tempMessageId 
            ? { 
                ...msg, 
                translation, 
                tokens: allTokens, // For UI display
                language: currentLearnLanguage,
                clickableTokens, // For interaction
                staticTokens // For styling
              } 
            : msg
        ));

        // Save message to database with proper schema
        if (APPWRITE_MESSAGE_COLLECTION_ID && APPWRITE_CHAT_DATABASE_ID) {
          const docId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          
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
              static_tokens: [`${currentLearnLanguage}:${JSON.stringify(staticTokens)}`] // Store with language code
            }
          );

          // Update the message ID to the real database ID
          setMessages(prev => prev.map(msg => 
            msg.id === tempMessageId 
              ? { ...msg, id: docId } 
              : msg
          ));

          // Update room's last message
          await databases.updateDocument(
            APPWRITE_CHAT_DATABASE_ID,
            APPWRITE_ROOM_COLLECTION_ID,
            chatRoom.$id,
            {
              last_read_message: messageToSend,
              just_created: false
            }
          );
        }
      } catch (error) {
        console.error('Failed to send message:', error);
        // Remove the failed message from UI
        setMessages(prev => prev.filter(msg => msg.id !== tempMessageId));
        // Show error to user (could add error state/toast here)
        setMessage(messageToSend); // Restore the message
      }
    }
  };

  const handleWordPress = (word: string) => {
    const definitions: { [key: string]: { definition: string; pronunciation: string } } = {
      'hola': { definition: 'Hello - A greeting used when meeting someone', pronunciation: '/ˈo.la/' },
      'cómo': { definition: 'How - Used to ask about the manner or way something is done', pronunciation: '/ˈko.mo/' },
      'estás': { definition: 'You are - Second person singular of the verb "estar" (to be)', pronunciation: '/esˈtas/' },
      'muy': { definition: 'Very - An adverb used to intensify adjectives', pronunciation: '/mui/' },
      'bien': { definition: 'Well/Good - Used to express that something is fine or good', pronunciation: '/bien/' },
      'quieres': { definition: 'You want - Second person singular of "querer" (to want)', pronunciation: '/ˈkje.res/' },
      'practicar': { definition: 'To practice - Verb meaning to do something repeatedly to improve', pronunciation: '/prak.tiˈkar/' },
      'español': { definition: 'Spanish - The language or relating to Spain', pronunciation: '/es.paˈɲol/' },
      'conmigo': { definition: 'With me - Preposition "con" + pronoun "mí"', pronunciation: '/konˈmi.ɣo/' },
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

  const renderAvatarImage = (avatar: string) => {
    if (avatar && avatarMap[avatar]) {
      return <Image source={avatarMap[avatar]} className="w-10 h-10 rounded-full" />;
    } else if (avatar && !avatarMap[avatar]) {
      return <Image source={{ uri: avatar }} className="w-10 h-10 rounded-full" />;
    } else {
      return <View className="w-10 h-10 rounded-full bg-slate-200" />;
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text className="text-gray-600 mt-4">Loading chat...</Text>
      </SafeAreaView>
    );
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
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#111827" strokeWidth={2} />
        </TouchableOpacity>
          {renderAvatarImage(friend.avatar)}
          <View className="flex-1 ml-3">
          <View className="flex-row items-center">
              <Text className="text-gray-900 font-semibold mr-2 font-['Inter-SemiBold']">{friend.name}</Text>
              <Text className="text-lg">{friend.flag}</Text>
          </View>
            <Text className="text-gray-500 text-sm font-['Inter-Regular']">@{friend.username}</Text>
        </View>
        <TouchableOpacity className="p-2">
          <Languages size={20} color="#6b7280" strokeWidth={2} />
        </TouchableOpacity>
      </View>
        
      {/* Messages */}
      <ScrollView 
        ref={scrollViewRef}
        className="flex-1 px-4 py-2"
        showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
      >
          {messages.length === 0 ? (
            <View className="flex-1 justify-center items-center py-20">
              <Text className="text-gray-500 text-center">No messages yet. Start the conversation!</Text>
            </View>
          ) : (
            messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            onWordPress={handleWordPress}
          />
            ))
          )}
      </ScrollView>
        
      {/* Input */}
        <View className="px-4 py-3 bg-white border-t border-gray-200">
          <View className="flex-row items-start">
            <View className="flex-1 mr-2">
              <TextInput
                value={message}
                onChangeText={setMessage}
                placeholder="Type a message..."
                placeholderTextColor="#9ca3af"
                className="bg-gray-100 rounded-lg px-4 py-3 text-gray-900 font-['Inter-Regular'] min-h-[44px]"
                multiline
                maxLength={300}
                style={{
                  maxHeight: 120,
                  textAlignVertical: 'top',
                  paddingTop: 12,
                  paddingBottom: 12,
                }}
                onFocus={() => {
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 100);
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
                opacity: (message.trim() && message.length <= 250) ? 1 : 0.5,
                marginTop: 0
              }}
              disabled={!message.trim() || message.length > 250}
            >
              <Send size={20} color="white" strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>
        
      {/* Word Modal */}
      <WordModal
        word={selectedWord}
        visible={!!selectedWord}
        onClose={() => setSelectedWord(null)}
      />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}