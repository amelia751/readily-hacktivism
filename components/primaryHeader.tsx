import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Dimensions, Image, LayoutChangeEvent, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { LEARN_LANGUAGES } from '../constants/learnLanguages';
import useRevenueCat from '../hooks/useRevenueCat';
import { getCurrentUser, getUserCourses } from '../lib/appwrite';
import { Course, fetchCourse, switchCourse, SwitchCourseArgs } from '../lib/queries';
import { useModalStore } from '../store/useModalStore';
import AddCourseModal from './AddCourseModal';
import { CourseToggle } from './courseToggle';

const FIRE_ICON = require('../assets/icons/fire.png');
const GEM_ICON = require('../assets/icons/gem.png');
const CROWN_ICON = require('../assets/icons/crown.png');


function SplashScreen({ label }: { label: string }) {
 return (
   <View className="absolute inset-0 z-50 flex-1 justify-center items-center bg-white">
     <Image source={require('../assets/images/loading.png')} className="w-40 h-40 mb-6" resizeMode="contain" />
     <Text className="text-2xl font-semibold text-gray-800">Loading {label}....</Text>
   </View>
 );
}


export default function PrimaryHeader() {
 const router = useRouter();
 const queryClient = useQueryClient();
 const { data: courseRaw, isLoading: loading, error } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
 const course: Course = courseRaw || {};
 
 // Add RevenueCat integration
 const { isPremiumMember, isLoaded: revenueLoaded } = useRevenueCat();
 
 const switchCourseMutation = useMutation({
   mutationFn: switchCourse,
   onSuccess: () => queryClient.invalidateQueries({ queryKey: ['course'] }),
 });
 const current_instruct = course.current_instruct || '';
 const current_learn = course.current_learn || '';
 const current_level = course.current_level || 0;
 const [showFlags, setShowFlags] = useState(false);
 const [courseFlags, setCourseFlags] = useState<{ code: string; flag: string; label: string }[]>([]);
 const [headerHeight, setHeaderHeight] = useState(0);
 const [loadingSwitch, setLoadingSwitch] = useState<{ show: boolean; label: string }>({ show: false, label: '' });
 const [streak, setStreak] = useState(1);
 const [gems, setGems] = useState(200);
 const [crown, setCrown] = useState(1);
 const showAddCourse = useModalStore((s) => s.showAddCourse);
 const setShowAddCourse = useModalStore((s) => s.setShowAddCourse);


 // Fetch courses at mount or if current_learn is missing
 useEffect(() => {
   if (!current_learn && !loading) {
     queryClient.invalidateQueries({ queryKey: ['course'] });
   }
 }, [current_learn, loading, queryClient]);


 // Re-fetch courses after adding a new one
 const handleCourseAdded = () => {
   setShowAddCourse(false);
   queryClient.invalidateQueries({ queryKey: ['course'] });
 };


 // Always compute courseFlags when flag row opens or when current_learn changes
 useEffect(() => {
   if (!showFlags) return;
   let cancelled = false;
   (async () => {
     try {
       const user = await getCurrentUser();
       if (!user || !user.$id) throw new Error('No user');
       const courses = await getUserCourses(user.$id);
       const allCodes = courses.map((c: any) => c.learn_lang).filter(Boolean);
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
   setShowFlags(true);
 };


 const handleFlagSelect = async (f: { code: string; flag: string; label: string }) => {
   if (f.code === current_learn) {
     setShowFlags(false);
     return;
   }
   setShowFlags(false);
   setLoadingSwitch({ show: true, label: f.label });
   try {
     await switchCourseMutation.mutateAsync({ code: f.code } as SwitchCourseArgs);
   } catch (e) {
     // handle error
   } finally {
     setTimeout(() => setLoadingSwitch({ show: false, label: '' }), 800);
   }
 };


 const { width: deviceWidth } = Dimensions.get('window');
 const onHeaderLayout = (e: LayoutChangeEvent) => {
   setHeaderHeight(e.nativeEvent.layout.height);
 };


 const flag = current_learn
   ? LEARN_LANGUAGES.find(l => l.code === current_learn)?.flag ?? null
   : null;


 // Handle crown press
 const handleCrownPress = () => {
   if (!isPremiumMember && revenueLoaded) {
     router.push('/(upgrade)/premiumBenefit' as any);
   }
 };


 if (loading || loadingSwitch.show) {
   return <SplashScreen label={loadingSwitch.label || (LEARN_LANGUAGES.find(l => l.code === current_learn)?.label ?? '')} />;
 }


 return (
   <>
     {/* Header */}
     <View
       className="flex-row items-center justify-between px-4 pt-2 pb-4 bg-white font-poppins"
       onLayout={onHeaderLayout}
     >
       {/* Flag */}
       <CourseToggle />
      {/* Fire + Streak */}
      
      <View className="flex-row items-center justify-center ml-4">
        <Image source={FIRE_ICON} className="w-8 h-8 mr-1" />
        {/* <Text className="text-[14px] font-semibold text-[#FD7B06]">{streak}</Text> */}
      </View>
     
      {/* Gem + Gems */}
      {/*
      <View className="flex-1 flex-row items-center justify-center ml-4">
        <Image source={GEM_ICON} className="w-8 h-8 mr-1" />
        <Text className="text-[14px] font-semibold text-[#08B7FC]">{gems}</Text>
      </View>
      */}
      {/* Centered App Name */}
      {/* <View className="flex-1 items-center justify-center">
        <Text className="text-xl font-semibold">Readily</Text>
      </View> */}
      {/* Crown */}
               <TouchableOpacity 
          className="flex-1 items-center justify-center mb-1"
          onPress={handleCrownPress}
          disabled={isPremiumMember || !revenueLoaded}
        >
          <Image 
            source={CROWN_ICON} 
            className="w-10 h-10"
          />
        </TouchableOpacity>
     </View>
     {/* Flag row below header, absolutely positioned overlay */}
     {showFlags && (
       <>
         {/* Transparent overlay to close popup when clicking elsewhere */}
         <Pressable
           className="absolute left-0 right-0 z-40"
           style={{ top: headerHeight, width: deviceWidth, bottom: 0 }}
           onPress={() => setShowFlags(false)}
         >
           <View className="flex-1" />
         </Pressable>
         <View
           className="absolute left-0 right-0 z-50 mt-12 bg-white py-2 px-2 flex-row items-center border-b border-t border-gray-200"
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
     {/* Add Course Modal */}
     <AddCourseModal
       visible={showAddCourse}
       onClose={() => setShowAddCourse(false)}
       onCourseAdded={handleCourseAdded}
     />
   </>
 );
}
