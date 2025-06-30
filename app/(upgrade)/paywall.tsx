import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Text, TouchableOpacity, View } from 'react-native';

export default function Paywall() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('annual');
  const [loading, setLoading] = useState(false);

  const handlePurchase = async () => {
    setLoading(true);
    
    // Simulate purchase logic
    setTimeout(() => {
      Alert.alert(
        'Success!', 
        'Your subscription is now active. Enjoy unlimited access to all features!',
        [{ text: 'Continue', onPress: () => router.push('/') }]
      );
      setLoading(false);
    }, 2000);
  };

  const restorePurchases = async () => {
    setLoading(true);
    
    // Simulate restore logic
    setTimeout(() => {
      Alert.alert('No Subscriptions', 'No active subscriptions found to restore.');
      setLoading(false);
    }, 1000);
  };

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
        <Text className="text-[25px] font-bold text-center mb-2 mt-20">Continue Your Learning Journey</Text>
        <Text className="text-center text-[16px] text-gray-600 -mb-10">Unlock unlimited access to all features and accelerate your language learning.</Text>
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
        {/* Annual Plan */}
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
            <Text className="text-base">$119.99 / Year</Text>
          </View>
        </TouchableOpacity>
        
        {/* Monthly Plan */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setSelectedPlan('monthly')}
          className={`border-2 rounded-xl p-4 flex-row items-center justify-between ${selectedPlan === 'monthly' ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
        >
          <View>
            <Text className="font-semibold text-xl mb-1">Monthly</Text>
            <Text className="text-base">$14.99 / Month</Text>
          </View>
        </TouchableOpacity>
      </View>
      
      {/* Subscribe Button */}
      <TouchableOpacity
        className={`bg-indigo-600 rounded-full py-4 mt-4 mb-2 ${loading ? 'opacity-50' : ''}`}
        onPress={handlePurchase}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-white text-center text-lg font-semibold">Subscribe Now</Text>
        )}
      </TouchableOpacity>
      
      {/* Restore Purchases Button */}
      <TouchableOpacity className="mt-2 mb-10" onPress={restorePurchases} disabled={loading}>
        <Text className="text-center text-base font-semibold text-[#4E4D4D]">Restore Purchases</Text>
      </TouchableOpacity>
    </View>
  );
} 