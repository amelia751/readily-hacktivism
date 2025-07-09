import CustomAlert from '@/components/ui/CustomAlert';
import { avatarMap } from '@/constants/preloadedAvatars';
import useRevenueCat from '@/hooks/useRevenueCat';
import { account, getCurrentUser, getUserProfile } from '@/lib/appwrite';
import { useInvalidateUserCaches } from '@/lib/queries';
import { Image as ExpoImage } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, Linking, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const APPWRITE_ENDPOINT = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!;
const APPWRITE_USER_AVATAR_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_AVATAR_BUCKET_ID!;

export default function ProfileScreen() {
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [createdAt, setCreatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
  }>({
    title: '',
    text: '',
    type: 'info'
  });

  const invalidateUserCaches = useInvalidateUserCaches();
  const { isPremiumMember, customerInfo, isLoaded, cancelSubscriptionSandbox } = useRevenueCat();

  // Helper function to check if avatar is user-uploaded (UUID format)
  const isUserUploadedAvatar = (avatarId: string) => {
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidPattern.test(avatarId);
  };

  // Render avatar image with proper handling for all avatar types
  const renderAvatarImage = () => {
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

  useEffect(() => {
    (async () => {
      const user = await getCurrentUser();
      setCreatedAt(user?.$createdAt || null);
      setDisplayName(user?.name || null);
      if (user?.$id) {
        const profile = await getUserProfile(user.$id);
        if (profile) {
          setUsername(profile.username || null);
          setAvatar(profile.avatar || null);
        }
      }
      setLoading(false);
    })();
  }, []);

  // Format date as e.g. Jun 2, 2025
  const formattedDate = createdAt ? new Date(createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '';

  // Get subscription info
  const getSubscriptionInfo = () => {
    if (!customerInfo || !isPremiumMember) return null;
    
    const subscription = customerInfo.activeSubscriptions[0];
    if (!subscription) return null;
    
    const subscriptionData = customerInfo.subscriptionsByProductIdentifier[subscription];
    if (!subscriptionData) return null;
    
    return {
      productId: subscription,
      expiresDate: subscriptionData.expiresDate ? new Date(subscriptionData.expiresDate).toLocaleDateString() : 'Unknown',
      isActive: subscriptionData.isActive,
      willRenew: subscriptionData.willRenew,
      managementURL: customerInfo.managementURL,
      isSandbox: subscriptionData.isSandbox || false
    };
  };

  const handleCancelSubscription = async () => {
    const subscriptionInfo = getSubscriptionInfo();
    
    // Check if this is a sandbox subscription
    if (subscriptionInfo?.isSandbox) {
      Alert.alert(
        'Cancel Sandbox Subscription',
        'This will stop the subscription renewal loop for testing.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Stop Subscription', 
            style: 'destructive',
            onPress: async () => {
              try {
                setLoading(true);
                await cancelSubscriptionSandbox();
                Alert.alert(
                  'Success', 
                  'Sandbox subscription cancelled. The renewal loop should stop.',
                  [{ text: 'OK' }]
                );
              } catch (error: any) {
                Alert.alert(
                  'Error', 
                  'Failed to cancel sandbox subscription. Try restarting the app.',
                  [{ text: 'OK' }]
                );
              } finally {
                setLoading(false);
              }
            }
          }
        ]
      );
      return;
    }
    
    // Production subscription - redirect to App Store
    if (!subscriptionInfo?.managementURL) {
      Alert.alert(
        'Manage Subscription',
        'To cancel your subscription, go to Settings > Apple ID > Subscriptions on your device.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Cancel Subscription',
      'This will open the App Store where you can manage your subscription.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Open App Store', 
          onPress: () => {
            Linking.openURL(subscriptionInfo.managementURL!);
          }
        }
      ]
    );
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      // Clear all React Query caches for user-related data
      invalidateUserCaches();
      
      // Delete the current session
      await account.deleteSession('current');
      
      // Navigate to sign in screen
      router.replace('/(auth)/signIn');
      setAlertConfig({
        title: 'Success',
        text: 'Successfully signed out',
        type: 'success'
      });
      setShowAlert(true);
    } catch (err) {
      console.error('Sign out error:', err);
      // Optionally show error
      setSigningOut(false);
      setAlertConfig({
        title: 'Error',
        text: 'Failed to sign out',
        type: 'error'
      });
      setShowAlert(true);
    }
  };

  const subscriptionInfo = getSubscriptionInfo();

  return (
    <SafeAreaView className="flex-1 bg-[#f7f7fa]" edges={['top']}>
      {/* Header */}
      <View style={{ backgroundColor: '#F8D63A', height: 120, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }} />
      {/* Avatar - overlaps header */}
      <View style={{ alignItems: 'center', marginTop: -60 }}>
        <View style={{ borderWidth: 4, borderColor: '#fff', borderRadius: 60, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, backgroundColor: '#fff' }}>
          {renderAvatarImage()}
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

      {/* Subscription Section */}
      {isLoaded && (
        <View className="mx-5 mt-3 bg-white rounded-2xl shadow-sm p-4">
          <Text className="text-lg font-bold text-gray-900 mb-3">Subscription</Text>
          
          {isPremiumMember && subscriptionInfo ? (
            <View>
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-gray-500 text-base">Status</Text>
                <View className="bg-green-100 px-3 py-1 rounded-full">
                  <Text className="text-green-700 font-semibold text-sm">Premium Active</Text>
                </View>
              </View>
              
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-gray-500 text-base">Plan</Text>
                <Text className="text-gray-900 font-semibold">
                  {subscriptionInfo.productId === 'premium_monthly' ? 'Monthly' : 'Annual'}
                </Text>
              </View>
              
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-gray-500 text-base">Expires</Text>
                <Text className="text-gray-900 font-semibold">{subscriptionInfo.expiresDate}</Text>
              </View>
              
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-gray-500 text-base">Auto-Renewal</Text>
                <Text className={`font-semibold ${subscriptionInfo.willRenew ? 'text-green-600' : 'text-orange-600'}`}>
                  {subscriptionInfo.willRenew ? 'On' : 'Off'}
                </Text>
              </View>
              
              <TouchableOpacity
                className="bg-orange-500 rounded-xl py-3 px-4"
                onPress={handleCancelSubscription}
              >
                <Text className="text-white font-bold text-center">
                  {subscriptionInfo.isSandbox ? 'Cancel Sandbox Subscription' : 'Manage Subscription'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-gray-500 text-base">Status</Text>
                <View className="bg-gray-100 px-3 py-1 rounded-full">
                  <Text className="text-gray-600 font-semibold text-sm">Free</Text>
                </View>
              </View>
              
              <TouchableOpacity
                className="bg-indigo-600 rounded-xl py-3 px-4"
                onPress={() => router.push('/(upgrade)/paywall')}
              >
                <Text className="text-white font-bold text-center">Upgrade to Premium</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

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

      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </SafeAreaView>
  );
}
