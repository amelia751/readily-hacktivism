import Drawer from '@/components/drawer';
import SecondaryHeader from '@/components/secondaryHeader';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

const Dialogues = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const router = useRouter();
  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/mini-chats.png')}
        label="Dialogues"
        onBackPress={() => router.back()}
        onMenuPress={() => setDrawerVisible(true)}
      />
      <View className="flex-1 justify-center items-center px-8">
        <LottieView
          source={require('@/assets/lottie/organized-learning.json')}
          autoPlay
          loop
          style={{ width: 280, height: 280 }}
        />
        <Text className="text-2xl font-bold text-gray-800 mb-4 text-center">
          Dialogues Coming Soon!
        </Text>
        <Text className="text-base text-gray-500 text-center leading-6">
          We're working hard to bring you interactive dialogues for immersive language practice. Stay tuned for this exciting feature!
        </Text>
      </View>
      <Drawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        onNavigate={() => setDrawerVisible(false)}
        username="@impossibleSunrise"
      />
    </View>
  );
};

export default Dialogues; 