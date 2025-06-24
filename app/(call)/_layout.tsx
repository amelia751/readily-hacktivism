import { getCurrentUser } from '@/lib/appwrite';
import { LogLevel, StreamVideo, StreamVideoClient } from '@stream-io/video-react-native-sdk';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

const GET_STREAM_API_KEY = process.env.EXPO_PUBLIC_GET_STREAM_API_KEY;

if (!GET_STREAM_API_KEY) {
  throw new Error('EXPO_PUBLIC_GET_STREAM_API_KEY is not set');
}

export default function CallRoutesLayout() {
  const [client, setClient] = useState<StreamVideoClient | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function setupClient() {
      const appwriteUser = await getCurrentUser();
      if (!appwriteUser) {
        // handle unauthenticated state, e.g., redirect or show error
        setLoading(false);
        return;
      }
      const user = {
        id: appwriteUser.$id,
        name: appwriteUser.name || '',
        email: appwriteUser.email || '',
      };
      const tokenProvider = async () => {
        const response = await fetch(`${process.env.EXPO_PUBLIC_GET_STREAM_API_URL}/api/generateUserToken`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            userID: user.id,
            name: user.name,
            email: user.email,
          }),
        });
        const data = await response.json();
        return data.token;
      };
      const clientInstance = StreamVideoClient.getOrCreateInstance({
        apiKey: GET_STREAM_API_KEY as string,
        user,
        tokenProvider,
        options: {
          logger: (logLevel: LogLevel, message: string, ...args: unknown[]) => {},
        },
      });
      setClient(clientInstance);
      setLoading(false);
    }
    setupClient();
  }, []);

  if (loading || !client) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <Text style={{ color: '#fff', fontSize: 18 }}>Loading...</Text>
      </View>
    );
  }

  return (
    <StreamVideo client={client}>
      <Stack screenOptions={{ headerShown: false }} />
    </StreamVideo>
  );
}

