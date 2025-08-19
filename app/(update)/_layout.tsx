import { Stack } from 'expo-router';

export default function UpdateLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="forceUpdate" />
    </Stack>
  );
}