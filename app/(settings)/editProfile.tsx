import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { avatarFilenames, avatarMap } from '@/constants/preloadedAvatars';
import { APPWRITE_USER_AVATAR_BUCKET_ID, getCurrentUser, getUserProfile, storage, updateUserProfile } from '@/lib/appwrite';
import { useUser, useUserCourses } from '@/lib/queries';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActionSheetIOS, Alert, Image, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import uuid from 'react-native-uuid';

const APPWRITE_ENDPOINT = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!;

export default function EditProfileScreen() {
  const router = useRouter();
  const [avatar, setAvatar] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [activeTab, setActiveTab] = useState<'profile' | 'courses'>('profile');
  const [loading, setLoading] = useState(false);
  const [showAvatarSelection, setShowAvatarSelection] = useState(false);
  
  // Get user and courses data
  const { data: user } = useUser();
  const { data: userCourses = [] } = useUserCourses(user?.id);

  useEffect(() => {
    (async () => {
      const user = await getCurrentUser();
      setDisplayName(user?.name || '');
      setEditDisplayName(user?.name || '');
      if (user?.$id) {
        const profile = await getUserProfile(user.$id);
        if (profile) {
          setUsername(profile.username || '');
          setEditUsername(profile.username || '');
          setAvatar(profile.avatar || null);
        }
      }
    })();
  }, []);

  // Handle profile image actions
  const handleProfileImagePress = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Upload Image', 'Change Decoration'],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) {
            handleUploadImage();
          } else if (buttonIndex === 2) {
            setShowAvatarSelection(true);
          }
        }
      );
    } else {
      // Android fallback
      Alert.alert(
        'Profile Picture',
        'Choose an option',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upload Image', onPress: handleUploadImage },
          { text: 'Change Decoration', onPress: () => setShowAvatarSelection(true) },
        ]
      );
    }
  };

  // Handle image upload
  const handleUploadImage = async () => {
    try {
      // Check if bucket ID is available
      if (!APPWRITE_USER_AVATAR_BUCKET_ID) {
        Alert.alert('Feature not available', 'Image upload is not configured yet. Please use the avatar decorations instead.');
        return;
      }

      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera roll permissions to upload images.');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setLoading(true);
        const asset = result.assets[0];
        
        // Generate unique ID for the image
        const imageID = uuid.v4() as string;
        const fileName = `${imageID}.jpg`;
        
        // Get file info
        const fileInfo = await FileSystem.getInfoAsync(asset.uri);
        const fileSize = (fileInfo && 'size' in fileInfo && typeof fileInfo.size === 'number') ? fileInfo.size : 0;
        
        // Delete old image if it exists and is not a preloaded avatar
        if (avatar && !avatarFilenames.includes(avatar)) {
          try {
            await storage.deleteFile(APPWRITE_USER_AVATAR_BUCKET_ID, avatar);
            console.log('Old avatar image deleted successfully');
          } catch (error) {
            console.error('Failed to delete old avatar image:', error);
          }
        }
        
        // Upload new image to Appwrite
        await storage.createFile(
          APPWRITE_USER_AVATAR_BUCKET_ID,
          imageID,
          {
            uri: asset.uri,
            name: fileName,
            type: 'image/jpeg',
            size: fileSize,
          }
        );
        
        // Update avatar state
        setAvatar(imageID);
        setLoading(false);
        
        Alert.alert('Success', 'Profile picture updated successfully!');
      }
    } catch (error) {
      setLoading(false);
      console.error('Error uploading image:', error);
      Alert.alert('Error', 'Failed to upload image. Please try again.');
    }
  };

  // Handle avatar selection from preloaded avatars
  const handleAvatarSelection = async (avatarFilename: string) => {
    try {
      // Delete old uploaded image if it exists and is not a preloaded avatar
      if (avatar && !avatarFilenames.includes(avatar)) {
        try {
          await storage.deleteFile(APPWRITE_USER_AVATAR_BUCKET_ID, avatar);
          console.log('Old avatar image deleted successfully');
        } catch (error) {
          console.error('Failed to delete old avatar image:', error);
        }
      }
      
      setAvatar(avatarFilename);
      setShowAvatarSelection(false);
      Alert.alert('Success', 'Avatar updated successfully!');
    } catch (error) {
      console.error('Error updating avatar:', error);
      Alert.alert('Error', 'Failed to update avatar. Please try again.');
    }
  };

  // Save profile changes
  const handleSave = async () => {
    try {
      setLoading(true);
      const user = await getCurrentUser();
      if (user?.$id) {
        await updateUserProfile(user.$id, {
          username: editUsername,
          avatar: avatar || undefined,
        });
        setUsername(editUsername);
        Alert.alert('Success', 'Profile updated successfully!');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Render avatar image
  const renderAvatarImage = () => {
    if (avatar) {
      if (avatarFilenames.includes(avatar)) {
        // Preloaded avatar
        return <Image source={avatarMap[avatar]} style={{ width: 100, height: 100, borderRadius: 50 }} />;
      } else {
        // Uploaded image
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

    return (
      <ScrollView className="flex-1 px-5 mt-6" showsVerticalScrollIndicator={false}>
        <Text className="text-xl font-bold text-gray-800 mb-4">Your Language Courses</Text>
        
        {userCourses.map((course: any, index: number) => {
          const language = LEARN_LANGUAGES.find(lang => lang.code === course.learn_lang);
          const levelNames = [
            'A1 - Beginner',
            'A2 - Elementary', 
            'B1 - Intermediate',
            'B2 - Upper Intermediate',
            'C1 - Advanced',
            'C2 - Proficient'
          ];
          
          return (
            <View key={course.$id} className="bg-white rounded-2xl shadow-sm p-6 mb-4 border border-gray-100">
              <View className="flex-row items-center mb-4">
                {language && (
                  <Image 
                    source={{ uri: language.flag }} 
                    className="w-12 h-12 rounded-full mr-4"
                  />
                )}
                <View className="flex-1">
                  <Text className="text-lg font-bold text-gray-800">
                    {language?.label || course.learn_lang}
                  </Text>
                  <Text className="text-sm text-gray-600">
                    {levelNames[course.level] || `Level ${course.level}`}
                  </Text>
                </View>
                <View className="bg-indigo-100 px-3 py-1 rounded-full">
                  <Text className="text-indigo-700 font-semibold text-sm">
                    {course.level === 0 ? 'Beginner' : 
                     course.level === 1 ? 'Elementary' :
                     course.level === 2 ? 'Intermediate' :
                     course.level === 3 ? 'Upper Int.' :
                     course.level === 4 ? 'Advanced' : 'Proficient'}
                  </Text>
                </View>
              </View>
              
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                  <Text className="text-gray-500 text-sm ml-2">
                    Started {new Date(course.$createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <TouchableOpacity className="bg-indigo-600 px-4 py-2 rounded-lg">
                  <Text className="text-white font-semibold text-sm">Continue</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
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
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          <Text className={`text-base font-semibold ${loading ? 'text-gray-400' : 'text-[#a78bfa]'}`}>
            {loading ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: '#e5e7eb', marginTop: 8 }}>
        <TouchableOpacity
          style={{ flex: 1, alignItems: 'center', borderBottomWidth: activeTab === 'profile' ? 2 : 0, borderColor: activeTab === 'profile' ? '#6366f1' : 'transparent', paddingVertical: 10 }}
          onPress={() => setActiveTab('profile')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'profile' ? 'text-[#6366f1]' : 'text-gray-400'}`}>Your Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ flex: 1, alignItems: 'center', borderBottomWidth: activeTab === 'courses' ? 2 : 0, borderColor: activeTab === 'courses' ? '#6366f1' : 'transparent', paddingVertical: 10 }}
          onPress={() => setActiveTab('courses')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'courses' ? 'text-[#6366f1]' : 'text-gray-400'}`}>Your Courses</Text>
        </TouchableOpacity>
      </View>

      {/* Yellow header */}
      <View style={{ backgroundColor: '#F8D63A', height: 100, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }} />

      {/* Tab content */}
      {activeTab === 'profile' ? (
        <>
          {/* Avatar with pencil icon */}
          <View style={{ alignItems: 'center', marginTop: -50 }}>
            <View style={{ borderWidth: 4, borderColor: '#fff', borderRadius: 60, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, backgroundColor: '#fff' }}>
              {renderAvatarImage()}
              {/* Pencil icon overlay */}
              <TouchableOpacity 
                style={{ position: 'absolute', right: 0, bottom: 0, backgroundColor: '#fff', borderRadius: 16, padding: 4, borderWidth: 1, borderColor: '#e5e7eb' }}
                onPress={handleProfileImagePress}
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
        </>
      ) : (
        renderCoursesTab()
      )}

      {/* Avatar Selection Modal */}
      {showAvatarSelection && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ backgroundColor: 'white', borderRadius: 20, padding: 20, width: '90%', maxHeight: '80%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Choose Avatar</Text>
              <TouchableOpacity onPress={() => setShowAvatarSelection(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              {avatarFilenames.map((filename, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleAvatarSelection(filename)}
                  style={{ marginRight: 16, alignItems: 'center' }}
                >
                  <View style={{ 
                    borderWidth: avatar === filename ? 2 : 1, 
                    borderColor: avatar === filename ? '#6366f1' : '#e5e7eb', 
                    borderRadius: 40, 
                    padding: 2 
                  }}>
                    <Image 
                      source={avatarMap[filename]} 
                      style={{ width: 72, height: 72, borderRadius: 36 }} 
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
