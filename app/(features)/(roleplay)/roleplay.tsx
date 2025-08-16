import ContinueOrStartOverSheet from '@/components/ContinueOrStartOverSheet';
import Drawer from '@/components/drawer';
import SecondaryHeader from '@/components/secondaryHeader';
import CustomAlert from '@/components/ui/CustomAlert';
import PremiumUpgradeModal from '@/components/ui/PremiumUpgradeModal';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { account, addSceneToUserCollection, APPWRITE_RESOURCE_DATABASE_ID, archiveUserScenario, databases, fetchWithJwt, getUserClickedScenes, removeScenarioFromUserCollection, storage, updateScenarioPrivacy } from '@/lib/appwrite';
import { fetchCourse } from '@/lib/queries';
import { retryConfig, withRetry } from '@/utils/retryUtils';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import useRevenueCat from '@/hooks/useRevenueCat';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { Bot, Eye, EyeOff, MessageCircle, Search, Trash2, Volume2, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, FlatList, Image, LayoutChangeEvent, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Query } from 'react-native-appwrite';
import { GestureHandlerRootView, PanGestureHandler, State } from 'react-native-gesture-handler';

const APPWRITE_PUBLIC_ENDPOINT = 'https://nyc.cloud.appwrite.io/v1';
const APPWRITE_SCENARIO_IMAGE_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_SCENARIO_IMAGE_BUCKET_ID;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;
const APPWRITE_ROLEPLAY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_COLLECTION_ID;
const APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID;
const APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID;
const APPWRITE_MESSAGE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_MESSAGE_COLLECTION_ID;
const APPWRITE_CHAT_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_CHAT_DATABASE_ID;

interface SavedPhrase {
  id: string;
  text: string;
  translation: string;
  timestamp: string;
  source: 'roleplay' | 'chat';
  scenario_name?: string;
  friend_name?: string;
  audioID?: string[];
}

// Function to get authenticated image URL for scenario images
const getAuthenticatedScenarioImageUrl = (imageID: string) => {
  if (!APPWRITE_SCENARIO_IMAGE_BUCKET_ID || !imageID) {
    return null;
  }
  
  return storage.getFileView(APPWRITE_SCENARIO_IMAGE_BUCKET_ID, imageID).toString();
};


// Separate component for saved phrase items to handle state properly
const SavedPhraseItem = ({ item, onDelete, onAudioPress, audioStatus, audioLoading, playingAudioId }: { 
  item: SavedPhrase; 
  onDelete: (phrase: SavedPhrase) => void; 
  onAudioPress: (phraseId: string, audioIds: string[]) => void; 
  audioStatus: any;
  audioLoading: boolean;
  playingAudioId: string | null;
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
            minHeight: 80 // Add minimum height to ensure consistent appearance
          }}
        >
          <View style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <View style={{ flex: 1, marginRight: 12 }}>
                {/* Main text should be the Chinese/learning language */}
                <Text style={{ fontSize: 16, fontFamily: 'Inter-Regular', color: '#111827', marginBottom: 4 }}>
                  {item.text}
                </Text>
                {/* Translation should be the English/instruction language */}
                <Text style={{ fontSize: 14, fontFamily: 'Inter-Regular', color: '#6b7280', fontStyle: 'italic' }}>
                  {item.translation}
                </Text>
              </View>
              {/* Voice button */}
              <TouchableOpacity
                onPress={() => onAudioPress(item.id, item.audioID || [])}
                style={{
                  padding: 8,
                  backgroundColor: playingAudioId === item.id ? '#ede9fe' : '#f9fafb',
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: playingAudioId === item.id ? '#6366f1' : '#e5e7eb',
                }}
                disabled={audioLoading}
                accessible={true}
                accessibilityLabel="Play pronunciation"
              >
                {audioLoading && playingAudioId === item.id ? (
                  <ActivityIndicator size="small" color="#6b7280" />
                ) : (
                  <Volume2 
                    size={20} 
                    color={playingAudioId === item.id ? "#4f46e5" : "#6b7280"} 
                    strokeWidth={2} 
                  />
                )}
              </TouchableOpacity>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {item.source === 'roleplay' ? (
                  <Bot size={14} color="#6b7280" strokeWidth={2} style={{ marginRight: 6 }} />
                ) : (
                  <MessageCircle size={14} color="#6b7280" strokeWidth={2} style={{ marginRight: 6 }} />
                )}
                <Text style={{ fontSize: 12, fontFamily: 'Inter-Regular', color: '#9ca3af' }}>
                  {item.source === 'roleplay' ? (item.scenario_name || 'Roleplay') : (item.friend_name || 'Chat')}
                </Text>
              </View>
              <Text style={{ fontSize: 12, fontFamily: 'Inter-Regular', color: '#9ca3af' }}>
                {item.timestamp}
              </Text>
            </View>
          </View>
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
};

// Separate component for scenario items to handle swipe gesture properly
const ScenarioItem = ({ 
  item, 
  onPress, 
  onDelete,
  onPrivacyToggle, 
  activeTab,
  userId,
  current_instruct,
  current_learn,
  showLearn,
  getTranslation,
  getScenarioFontSizes,
  isUserPremium
}: { 
  item: any; 
  onPress: (scenario: any) => void; 
  onDelete: (scenario: any) => void; 
  onPrivacyToggle: (scenario: any) => void;
  activeTab: string;
  userId: string;
  current_instruct: string;
  current_learn: string;
  showLearn: boolean;
  getTranslation: (translations: any, language: string) => string | null;
  getScenarioFontSizes: (language: string) => any;
  isUserPremium: boolean;
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const [isRevealed, setIsRevealed] = useState(false);
  const isUserCreator = item.creator === userId;
  
  // Get image URL directly
  const imageUri = item.scenario_image ? getAuthenticatedScenarioImageUrl(item.scenario_image) : null;

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    { useNativeDriver: true }
  );

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.state === State.END) {
      const { translationX, velocityX } = event.nativeEvent;
      
      // Adjust threshold based on whether user is creator (2 buttons) or not (1 button)
      const revealThreshold = isUserCreator ? -120 : -80;
      const hideThreshold = 20;
      
      // Only handle horizontal swipes with significant movement or velocity
      if (Math.abs(translationX) > 20 || Math.abs(velocityX) > 500) {
        if (translationX < revealThreshold || velocityX < -500) {
          // Swipe left to reveal action buttons
          setIsRevealed(true);
          Animated.spring(translateX, {
            toValue: revealThreshold,
            useNativeDriver: true,
          }).start();
        } else if ((translationX > hideThreshold || velocityX > 500) && isRevealed) {
          // Swipe right to hide action buttons
          setIsRevealed(false);
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        } else {
          // Snap back to current state
          Animated.spring(translateX, {
            toValue: isRevealed ? revealThreshold : 0,
            useNativeDriver: true,
          }).start();
        }
      } else {
        // Snap back to current state for small movements
        Animated.spring(translateX, {
          toValue: isRevealed ? revealThreshold : 0,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  // Get display text based on language toggle
  const currentLangCode = showLearn ? current_instruct : current_learn;
  const scenarioName = getTranslation(item.scenario_translate, currentLangCode) || item.scenario;
  const yourRole = getTranslation(item.your_role_translate, currentLangCode) || item.your_role;
  const botRole = getTranslation(item.bot_role_translate, currentLangCode) || item.bot_role;

  const ScenarioContent = (
    <View style={{ position: 'relative' }}>
      <TouchableOpacity
        onPress={() => onPress(item)}
        activeOpacity={0.8}
        className="flex-row items-center border-b border-gray-100"
        style={{ minHeight: 100 }}
        disabled={item.premium && !isUserPremium} // Disable touch for premium scenarios if user is not premium
      >
        <Image
          source={imageUri ? { uri: imageUri } : require('@/assets/images/interactive-chat.png')}
          style={{ width: 90, height: 90, borderRadius: 12, margin: 12 }}
          resizeMode="cover"
          defaultSource={Platform.OS === 'android' ? require('@/assets/images/interactive-chat.png') : undefined}
          fadeDuration={Platform.OS === 'android' ? 300 : 0}
          onError={(error) => {
            console.log('Scenario image loading error:', error.nativeEvent.error);
          }}
          onLoadStart={() => {
            if (Platform.OS === 'android') {
              // Optional: Add loading state handling for Android
            }
          }}
        />
        <View className="flex-1 py-3 pr-2">
          <Text className={`font-bold text-gray-800 mb-1 ${getScenarioFontSizes(currentLangCode).nameClass}`}>
            {scenarioName}
          </Text>
          <View className="flex-row items-center mt-0.5">
            <Ionicons name="person" size={16} color="#666" style={{ marginRight: 4 }} />
            <Text className="text-gray-600 text-sm">
              {yourRole}
            </Text>
          </View>
          <View className="flex-row items-center mt-1">
            <Bot size={16} color="#666" strokeWidth={2} style={{ marginRight: 4 }} />
            <Text className="text-gray-600 text-sm">
              {botRole}
            </Text>
          </View>
          <View className="flex-row items-center mt-2">
            {(() => {
              // Helper function to get all translated tags for a specific language
              const getTranslatedTags = (tagsTranslateArray: string[], languageCode: string): string[] => {
                if (!tagsTranslateArray || !Array.isArray(tagsTranslateArray)) return [];
                return tagsTranslateArray
                  .filter(tagStr => tagStr.startsWith(`${languageCode}:`))
                  .map(tagStr => tagStr.substring(languageCode.length + 1));
              };

              // Get translated tags or fall back to original tags
              const translatedTags = getTranslatedTags(item.tags_translate, currentLangCode);
              const tagsToShow = translatedTags.length > 0 ? translatedTags : (item.tags || []);
              
              return tagsToShow.slice(0, 3).map((tag: string, index: number) => (
                <View key={index} className="bg-gray-100 rounded px-2 py-1 mr-2">
                  <Text className="text-gray-600 text-xs">{tag}</Text>
                </View>
              ));
            })()}
          </View>
        </View>
      </TouchableOpacity>
      
      {/* Premium overlay for non-premium users */}
      {item.premium && !isUserPremium && (
        <View 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.1)', // Even lighter gray overlay
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1,
            borderRadius: 12, // Add rounded corners to match the image
          }}
        >
          <TouchableOpacity 
            className="bg-white rounded-lg px-4 py-2 flex-row items-center"
            onPress={() => onPress(item)} // This will trigger the premium modal
          >
            <Ionicons name="lock-closed" size={16} color="#f59e0b" style={{ marginRight: 6 }} />
            <Text className="text-gray-800 font-semibold text-sm">Premium</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  // Only apply gesture handler for "Your Scenes" tab
  if (activeTab === 'your') {
    return (
      <View style={{ position: 'relative', marginHorizontal: 3, marginVertical: 0 }} className="mt-1">
        {/* Action buttons background */}
        {isRevealed && (
          <View className="absolute right-1 top-0 bottom-0 flex-row justify-center items-center z-10 ml-0.5">
            {/* Privacy toggle button (only for user's own scenarios) - Commented out temporarily */}
            {false && isUserCreator && (
              <View className="w-20 bg-yellow-500 rounded-xl justify-center items-center mr-1" style={{ height: '100%' }}>
                <TouchableOpacity
                  onPress={() => onPrivacyToggle(item)}
                  className="w-full h-full justify-center items-center"
                  style={{ height: '100%' }}
                >
                  {item.private ? (
                    <EyeOff size={24} color="white" strokeWidth={2} />
                  ) : (
                    <Eye size={24} color="white" strokeWidth={2} />
                  )}
                </TouchableOpacity>
              </View>
            )}
            
            {/* Delete button */}
            <View className="w-20 bg-red-500 rounded-xl justify-center items-center">
              <TouchableOpacity
                onPress={() => onDelete(item)}
                className="w-full h-full justify-center items-center"
                style={{ height: '100%' }}
              >
                <Trash2 size={24} color="white" strokeWidth={2} />
              </TouchableOpacity>
            </View>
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
              zIndex: 2,
              minHeight: 100
            }}
          >
            {ScenarioContent}
          </Animated.View>
        </PanGestureHandler>
      </View>
    );
  }

  // For explore tab, return content without gesture handler
  return (
    <View className="mt-1">
      {ScenarioContent}
    </View>
  );
};

const Roleplay = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'explore' | 'your' | 'saved'>('explore');
  const [search, setSearch] = useState('');
  const [yourScenarios, setYourScenarios] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [exploreScenarios, setExploreScenarios] = useState<any[]>([]);
  const [explorePage, setExplorePage] = useState(0);
  const [exploreTotal, setExploreTotal] = useState(0);
  const [exploreLoading, setExploreLoading] = useState(false);
  const [yourPage, setYourPage] = useState(0);
  const [yourTotal, setYourTotal] = useState(0);
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [savedPhrases, setSavedPhrases] = useState<SavedPhrase[]>([]);
  const [savedPhrasesLoading, setSavedPhrasesLoading] = useState(false);
  // Audio playback state
  const [audioUris, setAudioUris] = useState<{ [key: string]: string }>({});
  const [audioLoading, setAudioLoading] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
  const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
  const [tabPositions, setTabPositions] = useState<{ [key: string]: number }>({});
  const [continueSheetVisible, setContinueSheetVisible] = useState(false);
  const [pendingScenario, setPendingScenario] = useState<any>(null);
  const [premiumModalVisible, setPremiumModalVisible] = useState(false);
  
  // Monitor audio status to reset playing state when audio finishes
  useEffect(() => {
    if (status && status.isLoaded && !status.playing) {
      // Audio has finished playing - reset loading state
      const timer = setTimeout(() => {
        setAudioLoading(false);
      }, 100); // Small delay to ensure status is stable
      
      return () => clearTimeout(timer);
    }
  }, [status?.playing, status?.isLoaded]);
  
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
  const router = useRouter();

  // Language toggle state
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course = courseRaw || {};
  const current_instruct = course.current_instruct || '';
  const current_learn = course.current_learn || '';
  const instructLang = NATIVE_LANGUAGES.find(l => l.code === current_instruct);
  const learnLang = LEARN_LANGUAGES.find(l => l.code === current_learn);
  const [showLearn, setShowLearn] = useState(true);

  // Check if user is premium - consider both database role and RevenueCat subscription
  const { isPremiumMember } = useRevenueCat();
  const isUserPremium = course?.role === 'premium' || course?.role === 'paid' || course?.role === 'annual' || course?.role === 'monthly' || course?.role === 'trial' || isPremiumMember;


  // Helper function to determine font size based on language
  const getScenarioFontSizes = (language: string) => {
    // Languages with shorter tokens (keep current size)
    const shortTokenLanguages = ['zh-CN', 'ja', 'ko', 'th', 'zh', 'zh-TW'];
    const isShortToken = shortTokenLanguages.includes(language);
    
    return {
      nameClass: isShortToken ? 'text-lg' : 'text-base', // lg for short token, base for others
      descriptionClass: isShortToken ? 'text-sm' : 'text-xs' // sm for short token, xs for others
    };
  };

  const removeTrailingPunctuation = (text: string) => {
    return text.replace(/[.!?。！？]*$/, '');
  };

  // Helper function to extract translation for specific language from array
  const getTranslation = (translateArray: string[], languageCode: string): string => {
    if (!translateArray || !Array.isArray(translateArray)) return '';
    const translation = translateArray.find(t => t.startsWith(`${languageCode}:`));
    return translation ? translation.substring(languageCode.length + 1) : '';
  };

  // Helper function to get all unique tags from scenarios
  const getAllTags = (scenarios: any[]): string[] => {
    const allTags = new Set<string>();
    scenarios.forEach(scenario => {
      if (scenario.tags && Array.isArray(scenario.tags)) {
        scenario.tags.forEach((tag: string) => allTags.add(tag));
      }
    });
    return Array.from(allTags).sort();
  };

  // Get current user info on mount
  useEffect(() => {
    (async () => {
      try {
        const currentUser = await account.get();
        setUserId(currentUser.$id);
      } catch (err) {
        console.error('Failed to get current user:', err);
      }
    })();
  }, []);

  // Fetch explore scenarios when tab is 'explore'
  useEffect(() => {
    if (activeTab === 'explore' && APPWRITE_ROLEPLAY_COLLECTION_ID && !exploreLoading) {
      setExploreLoading(true);
      (async () => {
        try {
          const queries = [
            Query.equal('private', false), // Only public scenarios
            Query.orderAsc('premium'), // Sort by premium: false first, then true
            Query.orderDesc('$createdAt'),
            Query.offset(explorePage * 10),
            Query.limit(10),
          ];
          
          const res = await databases.listDocuments(
            APPWRITE_RESOURCE_DATABASE_ID!,
            APPWRITE_ROLEPLAY_COLLECTION_ID,
            queries
          );
          setExploreScenarios(res.documents);
          setExploreTotal(res.total);
        } catch (err) {
          console.error('Failed to fetch explore scenarios:', err);
          setExploreScenarios([]);
          setExploreTotal(0);
        } finally {
          setExploreLoading(false);
        }
      })();
    }
  }, [activeTab, explorePage]);

  // Fetch user's scenarios when tab is 'your' and userId is available
  useEffect(() => {
    if (activeTab === 'your' && userId && APPWRITE_ROLEPLAY_COLLECTION_ID) {
      (async () => {
        try {
          // Get user's clicked scenes from central collection
          const clickedSceneIds = await getUserClickedScenes(userId);
          
          // Build queries for user's created scenarios
          const createdScenariosQueries = [
            Query.equal('creator', userId),
            Query.orderDesc('$createdAt'),
          ];
          
          // Fetch user's created scenarios
          const createdScenariosRes = await databases.listDocuments(
            APPWRITE_RESOURCE_DATABASE_ID!,
            APPWRITE_ROLEPLAY_COLLECTION_ID,
            createdScenariosQueries
          );
          
          let allUserScenarios = [...createdScenariosRes.documents];
          
          // If user has clicked on scenarios, fetch those too
          if (clickedSceneIds.length > 0) {
            try {
              const clickedScenariosQueries = [
                Query.equal('$id', clickedSceneIds),
                Query.orderDesc('$createdAt'),
              ];
              
              const clickedScenariosRes = await databases.listDocuments(
                APPWRITE_RESOURCE_DATABASE_ID!,
                APPWRITE_ROLEPLAY_COLLECTION_ID,
                clickedScenariosQueries
              );
              
              // Combine created and clicked scenarios, removing duplicates
              const clickedScenarios = clickedScenariosRes.documents.filter(
                (clickedScenario: any) => !allUserScenarios.some((createdScenario: any) => createdScenario.$id === clickedScenario.$id)
              );
              
              allUserScenarios = [...allUserScenarios, ...clickedScenarios];
            } catch (error) {
              console.error('Failed to fetch clicked scenarios:', error);
              // Continue with just created scenarios
            }
          }
          
          // Sort all scenarios by creation date (newest first)
          allUserScenarios.sort((a: any, b: any) => new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime());
          
          setYourScenarios(allUserScenarios);
          setYourTotal(allUserScenarios.length);
          
          console.log('✅ User scenarios (created + clicked) loaded:', allUserScenarios.length);
        } catch (err) {
          console.error('Failed to fetch user scenarios:', err);
          setYourScenarios([]);
          setYourTotal(0);
        }
      })();
    }
  }, [activeTab, userId]);

  // Fetch saved phrases when tab is 'saved' or when languages change
  useEffect(() => {
    if (activeTab === 'saved' && userId && !savedPhrasesLoading && current_instruct && current_learn) {
      loadSavedPhrases();
    }
  }, [activeTab, userId, current_instruct, current_learn]);

  const loadSavedPhrases = async () => {
    if (!userId) return;
    
    setSavedPhrasesLoading(true);
    try {
      const phrases: SavedPhrase[] = [];
      const phrasesToTranslate: any[] = []; // For background translation
      
      // Fetch saved roleplay messages (only for current user)
      if (APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID) {
        const roleplayResponse = await databases.listDocuments(
          APPWRITE_RESOURCE_DATABASE_ID!,
          APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID,
          [
            Query.equal('saved', true),
            Query.equal('userID', userId), // Only get messages from current user
            Query.orderDesc('$createdAt'),
            Query.limit(100)
          ]
        );

        for (const doc of roleplayResponse.documents) {
          // Get scenario name for context
          let scenarioName = 'Roleplay';
          try {
            if (doc.scenarioID) {
              const scenarioResponse = await databases.getDocument(
                APPWRITE_RESOURCE_DATABASE_ID!,
                APPWRITE_ROLEPLAY_COLLECTION_ID!,
                doc.scenarioID
              );
              
              // Use the current instruction language for scenario name display
              scenarioName = getTranslation(scenarioResponse.scenario_translate, current_instruct) || 
                            scenarioResponse.scenario || 
                            'Roleplay';
            }
          } catch (error) {
            console.error('Failed to fetch scenario name:', error);
            scenarioName = 'Roleplay';
          }

          // Get translation for current language
          const findByLanguage = (array: string[], language: string) => {
            if (!Array.isArray(array)) return null;
            const item = array.find(item => item.startsWith(`${language}:`));
            return item ? item.split(':').slice(1).join(':') : null;
          };

          const existingTranslations = Array.isArray(doc.translations) ? doc.translations : [];
          const existingAudioIDs = Array.isArray(doc.audioID) ? doc.audioID : [];
          
          // Get both language versions
          const instructTranslation = findByLanguage(existingTranslations, current_instruct);
          const learnTranslation = findByLanguage(existingTranslations, current_learn);
          
          // Check if we have the required translations
          const hasInstructTranslation = !!instructTranslation;
          const hasLearnTranslation = !!learnTranslation;
          
          // Determine which is the original and which is the translation
          let originalText = doc.message;
          let translatedText = instructTranslation || 'Translating...';
          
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
          } else if (!hasInstructTranslation) {
            // If no instruction translation exists, queue for background translation
            phrasesToTranslate.push({
              doc,
              source: 'roleplay',
              scenarioName,
              missingLanguage: current_instruct
            });
          }

          phrases.push({
            id: doc.$id,
            text: originalText, // This should be the Chinese/learning language text
            translation: translatedText, // This should be the English/instruction language text
            timestamp: new Date(doc.$createdAt).toLocaleDateString(),
            source: 'roleplay',
            scenario_name: scenarioName,
            audioID: existingAudioIDs
          });
        }
      }
      
      // Sort by timestamp (most recent first)
      phrases.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setSavedPhrases(phrases);

      // Process missing translations in background
      if (phrasesToTranslate.length > 0) {
        console.log(`Found ${phrasesToTranslate.length} saved phrases to translate for ${current_instruct}`);
        translateSavedPhrasesInBackground(phrasesToTranslate);
      }
    } catch (error) {
      console.error('Failed to load saved phrases:', error);
      setSavedPhrases([]);
    } finally {
      setSavedPhrasesLoading(false);
    }
  };

  // Background translation function for saved phrases
  const translateSavedPhrasesInBackground = async (phrasesToTranslate: any[]) => {
    // Simple translation function
    const translateText = async (text: string, targetLanguage: string): Promise<string> => {
      return withRetry(async () => {
        const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';
        const prompt = `CRITICAL INSTRUCTION: You MUST translate the text to EXACTLY ${targetLanguage} language. Do NOT translate to any other language, even if the text is short or unclear.

IMPORTANT: If ${targetLanguage} is "zh-CN" or contains "Chinese", translate ONLY to Chinese. If ${targetLanguage} is "en" or contains "English", translate ONLY to English. Never deviate from the specified target language.

Translate the following text to ${targetLanguage} language ONLY. Return only the translation, no explanations: "${text}"

Target language: ${targetLanguage}
REMINDER: Translate ONLY to ${targetLanguage}, no other language allowed.`;

        const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });

        const data = await response.json();
        const output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
        return typeof output === 'string' ? output.trim() : 'Translation unavailable';
      }, retryConfig.translation).catch(() => 'Translation failed');
    };

    for (const { doc, source, missingLanguage } of phrasesToTranslate) {
      try {
        console.log(`Generating translation for ${missingLanguage} from saved phrase: ${doc.message}`);
        
        // Translate the original message to the missing language
        const translation = await translateText(doc.message, missingLanguage);
        
        // Update the database
        const databaseId = source === 'roleplay' ? APPWRITE_RESOURCE_DATABASE_ID! : APPWRITE_CHAT_DATABASE_ID!;
        const collectionId = source === 'roleplay' ? APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID! : APPWRITE_MESSAGE_COLLECTION_ID!;
        
        // Get the current document to append the new language translation
        const currentDoc = await databases.getDocument(databaseId, collectionId, doc.$id);
        
        // Update arrays with new language data
        const existingTranslations = currentDoc.translations || [];
        const updatedTranslations = [...existingTranslations, `${missingLanguage}:${translation}`];
        
        await databases.updateDocument(databaseId, collectionId, doc.$id, {
          translations: updatedTranslations
        });
        
        console.log(`Background translation completed for ${missingLanguage}:`, translation);
        
        // Update the UI by reloading saved phrases (avoid infinite loop)
        setTimeout(() => {
          if (activeTab === 'saved') {
            loadSavedPhrases();
          }
        }, 100);
      } catch (error) {
        console.error('Failed to translate saved phrase in background:', error);
      }
    }
  };

  const handleDeleteSavedPhrase = async (phrase: SavedPhrase) => {
    try {
      // Update database
      const databaseId = phrase.source === 'roleplay' ? APPWRITE_RESOURCE_DATABASE_ID! : APPWRITE_CHAT_DATABASE_ID!;
      const collectionId = phrase.source === 'roleplay' ? APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID! : APPWRITE_MESSAGE_COLLECTION_ID!;

      await withRetry(async () => {
        await databases.updateDocument(
          databaseId,
          collectionId,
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
    return <SavedPhraseItem item={item} onDelete={showDeleteConfirmation} onAudioPress={playAudio} audioStatus={status} audioLoading={audioLoading} playingAudioId={playingAudioId} />;
  };

  // Audio playback function
  const playAudio = async (phraseId: string, audioIds: string[]) => {
    try {
      if (audioLoading) return; // Prevent multiple simultaneous audio requests
      
      const audioId = audioIds.find(id => id.startsWith(`${current_learn}:`))?.substring(current_learn.length + 1);
      if (!audioId || !APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID) return;

      // Clear previous playing audio and set new one
      setPlayingAudioId(null);
      setAudioLoading(true);
      setPlayingAudioId(phraseId);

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
          setAudioLoading(false);
          setPlayingAudioId(null);
          return;
        }
      }

      // Play audio
      player.replace({ uri: localAudioFile });
      await player.play();

    } catch (error) {
      console.error('Failed to play audio:', error);
      setAudioLoading(false);
      setPlayingAudioId(null);
    } finally {
      setAudioLoading(false);
    }
  };

  // Current scenarios to display
  const scenarios = activeTab === 'explore' ? exploreScenarios : yourScenarios;

  // Filter scenarios based on search and selected tag
  const filteredScenarios = scenarios.filter(scenario => {
    // Search filter
    const searchTerm = search.toLowerCase();
    
    if (searchTerm) {
      // Get scenario name in both languages
      const scenarioNameEn = scenario.scenario || '';
      const scenarioNameLearn = getTranslation(scenario.scenario_translate, current_learn) || '';
      const scenarioNameInstruct = getTranslation(scenario.scenario_translate, current_instruct) || '';
      
      // Get roles in both languages
      const yourRoleEn = scenario.your_role || '';
      const yourRoleLearn = getTranslation(scenario.your_role_translate, current_learn) || '';
      const yourRoleInstruct = getTranslation(scenario.your_role_translate, current_instruct) || '';
      
      const botRoleEn = scenario.bot_role || '';
      const botRoleLearn = getTranslation(scenario.bot_role_translate, current_learn) || '';
      const botRoleInstruct = getTranslation(scenario.bot_role_translate, current_instruct) || '';

      // Search in all language variants
      const matchesSearch = 
        scenarioNameEn.toLowerCase().includes(searchTerm) ||
        scenarioNameLearn.toLowerCase().includes(searchTerm) ||
        scenarioNameInstruct.toLowerCase().includes(searchTerm) ||
        yourRoleEn.toLowerCase().includes(searchTerm) ||
        yourRoleLearn.toLowerCase().includes(searchTerm) ||
        yourRoleInstruct.toLowerCase().includes(searchTerm) ||
        botRoleEn.toLowerCase().includes(searchTerm) ||
        botRoleLearn.toLowerCase().includes(searchTerm) ||
        botRoleInstruct.toLowerCase().includes(searchTerm);

      if (!matchesSearch) return false;
    }

    // Tag filter
    const matchesTag = !selectedTag || (scenario.tags && scenario.tags.includes(selectedTag));

    return matchesTag;
  });

  // Get all available tags for the filter
  const availableTags = getAllTags(scenarios);

  // Monitor audio status to reset playing state when audio finishes
  useEffect(() => {
    if (status && status.isLoaded && !status.playing) {
      // Audio has finished playing - reset loading state
      const timer = setTimeout(() => {
        setAudioLoading(false);
        setPlayingAudioId(null);
      }, 100); // Small delay to ensure status is stable
      
      return () => clearTimeout(timer);
    }
  }, [status?.playing, status?.isLoaded]);

  // Measure tab layout
  const onTabLayout = (event: LayoutChangeEvent, tab: 'explore' | 'your' | 'saved') => {
    const { width, x } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [tab]: width }));
    setTabPositions(prev => ({ ...prev, [tab]: x }));
  };

  // Handle tab change with animation
  const handleTabChange = (newTab: 'explore' | 'your' | 'saved') => {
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
        toValue: newTab === 'explore' ? -20 : newTab === 'your' ? 0 : 20,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start(() => {
      setActiveTab(newTab);
      // Reset slide position for entrance animation
      slideAnim.setValue(newTab === 'explore' ? 20 : newTab === 'your' ? 0 : -20);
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

  const handleScenarioClick = async (scenario: any) => {
    // Check if scenario is premium and user is not premium
    if (scenario.premium && !isUserPremium) {
      setPremiumModalVisible(true);
      return;
    }
    
    setPendingScenario(scenario);
    setContinueSheetVisible(true);
  };

  const handleContinue = async () => {
    setContinueSheetVisible(false);
    if (pendingScenario) {
      try {
        await addSceneToUserCollection({ 
          userId, 
          sceneId: pendingScenario.$id, 
          sceneCreator: pendingScenario.creator 
        });
      } catch (error) {
        // Optionally handle error
      }
      router.push({
        pathname: '/(features)/(roleplay)/[chatID]',
        params: { chatID: pendingScenario.$id }
      });
      setPendingScenario(null);
    }
  };

  const handleStartOver = async () => {
    // After deletion is handled in the sheet, just navigate
    setContinueSheetVisible(false);
    if (pendingScenario) {
      try {
        await addSceneToUserCollection({ 
          userId, 
          sceneId: pendingScenario.$id, 
          sceneCreator: pendingScenario.creator 
        });
      } catch (error) {
        // Optionally handle error
      }
      router.push({
        pathname: '/(features)/(roleplay)/[chatID]',
        params: { chatID: pendingScenario.$id }
      });
      setPendingScenario(null);
    }
  };

  // Handle scenario deletion
  const handleDeleteScenario = async (scenario: any) => {
    const isUserCreator = scenario.creator === userId;
    
    if (isUserCreator && !scenario.private) {
      // Show prevention alert for public stories
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'Cannot Delete Public Scenario',
        text: 'You need to set this scenario to private before you can delete it.',
      });
      return;
    }
    
    // Show confirmation dialog
    setAlertConfig({
      visible: true,
      type: 'warning',
      title: 'Delete Scenario',
      text: isUserCreator 
        ? 'Are you sure you want to delete this scenario? This action cannot be undone.'
        : 'Are you sure you want to remove this scenario from your collection?',
      onConfirm: async () => {
        try {
          if (isUserCreator) {
            // Archive the scenario
            await archiveUserScenario({ userId, scenarioId: scenario.$id });
            console.log('✅ Scenario archived successfully');
          } else {
            // Remove the scenario from user's collection
            await removeScenarioFromUserCollection({ userId, scenarioId: scenario.$id });
            console.log('✅ Scenario removed from user collection');
          }
          
          // Update UI optimistically
          setYourScenarios(prev => prev.filter(s => s.$id !== scenario.$id));
          
          // Show success message
          setAlertConfig({
            visible: true,
            type: 'success',
            title: 'Success',
            text: isUserCreator ? 'Scenario deleted successfully' : 'Scenario removed from your collection',
          });
        } catch (error) {
          console.error('Failed to delete scenario:', error);
          setAlertConfig({
            visible: true,
            type: 'error',
            title: 'Error',
            text: 'Failed to delete scenario. Please try again.',
          });
        }
      },
      confirmText: 'Delete',
      cancelText: 'Cancel',
    });
  };

  // Handle scenario privacy toggle - Commented out temporarily
  /* const handlePrivacyToggle = async (scenario: any) => {
    const isUserCreator = scenario.creator === userId;
    
    if (!isUserCreator) {
      // Only creators can toggle privacy
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'Cannot Change Privacy',
        text: 'You can only change privacy settings for scenarios you created.',
      });
      return;
    }
    
    const newPrivacyState = !scenario.private;
    const action = newPrivacyState ? 'private' : 'public';
    
    // Show confirmation dialog
    setAlertConfig({
      visible: true,
      type: 'warning',
      title: `Make Scenario ${action.charAt(0).toUpperCase() + action.slice(1)}`,
      text: `Are you sure you want to make this scenario ${action}?`,
      onConfirm: async () => {
        try {
          // Update optimistically
          setYourScenarios(prev => prev.map(s => 
            s.$id === scenario.$id ? { ...s, private: newPrivacyState } : s
          ));
          
          // Update in database
          await updateScenarioPrivacy({ scenarioId: scenario.$id, isPrivate: newPrivacyState });
          
          // Show success message
          setAlertConfig({
            visible: true,
            type: 'success',
            title: 'Success',
            text: `Scenario is now ${action}`,
          });
        } catch (error) {
          console.error('Failed to update scenario privacy:', error);
          
          // Revert optimistic update
          setYourScenarios(prev => prev.map(s => 
            s.$id === scenario.$id ? { ...s, private: !newPrivacyState } : s
          ));
          
          setAlertConfig({
            visible: true,
            type: 'error',
            title: 'Error',
            text: 'Failed to update scenario privacy. Please try again.',
          });
        }
      },
      confirmText: 'OK',
      cancelText: 'Cancel',
    });
  }; */

  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/roleplay.png')}
        label="Roleplay Chat"
        onBackPress={() => router.replace('/')}
        onMenuPress={() => setDrawerVisible(true)}
      />
      {/* Tabs */}
      <View className="flex-row border-b border-gray-200 mt-2 relative">
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('explore')}
          onLayout={(e) => onTabLayout(e, 'explore')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'explore' ? 'text-indigo-600' : 'text-gray-400'}`}>Explore Scenes</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('your')}
          onLayout={(e) => onTabLayout(e, 'your')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'your' ? 'text-indigo-600' : 'text-gray-400'}`}>Your Scenes</Text>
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

      {/* Animated Content Container */}
      <Animated.View 
        className="flex-1"
        style={{
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }]
        }}
      >
        {/* Language toggle and search */}
        {activeTab !== 'saved' && (
      <View className="flex-row items-center mt-6 mx-6">
            <Text className="text-2xl font-bold mr-3">
              {activeTab === 'explore' ? 'Explore Scenes' : activeTab === 'your' ? 'Your Scenes' : 'Saved Phrases'}
            </Text>
        {/* Language toggle */}
        <TouchableOpacity
          className="mr-3"
          activeOpacity={0.8}
          onPress={() => setShowLearn(v => !v)}
        >
          <View
            style={{
              width: 54,
              height: 32,
              borderRadius: 16,
              backgroundColor: showLearn ? '#fff' : '#000',
              borderWidth: 1,
              borderColor: '#000',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'flex-start',
              padding: 2,
            }}
          >
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                position: 'absolute',
                left: showLearn ? 22 : 2,
                top: 1,
              }}
            >
              {showLearn && instructLang && (
                <Image source={{ uri: instructLang.flag }} style={{ width: 20, height: 20, borderRadius: 10 }} />
              )}
              {!showLearn && learnLang && (
                <Image source={{ uri: learnLang.flag }} style={{ width: 20, height: 20, borderRadius: 10 }} />
              )}
            </View>
        </View>
        </TouchableOpacity>
            </View>
          )}

        {/* Saved Phrases Header */}
        {activeTab === 'saved' && (
          <View className="mt-6 mx-6">
            <Text className="text-2xl font-bold">Saved Phrases</Text>
        </View>
        )}
        
      {/* Search bar */}
        {activeTab !== 'saved' && (
      <View className="mx-6 mt-4 mb-2">
            <View className={`flex-row items-center rounded-full px-3 bg-white border border-gray-400`} 
                  style={{ paddingVertical: Platform.OS === 'android' ? 6 : 14 }}>
          <Search size={18} color="#6b7280" strokeWidth={2} />
          <TextInput
            placeholder="Search scenes..."
            placeholderTextColor="#9ca3af"
            className="flex-1 ml-3 text-gray-900 font-['Inter-Regular']"
            value={search}
            onChangeText={setSearch}
            blurOnSubmit={false}
            returnKeyType="search"
                style={Platform.OS === 'android' ? {
                  height: 30,
                  paddingVertical: 0,
                  textAlignVertical: 'center',
                  includeFontPadding: false
                } : {}}
          />
          {search.length > 0 && (
            <TouchableOpacity 
              onPress={() => setSearch('')}
              className="ml-2 p-1"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={16} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
          )}
        </View>
      </View>
        )}

        {/* Tag filter - only show if a tag is selected */}
        {activeTab !== 'saved' && selectedTag && (
          <View className="mx-6 mb-2">
            <View className="flex-row items-center">
              <Text className="text-sm font-medium text-gray-600 mr-2">Tag</Text>
              <TouchableOpacity
                className="bg-black rounded px-3 py-1 flex-row items-center"
                onPress={() => setSelectedTag('')}
              >
                <Text className="text-white text-sm font-medium mr-1">{selectedTag}</Text>
                <Ionicons name="close" size={14} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        )}

      {/* Create a scene button for 'Your Scenes' tab */}
      {activeTab === 'your' && (
        <View className="mx-6 mb-2">
          <TouchableOpacity
            className="flex-row items-center bg-indigo-600 rounded-2xl px-5 py-2 w-48"
            onPress={() => router.push('/(features)/(roleplay)/createScene')}
          >
            <Ionicons name="add-circle-outline" size={22} color="#fff" style={{ marginRight: 8 }} />
            <Text className="text-white font-semibold text-base">Create a scene</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Content */}
        {activeTab === 'saved' ? (
          <GestureHandlerRootView style={{ flex: 1 }}>
            {savedPhrasesLoading ? (
              <SavedPhrasesLoadingSkeleton />
            ) : savedPhrases.length > 0 ? (
              <FlatList
                data={savedPhrases}
                keyExtractor={item => item.id}
                renderItem={renderSavedPhrase}
                contentContainerStyle={{ paddingVertical: 8, paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
              />
            ) : (
              <View className="flex-1 justify-center items-center mb-20">
                <LottieView
                  source={require('@/assets/lottie/empty-box.json')}
                  autoPlay
                  loop
                  style={{ width: 200, height: 200 }}
                />
                <Text className="font-bold text-xl text-gray-900 mb-2 text-center">
                  No saved phrases yet
                </Text>
                <Text className="text-gray-600 text-base text-center max-w-xs">
                  Save phrases from conversations to review them later
                </Text>
              </View>
            )}
          </GestureHandlerRootView>
        ) : exploreLoading && activeTab === 'explore' ? (
        <ScenariosLoadingSkeleton />
        ) : filteredScenarios.length > 0 ? (
          <GestureHandlerRootView style={{ flex: 1 }}>
            <FlatList
              data={filteredScenarios}
              keyExtractor={item => item.$id || item.id}
              contentContainerStyle={{ paddingHorizontal: 3, paddingTop: 2, paddingBottom: 6 }}
              renderItem={({ item }) => {
                // When showLearn is true, show in instruction language (current_instruct)
                // When showLearn is false, show in learning language (current_learn)
                const currentLangCode = showLearn ? current_instruct : current_learn;
                
                const scenarioName = getTranslation(item.scenario_translate, currentLangCode) || item.scenario;
                const yourRole = getTranslation(item.your_role_translate, currentLangCode) || item.your_role;
                const botRole = getTranslation(item.bot_role_translate, currentLangCode) || item.bot_role;

                return (
                  <ScenarioItem
                    item={item}
                    onPress={handleScenarioClick}
                    onDelete={handleDeleteScenario}
                    onPrivacyToggle={() => {}} // handlePrivacyToggle commented out
                    activeTab={activeTab}
                    userId={userId}
                    current_instruct={current_instruct}
                    current_learn={current_learn}
                    showLearn={showLearn}
                    getTranslation={getTranslation}
                    getScenarioFontSizes={getScenarioFontSizes}
                    isUserPremium={isUserPremium}
                  />
                );
              }}
            />
          </GestureHandlerRootView>
      ) : (
        <View className="flex-1 justify-center items-center mb-20">
          <LottieView
            source={require('@/assets/lottie/empty-box.json')}
            autoPlay
            loop
            style={{ width: 200, height: 200 }}
          />
          <Text className="font-bold text-xl text-gray-900 mb-2 text-center">
              {activeTab === 'explore' ? "No public scenarios found" : "You don't have any scenarios yet"}
          </Text>
          <Text className="text-gray-600 text-base text-center max-w-xs">
              {activeTab === 'explore' ? "Try again later or create a new scenario!" : "Create your first scenario or exploring ones crafted by others"}
          </Text>
        </View>
      )}

      {/* Pagination for Explore */}
      {activeTab === 'explore' && (
        <View className="flex-row items-center justify-center mb-10 mt-1">
          <TouchableOpacity
            className={`p-2 bg-gray-100 rounded-lg mr-6 ${explorePage === 0 || exploreLoading ? 'opacity-50' : ''}`}
            disabled={explorePage === 0 || exploreLoading}
            onPress={() => setExplorePage(p => Math.max(0, p - 1))}
          >
            <Ionicons name="chevron-back" size={20} color={explorePage === 0 || exploreLoading ? "#9ca3af" : "#4f46e5"} />
          </TouchableOpacity>
          <Text className="text-base text-gray-700 font-medium mx-2">
            Page {exploreTotal === 0 ? 1 : explorePage + 1} of {Math.max(1, Math.ceil(exploreTotal / 10))}
          </Text>
          <TouchableOpacity
            className={`p-2 bg-gray-100 rounded-lg ml-6 ${exploreLoading || (explorePage + 1) * 10 >= exploreTotal ? 'opacity-50' : ''}`}
            disabled={exploreLoading || (explorePage + 1) * 10 >= exploreTotal}
            onPress={() => setExplorePage(p => p + 1)}
          >
            <Ionicons name="chevron-forward" size={20} color={exploreLoading || (explorePage + 1) * 10 >= exploreTotal ? "#9ca3af" : "#4f46e5"} />
          </TouchableOpacity>
        </View>
      )}
      </Animated.View>

      <Drawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        onNavigate={() => setDrawerVisible(false)}
        username="@impossibleSunrise"
      />

        {/* Custom Alert */}
        <CustomAlert
          visible={alertConfig.visible}
          type={alertConfig.type}
          title={alertConfig.title}
          text={alertConfig.text}
          showCancel={alertConfig.type === 'warning' && !!alertConfig.onConfirm}
          onClose={() => setAlertConfig(prev => ({ ...prev, visible: false }))}
          onConfirm={alertConfig.onConfirm}
          onCancel={alertConfig.onCancel}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
      />
      <ContinueOrStartOverSheet
        visible={continueSheetVisible}
        onContinue={handleContinue}
        onStartOver={handleStartOver}
        onClose={() => { setContinueSheetVisible(false); setPendingScenario(null); }}
        userID={userId}
        scenarioID={pendingScenario ? pendingScenario.$id : ''}
      />
      
      <PremiumUpgradeModal
        visible={premiumModalVisible}
        onClose={() => setPremiumModalVisible(false)}
        featureType="roleplay_scenarios"
      />
    </View>
  );
};

// 🎨 BEAUTIFUL SKELETON LOADING COMPONENTS
const ScenariosLoadingSkeleton = () => (
  <View style={{ flex: 1, paddingHorizontal: 3, paddingTop: 2 }}>
    {Array.from({ length: 6 }).map((_, index) => (
      <View
        key={index}
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          backgroundColor: 'white',
          borderRadius: 16,
          marginHorizontal: 16,
          marginVertical: 8,
          padding: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}
      >
        {/* Image Skeleton */}
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 12,
            backgroundColor: '#f3f4f6',
            marginRight: 16,
          }}
        />
        
        {/* Content Skeleton */}
        <View style={{ flex: 1 }}>
          {/* Title */}
          <View
            style={{
              width: Math.random() * 50 + 120, // Random width between 120-170
              height: 18,
              borderRadius: 4,
              backgroundColor: '#f3f4f6',
              marginBottom: 8,
            }}
          />
          
          {/* Description lines */}
          <View
            style={{
              width: '90%',
              height: 14,
              borderRadius: 4,
              backgroundColor: '#f3f4f6',
              marginBottom: 6,
            }}
          />
          <View
            style={{
              width: '70%',
              height: 14,
              borderRadius: 4,
              backgroundColor: '#f3f4f6',
              marginBottom: 12,
            }}
          />
          
          {/* Tags */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {Array.from({ length: Math.floor(Math.random() * 3) + 1 }).map((_, tagIndex) => (
              <View
                key={tagIndex}
                style={{
                  width: Math.random() * 30 + 40, // Random width between 40-70
                  height: 24,
                  borderRadius: 12,
                  backgroundColor: '#f3f4f6',
                }}
              />
            ))}
          </View>
        </View>
      </View>
    ))}
  </View>
);

const SavedPhrasesLoadingSkeleton = () => (
  <View style={{ flex: 1, paddingTop: 8 }}>
    {Array.from({ length: 6 }).map((_, index) => (
      <View
        key={index}
        style={{
          backgroundColor: 'white',
          borderRadius: 12,
          marginHorizontal: 16,
          marginVertical: 4,
          padding: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 2,
          elevation: 2,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            {/* Main text */}
            <View
              style={{
                width: Math.random() * 50 + 150, // Random width between 150-200
                height: 16,
                borderRadius: 4,
                backgroundColor: '#f3f4f6',
                marginBottom: 6,
              }}
            />
            {/* Translation */}
            <View
              style={{
                width: Math.random() * 80 + 120, // Random width between 120-200
                height: 14,
                borderRadius: 4,
                backgroundColor: '#f3f4f6',
              }}
            />
          </View>
          {/* Audio button */}
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              backgroundColor: '#f3f4f6',
            }}
          />
        </View>
        
        {/* Bottom info */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View
            style={{
              width: Math.random() * 40 + 60, // Random width between 60-100
              height: 12,
              borderRadius: 4,
              backgroundColor: '#f3f4f6',
            }}
          />
          <View
            style={{
              width: 50,
              height: 12,
              borderRadius: 4,
              backgroundColor: '#f3f4f6',
            }}
          />
        </View>
      </View>
    ))}
  </View>
);

export default Roleplay;