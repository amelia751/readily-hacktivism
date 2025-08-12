import ConfirmDeleteModal from '@/components/settings/confirmDeleteModal';
import EditCourseLevel from '@/components/settings/editCourseLevel';
import EditLanguageInstruction from '@/components/settings/editLanguageInstruction';
import CustomAlert from '@/components/ui/CustomAlert';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { avatarFilenames, avatarMap } from '@/constants/preloadedAvatars';
import useRevenueCat from '@/hooks/useRevenueCat';
import { APPWRITE_USER_AVATAR_BUCKET_ID, storage, updateUserName } from '@/lib/appwrite';
import { useCourse, useDeleteCourse, useUpdateUserProfile, useUser, useUserCourses } from '@/lib/queries';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import { Image as ExpoImage } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Edit3, Trash2 } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, LayoutChangeEvent, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView, PanGestureHandler, State } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import uuid from 'react-native-uuid';


const APPWRITE_ENDPOINT = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!;


// Course Item Component with Swipe Functionality
const CourseItem = ({
 course,
 onEdit,
 onDelete,
 language,
 levelNames
}: {
 course: any;
 onEdit: (course: any) => void;
 onDelete: (course: any) => void;
 language: any;
 levelNames: string[];
}) => {
 const translateX = useRef(new Animated.Value(0)).current;
 const [isRevealed, setIsRevealed] = useState(false);


 const onGestureEvent = Animated.event(
   [{ nativeEvent: { translationX: translateX } }],
   { useNativeDriver: true }
 );


 const onHandlerStateChange = (event: any) => {
   if (event.nativeEvent.state === State.END) {
     const { translationX } = event.nativeEvent;
    
     const revealThreshold = -120;
     const hideThreshold = 20;
    
     if (translationX < revealThreshold) {
       // Swipe left to reveal action buttons
       setIsRevealed(true);
       Animated.spring(translateX, {
         toValue: revealThreshold,
         useNativeDriver: true,
       }).start();
     } else if (translationX > hideThreshold && isRevealed) {
       // Swipe right to hide action buttons
       setIsRevealed(false);
       Animated.spring(translateX, {
         toValue: 0,
         useNativeDriver: true,
       }).start();
     } else {
       // Snap back to current state
       Animated.spring(translateX, {
         toValue: isRevealed ? revealThreshold : 0,
         useNativeDriver: true,
       }).start();
     }
   }
 };


 // Format date as requested (Jun 10, 2025)
 const formatDate = (dateString: string) => {
   const date = new Date(dateString);
   return date.toLocaleDateString('en-US', {
     month: 'short',
     day: 'numeric',
     year: 'numeric'
   });
 };


 const CourseContent = (
   <View className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
     <View className="flex-row items-center">
       {language && (
         <Image
           source={{ uri: language.flag }}
           className="w-12 h-12 rounded-full mr-4"
         />
       )}
       <View className="flex-1">
         <Text className="text-lg font-bold text-gray-800 mb-1">
           {language?.label || course.learn_lang}
         </Text>
         <Text className="text-sm text-gray-600">
           Started {formatDate(course.$createdAt)}
         </Text>
       </View>
       <View className="bg-indigo-600 rounded-md px-2 py-1">
         <Text className="text-white font-bold text-sm">
           {course.level === 0 ? 'A1' :
            course.level === 1 ? 'A2' :
            course.level === 2 ? 'B1' :
            course.level === 3 ? 'B2' :
            course.level === 4 ? 'C1' : 'C2'}
         </Text>
       </View>
     </View>
   </View>
 );


 return (
   <View style={{ position: 'relative', marginBottom: 16 }}>
     {/* Action buttons background */}
     {isRevealed && (
       <View className="absolute right-1 top-0 flex-row justify-center items-start z-10" style={{ height: 92 }}>
         {/* Edit button */}
         <View className="bg-yellow-500 rounded-xl justify-center items-center mr-1" style={{ width: 60, height: 92 }}>
           <TouchableOpacity
             onPress={() => onEdit(course)}
             className="w-full h-full justify-center items-center"
           >
             <Edit3 size={24} color="white" strokeWidth={2} />
           </TouchableOpacity>
         </View>
        
         {/* Delete button */}
         <View className="bg-red-500 rounded-xl justify-center items-center" style={{ width: 60, height: 92 }}>
           <TouchableOpacity
             onPress={() => onDelete(course)}
             className="w-full h-full justify-center items-center"
           >
             <Trash2 size={24} color="white" strokeWidth={2} />
           </TouchableOpacity>
         </View>
       </View>
     )}


     {/* Main content */}
     <PanGestureHandler
       onGestureEvent={onGestureEvent}
       onHandlerStateChange={onHandlerStateChange}
     >
       <Animated.View
         style={{
           transform: [{ translateX }],
           backgroundColor: 'transparent',
           zIndex: 2,
         }}
       >
         {CourseContent}
       </Animated.View>
     </PanGestureHandler>
   </View>
 );
};


export default function EditProfileScreen() {
 const router = useRouter();
 const { data: user, isLoading: userLoading } = useUser();
 const { data: userCourses = [], isLoading: coursesLoading } = useUserCourses(user?.id);
 const { data: course } = useCourse();
 const deleteCourse = useDeleteCourse();
 const updateUserProfileMutation = useUpdateUserProfile();
 const { isPremiumMember } = useRevenueCat();
  // Profile editing states
 const [editDisplayName, setEditDisplayName] = useState('');
 const [editUsername, setEditUsername] = useState('');
 const [avatar, setAvatar] = useState('');
 const [tempImageUri, setTempImageUri] = useState(''); // For preview before save
 const [initialDisplayName, setInitialDisplayName] = useState('');
 const [initialUsername, setInitialUsername] = useState('');
 const [initialAvatar, setInitialAvatar] = useState('');
  // Modal states
 const [showEditCourseModal, setShowEditCourseModal] = useState(false);
 const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
 const [showLanguageModal, setShowLanguageModal] = useState(false);
 const [selectedCourse, setSelectedCourse] = useState<any>(null);
 const [activeTab, setActiveTab] = useState<'profile' | 'courses'>('profile');
 const [loading, setLoading] = useState(false);
  // Avatar selection states
 const [showAvatarModal, setShowAvatarModal] = useState(false);
 const [showImagePicker, setShowImagePicker] = useState(false);
 const [showActionSheet, setShowActionSheet] = useState(false);
 const [tempAvatar, setTempAvatar] = useState('');
  // Alert state
 const [showAlert, setShowAlert] = useState(false);
 const [alertConfig, setAlertConfig] = useState<{
   title: string;
   text: string;
   type: 'info' | 'success' | 'warning' | 'error';
   onConfirm?: () => void;
 }>({
   title: '',
   text: '',
   type: 'info'
 });


 // Animation values for smooth tab transitions
 const fadeAnim = useRef(new Animated.Value(1)).current;
 const slideAnim = useRef(new Animated.Value(0)).current;
 const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
 const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
 const [tabPositions, setTabPositions] = useState<{ [key: string]: number }>({});


 // Load user data
 useEffect(() => {
   if (user) {
     setEditDisplayName(user.displayName || '');
     setEditUsername(user.username || '');
     setAvatar(user.avatar || '');
    
     // Set initial values
     setInitialDisplayName(user.displayName || '');
     setInitialUsername(user.username || '');
     setInitialAvatar(user.avatar || '');
   }
 }, [user]);


 // Tab layout handler
 const onTabLayout = (event: LayoutChangeEvent, tab: 'profile' | 'courses') => {
   const { width, x } = event.nativeEvent.layout;
   setTabWidths(prev => ({ ...prev, [tab]: width }));
   setTabPositions(prev => ({ ...prev, [tab]: x }));
 };


 // Handle tab change with animation
 const handleTabChange = (newTab: 'profile' | 'courses') => {
   // Animate the tab indicator
   Animated.spring(tabIndicatorAnim, {
     toValue: tabPositions[newTab] || 0,
     tension: 50,
     friction: 8,
     useNativeDriver: true,
   }).start();


   // Start fade out
   Animated.parallel([
     Animated.timing(fadeAnim, {
       toValue: 0,
       duration: 150,
       useNativeDriver: true,
     }),
     Animated.timing(slideAnim, {
       toValue: newTab === 'profile' ? -20 : 20,
       duration: 150,
       useNativeDriver: true,
     })
   ]).start(() => {
     setActiveTab(newTab);
     // Reset slide position for entrance animation
     slideAnim.setValue(newTab === 'profile' ? 20 : -20);
     // Start fade in
     Animated.parallel([
       Animated.timing(fadeAnim, {
         toValue: 1,
         duration: 200,
         useNativeDriver: true,
       }),
       Animated.timing(slideAnim, {
         toValue: 0,
         duration: 200,
         useNativeDriver: true,
       })
     ]).start();
   });
 };


 // Check if there are changes
 const hasChanges =
   editDisplayName !== initialDisplayName ||
   editUsername !== initialUsername ||
   avatar !== initialAvatar ||
   tempImageUri !== ''; // Include temp image as a change


 // Handle save with change validation
 const handleSave = async () => {
   if (!user?.id || !hasChanges) return;


   setLoading(true);
   try {
     // If there's a temporary image, upload it first
     let finalAvatar = avatar;
     if (tempImageUri) {
       // Generate unique ID for the image
       const imageID = uuid.v4() as string;
       const fileName = `${imageID}.jpg`;


       // Get file info
       const fileInfo = await FileSystem.getInfoAsync(tempImageUri);
       if (!fileInfo.exists) {
         throw new Error('File does not exist');
       }


       // Delete old user-uploaded avatar if exists
       if (avatar && isUserUploadedAvatar(avatar)) {
         try {
           await storage.deleteFile(APPWRITE_USER_AVATAR_BUCKET_ID, avatar);
           console.log('Old avatar deleted:', avatar);
         } catch (error) {
           console.warn('Failed to delete old avatar:', error);
         }
       }


       // Upload to Appwrite storage
       await storage.createFile(
         APPWRITE_USER_AVATAR_BUCKET_ID,
         imageID,
         {
           uri: tempImageUri,
           name: fileName,
           type: 'image/jpeg',
           size: fileInfo.size || 0,
         }
       );


       finalAvatar = imageID;
       setTempImageUri(''); // Clear temp image
     }


     // Update display name in user account
     if (editDisplayName !== initialDisplayName) {
       await updateUserName(editDisplayName);
     }


     // Update username and avatar in profile
     await updateUserProfileMutation.mutateAsync({
       userId: user.id,
       updates: {
         username: editUsername,
         avatar: finalAvatar,
       }
     });


     // Update local states after successful save
     setAvatar(finalAvatar);
     setInitialDisplayName(editDisplayName);
     setInitialUsername(editUsername);
     setInitialAvatar(finalAvatar);


     setAlertConfig({
       title: 'Success',
       text: 'Profile updated successfully!',
       type: 'success'
     });
     setShowAlert(true);
   } catch (error) {
     console.error('Profile update failed:', error);
     setAlertConfig({
       title: 'Error',
       text: 'Failed to update profile. Please try again.',
       type: 'error'
     });
     setShowAlert(true);
   } finally {
     setLoading(false);
   }
 };


 // Handle course edit
 const handleEditCourse = (course: any) => {
   setSelectedCourse(course);
   setShowEditCourseModal(true);
 };


 // Handle course delete
 const handleDeleteCourse = (course: any) => {
   if (userCourses.length <= 1) {
     setAlertConfig({
       title: 'Cannot Delete',
       text: 'You cannot delete your only course. You must have at least one course.',
       type: 'warning'
     });
     setShowAlert(true);
     return;
   }


   setAlertConfig({
     title: 'Delete Course',
     text: `Are you sure you want to delete your ${LEARN_LANGUAGES.find(l => l.code === course.learn_lang)?.label || course.learn_lang} course?`,
     type: 'warning',
     onConfirm: () => {
       console.log('CustomAlert onConfirm called'); // Debug log
       setShowAlert(false); // Close the alert first
       setSelectedCourse(course);
       setShowConfirmDeleteModal(true);
     }
   });
   setShowAlert(true);
 };


 // Handle final course deletion
 const handleConfirmDelete = async () => {
   if (!selectedCourse || !user?.id) return;


   setLoading(true);
   try {
     await deleteCourse.mutateAsync({
       courseId: selectedCourse.$id,
       userId: user.id
     });
    
     setShowConfirmDeleteModal(false);
     setSelectedCourse(null);
    
     setAlertConfig({
       title: 'Course Deleted',
       text: 'Your course has been permanently deleted.',
       type: 'success'
     });
     setShowAlert(true);
   } catch (error) {
     console.error('Course deletion failed:', error);
     setAlertConfig({
       title: 'Error',
       text: 'Failed to delete course. Please try again.',
       type: 'error'
     });
     setShowAlert(true);
   } finally {
     setLoading(false);
   }
 };


 // Check if avatar is user-uploaded (UUID format)
 const isUserUploadedAvatar = (avatarId: string) => {
   return avatarId && avatarId.includes('-') && avatarId.length >= 32;
 };


 // Handle image upload (just store for preview, actual upload happens on save)
 const handleImageUpload = async () => {
   try {
     // Request permissions
     const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
     if (!permissionResult.granted) {
       setAlertConfig({
         title: 'Permission Required',
         text: 'Please allow access to your photo library to upload images.',
         type: 'warning'
       });
       setShowAlert(true);
       return;
     }


     // Launch image picker
     const result = await ImagePicker.launchImageLibraryAsync({
       mediaTypes: ImagePicker.MediaTypeOptions.Images,
       allowsEditing: true,
       aspect: [1, 1],
       quality: 0.8,
     });


     if (result.canceled) return;


     const asset = result.assets[0];
     if (!asset.uri) return;


     setShowActionSheet(false); // Close action sheet


     // Store the image URI for preview (don't upload yet)
     setTempImageUri(asset.uri);
    
     setAlertConfig({
       title: 'Image Selected',
       text: 'Image ready for upload! Click Save to apply changes.',
       type: 'success'
     });
     setShowAlert(true);


   } catch (error) {
     console.error('Image selection failed:', error);
     setAlertConfig({
       title: 'Selection Failed',
       text: 'Failed to select image. Please try again.',
       type: 'error'
     });
     setShowAlert(true);
   }
 };


 // Render avatar image with preview support
 const renderAvatarImage = () => {
   // Show temporary image preview if available
   if (tempImageUri) {
     return <Image source={{ uri: tempImageUri }} style={{ width: 100, height: 100, borderRadius: 50 }} />;
   }
  
   // Show current avatar
   if (avatar) {
     if (avatarMap[avatar]) {
       // Use Expo Image for preloaded assets
       return <ExpoImage source={avatarMap[avatar]} style={{ width: 100, height: 100, borderRadius: 50 }} />;
     } else if (avatar.includes('.') || isUserUploadedAvatar(avatar)) {
       // Use React Native Image for fetched/uploaded images
       const imageUrl = `${APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_USER_AVATAR_BUCKET_ID}/files/${avatar}/view?project=${APPWRITE_PROJECT_ID}`;
       return <Image source={{ uri: imageUrl }} style={{ width: 100, height: 100, borderRadius: 50 }} />;
     }
   }
   return <View style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: '#eee' }} />;
 };


 // Render courses tab content
 const renderCoursesTab = () => {
   if (userCourses.length === 0) {
     return (
       <View className="mx-5 mt-10 bg-white rounded-2xl shadow-sm p-8 items-center justify-center">
         <Image source={require('@/assets/images/goal-targeting.png')} style={{ width: 80, height: 80, marginBottom: 16 }} />
         <Text className="text-lg font-semibold text-gray-800 mb-2">No courses yet</Text>
         <Text className="text-gray-500 text-center">Start your language learning journey by adding your first course!</Text>
       </View>
     );
   }


   const levelNames = [
     'A1 - Beginner',
     'A2 - Elementary',
     'B1 - Intermediate',
     'B2 - Upper Intermediate',
     'C1 - Advanced',
     'C2 - Proficient'
   ];


   return (
     <GestureHandlerRootView style={{ flex: 1 }}>
       <ScrollView className="flex-1 px-5 mt-6" showsVerticalScrollIndicator={false}>
        
         {userCourses.map((course: any) => {
           const language = LEARN_LANGUAGES.find(lang => lang.code === course.learn_lang);
          
           return (
             <CourseItem
               key={course.$id}
               course={course}
               onEdit={handleEditCourse}
               onDelete={handleDeleteCourse}
               language={language}
               levelNames={levelNames}
             />
           );
         })}
       </ScrollView>
     </GestureHandlerRootView>
   );
 };


 return (
   <SafeAreaView className="flex-1 bg-[#f7f7fa]">
     {/* Header */}
     <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, backgroundColor: '#f7f7fa' }}>
       <TouchableOpacity onPress={() => router.replace('/(tabs)/profile')}>
         <Ionicons name="close" size={28} color="#222" />
       </TouchableOpacity>
       <Text className="text-xl font-bold">Profile</Text>
       <TouchableOpacity
         onPress={handleSave}
         disabled={loading || !hasChanges}
         style={{
           paddingHorizontal: hasChanges ? 12 : 0,
           paddingVertical: hasChanges ? 6 : 0,
           backgroundColor: hasChanges ? '#4f46e5' : 'transparent',
           borderRadius: hasChanges ? 8 : 0,
           opacity: loading ? 0.7 : 1
         }}
       >
         <Text className={`text-base font-semibold ${
           loading
             ? 'text-gray-400'
             : hasChanges
               ? 'text-white'
               : 'text-gray-400'
         }`}>
           {loading ? 'Saving...' : 'Save'}
         </Text>
       </TouchableOpacity>
     </View>


     {/* Tabs with smooth transitions */}
     <View className="flex-row border-b border-gray-200 mt-2 relative">
       <TouchableOpacity
         className="flex-1 items-center py-3"
         onPress={() => handleTabChange('profile')}
         onLayout={(e) => onTabLayout(e, 'profile')}
       >
         <Text className={`text-base font-semibold ${activeTab === 'profile' ? 'text-indigo-600' : 'text-gray-400'}`}>Your Profile</Text>
       </TouchableOpacity>
       <TouchableOpacity
         className="flex-1 items-center py-3"
         onPress={() => handleTabChange('courses')}
         onLayout={(e) => onTabLayout(e, 'courses')}
       >
         <Text className={`text-base font-semibold ${activeTab === 'courses' ? 'text-indigo-600' : 'text-gray-400'}`}>Your Courses</Text>
       </TouchableOpacity>


       {/* Animated tab indicator */}
       <Animated.View
         className="absolute bottom-0 h-0.5 bg-indigo-600"
         style={{
           transform: [{ translateX: tabIndicatorAnim }],
           width: tabWidths[activeTab] || 0,
         }}
       />
     </View>


     {/* Header */}
     <View style={{ 
       backgroundColor: isPremiumMember ? '#4f46e5' : '#F8D63A', 
       height: 100, 
       borderBottomLeftRadius: 32, 
       borderBottomRightRadius: 32 
     }} />


     {/* Animated Tab content */}
     <Animated.View
       className="flex-1"
       style={{
         opacity: fadeAnim,
         transform: [{ translateX: slideAnim }]
       }}
     >
     {activeTab === 'profile' ? (
       <>
         {/* Avatar with pencil icon */}
         <View style={{ alignItems: 'center', marginTop: -50 }}>
           <View style={{ borderWidth: 4, borderColor: '#fff', borderRadius: 60, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, backgroundColor: '#fff' }}>
               {renderAvatarImage()}
             {/* Pencil icon overlay */}
               <TouchableOpacity
                 style={{ position: 'absolute', right: 0, bottom: 0, backgroundColor: '#fff', borderRadius: 16, padding: 4, borderWidth: 1, borderColor: '#e5e7eb' }}
                 onPress={() => setShowActionSheet(true)}
                 disabled={loading}
               >
               <Image source={require('@/assets/icons/pencil.png')} style={{ width: 18, height: 18, tintColor: '#6366f1' }} />
             </TouchableOpacity>
           </View>
         </View>


         {/* Editable fields */}
         <View className="mx-5 mt-6 bg-white rounded-2xl shadow-sm p-4">
           <Text className="text-base font-semibold text-gray-500 mb-1">Display Name</Text>
           <View className="flex-row items-center mb-4">
             <TextInput
               className="flex-1 border border-gray-300 rounded-xl px-4 pb-3 pt-1 text-base"
               value={editDisplayName}
               onChangeText={setEditDisplayName}
               placeholder="Display Name"
               placeholderTextColor="#A4A2A8"
               style={{ color: 'black' }}
               editable={!loading}
             />
             {editDisplayName ? (
               <TouchableOpacity onPress={() => setEditDisplayName('')} style={{ marginLeft: 8 }}>
                 <Ionicons name="close-circle" size={22} color="#bbb" />
               </TouchableOpacity>
             ) : null}
           </View>
            
           <Text className="text-base font-semibold text-gray-500 mb-1">Username</Text>
           <View className="flex-row items-center mb-4">
             <TextInput
               className="flex-1 border border-gray-300 rounded-xl px-4 pb-3 pt-1 text-base"
               value={editUsername}
               onChangeText={setEditUsername}
               placeholder="Username"
               placeholderTextColor="#A4A2A8"
               style={{ color: 'black' }}
               autoCapitalize="none"
               editable={!loading}
             />
             {editUsername ? (
               <TouchableOpacity onPress={() => setEditUsername('')} style={{ marginLeft: 8 }}>
                 <Ionicons name="close-circle" size={22} color="#bbb" />
               </TouchableOpacity>
             ) : null}
           </View>
         </View>


         {/* Language of Instruction Section */}
         <View className="mx-5 mt-4 bg-white rounded-2xl shadow-sm p-4">
           <Text className="text-lg font-semibold text-gray-800 mb-3">Language of Instruction</Text>
           <TouchableOpacity
             className="flex-row items-center justify-between p-3 bg-gray-50 rounded-xl"
             onPress={() => setShowLanguageModal(true)}
           >
             <View className="flex-row items-center">
               {(() => {
                 const currentLanguage = NATIVE_LANGUAGES.find(lang => lang.code === course?.current_instruct);
                 return (
                   <>
                     {currentLanguage && (
                       <Image
                         source={{ uri: currentLanguage.flag }}
                         style={{ width: 24, height: 24, borderRadius: 12, marginRight: 12 }}
                       />
                     )}
                     <Text className="text-gray-700 text-base">
                       {currentLanguage?.label || 'English'}
                     </Text>
                   </>
                 );
               })()}
             </View>
             <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
           </TouchableOpacity>
         </View>
       </>
     ) : (
         renderCoursesTab()
       )}
     </Animated.View>


     {/* Action Sheet Modal */}
     {showActionSheet && (
       <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end', alignItems: 'center' }}>
         <View style={{ backgroundColor: 'white', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, width: '100%' }}>
           <View style={{ alignItems: 'center', marginBottom: 20 }}>
             <View style={{ width: 40, height: 4, backgroundColor: '#e5e7eb', borderRadius: 2 }} />
           </View>
          
           <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 }}>
             Change Avatar
           </Text>
          
           {/* Upload Image Option */}
           <TouchableOpacity
             style={{
               backgroundColor: '#6366f1',
               padding: 16,
               borderRadius: 12,
               alignItems: 'center',
               marginBottom: 12,
               opacity: loading ? 0.7 : 1,
             }}
             onPress={handleImageUpload}
             disabled={loading}
           >
             <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
               {loading ? 'Uploading...' : '📷 Upload Your Own Image'}
             </Text>
           </TouchableOpacity>
          
           {/* Choose Avatar Option */}
           <TouchableOpacity
             style={{
               backgroundColor: '#f8fafc',
               borderWidth: 1,
               borderColor: '#e2e8f0',
               padding: 16,
               borderRadius: 12,
               alignItems: 'center',
               marginBottom: 12,
             }}
             onPress={() => {
               setShowActionSheet(false);
               setTempAvatar(avatar); // Initialize with current avatar
               setShowAvatarModal(true);
             }}
             disabled={loading}
           >
             <Text style={{ color: '#374151', fontSize: 16, fontWeight: '600' }}>
               🎨 Choose from Avatars
             </Text>
           </TouchableOpacity>
          
           {/* Cancel Option */}
           <TouchableOpacity
             style={{
               backgroundColor: 'transparent',
               padding: 16,
               borderRadius: 12,
               alignItems: 'center',
             }}
             onPress={() => setShowActionSheet(false)}
           >
             <Text style={{ color: '#6b7280', fontSize: 16, fontWeight: '500' }}>
               Cancel
             </Text>
           </TouchableOpacity>
         </View>
       </View>
     )}


     {/* Avatar Selection Modal */}
     {showAvatarModal && (
       <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
         <View style={{ backgroundColor: 'white', borderRadius: 20, padding: 20, width: '90%', maxHeight: '80%' }}>
           <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
             <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Choose Avatar</Text>
             <TouchableOpacity onPress={() => setShowAvatarModal(false)}>
               <Ionicons name="close" size={24} color="#666" />
             </TouchableOpacity>
           </View>
          
           <ScrollView style={{ height: 240, marginBottom: 20 }} showsVerticalScrollIndicator={false}>
             {(() => {
               // Group avatars into rows of 3
               const rows = [];
               for (let i = 0; i < avatarFilenames.length; i += 3) {
                 rows.push(avatarFilenames.slice(i, i + 3));
               }
              
               return rows.map((row, rowIndex) => (
                 <View key={rowIndex} style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 }}>
                   {row.map((filename, colIndex) => (
                     <TouchableOpacity
                       key={filename}
                       onPress={() => setTempAvatar(filename)}
                       style={{ alignItems: 'center', flex: 1 }}
                     >
                       <View style={{
                         borderWidth: tempAvatar === filename ? 2 : 1,
                         borderColor: tempAvatar === filename ? '#6366f1' : '#e5e7eb',
                         borderRadius: 40,
                         padding: 2
                       }}>
                         <ExpoImage source={avatarMap[filename]} style={{ width: 60, height: 60, borderRadius: 30 }} />
                       </View>
                     </TouchableOpacity>
                   ))}
                   {/* Fill empty spaces if row has less than 3 items */}
                   {row.length < 3 && Array.from({ length: 3 - row.length }).map((_, emptyIndex) => (
                     <View key={`empty-${rowIndex}-${emptyIndex}`} style={{ flex: 1 }} />
                   ))}
                 </View>
               ));
             })()}
           </ScrollView>


           {/* Confirm Button */}
           <TouchableOpacity
             style={{
               backgroundColor: '#6366f1',
               padding: 16,
               borderRadius: 12,
               alignItems: 'center',
               opacity: loading ? 0.7 : 1,
             }}
             onPress={async () => {
               // If changing from user-uploaded to preloaded, delete the old user-uploaded image
               if (avatar && isUserUploadedAvatar(avatar) && tempAvatar && !isUserUploadedAvatar(tempAvatar)) {
                 try {
                   await storage.deleteFile(APPWRITE_USER_AVATAR_BUCKET_ID, avatar);
                   console.log('Old user-uploaded avatar deleted:', avatar);
                 } catch (error) {
                   console.warn('Failed to delete old avatar:', error);
                 }
               }
              
               setAvatar(tempAvatar);
               setTempImageUri(''); // Clear temp image since we're using preloaded avatar
               setShowAvatarModal(false);
             }}
             disabled={loading}
           >
             <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
               {loading ? 'Updating...' : 'Confirm Selection'}
             </Text>
           </TouchableOpacity>
         </View>
       </View>
     )}


     {/* Edit Course Level Modal */}
     <EditCourseLevel
       visible={showEditCourseModal}
       onClose={() => setShowEditCourseModal(false)}
       course={selectedCourse}
       onCourseUpdated={() => {}}
     />


     <EditLanguageInstruction
       visible={showLanguageModal}
       onClose={() => setShowLanguageModal(false)}
     />


     {/* Confirm Delete Modal */}
     <ConfirmDeleteModal
       visible={showConfirmDeleteModal}
       onClose={() => {
         setShowConfirmDeleteModal(false);
         setSelectedCourse(null);
       }}
       onConfirm={handleConfirmDelete}
       loading={loading}
       courseName={selectedCourse ? (LEARN_LANGUAGES.find(l => l.code === selectedCourse.learn_lang)?.label || selectedCourse.learn_lang) : ''}
     />


     {/* Custom Alert */}
     <CustomAlert
       visible={showAlert}
       type={alertConfig.type}
       title={alertConfig.title}
       text={alertConfig.text}
       onClose={() => setShowAlert(false)}
       onConfirm={alertConfig.onConfirm}
     />
   </SafeAreaView>
 );
}



