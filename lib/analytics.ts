import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Localization from 'expo-localization';
import { usePostHog } from 'posthog-react-native';
import { Platform } from 'react-native';

// Get comprehensive device and user context data
const getDeviceContext = () => {
  try {
    return {
      // Device Information
      device_brand: Device.brand || 'unknown',
      device_model: Device.modelName || 'unknown',
      device_os: Platform.OS || 'unknown',
      device_os_version: Platform.Version?.toString() || 'unknown',
      device_type: Device.deviceType || 'unknown',
      device_year_class: Device.deviceYearClass || 'unknown',
      
      // App Information
      app_version: Constants.expoConfig?.version || 'unknown',
      expo_version: Constants.expoConfig?.sdkVersion || 'unknown',
      build_number: Constants.expoConfig?.ios?.buildNumber || Constants.expoConfig?.android?.versionCode || 'unknown',
      
      // Localization (with fallbacks)
      user_locale: Localization.getLocales()?.[0]?.languageTag || 'en-US',
      user_timezone: Localization.getCalendars()?.[0]?.timeZone || 'UTC',
      user_region: Localization.getLocales()?.[0]?.regionCode || 'US',
      uses_24h_time: Localization.getCalendars()?.[0]?.uses24hourClock || false,
      uses_metric: Localization.getLocales()?.[0]?.measurementSystem === 'metric',
      
      // Platform specific
      is_device: Device.isDevice || false, // false if running on simulator/emulator
      platform_os: Platform.OS || 'unknown',
      platform_version: Platform.Version?.toString() || 'unknown',
    };
  } catch (error) {
    console.error('Error getting device context:', error);
    // Return safe fallback values
    return {
      device_brand: 'unknown',
      device_model: 'unknown',
      device_os: Platform.OS || 'unknown',
      device_os_version: 'unknown',
      device_type: 'unknown',
      device_year_class: 'unknown',
      app_version: 'unknown',
      expo_version: 'unknown',
      build_number: 'unknown',
      user_locale: 'en-US',
      user_timezone: 'UTC',
      user_region: 'US',
      uses_24h_time: false,
      uses_metric: false,
      is_device: false,
      platform_os: Platform.OS || 'unknown',
      platform_version: 'unknown',
    };
  }
};

// Get user acquisition context
const getUserAcquisitionContext = async () => {
  try {
    const firstOpenTime = await AsyncStorage.getItem('first_open_time');
    const installDate = await AsyncStorage.getItem('install_date');
    const sessionCount = await AsyncStorage.getItem('session_count');
    
    return {
      first_open_time: firstOpenTime ? parseInt(firstOpenTime) : Date.now(),
      install_date: installDate || new Date().toISOString().split('T')[0],
      session_count: sessionCount ? parseInt(sessionCount) : 1,
      days_since_install: firstOpenTime ? Math.floor((Date.now() - parseInt(firstOpenTime)) / (1000 * 60 * 60 * 24)) : 0,
    };
  } catch {
    return {
      first_open_time: Date.now(),
      install_date: new Date().toISOString().split('T')[0],
      session_count: 1,
      days_since_install: 0,
    };
  }
};

// Analytics tracking utility functions
export const useAnalytics = () => {
  const posthog = usePostHog();

  // Check if PostHog is available and properly initialized
  const isPostHogAvailable = () => {
    try {
      return posthog && typeof posthog.capture === 'function';
    } catch {
      return false;
    }
  };

  // Enhanced capture function with device context
  const captureWithContext = async (eventName: string, properties: any = {}) => {
    // Early return if PostHog is not available
    if (!isPostHogAvailable()) {
      console.warn('PostHog not available, skipping event:', eventName);
      return;
    }

    try {
      const deviceContext = getDeviceContext();
      const acquisitionContext = await getUserAcquisitionContext();
      
      posthog.capture(eventName, {
        ...properties,
        ...deviceContext,
        ...acquisitionContext,
      });
    } catch (error) {
      console.error(`Failed to capture event ${eventName}:`, error);
      // Fallback: try to capture basic event without context
      try {
        if (isPostHogAvailable()) {
          posthog.capture(eventName, properties);
        }
      } catch (fallbackError) {
        console.error(`Failed to capture basic event ${eventName}:`, fallbackError);
      }
    }
  };

  return {
    // Onboarding events
    trackOnboardingStarted: () => captureWithContext('onboarding_started'),
    trackProfileCreationStarted: () => captureWithContext('profile_creation_started'),
    trackProfileCreated: (data: { username: string; avatar_selected: string; has_avatar: boolean; username_set: boolean }) =>
      captureWithContext('profile_created', data),
    trackCourseSelectionStarted: () => captureWithContext('course_selection_started'),
    trackCourseSelected: (data: { native_language: string; learn_language: string; level: string; level_index: number }) =>
      captureWithContext('course_selected', data),
    trackOnboardingCompleted: () => captureWithContext('onboarding_completed'),

    // Feature usage events
    trackFeatureClicked: (featureName: string, category: string = 'general', isBeta: boolean = false) =>
      captureWithContext('feature_clicked', {
        feature_name: featureName,
        feature_category: category,
        is_beta: isBeta
      }),
    
    trackScreenViewed: (screenName: string, additionalData?: any) =>
      captureWithContext('screen_viewed', {
        screen_name: screenName,
        ...additionalData
      }),

    // Track page views for better session analysis
    trackPageView: (pageName: string, additionalData?: any) =>
      captureWithContext('$pageview', {
        $current_url: pageName,
        page_name: pageName,
        ...additionalData
      }),

    // Mini Stories events
    trackMiniStoryStarted: (storyId: string) =>
      captureWithContext('mini_story_started', { story_id: storyId }),
    trackMiniStoryCompleted: (storyId: string, duration: number) =>
      captureWithContext('mini_story_completed', { story_id: storyId, duration }),
    trackMiniStoryWordClicked: (word: string, translation: string) =>
      captureWithContext('mini_story_word_clicked', { word, translation }),

    // Smart Read events
    trackReadingSessionStarted: (bookId: string) =>
      captureWithContext('reading_session_started', { book_id: bookId }),
    trackReadingPageCompleted: (bookId: string, pageNumber: number) =>
      captureWithContext('reading_page_completed', { book_id: bookId, page_number: pageNumber }),

    // Roleplay events
    trackRoleplayStarted: (scenarioType: string) =>
      captureWithContext('roleplay_started', { scenario_type: scenarioType }),
    trackRoleplayMessageSent: (scenarioId: string, messageType: string) =>
      captureWithContext('roleplay_message_sent', { scenario_id: scenarioId, message_type: messageType }),

    // Translation events
    trackTranslationUsed: (textLength: number, source: 'camera' | 'text' | 'voice') =>
      captureWithContext('translation_used', { text_length: textLength, source }),
    trackTranslationAudioPlayed: (text: string, language: string) =>
      captureWithContext('translation_audio_played', { text, language }),

    // Chat events
    trackChatMessageSent: (roomId: string, hasTranslation: boolean, messageLength: number) =>
      captureWithContext('chat_message_sent', { 
        room_id: roomId, 
        has_translation: hasTranslation, 
        message_length: messageLength 
      }),
    trackPhraseSaved: (source: 'chat' | 'story' | 'translate', language: string) =>
      captureWithContext('phrase_saved', { source, language }),

    // Practice events
    trackDrillStarted: (drillType: 'custom' | 'vocabulary') =>
      captureWithContext('drill_started', { drill_type: drillType }),
    trackDrillCompleted: (drillType: string, score: number, duration: number, questionsCount: number) =>
      captureWithContext('drill_completed', { 
        drill_type: drillType, 
        score, 
        duration, 
        questions_count: questionsCount 
      }),
    trackFlashcardSessionStarted: () =>
      captureWithContext('flashcard_session_started'),
    trackFlashcardSessionCompleted: (cardsReviewed: number, correctRate: number, duration: number) =>
      captureWithContext('flashcard_session_completed', { 
        cards_reviewed: cardsReviewed, 
        correct_rate: correctRate, 
        duration 
      }),

    // Learning progress events
    trackVocabularyLearned: (wordCount: number, sessionType: 'flashcard' | 'story' | 'drill' | 'chat') =>
      captureWithContext('vocabulary_learned', { word_count: wordCount, session_type: sessionType }),
    trackLessonCompleted: (feature: string, difficulty: string, completionRate: number, timeSpent: number) =>
      captureWithContext('lesson_completed', { 
        feature, 
        difficulty, 
        completion_rate: completionRate, 
        time_spent: timeSpent 
      }),

    // Social events
    trackFriendAdded: (connectionMethod: 'search' | 'invite' | 'qr') =>
      captureWithContext('friend_added', { connection_method: connectionMethod }),

    // App engagement events
    trackAppOpened: (sessionNumber: number, daysSinceInstall: number) =>
      captureWithContext('app_opened', { session_number: sessionNumber, days_since_install: daysSinceInstall }),
    trackDailyActivityCompleted: (featuresUsed: string[]) =>
      captureWithContext('daily_activity_completed', { features_used: featuresUsed }),
    trackStreakMilestone: (currentStreak: number, milestone: string) =>
      captureWithContext('streak_milestone', { current_streak: currentStreak, milestone }),

    // Premium/Subscription events
    trackPaywallShown: (feature: string, trigger: string) =>
      captureWithContext('paywall_shown', { feature, trigger }),
    trackSubscriptionPurchased: (plan: string, price: number) =>
      captureWithContext('subscription_purchased', { plan, price }),
    trackFreeTrialStarted: (plan: string) =>
      captureWithContext('free_trial_started', { plan }),

    // Error tracking
    trackError: (errorType: string, errorMessage: string, context?: any) =>
      captureWithContext('error_occurred', { 
        error_type: errorType, 
        error_message: errorMessage, 
        context 
      }),

    // Custom event for flexibility
    track: (eventName: string, properties?: any) =>
      captureWithContext(eventName, properties),

    // Initialize session and user context
    initializeSession: async () => {
      try {
        // Track first app open
        const firstOpenTime = await AsyncStorage.getItem('first_open_time');
        if (!firstOpenTime) {
          await AsyncStorage.setItem('first_open_time', Date.now().toString());
          await AsyncStorage.setItem('install_date', new Date().toISOString().split('T')[0]);
          captureWithContext('app_installed');
        }

        // Increment session count
        const sessionCount = await AsyncStorage.getItem('session_count');
        const newSessionCount = sessionCount ? parseInt(sessionCount) + 1 : 1;
        await AsyncStorage.setItem('session_count', newSessionCount.toString());

        // Track app open with enhanced context
        const deviceContext = getDeviceContext();
        const acquisitionContext = await getUserAcquisitionContext();
        
        captureWithContext('app_opened', {
          session_number: newSessionCount,
          is_first_session: newSessionCount === 1,
          ...deviceContext,
          ...acquisitionContext,
        });

        // Set user properties in PostHog
        if (isPostHogAvailable()) {
          posthog.identify(undefined, {
            device_brand: deviceContext.device_brand,
            device_model: deviceContext.device_model,
            device_os: deviceContext.device_os,
            user_locale: deviceContext.user_locale,
            user_timezone: deviceContext.user_timezone,
            user_region: deviceContext.user_region,
            app_version: deviceContext.app_version,
            install_date: acquisitionContext.install_date,
            total_sessions: newSessionCount,
          });
        }

        // Session recording is automatically managed by PostHog configuration
        // No manual start required for React Native

      } catch (error) {
        console.error('Failed to initialize analytics session:', error);
      }
    },

    // Update user properties when profile is completed
    setUserProperties: (properties: any) => {
      if (!isPostHogAvailable()) {
        console.warn('PostHog not available, skipping user properties update');
        return;
      }
      
      try {
        posthog.identify(undefined, properties);
      } catch (error) {
        console.error('Failed to set user properties:', error);
      }
    }
  };
};

// Utility function to track session duration
export class SessionTracker {
  private startTime: number;
  private sessionType: string;
  private analytics: ReturnType<typeof useAnalytics>;

  constructor(sessionType: string, analytics: ReturnType<typeof useAnalytics>) {
    this.startTime = Date.now();
    this.sessionType = sessionType;
    this.analytics = analytics;
  }

  end(additionalData?: any) {
    const duration = Date.now() - this.startTime;
    this.analytics.track(`${this.sessionType}_session_ended`, {
      duration,
      ...additionalData
    });
    return duration;
  }
}