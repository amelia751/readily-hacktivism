import React, { useEffect, useState } from 'react';
import { Image, Modal, Platform, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { LEARN_LANGUAGES } from '../constants/learnLanguages';
import { useCourse, useSwitchCourse, useUser, useUserCourses } from '../lib/queries';
import { useModalStore } from '../store/useModalStore';
import AddCourseModal from './AddCourseModal';

export function CourseToggle() {
  // React Query hooks
  const { data: course = {}, isLoading: loading } = useCourse();
  const { data: user } = useUser();
  const { data: userCourses = [] } = useUserCourses(user?.id);
  const switchCourseMutation = useSwitchCourse();
  
  const current_learn = course.current_learn || '';
  const [showFlags, setShowFlags] = useState(false);
  const [courseFlags, setCourseFlags] = useState<{ code: string; flag: string; label: string }[]>([]);
  const showAddCourse = useModalStore((s) => s.showAddCourse);
  const setShowAddCourse = useModalStore((s) => s.setShowAddCourse);

  // Compute courseFlags when flag row opens or when courses/current_learn changes
  useEffect(() => {
    if (!showFlags) return;
    
    try {
      const allCodes = userCourses.map((c: any) => c.learn_lang).filter(Boolean);
      const uniqueCodes = Array.from(new Set(allCodes));
      const current = current_learn;
      const ordered = [current, ...uniqueCodes.filter(code => code !== current)];
      const flags = ordered.map(code => {
        const lang = LEARN_LANGUAGES.find(l => l.code === code);
        return lang ? { code, flag: lang.flag, label: lang.label } : null;
      }).filter(Boolean) as { code: string; flag: string; label: string }[];
      setCourseFlags(flags);
    } catch (e) {
      setCourseFlags([]);
    }
  }, [showFlags, current_learn, userCourses]);

  const handleFlagPress = () => {
    setShowFlags((prev) => !prev);
  };

  const handleFlagSelect = async (f: { code: string; flag: string; label: string }) => {
    if (f.code === current_learn) {
      setShowFlags(false);
      return;
    }
    setShowFlags(false);
    try {
      await switchCourseMutation.mutateAsync({ code: f.code });
    } catch (e) {
      console.error('Failed to switch course:', e);
    }
  };

  const flag = current_learn
    ? LEARN_LANGUAGES.find(l => l.code === current_learn)?.flag ?? null
    : null;

  return (
    <>
      <View className="flex-1 items-center justify-center">
        <TouchableOpacity onPress={handleFlagPress}>
          {flag && <Image source={{ uri: flag }} className="w-9 h-9" />}
        </TouchableOpacity>
      </View>

      {/* Language Dropdown Modal */}
      <Modal
        visible={showFlags}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFlags(false)}
      >
        <Pressable
          className="flex-1"
          style={{ backgroundColor: 'transparent' }}
          onPress={() => setShowFlags(false)}
        >
          <View
            className="absolute left-0 right-0 bg-white py-4 px-2 flex-row items-center border-t border-b border-gray-200"
            style={{ top: Platform.OS === 'android' ? 60 : 105 }} // Position below header
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {courseFlags.map(f => (
                <TouchableOpacity
                  key={f.code}
                  className="items-center ml-7"
                  onPress={() => handleFlagSelect(f)}
                >
                  <View className={`w-11 h-11 rounded-full items-center justify-center ${f.code === current_learn ? 'p-1 border-2 border-indigo-600' : ''}`}>
                    <Image
                      source={{ uri: f.flag }}
                      className="w-9 h-9 rounded-full"
                    />
                  </View>
                  <Text className="text-xs mt-1 text-center w-20" numberOfLines={2}>{f.label}</Text>
                </TouchableOpacity>
              ))}
              {/* Add Course button */}
              <TouchableOpacity className="items-center ml-7 opacity-60" onPress={() => {
                setShowFlags(false);
                setShowAddCourse(true);
              }}>
                <View className="w-11 h-11 rounded-full items-center justify-center border-2 border-gray-400 ">
                  <Text className="text-3xl text-gray-400 mb-1">+</Text>
                </View>
                <Text className="text-xs mt-1 text-center w-20 text-gray-400">Course</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      <AddCourseModal
        visible={showAddCourse}
        onClose={() => setShowAddCourse(false)}
        onCourseAdded={() => setShowAddCourse(false)}
      />
    </>
  );
}

export default CourseToggle; 