import CustomAlert from '@/components/ui/CustomAlert';
import { avatarMap } from '@/constants/preloadedAvatars';
import { account, databases, Query } from '@/lib/appwrite';
import { fetchCourse } from '@/lib/queries';
import { retryConfig, withRetry } from '@/utils/retryUtils';
import { useQuery } from '@tanstack/react-query';
import { Image as ExpoImage } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import LottieView from 'lottie-react-native';
import { Search, Trash2, X } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, FlatList, Image, LayoutChangeEvent, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView, PanGestureHandler, State } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CourseToggle } from '../../components/courseToggle';

const APPWRITE_CHAT_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_CHAT_DATABASE_ID;
const APPWRITE_ROOM_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROOM_COLLECTION_ID;
const APPWRITE_MESSAGE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_MESSAGE_COLLECTION_ID;
const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID;
const APPWRITE_FRIEND_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_FRIEND_COLLECTION_ID;
const APPWRITE_ENDPOINT = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!;
const APPWRITE_USER_AVATAR_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_AVATAR_BUCKET_ID!;

interface SavedPhrase {
  id: string;
  text: string;
  translation: string;
  source: 'chat';
}

interface ChatRoom {
  $id: string;
  participants: string[];
  just_created: boolean;
  last_read_message: string;
  friendName: string;
  friendUsername: string;
  friendAvatar: string;
  friendStatus: 'online' | 'offline';
  unreadCount: number;
}

// Separate component for saved phrase items to handle state properly
const SavedPhraseItem = ({ item, onDelete }: { 
  item: SavedPhrase; 
  onDelete: (phrase: SavedPhrase) => void; 
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const [isRevealed, setIsRevealed] = useState(false);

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
          // Reveal delete button
          Animated.spring(translateX, {
            toValue: -80,
            useNativeDriver: true,
          }).start();
          setIsRevealed(true);
        } else if ((translationX > 20 || velocityX > 500) && isRevealed) {
          // Hide delete button
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
          setIsRevealed(false);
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
            minHeight: 80 // Add minimum height to ensure consistent appearance
          }}
        >
          <View style={{ padding: 16 }}>
            <Text style={{ fontSize: 16, fontFamily: 'Inter-Medium', color: '#111827', marginBottom: 8, lineHeight: 24 }}>
              {item.text}
            </Text>
            <Text style={{ fontSize: 14, fontFamily: 'Inter-Regular', color: '#6b7280', marginBottom: 0, lineHeight: 20 }}>
              {item.translation}
            </Text>
          </View>
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
};

// Skeleton Components
const ChatListSkeleton = () => (
  <ScrollView className="flex-1">
    <View className="px-4 py-2">
      <View className="flex-row items-center py-3 mb-2 bg-white rounded-lg px-3 shadow-sm" 
            style={{elevation:2,shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.1,shadowRadius:2}}>
        <View className="p-3 rounded-full mr-3">
          <View className="w-5 h-5 bg-gray-200 rounded" />
        </View>
        <View className="flex-1">
          <View className="h-4 bg-gray-200 rounded mb-1" style={{ width: '60%' }} />
          <View className="h-3 bg-gray-200 rounded" style={{ width: '80%' }} />
        </View>
      </View>
    </View>
    
    {Array.from({ length: 8 }).map((_, index) => (
      <View key={index} className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <View className="relative mr-3">
          <View className="w-12 h-12 bg-gray-200 rounded-full" />
          <View className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-gray-200 rounded-full border-2 border-white" />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center justify-between mb-1">
            <View className="flex-row items-center">
              <View className="h-4 bg-gray-200 rounded mr-2" style={{ width: Math.random() * 60 + 80 }} />
              {Math.random() > 0.6 && (
                <View className="w-6 h-6 bg-gray-200 rounded-full" />
              )}
            </View>
          </View>
          <View className="flex-row items-center justify-between">
            <View className="h-3 bg-gray-200 rounded flex-1 mr-2" style={{ width: Math.random() * 100 + 150 }} />
          </View>
        </View>
      </View>
    ))}
  </ScrollView>
);

const SavedPhrasesSkeleton = () => (
  <ScrollView className="flex-1" contentContainerStyle={{ paddingVertical: 8 }}>
    {Array.from({ length: 6 }).map((_, index) => (
      <View key={index} className="mx-4 my-2 bg-white rounded-xl p-4 shadow-sm" 
            style={{elevation:2,shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.1,shadowRadius:2}}>
        <View className="mb-2">
          <View className="h-4 bg-gray-200 rounded mb-2" style={{ width: Math.random() * 120 + 180 }} />
          <View className="h-4 bg-gray-200 rounded" style={{ width: Math.random() * 80 + 120 }} />
        </View>
        <View className="h-3 bg-gray-200 rounded" style={{ width: Math.random() * 100 + 150 }} />
      </View>
    ))}
  </ScrollView>
);

export default function ChatListScreen() {
  const [activeTab, setActiveTab] = useState<'chat' | 'saved'>('chat');
  const [searchQuery, setSearchQuery] = useState('');
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [savedPhrases, setSavedPhrases] = useState<SavedPhrase[]>([]);
  const [savedPhrasesLoading, setSavedPhrasesLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    type: 'info' | 'success' | 'warning' | 'error';
    title: string;
    text: string;
    onConfirm?: () => void;
    onCancel?: () => void;
    confirmText?: string;
    cancelText?: string;
  }>({
    visible: false,
    type: 'info',
    title: '',
    text: '',
  });
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
  const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
  const [tabPositions, setTabPositions] = useState<{ [key: string]: number }>({});

  // Get current language settings
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course = courseRaw || {};
  const current_instruct = course.current_instruct || '';
  const current_learn = course.current_learn || '';

  // Helper function to check if avatar is user-uploaded (UUID format)
  const isUserUploadedAvatar = (avatarId: string) => {
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidPattern.test(avatarId);
  };

  // Helper function to extract translation for specific language from array
  const getTranslation = (translateArray: string[], languageCode: string): string => {
    if (!translateArray || !Array.isArray(translateArray)) return '';
    const translation = translateArray.find(t => t.startsWith(`${languageCode}:`));
    return translation ? translation.substring(languageCode.length + 1) : '';
  };

  // Load saved phrases from chat messages
  const loadSavedPhrases = async () => {
    if (!currentUserId || !current_instruct || !current_learn) return;
    
    setSavedPhrasesLoading(true);
    try {
      const phrases: SavedPhrase[] = [];
      
      // Query saved chat messages (only for current user)
      if (APPWRITE_CHAT_DATABASE_ID && APPWRITE_MESSAGE_COLLECTION_ID) {
        const chatResponse = await databases.listDocuments(
          APPWRITE_CHAT_DATABASE_ID,
          APPWRITE_MESSAGE_COLLECTION_ID,
          [
            Query.equal('saved', true),
            Query.equal('sender', currentUserId), // Only get messages sent by current user
            Query.orderDesc('$createdAt'),
            Query.limit(100)
          ]
        );

        for (const doc of chatResponse.documents) {
          // Get translation for current language
          const findByLanguage = (array: string[], language: string) => {
            if (!Array.isArray(array)) return null;
            const item = array.find(item => item.startsWith(`${language}:`));
            return item ? item.split(':').slice(1).join(':') : null;
          };

          const existingTranslations = Array.isArray(doc.translations) ? doc.translations : [];
          
          // Get both language versions
          const instructTranslation = findByLanguage(existingTranslations, current_instruct);
          const learnTranslation = findByLanguage(existingTranslations, current_learn);
          
          // Determine which is the original and which is the translation
          let originalText = doc.message;
          let translatedText = instructTranslation || doc.message;
          
          // If we have both translations, determine the correct assignment
          if (instructTranslation && learnTranslation) {
            // If doc.message matches the instruction language translation, 
            // then the original was in learning language
            if (doc.message === instructTranslation) {
              originalText = learnTranslation;
              translatedText = instructTranslation;
            } else {
              // Otherwise, assume doc.message is in learning language
              originalText = doc.message;
              translatedText = instructTranslation;
            }
          } else if (learnTranslation) {
            // If we only have learn translation, use it as original
            originalText = learnTranslation;
            translatedText = doc.message;
          }

          phrases.push({
            id: doc.$id,
            text: originalText, // This should be the Chinese/learning language text
            translation: translatedText, // This should be the English/instruction language text
            source: 'chat'
          });
        }
      }
      
      setSavedPhrases(phrases);
    } catch (error) {
      console.error('Failed to load saved phrases:', error);
      setSavedPhrases([]);
    } finally {
      setSavedPhrasesLoading(false);
    }
  };

  const handleDeleteSavedPhrase = async (phrase: SavedPhrase) => {
    try {
      // Update database
      await withRetry(async () => {
        await databases.updateDocument(
          APPWRITE_CHAT_DATABASE_ID!,
          APPWRITE_MESSAGE_COLLECTION_ID!,
          phrase.id,
          {
            saved: false
          }
        );
      }, retryConfig.database);

      // Update UI
      setSavedPhrases(prev => prev.filter(p => p.id !== phrase.id));
      console.log(`Removed saved phrase: ${phrase.id}`);
    } catch (error) {
      console.error('Failed to delete saved phrase:', error);
    }
  };

  const showDeleteConfirmation = (phrase: SavedPhrase) => {
    setAlertConfig({
      visible: true,
      type: 'warning',
      title: 'Delete Saved Phrase',
      text: 'Are you sure you want to delete this saved phrase? This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      onConfirm: () => {
        handleDeleteSavedPhrase(phrase);
        setAlertConfig(prev => ({ ...prev, visible: false }));
      },
      onCancel: () => {
        setAlertConfig(prev => ({ ...prev, visible: false }));
      }
    });
  };

  const renderSavedPhrase = ({ item }: { item: SavedPhrase }) => {
    return <SavedPhraseItem item={item} onDelete={showDeleteConfirmation} />;
  };

  // Load saved phrases when tab changes or language changes
  useEffect(() => {
    if (activeTab === 'saved' && currentUserId && current_instruct && current_learn) {
      loadSavedPhrases();
    }
  }, [activeTab, currentUserId, current_instruct, current_learn]);

  // Update user status and reload rooms when screen comes into focus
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

            // Count unread messages (messages where have_read is false and sender is not current user)
            let unreadCount = 0;
            if (APPWRITE_MESSAGE_COLLECTION_ID) {
              try {
                const unreadResponse = await databases.listDocuments(
                  APPWRITE_CHAT_DATABASE_ID!,
                  APPWRITE_MESSAGE_COLLECTION_ID,
                  [
                    Query.equal('room', room.$id),
                    Query.equal('have_read', false),
                    Query.notEqual('sender', user.$id)
                  ]
                );
                unreadCount = unreadResponse.documents.length;
              } catch (error) {
                console.error(`Failed to count unread messages for room ${room.$id}:`, error);
              }
            }

            roomsWithFriendInfo.push({
              $id: room.$id,
              participants: room.participants,
              just_created: room.just_created,
              last_read_message: room.last_read_message,
              friendName: friendDoc.name || 'Unknown',
              friendUsername: friendDoc.username || 'unknown',
              friendAvatar: friendDoc.avatar || '',
              friendStatus: friendDoc.status || 'offline', // Use actual status from friends collection
              unreadCount: unreadCount
            });
          } catch (error) {
            console.log(`⚠️ Friend info not found for ${friendId} (user may have deleted account), using fallback`);
            
            // Still add the room with fallback values for deleted users
            roomsWithFriendInfo.push({
              $id: room.$id,
              participants: room.participants,
              just_created: room.just_created,
              last_read_message: room.last_read_message,
              friendName: 'User', // Fallback name for deleted users
              friendUsername: 'user',
              friendAvatar: '', // Empty avatar will show gray circle
              friendStatus: 'offline',
              unreadCount: 0 // Don't try to count unread messages for deleted users
            });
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
    if (avatar) {
      if (avatarMap[avatar]) {
        // Use Expo Image for preloaded assets
        return <ExpoImage source={avatarMap[avatar]} style={{ width: 48, height: 48, borderRadius: 24 }} />;
      } else if (avatar.includes('.') || isUserUploadedAvatar(avatar)) {
        // Use React Native Image for fetched/uploaded images
        const imageUrl = `${APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_USER_AVATAR_BUCKET_ID}/files/${avatar}/view?project=${APPWRITE_PROJECT_ID}`;
        return <Image source={{ uri: imageUrl }} className="w-12 h-12 rounded-full" />;
      } else {
        // Fallback for any other avatar format
        return <Image source={{ uri: avatar }} className="w-12 h-12 rounded-full" />;
      }
    }
    return <View className="w-12 h-12 rounded-full bg-slate-200" />;
  };

  const filteredRooms = rooms.filter(room =>
    room.friendName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    room.friendUsername.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Measure tab layout
  const onTabLayout = (event: LayoutChangeEvent, tab: 'chat' | 'saved') => {
    const { width, x } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [tab]: width }));
    setTabPositions(prev => ({ ...prev, [tab]: x }));
  };

  // Handle tab change with animation
  const handleTabChange = (newTab: 'chat' | 'saved') => {
    // Animate the tab indicator
    Animated.spring(tabIndicatorAnim, {
      toValue: tabPositions[newTab] || 0,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Start content fade out
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: newTab === 'chat' ? -20 : 20,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start(() => {
      setActiveTab(newTab);
      // Reset slide position for entrance animation
      slideAnim.setValue(newTab === 'chat' ? 20 : -20);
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

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="pt-4 pt-3 bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between px-4 mb-2">
          <View className="flex-1">
            <Text className="text-[18px] font-semibold text-[#393B3C]">Chat With Anyone</Text>
            <Text className="text-sm text-gray-500 mt-1">Connect with friends and chat in any languages</Text>
          </View>
          <View className={Platform.OS === 'android' ? "mr-3" : "mr-1"}>
            <CourseToggle />
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View className="flex-row border-b border-gray-200 relative">
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('chat')}
          onLayout={(e) => onTabLayout(e, 'chat')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'chat' ? 'text-indigo-600' : 'text-gray-400'}`}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('saved')}
          onLayout={(e) => onTabLayout(e, 'saved')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'saved' ? 'text-indigo-600' : 'text-gray-400'}`}>Saved Phrases</Text>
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
        {activeTab === 'chat' ? (
          <>
            {/* Search Bar */}
            <View className={`mx-4 mt-4 flex-row items-center rounded-xl px-3 bg-white border border-gray-400`} 
                  style={{ paddingVertical: Platform.OS === 'android' ? 6 : 14 }}>
                <Search size={18} color="#6b7280" strokeWidth={2} />
                <TextInput
                  placeholder="Search conversations..."
                  placeholderTextColor="#9ca3af"
                className="flex-1 ml-3 text-gray-900 font-['Inter-Regular']"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  style={Platform.OS === 'android' ? {
                    height: 30,
                    paddingVertical: 0,
                    textAlignVertical: 'center',
                    includeFontPadding: false
                  } : {}}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity 
                    onPress={() => setSearchQuery('')}
                    className="ml-2 p-1"
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <X size={16} color="#6b7280" strokeWidth={2} />
                  </TouchableOpacity>
                )}
            </View>

            {/* Chat List */}
            <ScrollView className="flex-1">
              <View className="px-4 py-2">
                <TouchableOpacity 
                  className="flex-row items-center py-3 mb-2 bg-white rounded-lg px-3 shadow-sm" 
                  style={{elevation:2,shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.1,shadowRadius:2}} 
                  onPress={() => router.push('/(friends)/manageFriends')}
                >
                  <View className="p-3 rounded-full mr-3">
                    <Image source={require('@/assets/icons/manage.png')} style={{ width: 20, height: 20, tintColor: '#4f46e5' }} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-indigo-600 font-semibold font-['Inter-SemiBold']">Manage Friends</Text>
                    <Text className="text-gray-500 text-xs font-['Inter-Regular']">Connect to chat with your friends</Text>
                  </View>
                </TouchableOpacity>
              </View>

              {loading ? (
                <ChatListSkeleton />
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
                          {room.unreadCount > 0 && (
                            <View className="px-2 py-1 rounded-full min-w-[24px] items-center justify-center" style={{ backgroundColor: '#F8D63A' }}>
                              <Text className="text-xs font-bold text-black">
                                {room.unreadCount > 5 ? '5+' : room.unreadCount.toString()}
                      </Text>
                        </View>
                      )}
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
                  <LottieView
                    source={require('@/assets/lottie/inbox.json')}
                    autoPlay
                    loop
                    style={{ width: 200, height: 200 }}
                  />
                  <Text className="text-xl font-bold text-gray-900 mb-2 text-center">No conversations yet</Text>
                  <Text className="text-gray-600 text-base text-center max-w-xs">
                    Add friends to start chatting with them
                  </Text>
                </View>
              )}
            </ScrollView>
          </>
        ) : (
          /* Saved Phrases Tab */
          <GestureHandlerRootView style={{ flex: 1 }}>
            {savedPhrasesLoading ? (
              <SavedPhrasesSkeleton />
            ) : savedPhrases.length > 0 ? (
              <FlatList
                data={savedPhrases}
                renderItem={renderSavedPhrase}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingVertical: 8 }}
                showsVerticalScrollIndicator={false}
              />
            ) : (
              <View className="flex-1 justify-center items-center mb-20">
                <LottieView
                  source={require('@/assets/lottie/inbox.json')}
                  autoPlay
                  loop
                  style={{ width: 200, height: 200 }}
                />
                <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
                  No saved phrases yet
                </Text>
                <Text className="text-gray-600 text-base text-center max-w-xs">
                  Bookmark messages in your chats to save them here for later review
                </Text>
              </View>
            )}
          </GestureHandlerRootView>
        )}
      </Animated.View>

      {/* Custom Alert */}
      <CustomAlert
        visible={alertConfig.visible}
        type={alertConfig.type}
        title={alertConfig.title}
        text={alertConfig.text}
        onConfirm={alertConfig.onConfirm}
        onCancel={alertConfig.onCancel}
        onClose={() => setAlertConfig(prev => ({ ...prev, visible: false }))}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
      />
    </SafeAreaView>
  );
}