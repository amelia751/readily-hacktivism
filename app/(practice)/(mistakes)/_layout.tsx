import { Stack } from 'expo-router';

export default function MistakesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="mistakes" />
    </Stack>
  );
}