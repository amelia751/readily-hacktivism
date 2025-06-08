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

const initI18n = async () => {
  let savedLanguage = await AsyncStorage.getItem("language");
  if (!savedLanguage) {
    savedLanguage = Localization.locale.split('-')[0];
  }
  i18n.use(initReactI18next).init({
    compatibilityJSON: "v4",
    resources,
    lng: savedLanguage,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
  });
};

initI18n();

export default i18n; 