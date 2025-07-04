import CustomAlert from '@/components/ui/CustomAlert';
import { loginWithFacebook, loginWithGoogle } from '@/lib/appwrite';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';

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
     setAlertConfig({
       title: 'Success',
       text: 'Logged in with Google!',
       type: 'success'
     });
     setShowAlert(true);
     router.replace('/(tabs)');
   } catch (error) {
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
     setAlertConfig({
       title: 'Success',
       text: 'Logged in with Facebook!',
       type: 'success'
     });
     setShowAlert(true);
     router.replace('/(tabs)');
   } catch (error) {
     setAlertConfig({
       title: 'Login Failed',
       text: 'Facebook login failed.',
       type: 'error'
     });
     setShowAlert(true);
   }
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
           <TouchableOpacity className="flex-row items-center rounded-xl py-3 px-4 mb-3 bg-black">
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
         <Text className="text-sm text-gray-400 text-center mt-2 mb-8">
           By continuing, you confirm that you understand and agree to our{' '}
           <Text className="text-indigo-500 underline">terms and conditions</Text>.
         </Text>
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