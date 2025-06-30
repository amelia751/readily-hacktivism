import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useState } from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';

const PLAN_PRICING = {
  annual: {
    line: 'Then $119.99 per year ($9.99 / month)',
    button: 'Start my free trial',
  },
  monthly: {
    line: 'Then $14.99 per month',
    button: 'Start my free trial',
  },
};

export default function FreeTrial() {
  const router = useRouter();
  const [step, setStep] = useState(0); // 0: plan select, 1: info/confirmation
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('annual'); // Default to annual
  const planKey = selectedPlan;
  const pricing = PLAN_PRICING[planKey];

  // Step 0: Plan selection
  if (step === 0) {
    return (
      <View className="flex-1 bg-white px-6 pt-10 pb-10 justify-between">
      {/* Close Button */}
      <TouchableOpacity className="absolute right-5 top-16 z-10" onPress={() => router.push('/') }>
        <View className="w-12 h-12 rounded-full bg-[#F4F7FD] items-center justify-center">
          <Text className="text-4xl text-black font-light">×</Text>
        </View>
      </TouchableOpacity>
      {/* Title & Subtitle */}
      <View className="items-center">
        <Text className="text-[25px] font-bold text-center mb-2 mt-20">Level Up Your Learning</Text>
      <Text className="text-center text-[16px] text-gray-600 -mb-10">Get full access free for 7 days. We'll let you know before we charge you, and you can cancel anytime.</Text>
      </View>
      {/* Illustration */}
      <View className="items-center -ml-5 -mb-8">
        <LottieView
          source={require('@/assets/lottie/creative-puzzle.json')}
          autoPlay
          loop 
          style={{ 
            width: Platform.OS === 'ios' ? 380 : 300, 
            height: Platform.OS === 'ios' ? 380 : 300 
          }}
        />
      </View>
      {/* Plan Cards */}
      <View className="mb-4">
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setSelectedPlan('annual')}
          className={`border-2 rounded-xl p-4 flex-row items-center justify-between mb-3 ${selectedPlan === 'annual' ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
        >
          <View>
            <View className='flex-row items-center'>
              <Text className="font-semibold text-xl mb-1">Annual</Text>
              <Text className="font-semibold text-xs mb-1 py-2 px-2 rounded-lg bg-black text-white ml-2">30% OFF</Text>
            </View>
            <Text className="text-base">First 7 day free. Then $119.99 / Year.</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setSelectedPlan('monthly')}
          className={`border-2 rounded-xl p-4 flex-row items-center justify-between ${selectedPlan === 'monthly' ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
        >
          <View>
            <Text className="font-semibold text-xl mb-1">Monthly</Text>
            <Text className="text-base">First 7 day free. Then $14.99 / Month.</Text>
          </View>
        </TouchableOpacity>
      </View>
      {/* Continue Button */}
      <TouchableOpacity
        className={`bg-indigo-600 rounded-full py-4 mt-4 mb-10`}
        onPress={() => selectedPlan && setStep(1)}
      >
        <Text className="text-white text-center text-lg font-semibold">Continue</Text>
      </TouchableOpacity>
    </View>
    );
  }

  // Step 1: Free trial info/confirmation
  return (
    <View className="flex-1 bg-white px-6 pb-4 justify-between">
      {/* Close Button */}
      <TouchableOpacity className="absolute right-5 top-16 z-10" onPress={() => router.push('/') }>
        <View className="w-12 h-12 rounded-full bg-[#F4F7FD] items-center justify-center">
          <Text className="text-4xl text-black font-light">×</Text>
        </View>
      </TouchableOpacity>
      {/* Illustration */}
      <View className="items-center -mb-12 mt-0">
        <LottieView
          source={require('@/assets/lottie/organized-learning.json')}
          autoPlay
          loop
          style={{ 
            width: Platform.OS === 'ios' ? 300 : 200, 
            height: Platform.OS === 'ios' ? 300 : 200 
          }}
        />
      </View>
      {/* Title & Subtitle */}
      <View className='items-center'>
        <Text className="text-[25px] font-bold text-center mb-2">How your free trial works</Text>
        <Text className="text-center text-[16px] text-gray-600 mb-6">Full access. Easy cancellation. No surprises. No hidden fees.</Text>
      </View>
      {/* Steps */}
      <View className="mb-6 mx-1">
        <View className="flex-row items-start mb-5">
          <View className="w-14 h-14 rounded-full items-center justify-center mr-4" style={{ backgroundColor: '#7A68F6', shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 }}>
            <Image source={require('@/assets/icons/lock.png')} style={{ width: 32, height: 32 }} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-[18px] mb-1">Today</Text>
            <Text className="text-gray-600 text-lg">Get instant access and watch your progress take off</Text>
          </View>
        </View>
        <View className="flex-row items-start mb-5">
          <View className="w-14 h-14 rounded-full items-center justify-center mr-4" style={{ backgroundColor: '#7A68F6', shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 }}>
            <Image source={require('@/assets/icons/bell.png')} style={{ width: 32, height: 32 }} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-[18px] mb-1">In 5 days</Text>
            <Text className="text-gray-600 text-lg">Get a reminder email that your free trial will be ending soon</Text>
          </View>
        </View>
        <View className="flex-row items-start mb-5">
          <View className="w-14 h-14 rounded-full items-center justify-center mr-4" style={{ backgroundColor: '#7A68F6', shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 }}>
            <Image source={require('@/assets/icons/star.png')} style={{ width: 32, height: 32 }} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-[18px] mb-1">In 7 days</Text>
            <Text className="text-gray-600 text-lg">You will be charged unless you cancel at any time</Text>
          </View>
        </View>
      </View>
      {/* Pricing Line */}
      <View className="border border-black rounded-xl px-4 py-3 mb-4">
        <Text className="text-center text-lg font-semibold  mb-1">Unlimited free access for 7 days</Text>
        <Text className="text-center text-indigo-800 text-lg font-semibold whitespace-pre-line">{pricing.line}</Text>
      </View>
      {/* Continue Button */}
      <View className='items-center'>
        <TouchableOpacity
          className="bg-indigo-600 rounded-full py-4 mb-2 w-full"
          onPress={() => {/* handle start trial */}}
        >
          <Text className="text-white text-center text-lg font-semibold">{pricing.button}</Text>
        </TouchableOpacity>
        {/* Go Back Button */}
        <TouchableOpacity className="mt-2 mb-10" onPress={() => setStep(0)}>
        <Text className="font-poppins text-center text-base font-semibold text-[#4E4D4D]">Restore purchase</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
} 