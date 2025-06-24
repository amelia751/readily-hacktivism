import { config } from '@/lib/appwrite';
import React from 'react';
import { Text, View } from 'react-native';
import SmartDictionary from '../../components/smartDictionary';

export default function TestScreen() {
  return (
    <View className="flex-1 justify-center items-center bg-white">
      <SmartDictionary word="" />
      <Text testID="platform-name">Appwrite Platform: {config.platform}</Text>
    </View>
  );
}

