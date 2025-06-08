import { avatarFilenames, avatarMap } from '@/constants/preloadedAvatars';
import { getCurrentUser } from '@/lib/appwrite';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

const AVATARS = avatarFilenames.map((filename) => avatarMap[filename]);

export default function CreateProfile() {
  const [username, setUsername] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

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
    // 1. Check if username exists
    const { data: existing, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .maybeSingle();
    if (checkError) {
      setError('Error checking username.');
      setLoading(false);
      return;
    }
    if (existing) {
      setError('This username is not available.');
      setLoading(false);
      return;
    }
    // 2. Get Appwrite user id
    const appwriteUser = await getCurrentUser();
    if (!appwriteUser || !appwriteUser.$id) {
      setError('Could not get user ID.');
      setLoading(false);
      return;
    }
    // 3. Update Supabase user row
    const avatarLabel = avatarFilenames[selectedAvatar];
    const { error: updateError } = await supabase
      .from('users')
      .update({ username, avatar: avatarLabel })
      .eq('id', appwriteUser.$id);
    if (updateError) {
      setError('Failed to update profile.');
      setLoading(false);
      return;
    }
    setLoading(false);
    router.replace('/(onboarding)/chooseCourse');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={60}
      >
        <View className="flex-1 px-6 justify-between pt-20 h-screen">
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