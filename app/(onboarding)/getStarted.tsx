import i18n from '@/i18n';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dimensions, SafeAreaView, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function GetStarted() {
  const router = useRouter();
  const [i18nReady, setI18nReady] = useState(false);
  const { t } = useTranslation();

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

  // Fallback function for translations when i18n is not ready
  const safeTrans = (key: string, fallback?: string) => {
    if (!i18nReady) {
      return fallback || key;
    }
    return t(key);
  };

  return (
    <SafeAreaView className="flex-1 justify-between items-center bg-white pt-16 pb-10">
      {/* Tagline */}
      <View className="w-full items-center mt-20">
        <Text className="text-[27px] font-bold mb-2 text-center">
          {safeTrans("We're so glad you chose us", "We're so glad you chose us")}
        </Text>
        <Text className="text-[16px] mb-2 text-center">
          {safeTrans("You're one step closer to fluency!", "You're one step closer to fluency!")}
        </Text>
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
        onPress={() => router.replace('/(onboarding)/ageVerification')}
      >
        <Text className="text-white text-[20px] font-bold text-center">
          {safeTrans("Let's do this!", "Let's do this!")}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
} 