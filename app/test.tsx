import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomAlert from '../components/ui/CustomAlert';

export default function TestScreen() {
  const router = useRouter();
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title?: string;
    text: string;
    type?: 'info' | 'success' | 'warning' | 'error';
    showCancel?: boolean;
    confirmText?: string;
    cancelText?: string;
  }>({
    visible: false,
    text: '',
  });

  const showAlert = (config: typeof alertConfig) => {
    setAlertConfig({ ...config, visible: true });
  };

  const hideAlert = () => {
    setAlertConfig(prev => ({ ...prev, visible: false }));
  };

  const handleConfirm = () => {
    console.log('Confirmed!');
    hideAlert();
  };

  const handleCancel = () => {
    console.log('Cancelled!');
    hideAlert();
  };

  return (
    <>
      <StatusBar style="dark" />
      <SafeAreaView className="flex-1 bg-slate-50">
        <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <View className="mb-8 items-center">
            <TouchableOpacity 
              className="self-start py-2 px-3 bg-white rounded-lg border border-slate-200 mb-4"
              onPress={() => router.back()}
            >
              <Text className="text-base text-indigo-600 font-inter-medium">← Back</Text>
            </TouchableOpacity>
            <Text className="text-3xl font-bold text-slate-800 font-inter-bold text-center mb-2">
              Custom Alert Testing
            </Text>
            <Text className="text-base text-slate-600 font-inter-regular text-center leading-6 px-5">
              Test our beautiful custom alert component with different types and configurations
            </Text>
          </View>

          <View className="mb-8">
            <Text className="text-xl font-semibold text-gray-700 font-inter-semibold mb-4">
              Alert Types
            </Text>
            
            <TouchableOpacity
              className="bg-blue-500 py-4 px-5 rounded-xl mb-3 items-center shadow-sm"
              onPress={() => showAlert({
                visible: false,
                type: 'info',
                title: 'Information',
                text: 'This is an informational alert. It provides helpful information to the user.',
              })}
            >
              <Text className="text-white text-base font-semibold font-inter-semibold">Show Info Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-emerald-500 py-4 px-5 rounded-xl mb-3 items-center shadow-sm"
              onPress={() => showAlert({
                visible: false,
                type: 'success',
                title: 'Success!',
                text: 'Your action was completed successfully. Everything went as expected.',
              })}
            >
              <Text className="text-white text-base font-semibold font-inter-semibold">Show Success Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-amber-500 py-4 px-5 rounded-xl mb-3 items-center shadow-sm"
              onPress={() => showAlert({
                visible: false,
                type: 'warning',
                title: 'Warning',
                text: 'Please be careful! This action may have unintended consequences.',
              })}
            >
              <Text className="text-white text-base font-semibold font-inter-semibold">Show Warning Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-red-500 py-4 px-5 rounded-xl mb-3 items-center shadow-sm"
              onPress={() => showAlert({
                visible: false,
                type: 'error',
                title: 'Error Occurred',
                text: 'Something went wrong. Please try again or contact support.',
              })}
            >
              <Text className="text-white text-base font-semibold font-inter-semibold">Show Error Alert</Text>
            </TouchableOpacity>
          </View>

          <View className="mb-8">
            <Text className="text-xl font-semibold text-gray-700 font-inter-semibold mb-4">
              Interactive Alerts
            </Text>
            
            <TouchableOpacity
              className="bg-indigo-600 py-4 px-5 rounded-xl mb-3 items-center shadow-sm"
              onPress={() => showAlert({
                visible: false,
                type: 'warning',
                title: 'Delete Item',
                text: 'Are you sure you want to delete this item? This action cannot be undone.',
                showCancel: true,
                confirmText: 'Delete',
                cancelText: 'Keep',
              })}
            >
              <Text className="text-white text-base font-semibold font-inter-semibold">Show Confirmation Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-indigo-600 py-4 px-5 rounded-xl mb-3 items-center shadow-sm"
              onPress={() => showAlert({
                visible: false,
                type: 'info',
                text: 'This is a simple alert with just an OK button and no title.',
                confirmText: 'Got it',
              })}
            >
              <Text className="text-white text-base font-semibold font-inter-semibold">Show Simple Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-indigo-600 py-4 px-5 rounded-xl mb-3 items-center shadow-sm"
              onPress={() => showAlert({
                visible: false,
                type: 'success',
                title: 'Practice Complete',
                text: 'Congratulations! You\'ve completed today\'s language practice session. You earned 50 XP points!',
                confirmText: 'Continue Learning',
              })}
            >
              <Text className="text-white text-base font-semibold font-inter-semibold">Show Practice Alert</Text>
            </TouchableOpacity>
          </View>

          <View className="mb-8">
            <Text className="text-xl font-semibold text-gray-700 font-inter-semibold mb-4">
              Long Text Example
            </Text>
            
            <TouchableOpacity
              className="bg-indigo-600 py-4 px-5 rounded-xl mb-3 items-center shadow-sm"
              onPress={() => showAlert({
                visible: false,
                type: 'info',
                title: 'Terms and Conditions',
                text: 'By continuing to use this app, you agree to our terms of service and privacy policy. Your data will be processed according to our guidelines to provide you with the best learning experience possible.',
                showCancel: true,
                confirmText: 'I Agree',
                cancelText: 'Not Now',
              })}
            >
              <Text className="text-white text-base font-semibold font-inter-semibold">Show Long Text Alert</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <CustomAlert
          visible={alertConfig.visible}
          onClose={hideAlert}
          title={alertConfig.title}
          text={alertConfig.text}
          type={alertConfig.type}
          showCancel={alertConfig.showCancel}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      </SafeAreaView>
    </>
  );
} 