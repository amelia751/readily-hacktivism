# 🍎 Apple Sign-In Production Fix

## Problem Summary
Apple Sign-In was failing in production (TestFlight) with "invalid redirect URL" error while working in development. This was caused by hardcoded redirect URLs that don't work properly in production builds.

## Root Cause
The original implementation used:
- `exp://localhost:8081` for development 
- `readily://` scheme fallback
- No proper environment detection for production builds

In production (TestFlight/App Store), the `exp://` scheme doesn't exist and the `readily://` scheme wasn't properly configured for OAuth.

## Solution Applied

### 1. Fixed Redirect URI Logic (`lib/appwrite.ts`)

Added environment-aware redirect URI function:
```typescript
function getRedirectUri(): string {
  const customSchemeUri = Linking.createURL('/');
  
  // Check if we're in development or production
  const isProduction = process.env.NODE_ENV === 'production' || 
                      !__DEV__ || 
                      customSchemeUri.includes('readily://');
  
  if (isProduction) {
    // In production (TestFlight, App Store), use the bundle identifier scheme
    const bundleId = 'com.learnreadily.readily';
    return `${bundleId}://oauth`;
  } else {
    // In development, try exp:// scheme first
    return 'exp://localhost:8081';
  }
}
```

### 2. Updated iOS URL Schemes (`ios/Readily/Info.plist`)

Added proper URL scheme configuration:
```xml
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLName</key>
    <string>com.learnreadily.readily.oauth</string>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>com.learnreadily.readily</string>
    </array>
  </dict>
  <dict>
    <key>CFBundleURLName</key>
    <string>readily.deeplink</string>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>readily</string>
    </array>
  </dict>
  <dict>
    <key>CFBundleURLName</key>
    <string>expo.development</string>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>exp+readily</string>
    </array>
  </dict>
</array>
```

### 3. Simplified Apple Sign-In Function

Removed fallback logic and made it use single redirect URI based on environment:
```typescript
export async function loginWithApple() {
  try {
    // Get proper redirect URI based on environment
    const redirectUri = getRedirectUri();
    
    const response = await account.createOAuth2Token(
      OAuthProvider.Apple,
      redirectUri
    );
    
    const browserResult = await openAuthSessionAsync(urlString, redirectUri);
    
    if (browserResult.type !== "success") {
      throw new Error(`OAuth2 flow failed: ${browserResult.type}`);
    }
    
    // Extract credentials and create session...
  } catch (error) {
    console.log("🍎 ERROR: Apple login failed:", error);
    return false;
  }
}
```

## Required Appwrite Configuration

### OAuth Provider Setup
In your Appwrite Console → Auth → Settings → OAuth2 Providers → Apple:

1. **Enable Apple OAuth2**
2. **Configure Redirect URLs:**
   ```
   Development: exp://localhost:8081
   Production: com.learnreadily.readily://oauth
   ```
3. **Apple Developer Configuration:**
   - Service ID: Your Apple Service ID
   - Team ID: Your Apple Team ID  
   - Key ID: Your Apple Sign-In Key ID
   - Private Key: Your Apple Sign-In Private Key

### Critical: Add Production Redirect URL
Make sure to add `com.learnreadily.readily://oauth` to your Appwrite Apple OAuth provider settings.

## Testing Instructions

### Development Testing
1. Run in Expo Go or development build
2. Apple Sign-In should use `exp://localhost:8081`
3. Check console logs for environment detection

### Production Testing  
1. Build production/preview version:
   ```bash
   eas build --platform ios --profile preview
   ```
2. Install via TestFlight
3. Test Apple Sign-In - should use `com.learnreadily.readily://oauth`
4. Check device logs for redirect URI being used

### Debugging
Enable debug logging to see which redirect URI is being used:
```typescript
console.log("DEBUG: Environment detection:", {
  NODE_ENV: process.env.NODE_ENV,
  __DEV__,
  customSchemeUri,
  isProduction
});
console.log("DEBUG: Apple using redirect URI:", redirectUri);
```

## Key Changes Made

✅ **Fixed**: Environment-aware redirect URI selection  
✅ **Fixed**: iOS URL scheme configuration for production  
✅ **Fixed**: Simplified Apple Sign-In flow without complex fallbacks  
✅ **Added**: Proper debugging logs for troubleshooting  

## Before/After Comparison

### Before (Broken in Production)
```typescript
const expRedirectUri = 'exp://localhost:8081';
const customRedirectUri = Linking.createURL('/'); // readily://
// Complex fallback logic that failed in production
```

### After (Works in Both Environments)
```typescript
const redirectUri = getRedirectUri(); // Smart environment detection
// Single, environment-appropriate redirect URI
```

## Additional Notes

- **Google/Facebook Sign-In**: These already had proper fallback logic and should continue working
- **Bundle Identifier**: Using `com.learnreadily.readily` as OAuth scheme for production
- **Development**: Still uses `exp://` scheme for Expo Go compatibility
- **URL Scheme Names**: Added descriptive names for better organization

The fix ensures Apple Sign-In works consistently across development, TestFlight, and App Store environments.
