import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
  
import {
    AudioSession,
    LiveKitRoom,
    useLocalParticipant,
    useParticipants,
    useRoomContext,
} from '@livekit/react-native';
import { useRouter } from 'expo-router';
import { Mic, MicOff, Phone, PhoneOff, Users, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useConnectionDetails } from '../../hooks/useConnectionDetails';

export default function LiveKitCallScreen() {
  // Configure audio session for voice call
  useEffect(() => {
    const configureAudio = async () => {
      try {
        // Start LiveKit audio session
        await AudioSession.startAudioSession();
        
        console.log('✅ Audio configured for voice call');
      } catch (error) {
        console.error('❌ Error configuring audio:', error);
      }
    };

    configureAudio();
    
    return () => {
      AudioSession.stopAudioSession();
    };
  }, []);

  const connectionDetails = useConnectionDetails();

  if (!connectionDetails) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Connecting to call...</Text>
          <Text style={styles.loadingSubtext}>
            Preparing voice call with human tutor...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
        <LiveKitRoom
        serverUrl={connectionDetails.url}
        token={connectionDetails.token}
          connect={true}
          audio={true}
          video={false}
        options={{
          adaptiveStream: true,
          dynacast: true,
        }}
        >
          <CallView />
        </LiveKitRoom>
      </SafeAreaView>
    );
  }
  
  const CallView = () => {
    const router = useRouter();
    const room = useRoomContext();
    const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
    const participants = useParticipants();
    const [connectionStatus, setConnectionStatus] = useState('Connecting...');
    const [callDuration, setCallDuration] = useState(0);
    const [isCallActive, setIsCallActive] = useState(false);
    
         // Call timer
     useEffect(() => {
       let interval: any;
       if (isCallActive) {
         interval = setInterval(() => {
           setCallDuration(prev => prev + 1);
         }, 1000);
       }
       return () => {
         if (interval) clearInterval(interval);
       };
     }, [isCallActive]);

    // Format call duration
    const formatDuration = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Handle room connection status
    useEffect(() => {
      if (!room) return;

      const handleConnected = () => {
        console.log('🎉 Connected to LiveKit room');
        setConnectionStatus('Connected - Waiting for tutor...');
      };

      const handleDisconnected = () => {
        console.log('📵 Disconnected from LiveKit room');
        setConnectionStatus('Disconnected');
        setIsCallActive(false);
        setCallDuration(0);
      };

      const handleParticipantConnected = (participant: any) => {
        console.log(`👋 Participant joined: ${participant.identity}`);
        if (participant.identity !== localParticipant.identity) {
          setConnectionStatus('Tutor joined - Call active');
          setIsCallActive(true);
        }
      };
    
      const handleParticipantDisconnected = (participant: any) => {
        console.log(`👋 Participant left: ${participant.identity}`);
        if (participant.identity !== localParticipant.identity) {
          setConnectionStatus('Tutor left the call');
          setIsCallActive(false);
        }
      };

      room.on('connected', handleConnected);
      room.on('disconnected', handleDisconnected);
      room.on('participantConnected', handleParticipantConnected);
      room.on('participantDisconnected', handleParticipantDisconnected);

      return () => {
        room.off('connected', handleConnected);
        room.off('disconnected', handleDisconnected);
        room.off('participantConnected', handleParticipantConnected);
        room.off('participantDisconnected', handleParticipantDisconnected);
      };
    }, [room, localParticipant.identity]);

    // Get other participants (tutors)
    const otherParticipants = participants.filter(p => p.identity !== localParticipant.identity);
    
    return (
      <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>📞 Voice Call</Text>
          <Text style={styles.connectionStatus}>{connectionStatus}</Text>
        </View>
        <Pressable
          style={styles.exitButton}
          onPress={() => router.back()}
        >
          <X size={24} color="white" strokeWidth={2} />
        </Pressable>
      </View>

      {/* Call Status Display */}
      <View style={styles.statusContainer}>
        <View style={styles.statusRow}>
          <View style={[
            styles.statusDot,
            { backgroundColor: room?.state === 'connected' ? '#00ff00' : '#ff6b6b' }
          ]} />
          <Text style={styles.statusText}>
            Connection: {room?.state === 'connected' ? 'Connected' : 'Disconnected'}
          </Text>
        </View>

        <View style={styles.statusRow}>
          <View style={[
            styles.statusDot,
            { backgroundColor: isMicrophoneEnabled ? '#00ff00' : '#ff6b6b' }
          ]} />
          <Text style={styles.statusText}>
            Microphone: {isMicrophoneEnabled ? 'ON' : 'OFF'}
          </Text>
        </View>

        <View style={styles.statusRow}>
          <Users size={16} color="#ccc" />
          <Text style={styles.statusText}>
            Participants: {participants.length} ({otherParticipants.length} tutor{otherParticipants.length !== 1 ? 's' : ''})
          </Text>
        </View>

        {isCallActive && (
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: '#4ECDC4' }]} />
            <Text style={styles.statusText}>
              Call Duration: {formatDuration(callDuration)}
            </Text>
          </View>
        )}
      </View>

      {/* Call Interface */}
      <View style={styles.callContainer}>
        {otherParticipants.length === 0 ? (
          <View style={styles.waitingContainer}>
            <Phone size={80} color="#4ECDC4" strokeWidth={1.5} />
            <Text style={styles.waitingTitle}>Waiting for Human Tutor</Text>
            <Text style={styles.waitingText}>
              You're connected to the call room.
              {'\n\n'}
              Your human tutor will join shortly to start the lesson.
              {'\n\n'}
              • Make sure your microphone is enabled
              • Test your audio while waiting
              • Prepare any questions you have
            </Text>
          </View>
        ) : (
          <View style={styles.activeCallContainer}>
            <View style={styles.tutorInfo}>
              <Users size={60} color="#4ECDC4" strokeWidth={1.5} />
              <Text style={styles.tutorTitle}>
                {otherParticipants.length === 1 ? 'Tutor Connected' : `${otherParticipants.length} Tutors Connected`}
              </Text>
              <Text style={styles.tutorSubtitle}>
                Voice call in progress
              </Text>
              
              {/* Show participant names */}
              {otherParticipants.map((participant, index) => (
                <View key={participant.identity} style={styles.participantItem}>
                  <View style={styles.participantDot} />
                  <Text style={styles.participantName}>
                    {participant.identity || `Tutor ${index + 1}`}
                  </Text>
                </View>
              ))}
            </View>

            {isCallActive && (
              <View style={styles.callTimer}>
                <Text style={styles.timerText}>{formatDuration(callDuration)}</Text>
              </View>
            )}
          </View>
        )}
      </View>
  
      {/* Call Controls */}
        <View style={styles.controlsContainer}>
        {/* Microphone Toggle */}
          <Pressable
          style={[
            styles.controlButton,
            { backgroundColor: isMicrophoneEnabled ? '#00ff00' : '#ff6b6b' }
            ]}
            onPress={() => {
              localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
            }}
          >
          {isMicrophoneEnabled ? (
            <Mic size={32} color="white" strokeWidth={2} />
          ) : (
            <MicOff size={32} color="white" strokeWidth={2} />
          )}
          </Pressable>

        {/* End Call */}
        <Pressable
          style={styles.endCallButton}
          onPress={() => {
            room?.disconnect();
            router.back();
          }}
        >
          <PhoneOff size={32} color="white" strokeWidth={2} />
        </Pressable>
      </View>

      {/* Instructions */}
      <View style={styles.instructionsContainer}>
        <Text style={styles.instructionsTitle}>📋 Call Instructions:</Text>
        <Text style={styles.instructionsText}>
          • Use the microphone button to mute/unmute{'\n'}
          • Speak clearly for the best experience{'\n'}
          • Use the red button to end the call{'\n'}
          • Your tutor can hear you when mic is green
          </Text>
      </View>
    </View>
    );
  };

  const styles = StyleSheet.create({
    container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
      alignItems: 'center',
    },
  loadingText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 10,
  },
  loadingSubtext: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  connectionStatus: {
    color: '#4ECDC4',
    fontSize: 14,
    marginTop: 2,
  },
  exitButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FF0000',
    alignItems: 'center',
    justifyContent: 'center',
    },
  statusContainer: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    margin: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  statusText: {
    color: '#ccc',
    fontSize: 16,
    marginLeft: 10,
    },
  callContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  waitingContainer: {
      alignItems: 'center',
    backgroundColor: '#1a1a1a',
    padding: 40,
    borderRadius: 20,
    marginVertical: 20,
  },
  waitingTitle: {
    color: '#4ECDC4',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 15,
    textAlign: 'center',
    },
  waitingText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    },
  activeCallContainer: {
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    padding: 30,
    borderRadius: 20,
    marginVertical: 20,
    minWidth: '90%',
    },
  tutorInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  tutorTitle: {
    color: '#4ECDC4',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 5,
  },
  tutorSubtitle: {
    color: '#ccc',
    fontSize: 16,
    marginBottom: 20,
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  participantDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00ff00',
    marginRight: 10,
  },
  participantName: {
    color: '#fff',
    fontSize: 16,
  },
  callTimer: {
    backgroundColor: '#333',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  timerText: {
    color: '#4ECDC4',
    fontSize: 20,
    fontWeight: 'bold',
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
    gap: 40,
    },
  controlButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  endCallButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FF0000',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF0000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  instructionsContainer: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    },
  instructionsTitle: {
    color: '#4ECDC4',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  instructionsText: {
    color: '#ccc',
    fontSize: 14,
    lineHeight: 20,
  },
  });