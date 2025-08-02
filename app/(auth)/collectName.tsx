import CustomAlert from '@/components/ui/CustomAlert';
import { ensureUserProfile, getCurrentUser, updateUserName } from '@/lib/appwrite';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Linking, Platform, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';

export default function CollectName() {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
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

  const openTermsAndConditions = () => {
    Linking.openURL('https://learnreadily.com/terms-and-conditions');
  };

  const handleSaveName = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      setAlertConfig({
        title: 'Required',
        text: 'Please enter both first and last name.',
        type: 'warning'
      });
      setShowAlert(true);
      return;
    }

    setLoading(true);
    try {
      await updateUserName(`${firstName} ${lastName}`);
      const user = await getCurrentUser();
      if (user) {
        const statusProfile = await ensureUserProfile(user.$id);
        if (statusProfile === 'new') {
          router.replace('/(onboarding)/getStarted');
          return;
        }
      }
      setAlertConfig({
        title: 'Success',
        text: 'Account created!',
        type: 'success'
      });
      setShowAlert(true);
      router.replace('/(tabs)'); // Go to home screen
    } catch (error) {
      setAlertConfig({
        title: 'Error',
        text: 'Failed to save name.',
        type: 'error'
      });
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={60}
    >
      <View style={{ flex: 1, width: '100%', justifyContent: 'center', paddingHorizontal: 24 }}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View className="w-full items-center">
            <Image source={require('@/assets/images/about-you.png')} className="w-80 h-72 mb-8" resizeMode="contain" />
            <Text className="text-[27px] font-poppins font-bold mb-2 text-center">About You</Text>
            <Text className="text-[16px] font-poppins mb-4 text-center">What should we call you?</Text>
            <View className="w-full items-left">
              <Text className="text-base font-poppins mb-1 ml-1 text-left text-[#5A5A5A] text-[16px]">First Name</Text>
              <TextInput
                className="w-full border border-gray-400 text-[15px] rounded-xl px-4 py-3 mb-4"
                placeholder="Enter your first name"
                value={firstName}
                onChangeText={setFirstName}
                placeholderTextColor="#A4A2A8"
                style={{ color: 'black' }}
              />
              <Text className="text-base font-poppins mb-1 ml-1 text-left text-[#5A5A5A] text-[16px]">Last Name</Text>
              <TextInput
                className="w-full border border-gray-400 text-[15px] rounded-xl px-4 py-3 mb-4"
                placeholder="Enter your last name"
                value={lastName}
                onChangeText={setLastName}
                placeholderTextColor="#A4A2A8"
                style={{ color: 'black' }}
              />
              <TouchableOpacity
                className="w-full bg-[#5246CF] rounded-xl py-3"
                onPress={handleSaveName}
                disabled={loading || !firstName || !lastName}
              >
                <Text className="text-white text-center font-base text-xl">
                  {loading ? 'Saving...' : 'Continue'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </View>
      
      <Text className="text-xs text-gray-400 text-center absolute bottom-6 left-6 right-6">
        By continuing, you confirm that you understand and agree to our{' '}
        <Text className="text-indigo-500 underline" onPress={openTermsAndConditions}>terms and conditions</Text>.
      </Text>
      
      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </KeyboardAvoidingView>
  );
} 