import useRevenueCat from '@/hooks/useRevenueCat';
import { useRouter } from 'expo-router';
import { Image, Modal, Text, TouchableOpacity, View } from 'react-native';

interface PremiumUpgradeModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
}

export default function PremiumUpgradeModal({ 
  visible, 
  onClose, 
  title = "Upgrade to Premium",
  message = "You need to upgrade to premium to access multiple languages." 
}: PremiumUpgradeModalProps) {
  const router = useRouter();
  const { hasUsedFreeTrial } = useRevenueCat();

  const handleUpgrade = () => {
    onClose();
    // Navigate to different pages based on trial status
    if (hasUsedFreeTrial()) {
      router.push('/(upgrade)/paywall'); // Direct to payment
    } else {
      router.push('/(upgrade)/freeTrial'); // Show free trial option
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 items-center justify-center px-6">
        <View className="bg-white rounded-2xl p-6 w-full max-w-sm items-center">
          {/* Crown Icon */}
          <View className="w-16 h-16 rounded-full bg-yellow-100 items-center justify-center mb-4">
            <Image 
              source={require('@/assets/icons/crown.png')} 
              className="w-10 h-10" 
            />
          </View>
          
          {/* Title */}
          <Text className="text-xl font-bold text-center mb-2 text-gray-900">
            {title}
          </Text>
          
          {/* Message */}
          <Text className="text-base text-center text-gray-600 mb-6 leading-6">
            {message}
          </Text>
          
          {/* Buttons */}
          <View className="w-full space-y-3">
            {/* Upgrade Button */}
            <TouchableOpacity
              className="bg-indigo-600 rounded-full py-3 w-full"
              onPress={handleUpgrade}
            >
              <Text className="text-white text-center text-lg font-semibold">
                {hasUsedFreeTrial() ? 'Get Premium' : 'Start Free Trial'}
              </Text>
            </TouchableOpacity>
            
            {/* Cancel Button */}
            <TouchableOpacity
              className="py-3"
              onPress={onClose}
            >
              <Text className="text-gray-500 text-center text-base font-medium">
                Maybe Later
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
} 