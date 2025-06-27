import { avatarMap } from '@/constants/preloadedAvatars';
import { account, databases, Query } from '@/lib/appwrite';
import { router, useFocusEffect } from 'expo-router';
import { Search } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CourseToggle } from '../../components/courseToggle';

const APPWRITE_CHAT_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_CHAT_DATABASE_ID;
const APPWRITE_ROOM_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROOM_COLLECTION_ID;
const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID;
const APPWRITE_FRIEND_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_FRIEND_C0LLECTION_ID;

interface ChatRoom {
  $id: string;
  participants: string[];
  just_created: boolean;
  last_read_message: string;
  friendName: string;
  friendUsername: string;
  friendAvatar: string;
  friendStatus: 'online' | 'offline';
}

export default function ChatListScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Reload rooms when screen comes into focus (including initial load)
  useFocusEffect(
    useCallback(() => {
      loadChatRooms();
    }, [])
  );

  const loadChatRooms = async () => {
    try {
      setLoading(true);

      // Get current user
      const user = await account.get();
      setCurrentUserId(user.$id);

      if (!APPWRITE_CHAT_DATABASE_ID || !APPWRITE_ROOM_COLLECTION_ID) {
        console.error('Missing chat database configuration');
        setRooms([]);
        return;
      }

      // Fetch rooms where current user is a participant
      const roomsResponse = await databases.listDocuments(
        APPWRITE_CHAT_DATABASE_ID,
        APPWRITE_ROOM_COLLECTION_ID,
        [
          Query.contains('participants', user.$id),
          Query.orderDesc('$updatedAt')
        ]
      );

      // Get friend information for each room
      const roomsWithFriendInfo: ChatRoom[] = [];
      
      for (const room of roomsResponse.documents) {
        // Find the other participant (friend)
        const friendId = room.participants.find((id: string) => id !== user.$id);
        
        if (friendId) {
          try {
            // Get friend info from friends collection
            const friendDoc = await databases.getDocument(
              APPWRITE_USER_DATABASE_ID!,
              APPWRITE_FRIEND_COLLECTION_ID!,
              friendId
            );

            roomsWithFriendInfo.push({
              $id: room.$id,
              participants: room.participants,
              just_created: room.just_created,
              last_read_message: room.last_read_message,
              friendName: friendDoc.name || 'Unknown',
              friendUsername: friendDoc.username || 'unknown',
              friendAvatar: friendDoc.avatar || '',
              friendStatus: 'offline' // Default to offline, could be enhanced with real-time presence
            });
          } catch (error) {
            console.error(`Failed to get friend info for ${friendId}:`, error);
          }
        }
      }

      setRooms(roomsWithFriendInfo);
    } catch (error) {
      console.error('Failed to load chat rooms:', error);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const renderAvatarImage = (avatar: string) => {
    if (avatar && avatarMap[avatar]) {
      return <Image source={avatarMap[avatar]} className="w-12 h-12 rounded-full" />;
    } else if (avatar && !avatarMap[avatar]) {
      return <Image source={{ uri: avatar }} className="w-12 h-12 rounded-full" />;
    } else {
      return <View className="w-12 h-12 rounded-full bg-slate-200" />;
    }
  };

  const filteredRooms = rooms.filter(room =>
    room.friendName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    room.friendUsername.toLowerCase().includes(searchQuery.toLowerCase())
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
          <TouchableOpacity 
            className="flex-row items-center py-3 mb-2 bg-white rounded-lg px-3 shadow-sm" 
            style={{elevation:2,shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.1,shadowRadius:2}} 
            onPress={() => router.push('/(friends)/manageFriends')}
          >
            <View className="bg-indigo-700 p-3 rounded-full mr-3">
              <Image source={require('@/assets/icons/manage.png')} style={{ width: 20, height: 20, tintColor: 'white' }} />
            </View>
            <View className="flex-1">
              <Text className="text-indigo-600 font-semibold font-['Inter-SemiBold']">Manage Friends</Text>
              <Text className="text-gray-500 text-xs font-['Inter-Regular']">Connect to chat with your friends</Text>
            </View>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View className="flex-1 justify-center items-center py-20">
            <ActivityIndicator size="large" color="#4f46e5" />
            <Text className="text-slate-600 mt-4">Loading conversations...</Text>
          </View>
        ) : filteredRooms.length > 0 ? (
          filteredRooms.map((room) => (
            <TouchableOpacity
              key={room.$id}
              className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100"
              onPress={() => router.push(`/(chat)/${room.$id}`)}
            >
              <View className="relative mr-3">
                {renderAvatarImage(room.friendAvatar)}
                {room.friendStatus === 'online' && (
                  <View className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white" />
                )}
              </View>
              <View className="flex-1">
                <View className="flex-row items-center justify-between mb-1">
                  <View className="flex-row items-center">
                    <Text className="text-gray-900 font-semibold mr-2 font-['Inter-SemiBold']">{room.friendName}</Text>
                  </View>
                </View>
                <View className="flex-row items-center justify-between">
                  <Text className="text-gray-500 flex-1 mr-2 font-['Inter-Regular']" numberOfLines={1}>
                    {room.just_created ? 'Send your first message' : room.last_read_message || 'No messages yet'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View className="flex-1 justify-center items-center py-20">
            <Text className="text-lg font-semibold text-slate-700 mb-2">No conversations yet</Text>
            <Text className="text-sm text-slate-400 text-center px-10">
              Add friends to start chatting with them
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}