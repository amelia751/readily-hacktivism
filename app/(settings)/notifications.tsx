import CustomAlert from '@/components/ui/CustomAlert';
import { OneSignal } from 'react-native-onesignal';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bell, BellOff } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Linking, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
export default function NotificationSettings() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [canRequestPermission, setCanRequestPermission] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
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

  // Check current notification status
  const checkNotificationStatus = async () => {
    try {
      setLoading(true);
      const hasPermission = await OneSignal.Notifications.getPermissionAsync();
      const canRequest = await OneSignal.Notifications.canRequestPermission();
      
      setNotificationsEnabled(hasPermission);
      setCanRequestPermission(canRequest);
    } catch {
      // console.error('Error checking notification status:', error);
      setNotificationsEnabled(false);
      setCanRequestPermission(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkNotificationStatus();

    // Listen for app state changes to refresh status when user returns
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active') {
        // App became active, refresh notification status
        checkNotificationStatus();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, []);

  // Handle notification toggle
  const handleToggleNotifications = async () => {
    if (notificationsEnabled) {
      // If notifications are enabled, show options for disabling
      setAlertConfig({
        title: 'Disable Notifications',
        text: 'To completely disable push notifications, you need to turn them off in your device settings. Would you like me to open the settings for you?',
        type: 'warning',
        confirmText: 'Disable',
        cancelText: 'Cancel',
        showCancel: true,
        onConfirm: async () => {
          setShowAlert(false);
          try {
            // Try to open the app settings
            await Linking.openSettings();
          } catch {
            // If opening settings fails, show manual instructions
            setAlertConfig({
              title: 'Manual Steps',
              text: 'Please go to your device Settings > Apps > Readily > Notifications and turn them off manually.',
              type: 'info'
            });
            setShowAlert(true);
          }
        },
        onCancel: () => setShowAlert(false)
      });
      setShowAlert(true);
    } else {
      // If notifications are disabled, request permission
      if (canRequestPermission) {
        try {
          setLoading(true);
          const granted = await OneSignal.Notifications.requestPermission(true);
          
          if (granted) {
            setNotificationsEnabled(true);
            setCanRequestPermission(false);
            setAlertConfig({
              title: 'Success!',
              text: 'Notifications have been enabled successfully.',
              type: 'success'
            });
          } else {
            setAlertConfig({
              title: 'Permission Denied',
              text: 'Notification permission was denied. You can enable it later in your device settings.',
              type: 'warning'
            });
          }
          setShowAlert(true);
        } catch {
          // console.error('Error requesting notification permission:', error);
          setAlertConfig({
            title: 'Error',
            text: 'Failed to request notification permission. Please try again.',
            type: 'error'
          });
          setShowAlert(true);
        } finally {
          setLoading(false);
        }
      } else {
        // Can't request permission, direct user to settings
        setAlertConfig({
          title: 'Enable in Settings',
          text: 'To enable notifications, please go to your device Settings > Readily > Notifications and turn them on.',
          type: 'info',
          confirmText: 'Enable',
          cancelText: 'Cancel',
          showCancel: true,
          onConfirm: async () => {
            setShowAlert(false);
            try {
              // Try to open the app settings
              await Linking.openSettings();
            } catch {
              // If opening settings fails, show manual instructions
              setAlertConfig({
                title: 'Manual Steps',
                text: 'Please go to your device Settings > Apps > Readily > Notifications and turn them on manually.',
                type: 'info'
              });
              setShowAlert(true);
            }
          },
          onCancel: () => setShowAlert(false)
        });
        setShowAlert(true);
      }
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-[#f8fafc]">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#f8fafc]" edges={['top']}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8, backgroundColor: '#f8fafc' }}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={28} color="#374151" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-900">Notifications</Text>
        <View className="w-7" />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Notification Status Card */}
        <View className="mx-6 mt-6">
          <View className={`${notificationsEnabled ? 'bg-emerald-500' : 'bg-gray-500'} rounded-3xl p-6`}>
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className="w-10 h-10 bg-white/20 rounded-xl items-center justify-center mr-3">
                  {notificationsEnabled ? (
                    <Bell size={20} color="white" />
                  ) : (
                    <BellOff size={20} color="white" />
                  )}
                </View>
                <Text className="text-white text-lg font-bold">
                  {notificationsEnabled ? 'Notifications Enabled' : 'Notifications Disabled'}
                </Text>
              </View>
            </View>
            <Text className="text-white/80 text-sm mt-2">
              {notificationsEnabled 
                ? 'You will receive push notifications for learning reminders and updates.'
                : 'You will not receive any push notifications from the app.'
              }
            </Text>
          </View>
        </View>

        {/* Notification Settings Card */}
        <View className="mx-6 mt-6">
          <View className="bg-white rounded-3xl">
            <View className="p-6">
              <Text className="text-lg font-bold text-gray-900 mb-6">Settings</Text>
              
              {/* Push Notifications Toggle */}
              <View className="flex-row items-center justify-between py-4 border-b border-gray-100">
                <View className="flex-row items-center flex-1">
                  <View className={`w-10 h-10 ${notificationsEnabled ? 'bg-emerald-500' : 'bg-gray-400'} rounded-2xl items-center justify-center mr-4`}>
                    {notificationsEnabled ? (
                      <Bell size={20} color="white" />
                    ) : (
                      <BellOff size={20} color="white" />
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className="text-base text-gray-900 font-medium">Push Notifications</Text>
                    <Text className="text-sm text-gray-500 mt-1">Receive notifications for learning reminders and updates</Text>
                  </View>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={handleToggleNotifications}
                  trackColor={{ false: '#f3f4f6', true: '#10b981' }}
                  thumbColor={notificationsEnabled ? '#ffffff' : '#ffffff'}
                />
              </View>

            </View>
          </View>
        </View>

        {/* Notification Types Card */}
        <View className="mx-6 mt-6 mb-8">
          <View className="bg-white rounded-3xl">
            <View className="p-6">
              <Text className="text-lg font-bold text-gray-900 mb-6">Notification Types</Text>
              
              {[
                { icon: 'flame', color: '#f59e0b', title: 'Daily Streaks', description: 'Reminders to maintain your learning streak' },
                { icon: 'book', color: '#10b981', title: 'Learning Reminders', description: 'Gentle nudges to continue your lessons' },
                { icon: 'chatbox', color: '#3b82f6', title: 'Messages', description: 'Chat messages from AI tutors and friends' },
                { icon: 'trophy', color: '#8b5cf6', title: 'Challenges', description: 'New challenges and achievements' },
              ].map((item, index) => (
                <View key={index} className={`flex-row items-center py-4 ${index < 3 ? 'border-b border-gray-100' : ''}`}>
                  <View className="w-10 h-10 rounded-2xl items-center justify-center mr-4" style={{ backgroundColor: item.color }}>
                    <Ionicons name={item.icon as any} size={20} color="white" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base text-gray-900 font-medium">{item.title}</Text>
                    <Text className="text-sm text-gray-500 mt-1">{item.description}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Custom Alert */}
      <CustomAlert
        visible={showAlert}
        title={alertConfig.title}
        message={alertConfig.text}
        type={alertConfig.type}
        onClose={() => setShowAlert(false)}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        onConfirm={alertConfig.onConfirm}
        onCancel={alertConfig.onCancel}
        showCancel={alertConfig.showCancel}
      />
    </SafeAreaView>
  );
}