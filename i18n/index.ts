import translationEn from "@/locales/en.json";
import translationGu from "@/locales/gu.json";
import translationHi from "@/locales/hi.json";
import translationVi from "@/locales/vi.json";
import translationZh from "@/locales/zh-CN.json";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Localization from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: { translation: translationEn },
  vi: { translation: translationVi },
  "zh-CN": { translation: translationZh },
  hi: { translation: translationHi },
  gu: { translation: translationGu },
};

// Initialize i18n synchronously first with safer device locale detection
let deviceLocale = 'en';
try {
  deviceLocale = Localization.locale?.split('-')[0] || 'en';
} catch (error) {
  console.log("Failed to get device locale, using 'en':", error);
}

// Ensure the detected locale is supported, fallback to 'en' if not
const supportedLocales = Object.keys(resources);
if (!supportedLocales.includes(deviceLocale)) {
  deviceLocale = 'en';
}

// Initialize synchronously to ensure it's ready immediately
const initPromise = i18n.use(initReactI18next).init({
  compatibilityJSON: "v4",
  resources,
  lng: deviceLocale,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false, // Important for React Native
  },
  debug: false, // Set to true for debugging
});

// Then load saved language asynchronously and update if needed
const loadSavedLanguage = async () => {
  try {
    await initPromise; // Wait for initial initialization
    const savedLanguage = await AsyncStorage.getItem("language");
    if (savedLanguage && savedLanguage !== i18n.language && supportedLocales.includes(savedLanguage)) {
      await i18n.changeLanguage(savedLanguage);
    }
  } catch (error) {
    console.log("Failed to load saved language:", error);
  }
};

loadSavedLanguage();

export default i18n; 