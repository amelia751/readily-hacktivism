import SecondaryHeader from '@/components/secondaryHeader';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { fetchCourse, useUser } from '@/lib/queries';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { BookOpen, Calendar, ChevronRight, Clock, Play, Star, Target } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { Animated, Dimensions, FlatList, LayoutChangeEvent, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

interface PastLesson {
  id: string;
  title: string;
  completedAt: string;
  duration: string;
  keyPoints: string[];
  xpEarned: number;
  accuracy: number;
  type: 'lesson' | 'practice' | 'story' | 'conversation' | 'pronunciation';
}

// Mock data for past lessons - in real app this would come from database
const mockPastLessons: PastLesson[] = [
  {
    id: 'lesson-003',
    title: 'Basic Greetings and Introductions',
    completedAt: '2024-01-15T14:30:00Z',
    duration: '12 min',
    keyPoints: [
      'How to greet people formally and informally',
      'Introducing yourself and others',
      'Common courtesy phrases',
      'Cultural context for greetings'
    ],
    xpEarned: 25,
    accuracy: 94,
    type: 'lesson'
  },
  {
    id: 'lesson-002',
    title: 'Numbers and Counting (1-20)',
    completedAt: '2024-01-14T16:45:00Z',
    duration: '8 min',
    keyPoints: [
      'Numbers 1-10 pronunciation and writing',
      'Numbers 11-20 patterns',
      'Using numbers in daily contexts',
      'Practice with phone numbers and addresses'
    ],
    xpEarned: 20,
    accuracy: 88,
    type: 'practice'
  },
  {
    id: 'lesson-001',
    title: 'The Alphabet and Pronunciation',
    completedAt: '2024-01-13T10:15:00Z',
    duration: '15 min',
    keyPoints: [
      'All 26 letters and their sounds',
      'Vowel combinations and diphthongs',
      'Common pronunciation mistakes to avoid',
      'Letter recognition and writing practice'
    ],
    xpEarned: 30,
    accuracy: 96,
    type: 'pronunciation'
  }
];

export default function LearnScreen() {
  const [activeTab, setActiveTab] = useState<'start' | 'past'>('start');
  const [tabWidths, setTabWidths] = useState<{ start: number; past: number }>({ start: 0, past: 0 });
  
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const { data: user } = useUser();
  
  const course = courseRaw || {};
  const current_learn = course.current_learn || '';
  const currentLang = LEARN_LANGUAGES.find(l => l.code === current_learn);
  
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;

  const onTabLayout = (event: LayoutChangeEvent, tab: 'start' | 'past') => {
    const { width } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [tab]: width }));
  };

  const handleTabChange = (newTab: 'start' | 'past') => {
    setActiveTab(newTab);
    
    const totalWidth = tabWidths.start + tabWidths.past;
    const targetPosition = newTab === 'start' ? 0 : totalWidth / 2;
    
    Animated.spring(tabIndicatorAnim, {
      toValue: targetPosition,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const handleStartLesson = () => {
    // Navigate to AI Tutor lesson with a unique lesson ID
    const lessonId = `lesson-${Date.now()}`;
    router.push(`/(features)/(aiTutor)/${lessonId}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'lesson':
        return <BookOpen size={16} color="#4f46e5" strokeWidth={2} />;
      case 'practice':
        return <Target size={16} color="#059669" strokeWidth={2} />;
      case 'story':
        return <BookOpen size={16} color="#7c2d12" strokeWidth={2} />;
      case 'conversation':
        return <Play size={16} color="#be185d" strokeWidth={2} />;
      case 'pronunciation':
        return <Play size={16} color="#c2410c" strokeWidth={2} />;
      default:
        return <BookOpen size={16} color="#4f46e5" strokeWidth={2} />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'lesson':
        return '#4f46e5';
      case 'practice':
        return '#059669';
      case 'story':
        return '#7c2d12';
      case 'conversation':
        return '#be185d';
      case 'pronunciation':
        return '#c2410c';
      default:
        return '#4f46e5';
    }
  };

  const renderStartLessonTab = () => (
    <View className="flex-1 p-5">
      {/* Welcome Section */}
      <View className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 mb-6 border border-indigo-100">
        <View className="flex-row items-center mb-4">
          <View className="w-12 h-12 bg-indigo-100 rounded-xl items-center justify-center mr-4">
            <BookOpen size={24} color="#4f46e5" strokeWidth={2} />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-bold text-gray-900 mb-1" style={{ fontFamily: 'Inter-Bold' }}>
              Ready to Learn?
            </Text>
            <Text className="text-sm text-indigo-600 font-semibold" style={{ fontFamily: 'Inter-SemiBold' }}>
              {currentLang?.label || 'Language Learning'}
            </Text>
          </View>
        </View>
        
        <Text className="text-gray-700 text-base leading-6 mb-6" style={{ fontFamily: 'Inter-Regular' }}>
          Welcome to your personal language learning journey! Each lesson is designed to build your skills progressively with interactive exercises, real-world conversations, and cultural insights.
        </Text>

        <View className="flex-row items-center justify-between bg-white rounded-xl p-4 border border-indigo-200 mb-4">
          <View className="flex-row items-center">
            <Star size={20} color="#f59e0b" strokeWidth={2} />
            <Text className="text-gray-700 font-semibold ml-2" style={{ fontFamily: 'Inter-SemiBold' }}>
              Next Lesson
            </Text>
          </View>
          <Text className="text-indigo-600 font-bold" style={{ fontFamily: 'Inter-Bold' }}>
            +25 XP
          </Text>
        </View>

        <TouchableOpacity
          className="bg-indigo-600 rounded-xl py-4 px-6 shadow-sm"
          onPress={handleStartLesson}
          style={{
            shadowColor: '#4f46e5',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <View className="flex-row items-center justify-center">
            <Play size={20} color="white" strokeWidth={2} />
            <Text className="text-white text-lg font-bold ml-2" style={{ fontFamily: 'Inter-Bold' }}>
              Start Learning
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Quick Stats */}
      <View className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <View className="p-5 border-b border-gray-100">
          <Text className="text-lg font-bold text-gray-900 mb-1" style={{ fontFamily: 'Inter-Bold' }}>
            Your Progress
          </Text>
          <Text className="text-sm text-gray-500" style={{ fontFamily: 'Inter-Regular' }}>
            Keep up the great work!
          </Text>
        </View>
        
        <View className="flex-row">
          <View className="flex-1 p-4 items-center border-r border-gray-100">
            <Text className="text-2xl font-bold text-indigo-600 mb-1" style={{ fontFamily: 'Inter-Bold' }}>
              {mockPastLessons.length}
            </Text>
            <Text className="text-xs text-gray-500 text-center" style={{ fontFamily: 'Inter-Medium' }}>
              Lessons Completed
            </Text>
          </View>
          
          <View className="flex-1 p-4 items-center border-r border-gray-100">
            <Text className="text-2xl font-bold text-green-600 mb-1" style={{ fontFamily: 'Inter-Bold' }}>
              {mockPastLessons.reduce((sum, lesson) => sum + lesson.xpEarned, 0)}
            </Text>
            <Text className="text-xs text-gray-500 text-center" style={{ fontFamily: 'Inter-Medium' }}>
              Total XP
            </Text>
          </View>
          
          <View className="flex-1 p-4 items-center">
            <Text className="text-2xl font-bold text-amber-600 mb-1" style={{ fontFamily: 'Inter-Bold' }}>
              {Math.round(mockPastLessons.reduce((sum, lesson) => sum + lesson.accuracy, 0) / mockPastLessons.length)}%
            </Text>
            <Text className="text-xs text-gray-500 text-center" style={{ fontFamily: 'Inter-Medium' }}>
              Avg Accuracy
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderPastLessonItem = ({ item }: { item: PastLesson }) => (
    <TouchableOpacity 
      className="bg-white rounded-2xl border border-gray-200 mb-4 overflow-hidden shadow-sm"
      activeOpacity={0.8}
    >
      {/* Header */}
      <View className="flex-row items-start p-5 gap-4">
        <View className="w-12 h-12 bg-gray-50 rounded-xl items-center justify-center border border-gray-200">
          {getTypeIcon(item.type)}
        </View>
        
        <View className="flex-1">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-lg font-bold text-gray-900 flex-1 mr-2" style={{ fontFamily: 'Inter-Bold' }}>
              {item.title}
            </Text>
            <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
          </View>
          
          <View className="flex-row items-center mb-3">
            <View className="flex-row items-center mr-4">
              <Calendar size={12} color="#6b7280" strokeWidth={2} />
              <Text className="text-xs text-gray-500 font-medium ml-1" style={{ fontFamily: 'Inter-Medium' }}>
                {formatDate(item.completedAt)}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Clock size={12} color="#6b7280" strokeWidth={2} />
              <Text className="text-xs text-gray-500 font-medium ml-1" style={{ fontFamily: 'Inter-Medium' }}>
                {item.duration}
              </Text>
            </View>
          </View>
          
          <View className="flex-row items-center justify-between">
            <View 
              className="rounded-lg px-3 py-1.5 border"
              style={{ 
                backgroundColor: `${getTypeColor(item.type)}15`, 
                borderColor: `${getTypeColor(item.type)}30` 
              }}
            >
              <Text 
                className="text-xs font-semibold capitalize" 
                style={{ 
                  fontFamily: 'Inter-SemiBold',
                  color: getTypeColor(item.type)
                }}
              >
                {item.type}
              </Text>
            </View>
            
            <View className="flex-row items-center">
              <Star size={14} color="#f59e0b" strokeWidth={2} />
              <Text className="text-xs font-bold text-amber-600 ml-1" style={{ fontFamily: 'Inter-Bold' }}>
                +{item.xpEarned} XP
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Key Points */}
      <View className="px-5 pb-5 pt-2 border-t border-gray-100">
        <Text className="text-sm font-semibold text-gray-700 mb-3" style={{ fontFamily: 'Inter-SemiBold' }}>
          Key Points Covered:
        </Text>
        
        {item.keyPoints.slice(0, 3).map((point, index) => (
          <View key={index} className="flex-row items-start mb-2">
            <View className="w-1.5 h-1.5 bg-indigo-600 rounded-full mt-2 mr-2" />
            <Text className="text-sm text-gray-600 flex-1 leading-5" style={{ fontFamily: 'Inter-Regular' }}>
              {point}
            </Text>
          </View>
        ))}
        
        {item.keyPoints.length > 3 && (
          <Text className="text-xs text-indigo-600 font-medium mt-1" style={{ fontFamily: 'Inter-Medium' }}>
            +{item.keyPoints.length - 3} more points
          </Text>
        )}
        
        <View className="flex-row items-center justify-between mt-4 pt-3 border-t border-gray-50">
          <Text className="text-xs text-gray-500" style={{ fontFamily: 'Inter-Regular' }}>
            Accuracy: {item.accuracy}%
          </Text>
          <Text className="text-xs text-indigo-600 font-medium" style={{ fontFamily: 'Inter-Medium' }}>
            Tap to review transcript
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderPastLessonsTab = () => (
    <View className="flex-1">
      <FlatList
        data={mockPastLessons}
        renderItem={renderPastLessonItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
              <BookOpen size={32} color="#9ca3af" strokeWidth={1.5} />
            </View>
            <Text className="text-lg font-semibold text-gray-600 mb-2" style={{ fontFamily: 'Inter-SemiBold' }}>
              No lessons completed yet
            </Text>
            <Text className="text-sm text-gray-500 text-center" style={{ fontFamily: 'Inter-Regular' }}>
              Complete your first lesson to see your progress here
            </Text>
          </View>
        }
      />
    </View>
  );

  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/tutor.png')}
        label="AI Tutor"
        onBackPress={() => router.back()}
      />

      {/* Tabs */}
      <View className="flex-row border-b border-gray-200 relative">
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('start')}
          onLayout={(e) => onTabLayout(e, 'start')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'start' ? 'text-indigo-600' : 'text-gray-400'}`}>
            Start Lesson
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('past')}
          onLayout={(e) => onTabLayout(e, 'past')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'past' ? 'text-indigo-600' : 'text-gray-400'}`}>
            Past Lessons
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

      {/* Content */}
      {activeTab === 'start' ? renderStartLessonTab() : renderPastLessonsTab()}
    </View>
  );
} 