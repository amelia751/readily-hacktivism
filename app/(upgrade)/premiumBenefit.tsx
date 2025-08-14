import useRevenueCat from '@/hooks/useRevenueCat';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { useState } from 'react';
import { Linking, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const UNLOCK_FEATURES = [
  {
    icon: require('@/assets/features/ai-chat.png'),
    title: 'AI Conversations',
    description: 'Build everyday speaking skills with immersive practice & instant feedback.'
  },
  {
    icon: require('@/assets/features/tutor.png'),
    title: 'AI Tutor',
    description: 'Get personalized lessons and explanations tailored to your learning style.'
  },
  {
    icon: require('@/assets/features/mini-stories.png'),
    title: 'Unlimited Stories',
    description: 'Access all mini stories and premium learning content without daily limits.'
  },
  {
    icon: require('@/assets/features/translate.png'),
    title: 'Advanced Translation',
    description: 'Unlimited translations with context, pronunciation guides, and explanations.'
  },
  {
    icon: require('@/assets/icons/crown.png'),
    title: 'Unlimited Languages',
    description: 'Learn as many languages as you want with no restrictions.'
  }
];

export default function PremiumBenefit() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('annual');
  
  const {
    geoPricing,
    isLoaded: revenueLoaded,
    hasUsedFreeTrial,
    isInFreeTrial
  } = useRevenueCat();

  // Get display prices based on geo-pricing
  const getDisplayPrice = (originalPrice: number, isAnnual: boolean = false) => {
    if (!geoPricing || geoPricing.tier.tier === 'premium') {
      return originalPrice;
    }
    
    if (geoPricing.tier.tier === 'economy') {
      return isAnnual ? 59.99 : 9.99;
    }
    
    return originalPrice;
  };

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`;
  };

  // Pricing options
  const annualPrice = getDisplayPrice(179.99, true);
  const monthlyPrice = getDisplayPrice(29.99);
  const monthlyFromAnnual = 14.99;
  const savings = Math.round((1 - (annualPrice / (monthlyPrice * 12))) * 100);

  const handleContinue = () => {
    // Navigate to different pages based on trial status
    if (hasUsedFreeTrial()) {
      router.push('/(upgrade)/paywall'); // Direct to payment
    } else {
      router.push('/(upgrade)/freeTrial'); // Show free trial option
    }
  };

  const openTermsOfUse = () => {
    Linking.openURL('https://www.apple.com/legal/internet-services/itunes/dev/stdeula/');
  };

  const openPrivacyPolicy = () => {
    Linking.openURL('https://www.learnreadily.com/privacy-policy');
  };

  return (
    <View className="flex-1 bg-white">
      {/* Close Button */}
      <TouchableOpacity className="absolute right-5 top-16 z-10" onPress={() => router.back()}>
        <View className="w-12 h-12 rounded-full bg-[#F4F7FD] items-center justify-center">
          <Text className="text-4xl text-black font-light">×</Text>
        </View>
      </TouchableOpacity>

      {/* Scrollable Content */}
      <ScrollView 
        className="flex-1 px-6" 
        contentContainerStyle={{ paddingTop: 70, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Title & Subtitle */}
        <View className="items-center -mb-8">
          <Text className="text-[25px] font-bold text-center mb-2">
            Unlock Your Full{'\n'}Learning Potential
          </Text>
          <Text className="text-center text-[16px] text-gray-600">
            {!hasUsedFreeTrial() ? (
              <>Get full access free for 7 days. We'll let you know before we charge you, and you can cancel anytime.</>
            ) : (
              <>Premium learners are{' '}
              <Text className="font-bold">5x more likely</Text>
              {' '}to reach fluency.</>
            )}
          </Text>
        </View>

        {/* Illustration */}
        <View className="items-center -ml-5">
          <LottieView
            source={require('@/assets/lottie/target.json')}
            autoPlay
            loop
            style={{ 
              width: Platform.OS === 'ios' ? 300 : 250, 
              height: Platform.OS === 'ios' ? 300 : 250 
            }}
          />
        </View>

        {/* Pricing Cards */}
        <View className="mb-6">
          {/* Annual Plan */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setSelectedPlan('annual')}
            className={`border-2 rounded-xl p-4 flex-row items-center justify-between mb-3 ${
              selectedPlan === 'annual' 
                ? 'border-indigo-600 bg-[#F3F1FF]' 
                : 'border-gray-300 bg-white'
            }`}
          >
            <View className="flex-1">
              <View className="flex-row items-center">
                <Text className="font-semibold text-xl mb-1">Annual</Text>
                {savings > 0 && (
                  <Text className="font-semibold text-xs mb-1 py-2 px-2 rounded-lg bg-indigo-600 text-white ml-2">
                    Save {savings}%
                  </Text>
                )}
              </View>
              <Text className="text-base">
                {formatPrice(annualPrice)} per year ({formatPrice(monthlyFromAnnual)}/month)
              </Text>
            </View>
          </TouchableOpacity>

          {/* Monthly Plan */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setSelectedPlan('monthly')}
            className={`border-2 rounded-xl p-4 flex-row items-center justify-between ${
              selectedPlan === 'monthly' 
                ? 'border-indigo-600 bg-[#F3F1FF]' 
                : 'border-gray-300 bg-white'
            }`}
          >
            <View className="flex-1">
              <Text className="font-semibold text-xl mb-1">Monthly</Text>
              <Text className="text-base">
                {formatPrice(monthlyPrice)} per month
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Unlock all features */}
        {/*
        <Text className="text-2xl font-bold text-center mb-6">
          Unlock all features
        </Text>

        {/* Features List */}
        {/*
        <View className="mb-8">
          {UNLOCK_FEATURES.map((feature, idx) => (
            <View key={idx} className="flex-row items-start py-3 border-b border-gray-200">
              <Image 
                source={feature.icon} 
                style={{ width: 44, height: 44, marginRight: 12 }} 
              />
              <View className="flex-1">
                <Text className="font-semibold text-lg mb-0.5">
                  {feature.title}
                </Text>
                <Text className="text-gray-600 text-sm leading-tight">
                  {feature.description}
                </Text>
              </View>
            </View>
          ))}
        </View>
        */}

      </ScrollView>

      {/* Fixed Bottom Action */}
      <View className="px-6 pb-10 bg-white">
        {/* Subscription Details - Required by Apple */}
        <View className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 mb-4">
          <Text className="text-center text-base font-semibold text-indigo-900 mb-1">
            Readily Premium Subscription
          </Text>
          <Text className="text-center text-sm text-indigo-700 mb-2">
            Auto-renewable subscription • Cancel anytime
          </Text>
          <Text className="text-center text-xs text-indigo-600">
            {selectedPlan === 'annual' 
              ? `Annual: ${formatPrice(annualPrice)}/year • 12 months • ${formatPrice(monthlyFromAnnual)}/month`
              : `Monthly: ${formatPrice(monthlyPrice)}/month • 1 month • Renews monthly`}
          </Text>
        </View>

        <TouchableOpacity
          className="bg-indigo-600 rounded-full py-4 mb-4"
          onPress={handleContinue}
        >
          <Text className="text-white text-center text-lg font-semibold">
            {hasUsedFreeTrial() ? 'Get Premium' : 'Start Free Trial'}
          </Text>
        </TouchableOpacity>
        
        {/* Terms and Privacy Policy - Required by Apple */}
        <View className="flex-row justify-center items-center flex-wrap px-2">
          <Text className="text-xs text-gray-400 text-center">By continuing, you agree to our </Text>
          <TouchableOpacity onPress={openTermsOfUse}>
            <Text className="text-xs text-indigo-600 underline">Terms of Use</Text>
          </TouchableOpacity>
          <Text className="text-xs text-gray-400"> and </Text>
          <TouchableOpacity onPress={openPrivacyPolicy}>
            <Text className="text-xs text-indigo-600 underline">Privacy Policy</Text>
          </TouchableOpacity>
          <Text className="text-xs text-gray-400">.</Text>
        </View>
      </View>
    </View>
  );
} 