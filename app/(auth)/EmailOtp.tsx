import CustomAlert from '@/components/ui/CustomAlert';
import { createDemoSession, ensureUserProfile, getCurrentUser, startEmailOtp, updateUserName, verifyEmailOtp } from '@/lib/appwrite';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Linking, Platform, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';

export default function EmailOtpScreen() {
 const [step, setStep] = useState<'email' | 'otp' | 'name'>('email');
 const [email, setEmail] = useState('');
 const [userId, setUserId] = useState('');
 const [secret, setSecret] = useState('');
 const [otp, setOtp] = useState('');
 const [firstName, setFirstName] = useState('');
 const [lastName, setLastName] = useState('');
 const [loading, setLoading] = useState(false);
 const [phrase, setPhrase] = useState<string | undefined>(undefined);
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

 const showCustomAlert = (title: string, text: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
   setAlertConfig({ title, text, type });
   setShowAlert(true);
 };

 const openTermsAndConditions = () => {
   Linking.openURL('https://learnreadily.com/terms-and-conditions');
 };

 // Step 1: Send OTP
 const handleSendOtp = async () => {
   setLoading(true);
   try {
     // Apple Review bypass: For demo account, skip actual OTP sending
     const isDemoAccount = email.toLowerCase() === 'bloom.app.dev@gmail.com';
     
     if (isDemoAccount) {
       // Set dummy values for demo account
       setUserId('demo-user-id');
       setSecret('demo-secret');
       setPhrase('Readily Demo');
       setStep('otp');
     } else {
       // Regular OTP process for all other users
       const result = await startEmailOtp(email);
       setUserId(result.userId);
       setSecret(result.secret);
       setPhrase(result.phrase);
       setStep('otp');
     }
   } catch (error) {
     setAlertConfig({
       title: 'Verification Failed',
       text: 'Failed to send verification code.',
       type: 'error'
     });
     setShowAlert(true);
   } finally {
     setLoading(false);
   }
 };


 // Step 2: Verify OTP
 const handleVerifyOtp = async () => {
   setLoading(true);
   try {
     // Apple Review bypass: Allow demo account to use 123456 as verification code
     const isDemoAccount = email.toLowerCase() === 'bloom.app.dev@gmail.com';
     const isDemoCode = otp === '123456';
     
     if (isDemoAccount && isDemoCode) {
       // Create anonymous session for demo account
       // This allows Apple reviewers to access the app without real OTP
       await createDemoSession();
     } else {
       // Regular verification for all other users
       await verifyEmailOtp(userId, otp);
     }
     
     const user = await getCurrentUser();
     if (user && user.name && user.name.trim() !== '') {
       // User already has a name, skip About You
       router.replace('/');
     } else {
       setStep('name');
     }
   } catch (error) {
     setAlertConfig({
       title: 'Invalid Code',
       text: 'Invalid verification code.',
       type: 'error'
     });
     setShowAlert(true);
   } finally {
     setLoading(false);
   }
 };


 // Step 3: Save Name
 const handleSaveName = async () => {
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
     router.replace('/'); // Go to home or main screen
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
     className="flex-1 bg-white items-center justify-center px-6"
     behavior={Platform.OS === 'ios' ? 'padding' : undefined}
   >
     {step === 'email' && (
       <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
         <View className="w-full items-center">
           <Image source={require('@/assets/images/email-otp-illustration.png')} className="w-96 h-80 mb-8" />
           <Text className="text-[27px] font-poppins font-bold mb-2 text-center">Email OTP Login</Text>
           <Text className="text-[16px] font-poppins mb-6 text-center ">No Password Needed</Text>
           <View className="w-full mb-4">
             <Text className="text-base font-poppins mb-1 ml-1 text-left text-[#5A5A5A] text-[16px]">Email</Text>
             <TextInput
               className="w-full border border-gray-400 text-[#A4A2A8] text-[15px] rounded-xl px-4 py-3"
               placeholder="Enter your email"
               value={email}
               onChangeText={setEmail}
               autoCapitalize="none"
               keyboardType="email-address"
               placeholderTextColor="#A4A2A8"
               style={{ color: 'black' }}
             />
           </View>
           <TouchableOpacity
             className="w-full bg-[#5246CF] rounded-xl py-3 mb-2"
             onPress={handleSendOtp}
             disabled={loading || !email}
           >
             <Text className="text-white text-center font-base text-xl">
               {loading ? 'Sending...' : 'Send verification code'}
             </Text>
           </TouchableOpacity>
           <TouchableOpacity
             className="w-full mt-2"
             onPress={() => router.replace('/(auth)/signIn')}
           >
             <Text className="font-poppins text-center text-lg font-semibold text-[#4E4D4D]">Go back</Text>
           </TouchableOpacity>
         </View>
       </TouchableWithoutFeedback>
     )}
     {step === 'otp' && (
       <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
         <View className="w-full items-center">
           <Image source={require('@/assets/images/email-otp-illustration.png')} className="w-48 h-40 mb-6" resizeMode="contain" />
           <Text className="text-[27px] font-poppins font-bold mb-2 text-center">Email OTP Login</Text>
           <Text className="text-[16px] font-poppins mb-6 text-center">No Password Needed</Text>
           <View className="w-full items-left">
           <Text className="text-base font-poppins mb-1 ml-1 text-left text-[#5A5A5A] text-[16px]">Email</Text>
           <View className="w-full border border-gray-200 rounded-xl px-4 py-3 mb-2 bg-gray-100">
             <Text className="text-gray-700">{email}</Text>
           </View>
           <Text className="text-base font-poppins mb-1 ml-1 mt-2 text-left text-[#5A5A5A] text-[16px]">Verification code</Text>
           <TextInput
             className="w-full border border-gray-400 rounded-xl px-4 py-3 mb-4"
             placeholder="Enter verification code"
             value={otp}
             onChangeText={setOtp}
             keyboardType="number-pad"
           />
           {phrase && (
             <Text className="mb-2 text-center text-gray-500 text-base">
               Security phrase: <Text className="font-bold">{phrase}</Text>
             </Text>
           )}
           <TouchableOpacity
             className="w-full bg-[#5246CF] rounded-xl py-3 mb-2"
             onPress={handleVerifyOtp}
             disabled={loading || !otp}
           >
             <Text className="text-white text-center font-bold text-lg">
               {loading ? 'Verifying...' : 'Continue'}
             </Text>
           </TouchableOpacity>
           <TouchableOpacity
             className="w-full mt-2"
             onPress={handleSendOtp}
             disabled={loading}
           >
             <Text className="text-[#5246CF] underline text-center text-base">Resend code</Text>
           </TouchableOpacity>
           <Text className="text-xs text-gray-500 mt-2 text-center">
             A verification code has been sent to your email.
           </Text>
           </View>
         </View>
       </TouchableWithoutFeedback>
     )}
     {step === 'name' && (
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
     )}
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
