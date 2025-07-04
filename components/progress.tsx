import React, { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';

interface ProgressBarProps {
  progress: number; // 0 to 1
  height?: number;
  showLabel?: boolean;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  className?: string;
}

export default function ProgressBar({
  progress,
  height = 4,
  showLabel = false,
  variant = 'primary',
  className = '',
}: ProgressBarProps) {
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(progressAnim, {
      toValue: progress,
      tension: 40,
      friction: 7,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const getVariantColor = () => {
    switch (variant) {
      case 'secondary':
        return 'bg-gray-600';
      case 'success':
        return 'bg-green-600';
      case 'warning':
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-600';
      default:
        return 'bg-blue-600';
    }
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View className={`w-full ${className}`}>
      {showLabel && (
        <Text className="text-sm text-gray-600 mb-1">
          {Math.round(progress * 100)}%
        </Text>
      )}
      <View className="w-full bg-gray-200 rounded-full overflow-hidden" style={{ height }}>
        <Animated.View
          className={`h-full rounded-full ${getVariantColor()}`}
          style={{ width: progressWidth }}
        />
      </View>
    </View>
  );
} 