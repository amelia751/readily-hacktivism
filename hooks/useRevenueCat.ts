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
        console.log("🎯 [TRIAL CHECK] No premium entitlement found - user has NOT used trial");
        return false;
      }
      
      // Check if they have any history with Premium Subscription
      const hasExpirationDate = premiumEntitlement.expirationDate !== null;
      const hasUnsubscribeDate = premiumEntitlement.unsubscribeDetectedAt !== null;
      const hasBillingIssue = premiumEntitlement.billingIssueDetectedAt !== null;
      
      console.log("🎯 [TRIAL CHECK] Premium entitlement details:", {
        expirationDate: premiumEntitlement.expirationDate,
        unsubscribeDetectedAt: premiumEntitlement.unsubscribeDetectedAt,
        billingIssueDetectedAt: premiumEntitlement.billingIssueDetectedAt,
        isActive: premiumEntitlement.isActive
      });
      
      // Also check if there are any purchase dates for premium products
      const allPurchases = Object.keys(customerInfo.allPurchaseDates);
      const premiumPurchases = allPurchases.filter(productId => 
        productId.toLowerCase().includes('premium') || 
        productId.toLowerCase().includes('annual') || 
        productId.toLowerCase().includes('monthly')
      );
      
      console.log("🎯 [TRIAL CHECK] Purchase history:", {
        allPurchases,
        premiumPurchases
      });
      
      const hasTrialHistory = hasExpirationDate || hasUnsubscribeDate || hasBillingIssue;
      const hasPurchaseHistory = premiumPurchases.length > 0;
      
      const result = hasTrialHistory || hasPurchaseHistory;
      console.log("🎯 [TRIAL CHECK] Final result:", {
        hasTrialHistory,
        hasPurchaseHistory,
        hasUsedFreeTrial: result
      });
      
      return result;
    } catch (error) {
      console.error("🎯 [TRIAL CHECK] Error checking trial status:", error);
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

        console.log("RevenueCat initialized successfully");
        console.log("Environment:", envConfig.environment);
        console.log("Payment mode:", envConfig.payment.useSandbox ? "Sandbox" : "Production");
        console.log("Current offering:", offerings.current);
        console.log("Available packages:", offerings.current?.availablePackages);
        console.log("Customer info:", customerInfo);
        console.log("Active entitlements:", Object.keys(customerInfo.entitlements.active));
        console.log("All entitlements:", Object.keys(customerInfo.entitlements.all));
        console.log("All purchase dates:", Object.keys(customerInfo.allPurchaseDates));
        console.log("Premium entitlement:", customerInfo.entitlements.all["Premium Subscription"]);
      } catch (error) {
        console.error("Error initializing RevenueCat:", error);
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
        console.log("Geo-pricing loaded:", pricing);
      } catch (error) {
        console.error("Error loading geo-pricing:", error);
        setGeoLoaded(true);
      }
    };

    loadGeoPricing();
  }, []);

  useEffect(() => {
    const customerInfoUpdated = async (purchaserInfo: CustomerInfo) => {
      setCustomerInfo(purchaserInfo);
      console.log("Customer info updated:", purchaserInfo);
      console.log("Active entitlements:", Object.keys(purchaserInfo.entitlements.active));
    };

    Purchases.addCustomerInfoUpdateListener(customerInfoUpdated);

    return () => {
      Purchases.removeCustomerInfoUpdateListener(customerInfoUpdated);
    };
  }, []);

  const purchasePackage = async (packageToPurchase: PurchasesPackage) => {
    try {
      console.log('🛒 Starting purchase for package:', packageToPurchase.identifier);
      const purchaserInfo = await Purchases.purchasePackage(packageToPurchase);
      console.log("✅ Purchase successful:", purchaserInfo);
      return purchaserInfo;
    } catch (error: any) {
      console.log("❌ Purchase failed with error:", error);
      console.log("Error code:", error.code);
      console.log("Error domain:", error.domain);
      console.log("User cancelled:", error.userCancelled);
      console.log("Error message:", error.message);
      console.log("Full error object:", JSON.stringify(error, null, 2));
      throw error;
    }
  };

  const restorePurchases = async () => {
    try {
      const purchaserInfo = await Purchases.restorePurchases();
      console.log("Restore successful:", purchaserInfo);
      return purchaserInfo;
    } catch (error) {
      console.error("Restore failed:", error);
      throw error;
    }
  };

  // Temporary function to reset user for testing
  const resetUser = async () => {
    try {
      console.log("🔄 Resetting RevenueCat user...");
      
      // First try to invalidate customer info cache
      await Purchases.invalidateCustomerInfoCache();
      console.log("✅ Cache invalidated");
      
      // Check if user is anonymous before trying to log out
      const isAnonymous = await Purchases.isAnonymous();
      console.log("👤 User anonymous status:", isAnonymous);
      
      if (!isAnonymous) {
        try {
          const customerInfo = await Purchases.logOut();
          console.log("✅ User logged out:", customerInfo);
          return customerInfo;
        } catch (logoutError: any) {
          // Handle the known race condition where isAnonymous returns false but logOut still fails
          if (logoutError.code === 22 || logoutError.message?.includes('anonymous')) {
            console.log("ℹ️ Logout failed due to anonymous user (race condition), that's fine");
          } else {
            console.error("❌ Unexpected logout error:", logoutError);
            throw logoutError;
          }
        }
      } else {
        console.log("ℹ️ User is anonymous, skipping logout");
      }
      
      // Get fresh customer info regardless of logout result
      const customerInfo = await Purchases.getCustomerInfo();
      console.log("✅ Fresh customer info retrieved:", customerInfo);
      return customerInfo;
    } catch (error) {
      console.error("❌ Reset failed:", error);
      throw error;
    }
  };

  // Environment-aware function to simulate subscription cancellation
  const cancelSubscriptionSandbox = async () => {
    try {
      const envConfig = getEnvironmentConfig();
      
      // Only allow this in sandbox/development environments
      if (!envConfig.payment.useSandbox) {
        console.warn("⚠️ cancelSubscriptionSandbox() called in production mode - operation blocked");
        throw new Error("Sandbox subscription cancellation is only available in development/sandbox mode");
      }
      
      console.log("🛑 Cancelling sandbox subscription...");
      console.log("🔧 Environment:", envConfig.environment, "- Sandbox mode:", envConfig.payment.useSandbox);
      
      // First invalidate cache
      await Purchases.invalidateCustomerInfoCache();
      console.log("✅ Cache invalidated");
      
      // Check if user is anonymous before trying to log out
      const isAnonymous = await Purchases.isAnonymous();
      console.log("👤 User anonymous status:", isAnonymous);
      
      if (!isAnonymous) {
        try {
          const customerInfo = await Purchases.logOut();
          console.log("✅ New anonymous user created, subscription loop should stop");
          return customerInfo;
        } catch (logoutError: any) {
          // Handle the known race condition
          if (logoutError.code === 22 || logoutError.message?.includes('anonymous')) {
            console.log("ℹ️ Logout failed due to anonymous user (race condition), continuing...");
          } else {
            console.error("❌ Unexpected logout error:", logoutError);
            throw logoutError;
          }
        }
      } else {
        console.log("ℹ️ User is already anonymous");
      }
      
      // Force refresh customer info to break the subscription loop
      const customerInfo = await Purchases.getCustomerInfo();
      console.log("✅ Fresh customer info retrieved, subscription should be cleared");
      return customerInfo;
    } catch (error) {
      console.error("❌ Cancel subscription failed:", error);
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