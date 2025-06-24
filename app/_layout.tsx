import { useColorScheme } from '@/hooks/useColorScheme';
import '@/i18n';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import 'react-native-reanimated';
import '../app/global.css';
import { getCurrentUser } from '../lib/appwrite';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [queryClient] = React.useState(() => new QueryClient());
  const [authChecked, setAuthChecked] = React.useState(false);
  const router = useRouter();
  const segments = useSegments();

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

  if (!loaded || !authChecked) {
    // Async font loading or auth check
    return null;
  }

  return (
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
            <Stack.Screen name="chat" options={{ headerShown: false }} />
            <Stack.Screen name="(call)" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="auto" />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
