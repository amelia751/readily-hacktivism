import CustomAlert from '@/components/ui/CustomAlert';
import useRevenueCat from '@/hooks/useRevenueCat';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Text, TouchableOpacity, View } from 'react-native';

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
    if (!geoPricing || geoPricing.tier.tier === 'premium') {
      return originalPrice;
    }
    
    // For economy tier, return exact rounded prices instead of calculated discounts
    if (geoPricing.tier.tier === 'economy') {
      return isAnnual ? 39.99 : 4.99;
    }
    
    return originalPrice;
  };

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`;
  };

  // If user is already premium, redirect them
  React.useEffect(() => {
    if (isPremiumMember && isLoaded) {
      Alert.alert(
        'Already Premium',
        'You already have an active subscription!',
        [
          // { text: 'Reset for Testing', onPress: handleResetUser }, // HIDDEN
          { text: 'Continue', onPress: () => router.push('/') }
        ]
      );
    }
  }, [isPremiumMember, isLoaded]);

  const handleResetUser = async () => {
    try {
      setLoading(true);
      await resetUser();
      Alert.alert(
        'Success', 
        'Cache cleared and user reset. The premium status should be updated now.',
        [{ text: 'OK', onPress: () => {} }]
      );
    } catch (error: any) {
      Alert.alert(
        'Reset Info', 
        'Cache was cleared. If you still see premium status, try restarting the app.',
        [{ text: 'OK', onPress: () => {} }]
      );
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
        Alert.alert(
          'Success!', 
          'Your subscription is now active. Enjoy unlimited access to all features!',
          [{ text: 'Continue', onPress: () => router.push('/') }]
        );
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
        Alert.alert(
          'Success', 
          'Your purchases have been restored!',
          [{ text: 'Continue', onPress: () => router.push('/') }]
        );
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

  // Show loading while RevenueCat initializes
  if (!isLoaded) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#6366f1" />
        <Text className="mt-4 text-gray-600">Loading subscription options...</Text>
      </View>
    );
  }

  // Show error if no offerings available
  if (!currentOffering || (!monthlyPackage && !annualPackage)) {
    return (
      <View className="flex-1 bg-white items-center justify-center px-6">
        <Text className="text-xl font-bold text-center mb-4">Unable to Load Subscriptions</Text>
        <Text className="text-center text-gray-600 mb-6">
          Please check your internet connection and try again.
        </Text>
        <TouchableOpacity
          className="bg-indigo-600 rounded-full py-3 px-6"
          onPress={() => router.push('/')}
        >
          <Text className="text-white text-center font-semibold">Go Back</Text>
        </TouchableOpacity>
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
                <Text className="font-semibold text-xl mb-1">Annual</Text>
                {monthlyPackage && (
                  <Text className="font-semibold text-xs mb-1 py-2 px-2 rounded-lg bg-black text-white ml-2">
                    {Math.round((1 - (annualPackage.product.price / (monthlyPackage.product.price * 12))) * 100)}% OFF
                  </Text>
                )}
              </View>
              <Text className="text-base">
                {geoPricing && geoPricing.tier.tier !== 'premium' 
                  ? `${formatPrice(getDisplayPrice(annualPackage.product.price, true))} / Year`
                  : `${annualPackage.product.priceString} / Year`
                }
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
              <Text className="font-semibold text-xl mb-1">Monthly</Text>
              <Text className="text-base">
                {geoPricing && geoPricing.tier.tier !== 'premium'
                  ? `${formatPrice(getDisplayPrice(monthlyPackage.product.price))} / Month`
                  : `${monthlyPackage.product.priceString} / Month`
                }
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
      
      {/* Debug info for testing */}
      {geoPricing && __DEV__ && (
        <View className="mt-2 p-2 bg-gray-100 rounded">
          <Text className="text-xs text-gray-600">
            Debug: {geoPricing.countryCode} - {geoPricing.tier.tier} tier
          </Text>
        </View>
      )}
      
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