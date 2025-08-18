import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import i18n from '@/i18n';
import { usePostHog } from 'posthog-react-native';
import { useAddCourse, useUpdateUserProfile, useUser } from '@/lib/queries';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { useEffect, useState } from 'react';
import { Dimensions, Image, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { LEVELS } from '../../constants/levels';

const { width } = Dimensions.get('window');

export default function ChooseCourse() {
  const router = useRouter();
  const posthog = usePostHog();
  const [i18nReady, setI18nReady] = useState(false);
  const [step, setStep] = useState(0);
  const [nativeLang, setNativeLang] = useState('');
  const [learnLang, setLearnLang] = useState('');
  const [level, setLevel] = useState('');
  const [error, setError] = useState<string | null>(null);

  // React Query hooks
  const { data: user } = useUser();
  const updateUserProfileMutation = useUpdateUserProfile();
  const addCourseMutation = useAddCourse();

  // Track when user lands on course selection
  useEffect(() => {
    posthog.capture('course_selection_started');
  }, [posthog]);


  // Ensure i18n is ready before using translations
  useEffect(() => {
    const checkI18nReady = () => {
      if (i18n.isInitialized) {
        setI18nReady(true);
      } else {
        // Wait a bit more for i18n to initialize
        setTimeout(checkI18nReady, 100);
      }
    };
    checkI18nReady();
  }, []);


  // Progress bar width
  const progress = [0.25, 0.5, 0.75, 1][step];

  // Step 0: Native language
  if (step === 0) {
    return (
      <View className="flex-1 bg-white px-6 justify-between pb-10" style={{ marginTop: Platform.OS === 'ios' ? 80 : 0 }}>
        <View>
          <View className="h-2 w-full bg-gray-200 rounded-full mb-8 overflow-hidden" style={{ marginTop: Platform.OS === 'android' ? 5 : 0 }}>
            <View style={{ width: `${progress * 100}%` }} className="h-2 bg-indigo-600 rounded-full" />
          </View>
          <Text className="text-[25px] font-bold mb-1 text-center">
            Select your native language
          </Text>
          <Text className="text-[16px] text-center mb-6 text-gray-500">
            Or the one you're most comfortable using to learn.
          </Text>
          <ScrollView className="max-h-[550px]" showsVerticalScrollIndicator={false}>
            {NATIVE_LANGUAGES.map(lang => (
              <TouchableOpacity
                key={lang.code}
                className={`flex-row items-center border rounded-xl px-4 py-3 mb-3 ${nativeLang === lang.code ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
                onPress={() => setNativeLang(lang.code)}
              >
                <Image source={{ uri: lang.flag }} className="w-7 h-7 mr-3" />
                <Text className="text-[17px]">{lang.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <TouchableOpacity
          className="bg-indigo-600 py-4 w-full rounded-full mt-2 mb-10"
          disabled={!nativeLang || updateUserProfileMutation.isPending}
          onPress={async () => {
            setError(null);
            try {
              if (i18n.isInitialized) {
                await i18n.changeLanguage(nativeLang);
              }
              
              // Sync language to AsyncStorage for future loads
              await AsyncStorage.setItem('language', nativeLang);
              
              if (user?.id) {
                await new Promise(resolve => setTimeout(resolve, 500));
                
                await updateUserProfileMutation.mutateAsync({
                  userId: user.id,
                  updates: { current_instruct: nativeLang }
                });
              }
              setStep(1);
            } catch (err: any) {
              setError(err.message || 'Failed to update language');
            }
          }}
        >
          <Text className="text-white text-[18px] font-bold text-center">
            {updateUserProfileMutation.isPending ? 'Saving...' : 'Continue'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Step 1: Language to learn
  if (step === 1) {
    return (
      <View className="flex-1 bg-white px-6 justify-between pb-10" style={{ marginTop: Platform.OS === 'ios' ? 80 : 0 }}>
        <View style={{ marginTop: Platform.OS === 'android' ? 5 : 0 }}>
          <View className="h-2 w-full bg-gray-200 rounded-full mb-8 overflow-hidden">
            <View style={{ width: `${progress * 100}%` }} className="h-2 bg-indigo-600 rounded-full" />
          </View>
          <Text className="text-[25px] font-bold mb-1 text-center">
            Select a language to learn
          </Text>
          <Text className="text-[16px] text-center mb-6 text-gray-500">
            Choose one to begin—more can come later!
          </Text>
          <ScrollView className="max-h-[550px]" showsVerticalScrollIndicator={false}>
            {LEARN_LANGUAGES.map(lang => (
              <TouchableOpacity
                key={lang.code}
                className={`flex-row items-center border rounded-xl px-4 py-3 mb-3 ${learnLang === lang.code ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
                onPress={() => setLearnLang(lang.code)}
              >
                <Image source={{ uri: lang.flag }} className="w-7 h-7 mr-3" />
                <Text className="text-[17px]">{lang.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <TouchableOpacity
          className="bg-indigo-600 py-4 w-full rounded-full mt-2 mb-10"
          disabled={!learnLang}
          onPress={() => setStep(2)}
        >
          <Text className="text-white text-[18px] font-bold text-center">
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Step 2: Proficiency level
  if (step === 2) {
    return (
      <View className="flex-1 bg-white px-6 justify-between pb-10" style={{ marginTop: Platform.OS === 'ios' ? 80 : 0 }}>
        <View style={{ marginTop: Platform.OS === 'android' ? 5 : 0 }}>
          <View className="h-2 w-full bg-gray-200 rounded-full mb-8 overflow-hidden">
            <View style={{ width: `${progress * 100}%` }} className="h-2 bg-indigo-600 rounded-full" />
          </View>
          <Text className="text-[25px] font-bold mb-1 text-center">
            Select your proficiency level
          </Text>
          <Text className="text-[16px] text-center mb-6 text-gray-500">
            You can always change it later in settings.
          </Text>
          {LEVELS.map((lvl: string) => (
            <TouchableOpacity
              key={lvl}
              className={`border rounded-xl px-4 py-3 mb-3 ${level === lvl ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
              onPress={() => setLevel(lvl)}
            >
              <Text className="text-[17px]">{lvl}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity
          className="bg-indigo-600 py-4 w-full rounded-full mt-2 mb-10"
          disabled={!level}
          onPress={() => setStep(3)}
        >
          <Text className="text-white text-[18px] font-bold text-center">
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Step 3: Confirmation
  return (
    <View className="flex-1 bg-white px-6 justify-between pb-10 items-center" style={{ marginTop: Platform.OS === 'ios' ? 80 : 0 }}>
      <View className="w-full items-center" style={{ marginTop: Platform.OS === 'android' ? 5 : 0 }}>
        <View className="h-2 w-full bg-gray-200 rounded-full mb-8 overflow-hidden">
          <View style={{ width: `${progress * 100}%` }} className="h-2 bg-indigo-600 rounded-full" />
        </View>
        <Text className="text-[22px] font-bold mb-3 text-center" style={{ marginTop: Platform.OS === 'android' ? 40 : 0 }}>
          Great! You're in the right place
        </Text>
        <Text className="text-[15px] text-center mb-6 text-gray-500">
          Let us show you why Readily is the perfect fit for you.
        </Text>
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
        disabled={addCourseMutation.isPending}
        onPress={async () => {
          setError(null);
          try {
            if (!user?.id) throw new Error('No user logged in');
            
            const levelIndex = LEVELS.findIndex((lvl: string) => lvl === level); // A1=0, ..., C2=5
            
            await addCourseMutation.mutateAsync({
              uid: user.id,
              learn_lang: learnLang,
              level: levelIndex,
            });
            
            // Track successful course selection
            posthog.capture('course_selected', {
              native_language: nativeLang,
              learn_language: learnLang,
              level: level,
              level_index: levelIndex
            });

            // Update user properties with language preferences
            posthog.identify(user.id, {
              native_language: nativeLang,
              learning_language: learnLang,
              proficiency_level: level,
              level_index: levelIndex,
              course_completed: true,
            });
            
            router.replace('/(onboarding)/featureDemo');
          } catch (err: any) {
            setError(err.message || 'Failed to save course');
          }
        }}
      >
        <Text className="text-white text-[18px] font-bold text-center">
          {addCourseMutation.isPending ? 'Saving...' : "I'm listening!"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
