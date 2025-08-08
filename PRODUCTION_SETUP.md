# 🚀 Production Setup Guide for Readily

This guide covers the complete production pipeline setup for RevenueCat, OneSignal, and deployment.

## ✅ Configuration Changes Made

### 1. OneSignal Production Setup
- ✅ Updated `app.json`: `"mode": "development"` → `"mode": "production"`
- ✅ Updated `app.json`: `"aps-environment": "development"` → `"aps-environment": "production"`

### 2. RevenueCat Production Setup
- ✅ Already configured correctly - uses same API keys for sandbox and production with automatic detection

## 🔑 Required Environment Variables

### Production Environment Variables
Set these in your production environment (EAS, Vercel, etc.):

```bash
# Required for Production Deployment
EXPO_PUBLIC_APPWRITE_ENDPOINT=your_appwrite_endpoint
EXPO_PUBLIC_APPWRITE_PROJECT_ID=your_appwrite_project_id

# RevenueCat (Same keys work for both sandbox and production)
EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY=appl_your_production_key
EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY=goog_your_production_key

# OneSignal Production App ID
EXPO_PUBLIC_ONESIGNAL_APP_ID=your_production_onesignal_app_id

# LiveKit (if using voice features)
LIVEKIT_URL=your_livekit_url
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret

# Database Connection IDs (all EXPO_PUBLIC prefixed)
EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID=your_user_db_id
EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID=your_resource_db_id
EXPO_PUBLIC_APPWRITE_CHAT_DATABASE_ID=your_chat_db_id
EXPO_PUBLIC_APPWRITE_READ_DATABASE_ID=your_read_db_id

# Collection IDs
EXPO_PUBLIC_APPWRITE_COURSE_COLLECTION_ID=your_course_collection_id
EXPO_PUBLIC_APPWRITE_PROFILE_COLLECTION_ID=your_profile_collection_id
# ... (add all other collection IDs from your .env)

# Storage Bucket IDs  
EXPO_PUBLIC_APPWRITE_USER_AVATAR_BUCKET_ID=your_avatar_bucket_id
EXPO_PUBLIC_APPWRITE_STORY_IMAGE_BUCKET_ID=your_story_image_bucket_id
# ... (add all other bucket IDs)
```

### EAS Secrets Setup
Run these commands to set production secrets:

```bash
# RevenueCat
eas secret:create --scope project --name EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY --value appl_your_key
eas secret:create --scope project --name EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY --value goog_your_key

# OneSignal
eas secret:create --scope project --name EXPO_PUBLIC_ONESIGNAL_APP_ID --value your_onesignal_app_id

# Appwrite
eas secret:create --scope project --name EXPO_PUBLIC_APPWRITE_ENDPOINT --value your_endpoint
eas secret:create --scope project --name EXPO_PUBLIC_APPWRITE_PROJECT_ID --value your_project_id

# Add all other required secrets...
```

## 📱 Production Build Pipeline

### Step 1: Pre-build Checklist
- [ ] ✅ OneSignal set to production mode
- [ ] ✅ APS environment set to production  
- [ ] ✅ All environment variables configured
- [ ] ✅ RevenueCat products configured in App Store Connect/Google Play Console
- [ ] ✅ OneSignal certificates uploaded for production

### Step 2: Build Commands

#### For iOS Production:
```bash
# Clean build
npx expo prebuild --clean --platform ios

# Production build
eas build --platform ios --profile production

# Or preview build for TestFlight
eas build --platform ios --profile preview
```

#### For Android Production:
```bash
# Clean build  
npx expo prebuild --clean --platform android

# Production build
eas build --platform android --profile production

# Or preview build for internal testing
eas build --platform android --profile preview
```

## 🏪 Store Configuration

### RevenueCat Dashboard Setup
1. **Products Configuration**:
   - Create products in RevenueCat dashboard
   - Match product IDs with App Store Connect/Google Play Console
   - Set up offerings for your subscription plans

2. **Webhook Configuration** (Optional):
   - Set webhook URL for subscription events
   - Configure events: purchase, cancellation, renewal

### OneSignal Dashboard Setup
1. **iOS Configuration**:
   - Upload production APNs certificate (.p12)
   - Or configure APNs Auth Key (.p8) 
   - Set bundle ID: `com.learnreadily.readily`

2. **Android Configuration**:
   - Upload Firebase Server Key or configure Firebase Cloud Messaging
   - Set package name: `com.learnreadily.readily`

3. **Users & Segments**:
   - Set up user segments for targeted notifications
   - Configure automated messages

## 🚀 Deployment Steps

### 1. Final Production Build
```bash
# iOS App Store
eas build --platform ios --profile production
eas submit --platform ios

# Google Play Store  
eas build --platform android --profile production
eas submit --platform android
```

### 2. Store Submission
- **iOS**: Submitted to App Store Connect → Review → Release
- **Android**: Uploaded to Google Play Console → Review → Release

### 3. Post-Release Monitoring
- Monitor RevenueCat dashboard for subscription events
- Check OneSignal delivery reports
- Monitor crash reports and user feedback

## 🔧 Environment Detection

### How It Works:
- **RevenueCat**: Automatically detects sandbox vs production based on app build type
- **OneSignal**: Uses production mode for all builds when set to production
- **Appwrite**: Uses same endpoints for all environments

### Testing Production Setup:
1. Build with production profile
2. Install on device via TestFlight/Internal Testing
3. Test subscription flow (will use sandbox automatically if in development)
4. Test push notifications
5. Verify analytics and tracking

## ⚠️ Important Notes

### RevenueCat Environment Detection:
- **Development builds**: Always use sandbox (even with production keys)
- **TestFlight/Internal Testing**: Uses sandbox
- **App Store/Play Store**: Uses production
- Same API keys work for both - no separate keys needed!

### OneSignal Production Mode:
- Production mode is now enabled for all builds
- Push notifications will use production APNs/FCM
- Test thoroughly with TestFlight before App Store release

### Security Checklist:
- [ ] No hardcoded API keys in code
- [ ] All sensitive keys set as EAS secrets
- [ ] Production certificates uploaded to OneSignal
- [ ] Store products match RevenueCat configuration

## 🐛 Troubleshooting

### Common Issues:
1. **Push notifications not working**: Check OneSignal production certificates
2. **Subscriptions not processing**: Verify RevenueCat product IDs match stores
3. **Build failures**: Run `npx expo prebuild --clean` and retry
4. **Environment variables not loading**: Ensure `EXPO_PUBLIC_` prefix for client-side vars

### Debug Commands:
```bash
# Check environment configuration
npx expo config --type introspect

# View build logs
eas build:list

# Test push notifications
# Use OneSignal dashboard test message feature
```

## 📊 Production Monitoring

### Key Metrics to Track:
- **RevenueCat**: Subscription conversion rates, churn, revenue
- **OneSignal**: Push notification delivery rates, click-through rates
- **App Analytics**: User retention, feature usage, crash reports

### Dashboards to Monitor:
- RevenueCat Analytics Dashboard
- OneSignal Delivery & Engagement Reports  
- App Store Connect/Google Play Console Analytics
- Appwrite Analytics (if available)

---

## ✅ Production Readiness Checklist

- [x] **OneSignal**: Updated to production mode
- [x] **RevenueCat**: Production-ready (auto-detects environment)  
- [x] **Push Notifications**: APS environment set to production
- [x] **Build Configuration**: Ready for production builds
- [ ] **Environment Variables**: Set all production secrets in EAS
- [ ] **Store Assets**: App icons, screenshots, descriptions ready
- [ ] **Store Accounts**: App Store Connect & Google Play Console configured
- [ ] **Certificates**: OneSignal production certificates uploaded
- [ ] **Testing**: End-to-end testing completed

Your app is now configured for production deployment! 🎉