import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Course, fetchCourse } from '../lib/queries';
import { CourseToggle } from './courseToggle';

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
        <TouchableOpacity
          onPress={onBackPress}
          style={{
            backgroundColor: '#fff',
            borderRadius: 999,
            padding: 8,
            borderWidth: 1,
            borderColor: '#e5e7eb',
            shadowColor: '#000',
            shadowOpacity: 0.06,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 2 },
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="chevron-back" size={22} color="#111827" />
        </TouchableOpacity>
        <View className="flex-row items-center flex-1 justify-center -ml-14 mr-2">
          <CourseToggle />
          <Text 
            className={`text-[18px] font-semibold text-[#393B3C] ${Platform.OS === 'android' ? '-ml-24' : '-ml-28'}`}
          >
            {label}
          </Text>
        </View>
        <TouchableOpacity className="ml-24 w-12 h-12 items-center justify-center" onPress={onMenuPress}>
          <Ionicons name="menu" size={30} color="#393B3C" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default SecondaryHeader; 