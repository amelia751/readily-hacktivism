import { LinearGradient } from 'expo-linear-gradient';
import { Award, Brain, CircleCheck as CheckCircle, Eraser, Lightbulb, Maximize2, Mic, MicOff, Minimize2, PenTool, PhoneOff, RotateCcw, Save, Settings, Target, Type, Video, VideoOff, Volume2, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Dimensions, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

const mockKnowledgeBits = [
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

type PracticeExercise = {
  id: string;
  type: string;
  question: string;
  correctAnswer: string;
  isCompleted: boolean;
  explanation: string;
  options?: string[];
  userAnswer?: string;
};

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
  const [currentPhase, setCurrentPhase] = useState('knowledge');
  const [currentKnowledgeIndex, setCurrentKnowledgeIndex] = useState(0);
  const [currentPracticeIndex, setCurrentPracticeIndex] = useState(0);
  const [knowledgeBits, setKnowledgeBits] = useState(mockKnowledgeBits);
  const [practiceExercises, setPracticeExercises] = useState(mockPracticeExercises);
  const [selectedTool, setSelectedTool] = useState('pen');
  const [selectedColor, setSelectedColor] = useState('#4f46e5');
  const [showWhiteboard, setShowWhiteboard] = useState(true);
  const [userInput, setUserInput] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const whiteboardAnim = useRef(new Animated.Value(1)).current;
  const feedbackAnim = useRef(new Animated.Value(0)).current;

  const colors = ['#4f46e5', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];

  useEffect(() => {
    const timer = setInterval(() => {
      if (isCallActive) setCallDuration(prev => prev + 1);
    }, 1000);

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    );
    pulseAnimation.start();
    return () => { clearInterval(timer); pulseAnimation.stop(); };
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
    Alert.alert('End Tutoring Session', 'Are you sure you want to end this session?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'End Session', style: 'destructive', onPress: () => setIsCallActive(false) }
    ]);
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

  const handleNeedMoreExplanation = () => {
    Alert.alert('AI Tutor', 'Let me explain this concept in more detail...');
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

  // --- UI Sections below ---

  const renderKnowledgePhase = () => {
    const currentBit = knowledgeBits[currentKnowledgeIndex];
    if (!currentBit) return null;

    return (
      <View className="py-5 space-y-5">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center px-3 py-1.5 rounded-full bg-blue-500 space-x-1.5">
            <Brain size={16} color="white" strokeWidth={2} />
            <Text className="text-white text-xs font-semibold" style={{fontFamily:'Inter-SemiBold'}}>Knowledge</Text>
          </View>
          <Text className="text-sm text-gray-500" style={{fontFamily:'Inter-Medium'}}>
            {currentKnowledgeIndex + 1} of {knowledgeBits.length}
          </Text>
        </View>
        <View className="bg-slate-50 rounded-xl px-5 py-5 mb-5 border-l-4 border-blue-500">
          <Text className="text-lg font-bold text-gray-800 mb-3" style={{fontFamily:'Inter-Bold'}}>{currentBit.title}</Text>
          <View className="bg-white rounded-lg px-4 py-3">
            <Text className="text-base text-gray-700 leading-6" style={{fontFamily:'Inter-Regular'}}>{currentBit.content}</Text>
          </View>
        </View>
        <View className="flex-row space-x-6">
          <TouchableOpacity
            className="flex-1 flex-row items-center justify-center bg-orange-100 py-3 rounded-lg space-x-2"
            onPress={handleNeedMoreExplanation}
          >
            <Lightbulb size={16} color="#f59e0b" strokeWidth={2} />
            <Text className="text-orange-800 text-sm font-semibold" style={{fontFamily:'Inter-SemiBold'}}>Need more explanation</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 flex-row items-center justify-center bg-green-500 py-3 rounded-lg space-x-2"
            onPress={handleUnderstandKnowledge}
          >
            <CheckCircle size={16} color="white" strokeWidth={2} />
            <Text className="text-white text-sm font-semibold" style={{fontFamily:'Inter-SemiBold'}}>I understand!</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderPracticePhase = () => {
    const currentExercise = practiceExercises[currentPracticeIndex];
    if (!currentExercise) return null;

    return (
      <View className="py-5 space-y-5">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center px-3 py-1.5 rounded-full bg-green-500 space-x-1.5">
            <Target size={16} color="white" strokeWidth={2} />
            <Text className="text-white text-xs font-semibold" style={{fontFamily:'Inter-SemiBold'}}>Practice</Text>
          </View>
          <Text className="text-sm text-gray-500" style={{fontFamily:'Inter-Medium'}}>
            {currentPracticeIndex + 1} of {practiceExercises.length}
          </Text>
        </View>
        <View className="bg-green-50 rounded-xl px-5 py-5 border-l-4 border-green-500">
          <Text className="text-lg font-bold text-gray-800 mb-4" style={{fontFamily:'Inter-Bold'}}>{currentExercise.question}</Text>
          {currentExercise.type === 'multiple-choice' && currentExercise.options ? (
            <View className="space-y-3">
              {currentExercise.options.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  className={`bg-white py-3 px-4 rounded-lg border-2 ${
                    userInput === option ? 'bg-blue-100 border-blue-500' : 'border-gray-200'
                  }`}
                  onPress={() => handleMultipleChoiceAnswer(option)}
                >
                  <Text className={`text-base ${userInput === option ? 'text-blue-800 font-semibold' : 'text-gray-700'}`} style={{fontFamily:'Inter-Medium'}}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View className="space-y-3">
              <TextInput
                className="bg-white rounded-lg px-4 py-3 text-base text-gray-800 border-2 border-gray-200 min-h-[50px]"
                style={{fontFamily:'Inter-Regular'}}
                value={userInput}
                onChangeText={setUserInput}
                placeholder="Type your answer here..."
                placeholderTextColor="#9ca3af"
                multiline={currentExercise.type === 'translation'}
              />
              <TouchableOpacity
                className={`bg-green-500 py-3 rounded-lg items-center ${!userInput.trim() && 'bg-gray-400'}`}
                onPress={handleSubmitAnswer}
                disabled={!userInput.trim()}
              >
                <Text className="text-white text-base font-semibold" style={{fontFamily:'Inter-SemiBold'}}>Submit</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        {/* Feedback Modal */}
        {showFeedback && (
          <Animated.View
            className="absolute top-0 left-0 right-0 bottom-0 bg-black/50 items-center justify-center px-5"
            style={{
              opacity: feedbackAnim,
              transform: [{ scale: feedbackAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }]
            }}>
            <View className={`bg-white rounded-xl px-6 py-6 w-full max-w-[400px] shadow-lg ${isCorrect ? 'border-l-4 border-green-500' : 'border-l-4 border-red-500'}`}>
              <View className="items-center mb-4">
                {isCorrect ?
                  <CheckCircle size={32} color="#10b981" strokeWidth={2} />
                  :
                  <X size={32} color="#ef4444" strokeWidth={2} />
                }
                <Text className={`text-xl font-bold mt-2 ${isCorrect ? 'text-green-500' : 'text-red-500'}`} style={{fontFamily:'Inter-Bold'}}>
                  {isCorrect ? 'Correct!' : 'Not quite right'}
                </Text>
              </View>
              {!isCorrect && (
                <Text className="text-base text-gray-700 font-medium mb-3 text-center" style={{fontFamily:'Inter-Medium'}}>
                  Correct answer: {currentExercise.correctAnswer}
                </Text>
              )}
              <Text className="text-sm text-gray-500 leading-5 text-center" style={{fontFamily:'Inter-Regular'}}>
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
      <View className="py-5 space-y-5">
        <View className="items-center mb-5">
          <View className="flex-row items-center px-3 py-1.5 rounded-full bg-yellow-400 space-x-1.5">
            <Award size={16} color="white" strokeWidth={2} />
            <Text className="text-white text-xs font-semibold" style={{fontFamily:'Inter-SemiBold'}}>Session Complete</Text>
          </View>
        </View>
        <View className="items-center">
          <Text className="text-2xl font-bold text-gray-800 mb-2" style={{fontFamily:'Inter-Bold'}}>Great job! 🎉</Text>
          <Text className="text-base text-gray-500 mb-6" style={{fontFamily:'Inter-Regular'}}>Here's how you performed:</Text>
          <View className="flex-row space-x-6 mb-6">
            <View className="bg-slate-50 rounded-lg px-4 py-4 items-center min-w-[80px]">
              <Text className="text-2xl font-bold text-gray-800" style={{fontFamily:'Inter-Bold'}}>{completedKnowledge}</Text>
              <Text className="text-xs text-gray-500 text-center mt-1" style={{fontFamily:'Inter-Medium'}}>Concepts Learned</Text>
            </View>
            <View className="bg-slate-50 rounded-lg px-4 py-4 items-center min-w-[80px]">
              <Text className="text-2xl font-bold text-gray-800" style={{fontFamily:'Inter-Bold'}}>{completedPractice}</Text>
              <Text className="text-xs text-gray-500 text-center mt-1" style={{fontFamily:'Inter-Medium'}}>Exercises Completed</Text>
            </View>
            <View className="bg-slate-50 rounded-lg px-4 py-4 items-center min-w-[80px]">
              <Text className="text-2xl font-bold text-gray-800" style={{fontFamily:'Inter-Bold'}}>{accuracy}%</Text>
              <Text className="text-xs text-gray-500 text-center mt-1" style={{fontFamily:'Inter-Medium'}}>Accuracy</Text>
            </View>
          </View>
          <View className="flex-row space-x-6">
            <TouchableOpacity className="bg-gray-100 px-5 py-3 rounded-lg">
              <Text className="text-gray-700 text-sm font-semibold" style={{fontFamily:'Inter-SemiBold'}}>Review Mistakes</Text>
            </TouchableOpacity>
            <TouchableOpacity className="bg-indigo-600 px-5 py-3 rounded-lg">
              <Text className="text-white text-sm font-semibold" style={{fontFamily:'Inter-SemiBold'}}>Next Lesson</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // ---- Whiteboard, Video, Controls, Status bar, etc ----
  const renderWhiteboard = () => (
    <Animated.View
      className="bg-white shadow-md"
      style={{
        height: whiteboardAnim.interpolate({ inputRange: [0.3, 1], outputRange: [100, height * 0.5] })
      }}>
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-gray-200">
        <View className="flex-row items-center space-x-3">
          <Text className="text-base font-semibold text-gray-900" style={{fontFamily:'Inter-SemiBold'}}>AI Tutor Whiteboard</Text>
          <View className="flex-row items-center px-2 py-1 rounded-full" style={{backgroundColor: getPhaseColor(currentPhase)}}>
            {React.createElement(getPhaseIcon(currentPhase), { size: 12, color: 'white', strokeWidth: 2 })}
            <Text className="text-white text-xs font-semibold ml-1" style={{fontFamily:'Inter-SemiBold'}}>{currentPhase.charAt(0).toUpperCase() + currentPhase.slice(1)}</Text>
          </View>
        </View>
        <TouchableOpacity className="p-1" onPress={() => setShowWhiteboard(!showWhiteboard)}>
          {showWhiteboard
            ? <Minimize2 size={16} color="#6b7280" strokeWidth={2} />
            : <Maximize2 size={16} color="#6b7280" strokeWidth={2} />
          }
        </TouchableOpacity>
      </View>
      {showWhiteboard && (
        <>
          <View className="flex-row items-center justify-between px-5 py-3 bg-gray-50 border-b border-gray-200">
            <View className="flex-row items-center space-x-4">
              <TouchableOpacity
                onPress={() => setSelectedTool('pen')}
                className={`p-2 rounded-md border ${selectedTool === 'pen' ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-gray-200'}`}>
                <PenTool size={16} color={selectedTool === 'pen' ? 'white' : '#6b7280'} strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSelectedTool('eraser')}
                className={`p-2 rounded-md border ${selectedTool === 'eraser' ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-gray-200'}`}>
                <Eraser size={16} color={selectedTool === 'eraser' ? 'white' : '#6b7280'} strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSelectedTool('text')}
                className={`p-2 rounded-md border ${selectedTool === 'text' ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-gray-200'}`}>
                <Type size={16} color={selectedTool === 'text' ? 'white' : '#6b7280'} strokeWidth={2} />
              </TouchableOpacity>
            </View>
            <View className="flex-row items-center space-x-1.5">
              {colors.map((color) => (
                <TouchableOpacity
                  key={color}
                  onPress={() => setSelectedColor(color)}
                  className={`w-6 h-6 rounded-full border-2 ${selectedColor === color ? 'border-gray-900 border-4' : 'border-gray-200'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </View>
            <View className="flex-row items-center space-x-4">
              <TouchableOpacity className="p-2 rounded-md bg-white border border-gray-200">
                <RotateCcw size={16} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity className="p-2 rounded-md bg-white border border-gray-200">
                <Save size={16} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>
          <ScrollView className="flex-1 px-5">
            {currentPhase === 'knowledge' && renderKnowledgePhase()}
            {currentPhase === 'practice' && renderPracticePhase()}
            {currentPhase === 'assessment' && renderAssessmentPhase()}
          </ScrollView>
        </>
      )}
    </Animated.View>
  );

  return (
    <SafeAreaView className="flex-1 bg-black">
      {/* Video Area */}
      <Animated.View 
        className="relative" 
        style={{ 
          height: whiteboardAnim.interpolate({ 
            inputRange: [0.3, 1], 
            outputRange: [height * 0.7, height * 0.4] 
          }) 
        }}
      >
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <View className="items-center mb-5">
            <Animated.View style={[{ marginBottom: 16 }, { transform: [{ scale: pulseAnim }] }]}>
              <Text style={{ fontSize: 80 }}>🤖</Text>
            </Animated.View>
            <View className="flex-row items-center bg-white/20 px-4 py-2 rounded-full space-x-2">
              <Text className="text-white text-base font-semibold" style={{fontFamily:'Inter-SemiBold'}}>Professor AI - Spanish Tutor</Text>
              <View className="w-2 h-2 bg-green-500 rounded-full" />
            </View>
          </View>
          {/* Call Status */}
          <View className="absolute top-5 left-5 flex-row items-center bg-black/50 px-3 py-2 rounded-full space-x-2">
            <View className="items-center justify-center">
              <View className="w-2 h-2 bg-red-500 rounded-full" />
            </View>
            <Text className="text-white text-sm font-semibold" style={{fontFamily:'Inter-SemiBold'}}>{formatDuration(callDuration)}</Text>
          </View>
          {/* AI Speaking Indicator */}
          <View className="absolute bottom-5 items-center bg-black/70 px-5 py-3 rounded-full">
            <View className="flex-row items-center mb-2 space-x-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <Animated.View
                  key={i}
                  style={{
                    width: 3, height: 20, borderRadius: 2, backgroundColor: '#10b981',
                    marginHorizontal: 2,
                    transform: [{ scaleY: pulseAnim.interpolate({ inputRange: [1, 1.2], outputRange: [0.3, 1] }) }]
                  }}
                />
              ))}
            </View>
            <Text className="text-white text-xs" style={{fontFamily:'Inter-Medium'}}>Teaching...</Text>
          </View>
        </LinearGradient>
        {/* User Video */}
        <View className="absolute top-5 right-5 w-[100px] h-[130px] rounded-xl overflow-hidden shadow-md">
          <LinearGradient
            colors={isVideoOn ? ['#4f46e5', '#7c3aed'] : ['#374151', '#1f2937']}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            {isVideoOn ?
              <Text className="text-white text-sm font-semibold" style={{fontFamily:'Inter-SemiBold'}}>You</Text>
              :
              <VideoOff size={24} color="white" strokeWidth={2} />
            }
            {isMuted && (
              <View className="absolute top-2 right-2 bg-red-500/90 p-1 rounded-lg">
                <MicOff size={12} color="#ef4444" strokeWidth={2} />
              </View>
            )}
          </LinearGradient>
        </View>
        {/* Controls */}
        <View className="absolute bottom-5 left-5 right-5 flex-row items-center justify-center space-x-6">
          <TouchableOpacity
            className={`bg-white/20 p-3 rounded-full ${isMuted ? 'bg-red-500/80' : ''}`}
            onPress={() => setIsMuted(!isMuted)}
          >
            {isMuted ?
              <MicOff size={20} color="white" strokeWidth={2} />
              :
              <Mic size={20} color="white" strokeWidth={2} />
            }
          </TouchableOpacity>
          <TouchableOpacity
            className={`bg-white/20 p-3 rounded-full ${!isVideoOn ? 'bg-gray-500/80' : ''}`}
            onPress={() => setIsVideoOn(!isVideoOn)}
          >
            {isVideoOn ?
              <Video size={20} color="white" strokeWidth={2} />
              :
              <VideoOff size={20} color="white" strokeWidth={2} />
            }
          </TouchableOpacity>
          <TouchableOpacity className="bg-white/20 p-3 rounded-full">
            <Volume2 size={20} color="white" strokeWidth={2} />
          </TouchableOpacity>
          <TouchableOpacity className="bg-white/20 p-3 rounded-full">
            <Settings size={20} color="white" strokeWidth={2} />
          </TouchableOpacity>
          <TouchableOpacity className="bg-red-500 p-3 rounded-full" onPress={handleEndCall}>
            <PhoneOff size={20} color="white" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </Animated.View>
      {/* Whiteboard */}
      {renderWhiteboard()}
      {/* Bottom Status Bar */}
      <View className="flex-row items-center justify-between px-5 py-3 bg-black/80">
        <View className="flex-1">
          <View className="flex-row items-center space-x-1.5">
            <View className="w-2 h-2 bg-green-500 rounded-full" />
            <Text className="text-xs text-white" style={{fontFamily:'Inter-Medium'}}>Excellent connection</Text>
          </View>
        </View>
        <View className="flex-1 items-end">
          <Text className="text-xs text-white/80" style={{fontFamily:'Inter-Regular'}}>
            Session: {formatDuration(callDuration)} • Phase: {currentPhase}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
