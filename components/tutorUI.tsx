import CustomAlert from '@/components/ui/CustomAlert';
import { LinearGradient } from 'expo-linear-gradient';
import { Award, Brain, CircleCheck as CheckCircle, Eraser, Lightbulb, Maximize2, Mic, MicOff, Minimize2, PenTool, PhoneOff, RotateCcw, Save, Settings, Target, Type, Video, VideoOff, Volume2, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Dimensions, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

interface KnowledgeBit {
  id: string;
  title: string;
  content: string;
  type: 'concept' | 'example' | 'rule';
  isCompleted: boolean;
}

interface PracticeExercise {
  id: string;
  type: 'fill-blank' | 'multiple-choice' | 'translation' | 'pronunciation';
  question: string;
  options?: string[];
  correctAnswer: string;
  userAnswer?: string;
  isCompleted: boolean;
  explanation?: string;
}

const mockKnowledgeBits: KnowledgeBit[] = [
  {
    id: '1',
    title: 'Spanish Greetings',
    content: 'Hola = Hello\nBuenos días = Good morning\nBuenas tardes = Good afternoon\nBuenas noches = Good evening',
    type: 'concept',
    isCompleted: false
  },
  {
    id: '2',
    title: 'Formal vs Informal',
    content: '¿Cómo está usted? (formal)\n¿Cómo estás? (informal)\nUse "usted" with strangers, elders, or in professional settings',
    type: 'rule',
    isCompleted: false
  },
  {
    id: '3',
    title: 'Example Conversation',
    content: 'A: ¡Hola! ¿Cómo estás?\nB: ¡Hola! Muy bien, gracias. ¿Y tú?\nA: Muy bien también.',
    type: 'example',
    isCompleted: false
  }
];

const mockPracticeExercises: PracticeExercise[] = [
  {
    id: '1',
    type: 'fill-blank',
    question: 'Complete: _____ días! (Good morning)',
    correctAnswer: 'Buenos',
    isCompleted: false,
    explanation: '"Buenos días" is used to greet someone in the morning until around noon.'
  },
  {
    id: '2',
    type: 'multiple-choice',
    question: 'How do you say "How are you?" formally in Spanish?',
    options: ['¿Cómo estás?', '¿Cómo está usted?', '¿Qué tal?', '¿Cómo te va?'],
    correctAnswer: '¿Cómo está usted?',
    isCompleted: false,
    explanation: 'Use "usted" for formal situations and "tú" for informal ones.'
  },
  {
    id: '3',
    type: 'translation',
    question: 'Translate to Spanish: "Very well, thank you"',
    correctAnswer: 'Muy bien, gracias',
    isCompleted: false,
    explanation: '"Muy" means very, "bien" means well, and "gracias" means thank you.'
  },
  {
    id: '4',
    type: 'pronunciation',
    question: 'Practice saying: "¡Hola! ¿Cómo está usted?"',
    correctAnswer: 'OH-lah KOH-moh ehs-TAH oos-TEHD',
    isCompleted: false,
    explanation: 'Remember to roll the "r" slightly and stress the syllables as shown.'
  }
];

export default function AITutorUI() {
  const [isCallActive, setIsCallActive] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [currentPhase, setCurrentPhase] = useState<'knowledge' | 'practice' | 'assessment'>('knowledge');
  const [currentKnowledgeIndex, setCurrentKnowledgeIndex] = useState(0);
  const [currentPracticeIndex, setCurrentPracticeIndex] = useState(0);
  const [knowledgeBits, setKnowledgeBits] = useState(mockKnowledgeBits);
  const [practiceExercises, setPracticeExercises] = useState(mockPracticeExercises);
  const [selectedTool, setSelectedTool] = useState<'pen' | 'eraser' | 'text'>('pen');
  const [selectedColor, setSelectedColor] = useState('#4f46e5');
  const [showWhiteboard, setShowWhiteboard] = useState(true);
  const [userInput, setUserInput] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
  }>({
    title: '',
    text: '',
    type: 'info'
  });

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const whiteboardAnim = useRef(new Animated.Value(1)).current;
  const feedbackAnim = useRef(new Animated.Value(0)).current;

  const colors = ['#4f46e5', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];

  useEffect(() => {
    // Call duration timer
    const timer = setInterval(() => {
      if (isCallActive) {
        setCallDuration(prev => prev + 1);
      }
    }, 1000);

    // Pulse animation for AI speaking
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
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
    Animated.timing(whiteboardAnim, {
      toValue: showWhiteboard ? 1 : 0.3,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [showWhiteboard]);

  useEffect(() => {
    if (showFeedback) {
      Animated.timing(feedbackAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      feedbackAnim.setValue(0);
    }
  }, [showFeedback]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    Alert.alert(
      'End Tutoring Session',
      'Are you sure you want to end this session?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'End Session', 
          style: 'destructive',
          onPress: () => setIsCallActive(false)
        }
      ]
    );
  };

  const handleUnderstandKnowledge = () => {
    const updatedBits = [...knowledgeBits];
    updatedBits[currentKnowledgeIndex].isCompleted = true;
    setKnowledgeBits(updatedBits);

    if (currentKnowledgeIndex < knowledgeBits.length - 1) {
      setCurrentKnowledgeIndex(prev => prev + 1);
    } else {
      setCurrentPhase('practice');
    }
  };

  const handleExplanation = () => {
    setAlertConfig({
      title: 'AI Tutor',
      text: 'Let me explain this concept in more detail...',
      type: 'info'
    });
    setShowAlert(true);
  };

  const handleSubmitAnswer = () => {
    const currentExercise = practiceExercises[currentPracticeIndex];
    const correct = userInput.toLowerCase().trim() === currentExercise.correctAnswer.toLowerCase().trim();
    
    setIsCorrect(correct);
    setShowFeedback(true);

    const updatedExercises = [...practiceExercises];
    updatedExercises[currentPracticeIndex].userAnswer = userInput;
    updatedExercises[currentPracticeIndex].isCompleted = true;
    setPracticeExercises(updatedExercises);

    setTimeout(() => {
      setShowFeedback(false);
      setUserInput('');
      
      if (currentPracticeIndex < practiceExercises.length - 1) {
        setCurrentPracticeIndex(prev => prev + 1);
      } else {
        setCurrentPhase('assessment');
      }
    }, 3000);
  };

  const handleMultipleChoiceAnswer = (answer: string) => {
    setUserInput(answer);
    setTimeout(() => handleSubmitAnswer(), 500);
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'knowledge': return '#3b82f6';
      case 'practice': return '#10b981';
      case 'assessment': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getPhaseIcon = (phase: string) => {
    switch (phase) {
      case 'knowledge': return Brain;
      case 'practice': return Target;
      case 'assessment': return Award;
      default: return Brain;
    }
  };

  const renderKnowledgePhase = () => {
    const currentBit = knowledgeBits[currentKnowledgeIndex];
    if (!currentBit) return null;

    return (
      <View style={styles.knowledgeContainer}>
        <View style={styles.knowledgeHeader}>
          <View style={[styles.typeIndicator, { backgroundColor: '#3b82f6' }]}>
            <Brain size={16} color="white" strokeWidth={2} />
            <Text style={styles.typeText}>Knowledge</Text>
          </View>
          <Text style={styles.progressText}>
            {currentKnowledgeIndex + 1} of {knowledgeBits.length}
          </Text>
        </View>

        <View style={styles.knowledgeContent}>
          <Text style={styles.knowledgeTitle}>{currentBit.title}</Text>
          <View style={styles.knowledgeBody}>
            <Text style={styles.knowledgeText}>{currentBit.content}</Text>
          </View>
        </View>

        <View style={styles.knowledgeActions}>
          <TouchableOpacity 
            style={styles.needHelpButton}
            onPress={handleExplanation}
          >
            <Lightbulb size={16} color="#f59e0b" strokeWidth={2} />
            <Text style={styles.needHelpText}>Need more explanation</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.understoodButton}
            onPress={handleUnderstandKnowledge}
          >
            <CheckCircle size={16} color="white" strokeWidth={2} />
            <Text style={styles.understoodText}>I understand!</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderPracticePhase = () => {
    const currentExercise = practiceExercises[currentPracticeIndex];
    if (!currentExercise) return null;

    return (
      <View style={styles.practiceContainer}>
        <View style={styles.practiceHeader}>
          <View style={[styles.typeIndicator, { backgroundColor: '#10b981' }]}>
            <Target size={16} color="white" strokeWidth={2} />
            <Text style={styles.typeText}>Practice</Text>
          </View>
          <Text style={styles.progressText}>
            {currentPracticeIndex + 1} of {practiceExercises.length}
          </Text>
        </View>

        <View style={styles.practiceContent}>
          <Text style={styles.practiceQuestion}>{currentExercise.question}</Text>
          
          {currentExercise.type === 'multiple-choice' && currentExercise.options ? (
            <View style={styles.optionsContainer}>
              {currentExercise.options.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.optionButton,
                    userInput === option && styles.selectedOption
                  ]}
                  onPress={() => handleMultipleChoiceAnswer(option)}
                >
                  <Text style={[
                    styles.optionText,
                    userInput === option && styles.selectedOptionText
                  ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.answerInput}
                value={userInput}
                onChangeText={setUserInput}
                placeholder="Type your answer here..."
                placeholderTextColor="#9ca3af"
                multiline={currentExercise.type === 'translation'}
              />
              <TouchableOpacity 
                style={[styles.submitButton, !userInput.trim() && styles.disabledButton]}
                onPress={handleSubmitAnswer}
                disabled={!userInput.trim()}
              >
                <Text style={styles.submitButtonText}>Submit</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Feedback Modal */}
        {showFeedback && (
          <Animated.View 
            style={[
              styles.feedbackOverlay,
              {
                opacity: feedbackAnim,
                transform: [{
                  scale: feedbackAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  })
                }]
              }
            ]}
          >
            <View style={[styles.feedbackCard, isCorrect ? styles.correctCard : styles.incorrectCard]}>
              <View style={styles.feedbackHeader}>
                {isCorrect ? (
                  <CheckCircle size={32} color="#10b981" strokeWidth={2} />
                ) : (
                  <X size={32} color="#ef4444" strokeWidth={2} />
                )}
                <Text style={[styles.feedbackTitle, { color: isCorrect ? '#10b981' : '#ef4444' }]}>
                  {isCorrect ? 'Correct!' : 'Not quite right'}
                </Text>
              </View>
              
              {!isCorrect && (
                <Text style={styles.correctAnswerText}>
                  Correct answer: {currentExercise.correctAnswer}
                </Text>
              )}
              
              <Text style={styles.explanationText}>
                {currentExercise.explanation}
              </Text>
            </View>
          </Animated.View>
        )}
      </View>
    );
  };

  const renderAssessmentPhase = () => {
    const completedKnowledge = knowledgeBits.filter(bit => bit.isCompleted).length;
    const completedPractice = practiceExercises.filter(ex => ex.isCompleted).length;
    const correctAnswers = practiceExercises.filter(ex => ex.isCompleted && ex.userAnswer?.toLowerCase().trim() === ex.correctAnswer.toLowerCase().trim()).length;
    const accuracy = completedPractice > 0 ? Math.round((correctAnswers / completedPractice) * 100) : 0;

    return (
      <View style={styles.assessmentContainer}>
        <View style={styles.assessmentHeader}>
          <View style={[styles.typeIndicator, { backgroundColor: '#f59e0b' }]}>
            <Award size={16} color="white" strokeWidth={2} />
            <Text style={styles.typeText}>Session Complete</Text>
          </View>
        </View>

        <View style={styles.assessmentContent}>
          <Text style={styles.assessmentTitle}>Great job! 🎉</Text>
          <Text style={styles.assessmentSubtitle}>Here's how you performed:</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{completedKnowledge}</Text>
              <Text style={styles.statLabel}>Concepts Learned</Text>
            </View>
            
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{completedPractice}</Text>
              <Text style={styles.statLabel}>Exercises Completed</Text>
            </View>
            
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{accuracy}%</Text>
              <Text style={styles.statLabel}>Accuracy</Text>
            </View>
          </View>

          <View style={styles.assessmentActions}>
            <TouchableOpacity style={styles.reviewButton}>
              <Text style={styles.reviewButtonText}>Review Mistakes</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.nextLessonButton}>
              <Text style={styles.nextLessonButtonText}>Next Lesson</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderWhiteboard = () => (
    <Animated.View 
      style={[
        styles.whiteboardContainer,
        {
          height: whiteboardAnim.interpolate({
            inputRange: [0.3, 1],
            outputRange: [100, height * 0.5],
          })
        }
      ]}
    >
      <View style={styles.whiteboardHeader}>
        <View style={styles.whiteboardTitle}>
          <Text style={styles.whiteboardTitleText}>AI Tutor Whiteboard</Text>
          <View style={[styles.phaseIndicator, { backgroundColor: getPhaseColor(currentPhase) }]}>
            {React.createElement(getPhaseIcon(currentPhase), { size: 12, color: 'white', strokeWidth: 2 })}
            <Text style={styles.phaseText}>{currentPhase.charAt(0).toUpperCase() + currentPhase.slice(1)}</Text>
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.minimizeButton}
          onPress={() => setShowWhiteboard(!showWhiteboard)}
        >
          {showWhiteboard ? (
            <Minimize2 size={16} color="#6b7280" strokeWidth={2} />
          ) : (
            <Maximize2 size={16} color="#6b7280" strokeWidth={2} />
          )}
        </TouchableOpacity>
      </View>

      {showWhiteboard && (
        <>
          {/* Toolbar */}
          <View style={styles.toolbar}>
            <View style={styles.toolGroup}>
              <TouchableOpacity
                onPress={() => setSelectedTool('pen')}
                style={[styles.toolButton, selectedTool === 'pen' && styles.activeToolButton]}
              >
                <PenTool size={16} color={selectedTool === 'pen' ? 'white' : '#6b7280'} strokeWidth={2} />
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => setSelectedTool('eraser')}
                style={[styles.toolButton, selectedTool === 'eraser' && styles.activeToolButton]}
              >
                <Eraser size={16} color={selectedTool === 'eraser' ? 'white' : '#6b7280'} strokeWidth={2} />
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => setSelectedTool('text')}
                style={[styles.toolButton, selectedTool === 'text' && styles.activeToolButton]}
              >
                <Type size={16} color={selectedTool === 'text' ? 'white' : '#6b7280'} strokeWidth={2} />
              </TouchableOpacity>
            </View>

            <View style={styles.colorPalette}>
              {colors.map((color) => (
                <TouchableOpacity
                  key={color}
                  onPress={() => setSelectedColor(color)}
                  style={[
                    styles.colorButton,
                    { backgroundColor: color },
                    selectedColor === color && styles.selectedColorButton
                  ]}
                />
              ))}
            </View>

            <View style={styles.toolGroup}>
              <TouchableOpacity style={styles.toolButton}>
                <RotateCcw size={16} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.toolButton}>
                <Save size={16} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Content Area */}
          <ScrollView style={styles.whiteboardContent} showsVerticalScrollIndicator={false}>
            {currentPhase === 'knowledge' && renderKnowledgePhase()}
            {currentPhase === 'practice' && renderPracticePhase()}
            {currentPhase === 'assessment' && renderAssessmentPhase()}
          </ScrollView>
        </>
      )}
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Video Call Area */}
      <View style={styles.videoContainer}>
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.aiVideoArea}
        >
          {/* AI Tutor Avatar */}
          <View style={styles.aiAvatar}>
            <Animated.View style={[styles.avatarContainer, { transform: [{ scale: pulseAnim }] }]}>
              <Text style={styles.aiAvatarText}>🤖</Text>
            </Animated.View>
            <View style={styles.aiNameBadge}>
              <Text style={styles.aiName}>Professor AI - Spanish Tutor</Text>
              <View style={styles.onlineIndicator} />
            </View>
          </View>

          {/* Call Status */}
          <View style={styles.callStatus}>
            <View style={styles.recordingIndicator}>
              <View style={styles.recordingDot} />
            </View>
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
                      transform: [{
                        scaleY: pulseAnim.interpolate({
                          inputRange: [1, 1.2],
                          outputRange: [0.3, 1],
                        })
                      }]
                    }
                  ]}
                />
              ))}
            </View>
            <Text style={styles.speakingText}>Teaching...</Text>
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

          <TouchableOpacity style={styles.controlButton}>
            <Volume2 size={20} color="white" strokeWidth={2} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.controlButton}>
            <Settings size={20} color="white" strokeWidth={2} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.endCallButton} onPress={handleEndCall}>
            <PhoneOff size={20} color="white" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Whiteboard Section */}
      {renderWhiteboard()}

      {/* Bottom Status Bar */}
      <View style={styles.statusBar}>
        <View style={styles.statusLeft}>
          <View style={styles.connectionStatus}>
            <View style={styles.connectionDot} />
            <Text style={styles.connectionText}>Excellent connection</Text>
          </View>
        </View>
        
        <View style={styles.statusRight}>
          <Text style={styles.sessionStats}>
            Session: {formatDuration(callDuration)} • Phase: {currentPhase}
          </Text>
        </View>
      </View>

      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  videoContainer: {
    height: height * 0.4,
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
  avatarContainer: {
    marginBottom: 16,
  },
  aiAvatarText: {
    fontSize: 80,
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
    bottom: 20,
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
    width: 100,
    height: 130,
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
    fontSize: 14,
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
    padding: 12,
    borderRadius: 20,
    backdropFilter: 'blur(10px)',
  },
  mutedButton: {
    backgroundColor: 'rgba(239,68,68,0.8)',
  },
  videoOffButton: {
    backgroundColor: 'rgba(107,114,128,0.8)',
  },
  endCallButton: {
    backgroundColor: '#ef4444',
    padding: 12,
    borderRadius: 20,
  },
  whiteboardContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  whiteboardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  whiteboardTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  whiteboardTitleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    fontFamily: 'Inter-SemiBold',
  },
  phaseIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  phaseText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  minimizeButton: {
    padding: 4,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  toolGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  activeToolButton: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  colorPalette: {
    flexDirection: 'row',
    gap: 6,
  },
  colorButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  selectedColorButton: {
    borderColor: '#111827',
    borderWidth: 3,
  },
  whiteboardContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  knowledgeContainer: {
    paddingVertical: 20,
  },
  knowledgeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  typeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  typeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  progressText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  knowledgeContent: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  knowledgeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    fontFamily: 'Inter-Bold',
    marginBottom: 12,
  },
  knowledgeBody: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
  },
  knowledgeText: {
    fontSize: 16,
    color: '#374151',
    fontFamily: 'Inter-Regular',
    lineHeight: 24,
  },
  knowledgeActions: {
    flexDirection: 'row',
    gap: 12,
  },
  needHelpButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef3c7',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  needHelpText: {
    color: '#92400e',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  understoodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10b981',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  understoodText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  practiceContainer: {
    paddingVertical: 20,
  },
  practiceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  practiceContent: {
    backgroundColor: '#f0fdf4',
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  practiceQuestion: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    fontFamily: 'Inter-Bold',
    marginBottom: 16,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    backgroundColor: 'white',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  selectedOption: {
    backgroundColor: '#dbeafe',
    borderColor: '#3b82f6',
  },
  optionText: {
    fontSize: 16,
    color: '#374151',
    fontFamily: 'Inter-Medium',
  },
  selectedOptionText: {
    color: '#1e40af',
    fontWeight: '600',
  },
  inputContainer: {
    gap: 12,
  },
  answerInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1f2937',
    fontFamily: 'Inter-Regular',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    minHeight: 50,
  },
  submitButton: {
    backgroundColor: '#10b981',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  feedbackOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  feedbackCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  correctCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  incorrectCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
  },
  feedbackHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  feedbackTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
    marginTop: 8,
  },
  correctAnswerText: {
    fontSize: 16,
    color: '#374151',
    fontFamily: 'Inter-Medium',
    marginBottom: 12,
    textAlign: 'center',
  },
  explanationText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
    textAlign: 'center',
  },
  assessmentContainer: {
    paddingVertical: 20,
  },
  assessmentHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  assessmentContent: {
    alignItems: 'center',
  },
  assessmentTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    fontFamily: 'Inter-Bold',
    marginBottom: 8,
  },
  assessmentSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
    marginBottom: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    minWidth: 80,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    fontFamily: 'Inter-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
    textAlign: 'center',
    marginTop: 4,
  },
  assessmentActions: {
    flexDirection: 'row',
    gap: 12,
  },
  reviewButton: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  reviewButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  nextLessonButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  nextLessonButtonText: {
    color: 'white',
    fontSize: 14,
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
  sessionStats: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Inter-Regular',
  },
});