import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { usePostHog } from 'posthog-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { OneSignal } from 'react-native-onesignal';
import { SafeAreaView } from 'react-native-safe-area-context';
import PrimaryHeader from '../../components/primaryHeader';
import { COURSE_FEATURES } from '../../constants/features';
import { Course, fetchCourse, fetchUser, User } from '../../lib/queries';
import { checkForceUpdate } from '../../utils/versionCheck';


const { width } = Dimensions.get('window');


const TOOLS = [
 {
   title: 'Mini Stories',
   icon: require('../../assets/features/mini-stories.png'),
   color: '#F9CEDF',
   beta: false,
 },
 {
   title: 'Smart Read',
   icon: require('../../assets/features/smart-read.png'),
   color: '#9EBDF6',
   beta: false,
 },
 {
   title: 'Roleplay',
   icon: require('../../assets/features/roleplay.png'),
   color: '#FFF3B0',
   beta: false,
 },
//  {
//   title: 'AI Tutor',
//   icon: require('../../assets/features/tutor.png'),
//   color: '#D6ECFF',
//   beta: true,
// },
 {
   title: 'Translate',
   icon: require('../../assets/features/translate.png'),
   color: '#D9CCFF',
   beta: false,
 },
 {
  title: 'Speak',
  icon: require('../../assets/features/speak.png'),
  color: '#FF8193',
  comingSoon: true,
},
{
  title: 'Voice Coach',
  icon: require('../../assets/features/voice-coach.png'),
  color: '#FFC67F',
  comingSoon: true,
},
//  {
//     title: 'OCR Translator',
//     icon: require('../../assets/features/scan.png'),
//     color: '#CCF1F5',
//     beta: true,
//   },
];


export default function HomeScreen() {
 const [checking, setChecking] = useState(true);
 const router = useRouter();
 const posthog = usePostHog();
 const queryClient = useQueryClient();
 const { data: userRaw, isLoading: userLoading } = useQuery({ queryKey: ['user'], queryFn: fetchUser });
 const { data: courseRaw, isLoading: courseLoading } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
 const user: User = userRaw || {};
 const course: Course = courseRaw || {};
 const current_learn = course.current_learn || '';
 const courseFeatures = current_learn && COURSE_FEATURES[current_learn] ? COURSE_FEATURES[current_learn] : null;

 // Track home screen view
 useEffect(() => {
   if (!userLoading && !courseLoading && user.id) {
     posthog.capture('home_screen_viewed', {
       learning_language: current_learn,
       user_level: course.current_level ?? 0
     });
   }
 }, [posthog, userLoading, courseLoading, user.id, current_learn, course.current_level]);


 const checkNotificationPermissions = async () => {
   try {
     // Check if user has already interacted with notification prompt
     const notificationPreference = queryClient.getQueryData(['notificationPreference']) as { 
       hasInteracted?: boolean; 
       choice?: string; 
       timestamp?: number 
     } | undefined;
     
     // If user has already chosen "Maybe Later" or interacted with notifications, skip prompt
     if (notificationPreference?.hasInteracted) {
       return false; // No redirect needed - user has already made their choice
     }
     
     // Check if user can request permission (i.e., hasn't been asked before or denied)
     const canRequest = await OneSignal.Notifications.canRequestPermission();
     const hasPermission = await OneSignal.Notifications.getPermissionAsync();
     
     // Only show notification prompt if user has never been asked before
     // This ensures the app works without notifications and respects Apple's guidelines
     if (canRequest && !hasPermission) {
       router.replace('/(popover)/enableReminders');
       return true; // Indicates redirect happened
     }
     
     return false; // No redirect needed - app continues normally without notifications
   } catch (error) {
     return false; // Continue with normal flow if there's an error
   }
 };

 useEffect(() => {
   const checkUserSetup = async () => {
     if (userLoading || courseLoading) return;
     
     // First, check for force update before anything else
     try {
       const updateResult = await checkForceUpdate();
       if (updateResult.updateRequired) {
         router.replace('/(update)/forceUpdate');
         return;
       }
     } catch (error) {
       console.error('Force update check failed:', error);
       // Continue with normal flow if version check fails
     }
     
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

     // Check notification permissions after user setup is complete
     const redirected = await checkNotificationPermissions();
     if (!redirected) {
       setChecking(false);
     }
   };

   checkUserSetup();
 }, [user, course, userLoading, courseLoading]);


 if (checking || userLoading || courseLoading) {
   return (
     <View className="flex-1 items-center justify-center bg-white">
       <ActivityIndicator size="large" color="#6366f1" />
     </View>
   );
 }


 return (
   <SafeAreaView className="flex-1 bg-white" edges={['top']}>

     <PrimaryHeader />
     <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
       {/* Daily Lesson Card - Commented out */}
       {/* 
       <View className="bg-indigo-600 px-5 pt-7 pb-8 mb-4">
         <Text className="text-white text-3xl font-bold mb-2">Daily Lesson</Text>
         <Text className="text-[#E6E0FB] text-base mb-1">No time? No problem.</Text>
         <Text className="text-[#E6E0FB] text-base mb-6">A mini lesson keeps your streak going.</Text>
         <TouchableOpacity className="bg-white rounded-full py-3 w-full items-center justify-center">
           <Text className="text-xl font-medium text-gray-800">Reveal It!</Text>
         </TouchableOpacity>
       </View>
       */}

       {/* Feature Request Card */}
       <View className="bg-indigo-600 px-5 pt-7 pb-8 mb-4">
         <Text className="text-white text-3xl font-bold mb-2">Feature Request</Text>
         <Text className="text-[#E6E0FB] text-base mb-1">Your ideas drive our innovation.</Text>
         <Text className="text-[#E6E0FB] text-base mb-6">Share your feature ideas and help us build the perfect learning experience!</Text>
         <TouchableOpacity 
           className="bg-white rounded-full py-3 w-full items-center justify-center"
           onPress={() => router.push('/(settings)/featureRequest' as any)}
         >
           <Text className="text-xl font-medium text-gray-800">Share Ideas</Text>
         </TouchableOpacity>
       </View>


       {/* Learning Tools */}
       <Text className="text-2xl font-bold text-black ml-5 mt-5 mb-2">Learning Tools</Text>
       <View className="flex-row flex-wrap justify-evenly mb-2">
         {TOOLS.map((tool) => {
           let route = '';
           if (tool.title === 'Mini Stories') route = '/(features)/(miniStories)/miniStories';
           else if (tool.title === 'Smart Read') route = '/(read)/read';
           else if (tool.title === 'AI Tutor') route = '/(features)/(aiTutor)/lesson1'; // Direct to lesson1 for beta
           else if (tool.title === 'Roleplay') route = '/(features)/(roleplay)/roleplay';
           else if (tool.title === 'Translate') route = '/(features)/(translate)/translate';
           else if (tool.title === 'Voice Coach') route = '/(voice)/voice';
           else if (tool.title === 'OCR Translator') route = '/(features)/(ocr)/ocr';
           return (
             <TouchableOpacity
               key={tool.title}
               className="bg-white rounded-2xl shadow-sm mb-4 items-center relative overflow-visible"
               style={{ width: width * 0.42, height: 120 }}
               onPress={() => {
                 if (tool.comingSoon) return; // Don't navigate for coming soon features
                 
                 // Track feature click
                 posthog.capture('feature_clicked', {
                   feature_name: tool.title.toLowerCase().replace(' ', '_'),
                   feature_category: 'learning_tools',
                   is_beta: tool.beta || false
                 });
                 
                 route && router.push(route as any);
               }}
             >
               {/* Beta Badge */}
               {tool.beta && (
                 <View className="absolute top-2 right-2 z-10 bg-indigo-600 px-2 py-1 rounded-lg">
                   <Text className="text-xs font-semibold text-white">Beta</Text>
                 </View>
               )}
               
               {/* Coming Soon Badge */}
               {tool.comingSoon && (
                 <View className="absolute top-2 right-2 z-10 bg-indigo-600 px-2 py-1 rounded-lg">
                   <Text className="text-xs font-semibold text-white">Coming Soon</Text>
                 </View>
               )}
               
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


       {/* Course-Specific Features - Commented out as not yet developed */}
       {/* 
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
                 <View
                   className="absolute left-0 right-0 mt-3 mx-3 rounded-2xl"
                   style={{
                     top: 0,
                     height: 40,
                     backgroundColor: res.color,
                   }}
                 />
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
                 <View className="h-20" />
                 <Text className="text-lg font-semibold text-[#393B3C] mt-2 text-center">{res.name}</Text>
               </TouchableOpacity>
               );
             })}
           </View>
         </>
       )}
       */}
     </ScrollView>
   </SafeAreaView>
 );
}
