import { MAIN_FEATURES } from '@/constants/features';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function FeatureDemo() {
  const router = useRouter();
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('annual');

  // Step 1: Feature Demo
  if (step === 0) {
  return (
      <View className="flex-1 bg-white px-6 pt-5 pb-4 justify-between">
      {/* Illustration */}
      <View className="items-center -mb-4">
        <LottieView
          source={require('@/assets/lottie/interactive-learning.json')}
          autoPlay
          loop
          style={{ width: 200, height: 200 }}
        />
      </View>
      {/* Title & Subtitle */}
        <Text className="text-[25px] font-bold text-center mb-2">{t('featureDemo.title')}</Text>
        <Text className="text-center text-[16px] text-gray-600 mb-4">{t('featureDemo.subtitle')}</Text>
      {/* Features List */}
        <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
        {MAIN_FEATURES.map((feature, idx) => (
          <View key={feature.key} className="flex-row items-start py-3 border-b border-gray-200">
            <Image source={feature.icon} style={{ width: 44, height: 44, marginRight: 12 }} />
            <View className="flex-1">
              <Text className="font-semibold text-lg mb-0.5">{t(`features.${feature.key}.name`)}</Text>
              <Text className="text-gray-600 text-sm leading-tight">{t(`features.${feature.key}.description`)}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
      {/* Continue Button */}
      <TouchableOpacity
          className="bg-indigo-600 rounded-full py-4 mt-5 mb-10"
          onPress={() => setStep(1)}
        >
          <Text className="text-white text-center text-lg font-semibold">{t('Continue')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Step 2: Free vs Premium
  if (step === 1) {
    return (
      <View className="flex-1 bg-white px-6 pt-5 pb-4 justify-between">
        {/* Illustration */}
        <View className="items-center -mb-4">
          <LottieView
            source={require('@/assets/lottie/journey-start.json')}
            autoPlay
            loop
            style={{ width: 200, height: 200 }}
          />
        </View>
        {/* Title & Subtitle */}
        <Text className="text-[25px] font-bold text-center mb-2">{t('featureDemo.teamTitle')}</Text>
        <Text className="text-center text-[16px] text-gray-500 mb-6">{t('featureDemo.teamSubtitle')}</Text>
        {/* Cards (Scrollable) */}
        <ScrollView className="flex-1 w-full" contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
          {/* Free Card */}
          <View className="w-full bg-white rounded-2xl p-6 border border-gray-200 mb-4">
            <View className="flex-row items-center justify-start gap-2 mb-1">
              <Text className="text-xl font-bold ">{t('featureDemo.free.title')}</Text>
              <Text className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-xs font-semibold">{t('featureDemo.free.badge')}</Text>
            </View>
            <Text className="text-gray-500 mb-4">{t('featureDemo.free.subtitle')}</Text>
            <View className="gap-3 mb-4">
              <View className="flex-row items-center gap-2"><Text className="text-lg">✔️</Text><Text className="font-semibold">{t('featureDemo.free.oneLanguage')}</Text></View>
              <View className="flex-row items-center gap-2"><Text className="text-lg">📖</Text><Text>{t('featureDemo.free.dailyLimits')}</Text></View>
              <View className="flex-row items-center gap-2"><Text className="text-lg">📊</Text><Text>{t('featureDemo.free.basicTracking')}</Text></View>
            </View>
            <View className="border-t border-gray-200 my-3" />
            <View className="flex-row items-start gap-2 mb-2 w-full">
              <Text className="text-lg mt-0.5">📗</Text>
              <View className="flex-1">
                <Text className="font-semibold">{t('featureDemo.free.perfectFor')}</Text>
                <Text> {t('featureDemo.free.perfectForDesc')}</Text>
              </View>
            </View>
          </View>
          {/* Premium Card */}
          <View className="w-full bg-white rounded-2xl p-6 border border-indigo-600" style={{shadowOpacity:0}}>
            <View className="flex-row items-center justify-start gap-2 mb-1">
              <Text className="text-xl font-bold text-indigo-600">{t('featureDemo.premium.title')}</Text>
              <Text className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-xs font-semibold">{t('featureDemo.premium.badge')}</Text>
            </View>
            <Text className="text-gray-500 mb-4">{t('featureDemo.premium.subtitle')}</Text>
            <View className="gap-3 mb-4">
              <View className="flex-row items-center gap-2"><Text className="text-lg">♾️</Text><Text className="font-semibold">{t('featureDemo.premium.unlimitedLanguages')}</Text></View>
              <View className="flex-row items-center gap-2"><Text className="text-lg">♾️</Text><Text>{t('featureDemo.premium.unlimitedAccess')}</Text></View>
              <View className="flex-row items-center gap-2"><Text className="text-lg">📈</Text><Text>{t('featureDemo.premium.detailedInsights')}</Text></View>
            </View>
            <View className="border-t border-gray-200 my-3" />
            <View className="flex-row items-start gap-2 mb-2 w-full">
              <Text className="text-lg mt-0.5">🚀</Text>
              <View className="flex-1">
                <Text className="font-semibold">{t('featureDemo.premium.perfectFor')}</Text>
                <Text> {t('featureDemo.premium.perfectForDesc')}</Text>
              </View>
            </View>
          </View>
        </ScrollView>
        {/* Continue Button */}
        <TouchableOpacity
          className="bg-indigo-600 rounded-full py-4 mt-8 mb-10"
          onPress={() => router.push({ pathname: '/(upgrade)/freeTrial', params: { plan: selectedPlan } })}
        >
          <Text className="text-white text-center text-lg font-semibold">{t('Continue')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

}