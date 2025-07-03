import Drawer from '@/components/drawer';
import SecondaryHeader from '@/components/secondaryHeader';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { LEVELS } from '@/constants/levels';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { account, APPWRITE_RESOURCE_DATABASE_ID, databases, storage } from '@/lib/appwrite';
import { fetchCourse } from '@/lib/queries';
import { storyCache } from '@/lib/redis';
import { processSentence } from '@/utils/storySentence';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useEffect, useState } from 'react';
import { FlatList, Image, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Query } from 'react-native-appwrite';

const mockStories = [
  {
    id: '1',
    title: 'The Aspiring Analyst',
    description:
      "Chen Hao prepares for a high-stakes job interview at a prestigious finance firm, hoping to land an entry-level analyst position. He's determined to showcase his skills and passion for the industry.",
    level: 'B1',
    image: require('@/assets/images/story-handler.png'),
    stats: { blue: 18, yellow: 7, green: '88%' },
    duration: '1:16',
  },
  {
    id: '2',
    title: 'The Aspiring Analyst',
    description:
      "Chen Hao prepares for a high-stakes job interview at a prestigious finance firm, hoping to land an entry-level analyst position. He's determined to showcase his skills and passion for the industry.",
    level: 'B1',
    image: require('@/assets/images/story-handler.png'),
    stats: { blue: 18, yellow: 7, green: '88%' },
    duration: '1:16',
  },
  {
    id: '3',
    title: 'The Aspiring Analyst',
    description:
      "Chen Hao prepares for a high-stakes job interview at a prestigious finance firm, hoping to land an entry-level analyst position. He's determined to showcase his skills and passion for the industry.",
    level: 'B1',
    image: require('@/assets/images/story-handler.png'),
    stats: { blue: 18, yellow: 7, green: '88%' },
    duration: '1:16',
  },
];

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
  const router = useRouter();

  // Language toggle state
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course = courseRaw || {};
  const current_instruct = course.current_instruct || '';
  const current_learn = course.current_learn || '';
  const instructLang = NATIVE_LANGUAGES.find(l => l.code === current_instruct);
  const learnLang = LEARN_LANGUAGES.find(l => l.code === current_learn);
  const [showLearn, setShowLearn] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState(-1); // -1 means "All"
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);
  
  // Translation states
  const [translatedStories, setTranslatedStories] = useState<{[key: string]: {name?: string, description?: string}}>({});
  const [translationCache, setTranslationCache] = useState<Map<string, any>>(new Map());
  const [isTranslating, setIsTranslating] = useState(false);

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

  // Fetch current user ID on mount
  useEffect(() => {
    (async () => {
      try {
        const user = await account.get();
        setUserId(user?.$id || '');
      } catch {}
    })();
  }, []);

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
          
          if (cachedStoriesByLanguage) {
            // Filter cached stories for current user and level
            const filteredUserStories = cachedStoriesByLanguage.filter((story: any) => {
              const isUserStory = story.creator === userId;
              const isLevelMatch = selectedLevel === -1 || story.level === selectedLevel;
              return isUserStory && isLevelMatch;
            });
            
            if (filteredUserStories.length > 0 || cachedStoriesByLanguage.length === 0) {
              console.log('🚀 [REDIS] User stories loaded from language cache:', filteredUserStories.length);
              setYourStories(filteredUserStories);
              setYourLoading(false);
              return;
            }
          }

          // Cache miss - fetch from database
          console.log('💾 [DB] Loading user stories from database');
          const queries = [
            Query.equal('creator', userId),
            Query.equal('language', current_learn),
            Query.orderDesc('$createdAt'),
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
          setYourStories(stories);
          
          // Cache stories by language in background
          // This will help with both explore and user stories caching
          storyCache.setStoriesByLanguage(current_learn, stories).catch((error: any) => {
            console.error('Failed to cache stories by language:', error);
          });
          
          console.log('✅ [DB] User stories loaded and cached:', stories.length);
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

  // Use the filtered stories for display
  const displayStories = filteredStories;

  // Handle translation when language toggle changes (optimized)
  useEffect(() => {
    if (showLearn && current_instruct && stories.length > 0) {
      // Filter stories that need translation
      const storiesToTranslate = stories.filter(story => 
        !translatedStories[story.$id || story.id] && 
        (story.name || story.description)
      );
      
      if (storiesToTranslate.length > 0) {
        batchTranslateStories(storiesToTranslate);
      }
    } else {
      // Clear translations when showLearn is false (showing original language)
      setTranslatedStories({});
    }
  }, [showLearn, current_instruct, stories]);

  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/mini-stories.png')}
        label="Mini Stories"
        onBackPress={() => router.replace('/')}
        onMenuPress={() => setDrawerVisible(true)}
      />
      {/* Tabs */}
      <View className="flex-row border-b border-gray-200 mt-2">
        <TouchableOpacity
          className={`flex-1 items-center ${activeTab === 'explore' ? 'border-b-2 border-indigo-600' : ''} py-2`}
          onPress={() => setActiveTab('explore')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'explore' ? 'text-indigo-600' : 'text-gray-400'}`}>Explore Stories</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 items-center ${activeTab === 'your' ? 'border-b-2 border-indigo-600' : ''} py-2`}
          onPress={() => setActiveTab('your')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'your' ? 'text-indigo-600' : 'text-gray-400'}`}>Your Stories</Text>
        </TouchableOpacity>
      </View>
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
            <Text className="font-semibold text-base">{selectedLevel === -1 ? '' : LEVELS[selectedLevel].slice(0, 2)}</Text>
            <Ionicons name={showLevelDropdown ? 'chevron-up' : 'chevron-down'} size={18} color="#888" style={{ marginLeft: 4 }} />
          </TouchableOpacity>
          {showLevelDropdown && (
            <View className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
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
        <View className={`flex-row items-center border border-gray-300 rounded-full px-4 bg-white`} 
              style={{ borderWidth: 1, paddingVertical: Platform.OS === 'android' ? 8 : 12 }}>
          <Ionicons name="search" size={22} color="#bbb" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search"
            value={search}
            onChangeText={setSearch}
            className="flex-1 text-base"
            placeholderTextColor="#bbb"
            style={Platform.OS === 'android' ? {
              height: 30,
              paddingVertical: 0,
              textAlignVertical: 'center',
              includeFontPadding: false
            } : {}}
          />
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
      {exploreLoading && activeTab === 'explore' ? (
        <View className="flex-1 justify-center items-center"><LottieView source={require('@/assets/lottie/shopping-fun.json')} autoPlay loop style={{ width: 120, height: 120 }} /></View>
      ) : displayStories.length > 0 ? (
        <FlatList
          data={displayStories}
          keyExtractor={item => item.$id || item.id}
          contentContainerStyle={{ paddingHorizontal: 3, paddingTop: 2, paddingBottom: 6 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => router.push(`../(miniStories)/${item.$id}`)}
              activeOpacity={0.8}
              className="flex-row items-center border-b border-gray-100"
              style={{ minHeight: 100 }}
            >
              <Image
                source={(() => {
                  if (item.imageID && APPWRITE_STORY_IMAGE_BUCKET_ID && APPWRITE_PROJECT_ID) {
                    const authenticatedUrl = getAuthenticatedImageUrl(item.imageID);
                    if (authenticatedUrl) {
                      return { 
                        uri: authenticatedUrl,
                        cache: Platform.OS === 'android' ? 'force-cache' : 'default'
                      };
                    }
                  }
                  return require('@/assets/images/creative-writing.png');
                })()}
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
                  <Text className={`font-bold text-gray-800 ${getStoryFontSizes(showLearn ? current_instruct : (item.language || current_learn)).nameClass}`}>
                    {removeTrailingPunctuation(showLearn && translatedStories[item.$id || item.id]?.name 
                      ? translatedStories[item.$id || item.id].name 
                      : (item.name || 'Untitled'))}
                  </Text>
                </View>
                <Text className={`text-gray-500 mb-2 ${getStoryFontSizes(showLearn ? current_instruct : (item.language || current_learn)).descriptionClass}`}>
                  {showLearn && translatedStories[item.$id || item.id]?.description 
                    ? translatedStories[item.$id || item.id].description 
                    : item.description}
                </Text>
                <View className="flex-row items-center mt-0.5">
                  <View className="flex-row items-center mr-4">
                    <View className="w-4 h-2 bg-sky-400 rounded mr-1" />
                    <Text className="text-sky-400 font-semibold text-sm">18</Text>
                  </View>
                  <View className="flex-row items-center mr-4">
                    <View className="w-4 h-2 bg-yellow-400 rounded mr-1" />
                    <Text className="text-yellow-400 font-semibold text-sm">7</Text>
                  </View>
                  <View className="flex-row items-center mr-4">
                    <Ionicons name="school" size={16} color="#1DBF73" style={{ marginRight: 2 }} />
                    <Text className="text-green-500 font-semibold text-sm">88%</Text>
                  </View>
                  <View className="flex-row items-center ml-auto">
                    <Ionicons name="time-outline" size={16} color="#888" style={{ marginRight: 2 }} />
                    <Text className="text-gray-400 text-xs">1:16</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      ) : (
        <View className="flex-1 justify-center items-center mb-20">
          <LottieView
            source={require('@/assets/lottie/empty-box.json')}
            autoPlay
            loop
            style={{ width: 220, height: 220, marginBottom: 24 }}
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
            className="flex-row items-center border border-gray-200 rounded-xl px-4 py-1.5 mr-6"
            disabled={explorePage === 0 || exploreLoading}
            onPress={() => setExplorePage(p => Math.max(0, p - 1))}
          >
            <Ionicons name="chevron-back" size={20} color={explorePage === 0 ? '#eee' : '#bbb'} style={{ marginRight: 4 }} />
            <Text className={`text-base font-semibold ${explorePage === 0 ? 'text-gray-300' : 'text-gray-400'}`}>Previous</Text>
          </TouchableOpacity>
          <Text className="text-base text-gray-700 font-medium mx-2">
            Page {exploreTotal === 0 ? 1 : explorePage + 1} of {Math.max(1, Math.ceil(exploreTotal / 10))}
          </Text>
          <TouchableOpacity
            className="flex-row items-center border border-gray-200 rounded-xl px-4 py-1.5 ml-6"
            disabled={exploreLoading || (explorePage + 1) * 10 >= exploreTotal}
            onPress={() => setExplorePage(p => p + 1)}
          >
            <Text className={`text-base font-semibold ${(explorePage + 1) * 10 >= exploreTotal ? 'text-gray-300' : 'text-indigo-600'} mr-1`}>Next</Text>
            <Ionicons name="chevron-forward" size={20} color={(explorePage + 1) * 10 >= exploreTotal ? '#eee' : '#6366f1'} />
          </TouchableOpacity>
        </View>
      )}
      {/* Pagination for 'your' tab remains unchanged */}
      {activeTab === 'your' && (
        <View className="flex-row items-center justify-center mb-10 mt-1">
        <TouchableOpacity className="flex-row items-center border border-gray-200 rounded-xl px-4 py-1.5 mr-6">
          <Ionicons name="chevron-back" size={20} color="#bbb" style={{ marginRight: 4 }} />
          <Text className="text-gray-400 font-semibold text-base">Previous</Text>
        </TouchableOpacity>
        <Text className="text-base text-gray-700 font-medium mx-2">Page 1 of 2</Text>
        <TouchableOpacity className="flex-row items-center border border-gray-200 rounded-xl px-4 py-1.5 ml-6">
          <Text className="text-indigo-600 font-semibold text-base mr-1">Next</Text>
          <Ionicons name="chevron-forward" size={20} color="#6366f1" />
        </TouchableOpacity>
      </View>
      )}
      <Drawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        onNavigate={() => setDrawerVisible(false)}
        username="@impossibleSunrise"
      />
    </View>
  );
};

export default MiniStories;