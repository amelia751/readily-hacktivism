import CustomAlert from '@/components/ui/CustomAlert';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Linking, Platform, SafeAreaView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';

export default function AgeVerification() {
  const router = useRouter();
  const [birthYear, setBirthYear] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
    onConfirm?: () => void;
  }>({
    title: '',
    text: '',
    type: 'info'
  });

  const showCustomAlert = (title: string, text: string, type: 'info' | 'success' | 'warning' | 'error' = 'info', onConfirm?: () => void) => {
    setAlertConfig({ title, text, type, onConfirm });
    setShowAlert(true);
  };

  const openTermsAndConditions = () => {
    Linking.openURL('https://learnreadily.com/terms-and-conditions');
  };

  const openPrivacyPolicy = () => {
    Linking.openURL('https://learnreadily.com/privacy');
  };

  const handleContinue = () => {
    if (!birthYear.trim()) {
      showCustomAlert('Required', 'Please enter your birth year to continue.', 'warning');
      return;
    }

    const year = parseInt(birthYear);
    const currentYear = new Date().getFullYear();
    
    // Validate year format
    if (isNaN(year) || year < 1900 || year > currentYear) {
      showCustomAlert('Invalid Year', 'Please enter a valid birth year.', 'error');
      return;
    }

    // Calculate age
    const age = currentYear - year;

    if (age < 13) {
      showCustomAlert(
        'Age Requirement Not Met',
        'Readily is available for users 13 years or older. We apologize for any inconvenience.',
        'warning'
      );
      return;
    }

    // Store age verification (you might want to save this in your user data)
    setIsLoading(true);
    
    // Continue to next onboarding step
    setTimeout(() => {
      setIsLoading(false);
      router.push('/createProfile'); // or your next onboarding step
    }, 500);
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const handleAlertClose = () => {
    setShowAlert(false);
    if (alertConfig.onConfirm) {
      alertConfig.onConfirm();
    }
  };

  return (
    <SafeAreaView className="flex-1 justify-between items-center bg-white pt-16 pb-10">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 w-full"
      >
        <TouchableWithoutFeedback onPress={dismissKeyboard}>
          <View className="flex-1 px-6 justify-between">
            {/* Header */}
            <View className="items-center mt-20 -mb-24">
              <Text className="text-[25px] font-bold text-center mb-2">
                Verifying Your Age
              </Text>
              <Text className="text-[16px] text-gray-600 text-center">
                Before creating your profile, we need to verify that you are 13 years or older
              </Text>
            </View>

            {/* Illustration */}
            <View className="items-center mt-2">
              <LottieView
                source={require('@/assets/lottie/journey-start.json')}
                autoPlay
                loop
                style={{ 
                  width: Platform.OS === 'ios' ? 280 : 220, 
                  height: Platform.OS === 'ios' ? 280 : 220 
                }}
              />
            </View>

            {/* Age Input */}
            <View className="-mt-12">
              <Text className="text-lg font-semibold mb-4 text-center">
                What year were you born?
              </Text>
              
              <View className="items-center">
                <TextInput
                  className="border-2 border-gray-300 rounded-xl px-4 py-4 text-center text-xl font-semibold w-32"
                  style={{
                    textAlignVertical: 'center',
                    includeFontPadding: false,
                    lineHeight: Platform.OS === 'ios' ? 24 : undefined,
                  }}
                  placeholder="YYYY"
                  placeholderTextColor="#9CA3AF"
                  value={birthYear}
                  onChangeText={setBirthYear}
                  keyboardType="numeric"
                  maxLength={4}
                  returnKeyType="done"
                  onSubmitEditing={dismissKeyboard}
                />
              </View>
              
              <Text className="text-sm text-gray-500 text-center mt-3">
                Readily is available for users 13 years or older
              </Text>
            </View>

            {/* Continue Button */}
            <View className="justify-end">
              <TouchableOpacity
                className={`bg-indigo-600 rounded-full py-4 ${isLoading ? 'opacity-50' : ''}`}
                onPress={handleContinue}
                disabled={isLoading}
              >
                <Text className="text-white text-center text-lg font-semibold">
                  {isLoading ? 'Verifying...' : 'Continue'}
                </Text>
              </TouchableOpacity>
              
              <View className="flex-row justify-center items-center flex-wrap px-2 mt-4">
                <Text className="text-xs text-gray-400 text-center leading-5">By continuing, you confirm that you are 13 years or older and agree to </Text>
                <TouchableOpacity onPress={openTermsAndConditions}>
                  <Text className="text-xs text-indigo-600 underline">Terms of Service</Text>
                </TouchableOpacity>
                <Text className="text-xs text-gray-400"> and </Text>
                <TouchableOpacity onPress={openPrivacyPolicy}>
                  <Text className="text-xs text-indigo-600 underline">Privacy Policy</Text>
                </TouchableOpacity>
                <Text className="text-xs text-gray-400">.</Text>
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      <CustomAlert
        visible={showAlert}
        onClose={handleAlertClose}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </SafeAreaView>
  );
} 