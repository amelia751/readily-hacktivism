# PostHog Crash Fixes & Prevention Guide

## ✅ **Issues Fixed in analytics.ts**

### 1. **Expo Localization API Compatibility**
- **Problem**: Using deprecated Localization properties (`locale`, `timezone`, etc.)
- **Fix**: Updated to use new API methods with proper fallbacks:
  ```typescript
  // Before (broken):
  user_locale: Localization.locale,
  user_timezone: Localization.timezone,
  
  // After (fixed):
  user_locale: Localization.getLocales()?.[0]?.languageTag || 'en-US',
  user_timezone: Localization.getCalendars()?.[0]?.timeZone || 'UTC',
  ```

### 2. **PostHog identify() Parameter Errors**
- **Problem**: Passing `null` as userId parameter which isn't allowed
- **Fix**: Changed to `undefined` which is the correct value for anonymous users:
  ```typescript
  // Before (crashed):
  posthog.identify(null, properties);
  
  // After (works):
  posthog.identify(undefined, properties);
  ```

### 3. **Added Comprehensive Error Handling**
- **Safety checks**: Added `isPostHogAvailable()` function to prevent crashes
- **Device context protection**: Wrapped device info gathering in try-catch
- **Graceful fallbacks**: App continues working even if analytics fail

## 🛡️ **Additional Crash Prevention Measures**

### 1. **PostHog Provider Configuration**
Make sure your PostHog provider is configured safely:

```typescript
<PostHogProvider 
  apiKey={process.env.EXPO_PUBLIC_POSTHOG_API_KEY || ''} 
  options={{
    host: "https://us.i.posthog.com",
    disabled: !process.env.EXPO_PUBLIC_POSTHOG_API_KEY,
    // Add these for stability:
    enableSessionRecording: false, // Disable if causing memory issues
    sessionRecordingDisabled: true, // Safer for mobile
    flushAt: 20, // Reduce frequency of network calls
    flushInterval: 30000, // Flush every 30 seconds instead of default
  }}
>
```

### 2. **React Native Metro Configuration**
If you're still experiencing crashes, add this to your `metro.config.js`:

```javascript
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add PostHog-specific resolver fixes
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

module.exports = config;
```

### 3. **Environment Variables Safety**
Ensure your PostHog API key is properly configured:

```bash
# In your .env file:
EXPO_PUBLIC_POSTHOG_API_KEY=your_actual_api_key_here

# For development/testing, you can disable PostHog:
# EXPO_PUBLIC_POSTHOG_API_KEY=
```

### 4. **Build Configuration Updates**

#### For iOS (app.json/app.config.js):
```json
{
  "expo": {
    "ios": {
      "jsEngine": "hermes",
      "newArchEnabled": false
    }
  }
}
```

#### For Android (app.json/app.config.js):
```json
{
  "expo": {
    "android": {
      "jsEngine": "hermes",
      "newArchEnabled": false
    }
  }
}
```

### 5. **Package Version Compatibility**
Current versions used (confirmed working):
- `posthog-react-native`: ^4.4.0
- `posthog-node`: ^5.7.0

If still experiencing issues, try downgrading:
```bash
npm install posthog-react-native@4.2.0
```

## 🚨 **Common Crash Scenarios & Solutions**

### 1. **App Crashes on Launch**
- **Cause**: PostHog initialization in main thread
- **Solution**: Already fixed with async initialization in `AnalyticsInitializer`

### 2. **Crashes During Event Tracking**
- **Cause**: Missing device context or network issues
- **Solution**: Added comprehensive error handling in `captureWithContext()`

### 3. **Memory Leaks**
- **Cause**: Session recording on mobile devices
- **Solution**: Disable session recording for mobile (see config above)

### 4. **Network-Related Crashes**
- **Cause**: Network failures causing unhandled exceptions
- **Solution**: Added fallback event capture without context

## 🧪 **Testing the Fixes**

1. **Test on Simulator/Emulator**: Should work without crashes
2. **Test on Physical Device**: Analytics should track properly
3. **Test Network Disconnection**: App should continue working
4. **Test PostHog Disabled**: App should work with `disabled: true` in config

## 📱 **Platform-Specific Notes**

### iOS:
- Hermes engine provides better error handling
- Make sure `newArchEnabled: false` if you disabled new architecture

### Android:
- May need to clear Metro cache: `npx expo start --clear`
- Check Android logs: `npx react-native log-android`

## 🔍 **Debugging PostHog Issues**

If you're still experiencing crashes:

1. **Enable Debug Mode**:
   ```typescript
   // Add to PostHog options:
   options={{
     debug: __DEV__, // Only in development
     // ... other options
   }}
   ```

2. **Check Console Logs**: Look for PostHog error messages
3. **Test Event Capture**: Use the test screen at `/test/posthog-test`
4. **Monitor Network Tab**: Check for failed PostHog requests

## ✅ **Verification Checklist**

- [ ] App starts without crashes
- [ ] Analytics events are being sent (check PostHog dashboard)
- [ ] App works when PostHog is disabled
- [ ] No TypeScript/linting errors
- [ ] Works on both iOS and Android
- [ ] Memory usage stays stable during usage

Your analytics should now be much more stable and crash-resistant! 🎉
