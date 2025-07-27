# OneSignal Setup Guide

## ✅ Configuration Complete

Your OneSignal integration has been configured with the following changes:

### 1. **app.json Updated**
- ✅ iOS `UIBackgroundModes` added for remote notifications
- ✅ iOS `entitlements` configured for push notifications
- ✅ `onesignal-expo-plugin` moved to front of plugins array
- ✅ Plugin configured with `development` mode

### 2. **Package Installed**
- ✅ `react-native-onesignal` package installed

### 3. **Integration Added**
- ✅ `lib/oneSignal.ts` created with helper functions
- ✅ OneSignal initialized in enableReminders page (`app/(popover)/enableReminders.tsx`)
- ✅ User-friendly permission request flow with success/error handling

## 🚨 Next Steps Required

### 1. Get Your OneSignal App ID
1. Go to [OneSignal Dashboard](https://onesignal.com/)
2. Create an account or log in
3. Create a new app
4. Copy your **App ID**

### 2. Add Environment Variable
Add this to your `.env` file:
```bash
EXPO_PUBLIC_ONESIGNAL_APP_ID=your_actual_app_id_here
```

### 3. Configure Push Certificates (iOS)
1. In OneSignal dashboard → Settings → Platforms → iOS
2. Upload your iOS Push Certificate (.p12 file)
3. Or configure iOS Push Notification service key

### 4. Configure Android (if needed)
1. In OneSignal dashboard → Settings → Platforms → Android
2. Add your Firebase Server Key
3. Add Firebase Sender ID

### 5. For Production Builds
Update `app.json` when ready for production:
```json
{
  "ios": {
    "entitlements": {
      "aps-environment": "production"  // Change from "development"
    }
  }
}
```

## 🧪 Testing Push Notifications

### Enable Notifications in App
1. Navigate to the "Enable Reminders" page in your app
2. Tap "Allow" button to initialize OneSignal and request permissions
3. Grant permission when iOS/Android prompts appear
4. You should see "Notifications Enabled! 🎉" success message

### Send Test Notification
1. Go to OneSignal dashboard
2. Click "New Push" 
3. Select "Send to Test Users"
4. Your device should receive the notification

### Using in Your App

```typescript
import { setOneSignalUserId, setOneSignalTags } from '@/lib/oneSignal';

// When user logs in
setOneSignalUserId(user.id);

// Add user tags for segmentation
setOneSignalTags({
  language: 'zh-CN',
  level: 'beginner',
  subscription: 'premium'
});
```

## 🔧 Customization

The OneSignal configuration in `lib/oneSignal.ts` includes:
- ✅ Permission request
- ✅ Notification click handlers
- ✅ Foreground notification display
- ✅ User ID setting
- ✅ User tags for segmentation
- ✅ Logout functionality

## 📱 Build Requirements

After configuration:
1. Run `npx expo prebuild --clean` to regenerate native code
2. Build development build or use EAS Build
3. Push notifications **DO NOT** work in Expo Go

## 🔗 Useful Links
- [OneSignal Dashboard](https://onesignal.com/)
- [OneSignal React Native Docs](https://documentation.onesignal.com/docs/react-native-sdk-setup)
- [iOS Push Certificate Guide](https://documentation.onesignal.com/docs/generate-an-ios-push-certificate) 