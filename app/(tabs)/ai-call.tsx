import { LinearGradient } from 'expo-linear-gradient';
import { Lightbulb, Maximize2, MessageCircle, Mic, MicOff, Minimize2, PhoneOff, Settings, Video, VideoOff, Volume2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

interface TranscriptMessage {
  id: string;
  speaker: 'user' | 'ai';
  text: string;
  translation?: string;
  timestamp: string;
  confidence?: number;
}

interface SuggestedResponse {
  id: string;
  text: string;
  translation: string;
  category: 'greeting' | 'question' | 'response' | 'help';
}

const mockTranscript: TranscriptMessage[] = [
  {
    id: '1',
    speaker: 'ai',
    text: '¡Hola! ¿Cómo estás hoy?',
    translation: 'Hello! How are you today?',
    timestamp: '14:32:15',
    confidence: 0.95
  },
  {
    id: '2',
    speaker: 'user',
    text: 'Hola, estoy bien, gracias.',
    translation: 'Hello, I am fine, thank you.',
    timestamp: '14:32:18',
    confidence: 0.88
  },
  {
    id: '3',
    speaker: 'ai',
    text: '¡Perfecto! ¿Qué te gustaría practicar hoy?',
    translation: 'Perfect! What would you like to practice today?',
    timestamp: '14:32:22',
    confidence: 0.92
  }
];

const suggestedResponses: SuggestedResponse[] = [
  {
    id: '1',
    text: 'Me gustaría practicar conversaciones básicas',
    translation: 'I would like to practice basic conversations',
    category: 'response'
  },
  {
    id: '2',
    text: '¿Puedes hablar más despacio, por favor?',
    translation: 'Can you speak slower, please?',
    category: 'help'
  },
  {
    id: '3',
    text: '¿Cómo se dice... en español?',
    translation: 'How do you say... in Spanish?',
    category: 'question'
  },
  {
    id: '4',
    text: 'No entiendo. ¿Puedes repetir?',
    translation: 'I don\'t understand. Can you repeat?',
    category: 'help'
  }
];

export default function AICallScreen() {
  const [isCallActive, setIsCallActive] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isTranscriptMinimized, setIsTranscriptMinimized] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const suggestionsAnim = useRef(new Animated.Value(0)).current;
  const transcriptAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Call duration timer
    const timer = setInterval(() => {
      if (isCallActive) {
        setCallDuration(prev => prev + 1);
      }
    }, 1000);

    // Pulse animation for recording indicator
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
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

    pulseAnimation.start();

    return () => {
      clearInterval(timer);
      pulseAnimation.stop();
    };
  }, [isCallActive]);

  useEffect(() => {
    Animated.timing(suggestionsAnim, {
      toValue: showSuggestions ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showSuggestions]);

  useEffect(() => {
    Animated.timing(transcriptAnim, {
      toValue: isTranscriptMinimized ? 0.3 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isTranscriptMinimized]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    setIsCallActive(false);
    // Navigate back or show call summary
  };

  const handleSuggestionPress = (suggestion: SuggestedResponse) => {
    // Simulate speaking the suggestion
    setShowSuggestions(false);
    // Add to transcript as user message
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'greeting': return '#10b981';
      case 'question': return '#3b82f6';
      case 'response': return '#8b5cf6';
      case 'help': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'greeting': return '👋';
      case 'question': return '❓';
      case 'response': return '💬';
      case 'help': return '🆘';
      default: return '💭';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Video Call Area */}
      <View style={styles.videoContainer}>
        {/* AI Tutor Video */}
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.aiVideoArea}
        >
          {/* AI Avatar */}
          <View style={styles.aiAvatar}>
            <Text style={styles.aiAvatarText}>🤖</Text>
            <View style={styles.aiNameBadge}>
              <Text style={styles.aiName}>Sofia - Spanish Tutor</Text>
              <View style={styles.onlineIndicator} />
            </View>
          </View>

          {/* Call Status */}
          <View style={styles.callStatus}>
            <Animated.View style={[styles.recordingIndicator, { transform: [{ scale: pulseAnim }] }]}>
              <View style={styles.recordingDot} />
            </Animated.View>
            <Text style={styles.callDuration}>{formatDuration(callDuration)}</Text>
          </View>

          {/* AI Speaking Indicator */}
          <View style={styles.speakingIndicator}>
            <View style={styles.soundWaves}>
              {Array.from({ length: 4 }).map((_, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.soundWave,
                    {
                      animationDelay: `${i * 0.1}s`,
                      transform: [{
                        scaleY: pulseAnim.interpolate({
                          inputRange: [1, 1.3],
                          outputRange: [0.3, 1],
                        })
                      }]
                    }
                  ]}
                />
              ))}
            </View>
            <Text style={styles.speakingText}>Sofia is speaking...</Text>
          </View>
        </LinearGradient>

        {/* User Video (Picture-in-Picture) */}
        <View style={styles.userVideoContainer}>
          <LinearGradient
            colors={isVideoOn ? ['#4f46e5', '#7c3aed'] : ['#374151', '#1f2937']}
            style={styles.userVideo}
          >
            {isVideoOn ? (
              <Text style={styles.userVideoText}>You</Text>
            ) : (
              <VideoOff size={24} color="white" strokeWidth={2} />
            )}
            {isMuted && (
              <View style={styles.mutedIndicator}>
                <MicOff size={12} color="#ef4444" strokeWidth={2} />
              </View>
            )}
          </LinearGradient>
        </View>

        {/* Call Controls Overlay */}
        <View style={styles.callControlsOverlay}>
          <TouchableOpacity
            style={[styles.controlButton, isMuted && styles.mutedButton]}
            onPress={() => setIsMuted(!isMuted)}
          >
            {isMuted ? (
              <MicOff size={20} color="white" strokeWidth={2} />
            ) : (
              <Mic size={20} color="white" strokeWidth={2} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, !isVideoOn && styles.videoOffButton]}
            onPress={() => setIsVideoOn(!isVideoOn)}
          >
            {isVideoOn ? (
              <Video size={20} color="white" strokeWidth={2} />
            ) : (
              <VideoOff size={20} color="white" strokeWidth={2} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, styles.suggestionsButton, showSuggestions && styles.activeSuggestionsButton]}
            onPress={() => setShowSuggestions(!showSuggestions)}
          >
            <Lightbulb size={20} color="white" strokeWidth={2} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.controlButton}>
            <Settings size={20} color="white" strokeWidth={2} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.endCallButton} onPress={handleEndCall}>
            <PhoneOff size={20} color="white" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Transcript Section */}
      <Animated.View 
        style={[
          styles.transcriptContainer,
          {
            height: transcriptAnim.interpolate({
              inputRange: [0.3, 1],
              outputRange: [80, height * 0.4],
            })
          }
        ]}
      >
        <View style={styles.transcriptHeader}>
          <View style={styles.transcriptTitle}>
            <MessageCircle size={20} color="#4f46e5" strokeWidth={2} />
            <Text style={styles.transcriptTitleText}>Live Transcript</Text>
          </View>
          <TouchableOpacity
            style={styles.minimizeButton}
            onPress={() => setIsTranscriptMinimized(!isTranscriptMinimized)}
          >
            {isTranscriptMinimized ? (
              <Maximize2 size={16} color="#6b7280" strokeWidth={2} />
            ) : (
              <Minimize2 size={16} color="#6b7280" strokeWidth={2} />
            )}
          </TouchableOpacity>
        </View>

        {!isTranscriptMinimized && (
          <ScrollView style={styles.transcriptContent} showsVerticalScrollIndicator={false}>
            {mockTranscript.map((message) => (
              <View
                key={message.id}
                style={[
                  styles.transcriptMessage,
                  message.speaker === 'user' ? styles.userMessage : styles.aiMessage
                ]}
              >
                <View style={styles.messageHeader}>
                  <Text style={styles.speakerName}>
                    {message.speaker === 'user' ? 'You' : 'Sofia'}
                  </Text>
                  <Text style={styles.messageTime}>{message.timestamp}</Text>
                  {message.confidence && (
                    <View style={styles.confidenceIndicator}>
                      <Text style={styles.confidenceText}>
                        {Math.round(message.confidence * 100)}%
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.messageText}>{message.text}</Text>
                {message.translation && (
                  <Text style={styles.messageTranslation}>{message.translation}</Text>
                )}
                <TouchableOpacity style={styles.playButton}>
                  <Volume2 size={14} color="#6b7280" strokeWidth={2} />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}
      </Animated.View>

      {/* Suggested Responses */}
      <Animated.View
        style={[
          styles.suggestionsContainer,
          {
            opacity: suggestionsAnim,
            transform: [{
              translateY: suggestionsAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [100, 0],
              })
            }]
          }
        ]}
        pointerEvents={showSuggestions ? 'auto' : 'none'}
      >
        <LinearGradient
          colors={['#ffffff', '#f8fafc']}
          style={styles.suggestionsContent}
        >
          <View style={styles.suggestionsHeader}>
            <Lightbulb size={20} color="#f59e0b" strokeWidth={2} />
            <Text style={styles.suggestionsTitle}>Suggested Responses</Text>
            <TouchableOpacity onPress={() => setShowSuggestions(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionsList}>
            {suggestedResponses.map((suggestion) => (
              <TouchableOpacity
                key={suggestion.id}
                style={[
                  styles.suggestionCard,
                  { borderLeftColor: getCategoryColor(suggestion.category) }
                ]}
                onPress={() => handleSuggestionPress(suggestion)}
              >
                <View style={styles.suggestionHeader}>
                  <Text style={styles.categoryIcon}>{getCategoryIcon(suggestion.category)}</Text>
                  <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(suggestion.category) }]}>
                    <Text style={styles.categoryText}>{suggestion.category}</Text>
                  </View>
                </View>
                <Text style={styles.suggestionText}>{suggestion.text}</Text>
                <Text style={styles.suggestionTranslation}>{suggestion.translation}</Text>
                <TouchableOpacity style={styles.useSuggestionButton}>
                  <Text style={styles.useSuggestionText}>Use This</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </LinearGradient>
      </Animated.View>

      {/* Bottom Status Bar */}
      <View style={styles.statusBar}>
        <View style={styles.statusLeft}>
          <View style={styles.connectionStatus}>
            <View style={styles.connectionDot} />
            <Text style={styles.connectionText}>Excellent connection</Text>
          </View>
        </View>
        
        <View style={styles.statusRight}>
          <Text style={styles.practiceStats}>15 words practiced • 3 corrections</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  videoContainer: {
    flex: 1,
    position: 'relative',
  },
  aiVideoArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  aiAvatar: {
    alignItems: 'center',
    marginBottom: 20,
  },
  aiAvatarText: {
    fontSize: 120,
    marginBottom: 16,
  },
  aiNameBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  aiName: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  onlineIndicator: {
    width: 8,
    height: 8,
    backgroundColor: '#10b981',
    borderRadius: 4,
  },
  callStatus: {
    position: 'absolute',
    top: 20,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 8,
  },
  recordingIndicator: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordingDot: {
    width: 8,
    height: 8,
    backgroundColor: '#ef4444',
    borderRadius: 4,
  },
  callDuration: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  speakingIndicator: {
    position: 'absolute',
    bottom: 100,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  soundWaves: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 8,
  },
  soundWave: {
    width: 3,
    height: 20,
    backgroundColor: '#10b981',
    borderRadius: 2,
  },
  speakingText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Inter-Medium',
  },
  userVideoContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 120,
    height: 160,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  userVideo: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  userVideoText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  mutedIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(239,68,68,0.9)',
    padding: 4,
    borderRadius: 8,
  },
  callControlsOverlay: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 16,
    borderRadius: 25,
    backdropFilter: 'blur(10px)',
  },
  mutedButton: {
    backgroundColor: 'rgba(239,68,68,0.8)',
  },
  videoOffButton: {
    backgroundColor: 'rgba(107,114,128,0.8)',
  },
  suggestionsButton: {
    backgroundColor: 'rgba(245,158,11,0.8)',
  },
  activeSuggestionsButton: {
    backgroundColor: 'rgba(245,158,11,1)',
    transform: [{ scale: 1.1 }],
  },
  endCallButton: {
    backgroundColor: '#ef4444',
    padding: 16,
    borderRadius: 25,
  },
  transcriptContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  transcriptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  transcriptTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  transcriptTitleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    fontFamily: 'Inter-SemiBold',
  },
  minimizeButton: {
    padding: 4,
  },
  transcriptContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  transcriptMessage: {
    marginVertical: 8,
    padding: 12,
    borderRadius: 12,
    position: 'relative',
  },
  userMessage: {
    backgroundColor: '#ede9fe',
    alignSelf: 'flex-end',
    maxWidth: '80%',
  },
  aiMessage: {
    backgroundColor: '#f0f9ff',
    alignSelf: 'flex-start',
    maxWidth: '80%',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  speakerName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4b5563',
    fontFamily: 'Inter-SemiBold',
  },
  messageTime: {
    fontSize: 10,
    color: '#9ca3af',
    fontFamily: 'Inter-Regular',
  },
  confidenceIndicator: {
    backgroundColor: '#10b981',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  confidenceText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  messageText: {
    fontSize: 14,
    color: '#1f2937',
    fontFamily: 'Inter-Regular',
    marginBottom: 4,
  },
  messageTranslation: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
    fontFamily: 'Inter-Regular',
  },
  playButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    padding: 4,
  },
  suggestionsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: 200,
  },
  suggestionsContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 12,
  },
  suggestionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
    gap: 8,
  },
  suggestionsTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    fontFamily: 'Inter-SemiBold',
  },
  closeButton: {
    fontSize: 18,
    color: '#6b7280',
    fontWeight: 'bold',
  },
  suggestionsList: {
    paddingHorizontal: 20,
  },
  suggestionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    width: 200,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryIcon: {
    fontSize: 16,
  },
  categoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    textTransform: 'uppercase',
  },
  suggestionText: {
    fontSize: 14,
    color: '#1f2937',
    fontFamily: 'Inter-Medium',
    marginBottom: 4,
  },
  suggestionTranslation: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
    fontFamily: 'Inter-Regular',
    marginBottom: 8,
  },
  useSuggestionButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  useSuggestionText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  statusLeft: {
    flex: 1,
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  connectionDot: {
    width: 8,
    height: 8,
    backgroundColor: '#10b981',
    borderRadius: 4,
  },
  connectionText: {
    fontSize: 12,
    color: 'white',
    fontFamily: 'Inter-Medium',
  },
  statusRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  practiceStats: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Inter-Regular',
  },
});