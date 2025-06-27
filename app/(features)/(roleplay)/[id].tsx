import ChatBubble from '@/components/ChatBubble';
import WordModal from '@/components/WordModal';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { ArrowLeft, Languages, Send } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const mockMessages = [
  {
    id: '1',
    text: 'Hola! ¿Cómo estás hoy?',
    translation: 'Hello! How are you today?',
    sender: 'other' as const,
    timestamp: '10:30 AM',
    language: 'es',
  },
  {
    id: '2',
    text: 'Hi! I\'m doing great, thanks for asking. How about you?',
    translation: '¡Hola! Estoy muy bien, gracias por preguntar. ¿Y tú?',
    sender: 'me' as const,
    timestamp: '10:32 AM',
    language: 'en',
  },
  {
    id: '3',
    text: 'Estoy muy bien también. ¿Quieres practicar español conmigo?',
    translation: 'I\'m doing very well too. Do you want to practice Spanish with me?',
    sender: 'other' as const,
    timestamp: '10:33 AM',
    language: 'es',
  },
  {
    id: '4',
    text: '¡Por supuesto! Me encantaría practicar contigo.',
    translation: 'Of course! I would love to practice with you.',
    sender: 'me' as const,
    timestamp: '10:35 AM',
    language: 'es',
  },
];

const chatInfo = {
  '1': { name: 'María González', flag: '🇪🇸', language: 'Spanish', avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop' },
  '2': { name: 'Jean-Pierre Dubois', flag: '🇫🇷', language: 'French', avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop' },
  '3': { name: 'Yuki Tanaka', flag: '🇯🇵', language: 'Japanese', avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop' },
  '4': { name: 'Hans Mueller', flag: '🇩🇪', language: 'German', avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop' },
};

export default function RolePlayChat() {
  const { id } = useLocalSearchParams();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState(mockMessages);
  const [selectedWord, setSelectedWord] = useState<{ word: string; definition: string; pronunciation: string } | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const navigation = useNavigation();
  
  const chat = chatInfo[id as keyof typeof chatInfo];

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  useEffect(() => {
    navigation.setOptions?.({
      tabBarStyle: { display: 'none' },
    });
  }, [navigation]);

  const sendMessage = () => {
    if (message.trim()) {
      const newMessage = {
        id: Date.now().toString(),
        text: message,
        translation: 'Translation would appear here',
        sender: 'me' as const,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language: 'en',
      };
      setMessages([...messages, newMessage]);
      setMessage('');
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

  if (!chat) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-900 text-lg">Chat not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#111827" strokeWidth={2} />
        </TouchableOpacity>
        <Image source={{ uri: chat.avatar }} className="w-10 h-10 rounded-full mr-3" />
        <View className="flex-1">
          <View className="flex-row items-center">
            <Text className="text-gray-900 font-semibold mr-2 font-['Inter-SemiBold']">{chat.name}</Text>
            <Text className="text-lg">{chat.flag}</Text>
          </View>
          <Text className="text-gray-500 text-sm font-['Inter-Regular']">Learning {chat.language}</Text>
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
      >
        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            onWordPress={handleWordPress}
          />
        ))}
      </ScrollView>
      {/* Input */}
      <View className="flex-row items-end px-4 py-3 bg-white border-t border-gray-200">
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Type a message..."
          placeholderTextColor="#9ca3af"
          className="flex-1 bg-gray-100 rounded-lg px-4 py-2 text-gray-900 font-['Inter-Regular'] mr-2"
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          onPress={sendMessage}
          className="bg-indigo-100 p-3 rounded-full"
          style={{ opacity: message.trim() ? 1 : 0.5 }}
          disabled={!message.trim()}
        >
          <Send size={20} color="#4f46e5" strokeWidth={2} />
        </TouchableOpacity>
      </View>
      {/* Word Modal */}
      <WordModal
        word={selectedWord}
        visible={!!selectedWord}
        onClose={() => setSelectedWord(null)}
      />
    </SafeAreaView>
  );
}