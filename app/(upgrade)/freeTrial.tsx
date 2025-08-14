import CustomAlert from '@/components/ui/CustomAlert';
import useRevenueCat from '@/hooks/useRevenueCat';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Linking, Platform, Text, TouchableOpacity, View } from 'react-native';

export default function FreeTrial() {
  const router = useRouter();
  const [step, setStep] = useState(0); // 0: plan select, 1: info/confirmation
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('annual'); // Default to annual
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
    restorePurchases,
    geoPricing,
    getGeoAdjustedPrice,
    getGeoAdjustedAnnualPrice
  } = useRevenueCat();

  // If user is already premium, redirect them
  React.useEffect(() => {
    if (isPremiumMember && isLoaded) {
      setAlertConfig({
        title: 'Already Premium',
        text: 'You already have an active subscription!',
        type: 'info'
      });
      setShowAlert(true);
      router.push('/');
    }
  }, [isPremiumMember, isLoaded]);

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

  // Get dynamic pricing from RevenueCat with geo-adjustments
  const getPricingInfo = () => {
    if (!monthlyPackage || !annualPackage) return null;
    
    const discountPercentage = Math.round((1 - (annualPackage.product.price / (monthlyPackage.product.price * 12))) * 100);
    
    // Apply geo-pricing to displayed amounts
    const adjustedAnnualPrice = getDisplayPrice(annualPackage.product.price, true);
    const adjustedMonthlyPrice = getDisplayPrice(monthlyPackage.product.price);
    const adjustedMonthlyFromAnnual = adjustedAnnualPrice / 12;
    
    return {
      annual: {
        line: `Then ${formatPrice(adjustedAnnualPrice)} per year (${formatPrice(adjustedMonthlyFromAnnual)} / month)`,
        button: 'Start my free trial',
        package: annualPackage,
        discount: `${discountPercentage}% OFF`,
        description: `First 7 day free. Then ${formatPrice(adjustedAnnualPrice)} / Year.`
      },
      monthly: {
        line: `Then ${formatPrice(adjustedMonthlyPrice)} per month`,
        button: 'Start my free trial',
        package: monthlyPackage,
        discount: null,
        description: `First 7 day free. Then ${formatPrice(adjustedMonthlyPrice)} / Month.`
      },
    };
  };

  const handleStartTrial = async () => {
    if (!isLoaded || !currentOffering) {
      setAlertConfig({
        title: 'Error',
        text: 'Please wait for offers to load',
        type: 'error'
      });
      setShowAlert(true);
      return;
    }

    const pricingInfo = getPricingInfo();
    if (!pricingInfo) {
      setAlertConfig({
        title: 'Error',
        text: 'Subscription plans are not available',
        type: 'error'
      });
      setShowAlert(true);
      return;
    }

    const packageToPurchase = pricingInfo[selectedPlan].package;
    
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
      
      if (purchaserInfo.customerInfo.entitlements.active["Premium Subscription"]) {
        setAlertConfig({
          title: 'Trial Started!',
          text: 'Your 7-day free trial is now active. Enjoy unlimited access to all features!',
          type: 'success'
        });
        setShowAlert(true);
        router.push('/');
      } else {
        setAlertConfig({
          title: 'Error',
          text: 'Trial started but subscription not activated. Please contact support.',
          type: 'error'
        });
        setShowAlert(true);
      }
    } catch (error: any) {
      if (error.userCancelled) {
        console.log('👤 User cancelled trial');
        return;
      }
      
      let errorMessage = 'Unable to start trial. Please try again.';
      
      if (error.code) {
        switch (error.code) {
          case 2:
            console.log('👤 User cancelled trial (error code 2)');
            return;
          case 6:
            errorMessage = 'This trial is not available in your region.';
            break;
          case 7:
            errorMessage = 'Purchases are not allowed on this device.';
            break;
          default:
            errorMessage = `Trial failed (Error ${error.code}). Please try again.`;
        }
      }
      
      setAlertConfig({
        title: 'Trial Failed',
        text: errorMessage,
        type: 'error'
      });
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  const handleRestorePurchases = async () => {
    setLoading(true);
    
    try {
      const purchaserInfo = await restorePurchases();
      
      if (Object.keys(purchaserInfo.entitlements.active).length > 0) {
        setAlertConfig({
          title: 'Success',
          text: 'Your purchases have been restored!',
          type: 'success'
        });
        setShowAlert(true);
        router.push('/');
      } else {
        setAlertConfig({
          title: 'No Subscriptions',
          text: 'No active subscriptions found to restore.',
          type: 'warning'
        });
        setShowAlert(true);
      }
    } catch (error: any) {
      setAlertConfig({
        title: 'Restore Failed',
        text: error.message || 'Unable to restore purchases. Please try again.',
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

  const pricingInfo = getPricingInfo();
  if (!pricingInfo) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  // Step 0: Plan selection (original design without geo-pricing)
  if (step === 0) {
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
        <Text className="text-[25px] font-bold text-center mb-2 mt-20">Level Up Your Learning</Text>
        <Text className="text-center text-[16px] text-gray-600 -mb-10">Get full access free for 7 days. We'll let you know before we charge you, and you can cancel anytime.</Text>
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
        {annualPackage && pricingInfo && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setSelectedPlan('annual')}
            className={`border-2 rounded-xl p-4 flex-row items-center justify-between mb-3 ${selectedPlan === 'annual' ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
          >
            <View>
              <View className='flex-row items-center'>
                <Text className="font-semibold text-xl mb-1">Annual</Text>
                {pricingInfo.annual.discount && (
                  <Text className="font-semibold text-xs mb-1 py-2 px-2 rounded-lg bg-black text-white ml-2">
                    {pricingInfo.annual.discount}
                  </Text>
                )}
              </View>
              <Text className="text-base">{pricingInfo.annual.description}</Text>
            </View>
          </TouchableOpacity>
        )}
        
        {/* Monthly Plan */}
        {monthlyPackage && pricingInfo && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setSelectedPlan('monthly')}
            className={`border-2 rounded-xl p-4 flex-row items-center justify-between ${selectedPlan === 'monthly' ? 'border-indigo-600 bg-[#F3F1FF]' : 'border-gray-300 bg-white'}`}
          >
            <View>
              <Text className="font-semibold text-xl mb-1">Monthly</Text>
              <Text className="text-base">{pricingInfo.monthly.description}</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
      
      {/* Continue Button */}
      <TouchableOpacity
        className={`bg-indigo-600 rounded-full py-4 mt-4 mb-4 ${loading ? 'opacity-50' : ''}`}
        onPress={() => selectedPlan && setStep(1)}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-white text-center text-lg font-semibold">Continue</Text>
        )}
      </TouchableOpacity>
      
      {/* Terms and Privacy Policy - Required by Apple */}
      <View className="flex-row justify-center items-center flex-wrap px-2 mb-6">
        <Text className="text-xs text-gray-400 text-center">By continuing, you agree to our </Text>
        <TouchableOpacity onPress={openTermsOfUse}>
          <Text className="text-xs text-indigo-600 underline">Terms of Use</Text>
        </TouchableOpacity>
        <Text className="text-xs text-gray-400"> and </Text>
        <TouchableOpacity onPress={openPrivacyPolicy}>
          <Text className="text-xs text-indigo-600 underline">Privacy Policy</Text>
        </TouchableOpacity>
        <Text className="text-xs text-gray-400">.</Text>
      </View>
    </View>
    );
  }

  // Step 1: Free trial info/confirmation (geo-pricing only for console logging)
  return (
    <View className="flex-1 bg-white px-6 pb-4 justify-between">
      {/* Close Button */}
      <TouchableOpacity className="absolute right-5 top-16 z-10" onPress={() => router.push('/') }>
        <View className="w-12 h-12 rounded-full bg-[#F4F7FD] items-center justify-center">
          <Text className="text-4xl text-black font-light">×</Text>
        </View>
      </TouchableOpacity>
      
      {/* Illustration */}
      <View className="items-center -mb-12 mt-0">
        <LottieView
          source={require('@/assets/lottie/organized-learning.json')}
          autoPlay
          loop
          style={{ 
            width: Platform.OS === 'ios' ? 300 : 200, 
            height: Platform.OS === 'ios' ? 300 : 200 
          }}
        />
      </View>
      
      {/* Title & Subtitle */}
      <View className='items-center'>
        <Text className="text-[25px] font-bold text-center mb-2">How your free trial works</Text>
        <Text className="text-center text-[16px] text-gray-600 mb-6">Full access. Easy cancellation. No surprises. No hidden fees.</Text>
      </View>
      
      {/* Steps */}
      <View className="mb-6 mx-1">
        <View className="flex-row items-start mb-5">
          <View className="w-14 h-14 rounded-full items-center justify-center mr-4" style={{ backgroundColor: '#7A68F6', shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 }}>
            <Image source={require('@/assets/icons/lock.png')} style={{ width: 32, height: 32 }} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-[18px] mb-1">Today</Text>
            <Text className="text-gray-600 text-lg">Get instant access and watch your progress take off</Text>
          </View>
        </View>
        <View className="flex-row items-start mb-5">
          <View className="w-14 h-14 rounded-full items-center justify-center mr-4" style={{ backgroundColor: '#7A68F6', shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 }}>
            <Image source={require('@/assets/icons/bell.png')} style={{ width: 32, height: 32 }} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-[18px] mb-1">In 5 days</Text>
            <Text className="text-gray-600 text-lg">Get a reminder email that your free trial will be ending soon</Text>
          </View>
        </View>
        <View className="flex-row items-start mb-5">
          <View className="w-14 h-14 rounded-full items-center justify-center mr-4" style={{ backgroundColor: '#7A68F6', shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 }}>
            <Image source={require('@/assets/icons/star.png')} style={{ width: 32, height: 32 }} />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-[18px] mb-1">In 7 days</Text>
            <Text className="text-gray-600 text-lg">You will be charged unless you cancel at any time</Text>
          </View>
        </View>
      </View>
      
      {/* Subscription Details - Required by Apple */}
      <View className="border border-black rounded-xl px-4 py-3 mb-4">
        <Text className="text-center text-lg font-semibold mb-1">Readily Premium Subscription</Text>
        <Text className="text-center text-base text-gray-700 mb-2">
          {selectedPlan === 'annual' 
            ? `Annual Subscription (12 months) - 7-day free trial`
            : `Monthly Subscription (1 month) - 7-day free trial`}
        </Text>
        <Text className="text-center text-indigo-800 text-lg font-semibold whitespace-pre-line">{pricingInfo[selectedPlan].line}</Text>
        <Text className="text-center text-sm text-gray-600 mt-2">
          Cancel anytime in your Apple ID settings. Payment charged after free trial.
        </Text>
      </View>
      
      {/* Continue Button */}
      <View className='items-center'>
        <TouchableOpacity
          className={`bg-indigo-600 rounded-full py-4 mb-2 w-full ${loading ? 'opacity-50' : ''}`}
          onPress={handleStartTrial}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center text-lg font-semibold">{pricingInfo[selectedPlan].button}</Text>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity className="mt-2 mb-4" onPress={handleRestorePurchases} disabled={loading}>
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
          <Text className="text-center text-xs text-gray-600 mb-1">
            • Any unused portion of free trial will be forfeited when you purchase a subscription
          </Text>
          <Text className="text-center text-xs text-gray-600">
            • Manage subscriptions and turn off auto-renewal: Settings → Apple ID → Subscriptions
          </Text>
        </View>

        {/* Terms and Privacy Policy */}
        <View className="flex-row justify-center items-center flex-wrap px-2 mb-4">
          <Text className="text-xs text-gray-400 text-center">By starting the trial, you agree to our </Text>
          <TouchableOpacity onPress={openTermsOfUse}>
            <Text className="text-xs text-indigo-600 underline">Terms of Use</Text>
          </TouchableOpacity>
          <Text className="text-xs text-gray-400"> and </Text>
          <TouchableOpacity onPress={openPrivacyPolicy}>
            <Text className="text-xs text-indigo-600 underline">Privacy Policy</Text>
          </TouchableOpacity>
          <Text className="text-xs text-gray-400">.</Text>
        </View>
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