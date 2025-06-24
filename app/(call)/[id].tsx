import { Call, StreamCall, useCallStateHooks, useStreamVideoClient } from '@stream-io/video-react-native-sdk';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Maximize2, MessageCircle, Mic, MicOff, Minimize2, MoveVertical as MoreVertical, PhoneOff, Video, VideoOff, Volume2, VolumeX } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Dimensions, Image, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

interface CallParticipant {
  id: string;
  name: string;
  avatar: string;
  isMuted: boolean;
  isVideoOn: boolean;
  isSpeaking: boolean;
}

const mockContacts: { [key: string]: any } = {
  '1': {
    name: 'María González',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    language: 'Spanish',
    flag: '🇪🇸'
  },
  '2': {
    name: 'Jean-Pierre Dubois',
    avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    language: 'French',
    flag: '🇫🇷'
  },
  '3': {
    name: 'Yuki Tanaka',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    language: 'Japanese',
    flag: '🇯🇵'
  }
};

export default function LiveCallScreen() {
  // All hooks must be at the top, before any early returns
  const { id, type } = useLocalSearchParams();
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(type === 'video');
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [call, setCall] = useState<Call | null>(null);
  const [callStatus, setCallStatus] = useState<'connecting' | 'connected' | 'ended'>('connecting');
  const [joinError, setJoinError] = useState<string | null>(null);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const controlsAnim = useRef(new Animated.Value(1)).current;
  const connectingAnim = useRef(new Animated.Value(0)).current;
  const speakingAnim = useRef(new Animated.Value(1)).current;

  const client = useStreamVideoClient();
  const callId = call?.id || (id && id !== '(call)' ? id.toString() : 'demo room');

  // Only after all hooks, do any early returns
  const contact = mockContacts[id as string];
  if (!contact) {
    return (
      <SafeAreaView className="flex-1 bg-black">
        <Text className="text-white text-center mt-12 text-lg font-inter">Contact not found</Text>
      </SafeAreaView>
    );
  }

  // Join the call and set up call state
  useEffect(() => {
    let isMounted = true;
    let joinedCall: Call | null = null;
    async function joinCall() {
      if (!client) return;
      setJoinError(null); // reset error
      try {
        const slug = id && id !== '(call)' ? id.toString() : 'demo room';
        const call = client.call('default', slug);
        await call.join({ create: true });
        if (isMounted) setCall(call);
        joinedCall = call;
      } catch (err: any) {
        if (isMounted) setJoinError(err?.message || String(err));
      }
    }
    joinCall();
    return () => {
      isMounted = false;
      if (joinedCall) joinedCall.leave();
    };
  }, [id, client]);

  // Optionally, listen for call end events and leave if needed
  useEffect(() => {
    if (!call) return;
    const handleCallEnded = () => {
      call.leave();
    };
    // Listen for the 'call.ended' event
    const unsubscribe = call.on('call.ended', handleCallEnded);
    return () => {
      unsubscribe?.();
    };
  }, [call]);

  useEffect(() => {
    setTimeout(() => {
      setCallStatus('connected');
    }, 3000);
    const timer = setInterval(() => {
      if (callStatus === 'connected') {
        setCallDuration(prev => prev + 1);
      }
    }, 1000);
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    const connectingAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(connectingAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(connectingAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    const speakingAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(speakingAnim, {
          toValue: 1.1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(speakingAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );
    if (callStatus === 'connecting') {
      pulseAnimation.start();
      connectingAnimation.start();
    } else if (callStatus === 'connected') {
      pulseAnimation.stop();
      connectingAnimation.stop();
      speakingAnimation.start();
    }
    return () => {
      clearInterval(timer);
      pulseAnimation.stop();
      connectingAnimation.stop();
      speakingAnimation.stop();
    };
  }, [callStatus]);

  useEffect(() => {
    const hideTimer = setTimeout(() => {
      if (callStatus === 'connected' && !isMinimized) {
        setShowControls(false);
      }
    }, 5000);
    return () => clearTimeout(hideTimer);
  }, [showControls, callStatus, isMinimized]);

  useEffect(() => {
    Animated.timing(controlsAnim, {
      toValue: showControls ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showControls]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    Alert.alert(
      'End Call',
      'Are you sure you want to end this call?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'End Call', 
          style: 'destructive',
          onPress: () => {
            setCallStatus('ended');
            router.back();
          }
        }
      ]
    );
  };

  const toggleControls = () => {
    setShowControls(!showControls);
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      {/* Debug: Call join status */}
      <View className="w-full items-center mt-4">
        {joinError ? (
          <Text className="text-red-400 text-xs">Failed to join call: {joinError}</Text>
        ) : call ? (
          <Text className="text-green-400 text-xs">Joined call: {callId}</Text>
        ) : (
          <Text className="text-yellow-400 text-xs">Joining call...</Text>
        )}
      </View>
      {call && (
        <StreamCall call={call}>
          <TouchableOpacity 
            className="flex-1 relative"
            activeOpacity={1}
            onPress={toggleControls}
          >
            {/* Background Gradient */}
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />

            {/* Call Status Header */}
            <Animated.View 
              style={{
                position: 'absolute',
                top: 20,
                left: 20,
                right: 20,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                zIndex: 10,
                opacity: controlsAnim,
                transform: [{
                  translateY: controlsAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-50, 0],
                  })
                }]
              }}
            >
              <View className="flex-1">
                <Text className="text-2xl font-bold text-white font-inter mb-1">{contact.name}</Text>
                <Text className="text-sm text-white/80 font-inter mb-0.5">{contact.flag} {contact.language} • {type === 'video' ? 'Video Call' : 'Voice Call'}</Text>
                <Text className="text-base text-white/90 font-inter">
                  {callStatus === 'connecting' ? 'Connecting...' : 
                   callStatus === 'connected' ? formatDuration(callDuration) : 'Call Ended'}
                </Text>
              </View>
              <TouchableOpacity 
                className="bg-white/20 p-3 rounded-full"
                onPress={() => setIsMinimized(!isMinimized)}
              >
                {isMinimized ? (
                  <Maximize2 size={20} color="white" strokeWidth={2} />
                ) : (
                  <Minimize2 size={20} color="white" strokeWidth={2} />
                )}
              </TouchableOpacity>
            </Animated.View>

            {/* Main Call Content */}
            <View className="flex-1 items-center justify-center">
              {type === 'video' && callStatus === 'connected' ? (
                // Video Call Layout
                <View className="flex-1 w-full relative">
                  {/* Remote Video */}
                  <View className="flex-1 w-full relative items-center justify-center">
                    <Image source={{ uri: contact.avatar }} className="w-full h-full" style={{ resizeMode: 'cover' }} />
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.3)']}
                      style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '30%' }}
                    />
                    {/* Speaking Indicator */}
                    <Animated.View 
                      style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: [
                          { translateX: -50 },
                          { translateY: -50 },
                          { scale: speakingAnim },
                        ],
                        opacity: speakingAnim.interpolate({
                          inputRange: [1, 1.1],
                          outputRange: [0.7, 1],
                        })
                      }}
                    >
                      <View className="w-24 h-24 rounded-full border-4 border-emerald-500" />
                    </Animated.View>
                    <View className="absolute bottom-5 left-5 right-5 items-center">
                      <Text className="text-lg font-bold text-white font-inter mb-2">{contact.name}</Text>
                      <View className="items-center">
                        <View className="flex-row items-center space-x-1 mb-2">
                          {Array.from({ length: 3 }).map((_, i) => (
                            <Animated.View
                              key={i}
                              style={{
                                width: 4,
                                height: 20,
                                backgroundColor: '#10b981',
                                borderRadius: 2,
                                marginHorizontal: 2,
                                transform: [{
                                  scaleY: speakingAnim.interpolate({
                                    inputRange: [1, 1.1],
                                    outputRange: [0.5, 1],
                                  })
                                }]
                              }}
                            />
                          ))}
                        </View>
                        <Text className="text-white/90 text-sm font-inter">Speaking...</Text>
                      </View>
                    </View>
                  </View>
                  {/* Local Video (Picture-in-Picture) */}
                  <View className="absolute top-24 right-5 w-30 h-40 rounded-xl overflow-hidden shadow-lg">
                    <LinearGradient
                      colors={isVideoOn ? ['#4f46e5', '#7c3aed'] : ['#374151', '#1f2937']}
                      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', position: 'relative' }}
                    >
                      {isVideoOn ? (
                        <Text className="text-white text-base font-semibold font-inter">You</Text>
                      ) : (
                        <VideoOff size={24} color="white" strokeWidth={2} />
                      )}
                      {isMuted && (
                        <View className="absolute top-2 right-2 bg-red-500/90 p-1 rounded">
                          <MicOff size={12} color="#ef4444" strokeWidth={2} />
                        </View>
                      )}
                    </LinearGradient>
                  </View>
                </View>
              ) : (
                // Voice Call Layout
                <View className="items-center justify-center">
                  <Animated.View 
                    style={{
                      position: 'relative',
                      marginBottom: 40,
                      transform: [{ scale: callStatus === 'connecting' ? pulseAnim : speakingAnim }]
                    }}
                  >
                    <Image source={{ uri: contact.avatar }} className="w-50 h-50 rounded-full border-4 border-white/30" />
                    {/* Connection Ring */}
                    {callStatus === 'connecting' && (
                      <Animated.View 
                        style={{
                          position: 'absolute',
                          top: -20,
                          left: -20,
                          right: -20,
                          bottom: -20,
                          borderRadius: 120,
                          borderWidth: 2,
                          borderColor: '#4f46e5',
                          opacity: connectingAnim,
                          transform: [{
                            scale: connectingAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 1.3],
                            })
                          }]
                        }}
                      />
                    )}
                    {/* Speaking Ring */}
                    {callStatus === 'connected' && (
                      <Animated.View 
                        style={{
                          position: 'absolute',
                          top: -20,
                          left: -20,
                          right: -20,
                          bottom: -20,
                          borderRadius: 120,
                          borderWidth: 2,
                          borderColor: '#10b981',
                          opacity: speakingAnim.interpolate({
                            inputRange: [1, 1.1],
                            outputRange: [0.6, 1],
                          })
                        }}
                      />
                    )}
                  </Animated.View>
                  {/* Voice Call Info */}
                  <View className="items-center">
                    <Text className="text-3xl font-bold text-white font-inter mb-2 text-center">{contact.name}</Text>
                    <Text className="text-base text-white/80 font-inter mb-5 text-center">{contact.flag} Native {contact.language} Speaker</Text>
                    {callStatus === 'connected' && (
                      <View className="items-center">
                        <View className="flex-row items-center space-x-1 mb-2">
                          {Array.from({ length: 4 }).map((_, i) => (
                            <Animated.View
                              key={i}
                              style={{
                                width: 4,
                                height: 20,
                                backgroundColor: '#10b981',
                                borderRadius: 2,
                                marginHorizontal: 2,
                                transform: [{
                                  scaleY: speakingAnim.interpolate({
                                    inputRange: [1, 1.1],
                                    outputRange: [0.3, 1],
                                  })
                                }]
                              }}
                            />
                          ))}
                        </View>
                        <Text className="text-white/90 text-base font-inter">Speaking...</Text>
                      </View>
                    )}
                  </View>
                </View>
              )}
            </View>

            {/* Call Controls */}
            <Animated.View 
              style={{
                position: 'absolute',
                bottom: 40,
                left: 20,
                right: 20,
                alignItems: 'center',
                zIndex: 10,
                opacity: controlsAnim,
                transform: [{
                  translateY: controlsAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [100, 0],
                  })
                }]
              }}
            >
              <View className="flex-row items-center justify-center space-x-5 mb-8">
                {/* Mute Button */}
                <TouchableOpacity
                  className={`bg-white/20 p-4 rounded-full ${isMuted ? 'bg-red-500/80' : ''}`}
                  onPress={() => setIsMuted(!isMuted)}
                >
                  {isMuted ? (
                    <MicOff size={24} color="white" strokeWidth={2} />
                  ) : (
                    <Mic size={24} color="white" strokeWidth={2} />
                  )}
                </TouchableOpacity>
                {/* Speaker Button */}
                <TouchableOpacity
                  className={`bg-white/20 p-4 rounded-full ${isSpeakerOn ? 'bg-emerald-500/80' : ''}`}
                  onPress={() => setIsSpeakerOn(!isSpeakerOn)}
                >
                  {isSpeakerOn ? (
                    <Volume2 size={24} color="white" strokeWidth={2} />
                  ) : (
                    <VolumeX size={24} color="white" strokeWidth={2} />
                  )}
                </TouchableOpacity>
                {/* Video Button (only for video calls) */}
                {type === 'video' && (
                  <TouchableOpacity
                    className={`bg-white/20 p-4 rounded-full ${!isVideoOn ? 'bg-gray-500/80' : ''}`}
                    onPress={() => setIsVideoOn(!isVideoOn)}
                  >
                    {isVideoOn ? (
                      <Video size={24} color="white" strokeWidth={2} />
                    ) : (
                      <VideoOff size={24} color="white" strokeWidth={2} />
                    )}
                  </TouchableOpacity>
                )}
                {/* Message Button */}
                <TouchableOpacity className="bg-white/20 p-4 rounded-full">
                  <MessageCircle size={24} color="white" strokeWidth={2} />
                </TouchableOpacity>
                {/* More Options */}
                <TouchableOpacity className="bg-white/20 p-4 rounded-full">
                  <MoreVertical size={24} color="white" strokeWidth={2} />
                </TouchableOpacity>
              </View>
              {/* End Call Button */}
              <TouchableOpacity className="bg-red-500 p-5 rounded-full shadow-lg" onPress={handleEndCall}>
                <PhoneOff size={28} color="white" strokeWidth={2} />
              </TouchableOpacity>
            </Animated.View>

            {/* Connection Quality Indicator */}
            <View className="absolute top-20 left-5 flex-row items-center bg-black/50 px-3 py-2 rounded-xl space-x-2">
              <View className="flex-row space-x-1">
                <View className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <View className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <View className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <View className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
              </View>
              <Text className="text-white text-xs font-inter">Good Connection</Text>
            </View>
          </TouchableOpacity>
          <ParticipantDebug />
        </StreamCall>
      )}
      {!call && (
        <View className="flex-1 items-center justify-center">
          <Text className="text-white">Joining call...</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

function ParticipantDebug() {
  const { useParticipantCount } = useCallStateHooks();
  const participantCount = useParticipantCount();
  if (participantCount === 1) {
    return (
      <View className="absolute bottom-10 left-0 right-0 items-center">
        <Text className="text-white text-lg">Waiting for others to join...</Text>
      </View>
    );
  }
  return null;
}