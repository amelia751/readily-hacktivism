import { useEffect, useState } from 'react';
import { Image, Modal, Platform, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { LEARN_LANGUAGES } from '../constants/learnLanguages';
import useRevenueCat from '../hooks/useRevenueCat';
import { useCourse, useSwitchCourse, useUser, useUserCourses } from '../lib/queries';
import { useModalStore } from '../store/useModalStore';
import AddCourseModal from './AddCourseModal';
import PremiumUpgradeModal from './ui/PremiumUpgradeModal';

export function CourseToggle() {
  // React Query hooks
  const { data: course = {}, isLoading: loading } = useCourse();
  const { data: user } = useUser();
  const { data: userCourses = [] } = useUserCourses(user?.id);
  const switchCourseMutation = useSwitchCourse();
  
  // RevenueCat hook for premium status
  const { isPremiumMember, isLoaded: revenueLoaded } = useRevenueCat();
  
  const current_learn = course.current_learn || '';
  const [showFlags, setShowFlags] = useState(false);
  const [courseFlags, setCourseFlags] = useState<{ code: string; flag: string; label: string }[]>([]);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  
  const showAddCourse = useModalStore((s) => s.showAddCourse);
  const setShowAddCourse = useModalStore((s) => s.setShowAddCourse);

  // Check if user should have restricted access to multiple courses
  const hasMultipleCoursesButNotPremium = userCourses.length > 1 && !isPremiumMember && revenueLoaded;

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

    // Check if user is trying to switch to a restricted course
    if (hasMultipleCoursesButNotPremium) {
      setShowFlags(false);
      setShowPremiumModal(true);
      return;
    }

    setShowFlags(false);
    try {
      await switchCourseMutation.mutateAsync({ code: f.code });
    } catch (e) {
      console.error('Failed to switch course:', e);
    }
  };

  const handleAddCoursePress = () => {
    setShowFlags(false);
    
    // Check if user is premium or only has 1 language
    if (!isPremiumMember && revenueLoaded && userCourses.length >= 1) {
      setShowPremiumModal(true);
    } else {
      setShowAddCourse(true);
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
              {courseFlags.map(f => {
                const isCurrentCourse = f.code === current_learn;
                const isLocked = hasMultipleCoursesButNotPremium && !isCurrentCourse;
                
                return (
                <TouchableOpacity
                  key={f.code}
                  className="items-center ml-7"
                  onPress={() => handleFlagSelect(f)}
                >
                    <View className={`w-11 h-11 rounded-full items-center justify-center relative ${
                      isCurrentCourse ? 'p-1 border-2 border-indigo-600' : ''
                    }`}>
                    <Image
                      source={{ uri: f.flag }}
                      className="w-9 h-9 rounded-full"
                        style={{ opacity: isLocked ? 0.4 : 1 }}
                      />
                      {/* Lock icon overlay for restricted courses */}
                      {isLocked && (
                        <View className="absolute inset-0 rounded-full bg-black/30 items-center justify-center">
                          <Text className="text-white text-sm">🔒</Text>
                        </View>
                      )}
                  </View>
                    <Text 
                      className={`text-xs mt-1 text-center w-20 ${isLocked ? 'text-gray-400' : 'text-black'}`} 
                      numberOfLines={2}
                    >
                      {f.label}
                    </Text>
                </TouchableOpacity>
                );
              })}
              {/* Add Course button */}
              <TouchableOpacity 
                className="items-center ml-7 opacity-60" 
                onPress={handleAddCoursePress}
              >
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

      <PremiumUpgradeModal
        visible={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        title="Upgrade to Premium"
        message={hasMultipleCoursesButNotPremium 
          ? "You need Premium to access your other languages. Upgrade now to unlock all your courses!"
          : "You need to upgrade to premium to access multiple languages. Premium members can learn unlimited languages simultaneously!"
        }
      />
    </>
  );
}

export default CourseToggle; 