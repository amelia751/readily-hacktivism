import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Dimensions, Image, Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PrimaryHeader from '../../components/primaryHeader';
import { COURSE_FEATURES } from '../../constants/features';
import { Course, fetchCourse, fetchUser, User } from '../../lib/queries';


const { width } = Dimensions.get('window');


const TOOLS = [
 {
   title: 'Mini Stories',
   icon: require('../../assets/features/mini-stories.png'),
   color: '#F9CEDF',
 },
 {
   title: 'Dialogues',
   icon: require('../../assets/features/mini-chats.png'),
   color: '#FFF3B0',
 },
 {
       title: 'Roleplay Chat',
   icon: require('../../assets/features/roleplay.png'),
   color: '#D6ECFF',
 },
 {
   title: 'Translate',
   icon: require('../../assets/features/translate.png'),
   color: '#D9CCFF',
 },
];


export default function HomeScreen() {
 const [checking, setChecking] = useState(true);
 const router = useRouter();
 const queryClient = useQueryClient();
 const { data: userRaw, isLoading: userLoading } = useQuery({ queryKey: ['user'], queryFn: fetchUser });
 const { data: courseRaw, isLoading: courseLoading } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
 const user: User = userRaw || {};
 const course: Course = courseRaw || {};
 const current_learn = course.current_learn || '';
 const courseFeatures = current_learn && COURSE_FEATURES[current_learn] ? COURSE_FEATURES[current_learn] : null;

 useEffect(() => {
   if (userLoading || courseLoading) return;
   if (!user.id) {
     setChecking(false);
     return;
   }
   const username = user.username || '';
   const avatar = user.avatar || '';
   if (!username || !avatar) {
     router.replace('/(onboarding)/createProfile');
     return;
   }
   if (!course.current_learn || course.current_level === null || course.current_level === undefined || !course.current_instruct) {
     router.replace('/(onboarding)/chooseCourse');
     return;
   }
   setChecking(false);
 }, [user, course, userLoading, courseLoading]);


 if (checking || userLoading || courseLoading) {
   return <View className="flex-1 items-center justify-center bg-white"><Text>Loading...</Text></View>;
 }


 const openBoltWebsite = () => {
   Linking.openURL('https://bolt.new/');
 };


 return (
   <SafeAreaView className="flex-1 bg-white">

     {/* Bolt Badge */}
     {/* <TouchableOpacity
       className="absolute top-16 right-4 z-50"
       onPress={openBoltWebsite}
       style={{
         shadowColor: '#000',
         shadowOffset: { width: 0, height: 2 },
         shadowOpacity: 0.1,
         shadowRadius: 4,
         elevation: 5,
       }}
     >
       <Image
         source={require('../../assets/icons/bolt-black.png')}
         style={{ width: 40, height: 40 }}
         resizeMode="contain"
       />
     </TouchableOpacity> */}
     
     <PrimaryHeader />
     <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
       {/* Daily Lesson Card */}
       <View className="bg-indigo-600 px-5 pt-7 pb-8 mb-4">
         <Text className="text-white text-3xl font-bold mb-2">Daily Lesson</Text>
         <Text className="text-[#E6E0FB] text-base mb-1">No time? No problem.</Text>
         <Text className="text-[#E6E0FB] text-base mb-6">A mini lesson keeps your streak going.</Text>
         <TouchableOpacity className="bg-white rounded-full py-3 w-full items-center justify-center">
           <Text className="text-xl font-medium text-gray-800">Reveal It!</Text>
         </TouchableOpacity>
       </View>


       {/* Learning Tools */}
       <Text className="text-2xl font-bold text-black ml-5 mt-5 mb-2">Learning Tools</Text>
       <View className="flex-row flex-wrap justify-evenly mb-2">
         {TOOLS.map((tool) => {
           let route = '';
           if (tool.title === 'Mini Stories') route = '/(features)/(miniStories)/miniStories';
           else if (tool.title === 'Dialogues') route = '/(features)/(dialogues)/dialogues';
           else if (tool.title === 'Roleplay Chat') route = '/(features)/(roleplay)/roleplay';
           else if (tool.title === 'Translate') route = '/(features)/(translate)/translate';
           return (
             <TouchableOpacity
               key={tool.title}
               className="bg-white rounded-2xl shadow-sm mb-4 items-center relative overflow-visible"
               style={{ width: width * 0.42, height: 120 }}
               onPress={() => route && router.push(route as any)}
             >
               {/* Top Bar */}
               <View
                 className="absolute left-0 right-0 mt-3 mx-3 rounded-2xl"
                 style={{
                   top: 0,
                   height: 40,
                   backgroundColor: tool.color,
                 }}
               />
               {/* Icon */}
               <View
                 className="absolute items-center justify-center self-center"
                 style={{
                   top: 10,
                   width: 70,
                   height: 70,
                   borderRadius: 35,
                 }}
               >
                 <Image source={tool.icon} className="w-[45px] h-[45px]" />
               </View>
               {/* Spacer for icon */}
               <View className="h-20" />
               {/* Title */}
               <Text className="text-lg font-semibold text-[#393B3C] mt-2 text-center">{tool.title}</Text>
             </TouchableOpacity>
           );
         })}
       </View>


       {/* Course-Specific Features */}
       {courseFeatures && (
         <>
           <View className="border-b border-gray-300 my-5 mx-5" />
           <Text className="text-2xl font-bold text-black ml-5 mt-2 mb-2">
             {current_learn === 'zh-CN' ? 'Chinese Resources' : current_learn === 'hi' ? 'Hindi Resources' : 'Course Resources'}
           </Text>
           <View className="flex-row flex-wrap justify-evenly mb-2">
             {courseFeatures.map((res) => {
               let route = '';
               if (res.key === 'learnPinyin') route = '/(features)/(pinyin)/pinyin';
               // Add more course-specific routes here
               
               return (
               <TouchableOpacity
                 key={res.key}
                 className="bg-white rounded-2xl shadow-sm mb-4 items-center relative overflow-visible"
                 style={{ width: width * 0.42, height: 120 }}
                 onPress={() => route && router.push(route as any)}
               >
                 {/* Top Bar */}
                 <View
                   className="absolute left-0 right-0 mt-3 mx-3 rounded-2xl"
                   style={{
                     top: 0,
                     height: 40,
                     backgroundColor: res.color,
                   }}
                 />
                 {/* Icon */}
                 <View
                   className="absolute items-center justify-center self-center"
                   style={{
                     top: 10,
                     width: 70,
                     height: 70,
                     borderRadius: 35,
                   }}
                 >
                   <Image source={res.icon} className="w-[45px] h-[45px]" resizeMode="contain" />
                 </View>
                 {/* Spacer for icon */}
                 <View className="h-20" />
                 {/* Title */}
                 <Text className="text-lg font-semibold text-[#393B3C] mt-2 text-center">{res.name}</Text>
               </TouchableOpacity>
               );
             })}
           </View>
         </>
       )}
     </ScrollView>
   </SafeAreaView>
 );
}
