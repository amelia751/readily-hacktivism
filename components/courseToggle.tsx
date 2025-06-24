import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { Dimensions, Image, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { LEARN_LANGUAGES } from '../constants/learnLanguages';
import { getCurrentUser, getUserCourses } from '../lib/appwrite';
import { Course, fetchCourse, switchCourse, SwitchCourseArgs } from '../lib/queries';
import { useModalStore } from '../store/useModalStore';
import AddCourseModal from './AddCourseModal';

export function CourseToggle() {
  const queryClient = useQueryClient();
  const { data: courseRaw, isLoading: loading } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course: Course = courseRaw || {};
  const switchCourseMutation = useMutation({
    mutationFn: switchCourse,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['course'] }),
  });
  const current_learn = course.current_learn || '';
  const [showFlags, setShowFlags] = useState(false);
  const [courseFlags, setCourseFlags] = useState<{ code: string; flag: string; label: string }[]>([]);
  const [headerHeight, setHeaderHeight] = useState(0);
  const showAddCourse = useModalStore((s) => s.showAddCourse);
  const setShowAddCourse = useModalStore((s) => s.setShowAddCourse);

  // Fetch courses at mount or if current_learn is missing
  useEffect(() => {
    if (!current_learn && !loading) {
      queryClient.invalidateQueries({ queryKey: ['course'] });
    }
  }, [current_learn, loading, queryClient]);

  // Always compute courseFlags when flag row opens or when current_learn changes
  useEffect(() => {
    if (!showFlags) return;
    let cancelled = false;
    (async () => {
      try {
        const user = await getCurrentUser();
        if (!user || !user.$id) throw new Error('No user');
        const courses = await getUserCourses(user.$id);
        const allCodes = courses.map((c: any) => c.learnLang).filter(Boolean);
        const uniqueCodes = Array.from(new Set(allCodes));
        const current = current_learn;
        const ordered = [current, ...uniqueCodes.filter(code => code !== current)];
        const flags = ordered.map(code => {
          const lang = LEARN_LANGUAGES.find(l => l.code === code);
          return lang ? { code, flag: lang.flag, label: lang.label } : null;
        }).filter(Boolean) as { code: string; flag: string; label: string }[];
        if (!cancelled) setCourseFlags(flags);
      } catch (e) {
        if (!cancelled) setCourseFlags([]);
      }
    })();
    return () => { cancelled = true; };
  }, [showFlags, current_learn]);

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
      await switchCourseMutation.mutateAsync({ code: f.code } as SwitchCourseArgs);
    } catch (e) {
      // handle error
    }
  };

  const { width: deviceWidth } = Dimensions.get('window');
  const onHeaderLayout = (e: any) => {
    setHeaderHeight(e.nativeEvent.layout.height);
  };

  const flag = current_learn
    ? LEARN_LANGUAGES.find(l => l.code === current_learn)?.flag ?? null
    : null;

  return (
    <>
      <View
        className="flex-1 items-center justify-center"
        onLayout={onHeaderLayout}
      >
        <TouchableOpacity onPress={handleFlagPress}>
          {flag && <Image source={{ uri: flag }} className="w-9 h-9" />}
        </TouchableOpacity>
      </View>
      {showFlags && (
        <>
          <Pressable
            className="absolute left-0 right-0 top-0 bottom-0 z-50"
            style={{ top: headerHeight, width: deviceWidth }}
            onPress={() => setShowFlags(false)}
          >
            <View className="flex-1" />
          </Pressable>
          <View
            className="absolute left-0 right-0 z-50 mt-8 bg-white py-2 px-2 flex-row items-center border-b border-t border-gray-200"
            style={{ top: headerHeight, width: deviceWidth }}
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
              <TouchableOpacity className="items-center ml-7 opacity-60" onPress={() => setShowAddCourse(true)}>
                <View className="w-11 h-11 rounded-full items-center justify-center border-2 border-gray-400 ">
                  <Text className="text-3xl text-gray-400 mb-1">+</Text>
                </View>
                <Text className="text-xs mt-1 text-center w-20 text-gray-400">Course</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </>
      )}
      <AddCourseModal
        visible={showAddCourse}
        onClose={() => setShowAddCourse(false)}
        onCourseAdded={() => setShowAddCourse(false)}
      />
    </>
  );
}

export default CourseToggle; 