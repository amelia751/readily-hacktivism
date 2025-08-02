import CustomAlert from '@/components/ui/CustomAlert';
import { avatarMap } from '@/constants/preloadedAvatars';
import useRevenueCat from '@/hooks/useRevenueCat';
import { account, getCurrentUser, getUserProfile, getValidJwt } from '@/lib/appwrite';
import { useInvalidateUserCaches } from '@/lib/queries';
import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { router } from 'expo-router';
import { AlertTriangle, ChevronRight, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Image, Linking, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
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
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
    showCancel?: boolean;
  }>({
    title: '',
    text: '',
    type: 'info'
  });

  const invalidateUserCaches = useInvalidateUserCaches();
  const { isPremiumMember, customerInfo, isLoaded, cancelSubscriptionSandbox, hasUsedFreeTrial, resetUser } = useRevenueCat();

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

  const handleUpgradeToPremium = () => {
    // Navigate to different pages based on trial status
    if (hasUsedFreeTrial()) {
      router.push('/(upgrade)/paywall'); // Direct to payment
    } else {
      router.push('/(upgrade)/freeTrial'); // Show free trial option
    }
  };

  const handleCancelSubscription = async () => {
    const subscriptionInfo = getSubscriptionInfo();

    // Check if this is a sandbox subscription
    if (subscriptionInfo?.isSandbox) {
      setAlertConfig({
        title: 'Cancel Sandbox Subscription',
        text: 'This will stop the subscription renewal loop for testing.',
        type: 'warning',
        confirmText: 'Stop Subscription',
        cancelText: 'Cancel',
        onConfirm: async () => {
          try {
            setLoading(true);
            await cancelSubscriptionSandbox();
            setAlertConfig({
              title: 'Success',
              text: 'Sandbox subscription cancelled. The renewal loop should stop.',
              type: 'success'
            });
            setShowAlert(true);
          } catch (error: any) {
            setAlertConfig({
              title: 'Error',
              text: 'Failed to cancel sandbox subscription. Try restarting the app.',
              type: 'error'
            });
            setShowAlert(true);
          } finally {
            setLoading(false);
          }
        },
        onCancel: () => setShowAlert(false)
      });
      setShowAlert(true);
      return;
    }
    
    // Production subscription - redirect to App Store
    if (!subscriptionInfo?.managementURL) {
      setAlertConfig({
        title: 'Manage Subscription',
        text: 'To cancel your subscription, go to Settings > Apple ID > Subscriptions on your device.',
        type: 'info'
      });
      setShowAlert(true);
      return;
    }

    setAlertConfig({
      title: 'Cancel Subscription',
      text: 'This will open the App Store where you can manage your subscription.',
      type: 'warning',
      confirmText: 'Open App Store',
      cancelText: 'Cancel',
      onConfirm: () => {
        Linking.openURL(subscriptionInfo.managementURL!);
        setShowAlert(false);
      },
      onCancel: () => setShowAlert(false)
    });
    setShowAlert(true);
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    
    setSigningOut(true);
    try {
      await account.deleteSession('current');
      await invalidateUserCaches();
      
      // Clear RevenueCat data to prevent premium status from persisting
      try {
        await resetUser();
        console.log('✅ RevenueCat data cleared successfully');
      } catch (error) {
        console.error('⚠️ Failed to clear RevenueCat data:', error);
        // Continue with sign out even if RevenueCat reset fails
      }
      
      router.replace('/(auth)/signIn');
    } catch (error) {
      console.error('Sign out failed:', error);
    } finally {
      setSigningOut(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (confirmText.toLowerCase() !== 'confirm') return;
    
    setDeletingAccount(true);
    setShowConfirmDeleteModal(false);
    setConfirmText('');
    
    try {
      console.log('🚨 Starting account deletion process...');
      
      // Check if user is actually authenticated
      try {
        const currentUser = await getCurrentUser();
        console.log('👤 Current user check:', currentUser ? currentUser.$id : 'null');
        console.log('👤 User email:', currentUser?.email);
        console.log('👤 User name:', currentUser?.name);
        
        if (!currentUser) {
          throw new Error('User not authenticated');
        }
      } catch (error) {
        console.error('❌ User authentication check failed:', error);
        setAlertConfig({
          title: 'Authentication Error',
          text: 'You must be logged in to delete your account. Please sign in again.',
          type: 'error'
        });
        setShowAlert(true);
        return;
      }
      
      const jwt = await getValidJwt(true); // Force refresh to get fresh token
      console.log('🔑 JWT obtained, length:', jwt ? jwt.length : 'null');
      console.log('🔑 JWT first 50 chars:', jwt ? jwt.substring(0, 50) + '...' : 'null');
      
      const deleteAccountUrl = process.env.EXPO_PUBLIC_APPWRITE_DELETE_ACCOUNT_URL;
      if (!deleteAccountUrl) {
        throw new Error('Delete account URL not configured');
      }
      
      const response = await fetch(deleteAccountUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${jwt}`,
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      
      if (response.ok) {
        console.log('✅ Account deleted successfully');
        
        // Automatically sign out locally after successful deletion
        try {
          await account.deleteSession('current');
          await invalidateUserCaches();
          
          // Clear RevenueCat data as well
          try {
            await resetUser();
            console.log('✅ RevenueCat data cleared after deletion');
          } catch (error) {
            console.error('⚠️ Failed to clear RevenueCat data after deletion:', error);
            // Continue even if RevenueCat reset fails
          }
        } catch (error) {
          console.error('⚠️ Error during local sign out after deletion:', error);
          // Continue even if local sign out fails since account is already deleted
        }
        
        setAlertConfig({
          title: 'Account Deleted',
          text: 'Your account and all associated data have been permanently deleted. You have been signed out.',
          type: 'success',
          onConfirm: () => {
            setShowAlert(false);
            router.replace('/(auth)/signIn');
          }
        });
        setShowAlert(true);
      } else {
        throw new Error(result.error || 'Failed to delete account');
      }
    } catch (error: any) {
      console.error('❌ Account deletion failed:', error);
      setAlertConfig({
        title: 'Deletion Failed',
        text: error.message || 'Failed to delete account. Please try again or contact support.',
        type: 'error'
      });
      setShowAlert(true);
    } finally {
      setDeletingAccount(false);
    }
  };

  const subscriptionInfo = getSubscriptionInfo();

  return (
    <SafeAreaView className="flex-1 bg-[#f7f7fa]" edges={['top']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ 
          backgroundColor: isPremiumMember ? '#4f46e5' : '#F8D63A', 
          height: 120, 
          borderBottomLeftRadius: 32, 
          borderBottomRightRadius: 32,
          position: 'relative'
        }}>
          {/* Premium/Free Badge */}
          {isLoaded && (
            <View className="absolute top-4 right-4">
              <View className={`px-3 py-1 rounded-full ${
                isPremiumMember ? 'bg-yellow-400' : 'bg-indigo-600'
              }`}>
                <Text className={`text-sm font-semibold ${
                  isPremiumMember ? 'text-black' : 'text-white'
                }`}>
                  {isPremiumMember ? 'Premium' : 'Free'}
                </Text>
              </View>
            </View>
          )}
        </View>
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

        {/* Account Section */}
        <View className="mx-5 mt-3 bg-white rounded-2xl shadow-sm p-4">
          <Text className="text-lg font-semibold text-gray-900 mb-3">Account</Text>
          
          <TouchableOpacity
            className="flex-row items-center justify-between py-4 border-b border-gray-100"
            onPress={() => router.push('/(settings)/editProfile')}
          >
            <View className="flex-row items-center">
              <Ionicons name="person-outline" size={20} color="#6b7280" style={{ marginRight: 12 }} />
              <Text className="text-gray-900 font-medium text-base">Account Settings</Text>
            </View>
            <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
          </TouchableOpacity>
          
          {/* Manage Subscription - Only show if user is premium or has revenue cat loaded */}
          {isLoaded && (
            <TouchableOpacity
              className="flex-row items-center justify-between py-4 border-b border-gray-100"
              onPress={() => {
                if (isPremiumMember) {
                  router.push('/(settings)/manageSubscription');
                } else {
                  handleUpgradeToPremium();
                }
              }}
            >
              <View className="flex-row items-center">
                <Ionicons name="card-outline" size={20} color="#6b7280" style={{ marginRight: 12 }} />
                <Text className="text-gray-900 font-medium text-base">
                  {isPremiumMember ? 'Manage Subscription' : 'Upgrade to Premium'}
                </Text>
              </View>
              <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            className="flex-row items-center justify-between py-4 border-b border-gray-100"
            onPress={() => {
              setAlertConfig({
                title: 'Notifications',
                text: 'Notification settings will be available in a future update.',
                type: 'info'
              });
              setShowAlert(true);
            }}
          >
            <View className="flex-row items-center">
              <Ionicons name="notifications-outline" size={20} color="#6b7280" style={{ marginRight: 12 }} />
              <Text className="text-gray-900 font-medium text-base">Notifications</Text>
            </View>
            <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity
            className="flex-row items-center justify-between py-4 border-b border-gray-100"
            onPress={() => {
              Linking.openURL('https://learnreadily.com/privacy-policy').catch(() => {
                setAlertConfig({
                  title: 'Privacy Policy',
                  text: 'Please visit learnreadily.com/privacy-policy to view our privacy policy.',
                  type: 'info'
                });
                setShowAlert(true);
              });
            }}
          >
            <View className="flex-row items-center">
              <Ionicons name="shield-outline" size={20} color="#6b7280" style={{ marginRight: 12 }} />
              <Text className="text-gray-900 font-medium text-base">Privacy Policy</Text>
            </View>
            <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity
            className="flex-row items-center justify-between py-4"
            onPress={() => {
              setAlertConfig({
                title: 'Delete Account',
                text: 'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently removed.',
                type: 'error',
                confirmText: 'Delete',
                cancelText: 'Cancel',
                showCancel: true,
                onConfirm: () => {
                  setShowAlert(false);
                  setShowConfirmDeleteModal(true);
                },
                onCancel: () => setShowAlert(false)
              });
              setShowAlert(true);
            }}
          >
            <View className="flex-row items-center">
              <Ionicons name="trash-outline" size={20} color="#ef4444" style={{ marginRight: 12 }} />
              <Text className="text-red-600 font-medium text-base">Delete Account</Text>
            </View>
            <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* More Section */}
        <View className="mx-5 mt-3 bg-white rounded-2xl shadow-sm p-4">
          <Text className="text-lg font-semibold text-gray-900 mb-3">More</Text>
          
          <TouchableOpacity
            className="flex-row items-center justify-between py-4 border-b border-gray-100"
            onPress={() => {
              const subject = 'Bug Report - Readily App';
              const body = `Please describe the bug you encountered:\n\n1. What happened?\n2. What did you expect to happen?\n3. Steps to reproduce:\n\nDevice Info:\n- App Version: ${require('../../package.json').version || 'Unknown'}\n- Platform: ${Platform.OS}\n\nThank you for helping us improve Readily!`;
              const mailtoUrl = `mailto:support@readily.app?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              
              Linking.openURL(mailtoUrl).catch(() => {
                setAlertConfig({
                  title: 'Report a Bug',
                  text: 'Please email us at support@readily.app with details about the bug you encountered.',
                  type: 'info'
                });
                setShowAlert(true);
              });
            }}
          >
            <View className="flex-row items-center">
              <Ionicons name="warning-outline" size={20} color="#6b7280" style={{ marginRight: 12 }} />
              <Text className="text-gray-900 font-medium text-base">Report a Bug</Text>
            </View>
            <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity
            className="flex-row items-center justify-between py-4 border-b border-gray-100"
            onPress={() => {
              const subject = 'Feature Request - Readily App';
              const body = `I would like to suggest a new feature for Readily:\n\n1. Feature Description:\n2. How would this help you?\n3. Additional details:\n\nThank you for considering my suggestion!`;
              const mailtoUrl = `mailto:support@readily.app?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              
              Linking.openURL(mailtoUrl).catch(() => {
                setAlertConfig({
                  title: 'Feature Request',
                  text: 'Please email us at support@readily.app with your feature suggestions.',
                  type: 'info'
                });
                setShowAlert(true);
              });
            }}
          >
            <View className="flex-row items-center">
              <Ionicons name="bulb-outline" size={20} color="#6b7280" style={{ marginRight: 12 }} />
              <Text className="text-gray-900 font-medium text-base">Feature Request</Text>
            </View>
            <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity
            className="flex-row items-center justify-between py-4"
            onPress={() => {
              const subject = 'Help & Support - Readily App';
              const body = `Hi Readily team,\n\nI need help with:\n\n(Please describe your question or issue)\n\nThank you!`;
              const mailtoUrl = `mailto:contact@learnreadily.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              
              Linking.openURL(mailtoUrl).catch(() => {
                setAlertConfig({
                  title: 'Help & Support',
                  text: 'Please email us at contact@learnreadily.com for assistance.',
                  type: 'info'
                });
                setShowAlert(true);
              });
            }}
          >
            <View className="flex-row items-center">
              <Ionicons name="help-circle-outline" size={20} color="#6b7280" style={{ marginRight: 12 }} />
              <Text className="text-gray-900 font-medium text-base">Help & Support</Text>
            </View>
            <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* Sign Out Section */}
        <View className="mx-5 mt-3 bg-white rounded-2xl shadow-sm p-4" style={{ marginBottom: 40 }}>
          <TouchableOpacity
            className="flex-row items-center justify-between py-4"
            onPress={handleSignOut}
            disabled={signingOut}
          >
            <View className="flex-row items-center">
              <Ionicons name="log-out-outline" size={20} color="#ef4444" style={{ marginRight: 12 }} />
              <Text className="text-red-600 font-medium text-base">{signingOut ? 'Signing Out...' : 'Sign Out'}</Text>
            </View>
            <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Confirm Delete Modal */}
      <Modal
        visible={showConfirmDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!deletingAccount) {
            setShowConfirmDeleteModal(false);
            setConfirmText('');
          }
        }}
      >
        <View style={{ 
          flex: 1, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          justifyContent: 'center', 
          alignItems: 'center',
          paddingHorizontal: 20
        }}>
          <View style={{ 
            backgroundColor: 'white', 
            borderRadius: 20, 
            padding: 24, 
            width: '100%', 
            maxWidth: 400 
          }}>
            {/* Header */}
            <View style={{ 
              flexDirection: 'row', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: 20 
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <AlertTriangle size={24} color="#ef4444" strokeWidth={2} />
                <Text style={{ 
                  fontSize: 18, 
                  fontWeight: 'bold', 
                  color: '#1f2937' 
                }}>
                  Delete Account
                </Text>
              </View>
              <TouchableOpacity 
                onPress={() => {
                  if (!deletingAccount) {
                    setShowConfirmDeleteModal(false);
                    setConfirmText('');
                  }
                }}
                disabled={deletingAccount}
                style={{ 
                  width: 32, 
                  height: 32, 
                  borderRadius: 16, 
                  backgroundColor: deletingAccount ? '#e5e7eb' : '#f3f4f6', 
                  justifyContent: 'center', 
                  alignItems: 'center' 
                }}
              >
                <X size={18} color={deletingAccount ? '#9ca3af' : '#6b7280'} strokeWidth={2} />
              </TouchableOpacity>
            </View>

            {/* Content */}
            <Text style={{ 
              fontSize: 16, 
              color: '#374151', 
              lineHeight: 24, 
              marginBottom: 12 
            }}>
              This is your final warning. Deleting your account will permanently remove all your data, progress, and settings.
            </Text>
            
            <Text style={{ 
              fontSize: 14, 
              color: '#6b7280', 
              lineHeight: 20, 
              marginBottom: 20 
            }}>
              This action cannot be undone. Type <Text style={{ fontWeight: 'bold', color: '#ef4444' }}>confirm</Text> to proceed.
            </Text>

            {/* Text Input */}
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: deletingAccount ? '#d1d5db' : '#e5e7eb',
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 16,
                marginBottom: 20,
                backgroundColor: deletingAccount ? '#f3f4f6' : '#f9fafb',
                color: deletingAccount ? '#9ca3af' : '#000000'
              }}
              placeholder="Type 'confirm' to delete your account"
              value={confirmText}
              onChangeText={deletingAccount ? undefined : setConfirmText}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!deletingAccount}
            />

            {/* Buttons */}
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: deletingAccount ? '#e5e7eb' : '#f8fafc',
                  borderWidth: 1,
                  borderColor: deletingAccount ? '#d1d5db' : '#e2e8f0',
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 12,
                  alignItems: 'center'
                }}
                onPress={() => {
                  if (!deletingAccount) {
                    setShowConfirmDeleteModal(false);
                    setConfirmText('');
                  }
                }}
                disabled={deletingAccount}
              >
                <Text style={{ 
                  color: deletingAccount ? '#9ca3af' : '#475569', 
                  fontSize: 16, 
                  fontWeight: '500' 
                }}>
                  Cancel
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: (confirmText.toLowerCase() === 'confirm' && !deletingAccount) ? '#ef4444' : '#d1d5db',
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 12,
                  alignItems: 'center'
                }}
                onPress={handleConfirmDelete}
                disabled={confirmText.toLowerCase() !== 'confirm' || deletingAccount}
              >
                <Text style={{ 
                  color: 'white', 
                  fontSize: 16, 
                  fontWeight: '600' 
                }}>
                  {deletingAccount ? 'Deleting...' : 'Delete Account'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        onConfirm={alertConfig.onConfirm}
        onCancel={alertConfig.onCancel}
        showCancel={alertConfig.showCancel}
      />
    </SafeAreaView>
  );
}
