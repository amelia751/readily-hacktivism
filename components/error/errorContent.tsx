import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';

interface ErrorContentProps {
  onRegenerate: () => void;
}

const ErrorContent: React.FC<ErrorContentProps> = ({ onRegenerate }) => {
  return (
    <View className="flex-1 bg-gray-50 items-center justify-center px-8">
      {/* 404 Error Image */}
      <View className="mb-8">
        <Image 
          source={require('@/assets/images/404.png')} 
          style={{ width: 280, height: 280 }} 
          resizeMode="contain"
        />
      </View>

      {/* Error Message */}
      <Text className="text-3xl font-bold text-gray-800 mb-4 text-center">
        Oops! 404!
      </Text>
      
      <Text className="text-lg text-gray-600 text-center mb-12 max-w-sm leading-6">
        The content you tried to create appears to violate our community guidelines.
      </Text>

      {/* Regenerate Button */}
      <TouchableOpacity
        className="bg-indigo-600 rounded-full px-12 py-4 w-full max-w-sm"
        onPress={onRegenerate}
        activeOpacity={0.8}
      >
        <Text className="text-white text-center text-lg font-bold">
          Regenerate
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default ErrorContent; 