import { useColorScheme } from '@/hooks/useColorScheme';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import i18n from '@/i18n';
import { useAnalytics } from '@/lib/analytics';
import { registerGlobals } from '@livekit/react-native';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PostHogProvider } from 'posthog-react-native';
import React from 'react';
import { I18nextProvider } from 'react-i18next';
import 'react-native-reanimated';
import '../app/global.css';
import { getCurrentUser } from '../lib/appwrite';

// Do required setup for LiveKit React-Native
registerGlobals();

// Analytics initialization component
function AnalyticsInitializer({ children }: { children: React.ReactNode }) {
  const analytics = useAnalytics();

  React.useEffect(() => {
    analytics.initializeSession();
  }, [analytics]);

  return <>{children}</>;
}


export default function RootLayout() {
  const colorScheme = useColorScheme();
  
  // Global online status management
  useOnlineStatus();

  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [queryClient] = React.useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000, // 5 minutes - don't refetch for 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes - keep in cache for 10 minutes (was cacheTime)
        refetchOnWindowFocus: false, // Don't refetch when app regains focus
        refetchOnMount: false, // Don't refetch when component mounts if data exists
        retry: 1, // Only retry failed requests once
        refetchOnReconnect: false, // Don't refetch when internet reconnects
      },
    },
  }));
  const [authChecked, setAuthChecked] = React.useState(false);
  const [i18nReady, setI18nReady] = React.useState(false);
  const router = useRouter();
  const segments = useSegments();

  // Check if i18n is ready
  React.useEffect(() => {
    const checkI18nReady = () => {
      if (i18n.isInitialized) {
        setI18nReady(true);
      } else {
        // Wait a bit more for i18n to initialize
        setTimeout(checkI18nReady, 50);
      }
    };
    checkI18nReady();
  }, []);


  React.useEffect(() => {
    // Only check auth for non-(auth) routes
    const inAuth = segments[0] === '(auth)';
    if (!inAuth) {
      getCurrentUser().then(user => {
        if (!user) {
          router.replace('/(auth)/signIn');
        } else {
          setAuthChecked(true);
        }
      });
    } else {
      setAuthChecked(true);
    }
  }, [segments, router]);

  if (!loaded || !authChecked || !i18nReady) {
    // Wait for async font loading, auth check, and i18n initialization
    return null;
  }

  return (
    <PostHogProvider 
      apiKey={process.env.EXPO_PUBLIC_POSTHOG_API_KEY || ''} 
      options={{
        host: "https://us.i.posthog.com",
        disabled: !process.env.EXPO_PUBLIC_POSTHOG_API_KEY,
      }}
    >
      <AnalyticsInitializer>
        <I18nextProvider i18n={i18n}>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
                <Stack>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
                <Stack.Screen name="(upgrade)" options={{ headerShown: false }} />
                <Stack.Screen name="(popover)" options={{ headerShown: false }} />
                <Stack.Screen name="(features)" options={{ headerShown: false }} />
                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                <Stack.Screen name="(settings)" options={{ headerShown: false }} />
                <Stack.Screen name="(chat)" options={{ headerShown: false }} />
                <Stack.Screen name="(friends)" options={{ headerShown: false }} />
                <Stack.Screen name="(practice)" options={{ headerShown: false }} />
                <Stack.Screen name="(read)" options={{ headerShown: false }} />
                <Stack.Screen name="(grammar)" options={{ headerShown: false }} />
                <Stack.Screen name="(voice)" options={{ headerShown: false }} />
                <Stack.Screen name="(update)" options={{ headerShown: false }} />
                <Stack.Screen name="+not-found" />
              </Stack>
              <StatusBar style="auto" />
            </ThemeProvider>
          </QueryClientProvider>
        </I18nextProvider>
      </AnalyticsInitializer>
    </PostHogProvider>
  );
}
