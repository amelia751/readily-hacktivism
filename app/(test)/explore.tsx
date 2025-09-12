import { useRouter } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';

export default function ExploreScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
      <TouchableOpacity
        style={{ backgroundColor: '#6366F1', padding: 16, borderRadius: 8, marginBottom: 12 }}
        onPress={() => router.push('/(auth)/signIn')}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Sign In</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ backgroundColor: '#6366F1', padding: 16, borderRadius: 8, marginBottom: 12 }}
        onPress={() => router.push('/(auth)/EmailOtp')}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Email OTP</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ backgroundColor: '#10B981', padding: 16, borderRadius: 8, marginBottom: 12 }}
        onPress={() => router.push('/(onboarding)/ageVerification')}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Age Verification</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ backgroundColor: '#6366F1', padding: 16, borderRadius: 8 }}
        onPress={() => router.push('/(upgrade)/freeTrial')}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Free Trial</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ backgroundColor: '#6366F1', padding: 16, borderRadius: 8 }}
        onPress={() => router.push('/(popover)/enableReminders')}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Reminders</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ backgroundColor: '#6366F1', padding: 16, borderRadius: 8 }}
        onPress={() => router.push('/(onboarding)/featureDemo')}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Features</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ backgroundColor: '#6366F1', padding: 16, borderRadius: 8 }}
        onPress={() => router.push('/(onboarding)/getStarted')}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Get Started</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ backgroundColor: '#6366F1', padding: 16, borderRadius: 8 }}
        onPress={() => router.push('/(call)/call')}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Call</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ backgroundColor: '#6366F1', padding: 16, borderRadius: 8 }}
        onPress={() => router.push('/(upgrade)/freeTrial')}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Free Trial</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ backgroundColor: '#6366F1', padding: 16, borderRadius: 8 }}
        onPress={() => router.push('/(onboarding)/chatDemo')}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Chat Demo</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ backgroundColor: '#6366F1', padding: 16, borderRadius: 8 }}
        onPress={() => router.push('/(upgrade)/paywall')}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>Upgrade</Text>
      </TouchableOpacity>

    </View>
  );
}
