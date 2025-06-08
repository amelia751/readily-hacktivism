import Drawer from '@/components/drawer';
import SecondaryHeader from '@/components/secondaryHeader';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

const Roleplay = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const router = useRouter();
  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/roleplay.png')}
        label="Roleplay"
        onBackPress={() => router.back()}
        onMenuPress={() => setDrawerVisible(true)}
      />
      <View className="flex-1 justify-center items-center">
        <Text>Roleplay</Text>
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

export default Roleplay;