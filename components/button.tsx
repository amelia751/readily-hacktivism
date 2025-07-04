import React, { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, Text, View } from 'react-native';

interface ButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export default function Button({
  onPress,
  title,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon,
  className = '',
}: ButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      tension: 40,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 40,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return 'bg-gray-100 active:bg-gray-200';
      case 'outline':
        return 'bg-transparent border border-gray-300 active:bg-gray-50';
      default:
        return 'bg-blue-600 active:bg-blue-700';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-2 text-sm';
      case 'lg':
        return 'px-6 py-4 text-lg';
      default:
        return 'px-4 py-3 text-base';
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'secondary':
        return 'text-gray-900';
      case 'outline':
        return 'text-gray-700';
      default:
        return 'text-white';
    }
  };

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
        opacity: disabled ? 0.5 : 1,
        width: fullWidth ? '100%' : 'auto',
      }}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        className={`
          rounded-lg
          ${getVariantStyles()}
          ${getSizeStyles()}
          ${fullWidth ? 'w-full' : 'w-auto'}
          flex-row items-center justify-center
          ${className}
        `}
      >
        {loading ? (
          <ActivityIndicator
            color={variant === 'primary' ? 'white' : '#374151'}
            size="small"
          />
        ) : (
          <View className="flex-row items-center space-x-2">
            {icon && <View>{icon}</View>}
            <Text
              className={`
                font-semibold
                ${getTextColor()}
              `}
            >
              {title}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
} 