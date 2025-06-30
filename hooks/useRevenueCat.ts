import { useEffect, useState } from "react";
import { Platform } from "react-native";
import Purchases, {
  CustomerInfo,
  PurchasesOffering,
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

  const isPremiumMember = customerInfo?.entitlements.active["Premium Subscription"] !== undefined;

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

  return { currentOffering, customerInfo, isPremiumMember, isLoaded };
}

export default useRevenueCat;