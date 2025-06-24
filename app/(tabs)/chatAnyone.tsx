import { router } from 'expo-router';
import { Search, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CourseToggle } from '../../components/courseToggle';

const mockChats = [
  {
    id: '1',
    name: 'María González',
    lastMessage: 'Hola! ¿Cómo estás hoy?',
    timestamp: '2m ago',
    language: 'es',
    flag: '🇪🇸',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    unread: 2,
    online: true,
  },
  {
    id: '2',
    name: 'Jean-Pierre Dubois',
    lastMessage: 'Merci beaucoup pour la leçon!',
    timestamp: '15m ago',
    language: 'fr',
    flag: '🇫🇷',
    avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    unread: 0,
    online: false,
  },
  {
    id: '3',
    name: 'Yuki Tanaka',
    lastMessage: 'こんにちは！元気ですか？',
    timestamp: '1h ago',
    language: 'ja',
    flag: '🇯🇵',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    unread: 1,
    online: true,
  },
  {
    id: '4',
    name: 'Hans Mueller',
    lastMessage: 'Guten Tag! Wie geht es dir?',
    timestamp: '3h ago',
    language: 'de',
    flag: '🇩🇪',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    unread: 0,
    online: false,
  },
];

export default function ChatListScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredChats = mockChats.filter(chat =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="pt-4 pt-3 bg-white border-b border-gray-200">
        <View className="flex-row items-center mb-8">
          <CourseToggle />
          <Text className="mr-32 -ml-20 text-[18px] font-semibold text-[#393B3C] font-poppins">Chat With Anyone</Text>
        </View>
        </View>
        {/* Search Bar */}
        <View className="mx-4 mt-4 flex-row items-center rounded-xl px-3 py-4 bg-white border border-gray-400">
          <Search size={18} color="#6b7280" strokeWidth={2} />
          <TextInput
            placeholder="Search conversations..."
            placeholderTextColor="#9ca3af"
            className="flex-1 ml-3 text-gray-900 font-['Inter-Regular']"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
      </View>
    

      {/* Chat List */}
      <ScrollView className="flex-1">
        <View className="px-4 py-2">
          <TouchableOpacity className="flex-row items-center py-3 mb-2 bg-white rounded-lg px-3 shadow-sm" style={{elevation:2,shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.1,shadowRadius:2}}>
            <View className="bg-indigo-700 p-3 rounded-full mr-3">
              <Users size={20} color="white" strokeWidth={2} />
            </View>
            <View className="flex-1">
              <Text className="text-indigo-600 font-semibold font-['Inter-SemiBold']">Find Language Partners</Text>
              <Text className="text-gray-500 text-xs font-['Inter-Regular']">Connect with native speakers</Text>
            </View>
          </TouchableOpacity>
        </View>
        {filteredChats.map((chat) => (
          <TouchableOpacity
            key={chat.id}
            className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100"
            onPress={() => router.push(`/(chat)/${chat.id}`)}
          >
            <View className="relative mr-3">
              <Image
                source={{ uri: chat.avatar }}
                className="w-12 h-12 rounded-full"
              />
              {chat.online && <View className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white" />}
            </View>
            <View className="flex-1">
              <View className="flex-row items-center justify-between mb-1">
                <View className="flex-row items-center">
                  <Text className="text-gray-900 font-semibold mr-2 font-['Inter-SemiBold']">{chat.name}</Text>
                  <Text className="text-lg">{chat.flag}</Text>
                </View>
                <Text className="text-gray-400 text-xs font-['Inter-Regular']">{chat.timestamp}</Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-gray-500 flex-1 mr-2 font-['Inter-Regular']" numberOfLines={1}>
                  {chat.lastMessage}
                </Text>
                {chat.unread > 0 && (
                  <View className="bg-indigo-100 rounded-full px-2 py-0.5 min-w-[20px] items-center">
                    <Text className="text-indigo-600 text-xs font-bold font-['Inter-Bold']">{chat.unread}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}