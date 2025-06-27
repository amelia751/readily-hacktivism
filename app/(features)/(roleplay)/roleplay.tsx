import Drawer from '@/components/drawer';
import SecondaryHeader from '@/components/secondaryHeader';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { LEVELS } from '@/constants/levels';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { account, APPWRITE_RESOURCE_DATABASE_ID, databases } from '@/lib/appwrite';
import { fetchCourse } from '@/lib/queries';
import { processSentence } from '@/utils/storySentence';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useEffect, useState } from 'react';
import { FlatList, Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Query } from 'react-native-appwrite';

const APPWRITE_PUBLIC_ENDPOINT = 'https://nyc.cloud.appwrite.io/v1';
const APPWRITE_SCENARIO_IMAGE_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_SCENARIO_IMAGE_BUCKET_ID;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;
const APPWRITE_SCENARIO_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_SCENARIO_COLLECTION_ID;

const Roleplay = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'explore' | 'your'>('explore');
  const [search, setSearch] = useState('');
  const [yourScenarios, setYourScenarios] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [exploreScenarios, setExploreScenarios] = useState<any[]>([]);
  const [explorePage, setExplorePage] = useState(0);
  const [exploreTotal, setExploreTotal] = useState(0);
  const [exploreLoading, setExploreLoading] = useState(false);
  const [yourPage, setYourPage] = useState(0);
  const [yourTotal, setYourTotal] = useState(0);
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
  const [translatedScenarios, setTranslatedScenarios] = useState<{[key: string]: {name?: string, description?: string}}>({});
  const [translationCache, setTranslationCache] = useState<Map<string, any>>(new Map());
  const [isTranslating, setIsTranslating] = useState(false);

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
    if (activeTab === 'explore' && APPWRITE_SCENARIO_COLLECTION_ID && !exploreLoading) {
      setExploreLoading(true);
      (async () => {
        try {
          const queries = [
            Query.orderDesc('$createdAt'),
            Query.offset(explorePage * 10),
            Query.limit(10),
          ];
          
          // Only add level filter if not "All" (selectedLevel !== -1)
          if (selectedLevel !== -1) {
            queries.push(Query.equal('level', selectedLevel));
          }
          
          const res = await databases.listDocuments(
            APPWRITE_RESOURCE_DATABASE_ID,
            APPWRITE_SCENARIO_COLLECTION_ID,
            queries
          );
          setExploreScenarios(res.documents);
          setExploreTotal(res.total);
        } catch (err) {
          setExploreScenarios([]);
          setExploreTotal(0);
        } finally {
          setExploreLoading(false);
        }
      })();
    }
  }, [activeTab, explorePage, selectedLevel]);

  // Fetch user's scenarios when tab is 'your' and userId is available
  useEffect(() => {
    if (activeTab === 'your' && userId && APPWRITE_SCENARIO_COLLECTION_ID) {
      (async () => {
        try {
          const queries = [
            Query.equal('creator', userId),
            Query.orderDesc('$createdAt'),
          ];
          
          // Only add level filter if not "All" (selectedLevel !== -1)
          if (selectedLevel !== -1) {
            queries.push(Query.equal('level', selectedLevel));
          }
          
          const res = await databases.listDocuments(
            APPWRITE_RESOURCE_DATABASE_ID,
            APPWRITE_SCENARIO_COLLECTION_ID,
            queries
          );
          setYourScenarios(res.documents);
          setYourTotal(res.total);
        } catch (err) {
          setYourScenarios([]);
          setYourTotal(0);
        }
      })();
    }
  }, [activeTab, userId, selectedLevel]);

  // Batch translation function to reduce database calls
  const batchTranslateScenarios = async (scenariosToTranslate: any[]) => {
    if (!current_instruct || isTranslating || scenariosToTranslate.length === 0) return;
    
    setIsTranslating(true);
    
    try {
      const translations: {[key: string]: {name?: string, description?: string}} = {};
      
      // Process all unique sentences at once
      const uniqueSentences = new Set<string>();
      const sentenceMap = new Map<string, { scenarioId: string, type: 'name' | 'description' }[]>();
      
      scenariosToTranslate.forEach(scenario => {
        const scenarioId = scenario.$id || scenario.id;
        
        // Skip if already translated
        if (translatedScenarios[scenarioId]) return;
        
        if (scenario.name) {
          const cacheKey = `${scenario.language}-${scenario.name}`;
          if (translationCache.has(cacheKey)) {
            // Use cached translation
            const cached = translationCache.get(cacheKey);
            if (!translations[scenarioId]) translations[scenarioId] = {};
            translations[scenarioId].name = cached.translations?.[current_instruct];
          } else {
            uniqueSentences.add(scenario.name);
            if (!sentenceMap.has(scenario.name)) {
              sentenceMap.set(scenario.name, []);
            }
            sentenceMap.get(scenario.name)!.push({ scenarioId, type: 'name' });
          }
        }
        
        if (scenario.description) {
          const cacheKey = `${scenario.language}-${scenario.description}`;
          if (translationCache.has(cacheKey)) {
            // Use cached translation
            const cached = translationCache.get(cacheKey);
            if (!translations[scenarioId]) translations[scenarioId] = {};
            translations[scenarioId].description = cached.translations?.[current_instruct];
          } else {
            uniqueSentences.add(scenario.description);
            if (!sentenceMap.has(scenario.description)) {
              sentenceMap.set(scenario.description, []);
            }
            sentenceMap.get(scenario.description)!.push({ scenarioId, type: 'description' });
          }
        }
      });
      
      // Process unique sentences
      for (const sentence of uniqueSentences) {
        try {
          const scenario = scenariosToTranslate.find(s => s.name === sentence || s.description === sentence);
          if (!scenario) continue;
          
          const processed = await processSentence({
            sentence,
            language: scenario.language,
          });
          
          // Cache the result
          const cacheKey = `${scenario.language}-${sentence}`;
          setTranslationCache(prev => new Map(prev.set(cacheKey, processed)));
          
          // Apply to all scenarios using this sentence
          const mappings = sentenceMap.get(sentence) || [];
          mappings.forEach(({ scenarioId, type }) => {
            if (!translations[scenarioId]) translations[scenarioId] = {};
            translations[scenarioId][type] = processed.translations?.[current_instruct];
          });
        } catch (error) {
          console.error('Error translating sentence:', sentence, error);
        }
      }
      
      // Update state with all translations at once
      setTranslatedScenarios(prev => ({
        ...prev,
        ...translations
      }));
    } catch (error) {
      console.error('Error in batch translation:', error);
    } finally {
      setIsTranslating(false);
    }
  };

  // Current scenarios to display
  const scenarios = activeTab === 'explore' ? exploreScenarios : yourScenarios;

  // Handle translation when language toggle changes (optimized)
  useEffect(() => {
    if (showLearn && current_instruct && scenarios.length > 0) {
      // Filter scenarios that need translation
      const scenariosToTranslate = scenarios.filter(scenario => 
        !translatedScenarios[scenario.$id || scenario.id] && 
        (scenario.name || scenario.description)
      );
      
      if (scenariosToTranslate.length > 0) {
        batchTranslateScenarios(scenariosToTranslate);
      }
    } else {
      // Clear translations when showLearn is false (showing original language)
      setTranslatedScenarios({});
    }
  }, [showLearn, current_instruct, scenarios]);

  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/roleplay.png')}
        label="Roleplay Chat"
        onBackPress={() => router.replace('/')}
        onMenuPress={() => setDrawerVisible(true)}
      />
      {/* Tabs */}
      <View className="flex-row border-b border-gray-200 mt-2">
        <TouchableOpacity
          className={`flex-1 items-center ${activeTab === 'explore' ? 'border-b-2 border-indigo-600' : ''} py-2`}
          onPress={() => setActiveTab('explore')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'explore' ? 'text-indigo-600' : 'text-gray-400'}`}>Explore Scenes</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 items-center ${activeTab === 'your' ? 'border-b-2 border-indigo-600' : ''} py-2`}
          onPress={() => setActiveTab('your')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'your' ? 'text-indigo-600' : 'text-gray-400'}`}>Your Scenes</Text>
        </TouchableOpacity>
      </View>
      {/* Language toggle, level dropdown, search */}
      <View className="flex-row items-center mt-6 mx-6">
        <Text className="text-2xl font-bold mr-3">{activeTab === 'explore' ? 'Explore Scenes' : 'Your Scenes'}</Text>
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
                  setYourPage(0);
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
                    setYourPage(0);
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
        <View className="flex-row items-center border border-gray-300 rounded-full px-4 py-3 bg-white" style={{ borderWidth: 1 }}>
          <Ionicons name="search" size={22} color="#bbb" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search"
            value={search}
            onChangeText={setSearch}
            className="flex-1 text-base"
            placeholderTextColor="#bbb"
          />
        </View>
      </View>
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
      {exploreLoading && activeTab === 'explore' ? (
        <View className="flex-1 justify-center items-center"><LottieView source={require('@/assets/lottie/shopping-fun.json')} autoPlay loop style={{ width: 120, height: 120 }} /></View>
      ) : scenarios.length > 0 ? (
        <FlatList
          data={scenarios}
          keyExtractor={item => item.$id || item.id}
          contentContainerStyle={{ paddingHorizontal: 3, paddingTop: 2, paddingBottom: 6 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => {
                // TODO: Navigate to scenario chat
                console.log('Navigate to scenario:', item.$id);
              }}
              activeOpacity={0.8}
              className="flex-row items-center border-b border-gray-100"
              style={{ minHeight: 100 }}
            >
              <Image
                source={
                  item.imageID && APPWRITE_SCENARIO_IMAGE_BUCKET_ID && APPWRITE_PROJECT_ID
                    ? { uri: `${APPWRITE_PUBLIC_ENDPOINT}/storage/buckets/${APPWRITE_SCENARIO_IMAGE_BUCKET_ID}/files/${item.imageID}/view?project=${APPWRITE_PROJECT_ID}` }
                    : require('@/assets/images/story-handler.png')
                }
                style={{ width: 90, height: 90, borderRadius: 12, margin: 12 }}
              />
              <View className="flex-1 py-3 pr-2">
                <View className="flex-row items-center mb-1">
                  <View className="bg-indigo-600 rounded px-2 py-0.5 mr-2">
                    <Text className="text-white font-bold text-base">{LEVELS[item.level]?.slice(0, 2) || 'A1'}</Text>
                  </View>
                  <Text className={`font-bold text-gray-800 ${getScenarioFontSizes(showLearn ? current_instruct : (item.language || current_learn)).nameClass}`}>
                    {removeTrailingPunctuation(showLearn && translatedScenarios[item.$id || item.id]?.name 
                      ? translatedScenarios[item.$id || item.id].name 
                      : (item.name || 'Untitled'))}
                  </Text>
                </View>
                <Text className={`text-gray-500 mb-2 ${getScenarioFontSizes(showLearn ? current_instruct : (item.language || current_learn)).descriptionClass}`}>
                  {showLearn && translatedScenarios[item.$id || item.id]?.description 
                    ? translatedScenarios[item.$id || item.id].description 
                    : item.description}
                </Text>
                <View className="flex-row items-center mt-0.5">
                  <Text className="text-gray-600 text-sm">
                    You: {item.userRole || 'A customer ordering at Starbucks'}
                  </Text>
                </View>
                <View className="flex-row items-center mt-1">
                  <Text className="text-gray-600 text-sm">
                    Bot: {item.botRole || 'A Starbucks barista'}
                  </Text>
                </View>
                <View className="flex-row items-center mt-2">
                  {item.tags && item.tags.map((tag: string, index: number) => (
                    <View key={index} className="bg-gray-100 rounded-full px-2 py-1 mr-2">
                      <Text className="text-gray-600 text-xs">{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <Ionicons name="chevron-forward" size={28} color="#bbb" style={{ marginRight: 12 }} />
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
            {activeTab === 'explore' ? "No public scenes found" : "You don't have any scenes yet"}
          </Text>
          <Text className="text-gray-600 text-base text-center max-w-xs">
            {activeTab === 'explore' ? "Try again later or create a new scene!" : "Create your first scene or explore ones crafted by others"}
          </Text>
        </View>
      )}
      {/* Pagination for Explore */}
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
      {/* Pagination for Your Scenes */}
      {activeTab === 'your' && (
        <View className="flex-row items-center justify-center mb-10 mt-1">
          <TouchableOpacity
            className="flex-row items-center border border-gray-200 rounded-xl px-4 py-1.5 mr-6"
            disabled={yourPage === 0}
            onPress={() => setYourPage(p => Math.max(0, p - 1))}
          >
            <Ionicons name="chevron-back" size={20} color={yourPage === 0 ? '#eee' : '#bbb'} style={{ marginRight: 4 }} />
            <Text className={`text-base font-semibold ${yourPage === 0 ? 'text-gray-300' : 'text-gray-400'}`}>Previous</Text>
          </TouchableOpacity>
          <Text className="text-base text-gray-700 font-medium mx-2">
            Page {yourTotal === 0 ? 1 : yourPage + 1} of {Math.max(1, Math.ceil(yourTotal / 10))}
          </Text>
          <TouchableOpacity
            className="flex-row items-center border border-gray-200 rounded-xl px-4 py-1.5 ml-6"
            disabled={(yourPage + 1) * 10 >= yourTotal}
            onPress={() => setYourPage(p => p + 1)}
          >
            <Text className={`text-base font-semibold ${(yourPage + 1) * 10 >= yourTotal ? 'text-gray-300' : 'text-indigo-600'} mr-1`}>Next</Text>
            <Ionicons name="chevron-forward" size={20} color={(yourPage + 1) * 10 >= yourTotal ? '#eee' : '#6366f1'} />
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

export default Roleplay;