import { useCourse } from '@/lib/queries';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { usePostHog } from 'posthog-react-native';
import { useEffect, useState } from 'react';
import { Dimensions, Image, Platform, Text, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

const { width } = Dimensions.get('window');

interface DrillOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export default function DrillDemo() {
  const router = useRouter();
  const posthog = usePostHog();
  const { demoWord } = useLocalSearchParams<{ demoWord: string }>();
  const { data: course } = useCourse();
  
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showIncorrectAlert, setShowIncorrectAlert] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [audioLoading, setAudioLoading] = useState(false);

  // Audio players for sound effects - using local assets like in real drills
  const correctSoundPlayer = useAudioPlayer(require('@/assets/sound/correct.mp3'));
  const wrongSoundPlayer = useAudioPlayer(require('@/assets/sound/incorrect.mp3'));
  const correctSoundStatus = useAudioPlayerStatus(correctSoundPlayer);
  const wrongSoundStatus = useAudioPlayerStatus(wrongSoundPlayer);

  // Animation values
  const buttonScale = useSharedValue(0);
  const resultOpacity = useSharedValue(0);
  const characterScale = useSharedValue(0);
  const questionOpacity = useSharedValue(0);

  // Get user's learning language
  const learningLanguage = course?.current_learn || 'zh-CN';

  // Language-specific common words for distractors
  const getLanguageWords = (langCode: string): string[] => {
    const wordsByLanguage: Record<string, string[]> = {
      'zh-CN': ['再见', '谢谢', '早上', '晚上', '今天', '很好', '怎么样', '学习', '吃饭', '喝水', '朋友', '家人'],
      'es': ['hola', 'gracias', 'agua', 'comida', 'amigo', 'familia', 'casa', 'trabajo', 'tiempo', 'dinero', 'amor', 'vida'],
      'fr': ['bonjour', 'merci', 'eau', 'nourriture', 'ami', 'famille', 'maison', 'travail', 'temps', 'argent', 'amour', 'vie'],
      'de': ['hallo', 'danke', 'wasser', 'essen', 'freund', 'familie', 'haus', 'arbeit', 'zeit', 'geld', 'liebe', 'leben'],
      'it': ['ciao', 'grazie', 'acqua', 'cibo', 'amico', 'famiglia', 'casa', 'lavoro', 'tempo', 'denaro', 'amore', 'vita'],
      'pt': ['olá', 'obrigado', 'água', 'comida', 'amigo', 'família', 'casa', 'trabalho', 'tempo', 'dinheiro', 'amor', 'vida'],
      'ru': ['привет', 'спасибо', 'вода', 'еда', 'друг', 'семья', 'дом', 'работа', 'время', 'деньги', 'любовь', 'жизнь'],
      'ja': ['こんにちは', 'ありがとう', '水', '食べ物', '友達', '家族', '家', '仕事', '時間', 'お金', '愛', '人生'],
      'ko': ['안녕하세요', '감사합니다', '물', '음식', '친구', '가족', '집', '일', '시간', '돈', '사랑', '인생'],
      'ar': ['مرحبا', 'شكرا', 'ماء', 'طعام', 'صديق', 'عائلة', 'بيت', 'عمل', 'وقت', 'مال', 'حب', 'حياة'],
      'hi': ['नमस्ते', 'धन्यवाद', 'पानी', 'खाना', 'दोस्त', 'परिवार', 'घर', 'काम', 'समय', 'पैसा', 'प्यार', 'जिंदगी'],
      'th': ['สวัสดี', 'ขอบคุณ', 'น้ำ', 'อาหาร', 'เพื่อน', 'ครอบครัว', 'บ้าน', 'งาน', 'เวลา', 'เงิน', 'ความรัก', 'ชีวิต'],
      'nl': ['hallo', 'dank je', 'water', 'eten', 'vriend', 'familie', 'huis', 'werk', 'tijd', 'geld', 'liefde', 'leven'],
      'pl': ['cześć', 'dzięki', 'woda', 'jedzenie', 'przyjaciel', 'rodzina', 'dom', 'praca', 'czas', 'pieniądze', 'miłość', 'życie'],
      'sv': ['hej', 'tack', 'vatten', 'mat', 'vän', 'familj', 'hus', 'arbete', 'tid', 'pengar', 'kärlek', 'liv'],
      'da': ['hej', 'tak', 'vand', 'mad', 'ven', 'familie', 'hus', 'arbejde', 'tid', 'penge', 'kærlighed', 'liv'],
      'no': ['hei', 'takk', 'vann', 'mat', 'venn', 'familie', 'hus', 'arbeid', 'tid', 'penger', 'kjærlighet', 'liv'],
    };
    
    // Return words for the specific language, fallback to English-like words if language not found
    return wordsByLanguage[langCode] || ['hello', 'thanks', 'water', 'food', 'friend', 'family', 'house', 'work', 'time', 'money', 'love', 'life'];
  };

  // Create demo drill data using the word from chatDemo
  const correctWord = demoWord || getLanguageWords(learningLanguage)[0]; // Use first word from language as fallback
  
  // Generate language-appropriate distractor options (case-insensitive)
  const getDistractors = (word: string, langCode: string): string[] => {
    const languageWords = getLanguageWords(langCode);
    return languageWords.filter(w => w.toLowerCase() !== word.toLowerCase()).slice(0, 3);
  };

  const drillOptions: DrillOption[] = [
    { id: '1', text: correctWord, isCorrect: true },
    ...getDistractors(correctWord, learningLanguage).map((text, index) => ({
      id: (index + 2).toString(),
      text,
      isCorrect: false
    }))
  ].sort(() => 0.5 - Math.random()); // Shuffle options

  const correctAnswer = drillOptions.find(option => option.isCorrect)!;

  // Track demo start
  useEffect(() => {
    posthog.capture('drill_demo_started', { 
      learningLanguage,
      correctWord,
      demoWord 
    });
    
    // Start entrance animations
    setTimeout(() => {
      characterScale.value = withSpring(1);
    }, 300);
    
    setTimeout(() => {
      questionOpacity.value = withTiming(1, { duration: 600 });
    }, 800);
    
    setTimeout(() => {
      buttonScale.value = withSpring(1);
    }, 1200);
  }, [posthog]);

  // Handle answer selection
  const handleAnswerSelect = (selectedText: string) => {
    if (showResult) return; // Prevent multiple selections
    
    const isAnswerCorrect = selectedText === correctAnswer.text;
    
    setSelectedAnswer(selectedText);
    setIsCorrect(isAnswerCorrect);
    setShowResult(true);
    setAttemptCount(prev => prev + 1);

    // Show result with animation
    resultOpacity.value = withTiming(1, { duration: 500 });

    if (isAnswerCorrect) {
      playCorrectSound();
      posthog.capture('drill_demo_correct_answer', { 
        word: correctWord,
        attempts: attemptCount + 1 
      });
    } else {
      playWrongSound();
      posthog.capture('drill_demo_incorrect_answer', { 
        selectedAnswer: selectedText,
        correctAnswer: correctWord,
        attempts: attemptCount + 1 
      });
    }
  };

  // Handle incorrect answer - reset for another attempt
  const handleIncorrectAlertClose = () => {
    // Reset for another attempt
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(null);
    resultOpacity.value = withTiming(0, { duration: 300 });
  };

  // Sound effects using expo-audio like in real drills
  const playCorrectSound = async () => {
    try {
      console.log('🔊 Playing correct sound...');
      if (correctSoundStatus?.isLoaded) {
        await correctSoundPlayer.seekTo(0);
        await correctSoundPlayer.play();
      } else {
        await correctSoundPlayer.play();
      }
    } catch (error) {
      console.error('❌ Could not play correct sound:', error);
    }
  };

  const playWrongSound = async () => {
    try {
      console.log('🔊 Playing wrong sound...');
      if (wrongSoundStatus?.isLoaded) {
        await wrongSoundPlayer.seekTo(0);
        await wrongSoundPlayer.play();
      } else {
        await wrongSoundPlayer.play();
      }
    } catch (error) {
      console.error('❌ Could not play wrong sound:', error);
    }
  };

  // Demo audio play - just tracks for analytics
  const playAudio = () => {
    posthog.capture('drill_demo_audio_played');
  };

  const handleContinue = () => {
    posthog.capture('drill_demo_completed', { totalAttempts: attemptCount });
    router.push('/(onboarding)/featureDemo');
  };

  // Animated styles
  const characterStyle = useAnimatedStyle(() => ({
    transform: [{ scale: characterScale.value }],
  }));

  const questionStyle = useAnimatedStyle(() => ({
    opacity: questionOpacity.value,
  }));

  const buttonContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const resultStyle = useAnimatedStyle(() => ({
    opacity: resultOpacity.value,
  }));



  // Render character like in real drills
  const renderCharacter = () => (
    <Animated.View style={[characterStyle]} className="mb-8">
      <View className="w-32 h-32 bg-slate-50 rounded-full items-center justify-center relative">
        <Image 
          source={require('@/assets/practice/listening.png')} 
          className="w-28 h-28"
        />
      </View>
    </Animated.View>
  );

  // Render result section like in real drills
  const renderResultSection = () => {
    if (!showResult) return null;

    return (
      <Animated.View 
        className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6"
        style={[resultStyle, { paddingTop: 24, paddingBottom: Platform.OS === 'android' ? 40 : 24 }]}
      >
        <View className="flex-row items-center mb-4">
          <View className={`w-8 h-8 rounded-full items-center justify-center mr-3 ${
            isCorrect ? 'bg-emerald-100' : 'bg-red-100'
          }`}>
            <Ionicons 
              name={isCorrect ? "checkmark" : "close"} 
              size={20} 
              color={isCorrect ? "#10b981" : "#ef4444"} 
            />
          </View>
          <View className="flex-1">
            <Text className={`text-base font-bold ${
              isCorrect ? 'text-emerald-600' : 'text-red-600'
            }`}>
              {isCorrect ? 'Correct!' : 'Incorrect'}
            </Text>
            {!isCorrect && (
              <Text className="text-sm text-gray-600">
                The correct answer is "{correctWord}"
              </Text>
            )}
          </View>
        </View>
        
        <TouchableOpacity
          className={`py-4 rounded-xl items-center ${
            isCorrect ? 'bg-emerald-500' : 'bg-red-500'
          }`}
          onPress={isCorrect ? handleContinue : handleIncorrectAlertClose}
        >
          <Text className="text-white text-base font-bold">
            {isCorrect ? 'Continue' : 'Try Again'}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-4 pb-2">
        <Text className="text-[28px] font-bold text-center mb-2" style={{ fontFamily: 'Inter-Bold' }}>
          Practice Demo
        </Text>
        <Text className="text-[16px] text-center text-gray-600" style={{ fontFamily: 'Inter-Regular' }}>
          Try a quick listening exercise
        </Text>
      </View>

      {/* Main Content - exactly like real drills */}
      <View className="flex-1 items-center pt-5 px-6">
        {renderCharacter()}
        
        {/* Audio Button - exactly like real drills */}
        <TouchableOpacity 
          className="p-2 mr-2 rounded-lg bg-violet-100 border border-indigo-600 mb-4"
          onPress={playAudio}
          disabled={audioLoading}
        >
          {audioLoading ? (
            <Ionicons name="hourglass" size={20} color="#6b7280" />
          ) : (
            <Ionicons 
              name="volume-high" 
              size={20} 
              color="#4f46e5" 
            />
          )}
        </TouchableOpacity>
        
        {/* Question - exactly like real drills */}
        <Animated.View style={[questionStyle]} className="w-full mb-8">
          <Text className="text-xl font-bold text-slate-800 text-center leading-7" style={{ fontFamily: 'Inter-Bold' }}>
            What do you hear?
          </Text>
        </Animated.View>
        
        {/* Options - exactly like real drills */}
        <Animated.View style={[buttonContainerStyle]} className="w-full gap-3 mb-8">
          {drillOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              className={`bg-white py-4 px-5 rounded-xl border-2 ${
                showResult && option.isCorrect
                  ? 'bg-emerald-100 border-emerald-500'
                  : showResult && selectedAnswer === option.text && !option.isCorrect
                  ? 'bg-red-100 border-red-500'
                  : selectedAnswer === option.text && !showResult
                  ? 'bg-violet-100 border-indigo-600'
                  : 'border-gray-200'
              }`}
              onPress={() => handleAnswerSelect(option.text)}
              disabled={showResult}
            >
              <Text className={`text-base text-center font-medium ${
                showResult && option.isCorrect
                  ? 'text-emerald-500'
                  : showResult && selectedAnswer === option.text && !option.isCorrect
                  ? 'text-red-500'
                  : selectedAnswer === option.text && !showResult
                  ? 'text-indigo-600'
                  : 'text-slate-800'
              }`}>
                {option.text}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>
      </View>

      {/* Result Section - exactly like real drills */}
      {renderResultSection()}
    </SafeAreaView>
  );
}
