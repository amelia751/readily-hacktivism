// import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
// import { getCurrentUser, saveUserCourseData } from '@/lib/appwrite';
// import { supabase } from '@/lib/supabaseClient';
// import { t } from 'i18next';
// import React, { useEffect, useState } from 'react';
// import { Alert, Image, Modal, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from 'react-native';


// // Add LEVELS array directly here, as in chooseCourse:
// const LEVELS = [
//  "A1: I'm new to the language.",
//  "A2: I know some common words.",
//  "B1: I can have basic conversations.",
//  "B2: I can talk about various topics.",
//  "C1: I can discuss most topics.",
//  "C2: I can express myself fluently.",
// ];


// export default function AddCourseModal({
//  visible,
//  onClose,
//  onCourseAdded, // <--- NEW PROP!
// }: {
//  visible: boolean;
//  onClose: () => void;
//  onCourseAdded?: () => void;
// }) {
//  const [step, setStep] = useState(1);
//  const [learnLang, setLearnLang] = useState('');
//  const [level, setLevel] = useState('');
//  const [loading, setLoading] = useState(false);
//  const [userId, setUserId] = useState<string>('');
//  const [currentInstruct, setCurrentInstruct] = useState('');


//  // Fetch userId from Appwrite and currentInstruct from Supabase
//  useEffect(() => {
//    async function fetchUserAndInstruct() {
//      const user = await getCurrentUser();
//      if (user && user.$id) {
//        setUserId(user.$id);
//        const { data } = await supabase
//          .from('users')
//          .select('current_instruct')
//          .eq('id', user.$id)
//          .single();
//        if (data) setCurrentInstruct(data.current_instruct);
//      }
//    }
//    if (visible) fetchUserAndInstruct();
//  }, [visible]);


//  // Step 1: Select language to learn
//  if (step === 1) {
//    return (
//      <Modal visible={visible} animationType="slide" transparent>
//        <View className="flex-1 bg-white px-6 justify-between pb-10 pt-20">
//          {/* X Button */}
//          <TouchableOpacity className="absolute right-5 top-16 z-10" onPress={onClose}>
//            <View className="w-12 h-12 rounded-full bg-[#F4F7FD] items-center justify-center">
//              <Text className="text-4xl text-black font-light">×</Text>
//            </View>
//          </TouchableOpacity>
//          <View>
//            <Text className="text-[25px] font-bold mt-10 mb-10 text-center">{t('Select a language to learn')}</Text>
//            <ScrollView className="max-h-[580px]" showsVerticalScrollIndicator={false}>
//              {LEARN_LANGUAGES.map(lang => (
//                <TouchableOpacity
//                  key={lang.code}
//                  className={`flex-row items-center border rounded-xl px-4 py-3 mb-3 ${learnLang === lang.code ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
//                  onPress={() => setLearnLang(lang.code)}
//                >
//                  <Image source={{ uri: lang.flag }} className="w-7 h-7 mr-3" />
//                  <Text className="text-[17px]">{t(lang.label)}</Text>
//                </TouchableOpacity>
//              ))}
//            </ScrollView>
//          </View>
//          <TouchableOpacity
//            className="bg-indigo-600 py-4 w-full rounded-full mt-2 mb-10"
//            disabled={!learnLang}
//            onPress={() => setStep(2)}
//          >
//            <Text className="text-white text-[18px] font-bold text-center">{t('Continue')}</Text>
//          </TouchableOpacity>
//        </View>
//      </Modal>
//    );
//  }


//  // Step 2: Select proficiency level
//  if (step === 2) {
//    return (
//      <Modal visible={visible} animationType="slide" transparent>
//        <SafeAreaView className="flex-1 bg-white justify-between pb-10 pt-20">
//          {/* X Button */}
//          <TouchableOpacity className="absolute right-5 top-16 z-10" onPress={onClose}>
//            <View className="w-12 h-12 rounded-full bg-[#F4F7FD] items-center justify-center">
//              <Text className="text-4xl text-black font-light">×</Text>
//            </View>
//          </TouchableOpacity>
//          <View className="px-6">
//            <Text className="text-[25px] font-bold mb-10 mt-16 text-center">{t('Select your proficiency level')}</Text>
//            {LEVELS.map((lvl) => (
//              <TouchableOpacity
//                key={lvl}
//                className={`border rounded-xl px-4 py-3 mb-3 ${level === lvl ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
//                onPress={() => setLevel(lvl)}
//              >
//                <Text className="text-[17px]">{t(lvl)}</Text>
//              </TouchableOpacity>
//            ))}
//          </View>
//          <View className="px-6">
//          <TouchableOpacity
//            className="bg-indigo-600 py-4 w-full rounded-full mt-2 mb-10"
//            disabled={!level || loading || !userId || !currentInstruct}
//            onPress={async () => {
//              setLoading(true);
//              try {
//                // Save course data (Appwrite)
//                await saveUserCourseData({
//                  uid: userId,
//                  instructLang: currentInstruct,
//                  learnLang: learnLang,
//                  level: LEVELS.indexOf(level),
//                });
//                // Update current_learn and current_level (Supabase)
//                const { error } = await supabase
//                  .from('users')
//                  .update({
//                    current_learn: learnLang,
//                    current_level: LEVELS.indexOf(level),
//                  })
//                  .eq('id', userId)
//                  .select();
//                if (error) throw new Error(error.message);


//                // Notify parent header to refetch courses
//                if (onCourseAdded) onCourseAdded();
//                onClose();
//                // router.replace('/') is NOT needed (Redux will update UI)
//              } catch (err: any) {
//                Alert.alert('Error', err.message || 'Failed to save course');
//              }
//              setLoading(false);
//            }}
//          >
//            <Text className="text-white text-[18px] font-bold text-center">{loading ? t('Saving...') : t('Continue')}</Text>
//          </TouchableOpacity>
//        </View>
//        </SafeAreaView>
//      </Modal>
//    );
//  }


//  return null;
// }

import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { getCurrentUser, saveUserCourseData } from '@/lib/appwrite';
import { supabase } from '@/lib/supabaseClient';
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
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [currentInstruct, setCurrentInstruct] = useState('');

  // Fetch userId from Appwrite and currentInstruct from Supabase
  useEffect(() => {
    async function fetchUserAndInstruct() {
      const user = await getCurrentUser();
      if (user && user.$id) {
        setUserId(user.$id);
        const { data } = await supabase
          .from('users')
          .select('current_instruct')
          .eq('id', user.$id)
          .single();
        if (data) setCurrentInstruct(data.current_instruct);
      }
    }
    if (visible) fetchUserAndInstruct();
  }, [visible]);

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
            <ScrollView className="max-h-[580px]" showsVerticalScrollIndicator={false}>
              {LEARN_LANGUAGES.map(lang => (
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
          </View>
          <TouchableOpacity
            className="bg-indigo-600 py-4 w-full rounded-full mt-2 mb-10"
            disabled={!learnLang}
            onPress={() => setStep(2)}
          >
            <Text className="text-white text-[18px] font-bold text-center">{t('Continue')}</Text>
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
              disabled={!level || loading || !userId}
              onPress={async () => {
                setLoading(true);
                try {
                  // Save course data (Appwrite) — NO instructLang!
                  await saveUserCourseData({
                    uid: userId,
                    learnLang: learnLang,
                    level: LEVELS.indexOf(level),
                  });
                  // Update current_learn and current_level (Supabase) — DO NOT touch current_instruct!
                  const { error } = await supabase
                    .from('users')
                    .update({
                      current_learn: learnLang,
                      current_level: LEVELS.indexOf(level),
                    })
                    .eq('id', userId)
                    .select();
                  if (error) throw new Error(error.message);

                  if (onCourseAdded) onCourseAdded();
                  onClose();
                } catch (err: any) {
                  Alert.alert('Error', err.message || 'Failed to save course');
                }
                setLoading(false);
              }}
            >
              <Text className="text-white text-[18px] font-bold text-center">
                {loading ? t('Saving...') : t('Continue')}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    );
  }

  return null;
}
