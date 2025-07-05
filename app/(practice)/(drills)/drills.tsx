import { APPWRITE_USAGE_AUDIO_BUCKET_ID, APPWRITE_VOCAB_AUDIO_BUCKET_ID, getCurrentUser, storage } from '@/lib/appwrite';
import { Course, fetchCourse } from '@/lib/queries';
import { generatePersonalizedDrills, PersonalizedDrill } from '@/utils/personalizedDrills';
import { SmartToken, SmartTokenizedText } from '@/utils/smartToken';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import { router } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, Platform, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// List of common punctuation in many languages
const PUNCTUATION_SET = new Set([
  '.', ',', '!', '?', ';', ':', '…', '—', '-', '–', '(', ')', '[', ']', '{', '}', '"', '\'', '“', '”', '‘', '’', '«', '»', '‹', '›', '„', '‟', '‚', '‛', '。', '，', '！', '？', '；', '：', '、', '《', '》', '〈', '〉', '「', '」', '『', '』', '【', '】', '〜', '·', '•', '‧', '﹏', '﹑', '﹔', '﹕', '﹖', '﹗', '﹙', '﹚', '﹛', '﹜', '﹝', '﹞', '﹟', '﹠', '﹡', '﹢', '﹣', '﹤', '﹥', '﹦', '﹨', '﹩', '﹪', '﹫', '￥', '€', '£', '¥', '₩', '₽', '₺', '₪', '₫', '₴', '₦', '₲', '₵', '₡', '₢', '₠', '₣', '₤', '₧', '₨', '₯', '₰', '₱', '₳', '₴', '₵', '₸', '₺', '₼', '₽', '₾', '₿', '₹', '₠', '₡', '₢', '₣', '₤', '₥', '₦', '₧', '₨', '₩', '₪', '₫', '₭', '₮', '₯', '₰', '₱', '₲', '₳', '₴', '₵', '₸', '₺', '₼', '₽', '₾', '₿', '¡', '¿', '/', '\\', '|', '@', '#', '$', '%', '^', '&', '*', '_', '=', '+', '<', '>', '~', '`'
]);

// Download audio to local cache
async function downloadAudioToLocal(audioId: string, bucketType: 'vocab' | 'usage' = 'vocab'): Promise<string | null> {
  try {
    if (typeof FileSystem.cacheDirectory !== 'string') throw new Error("No cache directory available");
    const localUri = FileSystem.cacheDirectory + `${audioId}.mp3`;
    
    // Use the appropriate bucket based on type
    const bucketId = bucketType === 'usage' ? APPWRITE_USAGE_AUDIO_BUCKET_ID : APPWRITE_VOCAB_AUDIO_BUCKET_ID;
    
    // Check if file exists in Appwrite storage
    await storage.getFile(bucketId, audioId);
    
    // Get file URL and download
    const fileUrl = storage.getFileView(bucketId, audioId).toString();
    await FileSystem.deleteAsync(localUri, { idempotent: true }).catch(() => {});
    const { uri: downloadedUri } = await FileSystem.downloadAsync(fileUrl, localUri);
    
    return downloadedUri;
  } catch (error) {
    console.error('Failed to download audio:', error);
    return null;
  }
}

export default function DrillsScreen() {
  const [currentExercise, setCurrentExercise] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [xp, setXp] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [selectedPairs, setSelectedPairs] = useState<string[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [exercises, setExercises] = useState<PersonalizedDrill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);

  // Audio players for sound effects and listening exercises
  const audioPlayer = useAudioPlayer(audioUri ? { uri: audioUri } : undefined);
  const audioStatus = useAudioPlayerStatus(audioPlayer);
  
  // Separate players for sound effects
  const [correctSoundUri, setCorrectSoundUri] = useState<string | null>(null);
  const [wrongSoundUri, setWrongSoundUri] = useState<string | null>(null);
  const correctSoundPlayer = useAudioPlayer(correctSoundUri ? { uri: correctSoundUri } : undefined);
  const wrongSoundPlayer = useAudioPlayer(wrongSoundUri ? { uri: wrongSoundUri } : undefined);

  // Get course data for language
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course: Course = courseRaw || {};
  const current_learn = course.current_learn || 'zh-CN';
  const current_instruct = course.current_instruct || 'en';

  // Load user ID and generate personalized drills
  useEffect(() => {
    const loadUserAndDrills = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const user = await getCurrentUser();
        if (user?.$id) {
          setUserId(user.$id);
          
          // Generate personalized drills based on user's learning tokens
          console.log('Generating personalized drills for user:', user.$id);
          const personalizedDrills = await generatePersonalizedDrills(
            user.$id,
            current_learn,
            current_instruct,
            10 // Generate 10 drills
          );
          
          if (personalizedDrills.length > 0) {
            setExercises(personalizedDrills);
            console.log(`Loaded ${personalizedDrills.length} personalized drills`);
          } else {
            setError('No learning words found. Start reading content to build your vocabulary!');
          }
        } else {
          setError('Please log in to access personalized drills');
        }
      } catch (error) {
        console.error('Failed to load personalized drills:', error);
        setError('Failed to load your personalized drills. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (current_learn && current_instruct) {
      loadUserAndDrills();
    }
  }, [current_learn, current_instruct]);

  // Load audio when exercise changes
  useEffect(() => {
    const loadAudioForCurrentExercise = async () => {
      if (exercises.length === 0) return;
      
      const exercise = exercises[currentExercise];
      if ((exercise?.type === 'listening' || exercise?.type === 'sentenceBuilder' || exercise?.type === 'translation') && exercise.audioUrl) {
        setAudioLoading(true);
        // For sentence builder drills, use usage bucket; for others use vocab bucket
        const bucketType = exercise.type === 'sentenceBuilder' ? 'usage' : 'vocab';
        const downloadedUri = await downloadAudioToLocal(exercise.audioUrl, bucketType);
        setAudioUri(downloadedUri);
        setAudioLoading(false);
      } else {
        setAudioUri(null);
      }
    };

    loadAudioForCurrentExercise();
  }, [currentExercise, exercises]);

  // Animations
  const progressAnim = useRef(new Animated.Value(0)).current;
  const characterAnim = useRef(new Animated.Value(0)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;
  const feedbackAnim = useRef(new Animated.Value(0)).current;
  const completionAnim = useRef(new Animated.Value(0)).current;

  // Sound effects using expo-audio
  const playCorrectSound = async () => {
    try {
      // Set correct sound URI and play
      const soundUri = 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg';
      setCorrectSoundUri(soundUri);
      
      // Small delay to ensure player is ready
      setTimeout(async () => {
        try {
          await correctSoundPlayer.replace({ uri: soundUri });
          await correctSoundPlayer.play();
        } catch (error) {
          console.log('Could not play correct sound:', error);
        }
      }, 100);
    } catch (error) {
      console.log('Could not play correct sound:', error);
    }
  };

  const playWrongSound = async () => {
    try {
      // Set wrong sound URI and play
      const soundUri = 'https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg';
      setWrongSoundUri(soundUri);
      
      // Small delay to ensure player is ready
      setTimeout(async () => {
        try {
          await wrongSoundPlayer.replace({ uri: soundUri });
          await wrongSoundPlayer.play();
        } catch (error) {
          console.log('Could not play wrong sound:', error);
        }
      }, 100);
    } catch (error) {
      console.log('Could not play wrong sound:', error);
    }
  };

  // Audio playback for listening exercises
  const playListeningAudio = async () => {
    if (audioUri && audioStatus?.isLoaded) {
      await audioPlayer.seekTo(0);
      await audioPlayer.play();
    } else if (audioUri) {
      await audioPlayer.play();
    } else if (!audioLoading) {
      // Try to reload audio
      const exercise = exercises[currentExercise];
      if (exercise?.audioUrl) {
        setAudioLoading(true);
        // For sentence builder drills, use usage bucket; for others use vocab bucket
        const bucketType = exercise.type === 'sentenceBuilder' ? 'usage' : 'vocab';
        const downloadedUri = await downloadAudioToLocal(exercise.audioUrl, bucketType);
        setAudioUri(downloadedUri);
        setAudioLoading(false);
      }
    }
  };

  useEffect(() => {
    if (exercises.length === 0) return;
    
    // Animate progress bar
    Animated.timing(progressAnim, {
      toValue: ((currentExercise + 1) / exercises.length) * 100,
      duration: 600,
      useNativeDriver: false,
    }).start();

    // Character entrance animation
    Animated.sequence([
      Animated.timing(characterAnim, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }),
      Animated.spring(characterAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentExercise, exercises.length]);

  useEffect(() => {
    if (showResult) {
      Animated.spring(resultAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();
    } else {
      resultAnim.setValue(0);
    }
  }, [showResult]);

  // Show loading state
  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
        <View className="flex-row items-center px-5 py-4 bg-white gap-4">
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/practice')}
            className="bg-white rounded-full p-2 border border-gray-200 shadow-sm items-center justify-center"
            style={{
              shadowColor: '#000',
              shadowOpacity: 0.06,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text className="text-base font-bold font-inter-bold">Personalized Drills</Text>
        </View>
        
        <View className="flex-1 justify-center items-center">
          <LottieView
            source={require('@/assets/lottie/shopping-fun.json')}
            autoPlay
            loop
            style={{ width: 200, height: 200 }}
          />
          <Text className="text-base font-bold font-inter-bold mt-4">Generating your custom drills...</Text>
          <Text className="text-sm font-inter-regular">Based on your learning progress</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Show error state
  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
        <View className="flex-row items-center px-5 py-4 bg-white gap-4">
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/practice')}
            className="bg-white rounded-full p-2 border border-gray-200 shadow-sm items-center justify-center"
            style={{
              shadowColor: '#000',
              shadowOpacity: 0.06,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text className="text-base font-bold font-inter-bold">Personalized Drills</Text>
        </View>
        
        <View className="flex-1 justify-center items-center">
          <Text className="text-base font-inter-regular text-gray-500 text-center mb-4">
            {error}
          </Text>
          <TouchableOpacity 
            className="bg-indigo-600 rounded-xl px-4 py-2"
            onPress={() => {
              setError(null);
              setLoading(true);
              // Trigger reload
              const loadUserAndDrills = async () => {
                try {
                  const user = await getCurrentUser();
                  if (user?.$id) {
                    setUserId(user.$id);
                    const personalizedDrills = await generatePersonalizedDrills(
                      user.$id,
                      current_learn,
                      current_instruct,
                      10
                    );
                    
                    if (personalizedDrills.length > 0) {
                      setExercises(personalizedDrills);
    } else {
                      setError('No learning words found. Start reading content to build your vocabulary!');
                    }
                  } else {
                    setError('Please log in to access personalized drills');
                  }
                } catch (error) {
                  setError('Failed to load your personalized drills. Please try again.');
                } finally {
                  setLoading(false);
    }
              };
              loadUserAndDrills();
            }}
          >
            <Text className="text-base font-bold font-inter-bold text-white">Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const exercise = exercises[currentExercise];
  if (!exercise) return null;

  const progress = ((currentExercise + 1) / exercises.length) * 100;

  const checkAnswer = () => {
    if (!selectedAnswer && selectedAnswers.length === 0 && matchedPairs.length === 0) return;

    let correct = false;

    switch (exercise.type) {
      case 'listening':
      case 'translation':
      case 'fillBlank':
        correct = selectedAnswer === exercise.correctAnswer;
        break;
      case 'sentenceBuilder':
        const userSentence = selectedAnswers.join(' ').trim();
        const correctSentence = Array.isArray(exercise.correctAnswer) 
          ? exercise.correctAnswer.join(' ').trim()
          : exercise.correctAnswer.toString().trim();
        
        console.log('Sentence Builder Check:');
        console.log('User sentence:', userSentence);
        console.log('Correct sentence:', correctSentence);
        console.log('Selected answers:', selectedAnswers);
        console.log('Correct answer:', exercise.correctAnswer);
        
        correct = userSentence === correctSentence;
        break;
      case 'matching':
        correct = matchedPairs.length === (exercise.pairs?.length || 0) * 2;
        break;
    }

    setIsCorrect(correct);
    setShowResult(true);

    // Play sound effect (but not for matching since it plays sounds on each match)
    if (correct) {
      setXp(prev => prev + 15);
      if (exercise.type !== 'matching') {
        playCorrectSound();
      }
    } else {
      if (exercise.type !== 'matching') {
        playWrongSound();
      }
    }
  };

  const nextExercise = () => {
    if (currentExercise < exercises.length - 1) {
      setCurrentExercise(prev => prev + 1);
      resetExercise();
    } else {
      // Lesson complete - show completion screen
      setIsComplete(true);
      Animated.spring(completionAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();
    }
  };

  const resetExercise = () => {
    setSelectedAnswer(null);
    setSelectedAnswers([]);
    setMatchedPairs([]);
    setSelectedPairs([]);
    setIsCorrect(null);
    setShowResult(false);
  };

  const resetLesson = () => {
    setCurrentExercise(0);
    setIsComplete(false);
    setXp(0);
    completionAnim.setValue(0);
    resetExercise();
  };

  const handleOptionPress = (option: string) => {
    setSelectedAnswer(option);
  };

  const handlePairPress = (item: string) => {
    if (matchedPairs.includes(item)) return;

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
        const newMatchedPairs = [...matchedPairs, first, second];
        setMatchedPairs(newMatchedPairs);
        playCorrectSound();
      } else {
        playWrongSound();
      }
      
      // Clear selection after a short delay
      setTimeout(() => {
        setSelectedPairs([]);
      }, 500);
    }
  };

  const addToSentence = (word: string) => {
    setSelectedAnswers(prev => [...prev, word]);
  };

  const removeFromSentence = (index: number) => {
    setSelectedAnswers(prev => prev.filter((_, i) => i !== index));
  };

  const handleBackPress = () => {
    router.push('/(tabs)/practice');
  };

  const renderCharacter = () => (
    <View className="mb-8">
      <View className="w-32 h-32 bg-slate-50 rounded-full items-center justify-center relative">
        <Image 
          source={require('@/assets/images/interactive-chat.png')} 
          className="w-20 h-20"
        />
      </View>
    </View>
  );

  const renderListeningExercise = () => (
    <View className="flex-1 items-center pt-5">
      {renderCharacter()}
      
      <View className="items-center justify-center py-8 px-5">
        <TouchableOpacity 
          className={`w-20 h-20 rounded-full border-2 items-center justify-center mb-4 ${
            audioStatus?.playing ? 'bg-violet-100 border-indigo-600' : 'bg-slate-50 border-slate-300'
          }`}
          onPress={playListeningAudio}
          disabled={audioLoading}
        >
          {audioLoading ? (
            <Ionicons name="hourglass" size={32} color="#6b7280" />
          ) : (
            <Ionicons 
              name={audioStatus?.playing ? "pause" : "play"} 
              size={32} 
              color={audioUri ? "#4f46e5" : "#6b7280"} 
            />
          )}
      </TouchableOpacity>
        <Text className="text-sm text-gray-500 font-inter-regular text-center">
          {audioLoading ? "Loading audio..." : "Tap to listen"}
        </Text>
      </View>
      
      <Text className="text-xl font-bold text-slate-800 font-inter-bold text-center mb-8 leading-7">
        {exercise.question}
      </Text>
      
      <View className="w-full gap-3">
        {exercise.options?.map((option, index) => (
          <TouchableOpacity
            key={index}
            className={`bg-white py-4 px-5 rounded-xl border-2 ${
              showResult && option === exercise.correctAnswer
                ? 'bg-emerald-100 border-emerald-500'
                : showResult && selectedAnswer === option && selectedAnswer !== exercise.correctAnswer
                ? 'bg-red-100 border-red-500'
                : selectedAnswer === option && !showResult
                ? 'bg-violet-100 border-indigo-600'
                : 'border-gray-200'
            }`}
            onPress={() => handleOptionPress(option)}
            disabled={showResult}
          >
            <Text className={`text-base font-inter-medium text-center ${
              showResult && option === exercise.correctAnswer
                ? 'text-emerald-500 font-bold'
                : showResult && selectedAnswer === option && selectedAnswer !== exercise.correctAnswer
                ? 'text-red-500 font-bold'
                : selectedAnswer === option && !showResult
                ? 'text-indigo-600 font-bold'
                : 'text-slate-800'
            }`}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderTranslationExercise = () => (
    <View className="flex-1 items-center pt-5">
      {renderCharacter()}
      
      <TouchableOpacity 
        className="p-2 mr-2 rounded-lg bg-violet-100 border border-indigo-600 mb-4"
        onPress={() => playListeningAudio()}
        disabled={audioLoading}
      >
        {audioLoading ? (
          <Ionicons name="hourglass" size={20} color="#6b7280" />
        ) : (
          <Ionicons 
            name={audioStatus?.playing ? "pause" : "volume-high"} 
            size={20} 
            color={audioUri ? "#4f46e5" : "#6b7280"} 
          />
        )}
      </TouchableOpacity>
      
      <Text className="text-xl font-bold text-slate-800 font-inter-bold text-center mb-8 leading-7">
        {exercise.question}
      </Text>
      
      <View className="w-full gap-3">
        {exercise.options?.map((option, index) => (
          <TouchableOpacity
            key={index}
            className={`bg-white py-4 px-5 rounded-xl border-2 ${
              showResult && option === exercise.correctAnswer
                ? 'bg-emerald-100 border-emerald-500'
                : showResult && selectedAnswer === option && selectedAnswer !== exercise.correctAnswer
                ? 'bg-red-100 border-red-500'
                : selectedAnswer === option && !showResult
                ? 'bg-violet-100 border-indigo-600'
                : 'border-gray-200'
            }`}
            onPress={() => handleOptionPress(option)}
            disabled={showResult}
          >
            {userId ? (
              <SmartTokenizedText
                text={option}
                userId={userId}
                languageCode={current_learn}
                fontSize={16}
                fontFamily="Inter-Medium"
                textStyle={[
                  { textAlign: 'center' },
                  showResult && option === exercise.correctAnswer && { color: '#10b981', fontWeight: 'bold' },
                  showResult && selectedAnswer === option && selectedAnswer !== exercise.correctAnswer && { color: '#ef4444', fontWeight: 'bold' },
                  selectedAnswer === option && !showResult && { color: '#4f46e5', fontWeight: 'bold' },
                ]}
                containerStyle={{ alignItems: 'center' }}
              />
            ) : (
              <Text className={`text-base font-inter-medium text-center ${
                showResult && option === exercise.correctAnswer
                  ? 'text-emerald-500 font-bold'
                  : showResult && selectedAnswer === option && selectedAnswer !== exercise.correctAnswer
                  ? 'text-red-500 font-bold'
                  : selectedAnswer === option && !showResult
                  ? 'text-indigo-600 font-bold'
                  : 'text-slate-800'
              }`}>
              {option}
            </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderSentenceBuilderExercise = () => (
    <View className="flex-1 items-center pt-5">
      {renderCharacter()}
      
      <View className="flex-row items-center bg-white px-4 py-3 rounded-xl mb-4 gap-2 border border-gray-200">
        <TouchableOpacity 
          className="p-2 mr-2 rounded-lg bg-violet-100 border border-indigo-600 mb-6"
          onPress={() => playListeningAudio()}
          disabled={audioLoading}
        >
          {audioLoading ? (
            <Ionicons name="hourglass" size={20} color="#6b7280" />
          ) : (
            <Ionicons 
              name={audioStatus?.playing ? "pause" : "volume-high"} 
              size={20} 
              color={audioUri ? "#4f46e5" : "#6b7280"} 
            />
          )}
        </TouchableOpacity>
        <Text className="text-lg text-slate-800 font-inter-medium text-center">
          {exercise.question}
        </Text>
      </View>
      
      <View className="w-full gap-6">
        <View className="flex-row flex-wrap gap-2 min-h-[60px] bg-white rounded-xl p-4 border-2 border-gray-200 border-dashed">
          {selectedAnswers.map((word, index) => (
            <TouchableOpacity
              key={index}
              className="bg-indigo-600 px-3 py-2 rounded-lg"
              onPress={() => removeFromSentence(index)}
            >
              <Text className="text-white text-base font-inter-medium">{word}</Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <View className="flex-row flex-wrap gap-2">
          {exercise.options?.map((word, index) => {
            const isUsed = selectedAnswers.includes(word);
            return (
              <TouchableOpacity
                key={index}
                className={`bg-white px-4 py-3 rounded-lg border-2 border-gray-200 ${
                  isUsed ? 'opacity-30' : ''
                }`}
                onPress={() => !isUsed && addToSentence(word)}
                disabled={isUsed}
              >
                <Text className={`text-base font-inter-medium ${
                  isUsed ? 'text-gray-400' : 'text-slate-800'
                }`}>
                  {word}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );

  const renderMatchingExercise = () => (
    <View className="flex-1 items-center pt-5">
      {renderCharacter()}
      
      <Text className="text-xl font-bold text-slate-800 font-inter-bold text-center mb-8 leading-7">
        {exercise.question}
      </Text>
      
      <View className="flex-row gap-4 w-full">
        <View className="flex-1 gap-3">
          {exercise.leftItems?.map((leftItem, index) => {
            const isMatched = matchedPairs.includes(leftItem);
            const isSelected = selectedPairs.includes(leftItem);
            
            return (
            <TouchableOpacity
              key={`left-${index}`}
              className={`bg-white py-4 px-3 rounded-xl border-2 items-center ${
                isSelected 
                  ? 'bg-purple-100 border-purple-600' 
                  : isMatched 
                  ? 'bg-gray-100 border-gray-300' 
                  : 'border-gray-200'
              }`}
              onPress={() => !isMatched && handlePairPress(leftItem)}
              disabled={isMatched}
            >
              <Text className={`text-base font-inter-medium text-center ${
                isSelected 
                  ? 'text-purple-600 font-bold' 
                  : isMatched 
                  ? 'text-gray-400' 
                  : 'text-slate-800'
              }`}>
                {leftItem}
              </Text>
            </TouchableOpacity>
            );
          })}
        </View>
        
        <View className="flex-1 gap-3">
          {exercise.rightItems?.map((rightItem, index) => {
            const isMatched = matchedPairs.includes(rightItem);
            const isSelected = selectedPairs.includes(rightItem);
            
            return (
            <TouchableOpacity
              key={`right-${index}`}
              className={`bg-white py-4 px-3 rounded-xl border-2 items-center ${
                isSelected 
                  ? 'bg-purple-100 border-purple-600' 
                  : isMatched 
                  ? 'bg-gray-100 border-gray-300' 
                  : 'border-gray-200'
              }`}
              onPress={() => !isMatched && handlePairPress(rightItem)}
              disabled={isMatched}
            >
              <Text className={`text-base font-inter-medium text-center ${
                isSelected 
                  ? 'text-purple-600 font-bold' 
                  : isMatched 
                  ? 'text-gray-400' 
                  : 'text-slate-800'
              }`}>
                {rightItem}
              </Text>
            </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );

  const renderFillBlankExercise = () => {
    const words = exercise.sentence?.split(' ') || [];
    
    return (
      <View className="flex-1 items-center pt-5">
        {renderCharacter()}
        
        <Text className="text-xl font-bold text-slate-800 font-inter-bold text-center mb-8 leading-7">
          {exercise.question}
        </Text>
        
        <View className="flex-row flex-wrap gap-2 mb-8 items-center justify-center">
          {words.map((word, index) => (
            <View key={index} className="mx-0.5">
              {word === '___' ? (
                <View className="bg-white border-b-4 border-indigo-600 px-3 py-1 min-w-[60px] items-center">
                  <Text className="text-lg text-indigo-600 font-inter-bold">
                    {selectedAnswer || '___'}
                  </Text>
                </View>
              ) : userId ? (
                // Custom tokenized text that makes punctuation non-clickable
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline' }}>
                  {(() => {
                    // Tokenize the text
                    const tokens = [];
                    let currentToken = '';
                    
                    for (let i = 0; i < word.length; i++) {
                      const char = word[i];
                      if (PUNCTUATION_SET.has(char)) {
                        if (currentToken) {
                          tokens.push({ text: currentToken, isPunctuation: false });
                          currentToken = '';
                        }
                        tokens.push({ text: char, isPunctuation: true });
                      } else if (char === ' ') {
                        if (currentToken) {
                          tokens.push({ text: currentToken, isPunctuation: false });
                          currentToken = '';
                        }
                        tokens.push({ text: char, isPunctuation: true });
                      } else {
                        currentToken += char;
                      }
                    }
                    
                    if (currentToken) {
                      tokens.push({ text: currentToken, isPunctuation: false });
                    }
                    
                    return tokens.map((token, tokenIndex) => 
                      token.isPunctuation ? (
                        // Render punctuation as plain text
                        <Text 
                          key={tokenIndex}
                          style={{
                            fontSize: 18,
                            fontFamily: 'Inter-Medium',
                            color: '#1e293b',
                            backgroundColor: '#ffffff',
                            borderBottomWidth: 1,
                            borderBottomColor: '#d1d5db',
                            paddingHorizontal: 2,
                          }}
                        >
                          {token.text}
                        </Text>
                      ) : (
                        // Render language words as clickable SmartToken
                        <SmartToken
                          key={tokenIndex}
                          token={token.text}
                          userId={userId}
                          languageCode={current_learn}
                          fontSize={18}
                          fontFamily="Inter-Medium"
                          textStyle={{
                            backgroundColor: '#ffffff',
                            borderBottomWidth: 1,
                            borderBottomColor: '#d1d5db',
                            paddingHorizontal: 2,
                          }}
                        />
                      )
                    );
                  })()}
                </View>
              ) : (
                <Text className="text-lg text-slate-800 font-inter-medium text-center flex-1">
                  {word}
                </Text>
              )}
            </View>
          ))}
        </View>
        
        <View className="w-full gap-3">
          {exercise.options?.map((option, index) => (
            <TouchableOpacity
              key={index}
              className={`bg-white py-4 px-5 rounded-xl border-2 ${
                showResult && option === exercise.correctAnswer
                  ? 'bg-emerald-100 border-emerald-500'
                  : showResult && selectedAnswer === option && selectedAnswer !== exercise.correctAnswer
                  ? 'bg-red-100 border-red-500'
                  : selectedAnswer === option && !showResult
                  ? 'bg-violet-100 border-indigo-600'
                  : 'border-gray-200'
              }`}
              onPress={() => handleOptionPress(option)}
              disabled={showResult}
            >
              <Text className={`text-base font-inter-medium text-center ${
                showResult && option === exercise.correctAnswer
                  ? 'text-emerald-500 font-bold'
                  : showResult && selectedAnswer === option && selectedAnswer !== exercise.correctAnswer
                  ? 'text-red-500 font-bold'
                  : selectedAnswer === option && !showResult
                  ? 'text-indigo-600 font-bold'
                  : 'text-slate-800'
              }`}>
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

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

  const renderResultSection = () => {
    if (!showResult) return null;

    // Randomized positive feedback messages
    const positiveMessages = [
      'Excellent!', 'Correct!', 'Perfect!', 'Brilliant!',
    ];
    const randomPositiveMessage = positiveMessages[Math.floor(Math.random() * positiveMessages.length)];

    // Get the correct solution text based on exercise type
    const getCorrectSolutionText = () => {
      switch (exercise.type) {
        case 'translation':
          return exercise.correctAnswer;
        case 'sentenceBuilder':
          return Array.isArray(exercise.correctAnswer) 
            ? exercise.correctAnswer.join(' ')
            : exercise.correctAnswer;
        case 'matching':
          return 'All pairs matched correctly!';
        default:
          return exercise.correctAnswer;
      }
    };

    return (
      <Animated.View 
        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl px-5 pt-6"
        style={[
          { paddingBottom: Platform.OS === 'android' ? 60 : 32 },
          {
            transform: [
              {
                translateY: resultAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [height, 0],
                })
              }
            ]
          }
        ]}
      >
        <View className={`rounded-xl p-5 mb-4 ${
          isCorrect ? 'bg-emerald-100' : 'bg-red-100'
        }`}>
          <Text className={`text-lg font-bold font-inter-bold ${
            isCorrect ? 'text-emerald-500' : 'text-red-500'
          }`}>
            {isCorrect ? randomPositiveMessage : 'Correct solution:'}
            </Text>
          
          {!isCorrect && (
            <Text className="text-sm text-gray-500 font-inter-regular leading-5">
              {getCorrectSolutionText()}
            </Text>
          )}
        </View>
        
        <TouchableOpacity
          className={`py-4 rounded-xl items-center ${
            isCorrect ? 'bg-emerald-500' : 'bg-red-500'
          }`}
          onPress={nextExercise}
        >
          <Text className="text-white text-base font-bold font-inter-bold">
            Continue
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const canContinue = () => {
    switch (exercise.type) {
      case 'listening':
      case 'translation':
      case 'fillBlank':
        return selectedAnswer !== null;
      case 'sentenceBuilder':
        return selectedAnswers.length > 0;
      case 'matching':
        return matchedPairs.length === (exercise.pairs?.length || 0) * 2;
      default:
        return false;
    }
  };

  const getButtonText = () => {
    if (showResult) return currentExercise === exercises.length - 1 ? 'FINISH' : 'CONTINUE';
    
    switch (exercise.type) {
      case 'matching':
        return matchedPairs.length === (exercise.pairs?.length || 0) * 2 ? 'CONTINUE' : 'CHECK';
      default:
        return 'CHECK';
    }
  };

  const renderCompletionScreen = () => {
    if (!isComplete) return null;

  return (
      <Animated.View 
        className="absolute top-0 left-0 right-0 bottom-0 bg-gray-50 justify-center items-center px-5 z-50"
        style={{
          opacity: completionAnim,
          transform: [
            {
              scale: completionAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1],
              })
            }
          ]
        }}
      >
        <View className="bg-white w-full p-10 rounded-2xl items-center shadow-lg">
          <View className="flex-row items-center mb-4">
            <Text className="text-3xl font-bold text-emerald-500 mr-2">🎉</Text>
            <Text className="text-3xl font-bold text-slate-800">Excellent!</Text>
          </View>
          
          <Text className="text-3xl font-bold text-slate-800 font-inter-bold mb-2 text-center">
            Great Work!
          </Text>
          <Text className="text-base text-gray-500 font-inter-regular text-center mb-6">
            You've completed your personalized drills
          </Text>
          
          <View className="flex-row gap-3 w-full">
            <View className="items-center">
              <Text className="text-2xl font-bold text-emerald-500 font-inter-bold">
                {exercises.length}
              </Text>
              <Text className="text-xs text-gray-500 font-inter-regular mt-1">
                Drills Completed
              </Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-emerald-500 font-inter-bold">
                {xp}
              </Text>
              <Text className="text-xs text-gray-500 font-inter-regular mt-1">
                XP Earned
              </Text>
            </View>
          </View>

          <View className="flex-row gap-3 w-full">
            <TouchableOpacity
              className="flex-1 py-4 px-6 rounded-xl bg-gray-100 border border-gray-300 items-center"
              onPress={resetLesson}
            >
              <Text className="text-gray-600 text-base font-semibold font-inter-semibold">
                Practice Again
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              className="flex-1 py-4 px-6 rounded-xl bg-indigo-600 items-center"
              onPress={() => router.push('/(tabs)/practice')}
            >
              <Text className="text-white text-base font-semibold font-inter-semibold">
                Done
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <>
      <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
        {/* Header with Back Button and Progress Bar */}
        <View className="flex-row items-center px-5 py-4 bg-white gap-4">
          <TouchableOpacity
            onPress={handleBackPress}
            className="bg-white rounded-full p-2 border border-gray-200 shadow-sm items-center justify-center"
            style={{
              shadowColor: '#000',
              shadowOpacity: 0.06,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </TouchableOpacity>
          
          <View className="flex-1">
            <View className="h-2 bg-gray-200 rounded">
              <Animated.View 
                className="h-full bg-indigo-600 rounded"
                style={{
                  width: progressAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                    extrapolate: 'clamp',
                  }),
                }} 
              />
            </View>
            <Text className="text-xs text-gray-500 mt-1 text-center font-inter-regular">
              {currentExercise + 1} of {exercises.length}
            </Text>
          </View>
        </View>
      
        <View className="flex-1 px-5">
        {renderExercise()}
      </View>

        <View className="px-5 py-4 bg-white border-t border-gray-200" style={{ paddingBottom: Platform.OS === 'android' ? 60 : 16 }}>
        <TouchableOpacity
            className={`py-4 rounded-xl items-center ${
              canContinue() && !showResult ? 'bg-indigo-600' : 'bg-gray-200'
            }`}
          onPress={checkAnswer}
          disabled={!canContinue() || showResult}
        >
            <Text className={`text-base font-bold font-inter-bold ${
              canContinue() && !showResult ? 'text-white' : 'text-gray-400'
            }`}>
              {getButtonText()}
          </Text>
        </TouchableOpacity>
      </View>

      {renderResultSection()}
        {renderCompletionScreen()}
    </SafeAreaView>
    </>
  );
}
