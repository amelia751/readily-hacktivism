import Flashcard from '@/components/cards';
import { APPWRITE_VOCAB_AUDIO_BUCKET_ID, getCurrentUser, getDictionaryEntries, getTranslationFromArray, storage } from '@/lib/appwrite';
import { CalculatedTokenData, getUserTokens } from '@/utils/tokenTracking';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BookOpen, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Shuffle } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Dimensions, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// Download audio to local cache (same as smartDictionary)
async function downloadToLocal(uri: string, fileName: string): Promise<string> {
  if (typeof FileSystem.cacheDirectory !== 'string') throw new Error("No cache directory available");
  const localUri = FileSystem.cacheDirectory + fileName;
  const { uri: downloadedUri } = await FileSystem.downloadAsync(uri, localUri);
  return downloadedUri;
}

interface FlashcardData {
  id: string;
  term: string;
  definition: string;
  usage?: string;
  partOfSpeech?: string;
  pronunciation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  isBookmarked: boolean;
  masteryLevel: number;
  audioId?: string;
}

// Helper function to determine difficulty based on mastery score
const getDifficultyFromMastery = (masteryScore: number): 'easy' | 'medium' | 'hard' => {
  if (masteryScore >= 70) return 'easy';
  if (masteryScore >= 40) return 'medium';
  return 'hard';
};

// Helper function to convert user tokens to flashcard data
const convertTokenToFlashcard = async (token: CalculatedTokenData, languageCode: string, instructLanguage: string): Promise<FlashcardData | null> => {
  try {
    const dictEntries = await getDictionaryEntries({ language: languageCode, term: token.text });
    if (!dictEntries.length) return null;

    const entry = dictEntries[0];
    
    // Get translation for current instruction language
    const definition = Array.isArray(entry.translations) 
      ? getTranslationFromArray(entry.translations, instructLanguage) || 'No definition available'
      : 'No definition available';

    return {
      id: token.text,
      term: token.text,
      definition,
      usage: entry.usage || undefined,
      partOfSpeech: entry.partOfSpeech || undefined,
      pronunciation: entry.pronunciation || undefined,
      difficulty: getDifficultyFromMastery(token.mastery_score),
      isBookmarked: false, // Could be enhanced to track bookmarks
      masteryLevel: token.mastery_score,
      audioId: entry.audioID || undefined,
    };
  } catch (error) {
    console.error('Failed to convert token to flashcard:', error);
    return null;
  }
};

export default function FlashcardScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flashcards, setFlashcards] = useState<FlashcardData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    cardsStudied: 0,
    correctAnswers: 0,
    timeSpent: 0,
  });

  // Shared audio state (like smartDictionary)
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [currentAudioId, setCurrentAudioId] = useState<string | null>(null);

  const autoPlayInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionStartTime = useRef(Date.now());
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Fetch and set audio URI (same as smartDictionary)
  const fetchAndSetAudioUri = useCallback(async (term: string, audioID: string | null) => {
    if (!term || !audioID) return;
    setAudioLoading(true);
    try {
      let fileExists = false;
      let localAudioFile = (typeof FileSystem.cacheDirectory === 'string' ? FileSystem.cacheDirectory : '') + `${audioID}.mp3`;
      try {
        await storage.getFile(APPWRITE_VOCAB_AUDIO_BUCKET_ID, audioID);
        fileExists = true;
      } catch {
        fileExists = false;
      }
      if (fileExists) {
        const fileUrl = storage.getFileView(APPWRITE_VOCAB_AUDIO_BUCKET_ID, audioID).toString();
        await FileSystem.deleteAsync(localAudioFile, { idempotent: true }).catch(() => {});
        const downloadedUri = await downloadToLocal(fileUrl, `${audioID}.mp3`);
        setAudioUri(downloadedUri);
        setCurrentAudioId(audioID);
      } else {
        setAudioUri(null);
        setCurrentAudioId(null);
      }
    } catch (err) {
      console.error('Failed to fetch audio:', err);
      setAudioUri(null);
      setCurrentAudioId(null);
    } finally {
      setAudioLoading(false);
    }
  }, []);

  // Load user's learning tokens as flashcards
  useEffect(() => {
    loadUserFlashcards();
  }, []);

  // Load audio when flashcard changes
  useEffect(() => {
    const currentCard = filteredCards[currentIndex];
    if (currentCard?.audioId && currentCard.audioId !== currentAudioId) {
      fetchAndSetAudioUri(currentCard.term, currentCard.audioId);
    } else if (!currentCard?.audioId) {
      setAudioUri(null);
      setCurrentAudioId(null);
    }
  }, [currentIndex, flashcards, showBookmarkedOnly, currentAudioId, fetchAndSetAudioUri]);

  const loadUserFlashcards = async () => {
    try {
      setIsLoading(true);
      
      // Get current user and their learning tokens
      const user = await getCurrentUser();
      if (!user) {
        console.warn('No user found for flashcards');
        setIsLoading(false);
        return;
      }

      // For now, using Chinese as default - could be made dynamic
      const languageCode = 'zh-CN';
      const instructLanguage = 'en';
      
      const userTokens = await getUserTokens(user.$id, languageCode);
      
      // Filter to only learning and new tokens (not mastered)
      const learningTokens = userTokens.filter(token => 
        token.status === 'learning' || token.status === 'new'
      );

      if (learningTokens.length === 0) {
        setFlashcards([]);
        setIsLoading(false);
        return;
      }

      // Convert tokens to flashcard data
      const flashcardPromises = learningTokens.map(token => 
        convertTokenToFlashcard(token, languageCode, instructLanguage)
      );
      
      const flashcardResults = await Promise.all(flashcardPromises);
      const validFlashcards = flashcardResults.filter((card): card is FlashcardData => card !== null);
      
      setFlashcards(validFlashcards);
      setCurrentIndex(0);
      
    } catch (error) {
      console.error('Failed to load user flashcards:', error);
      Alert.alert('Error', 'Failed to load your flashcards. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (!isLoading) {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
    }

    return () => {
      if (autoPlayInterval.current) {
        clearInterval(autoPlayInterval.current);
      }
    };
  }, [isLoading]);

  React.useEffect(() => {
    if (isAutoPlay && flashcards.length > 0) {
      autoPlayInterval.current = setInterval(() => {
        handleNext();
      }, 4000);
    } else {
      if (autoPlayInterval.current) {
        clearInterval(autoPlayInterval.current);
        autoPlayInterval.current = null;
      }
    }

    return () => {
      if (autoPlayInterval.current) {
        clearInterval(autoPlayInterval.current);
      }
    };
  }, [isAutoPlay, currentIndex, flashcards.length]);

  const filteredCards = showBookmarkedOnly 
    ? flashcards.filter(card => card.isBookmarked)
    : flashcards;

  const currentCard = filteredCards[currentIndex];

  const handleNext = () => {
    if (currentIndex < filteredCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSessionStats(prev => ({ ...prev, cardsStudied: prev.cardsStudied + 1 }));
    } else {
      setCurrentIndex(0); // Loop back to start
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      setCurrentIndex(filteredCards.length - 1); // Loop to end
    }
  };

  const handleShuffle = () => {
    const shuffled = [...flashcards].sort(() => Math.random() - 0.5);
    setFlashcards(shuffled);
    setCurrentIndex(0);
    Alert.alert('Shuffled!', 'Cards have been shuffled for better learning.');
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setSessionStats({ cardsStudied: 0, correctAnswers: 0, timeSpent: 0 });
    sessionStartTime.current = Date.now();
    Alert.alert('Reset!', 'Session has been reset to the beginning.');
  };

  const handleRefresh = () => {
    loadUserFlashcards();
    Alert.alert('Refreshed!', 'Flashcards have been updated with your latest learning progress.');
  };

  const handleBookmarkToggle = () => {
    const updatedCards = flashcards.map(card => 
      card.id === currentCard.id 
        ? { ...card, isBookmarked: !card.isBookmarked }
        : card
    );
    setFlashcards(updatedCards);
  };

  const handleAudioPlay = () => {
    if (currentCard?.audioId) {
      // If we have the right audio loaded, play it; otherwise fetch it
      if (currentAudioId === currentCard.audioId && audioUri) {
        // Audio is ready, will be played by the Flashcard component
        return;
      } else {
        // Fetch the audio
        fetchAndSetAudioUri(currentCard.term, currentCard.audioId);
      }
    } else {
      Alert.alert('No Audio', 'Audio pronunciation not available for this word.');
    }
  };

  const handleCardFlip = (isFlipped: boolean) => {
    if (isFlipped) {
      setSessionStats(prev => ({ 
        ...prev, 
        timeSpent: Math.floor((Date.now() - sessionStartTime.current) / 1000)
      }));
    }
  };

  const handleBackPress = () => {
    router.push('/(tabs)/practice');
  };

  const getDifficultyStats = () => {
    const easy = filteredCards.filter(card => card.difficulty === 'easy').length;
    const medium = filteredCards.filter(card => card.difficulty === 'medium').length;
    const hard = filteredCards.filter(card => card.difficulty === 'hard').length;
    return { easy, medium, hard };
  };

  const difficultyStats = getDifficultyStats();

  // Loading state with simple ActivityIndicator
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
        <View className="flex-row items-center px-5 py-4 bg-white gap-4">
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-white rounded-full p-2 border border-gray-200 items-center justify-center"
          >
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </TouchableOpacity>
          
          <View className="flex-1">
            <Text className="text-lg font-semibold text-gray-900 font-inter-semibold">
              Loading Flashcards...
            </Text>
          </View>
        </View>

        <View className="flex-1 items-center justify-center px-10">
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text className="text-xl font-bold text-gray-700 font-inter-bold mt-4 mb-2">
            Loading your flashcards
          </Text>
          <Text className="text-base text-gray-600 font-inter-regular text-center leading-6">
            Preparing your personalized learning cards...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // No flashcards available
  if (!currentCard || flashcards.length === 0) {
  return (
      <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
        <View className="flex-row items-center px-5 py-4 bg-white gap-4">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="bg-white rounded-full p-2 border border-gray-200 items-center justify-center"
          >
            <Ionicons name="chevron-back" size={22} color="#111827" />
          </TouchableOpacity>
          
          <View className="flex-1">
            <Text className="text-lg font-semibold text-gray-900 font-inter-semibold">
              Loading Flashcards...
            </Text>
      </View>
        </View>
        
        <View className="flex-1 items-center justify-center px-10">
          <BookOpen size={64} color="#9ca3af" />
          <Text className="text-xl font-bold text-gray-700 font-inter-bold mt-4 mb-2">
            No flashcards available
          </Text>
          <Text className="text-base text-gray-600 font-inter-regular text-center leading-6 mb-6">
            Start learning words in Chat or Practice to create your personalized flashcards.
          </Text>
          
          <TouchableOpacity
            onPress={handleRefresh}
            className="bg-indigo-600 px-6 py-3 rounded-lg"
          >
            <Text className="text-white font-inter-semibold text-base">
              Refresh Cards
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      {/* Header with Back Button and Progress Bar */}
      <View className="flex-row items-center px-5 py-4 bg-white gap-4">
        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-white rounded-full p-2 border border-gray-200 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={22} color="#111827" />
        </TouchableOpacity>
        
        <View className="flex-1">
          <View className="h-2 bg-gray-200 rounded">
            <LinearGradient
              colors={['#4f46e5', '#7c3aed']}
              style={{ width: `${((currentIndex + 1) / filteredCards.length) * 100}%`, height: '100%', borderRadius: 4 }}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
        </View>
        </View>
      </View>

      {/* Main Content */}
      <Animated.View 
        className="flex-1"
        style={{ opacity: fadeAnim }}
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingVertical: 24, justifyContent: 'center' }}
          showsVerticalScrollIndicator={false}
        >
          <Flashcard
            term={currentCard.term}
            definition={currentCard.definition}
            usage={currentCard.usage}
            partOfSpeech={currentCard.partOfSpeech}
            pronunciation={currentCard.pronunciation}
            difficulty={currentCard.difficulty}
            isBookmarked={currentCard.isBookmarked}
            onBookmarkToggle={handleBookmarkToggle}
            onAudioPlay={handleAudioPlay}
            onCardFlip={handleCardFlip}
            showProgress={false}
            progressValue={currentCard.masteryLevel}
            audioUri={audioUri}
            audioLoading={audioLoading}
          />
        </ScrollView>
      </Animated.View>

      {/* Navigation Controls */}
      <View className={`bg-white px-5 py-4 border-t border-gray-200 ${Platform.OS === 'android' ? 'pb-8' : 'pb-4'}`}>
        <View className="flex-row items-center justify-between mb-4">
          <TouchableOpacity 
            className="w-12 h-12 bg-gray-50 rounded-full items-center justify-center border-2 border-gray-200"
            onPress={handlePrevious}
          >
            <ChevronLeft size={24} color="#4f46e5" strokeWidth={2} />
          </TouchableOpacity>

          <View className="flex-row items-center gap-3">
            <TouchableOpacity 
              className={`w-11 h-11 rounded-full items-center justify-center border-2 ${
                isAutoPlay 
                  ? 'bg-indigo-600 border-indigo-600' 
                  : 'bg-gray-50 border-gray-200'
              }`}
              onPress={() => setIsAutoPlay(!isAutoPlay)}
            >
              {isAutoPlay ? (
                <Pause size={20} color="white" strokeWidth={2} />
              ) : (
                <Play size={20} color="#4f46e5" strokeWidth={2} />
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              className="w-11 h-11 bg-gray-50 rounded-full items-center justify-center border-2 border-gray-200"
              onPress={handleShuffle}
            >
              <Shuffle size={20} color="#4f46e5" strokeWidth={2} />
            </TouchableOpacity>

            <TouchableOpacity 
              className="w-11 h-11 bg-gray-50 rounded-full items-center justify-center border-2 border-gray-200"
              onPress={handleReset}
            >
              <RotateCcw size={20} color="#4f46e5" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            className="w-12 h-12 bg-gray-50 rounded-full items-center justify-center border-2 border-gray-200"
            onPress={handleNext}
          >
            <ChevronRight size={24} color="#4f46e5" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}