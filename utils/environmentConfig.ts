/**
 * Environment Configuration Utility
 * Handles detection of production vs development/sandbox environments
 * and provides appropriate configuration for payments, push notifications, etc.
 */

import Constants from 'expo-constants';
import { Platform } from 'react-native';

export type Environment = 'development' | 'preview' | 'production';

export interface EnvironmentConfig {
  environment: Environment;
  isDevelopment: boolean;
  isProduction: boolean;
  isPreview: boolean;
  payment: {
    revenueCatApiKey: string;
    enableDebugLogs: boolean;
    useSandbox: boolean;
  };
  pushNotifications: {
    oneSignalMode: 'development' | 'production';
    apsEnvironment: 'development' | 'production';
  };
  features: {
    enableGeoPricing: boolean;
    enableAnalytics: boolean;
    showDebugInfo: boolean;
  };
}

/**
 * RevenueCat API Keys - Same keys work for both sandbox and production
 * RevenueCat automatically detects sandbox vs production based on:
 * - Apple: Sandbox Apple ID vs real Apple ID
 * - Google: Debug vs release app signature
 * - App Store: TestFlight vs App Store installation
 */
const REVENUECAT_API_KEYS = {
  apple: process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY || "appl_LKdjfUvJJeEYVDyUwTWnkvlGSXk",
  google: process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY || "goog_YourGooglePlayAPIKeyHere",
};

/**
 * Detect the current environment based on multiple factors
 */
export function detectEnvironment(): Environment {
  // Check if we're in development mode
  if (__DEV__) {
    return 'development';
  }

  // Check EAS build profile from environment variables
  const buildProfile = process.env.EXPO_PUBLIC_BUILD_PROFILE || Constants.expoConfig?.extra?.eas?.buildProfile;
  
  if (buildProfile) {
    switch (buildProfile.toLowerCase()) {
      case 'production':
        return 'production';
      case 'preview':
        return 'preview';
      case 'development':
        return 'development';
    }
  }

  // Check if this is a development build
  if (Constants.expoConfig?.developmentClient) {
    return 'development';
  }

  // Check app bundle/package name for production indicators
  const bundleId = Platform.OS === 'ios' 
    ? Constants.expoConfig?.ios?.bundleIdentifier 
    : Constants.expoConfig?.android?.package;

  if (bundleId && !bundleId.includes('.dev') && !bundleId.includes('.staging')) {
    return 'production';
  }

  // Check if we're running on device vs simulator/emulator
  const isDevice = Constants.isDevice;
  if (!isDevice) {
    return 'development';
  }

  // Default fallback - be conservative and assume development
  console.warn('⚠️ Could not detect environment reliably, defaulting to development');
  return 'development';
}

/**
 * Get the complete environment configuration
 */
export function getEnvironmentConfig(): EnvironmentConfig {
  const environment = detectEnvironment();
  const isDevelopment = environment === 'development';
  const isProduction = environment === 'production';
  const isPreview = environment === 'preview';

  // Use production keys for production builds, sandbox for everything else
  const useProductionPayments = isProduction;

  const config: EnvironmentConfig = {
    environment,
    isDevelopment,
    isProduction,
    isPreview,
    payment: {
      revenueCatApiKey: Platform.OS === 'ios' ? REVENUECAT_API_KEYS.apple : REVENUECAT_API_KEYS.google,
      enableDebugLogs: !isProduction, // Only enable debug logs in non-production
      useSandbox: !useProductionPayments, // Use sandbox unless in production
    },
    pushNotifications: {
      oneSignalMode: isProduction ? 'production' : 'development',
      apsEnvironment: isProduction ? 'production' : 'development',
    },
    features: {
      enableGeoPricing: true, // Always enabled
      enableAnalytics: isProduction, // Only in production
      showDebugInfo: isDevelopment, // Only in development
    }
  };

  // Log configuration for debugging (only in non-production)
  if (!isProduction) {
    console.log('🔧 Environment Configuration:', {
      environment: config.environment,
      paymentMode: config.payment.useSandbox ? 'Sandbox' : 'Production',
      debugLogs: config.payment.enableDebugLogs,
      pushMode: config.pushNotifications.oneSignalMode,
    });
  }

  return config;
}

/**
 * Check if we should use sandbox payments
 */
export function shouldUseSandboxPayments(): boolean {
  const config = getEnvironmentConfig();
  return config.payment.useSandbox;
}

/**
 * Check if we should enable debug logging
 */
export function shouldEnableDebugLogs(): boolean {
  const config = getEnvironmentConfig();
  return config.payment.enableDebugLogs;
}

/**
 * Get the appropriate RevenueCat API key for current environment
 */
export function getRevenueCatApiKey(): string {
  const config = getEnvironmentConfig();
  return config.payment.revenueCatApiKey;
}

/**
 * Validate that production keys are properly configured
 */
export function validateProductionConfig(): { isValid: boolean; missingKeys: string[] } {
  const missingKeys: string[] = [];

  if (!process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY && !REVENUECAT_API_KEYS.apple.startsWith('appl_')) {
    missingKeys.push('EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY');
  }

  if (!process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY && !REVENUECAT_API_KEYS.google.startsWith('goog_')) {
    missingKeys.push('EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY');
  }

  return {
    isValid: missingKeys.length === 0,
    missingKeys
  };
}

/**
 * Runtime environment validation
 */
export function validateEnvironmentSetup(): void {
  const config = getEnvironmentConfig();
  
  if (config.isProduction) {
    const validation = validateProductionConfig();
    if (!validation.isValid) {
      console.error('❌ Production environment detected but missing required configuration:');
      validation.missingKeys.forEach(key => {
        console.error(`   Missing: ${key}`);
      });
      console.error('   Please set these environment variables for production builds.');
    } else {
      console.log('✅ Production environment properly configured');
    }
  }
} 