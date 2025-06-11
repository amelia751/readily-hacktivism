import React from 'react';
import { View } from 'react-native';
import SmartDictionary from '../../components/smartDictionary';

export default function TestScreen() {
  return (
    <View className="flex-1 justify-center items-center bg-white">
      <SmartDictionary word="变成" />
    </View>
  );
}


