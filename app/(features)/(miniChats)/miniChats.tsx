import Drawer from '@/components/drawer';
import SecondaryHeader from '@/components/secondaryHeader';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useState } from 'react';
import { Image, View } from 'react-native';

const MiniChats = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const router = useRouter();
  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/mini-chats.png')}
        label="Mini Chats"
        onBackPress={() => router.back()}
        onMenuPress={() => setDrawerVisible(true)}
      />
      <View className="flex-1 justify-center items-center">
        <LottieView
          source={require('@/assets/lottie/organized-learning.json')}
          autoPlay
          loop
          style={{ width: 400, height: 400 }}
        />
        <Image source={{ uri: 'https://fra.cloud.appwrite.io/v1/storage/buckets/683e88d8003130926917/files/683e88f900273cf2108f/view?project=683784850030f1b5967d&mode=admin' }} style={{ width: 400, height: 400, resizeMode: 'contain' }} />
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

export default MiniChats;