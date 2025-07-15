import { CourseToggle } from '@/components/courseToggle';
import { databases } from '@/lib/appwrite';
import { Course, fetchCourse } from '@/lib/queries';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { BookOpen, ChevronRight, Heart, MessageCircle, Search } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, LayoutChangeEvent, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Query } from 'react-native-appwrite';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface GrammarTopic {
  id: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  language: string;
  flag: string;
  examples: string[];
  explanation: string;
  totalExercises: number;
}

// Mock data for grammar topics
const mockGrammarTopics: GrammarTopic[] = [
  {
    id: '1',
    title: 'Present Tense Verbs',
    description: 'Learn how to conjugate and use present tense verbs in Spanish',
    level: 'beginner',
    language: 'Spanish',
    flag: '🇪🇸',
    examples: [
      'Yo hablo español. (I speak Spanish.)',
      'Tú comes una manzana. (You eat an apple.)',
      'Ella vive en Madrid. (She lives in Madrid.)'
    ],
    explanation: 'In Spanish, present tense verbs change their endings based on the subject.',
    totalExercises: 8
  },
  {
    id: '2',
    title: 'Past Tense (Preterite)',
    description: 'Master the preterite tense for talking about completed actions',
    level: 'intermediate',
    language: 'Spanish',
    flag: '🇪🇸',
    examples: [
      'Yo hablé con mi amigo ayer. (I spoke with my friend yesterday.)',
      'Ella comió pasta. (She ate pasta.)',
      'Nosotros fuimos al cine. (We went to the movies.)'
    ],
    explanation: 'The preterite tense in Spanish is used to talk about completed actions in the past.',
    totalExercises: 12
  },
  {
    id: '3',
    title: 'Particles: は vs が',
    description: 'Understand the difference between these essential Japanese particles',
    level: 'beginner',
    language: 'Japanese',
    flag: '🇯🇵',
    examples: [
      '私は学生です。(Watashi wa gakusei desu.) - I am a student.',
      '誰が来ましたか？(Dare ga kimashita ka?) - Who came?',
      'これは本です。(Kore wa hon desu.) - This is a book.'
    ],
    explanation: 'The particles は (wa) and が (ga) are both used to mark the subject.',
    totalExercises: 10
  },
  {
    id: '4',
    title: 'Verb Tenses in French',
    description: 'Master the present, past, and future tenses in French',
    level: 'intermediate',
    language: 'French',
    flag: '🇫🇷',
    examples: [
      'Je parle français. (I speak French.)',
      'J\'ai parlé avec mon ami. (I spoke with my friend.)',
      'Je parlerai demain. (I will speak tomorrow.)'
    ],
    explanation: 'French has several tenses to express actions in different time frames.',
    totalExercises: 15
  },
  {
    id: '5',
    title: 'Chinese Measure Words',
    description: 'Learn how to use measure words (classifiers) in Mandarin Chinese',
    level: 'beginner',
    language: 'Chinese',
    flag: '🇨🇳',
    examples: [
      '一本书 (yī běn shū) - one book',
      '三杯茶 (sān bēi chá) - three cups of tea',
      '两张纸 (liǎng zhāng zhǐ) - two sheets of paper'
    ],
    explanation: 'In Chinese, when counting objects, you need to use measure words.',
    totalExercises: 18
  }
];

export default function GrammarScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'learn' | 'support'>('learn');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Animation refs for tab transitions (like read.tsx)
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;

  // Tab layout tracking (like read.tsx)
  const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
  const [tabPositions, setTabPositions] = useState<{ [key: string]: number }>({});

  // Get course data for current learning language
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course: Course = courseRaw || {};
  const current_learn = course.current_learn || 'en';

  // Initialize tab indicator to learn position
  useEffect(() => {
    if (tabPositions['learn'] !== undefined) {
      tabIndicatorAnim.setValue(tabPositions['learn']);
    }
  }, [tabPositions]);

  const handleTopicPress = (topic: GrammarTopic) => {
    // For now, hardcode to id "1" to test navigation
    router.push(`/(grammar)/1`);
  };

  const onTabLayout = (event: LayoutChangeEvent, tab: 'learn' | 'support') => {
    const { width, x } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [tab]: width }));
    setTabPositions(prev => ({ ...prev, [tab]: x }));
  };

  // Handle tab change with animation (like read.tsx)
  const handleTabChange = (newTab: 'learn' | 'support') => {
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
        toValue: newTab === 'learn' ? -20 : 20,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start(() => {
      setActiveTab(newTab);
      // Reset slide position for entrance animation
      slideAnim.setValue(newTab === 'learn' ? 20 : -20);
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

  const getLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner': return '#10b981';
      case 'intermediate': return '#f59e0b';
      case 'advanced': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const filteredTopics = mockGrammarTopics.filter(topic =>
    topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    topic.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    topic.language.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderTopicCard = (topic: GrammarTopic) => (
    <TouchableOpacity
      key={topic.id}
      className="bg-white rounded-xl p-4 mb-4 shadow-sm border border-gray-100"
      onPress={() => handleTopicPress(topic)}
    >
      {/* Topic Header */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-2">
          <Text className="text-lg">{topic.flag}</Text>
          <Text className="text-sm font-medium text-gray-600">{topic.language}</Text>
        </View>
        <View 
          className="px-2 py-1 rounded-lg"
          style={{ backgroundColor: getLevelColor(topic.level) }}
        >
          <Text className="text-xs font-semibold text-white capitalize">{topic.level}</Text>
        </View>
      </View>
      
      {/* Topic Content */}
      <Text className="text-lg font-bold text-gray-900 mb-2">{topic.title}</Text>
      <Text className="text-sm text-gray-600 mb-4 leading-5">{topic.description}</Text>
      
      {/* Topic Footer */}
      <View className="flex-row items-center justify-between">
        <Text className="text-sm text-gray-500">{topic.totalExercises} exercises</Text>
        <View className="bg-gray-100 p-2 rounded-full">
          <ChevronRight size={16} color="#4f46e5" strokeWidth={2} />
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderLearnTab = () => (
    <View className="flex-1 px-5">
      {/* Search Bar */}
      <View className={`mx-0 my-6 flex-row items-center rounded-xl px-3 bg-white border border-gray-400`} 
            style={{ paddingVertical: Platform.OS === 'android' ? 6 : 14 }}>
        <Search size={18} color="#6b7280" strokeWidth={2} />
        <TextInput
          placeholder="Search grammar topics..."
          placeholderTextColor="#9ca3af"
          className="flex-1 ml-3 text-gray-900"
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={Platform.OS === 'android' ? {
            height: 30,
            paddingVertical: 0,
            textAlignVertical: 'center',
            includeFontPadding: false
          } : {}}
        />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {filteredTopics.length > 0 ? (
          <>
            <Text className="text-xl font-bold text-gray-900 mb-4">Grammar Topics</Text>
            <View className="mb-6">
              {filteredTopics.map(renderTopicCard)}
            </View>
          </>
        ) : (
          <View className="flex-1 justify-center items-center py-20">
            <LottieView
              source={require('@/assets/lottie/empty-box.json')}
              autoPlay
              loop
              style={{ width: 200, height: 200 }}
            />
            <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
              No topics found
            </Text>
            <Text className="text-gray-600 text-base text-center max-w-xs">
              Try adjusting your search terms or check back later for new content
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );

  const renderSupportTab = () => (
    <View className="flex-1 px-5">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center justify-between mb-4 mt-4">
          <Text className="text-2xl mt-2 font-bold text-gray-900">Community Support</Text>
        </View>

        {/* Empty state for now */}
        <View className="flex-1 justify-center items-center py-20">
          <LottieView
            source={require('@/assets/lottie/empty-box.json')}
            autoPlay
            loop
            style={{ width: 200, height: 200 }}
          />
          <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
            Coming Soon
          </Text>
          <Text className="text-gray-600 text-base text-center max-w-xs">
            Community support and discussions will be available here soon
          </Text>
        </View>
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header - matching read.tsx style */}
      <View className="pt-4 pb-3 bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between px-4 mb-2">
          <View className="flex-1">
            <Text className="text-[18px] font-semibold text-[#393B3C]">Grammar</Text>
            <Text className="text-sm text-gray-500 mt-1">Master language grammar rules</Text>
          </View>
          <View className={Platform.OS === 'android' ? "mr-3" : "mr-1"}>
            <CourseToggle />
          </View>
        </View>
      </View>

      {/* Tab Navigation with read.tsx pattern */}
      <View className="flex-row border-b border-gray-200 relative">
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('learn')}
          onLayout={(e) => onTabLayout(e, 'learn')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'learn' ? 'text-indigo-600' : 'text-gray-400'}`}>
            Learn
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('support')}
          onLayout={(e) => onTabLayout(e, 'support')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'support' ? 'text-indigo-600' : 'text-gray-400'}`}>
            Support
          </Text>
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
        {activeTab === 'learn' ? renderLearnTab() : renderSupportTab()}
      </Animated.View>
    </SafeAreaView>
  );
}