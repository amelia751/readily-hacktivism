import { initializeOneSignal } from '@/lib/oneSignal';
import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export default function EnableReminders() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  const handleAllowNotifications = async () => {
    try {
      setIsLoading(true);
      
      // Initialize OneSignal and request permissions, wait for completion
      await initializeOneSignal();
      
      // Save that user has interacted with notifications (either allowed or denied)
      queryClient.setQueryData(['notificationPreference'], { 
        hasInteracted: true, 
        timestamp: Date.now() 
      });
      
      // Redirect to home after permissions are handled
      router.replace('/(tabs)/');
    } catch (error) {
      // console.error('Failed to enable notifications:', error);
      // Still save that user has interacted
      queryClient.setQueryData(['notificationPreference'], { 
        hasInteracted: true, 
        timestamp: Date.now() 
      });
      // Still redirect even if there's an error
      router.replace('/(tabs)/');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMaybeLater = () => {
    // "Maybe Later" should be treated as "No" for Apple Review compliance
    // This explicitly denies notification permissions by not requesting them
    // and proceeds to the app, making notifications truly optional
    
    // Save that user chose "Maybe Later" to prevent future prompts
    queryClient.setQueryData(['notificationPreference'], { 
      hasInteracted: true, 
      choice: 'later',
      timestamp: Date.now() 
    });
    
    router.replace('/(tabs)/');
  };

  return (
    <View className="flex-1 bg-white px-6 pt-20 pb-8 justify-between">
      {/* Illustration */}
      <View className="items-center">
        <LottieView
          source={require('@/assets/lottie/notification-alert.json')}
          autoPlay
          loop
          style={{ width: 250, height: 250 }}
        />
      </View>
      {/* Title & Subtitle */}
      <View className="items-center mb-8">
        <Text className="text-[25px] font-bold text-center mb-2">Enable reminders</Text>
        <Text className="text-center text-[16px] text-gray-700">They help you get the most from these features:</Text>
      </View>
      {/* Features List */}
      <View className="mb-10 ml-3">
        <View className="flex-row items-center mb-6 gap-4">
          <View className="w-[70px] h-[70px] rounded-xl items-center justify-center" style={{ backgroundColor: '#EABDEA' }}>
            <Image source={require('../../assets/icons/habits.png')} style={{ width: 55, height: 55 }} />
          </View>
          <Text className="text-xl font-light">Habits</Text>
        </View>
        <View className="flex-row items-center mb-6 gap-4">
          <View className="w-[70px] h-[70px] rounded-xl items-center justify-center" style={{ backgroundColor: '#B1E3E9' }}>
            <Image source={require('../../assets/icons/dms.png')} style={{ width: 45, height: 45 }} />
          </View>
          <Text className="text-xl font-light">DMs</Text>
        </View>
        <View className="flex-row items-center mb-6 gap-4">
          <View className="w-[70px] h-[70px] rounded-xl items-center justify-center" style={{ backgroundColor: '#FFF9C0' }}>
            <Image source={require('../../assets/icons/challenges.png')} style={{ width: 45, height: 45 }} />
          </View>
          <Text className="text-xl font-light">Challenges</Text>
        </View>
      </View>
      {/* Allow Button */}
      <View>
        <TouchableOpacity 
          className={`bg-[#5C4CE2] rounded-full py-4 mb-4 ${isLoading ? 'opacity-70' : ''}`}
          onPress={handleAllowNotifications}
          disabled={isLoading}
        >
          <Text className="text-white text-center text-lg font-semibold">
            {isLoading ? 'Enabling...' : 'Allow'}
          </Text>
        </TouchableOpacity>
        {/* Maybe Later */}
        <TouchableOpacity onPress={handleMaybeLater} disabled={isLoading}>
          <Text className={`text-center text-gray-500 text-base font-medium mb-10 ${isLoading ? 'opacity-50' : ''}`}>
            Maybe Later
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
} 