import { CourseToggle } from '@/components/courseToggle';
import { MAIN_FEATURES } from '@/constants/features';
import { useAnalytics } from '@/lib/analytics';
import { Image as ExpoImage } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PracticeScreen() {
  const analytics = useAnalytics();

  useEffect(() => {
    analytics.trackScreenViewed('practice');
  }, [analytics]);

  const navigateToDrills = () => {
    analytics.trackDrillStarted('custom');
    analytics.trackFeatureClicked('custom_drills', 'practice');
    router.push('/(practice)/(drills)/drills');
  };

  const navigateToFlashcard = () => {
    analytics.trackFlashcardSessionStarted();
    analytics.trackFeatureClicked('flashcards', 'practice');
    router.push('/(practice)/(flashcard)/flashcard');
  };

  const drillsFeature = MAIN_FEATURES.find(f => f.key === 'drills');
  const flashcardsFeature = MAIN_FEATURES.find(f => f.key === 'flashcards');

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header - matching Chat With Anyone style */}
      <View className="pt-4 pb-3 bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between px-4 mb-2">
          <View className="flex-1">
            <Text className="text-[18px] font-semibold text-[#393B3C]">Practice</Text>
            <Text className="text-sm text-gray-500 mt-1">Choose your practice method</Text>
          </View>
          <View className={Platform.OS === 'android' ? 'mr-3' : 'mr-1'}>
            <CourseToggle />
          </View>
        </View>
      </View>

      {/* Content */}
      <View className="flex-1 p-5 gap-5">
        {/* Custom Drills Section */}
        <View className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <View className="flex-row p-5 gap-4">
            <View className="w-20 rounded-xl items-center justify-center">
              <ExpoImage
                source={require('@/assets/images/custom-drills.png')}
                style={{ width: 75, height: 75 }}
                contentFit="contain"
              />
            </View>
            <View className="flex-1 justify-center">
              <Text className="text-xl font-bold text-gray-900 mb-1.5" style={{ fontFamily: 'Inter-Bold' }}>
                Custom Drills
              </Text>
              <Text className="text-sm text-gray-500 leading-5" style={{ fontFamily: 'Inter-Regular' }}>
                Practice with custom drills tailored to your learning needs.
              </Text>
            </View>
          </View>

          <View className="flex-row items-center justify-between px-5 pb-5 pt-3 border-t border-gray-100">
            <View className="bg-amber-100 rounded-lg px-3 py-1.5 border border-amber-200">
              <Text className="text-xs font-semibold text-amber-800" style={{ fontFamily: 'Inter-SemiBold' }}>
                +20 XP
              </Text>
            </View>
            <TouchableOpacity
              className="bg-indigo-600 rounded-xl px-5 py-3 shadow-sm"
              onPress={navigateToDrills}
              style={{
                shadowColor: '#4f46e5',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <Text className="text-sm font-semibold text-white" style={{ fontFamily: 'Inter-SemiBold' }}>
                Start Practice
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Flashcard Section */}
        <View className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <View className="flex-row p-5 gap-4">
            <View className="w-20 rounded-xl items-center justify-center">
              <ExpoImage
                source={require('@/assets/images/book-placeholder.png')}
                style={{ width: 100, height: 100 }}
                contentFit="contain"
              />
            </View>
            <View className="flex-1 justify-center">
              <Text className="text-xl font-bold text-gray-900 mb-1.5" style={{ fontFamily: 'Inter-Bold' }}>
                Flashcards
              </Text>
              <Text className="text-sm text-gray-500 leading-5" style={{ fontFamily: 'Inter-Regular' }}>
                Review with flashcards to reinforce your memory.
              </Text>
            </View>
          </View>
          <View className="flex-row items-center justify-between px-5 pb-5 pt-3 border-t border-gray-100">
            <View className="bg-indigo-100 rounded-lg px-3 py-1.5 border border-indigo-200">
              <Text className="text-xs font-semibold text-indigo-800" style={{ fontFamily: 'Inter-SemiBold' }}>
                Review Mode
              </Text>
            </View>
            <TouchableOpacity
              className="bg-white rounded-xl px-5 py-3 border-2 border-indigo-600 shadow-sm"
              onPress={navigateToFlashcard}
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 2,
                elevation: 1,
              }}
            >
              <Text className="text-sm font-semibold text-indigo-600" style={{ fontFamily: 'Inter-SemiBold' }}>
                Start Review
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Your Collections Section */}
        <View className="mt-3">
          <Text className="text-2xl font-bold text-gray-900 mb-4 px-1" style={{ fontFamily: 'Inter-Black', letterSpacing: -0.5 }}>
            Your collections
          </Text>
          
          <View className="gap-3">
            {/* Vocabulary Collection */}
            <TouchableOpacity 
              className="bg-white rounded-2xl border border-gray-200 px-5 shadow-sm"
              onPress={() => {
                analytics.trackFeatureClicked('vocabulary_collection', 'practice');
                router.push('/(practice)/(vocabulary)/vocabulary');
              }}
            >
              <View className="flex-row items-center justify-between">
                <Text className="py-6 text-xl font-semibold text-gray-700" style={{ fontFamily: 'Inter-SemiBold', letterSpacing: -0.3 }}>
                  Vocabulary
                </Text>
                <View className="py-1 items-center justify-center">
                  <ExpoImage
                    source={require('@/assets/icons/learning-words.png')}
                    style={{ width: 60, height: 60 }}
                    contentFit="contain"
                  />
                </View>
              </View>
            </TouchableOpacity>

            {/* Mistakes Collection - Commented out (not prod ready) */}
            {/* <TouchableOpacity 
              className="bg-white rounded-2xl border border-gray-200 px-5 shadow-sm"
              onPress={() => router.push('/(practice)/(mistakes)/mistakes')}
            >
              <View className="flex-row items-center justify-between">
                <Text className="py-6 text-xl font-semibold text-gray-700" style={{ fontFamily: 'Inter-SemiBold', letterSpacing: -0.3 }}>
                  Mistakes
                </Text>
                <View className="py-1 items-center justify-center">
                  <ExpoImage
                    source={require('@/assets/icons/puzzle.png')}
                    style={{ width: 60, height: 60 }}
                    contentFit="contain"
                  />
                </View>
              </View>
            </TouchableOpacity> */}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}