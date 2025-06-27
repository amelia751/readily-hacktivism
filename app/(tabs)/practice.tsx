import { LinearGradient } from 'expo-linear-gradient';
import { Check, Heart, Volume2, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Dimensions, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

interface Exercise {
  id: string;
  type: 'listening' | 'translation' | 'matching' | 'fillBlank' | 'sentenceBuilder';
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
  audioText?: string;
  characterImage?: string;
  pairs?: { left: string; right: string }[];
}

const mockExercises: Exercise[] = [
  {
    id: '1',
    type: 'listening',
    question: 'What do you hear?',
    options: ['gat', 'chat', 'nat', 'pat'],
    correctAnswer: 'chat',
    audioText: 'chat',
    characterImage: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop'
  },
  {
    id: '2',
    type: 'translation',
    question: 'Select the correct translation',
    options: ['et', 'un', 'homme'],
    correctAnswer: 'un',
    audioText: 'un garçon et un chat',
    characterImage: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop'
  },
  {
    id: '3',
    type: 'sentenceBuilder',
    question: 'Translate this sentence',
    options: ['woman', 'I', 'cat', 'and', 'man', 'boy', 'a', 'horse'],
    correctAnswer: ['un', 'garçon', 'et', 'un', 'chat'],
    audioText: 'un garçon et un chat',
    characterImage: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop'
  },
  {
    id: '4',
    type: 'matching',
    question: 'Tap the matching pairs',
    pairs: [
      { left: 'man', right: 'homme' },
      { left: 'cat', right: 'chat' },
      { left: 'boy', right: 'garçon' },
      { left: 'and', right: 'et' }
    ],
    correctAnswer: 'pairs',
    characterImage: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop'
  },
  {
    id: '5',
    type: 'fillBlank',
    question: 'Complete the sentence',
    options: ['un', 'et', 'garçon'],
    correctAnswer: 'un',
    audioText: 'un homme et un chat',
    characterImage: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop'
  }
];

export default function PracticeScreen() {
  const [currentExercise, setCurrentExercise] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [hearts, setHearts] = useState(5);
  const [streak, setStreak] = useState(8);
  const [completedExercises, setCompletedExercises] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [selectedPairs, setSelectedPairs] = useState<string[]>([]);

  // Animations
  const progressAnim = useRef(new Animated.Value(0)).current;
  const heartAnim = useRef(new Animated.Value(1)).current;
  const characterAnim = useRef(new Animated.Value(0)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;
  const celebrationAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate progress bar
    Animated.timing(progressAnim, {
      toValue: (currentExercise / mockExercises.length) * 100,
      duration: 500,
      useNativeDriver: false,
    }).start();

    // Character entrance animation
    Animated.sequence([
      Animated.timing(characterAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentExercise]);

  useEffect(() => {
    if (showResult) {
      Animated.timing(resultAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      if (isCorrect) {
        // Celebration animation
        Animated.sequence([
          Animated.timing(celebrationAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(celebrationAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]).start();
      }
    } else {
      resultAnim.setValue(0);
    }
  }, [showResult]);

  const exercise = mockExercises[currentExercise];
  const progress = ((currentExercise + 1) / mockExercises.length) * 100;

  const checkAnswer = () => {
    if (!selectedAnswer && selectedAnswers.length === 0 && matchedPairs.length === 0) return;

    let correct = false;

    switch (exercise.type) {
      case 'listening':
      case 'translation':
        correct = selectedAnswer === exercise.correctAnswer;
        break;
      case 'sentenceBuilder':
        correct = JSON.stringify(selectedAnswers) === JSON.stringify(exercise.correctAnswer);
        break;
      case 'matching':
        correct = matchedPairs.length === exercise.pairs?.length;
        break;
      case 'fillBlank':
        correct = selectedAnswer === exercise.correctAnswer;
        break;
    }

    setIsCorrect(correct);
    setShowResult(true);

    if (correct) {
      setStreak(prev => prev + 1);
    } else {
      // Heart animation for wrong answer
      Animated.sequence([
        Animated.timing(heartAnim, {
          toValue: 0.8,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(heartAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
      setHearts(prev => Math.max(0, prev - 1));
    }
  };

  const nextExercise = () => {
    if (currentExercise < mockExercises.length - 1) {
      setCurrentExercise(prev => prev + 1);
      setCompletedExercises(prev => prev + 1);
      resetExercise();
    } else {
      // Lesson complete
      Alert.alert('🎉 Lesson Complete!', 'Great job! You completed all exercises.');
      resetLesson();
    }
  };

  const resetExercise = () => {
    setSelectedAnswer(null);
    setSelectedAnswers([]);
    setMatchedPairs([]);
    setSelectedPairs([]);
    setIsCorrect(null);
    setShowResult(false);
    characterAnim.setValue(0);
  };

  const resetLesson = () => {
    setCurrentExercise(0);
    setCompletedExercises(0);
    resetExercise();
  };

  const handleOptionPress = (option: string) => {
    if (showResult) return;

    if (exercise.type === 'sentenceBuilder') {
      setSelectedAnswers(prev => [...prev, option]);
    } else {
      setSelectedAnswer(option);
    }
  };

  const handlePairPress = (item: string) => {
    if (showResult) return;

    if (selectedPairs.includes(item)) {
      setSelectedPairs(prev => prev.filter(p => p !== item));
      return;
    }

    const newSelected = [...selectedPairs, item];
    setSelectedPairs(newSelected);

    if (newSelected.length === 2) {
      const [first, second] = newSelected;
      const pair = exercise.pairs?.find(p => 
        (p.left === first && p.right === second) || 
        (p.left === second && p.right === first)
      );

      if (pair) {
        setMatchedPairs(prev => [...prev, first, second]);
      }
      setSelectedPairs([]);
    }
  };

  const removeFromSentence = (index: number) => {
    if (showResult) return;
    setSelectedAnswers(prev => prev.filter((_, i) => i !== index));
  };

  const renderListeningExercise = () => (
    <View style={styles.exerciseContainer}>
      <Text style={styles.questionText}>{exercise.question}</Text>
      
      {/* Audio Button */}
      <TouchableOpacity style={styles.audioButton}>
        <LinearGradient
          colors={['#4FC3F7', '#29B6F6']}
          style={styles.audioGradient}
        >
          <Volume2 size={32} color="white" strokeWidth={2} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Options Grid */}
      <View style={styles.optionsGrid}>
        {exercise.options?.map((option, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.optionCard,
              selectedAnswer === option && styles.selectedOption,
              showResult && selectedAnswer === option && (isCorrect ? styles.correctOption : styles.wrongOption)
            ]}
            onPress={() => handleOptionPress(option)}
            disabled={showResult}
          >
            <Text style={[
              styles.optionText,
              selectedAnswer === option && styles.selectedOptionText
            ]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.cantListenButton}>
        <Text style={styles.cantListenText}>CAN'T LISTEN NOW</Text>
      </TouchableOpacity>
    </View>
  );

  const renderTranslationExercise = () => (
    <View style={styles.exerciseContainer}>
      <Text style={styles.questionText}>{exercise.question}</Text>
      
      {/* Character */}
      <Animated.View 
        style={[
          styles.characterContainer,
          {
            opacity: characterAnim,
            transform: [{
              translateY: characterAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              })
            }]
          }
        ]}
      >
        <View style={styles.characterCard}>
          <Image 
            source={{ uri: exercise.characterImage }} 
            style={styles.characterImage}
          />
          <View style={styles.speechBubble}>
            <Text style={styles.speechText}>a</Text>
          </View>
        </View>
      </Animated.View>

      {/* Options */}
      <View style={styles.translationOptions}>
        {exercise.options?.map((option, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.translationCard,
              selectedAnswer === option && styles.selectedTranslation,
              showResult && selectedAnswer === option && (isCorrect ? styles.correctTranslation : styles.wrongTranslation)
            ]}
            onPress={() => handleOptionPress(option)}
            disabled={showResult}
          >
            <Text style={[
              styles.translationText,
              selectedAnswer === option && styles.selectedTranslationText
            ]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderSentenceBuilderExercise = () => (
    <View style={styles.exerciseContainer}>
      <Text style={styles.questionText}>{exercise.question}</Text>
      
      {/* Character */}
      <Animated.View style={[styles.characterContainer, { opacity: characterAnim }]}>
        <Image 
          source={{ uri: exercise.characterImage }} 
          style={styles.characterImage}
        />
        <View style={styles.speechBubble}>
          <Text style={styles.speechText}>{exercise.audioText}</Text>
          <TouchableOpacity style={styles.speechAudio}>
            <Volume2 size={16} color="#4FC3F7" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Sentence Building Area */}
      <View style={styles.sentenceBuilder}>
        <View style={styles.builtSentence}>
          {selectedAnswers.map((word, index) => (
            <TouchableOpacity
              key={index}
              style={styles.sentenceWord}
              onPress={() => removeFromSentence(index)}
            >
              <Text style={styles.sentenceWordText}>{word}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Word Bank */}
      <View style={styles.wordBank}>
        {exercise.options?.filter(option => !selectedAnswers.includes(option)).map((option, index) => (
          <TouchableOpacity
            key={index}
            style={styles.wordBankItem}
            onPress={() => handleOptionPress(option)}
            disabled={showResult}
          >
            <Text style={styles.wordBankText}>{option}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderMatchingExercise = () => (
    <View style={styles.exerciseContainer}>
      <Text style={styles.questionText}>{exercise.question}</Text>
      
      <View style={styles.matchingGrid}>
        <View style={styles.matchingColumn}>
          {exercise.pairs?.map((pair, index) => (
            <TouchableOpacity
              key={`left-${index}`}
              style={[
                styles.matchingCard,
                selectedPairs.includes(pair.left) && styles.selectedMatching,
                matchedPairs.includes(pair.left) && styles.matchedCard
              ]}
              onPress={() => handlePairPress(pair.left)}
              disabled={matchedPairs.includes(pair.left)}
            >
              <Text style={[
                styles.matchingText,
                matchedPairs.includes(pair.left) && styles.matchedText
              ]}>
                {pair.left}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <View style={styles.matchingColumn}>
          {exercise.pairs?.map((pair, index) => (
            <TouchableOpacity
              key={`right-${index}`}
              style={[
                styles.matchingCard,
                selectedPairs.includes(pair.right) && styles.selectedMatching,
                matchedPairs.includes(pair.right) && styles.matchedCard
              ]}
              onPress={() => handlePairPress(pair.right)}
              disabled={matchedPairs.includes(pair.right)}
            >
              <Text style={[
                styles.matchingText,
                matchedPairs.includes(pair.right) && styles.matchedText
              ]}>
                {pair.right}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderFillBlankExercise = () => (
    <View style={styles.exerciseContainer}>
      <Text style={styles.questionText}>{exercise.question}</Text>
      
      {/* Character */}
      <Animated.View style={[styles.characterContainer, { opacity: characterAnim }]}>
        <Image 
          source={{ uri: exercise.characterImage }} 
          style={styles.characterImage}
        />
      </Animated.View>

      {/* Sentence with blank */}
      <View style={styles.fillBlankSentence}>
        <Text style={styles.fillBlankText}>
          <Text style={styles.blankSpace}>_______</Text> et un chat
        </Text>
      </View>

      {/* Options */}
      <View style={styles.fillBlankOptions}>
        {exercise.options?.map((option, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.fillBlankCard,
              selectedAnswer === option && styles.selectedFillBlank
            ]}
            onPress={() => handleOptionPress(option)}
            disabled={showResult}
          >
            <Text style={[
              styles.fillBlankOptionText,
              selectedAnswer === option && styles.selectedFillBlankText
            ]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderExercise = () => {
    switch (exercise.type) {
      case 'listening':
        return renderListeningExercise();
      case 'translation':
        return renderTranslationExercise();
      case 'sentenceBuilder':
        return renderSentenceBuilderExercise();
      case 'matching':
        return renderMatchingExercise();
      case 'fillBlank':
        return renderFillBlankExercise();
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton}>
          <X size={24} color="#6b7280" strokeWidth={2} />
        </TouchableOpacity>
        
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <Animated.View 
              style={[
                styles.progressFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                    extrapolate: 'clamp',
                  }),
                }
              ]}
            />
          </View>
        </View>

        <Animated.View style={[styles.heartsContainer, { transform: [{ scale: heartAnim }] }]}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Heart
              key={index}
              size={20}
              color={index < hearts ? "#ef4444" : "#e5e7eb"}
              fill={index < hearts ? "#ef4444" : "#e5e7eb"}
              strokeWidth={2}
            />
          ))}
        </Animated.View>
      </View>

      {/* Streak Indicator */}
      {streak > 0 && (
        <View style={styles.streakContainer}>
          <Text style={styles.streakText}>{streak} IN A ROW</Text>
        </View>
      )}

      {/* Exercise Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderExercise()}
      </ScrollView>

      {/* Result Feedback */}
      {showResult && (
        <Animated.View 
          style={[
            styles.resultContainer,
            {
              opacity: resultAnim,
              transform: [{
                translateY: resultAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [100, 0],
                })
              }]
            }
          ]}
        >
          <LinearGradient
            colors={isCorrect ? ['#4CAF50', '#66BB6A'] : ['#F44336', '#EF5350']}
            style={styles.resultGradient}
          >
            <View style={styles.resultContent}>
              <View style={styles.resultHeader}>
                {isCorrect ? (
                  <Check size={24} color="white" strokeWidth={2} />
                ) : (
                  <X size={24} color="white" strokeWidth={2} />
                )}
                <Text style={styles.resultTitle}>
                  {isCorrect ? 'Great job!' : 'Oops, that\'s not correct'}
                </Text>
              </View>
              
              {!isCorrect && (
                <Text style={styles.resultSubtitle}>Give it another try.</Text>
              )}

              {isCorrect && exercise.explanation && (
                <View style={styles.explanationContainer}>
                  <Text style={styles.explanationLabel}>Meaning:</Text>
                  <Text style={styles.explanationText}>{exercise.explanation}</Text>
                </View>
              )}
            </View>
          </LinearGradient>
        </Animated.View>
      )}

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        {!showResult ? (
          <TouchableOpacity
            style={[
              styles.checkButton,
              (!selectedAnswer && selectedAnswers.length === 0 && matchedPairs.length === 0) && styles.disabledButton
            ]}
            onPress={checkAnswer}
            disabled={!selectedAnswer && selectedAnswers.length === 0 && matchedPairs.length === 0}
          >
            <LinearGradient
              colors={
                (selectedAnswer || selectedAnswers.length > 0 || matchedPairs.length > 0)
                  ? ['#4CAF50', '#66BB6A']
                  : ['#e5e7eb', '#e5e7eb']
              }
              style={styles.checkButtonGradient}
            >
              <Text style={[
                styles.checkButtonText,
                (!selectedAnswer && selectedAnswers.length === 0 && matchedPairs.length === 0) && styles.disabledButtonText
              ]}>
                {exercise.type === 'matching' ? 'CONTINUE' : 'CHECK'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.continueButton} onPress={nextExercise}>
            <LinearGradient
              colors={['#4CAF50', '#66BB6A']}
              style={styles.continueButtonGradient}
            >
              <Text style={styles.continueButtonText}>CONTINUE</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>

      {/* Celebration Particles */}
      {isCorrect && (
        <Animated.View 
          style={[
            styles.celebrationContainer,
            {
              opacity: celebrationAnim,
              transform: [{
                scale: celebrationAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1.2],
                })
              }]
            }
          ]}
          pointerEvents="none"
        >
          <Text style={styles.celebrationEmoji}>✨</Text>
          <Text style={styles.celebrationEmoji}>🎉</Text>
          <Text style={styles.celebrationEmoji}>⭐</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
  },
  closeButton: {
    marginRight: 16,
  },
  progressContainer: {
    flex: 1,
    marginRight: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  heartsContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  streakContainer: {
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: '#FFF3E0',
  },
  streakText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FF9800',
    fontFamily: 'Inter-Bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  exerciseContainer: {
    flex: 1,
    paddingVertical: 20,
    alignItems: 'center',
  },
  questionText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 32,
    fontFamily: 'Inter-Bold',
  },
  audioButton: {
    marginBottom: 40,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  audioGradient: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
    marginBottom: 40,
  },
  optionCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 16,
    minWidth: 120,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedOption: {
    borderColor: '#4FC3F7',
    backgroundColor: '#E3F2FD',
  },
  correctOption: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E8',
  },
  wrongOption: {
    borderColor: '#F44336',
    backgroundColor: '#FFEBEE',
  },
  optionText: {
    fontSize: 18,
    color: '#374151',
    fontFamily: 'Inter-Medium',
  },
  selectedOptionText: {
    color: '#1976D2',
    fontWeight: '600',
  },
  cantListenButton: {
    paddingVertical: 12,
  },
  cantListenText: {
    fontSize: 14,
    color: '#9ca3af',
    fontFamily: 'Inter-Medium',
    letterSpacing: 0.5,
  },
  characterContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  characterCard: {
    position: 'relative',
    alignItems: 'center',
  },
  characterImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f3f4f6',
  },
  speechBubble: {
    position: 'absolute',
    top: -20,
    right: -20,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  speechText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    fontFamily: 'Inter-SemiBold',
  },
  speechAudio: {
    padding: 4,
  },
  translationOptions: {
    gap: 16,
    width: '100%',
  },
  translationCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingVertical: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedTranslation: {
    borderColor: '#4FC3F7',
    backgroundColor: '#E3F2FD',
  },
  correctTranslation: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E8',
  },
  wrongTranslation: {
    borderColor: '#F44336',
    backgroundColor: '#FFEBEE',
  },
  translationText: {
    fontSize: 20,
    color: '#374151',
    fontFamily: 'Inter-Medium',
  },
  selectedTranslationText: {
    color: '#1976D2',
    fontWeight: '600',
  },
  sentenceBuilder: {
    marginBottom: 32,
    width: '100%',
  },
  builtSentence: {
    minHeight: 60,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
    padding: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sentenceWord: {
    backgroundColor: '#4FC3F7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  sentenceWordText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  wordBank: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  wordBankItem: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  wordBankText: {
    fontSize: 16,
    color: '#374151',
    fontFamily: 'Inter-Medium',
  },
  matchingGrid: {
    flexDirection: 'row',
    gap: 20,
    width: '100%',
  },
  matchingColumn: {
    flex: 1,
    gap: 12,
  },
  matchingCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedMatching: {
    borderColor: '#4FC3F7',
    backgroundColor: '#E3F2FD',
  },
  matchedCard: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E8',
  },
  matchingText: {
    fontSize: 16,
    color: '#374151',
    fontFamily: 'Inter-Medium',
  },
  matchedText: {
    color: '#2E7D32',
    fontWeight: '600',
  },
  fillBlankSentence: {
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  fillBlankText: {
    fontSize: 24,
    color: '#1f2937',
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
  },
  blankSpace: {
    borderBottomWidth: 2,
    borderBottomColor: '#4FC3F7',
    paddingBottom: 4,
    color: 'transparent',
  },
  fillBlankOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  fillBlankCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedFillBlank: {
    borderColor: '#4FC3F7',
    backgroundColor: '#E3F2FD',
  },
  fillBlankOptionText: {
    fontSize: 18,
    color: '#374151',
    fontFamily: 'Inter-Medium',
  },
  selectedFillBlankText: {
    color: '#1976D2',
    fontWeight: '600',
  },
  resultContainer: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  resultGradient: {
    padding: 20,
  },
  resultContent: {
    alignItems: 'center',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
  },
  resultSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter-Regular',
  },
  explanationContainer: {
    marginTop: 12,
    alignItems: 'center',
  },
  explanationLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 4,
  },
  explanationText: {
    fontSize: 16,
    color: 'white',
    fontFamily: 'Inter-Regular',
  },
  bottomActions: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
  },
  checkButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.5,
  },
  checkButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  checkButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
    letterSpacing: 0.5,
  },
  disabledButtonText: {
    color: '#9ca3af',
  },
  continueButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  continueButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  continueButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
    letterSpacing: 0.5,
  },
  celebrationContainer: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  celebrationEmoji: {
    fontSize: 32,
    position: 'absolute',
  },
});