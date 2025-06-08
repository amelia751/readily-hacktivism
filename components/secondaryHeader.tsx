import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Course, fetchCourse } from '../lib/queries';

interface SecondaryHeaderProps {
  icon: any; // require() or { uri }
  label: string;
  onBackPress?: () => void;
  onMenuPress?: () => void;
}

const SecondaryHeader: React.FC<SecondaryHeaderProps> = ({
  icon,
  label,
  onBackPress,
  onMenuPress,
}) => {
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course: Course = courseRaw || {};
  const current_learn = course.current_learn || '';
  const currentLang = LEARN_LANGUAGES.find(l => l.code === current_learn);

  return (
    <SafeAreaView edges={["top"]} className="bg-white">
      <View className="flex-row items-center justify-between px-4 pt-0 pb-2 bg-white">
        <TouchableOpacity className="w-10 h-10 rounded-full bg-[#F6F8FB] items-center justify-center" onPress={onBackPress}>
          <Ionicons name="chevron-back" size={25} color="#222" />
        </TouchableOpacity>
        <View className="flex-row items-center flex-1 justify-center mr-2">
          {currentLang && (
            <Image source={{ uri: currentLang.flag }} className="w-8 h-8 mr-3 rounded-full" resizeMode="contain" />
          )}
          <Text className="text-[18px] font-semibold text-[#393B3C]">{label}</Text>
        </View>
        <TouchableOpacity className="w-12 h-12 items-center justify-center" onPress={onMenuPress}>
          <Ionicons name="menu" size={30} color="#393B3C" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default SecondaryHeader; 