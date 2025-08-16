import { useAnalytics } from '@/lib/analytics';
import { useRouter } from 'expo-router';
import { usePostHog } from 'posthog-react-native';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PostHogTest() {
  const analytics = useAnalytics();
  const posthog = usePostHog();
  const router = useRouter();

  const testEvents = [
    {
      name: 'Test App Opened',
      action: () => analytics.trackAppOpened(1, 0),
    },
    {
      name: 'Test Profile Created',
      action: () => analytics.trackProfileCreated({
        username: 'test_user',
        avatar_selected: 'avatar_1',
        has_avatar: true,
        username_set: true
      }),
    },
    {
      name: 'Test Course Selected',
      action: () => analytics.trackCourseSelected({
        native_language: 'en',
        learn_language: 'zh-CN',
        level: 'Beginner',
        level_index: 0
      }),
    },
    {
      name: 'Test Mini Story Started',
      action: () => analytics.trackMiniStoryStarted('story_123'),
    },
    {
      name: 'Test Feature Clicked',
      action: () => analytics.trackFeatureClicked('mini_stories', 'learning_tools'),
    },
    {
      name: 'Test Screen Viewed',
      action: () => analytics.trackScreenViewed('test_screen', { source: 'test' }),
    },
    {
      name: 'Test Page View',
      action: () => analytics.trackPageView('/test/posthog-test', { source: 'test' }),
    },
    {
      name: 'Test Custom Event',
      action: () => analytics.track('custom_test_event', { 
        test_property: 'test_value',
        timestamp: Date.now()
      }),
    },
  ];

  const sessionRecordingTests = [
    {
      name: 'Check Session ID',
      action: () => {
        const sessionId = posthog.getSessionId();
        Alert.alert('Session ID', `Current session ID: ${sessionId || 'Not available'}`);
      },
    },
    {
      name: 'Send Session Event',
      action: () => {
        posthog.capture('session_replay_test', {
          $session_id: posthog.getSessionId(),
          test_timestamp: Date.now(),
          app_version: '1.0.0',
          platform: 'react-native'
        });
        Alert.alert('Session Event', 'Session event sent with session ID for replay linking');
      },
    },
    {
      name: 'Force Screen Capture',
      action: () => {
        // Trigger multiple screen interactions to generate replay content
        posthog.capture('$screen', {
          $screen_name: 'PostHog Test Screen',
          $session_id: posthog.getSessionId(),
        });
        posthog.capture('$pageview', {
          $current_url: '/test/posthog-test',
          $session_id: posthog.getSessionId(),
        });
        Alert.alert('Screen Capture', 'Screen events sent for session replay');
      },
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-indigo-600 text-lg">← Back</Text>
        </TouchableOpacity>
        <Text className="text-xl font-bold">PostHog Test</Text>
        <View />
      </View>

      <ScrollView className="flex-1 p-4">
        <Text className="text-lg font-semibold mb-4 text-center">
          Test PostHog Analytics Events
        </Text>
        <Text className="text-sm text-gray-600 mb-6 text-center">
          Tap buttons to send test events to PostHog. Check your PostHog dashboard to see if events are received.
        </Text>

        {testEvents.map((event, index) => (
          <TouchableOpacity
            key={index}
            className="bg-indigo-600 rounded-lg p-4 mb-3 shadow-sm"
            onPress={() => {
              event.action();
              Alert.alert('Event Sent', `"${event.name}" event sent to PostHog!`);
            }}
          >
            <Text className="text-white font-semibold text-center">
              {event.name}
            </Text>
          </TouchableOpacity>
        ))}

        <Text className="text-lg font-semibold mt-6 mb-4 text-center">
          Session Recording Controls
        </Text>

        {sessionRecordingTests.map((test, index) => (
          <TouchableOpacity
            key={index}
            className="bg-green-600 rounded-lg p-4 mb-3 shadow-sm"
            onPress={test.action}
          >
            <Text className="text-white font-semibold text-center">
              {test.name}
            </Text>
          </TouchableOpacity>
        ))}

        <View className="mt-8 p-4 bg-gray-50 rounded-lg">
          <Text className="font-semibold mb-2">Environment Check:</Text>
          <Text className="text-sm text-gray-600">
            PostHog API Key: {process.env.EXPO_PUBLIC_POSTHOG_API_KEY ? '✅ Found' : '❌ Missing'}
          </Text>
          <Text className="text-sm text-gray-600 mt-1">
            PostHog Host: https://us.i.posthog.com
          </Text>
        </View>

        <View className="mt-4 p-4 bg-blue-50 rounded-lg">
          <Text className="font-semibold mb-2 text-blue-800">Instructions:</Text>
          <Text className="text-sm text-blue-700">
            1. Restart your Expo app (npm run start)
          </Text>
          <Text className="text-sm text-blue-700">
            2. Send test events using buttons above
          </Text>
          <Text className="text-sm text-blue-700">
            3. Check PostHog dashboard (may take 1-2 minutes)
          </Text>
          <Text className="text-sm text-blue-700">
            4. Look for events in Activity tab
          </Text>
          <Text className="text-sm text-blue-700">
            5. For session recordings: Use recording controls above
          </Text>
          <Text className="text-sm text-blue-700">
            6. Check "Session recordings" tab in PostHog
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}