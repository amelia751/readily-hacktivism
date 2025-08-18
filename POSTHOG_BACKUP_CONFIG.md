# PostHog Backup Configuration

## IMPORTANT: PostHog was temporarily removed due to TestFlight crashes

PostHog was removed from the app on 2025-08-18 due to compatibility issues with React Native 0.79's New Architecture causing TestFlight crashes.

This file contains the complete configuration for when you're ready to re-add PostHog gradually.

## Removed Package Versions
```json
"posthog-react-native": "^4.4.0",
"posthog-node": "^5.7.0"
```

## Installation Command to Re-add
```bash
npm install posthog-react-native posthog-node
```

## _layout.tsx Configuration (REMOVED)

```typescript
// Import that was removed from _layout.tsx
import { PostHogProvider } from 'posthog-react-native';
import { useAnalytics } from '@/lib/analytics';

// Analytics initialization component that was removed
function AnalyticsInitializer({ children }: { children: React.ReactNode }) {
  const analytics = useAnalytics();

  React.useEffect(() => {
    analytics.initializeSession();
  }, [analytics]);

  return <>{children}</>;
}

// PostHogProvider wrapper that was removed (around line 93-98)
<PostHogProvider 
  apiKey={process.env.EXPO_PUBLIC_POSTHOG_API_KEY || ''} 
  options={{
    host: "https://us.i.posthog.com",
    disabled: !process.env.EXPO_PUBLIC_POSTHOG_API_KEY,
  }}
>
  <AnalyticsInitializer>
    {/* App content */}
  </AnalyticsInitializer>
</PostHogProvider>
```

## Environment Variables Required
```
EXPO_PUBLIC_POSTHOG_API_KEY=your_api_key_here
```

## Original lib/analytics.ts Implementation

The current lib/analytics.ts has been replaced with no-op functions. The original full implementation included:

- Device context collection (brand, model, OS, version, etc.)
- User acquisition tracking (install date, session count, etc.)
- Comprehensive event tracking for all app features
- Session recording integration
- Error tracking with PostHog

Key features that were tracking:
- Onboarding flow (started, profile created, course selected, completed)
- Feature usage (mini stories, smart read, roleplay, translation, chat)
- Learning progress (vocabulary learned, lessons completed)
- Practice activities (drills, flashcards)
- Social features (friends added)
- Premium/subscription events
- App engagement metrics

## Files That Had PostHog Integration (CLEANED)

### Direct PostHog calls that were removed:
1. `app/(onboarding)/chooseCourse.tsx` - Course selection tracking
2. `app/(onboarding)/createProfile.tsx` - Profile creation tracking  
3. `app/(onboarding)/featureDemo.tsx` - Feature demo and onboarding completion
4. `app/(tabs)/index.tsx` - Home screen views and feature clicks
5. `app/(features)/(miniStories)/[id].tsx` - Story interaction tracking
6. `app/(features)/(miniStories)/miniStories.tsx` - Story list and navigation
7. `app/(tabs)/practice.tsx` - Practice screen and drill tracking

### Test files removed:
- `app/(test)/posthog-test.tsx` - Full test suite for PostHog events

## Re-implementation Strategy

When ready to re-add PostHog:

1. **Start with New Architecture disabled** (`"newArchEnabled": false` in app.json)
2. **Add packages**: `npm install posthog-react-native posthog-node`
3. **Add minimal provider** in _layout.tsx without session initialization
4. **Test basic events** using the test screen
5. **Gradually add analytics calls** starting with non-critical screens
6. **Monitor for crashes** in TestFlight after each addition
7. **Eventually test with New Architecture** once PostHog confirms compatibility

## PostHog Setup Documentation

The complete setup guide remains in `POSTHOG_SETUP.md` with dashboards, funnels, and analytics configuration.

## Crash Context

The crashes occurred specifically on TestFlight with:
- Expo 53 + React Native 0.79
- New Architecture enabled by default
- PostHog React Native 4.4.0
- Likely incompatibility between PostHog and the New Architecture during app initialization

The app was crashing before the splash screen completed, suggesting initialization-time compatibility issues.