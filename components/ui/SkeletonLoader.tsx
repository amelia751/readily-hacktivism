import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

const AnimatedSkeleton = ({ width, height, style }: { width: number | string, height: number, style?: any }) => {
  const shimmerValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    
    shimmerAnimation.start();
    
    return () => shimmerAnimation.stop();
  }, [shimmerValue]);

  const opacity = shimmerValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          backgroundColor: '#E5E7EB',
          borderRadius: 8,
          opacity,
        },
        style,
      ]}
    />
  );
};

export const SubscriptionSkeleton = () => {
  return (
    <View className="flex-1 bg-white px-6 pt-10 pb-10 justify-between">
      {/* Close Button Skeleton */}
      <View className="absolute right-5 top-16 z-10">
        <AnimatedSkeleton width={48} height={48} style={{ borderRadius: 24 }} />
      </View>
      
      {/* Title & Subtitle Skeleton */}
      <View className="items-center mt-20">
        <AnimatedSkeleton width={280} height={32} style={{ marginBottom: 8 }} />
        <AnimatedSkeleton width={320} height={20} style={{ marginBottom: 16 }} />
        <AnimatedSkeleton width={240} height={20} />
      </View>
      
      {/* Illustration Skeleton */}
      <View className="items-center -mb-8">
        <AnimatedSkeleton width={300} height={300} style={{ borderRadius: 150 }} />
      </View>
      
      {/* Plan Cards Skeleton */}
      <View className="mb-4">
        {/* Annual Plan Skeleton */}
        <View className="border-2 border-gray-200 rounded-xl p-4 mb-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <View className="flex-row items-center mb-2">
                <AnimatedSkeleton width={80} height={24} style={{ marginRight: 8 }} />
                <AnimatedSkeleton width={60} height={20} style={{ borderRadius: 10 }} />
              </View>
              <AnimatedSkeleton width={120} height={20} />
            </View>
          </View>
        </View>
        
        {/* Monthly Plan Skeleton */}
        <View className="border-2 border-gray-200 rounded-xl p-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <AnimatedSkeleton width={80} height={24} style={{ marginBottom: 8 }} />
              <AnimatedSkeleton width={120} height={20} />
            </View>
          </View>
        </View>
      </View>
      
      {/* Subscribe Button Skeleton */}
      <AnimatedSkeleton width="100%" height={56} style={{ borderRadius: 28, marginTop: 16, marginBottom: 8 }} />
      
      {/* Restore Purchases Skeleton */}
      <View className="items-center">
        <AnimatedSkeleton width={150} height={20} />
      </View>
    </View>
  );
};

export const FreeTrialSkeleton = () => {
  return (
    <View className="flex-1 bg-white px-6 pt-10 pb-10 justify-between">
      {/* Close Button Skeleton */}
      <View className="absolute right-5 top-16 z-10">
        <AnimatedSkeleton width={48} height={48} style={{ borderRadius: 24 }} />
      </View>
      
      {/* Title & Subtitle Skeleton */}
      <View className="items-center mt-20">
        <AnimatedSkeleton width={250} height={32} style={{ marginBottom: 8 }} />
        <AnimatedSkeleton width={300} height={20} style={{ marginBottom: 16 }} />
        <AnimatedSkeleton width={280} height={20} />
      </View>
      
      {/* Illustration Skeleton */}
      <View className="items-center -mb-8">
        <AnimatedSkeleton width={300} height={300} style={{ borderRadius: 150 }} />
      </View>
      
      {/* Plan Cards Skeleton */}
      <View className="mb-4">
        <View className="border-2 border-gray-200 rounded-xl p-4 mb-3">
          <View>
            <View className="flex-row items-center mb-2">
              <AnimatedSkeleton width={80} height={24} style={{ marginRight: 8 }} />
              <AnimatedSkeleton width={60} height={20} style={{ borderRadius: 10 }} />
            </View>
            <AnimatedSkeleton width={200} height={20} />
          </View>
        </View>
        
        <View className="border-2 border-gray-200 rounded-xl p-4">
          <View>
            <AnimatedSkeleton width={80} height={24} style={{ marginBottom: 8 }} />
            <AnimatedSkeleton width={200} height={20} />
          </View>
        </View>
      </View>
      
      {/* Continue Button Skeleton */}
      <AnimatedSkeleton width="100%" height={56} style={{ borderRadius: 28, marginTop: 16, marginBottom: 40 }} />
    </View>
  );
};

export default AnimatedSkeleton; 