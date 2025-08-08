import translationAr from "@/locales/ar.json";
import translationBn from "@/locales/bn.json";
import translationCs from "@/locales/cs.json";
import translationDa from "@/locales/da.json";
import translationDe from "@/locales/de.json";
import translationEl from "@/locales/el.json";
import translationEn from "@/locales/en.json";
import translationEs from "@/locales/es.json";
import translationEt from "@/locales/et.json";
import translationFi from "@/locales/fi.json";
import translationFil from "@/locales/fil.json";
import translationFr from "@/locales/fr.json";
import translationGu from "@/locales/gu.json";
import translationHe from "@/locales/he.json";
import translationHi from "@/locales/hi.json";
import translationHu from "@/locales/hu.json";
import translationId from "@/locales/id.json";
import translationIt from "@/locales/it.json";
import translationJa from "@/locales/ja.json";
import translationKn from "@/locales/kn.json";
import translationKo from "@/locales/ko.json";
import translationLt from "@/locales/lt.json";
import translationLv from "@/locales/lv.json";
import translationMl from "@/locales/ml.json";
import translationMr from "@/locales/mr.json";
import translationMs from "@/locales/ms.json";
import translationNl from "@/locales/nl.json";
import translationNo from "@/locales/no.json";
import translationPl from "@/locales/pl.json";
import translationPt from "@/locales/pt.json";
import translationRo from "@/locales/ro.json";
import translationRu from "@/locales/ru.json";
import translationSk from "@/locales/sk.json";
import translationSl from "@/locales/sl.json";
import translationSv from "@/locales/sv.json";
import translationTa from "@/locales/ta.json";
import translationTe from "@/locales/te.json";
import translationTh from "@/locales/th.json";
import translationTr from "@/locales/tr.json";
import translationUk from "@/locales/uk.json";
import translationUr from "@/locales/ur.json";
import translationVi from "@/locales/vi.json";
import translationZh from "@/locales/zh-CN.json";
import translationZhTW from "@/locales/zh-TW.json";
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
  ar: { translation: translationAr },
  bn: { translation: translationBn },
  "zh-TW": { translation: translationZhTW },
  cs: { translation: translationCs },
  da: { translation: translationDa },
  nl: { translation: translationNl },
  et: { translation: translationEt },
  fil: { translation: translationFil },
  fi: { translation: translationFi },
  fr: { translation: translationFr },
  de: { translation: translationDe },
  el: { translation: translationEl },
  he: { translation: translationHe },
  hu: { translation: translationHu },
  id: { translation: translationId },
  it: { translation: translationIt },
  ja: { translation: translationJa },
  kn: { translation: translationKn },
  ko: { translation: translationKo },
  lv: { translation: translationLv },
  lt: { translation: translationLt },
  ms: { translation: translationMs },
  ml: { translation: translationMl },
  mr: { translation: translationMr },
  no: { translation: translationNo },
  pl: { translation: translationPl },
  pt: { translation: translationPt },
  ro: { translation: translationRo },
  ru: { translation: translationRu },
  sk: { translation: translationSk },
  sl: { translation: translationSl },
  es: { translation: translationEs },
  sv: { translation: translationSv },
  ta: { translation: translationTa },
  te: { translation: translationTe },
  th: { translation: translationTh },
  tr: { translation: translationTr },
  uk: { translation: translationUk },
  ur: { translation: translationUr },
};

// Initialize i18n synchronously first with safer device locale detection
let deviceLocale = 'en';
try {
  deviceLocale = Localization.getLocales()?.[0]?.languageCode || 'en';
} catch (error) {
  // console.log("Failed to get device locale, using 'en':", error);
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
  debug: __DEV__, // Enable debug in development
});

// Then load saved language asynchronously and update if needed
const loadSavedLanguage = async () => {
  try {
    await initPromise; // Wait for initial initialization
    
    // First check AsyncStorage for saved language
    let savedLanguage = await AsyncStorage.getItem("language");
    
    // If no saved language in AsyncStorage, try to get from user profile
    if (!savedLanguage) {
      try {
        const { getCurrentUser } = await import("@/lib/appwrite");
        const user = await getCurrentUser();
        if (user?.$id) {
          const { getUserProfile } = await import("@/lib/appwrite");
          const profile = await getUserProfile(user.$id);
          if (profile?.current_instruct && supportedLocales.includes(profile.current_instruct)) {
            savedLanguage = profile.current_instruct;
            // Sync to AsyncStorage for future use
            await AsyncStorage.setItem("language", savedLanguage!);
          }
        }
      } catch (profileError) {
        // console.log("Failed to load language from profile:", profileError);
      }
    }
    
    // Apply the language if found and different from current
    if (savedLanguage && savedLanguage !== i18n.language && supportedLocales.includes(savedLanguage)) {
      await i18n.changeLanguage(savedLanguage);
    }
  } catch (error) {
    // console.log("Failed to load saved language:", error);
  }
};

loadSavedLanguage();

export default i18n; 