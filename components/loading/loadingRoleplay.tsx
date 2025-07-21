import LottieView from 'lottie-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

// Random loading animations to make it less boring
const getRandomLoadingAnimation = () => {
  const animations = [
    require('@/assets/lottie/shopping-fun.json'),
    require('@/assets/lottie/skateboard-skating.json'),
    require('@/assets/lottie/shopping.json'),
    require('@/assets/lottie/dog-walking.json'),
    require('@/assets/lottie/city-car.json'),
    require('@/assets/lottie/biking.json'),
  ];
  return animations[Math.floor(Math.random() * animations.length)];
};

interface LoadingRoleplayProps {
  visible?: boolean;
}

export default function LoadingRoleplay({ visible = true }: LoadingRoleplayProps) {
  const [randomAnimation] = useState(() => getRandomLoadingAnimation());
  
  if (!visible) return null;

  return (
    <View className="flex-1 bg-white justify-center items-center px-8">
      {/* Main Loading Animation */}
      <View className="mb-8">
        <LottieView
          source={randomAnimation}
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