import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { databases, Query } from '@/lib/appwrite';

interface AppVersion {
  version: string;
  platform: 'ios' | 'android';
  releaseNotes: string;
}

// Compare version strings (e.g., "1.0.1" vs "1.0.0")
export function compareVersions(currentVersion: string, requiredVersion: string): number {
  const current = currentVersion.split('.').map(Number);
  const required = requiredVersion.split('.').map(Number);
  
  // Pad arrays to same length
  const maxLength = Math.max(current.length, required.length);
  while (current.length < maxLength) current.push(0);
  while (required.length < maxLength) required.push(0);
  
  for (let i = 0; i < maxLength; i++) {
    if (current[i] < required[i]) return -1; // Current is older
    if (current[i] > required[i]) return 1;  // Current is newer
  }
  
  return 0; // Versions are equal
}

// Get current app version
export function getCurrentAppVersion(): string {
  return Constants.expoConfig?.version || '1.0.0';
}

// Check if force update is required
export async function checkForceUpdate(): Promise<{
  updateRequired: boolean;
  latestVersion?: string;
  releaseNotes?: string;
}> {
  try {
    const currentVersion = getCurrentAppVersion();
    const currentPlatform = Platform.OS as 'ios' | 'android';
    
    console.log('🔍 Starting version check:', {
      currentVersion,
      currentPlatform,
      adminDbId: process.env.EXPO_PUBLIC_APPWRITE_ADMIN_DATABASE_ID,
      versionCollectionId: process.env.EXPO_PUBLIC_APPWRITE_APP_VERSION_COLLECTION_ID
    });
    
    // Get the latest version for current platform from Appwrite
    const response = await databases.listDocuments(
      process.env.EXPO_PUBLIC_APPWRITE_ADMIN_DATABASE_ID!,
      process.env.EXPO_PUBLIC_APPWRITE_APP_VERSION_COLLECTION_ID!,
      [
        Query.equal('platform', currentPlatform),
        Query.orderDesc('$createdAt'),
        Query.limit(1)
      ]
    );
    
    console.log('📄 Database response:', {
      documentsFound: response.documents.length,
      documents: response.documents
    });
    
    if (response.documents.length === 0) {
      console.log('❌ No version document found for platform:', currentPlatform);
      return { updateRequired: false };
    }
    
    const latestVersionDoc = response.documents[0] as unknown as AppVersion;
    const latestVersion = latestVersionDoc.version;
    const releaseNotes = latestVersionDoc.releaseNotes;
    
    console.log('📊 Version comparison:', {
      current: currentVersion,
      latest: latestVersion,
      platform: currentPlatform
    });
    
    // Compare versions
    const comparison = compareVersions(currentVersion, latestVersion);
    const updateRequired = comparison < 0; // Current version is older
    
    console.log('🎯 Final result:', {
      comparison,
      updateRequired,
      currentVersion,
      latestVersion
    });
    
    return {
      updateRequired,
      latestVersion,
      releaseNotes
    };
    
  } catch (error) {
    console.error('❌ Error checking for force update:', error);
    // Don't force update if there's an error
    return { updateRequired: false };
  }
}

// Get App Store or Play Store URL
export function getStoreUrl(): string {
  if (Platform.OS === 'ios') {
    return 'https://apps.apple.com/app/readily-language-learning/id6747716764';
  } else {
    // Android Play Store URL (update when available)
    return 'https://play.google.com/store/apps/details?id=com.learnreadily.readily';
  }
}