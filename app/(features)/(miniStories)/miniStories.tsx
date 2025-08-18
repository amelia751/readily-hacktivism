import Drawer from '@/components/drawer';
import SecondaryHeader from '@/components/secondaryHeader';
import CustomAlert from '@/components/ui/CustomAlert';
import PremiumUpgradeModal from '@/components/ui/PremiumUpgradeModal';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { LEVELS } from '@/constants/levels';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { account, addStoryToUserCollection, APPWRITE_RESOURCE_DATABASE_ID, archiveUserStory, databases, getUserClickedStories, getUserCourseDocument, removeStoryFromUserCollection, storage, updateStoryPrivacy } from '@/lib/appwrite';
import { useAnalytics } from '@/lib/analytics';
import { fetchCourse } from '@/lib/queries';
import { storyCache } from '@/lib/redis';
import { processSentence } from '@/utils/storySentence';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import useRevenueCat from '@/hooks/useRevenueCat';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { Eye, EyeOff, Search, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, FlatList, Image, LayoutChangeEvent, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Query } from 'react-native-appwrite';
import { GestureHandlerRootView, PanGestureHandler, State } from 'react-native-gesture-handler';

const APPWRITE_PUBLIC_ENDPOINT = 'https://nyc.cloud.appwrite.io/v1'; // Replace with your actual endpoint if different
const APPWRITE_STORY_IMAGE_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_IMAGE_BUCKET_ID;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;
const APPWRITE_STORY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_COLLECTION_ID;

// Helper function to get authenticated image URL
const getAuthenticatedImageUrl = (imageID: string) => {
  try {
    if (!APPWRITE_STORY_IMAGE_BUCKET_ID || !imageID) {
      return null;
    }
    
    // Use Appwrite's storage.getFileView() method for authenticated access
    return storage.getFileView(APPWRITE_STORY_IMAGE_BUCKET_ID, imageID).toString();
  } catch (error) {
    console.error('Error getting authenticated image URL:', error);
    return null;
  }
};


const AnimatedText = ({ text, style, className }: { text: string, style?: any, className?: string }) => {
  const opacity = React.useRef(new Animated.Value(1)).current;
  const [currentText, setCurrentText] = React.useState(text);

  React.useEffect(() => {
    if (text !== currentText) {
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentText(text);
        Animated.timing(opacity, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [text]);

  return (
    <Animated.Text style={[style, { opacity }]} className={className}>
      {currentText}
    </Animated.Text>
  );
};

// Separate component for story items to handle swipe gesture properly
const StoryItem = ({ 
  item, 
  onPress, 
  onDelete,
  onPrivacyToggle, 
  showLearn, 
  translatedStories, 
  current_instruct, 
  current_learn,
  activeTab,
  userId,
  getStoryFontSizes,
  removeTrailingPunctuation,
  getAuthenticatedImageUrl,
  APPWRITE_STORY_IMAGE_BUCKET_ID,
  APPWRITE_PROJECT_ID,
  LEVELS,
  isUserPremium
}: { 
  item: any; 
  onPress: (story: any) => void; 
  onDelete: (story: any) => void; 
  onPrivacyToggle: (story: any) => void;
  showLearn: boolean;
  translatedStories: any;
  current_instruct: string;
  current_learn: string;
  activeTab: string;
  userId: string;
  getStoryFontSizes: (language: string) => any;
  removeTrailingPunctuation: (text: string) => string;
  getAuthenticatedImageUrl: (imageID: string) => string | null;
  APPWRITE_STORY_IMAGE_BUCKET_ID: string | undefined;
  APPWRITE_PROJECT_ID: string | undefined;
  LEVELS: any;
  isUserPremium: boolean;
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const [isRevealed, setIsRevealed] = useState(false);
  const isUserCreator = item.creator === userId;
  
  // Get image URL directly
  const imageUri = item.imageID ? getAuthenticatedImageUrl(item.imageID) : null;

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    { useNativeDriver: true }
  );

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.state === State.END) {
      const { translationX } = event.nativeEvent;
      
      // Adjust threshold based on whether user is creator (2 buttons) or not (1 button)
      const revealThreshold = isUserCreator ? -120 : -80;
      const hideThreshold = 20;
      
      if (translationX < revealThreshold) {
        // Swipe left to reveal action buttons
        setIsRevealed(true);
        Animated.spring(translateX, {
          toValue: revealThreshold,
          useNativeDriver: true,
        }).start();
      } else if (translationX > hideThreshold && isRevealed) {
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
    }
  };

  const StoryContent = (
    <View style={{ position: 'relative' }}>
      <TouchableOpacity
        onPress={() => onPress(item)}
        activeOpacity={0.8}
        className="flex-row items-center border-b border-gray-100"
        style={{ minHeight: 100 }}
        disabled={item.premium && !isUserPremium} // Disable touch for premium stories if user is not premium
      >
      <Image
        source={imageUri ? { uri: imageUri } : require('@/assets/images/creative-writing.png')}
        style={{ width: 90, height: 90, borderRadius: 12, margin: 12 }}
        resizeMode="cover"
        defaultSource={Platform.OS === 'android' ? require('@/assets/images/creative-writing.png') : undefined}
        fadeDuration={Platform.OS === 'android' ? 300 : 0}
        onError={(error) => {
          console.log('Image loading error:', error.nativeEvent.error);
        }}
        onLoadStart={() => {
          if (Platform.OS === 'android') {
            // Optional: Add loading state handling for Android
          }
        }}
      />
      <View className="flex-1 py-3 pr-2">
        <View className="flex-row items-center mb-1">
          <View className="bg-indigo-600 rounded px-2 py-0.5 mr-2">
            <Text className="text-white font-bold text-base">{LEVELS[item.level]?.slice(0, 2) || 'A1'}</Text>
          </View>
          <AnimatedText
            text={removeTrailingPunctuation(showLearn && translatedStories[item.$id || item.id]?.name 
              ? translatedStories[item.$id || item.id].name 
              : (item.name || 'Untitled'))}
            className={`font-bold text-gray-800 ${getStoryFontSizes(showLearn ? current_instruct : (item.language || current_learn)).nameClass}`}
          />
        </View>
        <AnimatedText
          text={showLearn && translatedStories[item.$id || item.id]?.description 
            ? translatedStories[item.$id || item.id].description 
            : item.description}
          className={`text-gray-500 mb-2 ${getStoryFontSizes(showLearn ? current_instruct : (item.language || current_learn)).descriptionClass}`}
        />
        {/* Learning progress indicators - Commented out as not implemented yet */}
        {/* <View className="flex-row items-center mt-0.5">
          <View className="flex-row items-center mr-4">
            <View className="w-4 h-2 bg-sky-400 rounded mr-1" />
            <Text className="text-sky-400 font-semibold text-sm">18</Text>
          </View>
          <View className="flex-row items-center mr-4">
            <View className="w-4 h-2 bg-yellow-400 rounded mr-1" />
            <Text className="text-yellow-400 font-semibold text-sm">7</Text>
          </View>
          <View className="flex-row items-center mr-4">
            <View className="w-4 h-2 bg-green-500 rounded mr-1" />
            <Text className="text-green-500 font-semibold text-sm">88%</Text>
          </View>
        </View> */}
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
            backgroundColor: 'rgba(0, 0, 0, 0.1)', // Light gray overlay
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

  // Only apply gesture handler for "Your Stories" tab
  if (activeTab === 'your') {
    return (
      <View style={{ position: 'relative', marginHorizontal: 3, marginVertical: 0 }} className="mt-1">
        {/* Action buttons background */}
        {isRevealed && (
          <View className="absolute right-1 top-0 bottom-0 flex-row justify-center items-center z-10 ml-0.5">
            {/* Privacy toggle button (only for user's own stories) - Commented out temporarily */}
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
        >
          <Animated.View 
            style={{ 
              transform: [{ translateX }], 
              backgroundColor: 'white',
              zIndex: 2,
              minHeight: 100
            }}
          >
            {StoryContent}
          </Animated.View>
        </PanGestureHandler>
      </View>
    );
  }

  // For explore tab, return content without gesture handler
  return (
    <View className="mt-1">
      {StoryContent}
    </View>
  );
};

const MiniStories = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'explore' | 'your'>('explore');
  const [search, setSearch] = useState('');
  const [yourStories, setYourStories] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [exploreStories, setExploreStories] = useState<any[]>([]);
  const [explorePage, setExplorePage] = useState(0);
  const [exploreTotal, setExploreTotal] = useState(0);
  const [exploreLoading, setExploreLoading] = useState(false);
  const [yourPage, setYourPage] = useState(0);
  const [selectedLevel, setSelectedLevel] = useState(-1); // -1 means "All"
  const ITEMS_PER_PAGE = 10;
  const router = useRouter();
  const analytics = useAnalytics();
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
  const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
  const [tabPositions, setTabPositions] = useState<{ [key: string]: number }>({});

  // Reset pagination when tab changes
  useEffect(() => {
    setYourPage(0);
    setExplorePage(0);
  }, [activeTab]);

  // Reset pagination when search changes
  useEffect(() => {
    setYourPage(0);
    setExplorePage(0);
  }, [search]);

  // Reset pagination when level changes
  useEffect(() => {
    setYourPage(0);
    setExplorePage(0);
  }, [selectedLevel]);

  // Language toggle state
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course = courseRaw || {};
  const current_instruct = course.current_instruct || '';
  const current_learn = course.current_learn || '';
  const instructLang = NATIVE_LANGUAGES.find(l => l.code === current_instruct);
  const learnLang = LEARN_LANGUAGES.find(l => l.code === current_learn);
  const [showLearn, setShowLearn] = useState(false); // Start with learn language (Chinese)
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);
  
  // Check if user is premium - consider both database role and RevenueCat subscription
  const { isPremiumMember } = useRevenueCat();
  const isUserPremium = course?.role === 'premium' || course?.role === 'paid' || course?.role === 'annual' || course?.role === 'monthly' || course?.role === 'trial' || isPremiumMember;
  const [premiumModalVisible, setPremiumModalVisible] = useState(false);
  
  // Translation states
  const [translatedStories, setTranslatedStories] = useState<{[key: string]: {name?: string, description?: string}}>({});
  const [translationCache, setTranslationCache] = useState<Map<string, any>>(new Map());
  const [isTranslating, setIsTranslating] = useState(false);
  const [initialTranslationDone, setInitialTranslationDone] = useState(false);

  // Alert states for delete functionality
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
    onConfirm?: () => void;
  }>({
    title: '',
    text: '',
    type: 'info'
  });

  // Helper function to determine font size based on language
  const getStoryFontSizes = (language: string) => {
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

  // Cache invalidation function - call this when stories are created/updated
  const invalidateStoriesCache = async (languageCode?: string) => {
    try {
      const language = languageCode || current_learn;
      console.log('🔄 [REDIS] Invalidating stories cache for language:', language);
      
      if (storyCache.clearStoriesListCache) {
        await storyCache.clearStoriesListCache(language);
        console.log('✅ [REDIS] Stories cache cleared for language:', language);
      }
      
      // Force reload of current tab data
      if (activeTab === 'your' && userId) {
        setYourLoading(false); // Reset loading state to trigger reload
      } else if (activeTab === 'explore') {
        setExploreLoading(false); // Reset loading state to trigger reload
      }
    } catch (error) {
      console.error('Failed to invalidate stories cache:', error);
    }
  };

  // Handle story click - track if from explore tab
  const handleStoryClick = async (story: any) => {
    try {
      // Track story click
      analytics.trackMiniStoryStarted(story.$id);
      analytics.trackFeatureClicked('mini_story_opened', 'mini_stories');
      
      // Check if story is premium and user is not premium
      if (story.premium && !isUserPremium) {
        analytics.trackPaywallShown('mini_stories', 'premium_story_clicked');
        setPremiumModalVisible(true);
        return;
      }
      
      // If user is clicking on a story from explore tab, add it to their collection
      if (activeTab === 'explore' && userId && current_learn) {
        await addStoryToUserCollection({
          userId,
          language: current_learn,
          storyId: story.$id,
          storyCreator: story.creator
        });
      }
      
      // Navigate to the story
      router.push(`../(miniStories)/${story.$id}`);
    } catch (error) {
      console.error('Failed to handle story click:', error);
      // Still navigate even if tracking fails
      router.push(`../(miniStories)/${story.$id}`);
    }
  };

  // Handle story deletion with confirmation
  const handleDeleteStory = (story: any) => {
    const isUserCreator = story.creator === userId;
    
    if (isUserCreator) {
      // Check if story is public - prevent deletion
      if (!story.private) {
        setAlertConfig({
          title: 'Cannot Delete Public Story',
          text: 'You need to set this story to private before you can delete it.',
          type: 'warning',
          onConfirm: undefined // No confirm button, just OK to dismiss
        });
        setShowAlert(true);
        return;
      }
      
      // User is the creator and story is private - allow archiving
      setAlertConfig({
        title: 'Archive Story',
        text: 'This will archive your story for 24 hours before permanent deletion. Are you sure?',
        type: 'warning',
        onConfirm: async () => {
          try {
            // Immediately remove from UI
            setYourStories(prev => prev.filter(s => s.$id !== story.$id));
            
            await archiveUserStory({
              userId,
              language: current_learn,
              storyId: story.$id
            });
            
            setAlertConfig({
              title: 'Story Archived',
              text: 'Your story has been archived and will be deleted in 24 hours.',
              type: 'success',
              onConfirm: undefined // No confirm button for success
            });
            setShowAlert(true);
          } catch (error) {
            console.error('Failed to archive story:', error);
            // Restore the story in UI on error
            setYourStories(prev => [...prev, story]);
            setAlertConfig({
              title: 'Error',
              text: 'Failed to archive story. Please try again.',
              type: 'error',
              onConfirm: undefined // No confirm button for error
            });
            setShowAlert(true);
          }
        }
      });
    } else {
      // User is not the creator - remove from collection
      setAlertConfig({
        title: 'Remove Story',
        text: 'Remove this story from your collection?',
        type: 'warning',
        onConfirm: async () => {
          try {
            // Immediately remove from UI
            setYourStories(prev => prev.filter(s => s.$id !== story.$id));
            
            await removeStoryFromUserCollection({
              userId,
              language: current_learn,
              storyId: story.$id
            });
            
            setAlertConfig({
              title: 'Story Removed',
              text: 'Story has been removed from your collection.',
              type: 'success',
              onConfirm: undefined // No confirm button for success
            });
            setShowAlert(true);
          } catch (error) {
            console.error('Failed to remove story:', error);
            // Restore the story in UI on error
            setYourStories(prev => [...prev, story]);
            setAlertConfig({
              title: 'Error',
              text: 'Failed to remove story. Please try again.',
              type: 'error',
              onConfirm: undefined // No confirm button for error
            });
            setShowAlert(true);
          }
        }
      });
    }
    
    setShowAlert(true);
  };

  // Handle privacy toggle with confirmation - Commented out temporarily
  /* const handlePrivacyToggle = (story: any) => {
    const currentPrivacy = story.private;
    const newPrivacy = !currentPrivacy;
    
    setAlertConfig({
      title: newPrivacy ? 'Make Story Private' : 'Make Story Public',
      text: newPrivacy 
        ? 'This story will be hidden from the explore tab and only visible to you.'
        : 'This story will be visible to everyone in the explore tab.',
      type: 'warning',
      onConfirm: async () => {
        try {
          // Immediately update UI
          setYourStories(prev => prev.map(s => 
            s.$id === story.$id ? { ...s, private: newPrivacy } : s
          ));
          
          await updateStoryPrivacy({
            storyId: story.$id,
            isPrivate: newPrivacy
          });
          
          setAlertConfig({
            title: 'Privacy Updated',
            text: `Story is now ${newPrivacy ? 'private' : 'public'}.`,
            type: 'success',
            onConfirm: undefined // No confirm button for success
          });
          setShowAlert(true);
        } catch (error) {
          console.error('Failed to update story privacy:', error);
          // Restore the original privacy state in UI on error
          setYourStories(prev => prev.map(s => 
            s.$id === story.$id ? { ...s, private: currentPrivacy } : s
          ));
          setAlertConfig({
            title: 'Error',
            text: 'Failed to update story privacy. Please try again.',
            type: 'error',
            onConfirm: undefined // No confirm button for error
          });
          setShowAlert(true);
        }
      }
    });
    
    setShowAlert(true);
  }; */

  // Fetch current user ID on mount
  useEffect(() => {
    (async () => {
      try {
        const user = await account.get();
        setUserId(user?.$id || '');
        
        // Track screen view
        analytics.trackScreenViewed('mini_stories', {
          user_id: user?.$id,
          learning_language: current_learn
        });
      } catch {}
    })();
  }, [analytics, current_learn]);

  // Enhanced fetch user's stories with Redis caching
  const [yourLoading, setYourLoading] = useState(false);
  useEffect(() => {
    if (activeTab === 'your' && userId && APPWRITE_STORY_COLLECTION_ID && !yourLoading && current_learn) {
      setYourLoading(true);
      
      const loadUserStoriesWithCaching = async () => {
        try {
          // Check Redis cache first for stories by language
          console.log('🔍 [REDIS] Checking cache for user stories in language:', current_learn);
          const cachedStoriesByLanguage = await storyCache.getStoriesByLanguage(current_learn);
          
          // Get user's clicked stories and archived stories from course collection
          const clickedStoryIds = await getUserClickedStories(userId, current_learn);
          const courseDoc = await getUserCourseDocument(userId, current_learn);
          const archivedStories = courseDoc.archived_stories || [];
          
          // Extract archived story IDs (format: "storyID:timestamp")
          const archivedStoryIds = archivedStories.map((entry: string) => entry.split(':')[0]);
          
          if (cachedStoriesByLanguage) {
            // Filter cached stories for current user (created) and clicked stories, plus level filter
            // Also exclude archived stories
            const filteredUserStories = cachedStoriesByLanguage.filter((story: any) => {
              const isUserCreatedStory = story.creator === userId;
              const isClickedStory = clickedStoryIds.includes(story.$id);
              const isLevelMatch = selectedLevel === -1 || story.level === selectedLevel;
              const isNotArchived = !archivedStoryIds.includes(story.$id);
              return (isUserCreatedStory || isClickedStory) && isLevelMatch && isNotArchived;
            });
            
            if (filteredUserStories.length > 0 || cachedStoriesByLanguage.length === 0) {
              console.log('🚀 [REDIS] User stories (created + clicked, excluding archived) loaded from language cache:', filteredUserStories.length);
              setYourStories(filteredUserStories);
              setYourLoading(false);
              return;
            }
          }

          // Cache miss - fetch from database
          console.log('💾 [DB] Loading user stories from database');
          
          // Build queries for user's created stories
          const createdStoriesQueries = [
            Query.equal('creator', userId),
            Query.equal('language', current_learn),
            Query.orderDesc('$createdAt'),
          ];
          
          // Only add level filter if not "All" (selectedLevel !== -1)
          if (selectedLevel !== -1) {
            createdStoriesQueries.push(Query.equal('level', selectedLevel));
          }
          
          // Fetch user's created stories
          const createdStoriesRes = await databases.listDocuments(
            APPWRITE_RESOURCE_DATABASE_ID,
            APPWRITE_STORY_COLLECTION_ID,
            createdStoriesQueries
          );
          
          let allUserStories = [...createdStoriesRes.documents];
          
          // If user has clicked on stories, fetch those too
          if (clickedStoryIds.length > 0) {
            // Build queries for clicked stories
            const clickedStoriesQueries = [
              Query.equal('$id', clickedStoryIds),
              Query.equal('language', current_learn),
              Query.orderDesc('$createdAt'),
            ];
            
            // Only add level filter if not "All"
            if (selectedLevel !== -1) {
              clickedStoriesQueries.push(Query.equal('level', selectedLevel));
            }
            
            try {
              const clickedStoriesRes = await databases.listDocuments(
                APPWRITE_RESOURCE_DATABASE_ID,
                APPWRITE_STORY_COLLECTION_ID,
                clickedStoriesQueries
              );
              
              // Combine created and clicked stories, removing duplicates
              const clickedStories = clickedStoriesRes.documents.filter(
                (clickedStory: any) => !allUserStories.some((createdStory: any) => createdStory.$id === clickedStory.$id)
              );
              
              allUserStories = [...allUserStories, ...clickedStories];
            } catch (error) {
              console.error('Failed to fetch clicked stories:', error);
              // Continue with just created stories
            }
          }
          
          // Filter out archived stories
          const filteredUserStories = allUserStories.filter((story: any) => {
            return !archivedStoryIds.includes(story.$id);
          });
          
          // Sort all stories by creation date (newest first)
          filteredUserStories.sort((a: any, b: any) => new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime());
          
          setYourStories(filteredUserStories);
          
          // Cache stories by language in background
          // This will help with both explore and user stories caching
          storyCache.setStoriesByLanguage(current_learn, filteredUserStories).catch((error: any) => {
            console.error('Failed to cache stories by language:', error);
          });
          
          console.log('✅ [DB] User stories (created + clicked, excluding archived) loaded and cached:', filteredUserStories.length);
        } catch (err) {
          console.error('Failed to load user stories:', err);
          setYourStories([]);
        } finally {
          setYourLoading(false);
        }
      };
      
      loadUserStoriesWithCaching();
    }
  }, [activeTab, userId, selectedLevel, current_learn]);

  // Enhanced fetch public stories for explore tab with Redis caching
  useEffect(() => {
    if (activeTab === 'explore' && APPWRITE_STORY_COLLECTION_ID && !exploreLoading && current_learn) {
      setExploreLoading(true);
      
      const loadExploreStoriesWithCaching = async () => {
        try {
          // Check Redis cache first for stories by language
          console.log('🔍 [REDIS] Checking cache for explore stories in language:', current_learn);
          const cachedStoriesByLanguage = await storyCache.getStoriesByLanguage(current_learn);
          
          if (cachedStoriesByLanguage) {
            // Filter cached stories for public stories and level
            const filteredExploreStories = cachedStoriesByLanguage.filter((story: any) => {
              const isPublicStory = story.private === false;
              const isLevelMatch = selectedLevel === -1 || story.level === selectedLevel;
              return isPublicStory && isLevelMatch;
            });
            
            // Apply pagination to cached results
            const startIndex = explorePage * 10;
            const paginatedStories = filteredExploreStories.slice(startIndex, startIndex + 10);
            
            if (filteredExploreStories.length > 0 || cachedStoriesByLanguage.length === 0) {
              console.log('🚀 [REDIS] Explore stories loaded from language cache:', paginatedStories.length);
              setExploreStories(paginatedStories);
              setExploreTotal(filteredExploreStories.length);
              setExploreLoading(false);
              return;
            }
          }

          // Cache miss - fetch from database
          console.log('💾 [DB] Loading explore stories from database');
          const queries = [
            Query.equal('private', false),
            Query.equal('language', current_learn),
            Query.orderAsc('premium'), // Sort by premium: false first, then true
            Query.orderDesc('$createdAt'),
            Query.limit(10),
            Query.offset(explorePage * 10),
          ];
          
          // Only add level filter if not "All" (selectedLevel !== -1)
          if (selectedLevel !== -1) {
            queries.push(Query.equal('level', selectedLevel));
          }
          
          const res = await databases.listDocuments(
            APPWRITE_RESOURCE_DATABASE_ID,
            APPWRITE_STORY_COLLECTION_ID,
            queries
          );
          
          const stories = res.documents || [];
          setExploreStories(stories);
          setExploreTotal(res.total || 0);
          
          // Cache stories by language in background if this is the first page
          if (explorePage === 0 && stories.length > 0) {
            storyCache.setStoriesByLanguage(current_learn, stories).catch((error: any) => {
              console.error('Failed to cache explore stories by language:', error);
            });
          }
          
          console.log('✅ [DB] Explore stories loaded and cached:', stories.length);
        } catch (err) {
          console.error('Failed to load explore stories:', err);
          setExploreStories([]);
          setExploreTotal(0);
        } finally {
          setExploreLoading(false);
        }
      };
      
      loadExploreStoriesWithCaching();
    }
  }, [activeTab, explorePage, selectedLevel, current_learn]);

  // Batch translation function to reduce database calls
  const batchTranslateStories = async (storiesToTranslate: any[]) => {
    if (!current_instruct || isTranslating || storiesToTranslate.length === 0) return;
    
    setIsTranslating(true);
    
    try {
      const translations: {[key: string]: {name?: string, description?: string}} = {};
      
      // Process all unique sentences at once
      const uniqueSentences = new Set<string>();
      const sentenceMap = new Map<string, { storyId: string, type: 'name' | 'description' }[]>();
      
      storiesToTranslate.forEach(story => {
        const storyId = story.$id || story.id;
        
        // Skip if already translated
        if (translatedStories[storyId]) return;
        
        if (story.name) {
          const cacheKey = `${story.language}-${story.name}`;
          if (translationCache.has(cacheKey)) {
            // Use cached translation
            const cached = translationCache.get(cacheKey);
            if (!translations[storyId]) translations[storyId] = {};
            translations[storyId].name = cached.translations?.[current_instruct];
          } else {
            uniqueSentences.add(story.name);
            if (!sentenceMap.has(story.name)) {
              sentenceMap.set(story.name, []);
            }
            sentenceMap.get(story.name)!.push({ storyId, type: 'name' });
          }
        }
        
        if (story.description) {
          const cacheKey = `${story.language}-${story.description}`;
          if (translationCache.has(cacheKey)) {
            // Use cached translation
            const cached = translationCache.get(cacheKey);
            if (!translations[storyId]) translations[storyId] = {};
            translations[storyId].description = cached.translations?.[current_instruct];
          } else {
            uniqueSentences.add(story.description);
            if (!sentenceMap.has(story.description)) {
              sentenceMap.set(story.description, []);
            }
            sentenceMap.get(story.description)!.push({ storyId, type: 'description' });
          }
        }
      });
      
      // Process unique sentences
      for (const sentence of uniqueSentences) {
        try {
          const story = storiesToTranslate.find(s => s.name === sentence || s.description === sentence);
          if (!story) continue;
          
          const processed = await processSentence({
            sentence,
            language: story.language,
          });
          
          // Cache the result
          const cacheKey = `${story.language}-${sentence}`;
          setTranslationCache(prev => new Map(prev.set(cacheKey, processed)));
          
          // Apply to all stories using this sentence
          const mappings = sentenceMap.get(sentence) || [];
          mappings.forEach(({ storyId, type }) => {
            if (!translations[storyId]) translations[storyId] = {};
            translations[storyId][type] = processed.translations?.[current_instruct];
          });
        } catch (error) {
          console.error('Error translating sentence:', sentence, error);
        }
      }
      
      // Update state with all translations at once
      setTranslatedStories(prev => ({
        ...prev,
        ...translations
      }));
    } catch (error) {
      console.error('Error in batch translation:', error);
    } finally {
      setIsTranslating(false);
    }
  };

  // For demo: only show stories in 'explore', real stories in 'your'
  const stories = activeTab === 'explore' ? exploreStories : yourStories;

  // Filter stories based on search
  const filteredStories = stories.filter(story => {
    const searchTerm = search.toLowerCase();
    
    if (searchTerm) {
      // Get story name and description in both languages
      const nameEn = story.name || '';
      const nameLearn = story.name_translate?.find((t: string) => t.startsWith(`${current_learn}:`))?.substring(current_learn.length + 1) || '';
      const nameInstruct = story.name_translate?.find((t: string) => t.startsWith(`${current_instruct}:`))?.substring(current_instruct.length + 1) || '';
      
      const descEn = story.description || '';
      const descLearn = story.description_translate?.find((t: string) => t.startsWith(`${current_learn}:`))?.substring(current_learn.length + 1) || '';
      const descInstruct = story.description_translate?.find((t: string) => t.startsWith(`${current_instruct}:`))?.substring(current_instruct.length + 1) || '';

      // Search in all language variants
      const matchesSearch = 
        nameEn.toLowerCase().includes(searchTerm) ||
        nameLearn.toLowerCase().includes(searchTerm) ||
        nameInstruct.toLowerCase().includes(searchTerm) ||
        descEn.toLowerCase().includes(searchTerm) ||
        descLearn.toLowerCase().includes(searchTerm) ||
        descInstruct.toLowerCase().includes(searchTerm);

      return matchesSearch;
    }

    return true; // If no search term, include all stories
  });

  // Calculate pagination for your stories
  const totalYourStories = filteredStories.length;
  const totalYourPages = Math.max(1, Math.ceil(totalYourStories / ITEMS_PER_PAGE));
  const startIndex = yourPage * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  
  // Use the filtered and paginated stories for display
  const displayStories = activeTab === 'explore' 
    ? filteredStories 
    : filteredStories.slice(startIndex, endIndex);

  // Handle translation when language toggle changes (optimized)
  useEffect(() => {
    if (showLearn && current_instruct && stories.length > 0) {
      // Filter stories that need translation
      const storiesToTranslate = stories.filter(story => 
        !translatedStories[story.$id || story.id] && 
        (story.name || story.description)
      );
      
      if (storiesToTranslate.length > 0) {
        batchTranslateStories(storiesToTranslate).then(() => {
          setInitialTranslationDone(true);
        });
      } else {
        setInitialTranslationDone(true);
      }
    } else {
      // Clear translations when showLearn is false (showing original language)
      setTranslatedStories({});
      setInitialTranslationDone(true);
    }
  }, [showLearn, current_instruct, stories]);

  // When switching stories (e.g., in useEffect for story id change):
  // Removed clearDefinitions effect as we want to maintain the dictionary cache

  // Measure tab layout
  const onTabLayout = (event: LayoutChangeEvent, tab: 'explore' | 'your') => {
    const { width, x } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [tab]: width }));
    setTabPositions(prev => ({ ...prev, [tab]: x }));
  };

  // Handle tab change with animation
  const handleTabChange = (newTab: 'explore' | 'your') => {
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
        toValue: newTab === 'explore' ? -20 : 20,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start(() => {
      setActiveTab(newTab);
      // Reset slide position for entrance animation
      slideAnim.setValue(newTab === 'explore' ? 20 : -20);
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
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/mini-stories.png')}
        label="Mini Stories"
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
          <Text className={`text-base font-semibold ${activeTab === 'explore' ? 'text-indigo-600' : 'text-gray-400'}`}>Explore Stories</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('your')}
          onLayout={(e) => onTabLayout(e, 'your')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'your' ? 'text-indigo-600' : 'text-gray-400'}`}>Your Stories</Text>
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
        {/* Language toggle, level dropdown, search */}
        <View className="flex-row items-center mt-6 mx-6">
          <Text className="text-2xl font-bold mr-3">{activeTab === 'explore' ? 'Explore Stories' : 'Your Stories'}</Text>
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
          <View className="ml-auto relative">
            <TouchableOpacity className="border border-gray-300 rounded px-3 py-1 flex-row items-center" onPress={() => setShowLevelDropdown(v => !v)}>
              <Text className="text-base">{selectedLevel === -1 ? '' : LEVELS[selectedLevel].slice(0, 2)}</Text>
              <Ionicons name={showLevelDropdown ? 'chevron-up' : 'chevron-down'} size={18} color="#888" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
            {showLevelDropdown && (
              <View className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg z-50">
                <TouchableOpacity
                  key="all"
                  className={`px-4 py-2 ${selectedLevel === -1 ? 'bg-indigo-50' : ''}`}
                  onPress={() => {
                    setSelectedLevel(-1);
                    setShowLevelDropdown(false);
                    setExplorePage(0);
                  }}
                >
                  <Text className="text-base"> </Text>
                </TouchableOpacity>
                {LEVELS.map((lvl, idx) => (
                  <TouchableOpacity
                    key={lvl}
                    className={`px-4 py-2 ${selectedLevel === idx ? 'bg-indigo-50' : ''}`}
                    onPress={() => {
                      setSelectedLevel(idx);
                      setShowLevelDropdown(false);
                      setExplorePage(0);
                    }}
                  >
                    <Text className="text-base">{lvl.slice(0, 2)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>
        {/* Search bar */}
        <View className="mx-6 mt-4 mb-2">
          <View className={`flex-row items-center rounded-full px-3 bg-white border border-gray-400`} 
                style={{ paddingVertical: Platform.OS === 'android' ? 6 : 14 }}>
            <Search size={18} color="#6b7280" strokeWidth={2} />
            <TextInput
              placeholder="Search stories..."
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
        {/* Create a story button for 'Your Stories' tab */}
        {activeTab === 'your' && (
          <View className="mx-6 mb-2">
            <TouchableOpacity
              className="flex-row items-center bg-indigo-600 rounded-2xl px-5 py-2 w-48"
              onPress={() => router.push('/(features)/(miniStories)/createStory')}
            >
              <Ionicons name="add-circle-outline" size={22} color="#fff" style={{ marginRight: 8 }} />
              <Text className="text-white font-semibold text-base">Create a story</Text>
            </TouchableOpacity>
          </View>
        )}
        {/* Content */}
        {(exploreLoading && activeTab === 'explore') || (showLearn && !initialTranslationDone) ? (
          <StoriesLoadingSkeleton />
        ) : displayStories.length > 0 ? (
          <GestureHandlerRootView style={{ flex: 1 }}>
            <FlatList
              data={displayStories}
              keyExtractor={item => item.$id || item.id}
              contentContainerStyle={{ paddingHorizontal: 3, paddingTop: 2, paddingBottom: 6 }}
              renderItem={({ item }) => {
                return (
                  <StoryItem
                    item={item}
                    onPress={handleStoryClick}
                    onDelete={handleDeleteStory}
                    onPrivacyToggle={() => {}} // handlePrivacyToggle commented out
                    showLearn={showLearn}
                    translatedStories={translatedStories}
                    current_instruct={current_instruct}
                    current_learn={current_learn}
                    activeTab={activeTab}
                    userId={userId}
                    getStoryFontSizes={getStoryFontSizes}
                    removeTrailingPunctuation={removeTrailingPunctuation}
                    getAuthenticatedImageUrl={getAuthenticatedImageUrl}
                    APPWRITE_STORY_IMAGE_BUCKET_ID={APPWRITE_STORY_IMAGE_BUCKET_ID}
                    APPWRITE_PROJECT_ID={APPWRITE_PROJECT_ID}
                    LEVELS={LEVELS}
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
              {activeTab === 'explore' ? "No public stories found" : "You don't have any stories yet"}
            </Text>
            <Text className="text-gray-600 text-base text-center max-w-xs">
              {activeTab === 'explore' ? "Try again later or create a new story!" : "Create your first story or exploring ones crafted by others"}
            </Text>
          </View>
        )}
        {/* Pagination */}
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
        {/* Pagination for 'your' tab with proper implementation */}
        {activeTab === 'your' && (
          <View className="flex-row items-center justify-center mb-10 mt-1">
            <TouchableOpacity 
              className={`p-2 bg-gray-100 rounded-lg mr-6 ${yourPage === 0 ? 'opacity-50' : ''}`}
              disabled={yourPage === 0}
              onPress={() => setYourPage(p => Math.max(0, p - 1))}
            >
              <Ionicons name="chevron-back" size={20} color={yourPage === 0 ? "#9ca3af" : "#4f46e5"} />
            </TouchableOpacity>
            <Text className="text-base text-gray-700 font-medium mx-2">
              Page {totalYourStories === 0 ? 1 : yourPage + 1} of {totalYourPages}
            </Text>
            <TouchableOpacity 
              className={`p-2 bg-gray-100 rounded-lg ml-6 ${yourPage >= totalYourPages - 1 ? 'opacity-50' : ''}`}
              disabled={yourPage >= totalYourPages - 1}
              onPress={() => setYourPage(p => Math.min(totalYourPages - 1, p + 1))}
            >
              <Ionicons name="chevron-forward" size={20} color={yourPage >= totalYourPages - 1 ? "#9ca3af" : "#4f46e5"} />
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
      <CustomAlert
        visible={showAlert}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
        showCancel={alertConfig.type === 'warning' && !!alertConfig.onConfirm}
        onConfirm={alertConfig.onConfirm}
        onCancel={() => setShowAlert(false)}
        onClose={() => setShowAlert(false)}
      />
      
      <PremiumUpgradeModal
        visible={premiumModalVisible}
        onClose={() => setPremiumModalVisible(false)}
        featureType="mini_stories"
      />
    </View>
  );
};

// 🎨 BEAUTIFUL SKELETON LOADING COMPONENTS
const StoriesLoadingSkeleton = () => (
  <View style={{ flex: 1, paddingHorizontal: 3, paddingTop: 2 }}>
    {Array.from({ length: 8 }).map((_, index) => (
      <View
        key={index}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderBottomWidth: 1,
          borderBottomColor: '#f3f4f6',
          minHeight: 100,
          paddingVertical: 12,
          marginHorizontal: 12,
        }}
      >
        {/* Image Skeleton */}
        <View
          style={{
            width: 90,
            height: 90,
            borderRadius: 12,
            backgroundColor: '#f3f4f6',
            marginRight: 12,
          }}
        />
        
        {/* Content Skeleton */}
        <View style={{ flex: 1, paddingRight: 8 }}>
          {/* Level badge and title */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <View
              style={{
                width: 40,
                height: 28,
                borderRadius: 4,
                backgroundColor: '#f3f4f6',
                marginRight: 8,
              }}
            />
            <View
              style={{
                width: Math.random() * 60 + 80, // Random width between 80-140
                height: 16,
                borderRadius: 4,
                backgroundColor: '#f3f4f6',
              }}
            />
          </View>
          
          {/* Description lines */}
          <View
            style={{
              width: '85%',
              height: 14,
              borderRadius: 4,
              backgroundColor: '#f3f4f6',
              marginBottom: 6,
            }}
          />
          <View
            style={{
              width: '60%',
              height: 14,
              borderRadius: 4,
              backgroundColor: '#f3f4f6',
              marginBottom: 8,
            }}
          />
          
          {/* Stats line */}
          <View
            style={{
              width: '40%',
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

export default MiniStories;