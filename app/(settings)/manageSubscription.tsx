import CustomAlert from '@/components/ui/CustomAlert';
import useRevenueCat from '@/hooks/useRevenueCat';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AlertTriangle, ArrowLeft, Calendar, ChevronRight, CreditCard, Crown, Smartphone } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Linking, Modal, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ManageSubscription() {
  const router = useRouter();
  const { isPremiumMember, customerInfo, isLoaded, cancelSubscriptionSandbox, purchasePackage, currentOffering } = useRevenueCat();
  
  const [switchLoading, setSwitchLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [showSwitchActionSheet, setShowSwitchActionSheet] = useState(false);
  const [showCancelActionSheet, setShowCancelActionSheet] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
    showCancel?: boolean;
  }>({
    title: '',
    text: '',
    type: 'info'
  });

  // Get subscription info
  const getSubscriptionInfo = () => {
    if (!customerInfo || !isPremiumMember) return null;
    
    const subscription = customerInfo.activeSubscriptions[0];
    if (!subscription) return null;
    
    const subscriptionData = customerInfo.subscriptionsByProductIdentifier[subscription];
    if (!subscriptionData) return null;
    
    return {
      productId: subscription,
      expiresDate: subscriptionData.expiresDate ? new Date(subscriptionData.expiresDate).toLocaleDateString() : 'Unknown',
      isActive: subscriptionData.isActive,
      willRenew: subscriptionData.willRenew,
      managementURL: customerInfo.managementURL,
      isSandbox: subscriptionData.isSandbox || false,
      isMonthly: subscription === 'premium_monthly',
      isAnnual: subscription === 'premium_annual',
      originalPurchaseDate: subscriptionData.originalPurchaseDate ? new Date(subscriptionData.originalPurchaseDate).toLocaleDateString() : null,
      periodType: subscriptionData.periodType || 'unknown'
    };
  };

  const subscriptionInfo = getSubscriptionInfo();

  // Get pricing from current offering
  const getPricingInfo = () => {
    if (!currentOffering) return { monthlyPrice: '$29.99', annualPrice: '$179.99' };
    
    const monthlyPrice = currentOffering.monthly?.product.priceString || '$29.99';
    const annualPrice = currentOffering.annual?.product.priceString || '$179.99';
    
    return { monthlyPrice, annualPrice };
  };

  const { monthlyPrice, annualPrice } = getPricingInfo();

  const handleSwitchToAnnualPress = () => {
    setShowSwitchActionSheet(true);
  };

  const handleSwitchToAnnual = async () => {
    if (!currentOffering) {
      setAlertConfig({
        title: 'Error',
        text: 'Unable to load subscription plans. Please try again.',
        type: 'error'
      });
      setShowAlert(true);
      return;
    }

    const annualPackage = currentOffering.annual;
    if (!annualPackage) {
      setAlertConfig({
        title: 'Error',
        text: 'Annual plan is not available at this time.',
        type: 'error'
      });
      setShowAlert(true);
      return;
    }

    setSwitchLoading(true);
    setShowSwitchActionSheet(false);
    
    try {
      const purchaserInfo = await purchasePackage(annualPackage);
      
      if (purchaserInfo.customerInfo.entitlements.active["Premium Subscription"]) {
        setAlertConfig({
          title: 'Success!',
          text: 'You have successfully switched to the annual plan.',
          type: 'success'
        });
        setShowAlert(true);
      } else {
        setAlertConfig({
          title: 'Error',
          text: 'Purchase completed but subscription not activated. Please contact support.',
          type: 'error'
        });
        setShowAlert(true);
      }
    } catch (error: any) {
      if (error.userCancelled) {
        console.log('User cancelled purchase');
        return;
      }
      
      setAlertConfig({
        title: 'Purchase Failed',
        text: error.message || 'Unable to complete purchase. Please try again.',
        type: 'error'
      });
      setShowAlert(true);
    } finally {
      setSwitchLoading(false);
    }
  };

  const handleCancelSubscriptionPress = () => {
    setShowCancelActionSheet(true);
  };

  const handleCancelSubscription = async () => {
    setShowCancelActionSheet(false);
    setCancelLoading(true);
    
    // Check if this is a sandbox subscription
    if (subscriptionInfo?.isSandbox) {
      try {
        await cancelSubscriptionSandbox();
        setAlertConfig({
          title: 'Subscription Cancelled',
          text: 'Your test subscription has been cancelled successfully.',
          type: 'success'
        });
        setShowAlert(true);
      } catch (error: any) {
        setAlertConfig({
          title: 'Error',
          text: 'Unable to cancel subscription. Please try again or contact support.',
          type: 'error'
        });
        setShowAlert(true);
      } finally {
        setCancelLoading(false);
      }
      return;
    }

    // For production subscriptions, redirect to platform's subscription management
    try {
      if (subscriptionInfo?.managementURL) {
        // Show immediate feedback before opening URL
        const platformName = Platform.OS === 'ios' ? 'Apple\'s' : 'Google Play';
        setAlertConfig({
          title: 'Opening Subscription Settings',
          text: `You will be redirected to ${platformName} subscription management to cancel your subscription.`,
          type: 'info'
        });
        setShowAlert(true);
        
        // Small delay to show the message
        setTimeout(() => {
          Linking.openURL(subscriptionInfo.managementURL!).catch(() => {
            const fallbackInstructions = Platform.OS === 'ios' 
              ? 'Please go to Settings > [Your Name] > Subscriptions on your device to cancel.'
              : 'Please go to Google Play Store > Menu > Subscriptions to cancel.';
            
            setAlertConfig({
              title: 'Unable to Open Settings',
              text: fallbackInstructions,
              type: 'warning'
            });
            setShowAlert(true);
          });
        }, 1000);
      } else {
        // Fallback instructions for each platform
        const instructions = Platform.OS === 'ios' 
          ? 'To cancel your subscription:\n\n1. Go to iOS Settings\n2. Tap [Your Name]\n3. Tap Subscriptions\n4. Select Readily\n5. Tap Cancel Subscription'
          : 'To cancel your subscription:\n\n1. Open Google Play Store\n2. Tap Menu (☰)\n3. Tap Subscriptions\n4. Select Readily\n5. Tap Cancel Subscription';
        
        setAlertConfig({
          title: 'Cancel Your Subscription',
          text: instructions,
          type: 'info'
        });
        setShowAlert(true);
      }
    } finally {
      setCancelLoading(false);
    }
  };

  if (!isLoaded) {
    return (
      <SafeAreaView className="flex-1 bg-[#f8fafc]">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      </SafeAreaView>
    );
  }

  if (!isPremiumMember || !subscriptionInfo) {
    return (
      <SafeAreaView className="flex-1 bg-[#f8fafc]">
        <View className="flex-1 items-center justify-center px-6">
          <View className="bg-white rounded-2xl p-8 items-center">
            <View className="w-20 h-20 bg-gray-100 rounded-2xl mb-6 items-center justify-center">
              <Ionicons name="information-circle-outline" size={40} color="#6b7280" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-3 text-center">No Active Subscription</Text>
            <Text className="text-gray-600 text-center mb-8 leading-6">You don't have an active premium subscription to manage.</Text>
            <TouchableOpacity
              className="bg-indigo-600 rounded-2xl px-8 py-4 w-full"
              onPress={() => router.back()}
            >
              <Text className="text-white font-semibold text-center text-lg">Go Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#f8fafc]" edges={['top']}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8, backgroundColor: '#f8fafc' }}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={28} color="#374151" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-900">My Subscription</Text>
        <View className="w-7" />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Premium Status Card */}
        <View className="mx-6 mt-6">
          <View className="bg-indigo-600 rounded-3xl p-6">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className="w-10 h-10 bg-white/20 rounded-xl items-center justify-center mr-3">
                  <Crown size={20} color="white" />
                </View>
                <Text className="text-white text-lg font-bold">Premium Active</Text>
              </View>
              <View className="bg-white/20 rounded-xl px-3 py-1">
                <Text className="text-white font-medium text-sm">
                  {subscriptionInfo.isMonthly ? 'Monthly' : 'Annual'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Billing Details Card */}
        <View className="mx-6 mt-6">
          <View className="bg-white rounded-3xl">
            <View className="p-6">
              <Text className="text-lg font-bold text-gray-900 mb-6">Billing Details</Text>
              
              {/* Plan Type */}
              <View className="flex-row items-center justify-between py-4 border-b border-gray-100">
                <View className="flex-row items-center">
                  <View className="w-10 h-10 bg-indigo-600 rounded-2xl items-center justify-center mr-4">
                    <CreditCard size={20} color="white" />
                  </View>
                  <Text className="text-base text-gray-900 font-medium">Plan</Text>
                </View>
                <Text className="text-base text-gray-600">
                  {subscriptionInfo.isMonthly ? 'Monthly Subscription' : 'Annual Subscription'}
                </Text>
              </View>

              {/* Amount */}
              <View className="flex-row items-center justify-between py-4 border-b border-gray-100">
                <View className="flex-row items-center">
                  <View className="w-10 h-10 bg-emerald-500 rounded-2xl items-center justify-center mr-4">
                    <Text className="text-white font-bold text-lg">$</Text>
                  </View>
                  <Text className="text-base text-gray-900 font-medium">Amount</Text>
                </View>
                <Text className="text-base text-gray-600">
                  {subscriptionInfo.isMonthly ? monthlyPrice + '/month' : annualPrice + '/year'}
                </Text>
              </View>

              {/* Next Billing */}
              <View className="flex-row items-center justify-between py-4 border-b border-gray-100">
                <View className="flex-row items-center">
                  <View className="w-10 h-10 bg-blue-500 rounded-2xl items-center justify-center mr-4">
                    <Calendar size={20} color="white" />
                  </View>
                  <Text className="text-base text-gray-900 font-medium">
                    {subscriptionInfo.willRenew ? 'Next Billing' : 'Expires On'}
                  </Text>
                </View>
                <Text className="text-base text-gray-600">{subscriptionInfo.expiresDate}</Text>
              </View>

              {/* Payment Method */}
              <View className="flex-row items-center justify-between py-4">
                <View className="flex-row items-center">
                  <View className="w-10 h-10 bg-gray-700 rounded-2xl items-center justify-center mr-4">
                    <Smartphone size={20} color="white" />
                  </View>
                  <Text className="text-base text-gray-900 font-medium">Payment Method</Text>
                </View>
                <Text className="text-base text-gray-600">
                  {Platform.OS === 'ios' ? 'App Store' : 'Google Play'}
                </Text>
              </View>
            </View>
            
            {/* Billing Info */}
            <View className="bg-gray-50 mx-6 mb-6 rounded-2xl p-4">
              <Text className="text-sm text-gray-600 mb-2 font-medium">
                Billed {subscriptionInfo.isMonthly ? 'Monthly' : 'Annually'}
              </Text>
              <Text className="text-sm text-gray-500 leading-5">
                Your subscription is automatically billed through the {Platform.OS === 'ios' ? 'App Store' : 'Google Play Store'} each {subscriptionInfo.isMonthly ? 'month' : 'year'}.
              </Text>
            </View>
          </View>
        </View>

        {/* Account Management Card */}
        <View className="mx-6 mt-6 mb-8">
          <View className="bg-white rounded-3xl">
            <View className="p-6">
              <Text className="text-lg font-bold text-gray-900 mb-6">Manage Account</Text>
              
              {/* Switch to Annual (Only for monthly users) */}
              {subscriptionInfo.isMonthly && (
                <TouchableOpacity
                  className="flex-row items-center justify-between py-4 border-b border-gray-100"
                  onPress={handleSwitchToAnnualPress}
                  disabled={switchLoading}
                >
                  <View className="flex-row items-center flex-1">
                    <View className="w-10 h-10 bg-amber-500 rounded-2xl items-center justify-center mr-4">
                      <Crown size={20} color="white" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base text-gray-900 font-medium">Switch to Annual Plan</Text>
                      <Text className="text-sm text-gray-500 mt-1">Save money with yearly billing</Text>
                    </View>
                  </View>
                  {switchLoading ? (
                    <ActivityIndicator size="small" color="#6b7280" />
                  ) : (
                    <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
                  )}
                </TouchableOpacity>
              )}

              {/* Cancel Subscription */}
              <TouchableOpacity
                className={`flex-row items-center justify-between py-4`}
                onPress={handleCancelSubscriptionPress}
                disabled={cancelLoading}
              >
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-red-500 rounded-2xl items-center justify-center mr-4">
                    <AlertTriangle size={20} color="white" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base text-red-600 font-medium">Cancel Subscription</Text>
                    <Text className="text-sm text-gray-500 mt-1">End your premium access</Text>
                  </View>
                </View>
                {cancelLoading ? (
                  <ActivityIndicator size="small" color="#6b7280" />
                ) : (
                  <ChevronRight size={20} color="#9ca3af" strokeWidth={2} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Switch to Annual Action Sheet */}
      {showSwitchActionSheet && (
        <Modal visible={showSwitchActionSheet} transparent animationType="slide" onRequestClose={() => setShowSwitchActionSheet(false)}>
          <View className="flex-1 bg-black/50 justify-end">
            <SafeAreaView edges={['bottom']}>
              <View className="bg-white rounded-t-3xl px-6 py-8">
                {/* Handle */}
                <View className="items-center mb-6">
                  <View className="w-10 h-1 bg-gray-300 rounded-full" />
                </View>
                
                {/* Header */}
                <View className="items-center mb-8">
                  <View className="w-16 h-16 bg-amber-100 rounded-3xl items-center justify-center mb-4">
                    <Crown size={24} color="#f59e0b" />
                  </View>
                  <Text className="text-2xl font-bold text-gray-900 text-center mb-2">
                    Switch to Annual Plan
                  </Text>
                  <Text className="text-base text-gray-500 text-center px-4">
                    Save money with yearly billing - only {annualPrice}/year
                  </Text>
                </View>

                {/* Buttons */}
                <View className="space-y-8">
                  <TouchableOpacity
                    className="bg-indigo-600 rounded-2xl py-4 px-6"
                    onPress={handleSwitchToAnnual}
                    disabled={switchLoading}
                  >
                    <Text className="text-white text-lg font-semibold text-center">
                      {switchLoading ? 'Processing...' : 'Switch to Annual Plan'}
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    className="py-4 px-6"
                    onPress={() => setShowSwitchActionSheet(false)}
                    disabled={switchLoading}
                  >
                    <Text className="text-gray-500 text-sm font-medium text-center">
                      Maybe Later
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </SafeAreaView>
          </View>
        </Modal>
      )}

      {/* Cancel Subscription Action Sheet */}
      {showCancelActionSheet && (
        <Modal visible={showCancelActionSheet} transparent animationType="slide" onRequestClose={() => setShowCancelActionSheet(false)}>
          <View className="flex-1 bg-black/50 justify-end">
            <SafeAreaView edges={['bottom']}>
              <View className="bg-white rounded-t-3xl px-6 py-8">
                {/* Handle */}
                <View className="items-center mb-6">
                  <View className="w-10 h-1 bg-gray-300 rounded-full" />
                </View>
                
                {/* Header */}
                <View className="items-center mb-8">
                  <View className="w-16 h-16 bg-red-100 rounded-3xl items-center justify-center mb-4">
                    <AlertTriangle size={24} color="#ef4444" />
                  </View>
                  <Text className="text-2xl font-bold text-gray-900 text-center mb-2">
                    Cancel Subscription
                  </Text>
                  <Text className="text-base text-gray-500 text-center px-4">
                    {subscriptionInfo?.isSandbox 
                      ? 'Your test subscription will be cancelled immediately'
                      : `You'll be redirected to ${Platform.OS === 'ios' ? 'Apple\'s' : 'Google Play'} subscription settings`
                    }
                  </Text>
                </View>

                {/* Features List */}
                <View className="bg-red-50 rounded-2xl p-6 mb-6">
                  <View className="space-y-3">
                    {[
                      'Unlimited access to all languages',
                      'AI-powered personalized tutoring',
                      'Advanced grammar explanations',
                      'Mini stories and roleplay scenarios',
                      'Cloud backup for all progress',
                      'Premium support'
                    ].map((feature, index) => (
                      <View key={index} className="flex-row items-center">
                        <View className="w-2 h-2 bg-red-400 rounded-full mr-3" />
                        <Text className="text-gray-700 text-base flex-1">{feature}</Text>
                      </View>
                    ))}
                  </View>
                  
                  <View className="mt-4 pt-4 border-t border-red-200">
                    <Text className="text-sm text-gray-600 text-center">
                      Your subscription will end on {subscriptionInfo?.expiresDate}
                    </Text>
                  </View>
                </View>

                {/* Buttons */}
                <View className="space-y-8">
                  <TouchableOpacity
                    className="bg-indigo-600 rounded-2xl py-4 px-6"
                    onPress={() => setShowCancelActionSheet(false)}
                  >
                    <Text className="text-white text-lg font-semibold text-center">
                      Keep Subscription
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    className="py-4 px-6"
                    onPress={handleCancelSubscription}
                    disabled={cancelLoading}
                  >
                    <Text className="text-red-600 text-sm font-medium text-center">
                      {cancelLoading ? 'Processing...' : 
                        subscriptionInfo?.isSandbox ? 'Cancel Now' : 'Open Settings'
                      }
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </SafeAreaView>
          </View>
        </Modal>
      )}

      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        onConfirm={alertConfig.onConfirm}
        onCancel={alertConfig.onCancel}
        showCancel={alertConfig.showCancel}
      />
    </SafeAreaView>
  );
}
