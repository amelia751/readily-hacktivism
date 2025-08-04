# Payment Environment Setup Guide

## 🎯 **Overview**

This guide explains how to properly configure your app for **sandbox** (development/testing) vs **production** payments using RevenueCat.

**Important**: RevenueCat uses the **same API keys** for both sandbox and production. The environment is automatically determined by:
- **Apple**: Sandbox Apple ID vs real Apple ID 
- **Google**: Debug vs release app signature
- **App Store**: TestFlight/development vs App Store installation

---

## 🔧 **How RevenueCat Environment Detection Works**

RevenueCat **automatically detects** sandbox vs production based on:

1. **iOS**: 
   - Sandbox Apple ID → Sandbox payments
   - Real Apple ID → Production payments
   - TestFlight builds → Sandbox payments
   - App Store builds → Production payments

2. **Android**:
   - Debug-signed APK → Sandbox payments  
   - Release-signed APK → Production payments

**No separate API keys needed!** 🎉

---

## 🔑 **Required Environment Variables**

### Set Your RevenueCat API Keys

Add these to your EAS secrets or environment (same keys work for all environments):

```bash
# RevenueCat API Keys (work for both sandbox and production)
EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY=appl_YOUR_APPLE_KEY
EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY=goog_YOUR_GOOGLE_KEY
```

### Setting EAS Secrets

```bash
# Set Apple key (same for sandbox and production)
eas secret:create --scope project --name EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY --value appl_YOUR_APPLE_KEY

# Set Google key (same for sandbox and production)
eas secret:create --scope project --name EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY --value goog_YOUR_GOOGLE_KEY
```

---

## 📱 **Getting Your API Keys**

### From RevenueCat Dashboard

1. Go to [RevenueCat Dashboard](https://app.revenuecat.com)
2. Select your app
3. Go to **API Keys** section
4. Copy the keys:
   - **Apple App Store**: Starts with `appl_`
   - **Google Play Store**: Starts with `goog_`

### Current Fallback Keys

If environment variables aren't set, these fallback keys are used:
- Apple: `appl_LKdjfUvJJeEYVDyUwTWnkvlGSXk` 
- Google: `goog_YourGooglePlayAPIKeyHere`

---

## 🧪 **Testing Different Environments**

### Sandbox Testing (Development)

**iOS Sandbox Testing:**
```bash
# 1. Create sandbox Apple ID in App Store Connect
# 2. Sign out of real Apple ID on device
# 3. Use development build
expo start --dev-client
```

**Android Sandbox Testing:**
```bash
# Debug builds automatically use sandbox
eas build --profile development --platform android
```

### Production Testing

**iOS Production Testing:**
```bash
# 1. Use real Apple ID
# 2. Install from App Store or TestFlight (production signed)
eas build --profile production --platform ios
```

**Android Production Testing:**
```bash
# Release builds use production
eas build --profile production --platform android
```

---

## 🏗️ **Build Configuration**

### Current EAS Build Profiles

```json
{
  "development": {
    "developmentClient": true,
    "env": { "EXPO_PUBLIC_BUILD_PROFILE": "development" }
  },
  "preview": {
    "distribution": "internal", 
    "env": { "EXPO_PUBLIC_BUILD_PROFILE": "preview" }
  },
  "production": {
    "autoIncrement": true,
    "env": { "EXPO_PUBLIC_BUILD_PROFILE": "production" }
  }
}
```

### App Behavior by Build Type

| Build Type | Payment Environment | Debug Logs | Use Case |
|------------|-------------------|------------|----------|
| Development | Sandbox | ✅ Enabled | Local development |
| Preview | Sandbox | ✅ Enabled | Internal testing |
| Production | Production* | ❌ Disabled | App Store release |

*Production environment determined by Apple/Google, not the build type

---

## ✅ **Simplified Setup Steps**

### 1. Get Your API Keys
- Get from RevenueCat Dashboard (same keys for all environments)

### 2. Set Environment Variables  
```bash
eas secret:create --scope project --name EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY --value YOUR_APPLE_KEY
eas secret:create --scope project --name EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY --value YOUR_GOOGLE_KEY
```

### 3. Test Different Scenarios
- **Sandbox**: Use sandbox Apple ID or debug Android build
- **Production**: Use real Apple ID or release Android build

### 4. Deploy
```bash
eas build --profile production --platform all
```

**That's it!** RevenueCat handles the rest automatically. 🚀

---

## 🔍 **Environment Validation**

The app shows helpful debug information:

```typescript
// Console output example
🔧 Environment Configuration: {
  environment: "development",
  paymentMode: "Sandbox",     // Based on Apple/Google detection  
  debugLogs: true,
  apiKey: "appl_LKdjfUv..."   // Same key, different behavior
}
```

---

## 🛠️ **Troubleshooting**

### Common Questions

**Q: Do I need separate sandbox and production API keys?**
**A:** No! RevenueCat uses the same API keys for both. The environment is detected automatically.

**Q: How do I know if I'm in sandbox vs production?**
**A:** Check the RevenueCat logs or customer info. Sandbox purchases will show test transaction IDs.

**Q: My production build is still using sandbox**
**A:** This usually means:
- Using sandbox Apple ID on iOS
- Debug-signed APK on Android  
- Testing on TestFlight (which uses sandbox)

### Debug Steps

1. **Check your Apple ID**: Settings → App Store → Sign out and sign in with real Apple ID
2. **Verify build signature**: Release builds should use production automatically
3. **Check RevenueCat logs**: Look for "sandbox" vs "production" in transaction logs

---

## 🎉 **Benefits of This Approach**

- ✅ **Single API Key**: No need to manage separate keys
- ✅ **Automatic Detection**: RevenueCat handles environment switching  
- ✅ **No Manual Configuration**: Works out of the box
- ✅ **Fail-Safe**: Defaults to sandbox for safety
- ✅ **Easy Testing**: Just switch Apple ID or build type

The environment system now correctly reflects how RevenueCat actually works - one set of API keys with automatic sandbox/production detection! 🎯 