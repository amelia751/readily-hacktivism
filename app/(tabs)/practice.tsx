import { CourseToggle } from '@/components/courseToggle';
import { router } from 'expo-router';
import React from 'react';
import { Image, Platform, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PracticeScreen() {
  const navigateToDrills = () => {
    router.push('/(practice)/(drills)/drills');
  };

  const navigateToFlashcard = () => {
    router.push('/(practice)/(flashcard)/flashcard');
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="pt-4 pb-3 bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between px-4 pb-2">
          <View className="flex-1">
            <Text className="text-lg font-semibold text-[#393B3C]" style={{ fontFamily: 'Inter-SemiBold' }}>
              Practice
            </Text>
            <Text className="text-sm text-gray-500 mt-0.5" style={{ fontFamily: 'Inter-Regular' }}>
              Choose your practice method
            </Text>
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
          <View className="flex-row items-start p-5 gap-4">
            <View className="w-15 h-15 bg-slate-50 rounded-xl items-center justify-center border border-slate-200">
        <Image 
                source={require('@/assets/images/organized-learning.png')} 
                className="w-9 h-9" 
                resizeMode="contain" 
        />
        </View>
            <View className="flex-1">
              <Text className="text-xl font-bold text-gray-900 mb-1.5" style={{ fontFamily: 'Inter-Bold' }}>
                Custom Drills
              </Text>
              <Text className="text-sm text-gray-500 leading-5" style={{ fontFamily: 'Inter-Regular' }}>
                Practice words you're actively learning with personalized exercises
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
          <View className="flex-row items-start p-5 gap-4">
            <View className="w-15 h-15 bg-slate-50 rounded-xl items-center justify-center border border-slate-200">
              <Image 
                source={require('@/assets/images/interactive-chat.png')} 
                className="w-9 h-9" 
                resizeMode="contain" 
              />
      </View>
            <View className="flex-1">
              <Text className="text-xl font-bold text-gray-900 mb-1.5" style={{ fontFamily: 'Inter-Bold' }}>
                Flashcards
              </Text>
              <Text className="text-sm text-gray-500 leading-5" style={{ fontFamily: 'Inter-Regular' }}>
                Review vocabulary with interactive flashcards to reinforce memory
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
      </View>
    </SafeAreaView>
  );
}