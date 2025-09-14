---
inclusion: manual
contextKey: api-integration
---

# Readily API Integration Guidelines

## Appwrite Backend Integration

### Database Structure
```typescript
// User Database Collections
interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar: string;
  nativeLanguage: string;
  createdAt: Date;
  subscriptionTier: 'free' | 'premium' | 'economy';
}

interface Course {
  id: string;
  userId: string;
  currentLearn: string; // Target language code
  currentLevel: number; // CEFR level (0-5)
  currentInstruct: string; // Instruction language
  totalXP: number;
  streakDays: number;
  lastStudyDate: Date;
}
```

### Authentication Flow
```typescript
// Appwrite authentication implementation
import { Client, Account, Databases } from 'appwrite';

const client = new Client()
  .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!);

const account = new Account(client);
const databases = new Databases(client);

// OAuth implementation
export const signInWithGoogle = async () => {
  try {
    await account.createOAuth2Session('google', 'readily://auth', 'readily://auth');
  } catch (error) {
    throw new Error(`Google sign-in failed: ${error.message}`);
  }
};
```

### File Storage Best Practices
- Use appropriate bucket IDs for different content types
- Implement proper file compression before upload
- Use progressive image loading for better UX
- Implement file cleanup for deleted content
- Use CDN for global content delivery

## ElevenLabs Voice Integration

### Text-to-Speech Implementation
```typescript
import { ElevenLabsClient } from '@elevenlabs/react';

const client = new ElevenLabsClient({
  apiKey: process.env.EXPO_PUBLIC_ELEVENLABS_API_KEY!
});

export const synthesizeSpeech = async (text: string, language: string) => {
  try {
    const audio = await client.textToSpeech.convert({
      text,
      voice_id: getVoiceIdForLanguage(language),
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.8,
        style: 0.2,
        use_speaker_boost: true
      }
    });
    
    return audio;
  } catch (error) {
    throw new Error(`Speech synthesis failed: ${error.message}`);
  }
};
```

### Voice Selection Strategy
- Use native speakers for each target language
- Implement gender-balanced voice options
- Consider regional accent variations
- Provide voice customization for user preferences
- Cache frequently used audio for performance

## LiveKit Real-time Communication

### Room Management
```typescript
import { Room, RoomEvent, RemoteParticipant } from 'livekit-client';

export class ConversationRoom {
  private room: Room;
  
  constructor() {
    this.room = new Room({
      adaptiveStream: true,
      dynacast: true,
      videoCaptureDefaults: {
        resolution: VideoPresets.h720.resolution,
      },
    });
  }
  
  async connect(token: string, url: string) {
    await this.room.connect(url, token);
    
    this.room.on(RoomEvent.ParticipantConnected, this.handleParticipantConnected);
    this.room.on(RoomEvent.TrackSubscribed, this.handleTrackSubscribed);
  }
  
  private handleParticipantConnected = (participant: RemoteParticipant) => {
    // Handle AI tutor or peer connection
  };
}
```

### Audio Processing
- Implement noise cancellation for speech recognition
- Use echo cancellation for conversation practice
- Implement automatic gain control
- Support background noise suppression
- Provide audio quality indicators

## Firebase Authentication

### Multi-Provider Setup
```typescript
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

// Google Sign-In configuration
GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID!,
});

export const signInWithGoogle = async () => {
  try {
    const { idToken } = await GoogleSignin.signIn();
    const googleCredential = auth.GoogleAuthProvider.credential(idToken);
    return auth().signInWithCredential(googleCredential);
  } catch (error) {
    throw new Error(`Google authentication failed: ${error.message}`);
  }
};
```

### Token Management
- Implement automatic token refresh
- Use secure storage for refresh tokens
- Handle token expiration gracefully
- Implement proper logout procedures
- Use token validation middleware

## RevenueCat Subscription Management

### Subscription Configuration
```typescript
import Purchases from 'react-native-purchases';

export const initializeRevenueCat = async () => {
  try {
    await Purchases.configure({
      apiKey: Platform.OS === 'ios' 
        ? process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY!
        : process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY!,
    });
  } catch (error) {
    console.error('RevenueCat initialization failed:', error);
  }
};

export const purchaseSubscription = async (productId: string) => {
  try {
    const { customerInfo } = await Purchases.purchaseProduct(productId);
    return customerInfo;
  } catch (error) {
    if (error.userCancelled) {
      throw new Error('Purchase cancelled by user');
    }
    throw new Error(`Purchase failed: ${error.message}`);
  }
};
```

### Subscription Tiers
- **Premium Tier**: $29.99/month, $179.99/year (52 premium countries)
- **Economy Tier**: $9.99/month, $59.99/year (remaining countries)
- Implement proper regional pricing
- Handle subscription restoration
- Support family sharing where available

## PostHog Analytics Integration

### Event Tracking
```typescript
import { usePostHog } from 'posthog-react-native';

export const useAnalytics = () => {
  const posthog = usePostHog();
  
  const trackLearningActivity = (activity: LearningActivity) => {
    posthog.capture('learning_activity_completed', {
      activity_type: activity.type,
      language: activity.language,
      difficulty: activity.difficulty,
      score: activity.score,
      time_spent: activity.timeSpent,
      mistakes_made: activity.mistakes?.length || 0,
    });
  };
  
  const trackFeatureUsage = (feature: string, context?: Record<string, any>) => {
    posthog.capture('feature_used', {
      feature_name: feature,
      ...context,
    });
  };
  
  return { trackLearningActivity, trackFeatureUsage };
};
```

### Privacy-Compliant Analytics
- Implement user consent management
- Use anonymous user IDs where possible
- Provide opt-out mechanisms
- Implement data retention policies
- Use event sampling for performance

## OneSignal Push Notifications

### Notification Setup
```typescript
import { OneSignal } from 'react-native-onesignal';

export const initializeNotifications = () => {
  OneSignal.initialize(process.env.EXPO_PUBLIC_ONESIGNAL_APP_ID!);
  
  OneSignal.Notifications.requestPermission(true);
  
  OneSignal.Notifications.addEventListener('click', (event) => {
    // Handle notification click
    const { notification } = event;
    handleNotificationClick(notification);
  });
};

export const scheduleStudyReminder = async (userId: string, time: Date) => {
  try {
    await OneSignal.Notifications.createNotification({
      contents: { en: "Time for your daily language practice!" },
      headings: { en: "Readily Study Reminder" },
      include_external_user_ids: [userId],
      send_after: time.toISOString(),
    });
  } catch (error) {
    console.error('Failed to schedule notification:', error);
  }
};
```

### Notification Strategy
- Send study reminders based on user preferences
- Notify about streak maintenance
- Alert for new content availability
- Provide achievement notifications
- Respect user notification preferences

## Error Handling and Retry Logic

### Network Error Handling
```typescript
export const withRetry = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  backoffMs: number = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxRetries) break;
      
      // Exponential backoff
      await new Promise(resolve => 
        setTimeout(resolve, backoffMs * Math.pow(2, attempt))
      );
    }
  }
  
  throw lastError!;
};
```

### API Response Validation
```typescript
import { z } from 'zod';

const UserSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().email(),
  avatar: z.string().url(),
});

export const validateApiResponse = <T>(
  data: unknown,
  schema: z.ZodSchema<T>
): T => {
  try {
    return schema.parse(data);
  } catch (error) {
    throw new Error(`API response validation failed: ${error.message}`);
  }
};
```

## Performance Optimization

### Caching Strategy
- Implement intelligent content caching
- Use stale-while-revalidate for non-critical data
- Cache frequently accessed vocabulary and audio
- Implement cache invalidation strategies
- Use compression for cached data

### Request Optimization
- Implement request deduplication
- Use GraphQL or efficient REST endpoints
- Implement proper pagination
- Use connection pooling where applicable
- Monitor and optimize API response times

## Security Best Practices

### API Security
- Use HTTPS for all communications
- Implement certificate pinning for critical APIs
- Use proper authentication headers
- Implement rate limiting on client side
- Validate all API responses

### Data Protection
- Encrypt sensitive data before storage
- Use secure key management
- Implement proper session management
- Use secure communication protocols
- Regular security audits and updates