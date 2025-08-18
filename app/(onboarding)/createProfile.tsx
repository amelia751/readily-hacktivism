import { avatarFilenames, avatarMap } from '@/constants/preloadedAvatars';
import { createUserFriendDocument, getCurrentUser, updateUserProfile } from '@/lib/appwrite';
import { useRouter } from 'expo-router';
import { usePostHog } from 'posthog-react-native';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';

const AVATARS = avatarFilenames.map((filename) => avatarMap[filename]);

export default function CreateProfile() {
  const [username, setUsername] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const posthog = usePostHog();


  // Track when user lands on create profile screen
  useEffect(() => {
    posthog.capture('profile_creation_started');
  }, [posthog]);

  // Check if user already has profile and redirect if so
  useEffect(() => {
    const checkExistingProfile = async () => {
      try {
        const user = await getCurrentUser();
        if (!user) return;

        // Check if user already has a profile with username and avatar
        const { databases, APPWRITE_USER_DATABASE_ID, APPWRITE_PROFILE_COLLECTION_ID } = await import('@/lib/appwrite');
        const result = await databases.listDocuments(
          APPWRITE_USER_DATABASE_ID,
          APPWRITE_PROFILE_COLLECTION_ID,
          []
        );
        
        const userProfile = result.documents.find((profile: any) => profile.user_id === user.$id);
        
        // If user has both username and avatar, redirect to next step
        if (userProfile && userProfile.username && userProfile.avatar) {
          console.log('User already has profile, redirecting to chooseCourse');
          router.replace('/(onboarding)/chooseCourse');
        }
      } catch (error) {
        console.error('Error checking existing profile:', error);
        // Continue to profile creation if there's an error
      }
    };

    checkExistingProfile();
  }, [router]);

  const handleContinue = async () => {
    setError('');
    if (!username.trim()) {
      setError('Username cannot be blank.');
      return;
    }
    if (username.length > 50) {
      setError('Username cannot be more than 50 characters.');
      return;
    }
    setLoading(true);
    try {
      // 1. Check if username exists in Appwrite profile collection
      const allProfiles = await fetchAllProfiles();
      if (allProfiles.some((p: any) => p.username === username)) {
        setError('This username is not available.');
        setLoading(false);
        return;
      }
      // 2. Get Appwrite user id and name
      const appwriteUser = await getCurrentUser();
      if (!appwriteUser || !appwriteUser.$id) {
        setError('Could not get user ID.');
        setLoading(false);
        return;
      }
      // 3. Update Appwrite profile doc
      const avatarLabel = avatarFilenames[selectedAvatar];
      await updateUserProfile(appwriteUser.$id, { username, avatar: avatarLabel });
      
      // 4. Create friend collection document
      await createUserFriendDocument(appwriteUser.$id, username, appwriteUser.name || '', avatarLabel);
      
      // Track successful profile creation
      posthog.capture('profile_created', {
        username: username,
        avatar_selected: avatarLabel,
        has_avatar: true,
        username_set: true
      });

      // Set user properties in PostHog
      posthog.identify(appwriteUser.$id, {
        username: username,
        avatar: avatarLabel,
        user_id: appwriteUser.$id,
        name: appwriteUser.name || '',
        profile_completed: true,
      });
      
      setLoading(false);
      router.replace('/(onboarding)/chooseCourse');
    } catch (error: any) {
      setError(error.message || 'Failed to create profile');
      setLoading(false);
    }
  };

  // Helper to fetch all profiles for username uniqueness check
  async function fetchAllProfiles() {
    const { databases, APPWRITE_USER_DATABASE_ID, APPWRITE_PROFILE_COLLECTION_ID } = await import('@/lib/appwrite');
    const result = await databases.listDocuments(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_PROFILE_COLLECTION_ID,
      []
    );
    return result.documents;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={60}
      >
        <View className="flex-1 px-6 justify-between h-screen mt-20">
          <View className=" rounded-2xl">
            <Text className="text-[25px] font-bold text-center mb-2">Let's make your profile</Text>
            <Text className="text-[16px] text-gray-600 text-center mb-8">You can change your username and avatar at anytime.</Text>
            <Text className="text-[18px] font-medium mb-4">Step 1: Make a username</Text>
            <View className="flex-row items-center mb-2">
              <TextInput
                className="w-full border border-gray-400 text-[#A4A2A8] text-[15px] rounded-xl px-4 py-3"
                placeholder="Enter your username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                placeholderTextColor="#A4A2A8"
                style={{ color: 'black' }}              />
            </View>
            {error ? <Text className="text-red-500 text-xs mb-4">{error}</Text> : null}
            <Text className="text-[18px] font-medium mb-6">Step 2: Choose your avatar</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
              {AVATARS.map((avatar, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => setSelectedAvatar(idx)}
                  className={`mr-4 ${selectedAvatar === idx ? 'border-2 border-indigo-500' : 'border border-gray-300'} rounded-full p-1`}
                >
                  <Image source={avatar} className="w-18 h-18 rounded-full" style={{ width: 72, height: 72, borderRadius: 999 }} />
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text className="text-gray-500 text-[16px]  mb-4">Preview:</Text>
            <View className="flex-row items-center mb-6">
              <Image source={AVATARS[selectedAvatar]} className="rounded-full mr-2" style={{ width: 60, height: 60, borderRadius: 999 }} />
              <Text className="text-xl text-gray-600">@{username || 'username'}</Text>
            </View>
            <TouchableOpacity
              className="bg-indigo-600 rounded-full py-4 items-center mt-2 w-full"
              onPress={handleContinue}
              disabled={loading}
            >
              <Text className="text-white font-bold text-xl">{loading ? 'Saving...' : 'Continue'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
} 