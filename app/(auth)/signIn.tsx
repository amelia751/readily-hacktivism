import CustomAlert from '@/components/ui/CustomAlert';
import { ensureUserProfile, getCurrentUser, loginWithApple, loginWithFacebook, loginWithGoogle } from '@/lib/appwrite';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Linking, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const SignIn = () => {
 const router = useRouter();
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

 const handleGoogleSignIn = async () => {
  try {
    await loginWithGoogle();
    console.log("🍎 DEBUG: Google OAuth completed, checking user status...");
    
    // Get the current user after successful OAuth
    const user = await getCurrentUser();
    if (user) {
      console.log("�� DEBUG: User found, checking name:", user.name);
      
      // Check if user has a name (some OAuth users might not share their name)
      if (!user.name || user.name.trim() === '') {
        console.log("🍎 DEBUG: No name found, redirecting to name collection");
        router.replace('/(auth)/collectName');
        return;
      }
      
      console.log("🍎 DEBUG: User has name, ensuring profile...");
      const statusProfile = await ensureUserProfile(user.$id);
      if (statusProfile === 'new') {
        console.log("🍎 DEBUG: New user detected, redirecting to onboarding");
        router.replace('/(onboarding)/getStarted');
        return;
      }
      console.log("🍎 DEBUG: Existing user, going to home");
    }
    
    setAlertConfig({
      title: 'Success',
      text: 'Logged in with Google!',
      type: 'success'
    });
    setShowAlert(true);
    router.replace('/(tabs)');
  } catch (error) {
    console.log("🍎 DEBUG: Google login error:", error);
    setAlertConfig({
      title: 'Login Failed',
      text: 'Google login failed.',
      type: 'error'
    });
    setShowAlert(true);
  }
};

 const handleFacebookSignIn = async () => {
  try {
    await loginWithFacebook();
    console.log("🍎 DEBUG: Facebook OAuth completed, checking user status...");
    
    // Get the current user after successful OAuth
    const user = await getCurrentUser();
    if (user) {
      console.log("🍎 DEBUG: User found, checking name:", user.name);
      
      // Check if user has a name (some OAuth users might not share their name)
      if (!user.name || user.name.trim() === '') {
        console.log("🍎 DEBUG: No name found, redirecting to name collection");
        router.replace('/(auth)/collectName');
        return;
      }
      
      console.log("🍎 DEBUG: User has name, ensuring profile...");
      const statusProfile = await ensureUserProfile(user.$id);
      if (statusProfile === 'new') {
        console.log("🍎 DEBUG: New user detected, redirecting to onboarding");
        router.replace('/(onboarding)/getStarted');
        return;
      }
      console.log("🍎 DEBUG: Existing user, going to home");
    }
    
    setAlertConfig({
      title: 'Success',
      text: 'Logged in with Facebook!',
      type: 'success'
    });
    setShowAlert(true);
    router.replace('/(tabs)');
  } catch (error) {
    console.log("🍎 DEBUG: Facebook login error:", error);
    setAlertConfig({
      title: 'Login Failed',
      text: 'Facebook login failed.',
      type: 'error'
    });
    setShowAlert(true);
  }
};

 const handleAppleSignIn = async () => {
  console.log("🍎 DEBUG: handleAppleSignIn started");
  try {
    console.log("🍎 DEBUG: About to call loginWithApple");
    await loginWithApple();
    console.log("🍎 DEBUG: Apple OAuth completed, checking user status...");
    
    // Get the current user after successful OAuth
    const user = await getCurrentUser();
    if (user) {
      console.log("�� DEBUG: User found, checking name:", user.name);
      
      // Check if user has a name (Apple users might not share their name)
      if (!user.name || user.name.trim() === '') {
        console.log("🍎 DEBUG: No name found, redirecting to name collection");
        router.replace('/(auth)/collectName');
        return;
      }
      
      console.log("🍎 DEBUG: User has name, ensuring profile...");
      const statusProfile = await ensureUserProfile(user.$id);
      if (statusProfile === 'new') {
        console.log("🍎 DEBUG: New user detected, redirecting to onboarding");
        router.replace('/(onboarding)/getStarted');
        return;
      }
      console.log("🍎 DEBUG: Existing user, going to home");
    }
    
    setAlertConfig({
      title: 'Success',
      text: 'Logged in with Apple!',
      type: 'success'
    });
    setShowAlert(true);
    router.replace('/(tabs)');
  } catch (error) {
    console.log("🍎 DEBUG: Apple login error:", error);
    setAlertConfig({
      title: 'Login Failed',
      text: 'Apple login failed.',
      type: 'error'
    });
    setShowAlert(true);
  }
};

 const openTermsAndConditions = () => {
   Linking.openURL('https://learnreadily.com/terms-and-conditions');
 };

 return (
   <KeyboardAvoidingView
     className="flex-1 bg-white"
     behavior={Platform.OS === 'ios' ? 'padding' : undefined}
     keyboardVerticalOffset={60}
   >
     {/* Remove Bolt Badge */}

     <ScrollView
       contentContainerStyle={{
         flexGrow: 1,
         justifyContent: 'center',
         alignItems: 'center',
         paddingHorizontal: 24,
       }}
       keyboardShouldPersistTaps="handled"
     >
       <View style={{ flex: 1, width: '100%', justifyContent: 'center' }}>
         {/* Illustration */}
         <View className="w-full items-center mt-2 mb-2">
           <Image
             source={require('@/assets/images/signIn.png')}
             className="w-96 h-96"
             resizeMode="contain"
           />
         </View>
         {/* Welcome Text */}
         <Text className="font-semibold text-[#757575] text-center mb-2" style={{ fontSize: 20 }}>Welcome to Readily</Text>
         <Text className="text-[#393B3C] text-center font-bold mb-8" style={{ fontSize: 22 }}>
           Your journey to mastering{"\n"}any language starts here!
         </Text>
         {/* Sign-in Buttons */}
         <View className="w-full mb-8">
           <TouchableOpacity
             className="flex-row items-center border border-[#757575] rounded-xl py-3 px-4 mb-3 bg-white"
             onPress={handleGoogleSignIn}
           >
             <Image source={require('@/assets/icons/google.png')} className="w-6 h-6 mr-3" />
             <Text className="text-[#757575] font-medium font-helvetica" style={{ fontSize: 16 }}>Continue with Google</Text>
           </TouchableOpacity>
           <TouchableOpacity
             className="flex-row items-center rounded-xl py-3 px-4 mb-3 bg-[#0080FF]"
             onPress={handleFacebookSignIn}
           >
             <Image source={require('@/assets/icons/facebook.png')} className="w-6 h-6 mr-3" style={{ tintColor: 'white' }}/>
             <Text className="text-white font-medium font-helvetica" style={{ fontSize: 16 }}>Continue with Facebook</Text>
           </TouchableOpacity>
           <TouchableOpacity 
             className="flex-row items-center rounded-xl py-3 px-4 mb-3 bg-black"
             onPress={handleAppleSignIn}
           >
             <Image source={require('@/assets/icons/apple.png')} className="w-6 h-6 mr-3" style={{ tintColor: 'white' }}/>
             <Text className="text-white font-medium font-helvetica" style={{ fontSize: 16 }}>Continue with Apple</Text>
           </TouchableOpacity>
           <TouchableOpacity
             className="flex-row items-center rounded-xl py-3 px-4 mb-3 bg-indigo-500"
             onPress={() => router.push('/(auth)/EmailOtp')}
           >
               <Image source={require('@/assets/icons/envelope.png')} className="w-6 h-6 mr-3" style={{ tintColor: 'white' }} />
             <Text className="text-white font-medium font-helvetica" style={{ fontSize: 16 }}>Continue with email</Text>
           </TouchableOpacity>
         </View>
         {/* Terms and Conditions */}
         <View className="flex-row justify-center items-center flex-wrap px-2">
           <Text className="text-gray-600 text-sm text-center">By continuing, you agree to our </Text>
           <TouchableOpacity onPress={openTermsAndConditions}>
             <Text className="text-indigo-500 underline">terms and conditions</Text>
           </TouchableOpacity>
           <Text className="text-gray-600 text-sm">.</Text>
         </View>
       </View>
     </ScrollView>

     <CustomAlert
       visible={showAlert}
       onClose={() => setShowAlert(false)}
       title={alertConfig.title}
       text={alertConfig.text}
       type={alertConfig.type}
     />
   </KeyboardAvoidingView>
 );
};

export default SignIn;