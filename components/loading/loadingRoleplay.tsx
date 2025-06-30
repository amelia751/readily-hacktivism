import LottieView from 'lottie-react-native';
import React from 'react';
import { Text, View } from 'react-native';

interface LoadingRoleplayProps {
  visible?: boolean;
}

export default function LoadingRoleplay({ visible = true }: LoadingRoleplayProps) {
  if (!visible) return null;

  return (
    <View className="flex-1 bg-white justify-center items-center px-8">
      {/* Main Loading Animation */}
      <View className="mb-8">
        <LottieView
          source={require('@/assets/lottie/skateboard-skating.json')}
          autoPlay
          loop
          style={{ width: 200, height: 200 }}
        />
      </View>

      {/* Loading Information */}
      <View className="items-center">
        <Text className="text-2xl font-bold text-gray-800 mb-2 text-center font-['Inter-Bold']">
          Starting Roleplay
        </Text>
        <Text className="text-base text-gray-600 text-center max-w-xs font-['Inter-Regular']">
          Your AI partner is getting into character...
        </Text>
      </View>
    </View>
  );
} 