import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { useAddCourse, useUser, useUserCourses } from '@/lib/queries';
import { t } from 'i18next';
import React, { useEffect, useState } from 'react';
import { Alert, Image, Modal, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const LEVELS = [
  "A1: I'm new to the language.",
  "A2: I know some common words.",
  "B1: I can have basic conversations.",
  "B2: I can talk about various topics.",
  "C1: I can discuss most topics.",
  "C2: I can express myself fluently.",
];

export default function AddCourseModal({
  visible,
  onClose,
  onCourseAdded,
}: {
  visible: boolean;
  onClose: () => void;
  onCourseAdded?: () => void;
}) {
  const [step, setStep] = useState(1);
  const [learnLang, setLearnLang] = useState('');
  const [level, setLevel] = useState('');
  const [availableLanguages, setAvailableLanguages] = useState(LEARN_LANGUAGES);

  // React Query hooks
  const { data: user, isLoading: userLoading } = useUser();
  const { data: userCourses = [], isLoading: coursesLoading } = useUserCourses(user?.id);
  const addCourseMutation = useAddCourse();

  // Filter available languages based on existing courses
  useEffect(() => {
    if (userCourses && userCourses.length > 0) {
      const existingLanguageCodes = userCourses.map((course: any) => course.learn_lang);
      const filteredLanguages = LEARN_LANGUAGES.filter(
        lang => !existingLanguageCodes.includes(lang.code)
      );
      setAvailableLanguages(filteredLanguages);
    } else {
      setAvailableLanguages(LEARN_LANGUAGES);
    }
  }, [userCourses]);

  // Reset form when modal opens
  useEffect(() => {
    if (visible) {
      setStep(1);
      setLearnLang('');
      setLevel('');
    }
  }, [visible]);

  const handleAddCourse = async () => {
    if (!user?.id || !learnLang || !level) {
      Alert.alert('Error', 'Missing required information');
      return;
    }

    try {
      await addCourseMutation.mutateAsync({
        uid: user.id,
        learn_lang: learnLang,
        level: LEVELS.indexOf(level),
      });
      
      if (onCourseAdded) onCourseAdded();
      onClose();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save course');
    }
  };

  // Step 1: Select language to learn
  if (step === 1) {
    return (
      <Modal visible={visible} animationType="slide" transparent>
        <View className="flex-1 bg-white px-6 justify-between pb-10 pt-20">
          {/* X Button */}
          <TouchableOpacity className="absolute right-5 top-16 z-10" onPress={onClose}>
            <View className="w-12 h-12 rounded-full bg-[#F4F7FD] items-center justify-center">
              <Text className="text-4xl text-black font-light">×</Text>
            </View>
          </TouchableOpacity>
          <View>
            <Text className="text-[25px] font-bold mt-10 mb-10 text-center">{t('Select a language to learn')}</Text>
            {userLoading || coursesLoading ? (
              <View className="flex-1 justify-center items-center">
                <Text className="text-gray-500">Loading available languages...</Text>
              </View>
            ) : availableLanguages.length === 0 ? (
              <View className="flex-1 justify-center items-center">
                <Text className="text-gray-500 text-center">
                  You already have courses for all available languages!
                </Text>
              </View>
            ) : (
              <ScrollView className="max-h-[580px]" showsVerticalScrollIndicator={false}>
                {availableLanguages.map(lang => (
                  <TouchableOpacity
                    key={lang.code}
                    className={`flex-row items-center border rounded-xl px-4 py-3 mb-3 ${learnLang === lang.code ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
                    onPress={() => setLearnLang(lang.code)}
                  >
                    <Image source={{ uri: lang.flag }} className="w-7 h-7 mr-3" />
                    <Text className="text-[17px]">{t(lang.label)}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
          <TouchableOpacity
            className="bg-indigo-600 py-4 w-full rounded-full mt-2 mb-10"
            disabled={!learnLang || userLoading || coursesLoading || availableLanguages.length === 0}
            onPress={() => setStep(2)}
          >
            <Text className="text-white text-[18px] font-bold text-center">
              {userLoading || coursesLoading ? 'Loading...' : t('Continue')}
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  // Step 2: Select proficiency level
  if (step === 2) {
    return (
      <Modal visible={visible} animationType="slide" transparent>
        <SafeAreaView className="flex-1 bg-white justify-between pb-10 pt-20">
          {/* X Button */}
          <TouchableOpacity className="absolute right-5 top-16 z-10" onPress={onClose}>
            <View className="w-12 h-12 rounded-full bg-[#F4F7FD] items-center justify-center">
              <Text className="text-4xl text-black font-light">×</Text>
            </View>
          </TouchableOpacity>
          <View className="px-6">
            <Text className="text-[25px] font-bold mb-10 mt-16 text-center">{t('Select your proficiency level')}</Text>
            {LEVELS.map((lvl) => (
              <TouchableOpacity
                key={lvl}
                className={`border rounded-xl px-4 py-3 mb-3 ${level === lvl ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
                onPress={() => setLevel(lvl)}
              >
                <Text className="text-[17px]">{t(lvl)}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View className="px-6">
            <TouchableOpacity
              className="bg-indigo-600 py-4 w-full rounded-full mt-2 mb-10"
              disabled={!level || addCourseMutation.isPending || !user?.id}
              onPress={handleAddCourse}
            >
              <Text className="text-white text-[18px] font-bold text-center">
                {addCourseMutation.isPending ? t('Saving...') : t('Continue')}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    );
  }

  return null;
}
