import { getEnvironmentConfig, validateEnvironmentSetup } from "@/utils/environmentConfig";
import { getDiscountBadgeText, getLocalizedPricing, PricingTier } from "@/utils/geoLocation";
import { useEffect, useState } from "react";
import Purchases, {
    CustomerInfo,
    PurchasesOffering,
    PurchasesPackage,
} from "react-native-purchases";

// Remove hardcoded API keys - now handled by environment config
// const APIKeys = {
//   apple: "appl_LKdjfUvJJeEYVDyUwTWnkvlGSXk",
//   google: "goog_YourGooglePlayAPIKeyHere",
// };

function useRevenueCat() {
  const [currentOffering, setCurrentOffering] =
    useState<PurchasesOffering | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Geo-pricing state
  const [geoPricing, setGeoPricing] = useState<{
    tier: PricingTier;
    countryCode: string;
    isDiscounted: boolean;
  } | null>(null);
  const [geoLoaded, setGeoLoaded] = useState(false);

  // Check if user has Premium Subscription entitlement
  const isPremiumMember = customerInfo?.entitlements.active["Premium Subscription"] !== undefined;

  // Check if user has used free trial
  const hasUsedFreeTrial = () => {
    if (!customerInfo) return false;
    
    try {
      // More specific check for Premium Subscription trial/purchase history
      const premiumEntitlement = customerInfo.entitlements.all["Premium Subscription"];
      
      if (!premiumEntitlement) {
        // No Premium Subscription entitlement at all = never used trial
        return false;
      }
      
      // Check if they have any history with Premium Subscription
      const hasExpirationDate = premiumEntitlement.expirationDate !== null;
      const hasUnsubscribeDate = premiumEntitlement.unsubscribeDetectedAt !== null;
      const hasBillingIssue = premiumEntitlement.billingIssueDetectedAt !== null;
      
      // Also check if there are any purchase dates for premium products
      const allPurchases = Object.keys(customerInfo.allPurchaseDates);
      const premiumPurchases = allPurchases.filter(productId => 
        productId.toLowerCase().includes('premium') || 
        productId.toLowerCase().includes('annual') || 
        productId.toLowerCase().includes('monthly')
      );
      
      const hasTrialHistory = hasExpirationDate || hasUnsubscribeDate || hasBillingIssue;
      const hasPurchaseHistory = premiumPurchases.length > 0;
      
      const result = hasTrialHistory || hasPurchaseHistory;
      return result;
    } catch (error) {
      // If there's an error, default to NOT used (show trial option)
      return false;
    }
  };

  // Check if user is currently in trial
  const isInFreeTrial = () => {
    if (!customerInfo || !isPremiumMember) return false;
    
    const premiumEntitlement = customerInfo.entitlements.active["Premium Subscription"];
    if (!premiumEntitlement) return false;
    
    // Check if it's a trial period (no billing issue and recent start)
    return premiumEntitlement.periodType === "TRIAL" || 
           (premiumEntitlement.billingIssueDetectedAt === null && 
            premiumEntitlement.latestPurchaseDate !== null);
  };

  // Get specific packages - using packageType for more robust detection
  const monthlyPackage = currentOffering?.monthly || currentOffering?.availablePackages.find(
    (pkg) => pkg.packageType === "MONTHLY"
  );
  const annualPackage = currentOffering?.annual || currentOffering?.availablePackages.find(
    (pkg) => pkg.packageType === "ANNUAL"
  );

  // Get geo-adjusted prices if available
  const getGeoAdjustedPrice = (originalPrice: number): number => {
    if (!geoPricing) return originalPrice;
    return Math.round(originalPrice * geoPricing.tier.monthlyMultiplier * 100) / 100;
  };

  const getGeoAdjustedAnnualPrice = (originalPrice: number): number => {
    if (!geoPricing) return originalPrice;
    return Math.round(originalPrice * geoPricing.tier.annualMultiplier * 100) / 100;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get environment configuration
        const envConfig = getEnvironmentConfig();
        
        // Validate environment setup (especially important for production)
        validateEnvironmentSetup();
        
        // Configure debug logs based on environment
        Purchases.setDebugLogsEnabled(envConfig.payment.enableDebugLogs);

        // Configure RevenueCat with environment-appropriate API key
        await Purchases.configure({ apiKey: envConfig.payment.revenueCatApiKey });

        const offerings = await Purchases.getOfferings();
        const customerInfo = await Purchases.getCustomerInfo();

        setCustomerInfo(customerInfo);
        setCurrentOffering(offerings.current);
        setIsLoaded(true);
      } catch (error) {
        setIsLoaded(true);
      }
    };

    fetchData();
  }, []);

  // Load geo-pricing data
  useEffect(() => {
    const loadGeoPricing = async () => {
      try {
        const pricing = await getLocalizedPricing();
        setGeoPricing(pricing);
        setGeoLoaded(true);
      } catch (error) {
        setGeoLoaded(true);
      }
    };

    loadGeoPricing();
  }, []);

  useEffect(() => {
    const customerInfoUpdated = async (purchaserInfo: CustomerInfo) => {
      setCustomerInfo(purchaserInfo);
    };

    Purchases.addCustomerInfoUpdateListener(customerInfoUpdated);

    return () => {
      Purchases.removeCustomerInfoUpdateListener(customerInfoUpdated);
    };
  }, []);

  const purchasePackage = async (packageToPurchase: PurchasesPackage) => {
    try {
      const purchaserInfo = await Purchases.purchasePackage(packageToPurchase);
      return purchaserInfo;
    } catch (error: any) {
      throw error;
    }
  };

  const restorePurchases = async () => {
    try {
      const purchaserInfo = await Purchases.restorePurchases();
      return purchaserInfo;
    } catch (error) {
      throw error;
    }
  };

  // Temporary function to reset user for testing
  const resetUser = async () => {
    try {
      // First try to invalidate customer info cache
      await Purchases.invalidateCustomerInfoCache();
      
      // Check if user is anonymous before trying to log out
      const isAnonymous = await Purchases.isAnonymous();
      
      if (!isAnonymous) {
        try {
          const customerInfo = await Purchases.logOut();
          return customerInfo;
        } catch (logoutError: any) {
          // Handle the known race condition where isAnonymous returns false but logOut still fails
          if (logoutError.code === 22 || logoutError.message?.includes('anonymous')) {
            // Logout failed due to anonymous user (race condition), that's fine
          } else {
            throw logoutError;
          }
        }
      }
      
      // Get fresh customer info regardless of logout result
      const customerInfo = await Purchases.getCustomerInfo();
      return customerInfo;
    } catch (error) {
      throw error;
    }
  };

  // Environment-aware function to simulate subscription cancellation
  const cancelSubscriptionSandbox = async () => {
    try {
      const envConfig = getEnvironmentConfig();
      
      // Only allow this in sandbox/development environments
      if (!envConfig.payment.useSandbox) {
        throw new Error("Sandbox subscription cancellation is only available in development/sandbox mode");
      }
      
      // First invalidate cache
      await Purchases.invalidateCustomerInfoCache();
      
      // Check if user is anonymous before trying to log out
      const isAnonymous = await Purchases.isAnonymous();
      
      if (!isAnonymous) {
        try {
          const customerInfo = await Purchases.logOut();
          return customerInfo;
        } catch (logoutError: any) {
          // Handle the known race condition
          if (logoutError.code === 22 || logoutError.message?.includes('anonymous')) {
            // Logout failed due to anonymous user (race condition), continuing...
          } else {
            throw logoutError;
          }
        }
      }
      
      // Force refresh customer info to break the subscription loop
      const customerInfo = await Purchases.getCustomerInfo();
      return customerInfo;
    } catch (error) {
      throw error;
    }
  };

  return { 
    currentOffering, 
    customerInfo, 
    isPremiumMember, 
    isLoaded: isLoaded && geoLoaded,
    monthlyPackage,
    annualPackage,
    purchasePackage,
    restorePurchases,
    resetUser, // Add this for testing
    cancelSubscriptionSandbox, // Add this for sandbox testing
    // Free trial tracking
    hasUsedFreeTrial,
    isInFreeTrial,
    // Geo-pricing exports
    geoPricing,
    geoLoaded,
    getGeoAdjustedPrice,
    getGeoAdjustedAnnualPrice,
    discountBadge: geoPricing ? getDiscountBadgeText(geoPricing.tier) : null,
  };
}

export default useRevenueCat;