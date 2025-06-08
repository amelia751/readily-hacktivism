import { avatarMap } from '@/constants/preloadedAvatars';
import { account, getCurrentUser } from '@/lib/appwrite';
import { supabase } from '@/lib/supabaseClient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [createdAt, setCreatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    (async () => {
      const user = await getCurrentUser();
      setCreatedAt(user?.$createdAt || null);
      setDisplayName(user?.name || null);
      if (user?.$id) {
        const { data, error } = await supabase
          .from('users')
          .select('username, avatar')
          .eq('id', user.$id)
          .single();
        if (!error && data) {
          setUsername(data.username || null);
          setAvatar(data.avatar || null);
        }
      }
      setLoading(false);
    })();
  }, []);

  // Format date as e.g. Jun 2, 2025
  const formattedDate = createdAt ? new Date(createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '';

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await account.deleteSession('current');
      router.replace('/(auth)/signIn');
    } catch (err) {
      // Optionally show error
      setSigningOut(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f7f7fa]">
      {/* Header */}
      <View style={{ backgroundColor: '#F8D63A', height: 120, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }} />
      {/* Avatar - overlaps header */}
      <View style={{ alignItems: 'center', marginTop: -60 }}>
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
        </View>
      </View>
      {/* Username and handle */}
      <View style={{ alignItems: 'center', marginTop: 12 }}>
        <Text className="text-2xl font-bold text-gray-900">{displayName || 'Name'}</Text>
        <Text className="text-base text-gray-500 mb-2">{username ? `@${username}` : '@username'}</Text>
        <TouchableOpacity className="bg-indigo-600 rounded-full px-8 py-3 mt-2 mb-4" onPress={() => router.replace('/(settings)/editProfile')}>
          <Text className="text-white font-bold text-base">Edit Profile</Text>
        </TouchableOpacity>
      </View>
      {/* Member Since */}
      <View className="mx-5 mt-2 bg-white rounded-2xl shadow-sm p-4 flex-row items-center">
        <Text className="text-gray-500 text-base mr-2">Member Since</Text>
        <Text className="text-gray-900 text-base font-semibold">{loading ? '...' : formattedDate}</Text>
      </View>
      {/* Sign Out Button */}
      <View style={{ alignItems: 'center', marginTop: 24 }}>
        <TouchableOpacity
          className="bg-red-500 rounded-full px-8 py-3 mt-2 mb-4"
          onPress={handleSignOut}
          disabled={signingOut}
        >
          <Text className="text-white font-bold text-base">{signingOut ? 'Signing Out...' : 'Sign Out'}</Text>
        </TouchableOpacity>
      </View>
      {/* Friends and Note sections removed as requested */}
    </SafeAreaView>
  );
}
