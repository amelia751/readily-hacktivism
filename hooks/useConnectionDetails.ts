import { getCurrentUser } from '@/lib/appwrite';
import { useEffect, useState } from 'react';

type ConnectionDetails = {
  url: string;
  token: string;
  roomName: string;
  participantName: string;
  participantIdentity: string;
};

/**
 * Retrieves LiveKit connection details from your Next.js API endpoint.
 * Uses the current user's information to generate appropriate room and participant details.
 */
export function useConnectionDetails(): ConnectionDetails | undefined {
  const [details, setDetails] = useState<ConnectionDetails | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  // Start voice agent when connection details are available
  useEffect(() => {
    if (details) {
      console.log('🤖 [VOICE-AGENT] Starting Gemini Live Voice Agent for room:', details.roomName);
      
      const startVoiceAgent = async () => {
        try {
          const apiUrl = process.env.EXPO_PUBLIC_LIVEKIT_API_URL;
          
          if (!apiUrl) {
            console.error('❌ [VOICE-AGENT] EXPO_PUBLIC_LIVEKIT_API_URL not configured');
            return;
          }

          const voiceAgentUrl = `${apiUrl}/api/voice-agent-live`;
          console.log('🌐 [VOICE-AGENT] Starting live agent via:', voiceAgentUrl);

          const response = await fetch(voiceAgentUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              roomName: details.roomName,
              userIdentity: details.participantIdentity,
            }),
          });

          if (response.ok) {
            const result = await response.json();
            console.log('✅ [VOICE-AGENT] Gemini Live Agent started successfully:', result);
          } else {
            const errorText = await response.text();
            console.error('❌ [VOICE-AGENT] Failed to start live agent:', response.status, errorText);
          }
        } catch (error) {
          console.error('❌ [VOICE-AGENT] Error starting live voice agent:', error);
        }
      };

      startVoiceAgent();
    }
  }, [details]);

  useEffect(() => {
    const fetchConnectionDetails = async () => {
      if (isLoading) {
        console.log('🔄 [LIVEKIT] Already loading, skipping...');
        return;
      }
      
      console.log('🚀 [LIVEKIT] Starting connection details fetch...');
      setIsLoading(true);
      
      try {
        // Get current user for participant information
        console.log('👤 [LIVEKIT] Getting current user...');
        const user = await getCurrentUser();
        
        if (!user) {
          console.error('❌ [LIVEKIT] No user found for LiveKit connection');
          return;
        }

        console.log('✅ [LIVEKIT] User found:', {
          id: user.$id,
          name: user.name,
          email: user.email
        });

        const roomName = `tutor-session-${user.$id}`;
        const participantName = user.name || `User-${user.$id.slice(-6)}`;
        const participantIdentity = user.$id;

        console.log('🏠 [LIVEKIT] Room details:', {
          roomName,
          participantName,
          participantIdentity
        });

        const apiUrl = process.env.EXPO_PUBLIC_LIVEKIT_API_URL;
        
        if (!apiUrl) {
          console.error('❌ [LIVEKIT] EXPO_PUBLIC_LIVEKIT_API_URL not configured');
          console.error('❌ [LIVEKIT] Available env vars:', Object.keys(process.env).filter(key => key.includes('LIVEKIT')));
          return;
        }

        const fullApiUrl = `${apiUrl}/api/generateLivekitToken`;
        console.log('🌐 [LIVEKIT] API URL:', fullApiUrl);

        const requestBody = {
          roomName,
          participantName,
          participantIdentity,
        };
        
        console.log('📤 [LIVEKIT] Sending request:', requestBody);

        const response = await fetch(fullApiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        console.log('📥 [LIVEKIT] Response status:', response.status);
        console.log('📥 [LIVEKIT] Response headers:', Object.fromEntries(response.headers.entries()));

        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ [LIVEKIT] Failed to fetch LiveKit token:', response.status, errorText);
          console.error('❌ [LIVEKIT] Full response:', {
            status: response.status,
            statusText: response.statusText,
            url: response.url,
            type: response.type,
            redirected: response.redirected
          });
          return;
        }

        const data = await response.json();
        console.log('📊 [LIVEKIT] Response data:', data);
        
        if (data.token && data.url) {
          const connectionDetails = {
            url: data.url,
            token: data.token,
            roomName: data.roomName,
            participantName: data.participantName,
            participantIdentity: data.participantIdentity,
          };
          
          console.log('✅ [LIVEKIT] Connection details received:', {
            url: data.url,
            tokenLength: data.token?.length,
            roomName: data.roomName,
            participantName: data.participantName,
            participantIdentity: data.participantIdentity
          });
          
          setDetails(connectionDetails);
        } else {
          console.error('❌ [LIVEKIT] Invalid response from LiveKit token endpoint:', data);
          console.error('❌ [LIVEKIT] Missing fields:', {
            hasToken: !!data.token,
            hasUrl: !!data.url,
            responseKeys: Object.keys(data)
          });
        }
      } catch (error) {
        console.error('❌ [LIVEKIT] Error fetching LiveKit connection details:', error);
        if (error instanceof Error) {
          console.error('❌ [LIVEKIT] Error details:', {
            name: error.name,
            message: error.message,
            stack: error.stack
          });
        }
      } finally {
        setIsLoading(false);
        console.log('🏁 [LIVEKIT] Fetch process completed');
      }
    };

    fetchConnectionDetails();
  }, []);

  return details;
} 