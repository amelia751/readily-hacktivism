import CustomAlert from '@/components/ui/CustomAlert';
import useRevenueCat from '@/hooks/useRevenueCat';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Platform, Text, TouchableOpacity, View } from 'react-native';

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
        line: geoPricing && geoPricing.tier.tier !== 'premium' 
          ? `Then ${formatPrice(adjustedAnnualPrice)} per year (${formatPrice(adjustedMonthlyFromAnnual)} / month)`
          : `Then ${annualPackage.product.priceString} per year (${annualPackage.product.pricePerMonthString} / month)`,
        button: 'Start my free trial',
        package: annualPackage,
        discount: `${discountPercentage}% OFF`,
        description: geoPricing && geoPricing.tier.tier !== 'premium'
          ? `First 7 day free. Then ${formatPrice(adjustedAnnualPrice)} / Year.`
          : `First 7 day free. Then ${annualPackage.product.priceString} / Year.`
      },
      monthly: {
        line: geoPricing && geoPricing.tier.tier !== 'premium'
          ? `Then ${formatPrice(adjustedMonthlyPrice)} per month`
          : `Then ${monthlyPackage.product.priceString} per month`,
        button: 'Start my free trial',
        package: monthlyPackage,
        discount: null,
        description: geoPricing && geoPricing.tier.tier !== 'premium'
          ? `First 7 day free. Then ${formatPrice(adjustedMonthlyPrice)} / Month.`
          : `First 7 day free. Then ${monthlyPackage.product.priceString} / Month.`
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

  // Show loading while RevenueCat initializes
  if (!isLoaded) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#6366f1" />
        <Text className="mt-4 text-gray-600">Loading trial options...</Text>
      </View>
    );
  }

  // Show error if no offerings available
  if (!currentOffering || (!monthlyPackage && !annualPackage)) {
    return (
      <View className="flex-1 bg-white items-center justify-center px-6">
        <Text className="text-xl font-bold text-center mb-4">Unable to Load Trial</Text>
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

  const pricingInfo = getPricingInfo();
  if (!pricingInfo) {
    return (
      <View className="flex-1 bg-white items-center justify-center px-6">
        <Text className="text-xl font-bold text-center mb-4">Pricing Unavailable</Text>
        <TouchableOpacity
          className="bg-indigo-600 rounded-full py-3 px-6"
          onPress={() => router.push('/')}
        >
          <Text className="text-white text-center font-semibold">Go Back</Text>
        </TouchableOpacity>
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
        className={`bg-indigo-600 rounded-full py-4 mt-4 mb-10 ${loading ? 'opacity-50' : ''}`}
        onPress={() => selectedPlan && setStep(1)}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-white text-center text-lg font-semibold">Continue</Text>
        )}
      </TouchableOpacity>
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
      
      {/* Pricing Line */}
      <View className="border border-black rounded-xl px-4 py-3 mb-4">
        <Text className="text-center text-lg font-semibold mb-1">Unlimited free access for 7 days</Text>
        <Text className="text-center text-indigo-800 text-lg font-semibold whitespace-pre-line">{pricingInfo[selectedPlan].line}</Text>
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
        
        {/* Debug info for testing */}
        {geoPricing && __DEV__ && (
          <View className="mt-2 p-2 bg-gray-100 rounded">
            <Text className="text-xs text-gray-600">
              Debug: {geoPricing.countryCode} - {geoPricing.tier.tier} tier
            </Text>
          </View>
        )}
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