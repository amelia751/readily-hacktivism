import { avatarMap } from '@/constants/preloadedAvatars';
import { getCurrentUser, getUserProfile, updateUserProfile } from '@/lib/appwrite';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function EditProfileScreen() {
  const router = useRouter();
  const [avatar, setAvatar] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [activeTab, setActiveTab] = useState<'profile' | 'courses'>('profile');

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

  // Add save handler for updating profile
  const handleSave = async () => {
    const user = await getCurrentUser();
    if (user?.$id) {
      await updateUserProfile(user.$id, {
        username: editUsername,
        avatar: avatar || undefined,
      });
      setUsername(editUsername);
      // Optionally show a success message
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f7f7fa]">
      {/* Header with X, Profile, Save */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, backgroundColor: '#f7f7fa' }}>
        <TouchableOpacity onPress={() => router.replace('/(tabs)/profile')}>
          <Ionicons name="close" size={28} color="#222" />
        </TouchableOpacity>
        <Text className="text-xl font-bold">Profile</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text className="text-base font-semibold text-[#a78bfa]">Save</Text>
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
              {avatar ? (
                avatarMap[avatar] ? (
                  <Image source={avatarMap[avatar]} style={{ width: 100, height: 100, borderRadius: 50 }} />
                ) : (
                  <Image source={{ uri: avatar }} style={{ width: 100, height: 100, borderRadius: 50 }} />
                )
              ) : (
                <View style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: '#eee' }} />
              )}
              {/* Pencil icon overlay */}
              <TouchableOpacity style={{ position: 'absolute', right: 0, bottom: 0, backgroundColor: '#fff', borderRadius: 16, padding: 4, borderWidth: 1, borderColor: '#e5e7eb' }}>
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
        <View className="mx-5 mt-10 bg-white rounded-2xl shadow-sm p-8 items-center justify-center">
          <Text className="text-lg text-gray-500">Your courses will appear here.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
