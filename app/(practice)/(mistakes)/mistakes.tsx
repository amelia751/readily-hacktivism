import CustomAlert from '@/components/ui/CustomAlert';
import { databases, getCurrentUser } from '@/lib/appwrite';
import { useCourse } from '@/lib/queries';
import { Ionicons } from '@expo/vector-icons';

import { router } from 'expo-router';
import LottieView from 'lottie-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Query } from 'react-native-appwrite';
import { SafeAreaView } from 'react-native-safe-area-context';

const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID;
const APPWRITE_MISTAKE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_MISTAKE_COLLECTION_ID;

interface Mistake {
  $id: string;
  $createdAt: string;
  user_id: string;
  drill_type: string;
  question: string;
  correct_answer: string;
  user_answer?: string;
  source_token: string;
  language: string;
  mistake_count: number;
}

export default function MistakesScreen() {
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showMotivation, setShowMotivation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Get current learning language
  const { data: course = {} } = useCourse();
  const currentLearnLanguage = course.current_learn || 'en';

  // Load user's mistakes
  const loadMistakes = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const user = await getCurrentUser();
      if (!user) {
        setError('Please log in to view your mistakes');
        return;
      }

      // Query mistakes for current language
      const response = await databases.listDocuments(
        APPWRITE_USER_DATABASE_ID!,
        APPWRITE_MISTAKE_COLLECTION_ID!,
        [
          Query.equal('user_id', user.$id),
          Query.equal('language', currentLearnLanguage),
          Query.orderDesc('$createdAt'),
          Query.limit(50)
        ]
      );

      setMistakes(response.documents as unknown as Mistake[]);
    } catch (err) {
      console.error('Failed to load mistakes:', err);
      setError('Failed to load mistakes. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadMistakes();
  }, [currentLearnLanguage]);

  const handleRefresh = () => {
    loadMistakes(true);
  };

  const handleStartPractice = () => {
    setShowMotivation(true);
  };

  const handleContinuePractice = () => {
    // TODO: Navigate to practice session with mistakes
    // For now, just show alert
    console.log('Starting practice with', mistakes.length, 'mistakes');
    router.push('/(practice)/(drills)/drills'); // Placeholder navigation
  };

  const getDrillTypeIcon = (drillType: string) => {
    switch (drillType) {
      case 'translation': return '💔';
      case 'listening': return '🔊';
      case 'fillBlank': return '📝';
      case 'sentenceBuilder': return '🔧';
      case 'matching': return '🔗';
      default: return '❌';
    }
  };

  const getDrillTypeText = (drillType: string) => {
    switch (drillType) {
      case 'translation': return 'Translate this sentence';
      case 'listening': return 'Listening';
      case 'fillBlank': return 'Fill in the blank';
      case 'sentenceBuilder': return 'Building Sentence';
      case 'matching': return 'Match the pairs';
      default: return 'Practice question';
    }
  };

  // Show motivation screen before practice
  if (showMotivation && mistakes.length > 0) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
        <View className="flex-1 justify-center items-center px-6">
          {/* Motivational Character */}
          <View className="mb-8">
            <LottieView
              source={require('@/assets/lottie/creative-puzzle.json')}
              autoPlay
              loop
              style={{ width: 200, height: 200 }}
            />
          </View>

          {/* Speech bubble */}
          <View className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 relative shadow-sm">
            {/* Speech bubble tail */}
            <View className="absolute -bottom-3 left-8 w-6 h-6 bg-white border-r border-b border-gray-200 transform rotate-45" />
            
            <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
              Time to improve!
            </Text>
            <Text className="text-base text-gray-600 text-center">
              You'll review <Text className="text-indigo-600 font-semibold">{mistakes.length}</Text>{' '}
              {mistakes.length === 1 ? 'mistake' : 'mistakes'} in this practice set.
            </Text>
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            onPress={handleContinuePractice}
            className="bg-indigo-600 rounded-2xl py-4 px-8 w-full max-w-xs shadow-sm"
            style={{
              shadowColor: '#4f46e5',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Text className="text-white text-lg font-bold text-center">
              CONTINUE
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Loading state
  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text className="text-gray-600 mt-4 text-lg">
            Loading your mistakes...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Empty state
  if (mistakes.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
        {/* Header */}
        <View className="flex-row items-center px-5 py-4 bg-white gap-4">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="bg-white rounded-full p-2 border border-gray-200 items-center justify-center"
          >
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </TouchableOpacity>
          
          <View className="flex-1">
            <Text className="text-lg font-semibold text-gray-900">
              Mistakes
            </Text>
          </View>
        </View>

        <View className="flex-1 justify-center items-center py-20">
          <LottieView
            source={require('@/assets/lottie/empty-box.json')}
            autoPlay
            loop
            style={{ width: 200, height: 200 }}
          />
          <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
            No mistakes to review
          </Text>
          <Text className="text-gray-600 text-base text-center max-w-xs">
            Great job! You haven't made any mistakes recently. Keep practicing to maintain your skills!
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Main mistakes screen
  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-4 bg-white gap-4">
        <TouchableOpacity 
          onPress={() => router.back()}
          className="bg-white rounded-full p-2 border border-gray-200 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={22} color="#111827" />
        </TouchableOpacity>
        
        <View className="flex-1">
          <Text className="text-lg font-semibold text-gray-900">
            Mistakes
          </Text>
        </View>
      </View>

      {/* Content */}
      <ScrollView 
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Review Your Mistakes Section - Practice.tsx Style */}
        <View className="mt-6 mb-6">
          <TouchableOpacity 
            className="bg-white rounded-2xl border border-gray-200 px-5 shadow-sm"
            onPress={handleStartPractice}
          >
            <View className="flex-row items-center justify-between">
              <Text className="py-6 text-xl font-semibold text-gray-700" style={{ fontFamily: 'Inter-SemiBold', letterSpacing: -0.3 }}>
                Review your mistakes
              </Text>
              <View className="py-1 items-center justify-center">
                <Image
                  source={require('@/assets/icons/puzzle.png')}
                  style={{ width: 60, height: 60 }}
                  resizeMode="contain"
                />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Mistakes Count */}
        <Text className="text-xl font-bold text-gray-900 mb-4">
          {mistakes.length} {mistakes.length === 1 ? 'mistake' : 'mistakes'}
        </Text>

        {/* Mistakes List */}
        <View className="gap-3 pb-6">
          {mistakes.map((mistake) => (
            <View 
              key={mistake.$id}
              className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm"
            >
              <View className="flex-row items-start gap-3">
                {/* Icon */}
                <View className="bg-red-50 rounded-full p-2 mt-1">
                  <Text className="text-lg">{getDrillTypeIcon(mistake.drill_type)}</Text>
                </View>

                {/* Content */}
                <View className="flex-1">
                  <Text className="text-base font-medium text-gray-900 mb-1">
                    {getDrillTypeText(mistake.drill_type)}
                  </Text>
                  <Text className="text-lg font-bold text-gray-800 mb-2">
                    {mistake.source_token}
                  </Text>
                  
                  {/* Show mistake count if more than 1 */}
                  {mistake.mistake_count > 1 && (
                    <View className="bg-amber-50 rounded-lg p-3 border border-amber-200">
                      <Text className="text-xs text-amber-700 font-medium">
                        Made this mistake {mistake.mistake_count} times
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Error Alert */}
      {error && (
        <CustomAlert
          visible={!!error}
          title="Error"
          text={error}
          type="error"
          onConfirm={() => setError(null)}
          onClose={() => setError(null)}
        />
      )}
    </SafeAreaView>
  );
}
