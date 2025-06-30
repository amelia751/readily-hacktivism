import { ensureUserProfile, getCurrentUser, loginWithFacebook, loginWithGoogle } from '@/lib/appwrite';
import { useRouter } from 'expo-router';
import { Alert, Image, KeyboardAvoidingView, Linking, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';


const SignIn = () => {
 const router = useRouter();

 const openBoltWebsite = () => {
   Linking.openURL('https://bolt.new/');
 };

 const handleGoogleSignIn = async () => {
   const success = await loginWithGoogle();
   if (success) {
     const user = await getCurrentUser();
     if (user) {
       const statusProfile = await ensureUserProfile(user.$id);
       if (statusProfile === 'new') {
         router.replace('/(onboarding)/getStarted');
         return;
       }
     }
     Alert.alert('Success', 'Logged in with Google!');
     router.replace('/');
   } else {
     Alert.alert('Error', 'Google login failed.');
   }
 };


 const handleFacebookSignIn = async () => {
   const success = await loginWithFacebook();
   if (success) {
     const user = await getCurrentUser();
     if (user) {
       const statusProfile = await ensureUserProfile(user.$id);
       if (statusProfile === 'new') {
         router.replace('/(onboarding)/getStarted');
         return;
       }
     }
     Alert.alert('Success', 'Logged in with Facebook!');
     router.replace('/');
   } else {
     Alert.alert('Error', 'Facebook login failed.');
   }
 };


 return (
   <KeyboardAvoidingView
     className="flex-1 bg-white"
     behavior={Platform.OS === 'ios' ? 'padding' : undefined}
     keyboardVerticalOffset={60}
   >
     {/* Bolt Badge */}
     <TouchableOpacity
       className="absolute top-16 right-4 z-50"
       onPress={openBoltWebsite}
       style={{
         shadowColor: '#000',
         shadowOffset: { width: 0, height: 2 },
         shadowOpacity: 0.1,
         shadowRadius: 4,
         elevation: 5,
       }}
     >
       <Image
         source={require('@/assets/icons/bolt-black.png')}
         style={{ width: 40, height: 40 }}
         resizeMode="contain"
       />
     </TouchableOpacity>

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
   </KeyboardAvoidingView>
 );
};


export default SignIn;