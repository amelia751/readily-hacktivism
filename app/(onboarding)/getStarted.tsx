import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React from 'react';
import { Dimensions, SafeAreaView, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function GetStarted() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 justify-between items-center bg-white pt-16 pb-10">
      {/* Tagline */}
      <View className="w-full items-center mt-20">
        <Text className="text-[27px] font-bold mb-2 text-center">We're so glad you chose us</Text>
        <Text className="text-[16px] mb-2 text-center">You're one step closer to fluency!</Text>
      </View>
      {/* Image */}
      <View className='mb-16'>
      <LottieView
        source={require('@/assets/lottie/digital-high-five.json')}
        autoPlay
        loop
        style={{ width: width, height: width }}
      />
      </View>
      {/* Button */}
      <TouchableOpacity
        className="bg-[#5246CF] py-4 w-full rounded-full mx-6 mb-10"
        style={{ width: width - 48, alignSelf: 'center' }}
        onPress={() => router.replace('/(onboarding)/createProfile')}
      >
        <Text className="text-white text-[20px] font-bold text-center">Let's do this!</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
} 