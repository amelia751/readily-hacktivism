import CustomAlert from '@/components/ui/CustomAlert';
import useRevenueCat from '@/hooks/useRevenueCat';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Linking, Platform, Text, TouchableOpacity, View } from 'react-native';

export default function Paywall() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('annual');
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
  
  const { 
    currentOffering, 
    customerInfo, 
    isPremiumMember, 
    isLoaded,
    monthlyPackage,
    annualPackage,
    purchasePackage,
    restorePurchases: restorePurchasesHook,
    resetUser,
    geoPricing,
    getGeoAdjustedPrice,
    getGeoAdjustedAnnualPrice
  } = useRevenueCat();

  // Get geo-adjusted prices for display
  const getDisplayPrice = (originalPrice: number, isAnnual: boolean = false) => {
    if (!geoPricing) {
      return originalPrice;
    }
    
    // For premium tier, return exact rounded prices
    if (geoPricing.tier.tier === 'premium') {
      return isAnnual ? 179.99 : 29.99;
    }
    
    // For economy tier, return exact rounded prices instead of calculated discounts
    if (geoPricing.tier.tier === 'economy') {
      return isAnnual ? 59.99 : 9.99;
    }
    
    return originalPrice;
  };

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`;
  };

  // If user is already premium, redirect them
  React.useEffect(() => {
    if (isPremiumMember && isLoaded) {
      setAlertConfig({
        title: 'Already Premium',
        text: 'You already have an active subscription!',
        type: 'info'
      });
      setShowAlert(true);
      // Navigate after a brief delay
      setTimeout(() => router.push('/'), 2000);
    }
  }, [isPremiumMember, isLoaded]);

  const handleResetUser = async () => {
    try {
      setLoading(true);
      await resetUser();
      setAlertConfig({
        title: 'Success',
        text: 'Cache cleared and user reset. The premium status should be updated now.',
        type: 'success'
      });
      setShowAlert(true);
    } catch (error: any) {
      setAlertConfig({
        title: 'Reset Info',
        text: 'Cache was cleared. If you still see premium status, try restarting the app.',
        type: 'info'
      });
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!isLoaded || !currentOffering) {
      setAlertConfig({
        title: 'Error',
        text: 'Please wait for offers to load',
        type: 'error'
      });
      setShowAlert(true);
      return;
    }

    const packageToPurchase = selectedPlan === 'annual' ? annualPackage : monthlyPackage;
    
    if (!packageToPurchase) {
      setAlertConfig({
        title: 'Error',
        text: 'Selected plan is not available',
        type: 'error'
      });
      setShowAlert(true);
      return;
    }

    setLoading(true);
    
    try {
      const purchaserInfo = await purchasePackage(packageToPurchase);
      
      // Check if the purchase was successful
      if (purchaserInfo.customerInfo.entitlements.active["Premium Subscription"]) {
        setAlertConfig({
          title: 'Success!',
          text: 'Your subscription is now active. Enjoy unlimited access to all features!',
          type: 'success'
        });
        setShowAlert(true);
        // Navigate after a brief delay to let user see the success message
        setTimeout(() => router.push('/'), 2000);
      } else {
        setAlertConfig({
          title: 'Error',
          text: 'Purchase completed but subscription not activated. Please contact support.',
          type: 'error'
        });
        setShowAlert(true);
      }
    } catch (error: any) {
      // Don't log here since it's already logged in the hook
      
      // Handle user cancellation gracefully
      if (error.userCancelled) {
        console.log('👤 User cancelled purchase');
        return;
      }
      
      // Handle specific error types
      let errorMessage = 'Unable to complete purchase. Please try again.';
      
      if (error.code) {
        switch (error.code) {
          case 2: // User cancelled
            console.log('👤 User cancelled purchase (error code 2)');
            return;
          case 6: // Product not available
            errorMessage = 'This subscription is not available in your region.';
            break;
          case 7: // Purchase not allowed
            errorMessage = 'Purchases are not allowed on this device.';
            break;
          default:
            errorMessage = `Purchase failed (Error ${error.code}). Please try again.`;
        }
      }
      
      setAlertConfig({
        title: 'Purchase Failed',
        text: errorMessage,
        type: 'error'
      });
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  const restorePurchases = async () => {
    setLoading(true);
    
    try {
      const purchaserInfo = await restorePurchasesHook();
      
      if (Object.keys(purchaserInfo.entitlements.active).length > 0) {
        setAlertConfig({
          title: 'Success',
          text: 'Your purchases have been restored!',
          type: 'success'
        });
        setShowAlert(true);
        // Navigate after a brief delay to let user see the success message
        setTimeout(() => router.push('/'), 2000);
      } else {
        setAlertConfig({
          title: 'No Subscriptions',
          text: 'No active subscriptions found to restore.',
          type: 'warning'
        });
        setShowAlert(true);
      }
    } catch (error: any) {
      console.error('Restore failed:', error);
      setAlertConfig({
        title: 'Error',
        text: error.message || 'Failed to restore purchases',
        type: 'error'
      });
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  const openTermsOfUse = () => {
    Linking.openURL('https://www.apple.com/legal/internet-services/itunes/dev/stdeula/');
  };

  const openPrivacyPolicy = () => {
    Linking.openURL('https://www.learnreadily.com/privacy-policy');
  };

  // Show loading while RevenueCat initializes
  if (!isLoaded) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  // Show error if no offerings available
  if (!currentOffering || (!monthlyPackage && !annualPackage)) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white px-6 pt-10 pb-10 justify-between">
      {/* Close Button */}
      <TouchableOpacity className="absolute right-5 top-16 z-10" onPress={() => router.push('/') }>
        <View className="w-12 h-12 rounded-full bg-[#F4F7FD] items-center justify-center">
          <Text className="text-4xl text-black font-light">×</Text>
        </View>
      </TouchableOpacity>
      
      {/* Title & Subtitle */}
      <View className="items-center">
        <Text className="text-[25px] font-bold text-center mb-2 mt-20">Continue Your Learning Journey</Text>
        <Text className="text-center text-[16px] text-gray-600 -mb-10">Unlock unlimited access to all features and accelerate your language learning.</Text>
      </View>
      
      {/* Illustration */}
      <View className="items-center -ml-5 -mb-8">
        <LottieView
          source={require('@/assets/lottie/creative-puzzle.json')}
          autoPlay
          loop 
          style={{ 
            width: Platform.OS === 'ios' ? 380 : 300, 
            height: Platform.OS === 'ios' ? 380 : 300 
          }}
        />
      </View>
      
      {/* Subscription Details Header - Required by Apple */}
      <View className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 mb-4">
        <Text className="text-center text-lg font-semibold text-indigo-900 mb-1">Readily Premium Subscription</Text>
        <Text className="text-center text-sm text-indigo-700">
          Auto-renewable subscription with unlimited access to all features
        </Text>
      </View>

      {/* Plan Cards */}
      <View className="mb-4">
        {/* Annual Plan */}
        {annualPackage && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setSelectedPlan('annual')}
            className={`border-2 rounded-xl p-4 flex-row items-center justify-between mb-3 ${selectedPlan === 'annual' ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
          >
            <View className="flex-1">
              <View className='flex-row items-center'>
                <Text className="font-semibold text-xl mb-1">Annual Subscription</Text>
                {monthlyPackage && (
                  <Text className="font-semibold text-xs mb-1 py-2 px-2 rounded-lg bg-black text-white ml-2">
                    {Math.round((1 - (annualPackage.product.price / (monthlyPackage.product.price * 12))) * 100)}% OFF
                  </Text>
                )}
              </View>
              <Text className="text-base font-medium">
                {formatPrice(getDisplayPrice(annualPackage.product.price, true))} / Year
              </Text>
              <Text className="text-sm text-gray-600 mt-1">
                Length: 12 months • {formatPrice(getDisplayPrice(annualPackage.product.price, true) / 12)} per month
              </Text>
            </View>
          </TouchableOpacity>
        )}
        
        {/* Monthly Plan */}
        {monthlyPackage && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setSelectedPlan('monthly')}
            className={`border-2 rounded-xl p-4 flex-row items-center justify-between ${selectedPlan === 'monthly' ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
          >
            <View className="flex-1">
              <Text className="font-semibold text-xl mb-1">Monthly Subscription</Text>
              <Text className="text-base font-medium">
                {formatPrice(getDisplayPrice(monthlyPackage.product.price))} / Month
              </Text>
              <Text className="text-sm text-gray-600 mt-1">
                Length: 1 month • Renews monthly
              </Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
      
      {/* Subscribe Button */}
      <TouchableOpacity
        className={`bg-indigo-600 rounded-full py-4 mt-4 mb-2 ${loading ? 'opacity-50' : ''}`}
        onPress={handlePurchase}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-white text-center text-lg font-semibold">Subscribe Now</Text>
        )}
      </TouchableOpacity>
      
      {/* Restore Purchases Button */}
      <TouchableOpacity className="mt-2 mb-4" onPress={restorePurchases} disabled={loading}>
        <Text className="text-center text-base font-semibold text-[#4E4D4D]">Restore Purchases</Text>
      </TouchableOpacity>
      
      {/* Auto-Renewal and Management Info - Required by Apple */}
      <View className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-4">
        <Text className="text-center text-sm text-gray-700 mb-2 font-medium">
          Auto-Renewable Subscription Terms
        </Text>
        <Text className="text-center text-xs text-gray-600 mb-1">
          • Subscription automatically renews unless auto-renew is turned off at least 24 hours before the end of the current period
        </Text>
        <Text className="text-center text-xs text-gray-600 mb-1">
          • Account will be charged for renewal within 24 hours prior to the end of the current period
        </Text>
        <Text className="text-center text-xs text-gray-600">
          • Manage subscriptions and turn off auto-renewal: Settings → Apple ID → Subscriptions
        </Text>
      </View>

      {/* Terms and Privacy Policy */}
      <View className="flex-row justify-center items-center flex-wrap px-2 mb-4">
        <Text className="text-xs text-gray-400 text-center">By subscribing, you agree to our </Text>
        <TouchableOpacity onPress={openTermsOfUse}>
          <Text className="text-xs text-indigo-600 underline">Terms of Use</Text>
        </TouchableOpacity>
        <Text className="text-xs text-gray-400"> and </Text>
        <TouchableOpacity onPress={openPrivacyPolicy}>
          <Text className="text-xs text-indigo-600 underline">Privacy Policy</Text>
        </TouchableOpacity>
        <Text className="text-xs text-gray-400">.</Text>
      </View>
      
      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </View>
  );
} 