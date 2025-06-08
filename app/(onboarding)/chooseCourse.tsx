import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import i18n from '@/i18n';
import { getCurrentUser, saveUserCourseData } from '@/lib/appwrite';
import { updateCurrentCourse } from '@/lib/supabaseClient';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

const LEVELS = [
  "A1: I'm new to the language.",
  "A2: I know some common words.",
  "B1: I can have basic conversations.",
  "B2: I can talk about various topics.",
  "C1: I can discuss most topics.",
  "C2: I can express myself fluently.",
];

export default function ChooseCourse() {
  const router = useRouter();
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const [nativeLang, setNativeLang] = useState('');
  const [learnLang, setLearnLang] = useState('');
  const [level, setLevel] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Progress bar width
  const progress = [0.25, 0.5, 0.75, 1][step];

  // Step 0: Native language
  if (step === 0) {
    return (
      <View className="flex-1 bg-white px-6 justify-between pb-10 pt-20">
        <View>
          <View className="h-2 w-full bg-gray-200 rounded-full mb-8">
            <View style={{ width: `${progress * 100}%` }} className="h-2 bg-indigo-600 rounded-full" />
          </View>
          <Text className="text-[25px] font-bold mb-1 text-center">Select your native language</Text>
          <Text className="text-[16px] text-center mb-6 text-gray-500">Or the one you're most comfortable using to learn.</Text>
          <ScrollView className="max-h-[550px]" showsVerticalScrollIndicator={false}>
            {NATIVE_LANGUAGES.map(lang => (
              <TouchableOpacity
                key={lang.code}
                className={`flex-row items-center border rounded-xl px-4 py-3 mb-3 ${nativeLang === lang.code ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
                onPress={() => setNativeLang(lang.code)}
              >
                <Image source={{ uri: lang.flag }} className="w-7 h-7 mr-3" />
                <Text className="text-[17px]">{t(lang.label)}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <TouchableOpacity
          className="bg-indigo-600 py-4 w-full rounded-full mt-2 mb-10"
          disabled={!nativeLang || loading}
          onPress={async () => {
            setLoading(true);
            setError(null);
            try {
              await i18n.changeLanguage(nativeLang);
              // Immediately update current_instruct in Supabase
              const user = await getCurrentUser();
              if (user && user.$id) {
                await updateCurrentCourse({
                  id: user.$id,
                  current_instruct: nativeLang,
                  // Don't update current_learn/current_level yet
                });
              }
              setStep(1);
            } catch (err: any) {
              setError(err.message || 'Failed to update language');
            } finally {
              setLoading(false);
            }
          }}
        >
          <Text className="text-white text-[18px] font-bold text-center">
            {loading ? t('Saving...') : t('Continue')}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Step 1: Language to learn
  if (step === 1) {
    return (
      <View className="flex-1 bg-white px-6 justify-between pb-10 pt-20">
        <View>
          <View className="h-2 w-full bg-gray-200 rounded-full mb-8">
            <View style={{ width: `${progress * 100}%` }} className="h-2 bg-indigo-600 rounded-full" />
          </View>
          <Text className="text-[25px] font-bold mb-1 text-center">{t('Select a language to learn')}</Text>
          <Text className="text-[16px] text-center mb-6 text-gray-500">{t('Choose one to begin—more can come later!')}</Text>
          <ScrollView className="max-h-[550px]" showsVerticalScrollIndicator={false}>
            {LEARN_LANGUAGES.map(lang => (
              <TouchableOpacity
                key={lang.code}
                className={`flex-row items-center border rounded-xl px-4 py-3 mb-3 ${learnLang === lang.code ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
                onPress={() => setLearnLang(lang.code)}
              >
                <Image source={{ uri: lang.flag }} className="w-7 h-7 mr-3" />
                <Text className="text-[17px]">{t(lang.label)}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <TouchableOpacity
          className="bg-indigo-600 py-4 w-full rounded-full mt-2 mb-10"
          disabled={!learnLang}
          onPress={() => setStep(2)}
        >
          <Text className="text-white text-[18px] font-bold text-center">{t('Continue')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Step 2: Proficiency level
  if (step === 2) {
    return (
      <View className="flex-1 bg-white px-6 justify-between pb-10 pt-20">
        <View>
          <View className="h-2 w-full bg-gray-200 rounded-full mb-8">
            <View style={{ width: `${progress * 100}%` }} className="h-2 bg-indigo-600 rounded-full" />
          </View>
          <Text className="text-[25px] font-bold mb-1 text-center">{t('Select your proficiency level')}</Text>
          <Text className="text-[16px] text-center mb-6 text-gray-500">{t('You can always change it later in settings.')}</Text>
          {LEVELS.map(lvl => (
            <TouchableOpacity
              key={lvl}
              className={`border rounded-xl px-4 py-3 mb-3 ${level === lvl ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
              onPress={() => setLevel(lvl)}
            >
              <Text className="text-[17px]">{t(lvl)}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity
          className="bg-indigo-600 py-4 w-full rounded-full mt-2 mb-10"
          disabled={!level}
          onPress={() => setStep(3)}
        >
          <Text className="text-white text-[18px] font-bold text-center">{t('Continue')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Step 3: Confirmation
  return (
    <View className="flex-1 bg-white px-6 justify-between pb-10 pt-20 items-center">
      <View className="w-full items-center">
        <View className="h-2 w-full bg-gray-200 rounded-full mb-8">
          <View style={{ width: `${progress * 100}%` }} className="h-2 bg-indigo-600 rounded-full" />
        </View>
        <Text className="text-[22px] font-bold mb-3 text-center">{t("Great! You're in the right place")}</Text>
        <Text className="text-[15px] text-center mb-6 text-gray-500">{t('Let us show you why Readily is the perfect fit for you.')}</Text>
        <LottieView
          source={require('@/assets/lottie/post-content.json')}
          autoPlay
          loop
          style={{ height: width, width: width }}
        />
      </View>
      {error && <Text className="text-red-500 mb-2">{error}</Text>}
      <TouchableOpacity
        className="bg-indigo-600 py-4 w-full rounded-full mb-10"
        disabled={loading}
        onPress={async () => {
          setLoading(true);
          setError(null);
          try {
            const user = await getCurrentUser();
            if (!user || !user.$id) throw new Error('No user logged in');
            const uid = user.$id;
            const learnLangCode = learnLang;
            const levelIndex = LEVELS.findIndex(lvl => lvl === level); // A1=0, ..., C2=5
            await saveUserCourseData({
              uid,
              learnLang: learnLangCode,
              level: levelIndex,
            });
            await updateCurrentCourse({
              id: uid,
              current_learn: learnLangCode,
              current_level: levelIndex,
              // No need to update current_instruct here
            });
            router.replace('/(onboarding)/featureDemo');
          } catch (err: any) {
            setError(err.message || 'Failed to save course');
          } finally {
            setLoading(false);
          }
        }}
      >
        <Text className="text-white text-[18px] font-bold text-center">
          {loading ? t('Saving...') : t("I'm listening!")}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
