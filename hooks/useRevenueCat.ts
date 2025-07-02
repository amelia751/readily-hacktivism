import { getDiscountBadgeText, getLocalizedPricing, PricingTier } from "@/utils/geoLocation";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import Purchases, {
  CustomerInfo,
  PurchasesOffering,
  PurchasesPackage,
} from "react-native-purchases";

const APIKeys = {
  apple: "appl_LKdjfUvJJeEYVDyUwTWnkvlGSXk",
  google: "goog_YourGooglePlayAPIKeyHere",
};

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
        Purchases.setDebugLogsEnabled(true);

        if (Platform.OS === "android") {
          await Purchases.configure({ apiKey: APIKeys.google });
        } else {
          await Purchases.configure({ apiKey: APIKeys.apple });
        }

        const offerings = await Purchases.getOfferings();
        const customerInfo = await Purchases.getCustomerInfo();

        setCustomerInfo(customerInfo);
        setCurrentOffering(offerings.current);
        setIsLoaded(true);

        console.log("RevenueCat initialized successfully");
        console.log("Current offering:", offerings.current);
        console.log("Available packages:", offerings.current?.availablePackages);
        console.log("Customer info:", customerInfo);
        console.log("Active entitlements:", Object.keys(customerInfo.entitlements.active));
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

  // Sandbox-specific function to simulate subscription cancellation
  const cancelSubscriptionSandbox = async () => {
    try {
      console.log("🛑 Cancelling sandbox subscription...");
      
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
    // Geo-pricing exports
    geoPricing,
    geoLoaded,
    getGeoAdjustedPrice,
    getGeoAdjustedAnnualPrice,
    discountBadge: geoPricing ? getDiscountBadgeText(geoPricing.tier) : null,
  };
}

export default useRevenueCat;