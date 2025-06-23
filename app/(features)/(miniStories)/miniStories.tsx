import Drawer from '@/components/drawer';
import SecondaryHeader from '@/components/secondaryHeader';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { LEVELS } from '@/constants/levels';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { account, APPWRITE_RESOURCE_DATABASE_ID, databases } from '@/lib/appwrite';
import { fetchCourse } from '@/lib/queries';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useEffect, useState } from 'react';
import { FlatList, Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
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
const APPWRITE_STORY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_C0LLECTION_ID;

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
  const [showLearn, setShowLearn] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState(course.current_level ?? 2);
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);

  // Fetch current user ID on mount
  useEffect(() => {
    (async () => {
      try {
        const user = await account.get();
        setUserId(user?.$id || '');
      } catch {}
    })();
  }, []);

  // Fetch user's stories when tab is 'your' and userId is available
  useEffect(() => {
    if (activeTab === 'your' && userId && APPWRITE_STORY_COLLECTION_ID) {
      (async () => {
        try {
          const res = await databases.listDocuments(
            APPWRITE_RESOURCE_DATABASE_ID,
            APPWRITE_STORY_COLLECTION_ID,
            [
              Query.equal('creator', userId),
              Query.orderDesc('$createdAt'),
            ]
          );
          setYourStories(res.documents || []);
        } catch (err) {
          setYourStories([]);
        }
      })();
    }
  }, [activeTab, userId]);

  // Fetch public stories for explore tab with pagination and level filter
  useEffect(() => {
    if (activeTab === 'explore' && APPWRITE_STORY_COLLECTION_ID) {
      (async () => {
        try {
          const res = await databases.listDocuments(
            APPWRITE_RESOURCE_DATABASE_ID,
            APPWRITE_STORY_COLLECTION_ID,
            [
              Query.equal('private', false),
              Query.equal('level', selectedLevel),
              Query.orderDesc('$createdAt'),
              Query.limit(10),
              Query.offset(explorePage * 10),
            ]
          );
          setExploreStories(res.documents || []);
          setExploreTotal(res.total || 0);
        } catch (err) {
          setExploreStories([]);
          setExploreTotal(0);
        }
      })();
    }
  }, [activeTab, explorePage, selectedLevel]);

  // For demo: only show stories in 'explore', real stories in 'your'
  const stories = activeTab === 'explore' ? exploreStories : yourStories;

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
              {showLearn && learnLang && (
                <Image source={{ uri: learnLang.flag }} style={{ width: 20, height: 20, borderRadius: 10 }} />
              )}
              {!showLearn && instructLang && (
                <Image source={{ uri: instructLang.flag }} style={{ width: 20, height: 20, borderRadius: 10 }} />
              )}
            </View>
        </View>
        </TouchableOpacity>
        <View className="ml-auto relative">
          <TouchableOpacity className="border border-gray-300 rounded px-3 py-1 flex-row items-center" onPress={() => setShowLevelDropdown(v => !v)}>
            <Text className="font-semibold text-base">{LEVELS[selectedLevel].slice(0, 2)}</Text>
            <Ionicons name={showLevelDropdown ? 'chevron-up' : 'chevron-down'} size={18} color="#888" style={{ marginLeft: 4 }} />
          </TouchableOpacity>
          {showLevelDropdown && (
            <View className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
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
        <View className="flex-row items-center border border-gray-300 rounded-full px-4 bg-white">
          <Ionicons name="search" size={22} color="#bbb" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search"
            value={search}
            onChangeText={setSearch}
            className="flex-1 py-2 text-base"
            placeholderTextColor="#bbb"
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
        <View className="flex-1 justify-center items-center"><LottieView source={require('@/assets/lottie/loading.json')} autoPlay loop style={{ width: 120, height: 120 }} /></View>
      ) : stories.length > 0 ? (
        <FlatList
          data={stories}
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
                source={
                  item.imageID && APPWRITE_STORY_IMAGE_BUCKET_ID && APPWRITE_PROJECT_ID
                    ? { uri: `${APPWRITE_PUBLIC_ENDPOINT}/storage/buckets/${APPWRITE_STORY_IMAGE_BUCKET_ID}/files/${item.imageID}/view?project=${APPWRITE_PROJECT_ID}` }
                    : require('@/assets/images/story-handler.png')
                }
                style={{ width: 90, height: 90, borderRadius: 12, margin: 12 }}
              />
              <View className="flex-1 py-3 pr-2">
                <View className="flex-row items-center mb-1">
                  <View className="bg-indigo-600 rounded px-2 py-0.5 mr-2">
                    <Text className="text-white font-bold text-base">{LEVELS[item.level]?.slice(0, 2) || 'A1'}</Text>
                  </View>
                  <Text className="font-bold text-lg text-gray-800">{item.name || 'Untitled'}</Text>
                </View>
                <Text className="text-gray-500 text-sm mb-2">{item.description}</Text>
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