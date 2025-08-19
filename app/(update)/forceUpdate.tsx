import { getCurrentAppVersion, getStoreUrl } from '@/utils/versionCheck';
import * as WebBrowser from 'expo-web-browser';
import LottieView from 'lottie-react-native';
import { useEffect, useState } from 'react';
import { Alert, Dimensions, Linking, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ForceUpdateProps {
  latestVersion?: string;
  releaseNotes?: string;
}

const { width } = Dimensions.get('window');

export default function ForceUpdate() {
  const [currentVersion, setCurrentVersion] = useState<string>('');
  const [latestVersion, setLatestVersion] = useState<string>('');
  const [releaseNotes, setReleaseNotes] = useState<string>('');

  useEffect(() => {
    // Get version info from navigation params or URL params
    const current = getCurrentAppVersion();
    setCurrentVersion(current);
    
    // In a real implementation, you might get these from route params
    // For now, they'll be passed via global state or route params
    setLatestVersion('1.0.2'); // This would come from the version check
    setReleaseNotes('Bug fixes and performance improvements'); // This would come from the database
  }, []);

  const handleUpdateNow = async () => {
    try {
      const storeUrl = getStoreUrl();
      
      if (Platform.OS === 'ios') {
        // On iOS, try to open the App Store app directly
        const appStoreUrl = storeUrl;
        const canOpen = await Linking.canOpenURL(appStoreUrl);
        
        if (canOpen) {
          await Linking.openURL(appStoreUrl);
        } else {
          // Fallback to web browser
          await WebBrowser.openBrowserAsync(appStoreUrl);
        }
      } else {
        // On Android, open Play Store
        const playStoreUrl = storeUrl;
        const canOpen = await Linking.canOpenURL(playStoreUrl);
        
        if (canOpen) {
          await Linking.openURL(playStoreUrl);
        } else {
          Alert.alert(
            'Update Required', 
            'Please update the app from the Play Store to continue using Readily.',
            [{ text: 'OK' }]
          );
        }
      }
    } catch (error) {
      console.error('Error opening store:', error);
      Alert.alert(
        'Update Required',
        `Please visit the ${Platform.OS === 'ios' ? 'App Store' : 'Play Store'} to update Readily to the latest version.`,
        [{ text: 'OK' }]
      );
    }
  };

  const handleLearnMore = async () => {
    try {
      // You could open a web page with more detailed release notes
      const learnMoreUrl = 'https://readily.app/updates'; // Update with your actual URL
      await WebBrowser.openBrowserAsync(learnMoreUrl);
    } catch (error) {
      console.error('Error opening learn more URL:', error);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView 
        className="flex-1 px-6" 
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center mb-8">
          {/* Update Animation */}
          <LottieView
            source={require('@/assets/lottie/interactive-learning.json')}
            autoPlay
            loop
            style={{ width: width * 0.6, height: width * 0.6, marginBottom: 20 }}
          />
          
          {/* Title */}
          <Text className="text-3xl font-bold text-center text-gray-900 mb-4">
            Update Required
          </Text>
          
          {/* Subtitle */}
          <Text className="text-lg text-center text-gray-600 mb-8 leading-6">
            A new version of Readily is available with exciting improvements and bug fixes!
          </Text>
        </View>

        {/* Version Info */}
        <View className="bg-gray-50 rounded-2xl p-6 mb-8">
          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-1">
              <Text className="text-sm font-medium text-gray-500 mb-1">Current Version</Text>
              <Text className="text-lg font-semibold text-gray-900">{currentVersion}</Text>
            </View>
            <View className="w-px h-12 bg-gray-300 mx-4" />
            <View className="flex-1 items-end">
              <Text className="text-sm font-medium text-gray-500 mb-1">Latest Version</Text>
              <Text className="text-lg font-semibold text-indigo-600">{latestVersion}</Text>
            </View>
          </View>
          
          {/* Release Notes */}
          {releaseNotes && (
            <View className="border-t border-gray-200 pt-4">
              <Text className="text-sm font-medium text-gray-500 mb-2">What's New</Text>
              <Text className="text-gray-700 leading-5">{releaseNotes}</Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View className="space-y-4">
          {/* Primary Update Button */}
          <TouchableOpacity
            className="bg-indigo-600 rounded-2xl py-4 px-6 shadow-sm"
            onPress={handleUpdateNow}
            activeOpacity={0.8}
          >
            <Text className="text-white text-lg font-semibold text-center">
              Update Now
            </Text>
          </TouchableOpacity>
          
        </View>

        {/* Footer Note */}
        <View className="mt-8 pt-6 border-t border-gray-100">
          <Text className="text-center text-sm text-gray-500 leading-5">
            This update is required to continue using Readily and access the latest language learning features.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}