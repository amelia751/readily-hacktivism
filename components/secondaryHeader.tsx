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
        {/* Back Button */}
        <TouchableOpacity
          onPress={onBackPress}
          style={{
            backgroundColor: '#fff',
            borderRadius: 999,
            padding: 8,
            borderWidth: 1,
            borderColor: '#e5e7eb',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="chevron-back" size={22} color="#111827" />
        </TouchableOpacity>

        {/* Center: Feature Name */}
        <View className="flex-1 items-center">
          <Text className="text-[18px] font-semibold text-[#393B3C]">
            {label}
          </Text>
        </View>

        {/* Right: Course Toggle Flag */}
        <View className={Platform.OS === 'android' ? "mr-3" : "mr-1"}>
          <CourseToggle />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default SecondaryHeader; 