import Flashcard from '@/components/cards';
import CustomAlert from '@/components/ui/CustomAlert';
import { APPWRITE_TOKEN_COLLECTION_ID, APPWRITE_USER_DATABASE_ID, APPWRITE_VOCAB_AUDIO_BUCKET_ID, databases, getCurrentUser, getDictionaryEntries, getTranslationFromArray, storage } from '@/lib/appwrite';
import { useCourse } from '@/lib/queries';
import { CalculatedTokenData, getUserTokens } from '@/utils/tokenTracking';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import LottieView from 'lottie-react-native';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Shuffle } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// Assessment types and their impacts
type AssessmentScore = 'again' | 'hard' | 'good' | 'easy';

const SCORE_IMPACTS = {
  again: {
    click_count: +3,     // More clicks needed - user struggled
    days_penalty: 3      // Make it appear very soon for review
  },
  hard: {
    click_count: +2,     // More practice needed
    days_penalty: 1      // Show slightly sooner
  },
  good: {
    click_count: +1,     // Normal progression
    days_penalty: 0      // Keep normal schedule
  },
  easy: {
    click_count: -1,     // Reduce click count - moving towards mastery
    days_penalty: -2     // Can wait longer before next review
  }
};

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

  // Get current learning language from course data
  const { data: course = {} } = useCourse();
  const currentLearnLanguage = course.current_learn || 'en';
  const currentInstructLanguage = course.current_instruct || 'en';

  // Shared audio state (like smartDictionary)
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [currentAudioId, setCurrentAudioId] = useState<string | null>(null);

  const autoPlayInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionStartTime = useRef(Date.now());
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Add assessment state
  const [showAssessment, setShowAssessment] = useState(false);
  const [isAssessing, setIsAssessing] = useState(false);

  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
    onConfirm?: () => void;
  }>({
    title: '',
    text: '',
    type: 'info',
  });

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
  }, [currentLearnLanguage]); // Reload when learning language changes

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
      const languageCode = currentLearnLanguage;
      const instructLanguage = currentInstructLanguage;
      
      console.log('=== Loading Flashcards ===');
      console.log('Learning language:', languageCode);
      console.log('Instruction language:', instructLanguage);
      console.log('========================');
      
      console.log('Loading user tokens...');
      const userTokens = await getUserTokens(user.$id, languageCode);
      console.log(`Loaded ${userTokens.length} total tokens`);
      
      // Filter out mastered tokens and tokens with click_count === 0
      const learningTokens = userTokens.filter(token => {
        const isLearning = token.status !== 'mastered' && token.click_count > 0;
        console.log(`Token: ${token.text}, status: ${token.status}, click_count: ${token.click_count}, isLearning: ${isLearning}`);
        return isLearning;
      });
      console.log(`Filtered to ${learningTokens.length} learning tokens`);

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
      console.log(`Created ${validFlashcards.length} flashcards`);
      
      setFlashcards(validFlashcards);
      setCurrentIndex(0);
      
    } catch (error) {
      console.error('Failed to load user flashcards:', error);
      setAlertConfig({
        title: 'Loading Failed',
        text: 'Failed to load your flashcards. Please try again.',
        type: 'error'
      });
      setShowAlert(true);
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
    setAlertConfig({
      title: 'Cards Shuffled',
      text: 'Your flashcards have been randomly reordered for better learning.',
      type: 'success'
    });
    setShowAlert(true);
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setSessionStats({ cardsStudied: 0, correctAnswers: 0, timeSpent: 0 });
    sessionStartTime.current = Date.now();
    setAlertConfig({
      title: 'Session Reset',
      text: 'Your learning session has been reset to the beginning.',
      type: 'info'
    });
    setShowAlert(true);
  };

  const handleRefresh = () => {
    loadUserFlashcards();
    setAlertConfig({
      title: 'Cards Refreshed',
      text: 'Your flashcards have been updated with your latest learning progress.',
      type: 'success'
    });
    setShowAlert(true);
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
      setAlertConfig({
        title: 'No Audio',
        text: 'Audio pronunciation not available for this word.',
        type: 'warning'
      });
      setShowAlert(true);
    }
  };

  const handleCardFlip = (isFlipped: boolean) => {
    if (isFlipped) {
      setShowAssessment(true);
    } else {
      setShowAssessment(false);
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

  // Handle assessment of current card
  const handleAssessment = async (assessment: AssessmentScore) => {
    if (!currentCard || isAssessing) return;

    setIsAssessing(true);
    try {
      const user = await getCurrentUser();
      if (!user) {
        setAlertConfig({
          title: 'Authentication Required',
          text: 'Please log in to save your progress.',
          type: 'error'
        });
        setShowAlert(true);
        return;
      }

      // Get the current token document
      const documentId = `${user.$id}_${currentLearnLanguage}`; // TODO: Make language dynamic
      try {
        const tokenDoc = await databases.getDocument(
          APPWRITE_USER_DATABASE_ID,
          APPWRITE_TOKEN_COLLECTION_ID,
          documentId
        );

        console.log('Token document:', tokenDoc);
        
        // The tokens array is already a string array, no need to parse it
        const tokensArray = tokenDoc.tokens || [];
        console.log('Tokens array:', tokensArray);
        
        // Find the specific token data
        const tokenData = tokensArray.find((tokenString: string) => {
          try {
            // Find the first occurrence of ':{'
            const colonIndex = tokenString.indexOf(':{');
            if (colonIndex === -1) return false;
            
            const text = tokenString.substring(0, colonIndex);
            console.log('Comparing token text:', text, 'with current term:', currentCard.term);
            return text === currentCard.term;
          } catch (error) {
            console.error('Error parsing token string:', error);
            return false;
          }
        });

        console.log('Found token data:', tokenData);

        if (!tokenData) {
          console.log('Token not found in array - removing from flashcards');
          // Remove the card from local state and move to next
          setFlashcards(prev => prev.filter(card => card.term !== currentCard.term));
          handleNext();
          return;
        }

        // Parse token data
        const colonIndex = tokenData.indexOf(':{');
        const text = tokenData.substring(0, colonIndex);
        const dataJson = tokenData.substring(colonIndex + 1);
        console.log('Split token data - text:', text, 'dataJson:', dataJson);
        
        const parsedTokenData = dataJson ? JSON.parse(dataJson) : {
          first_encountered: new Date().toISOString(),
          last_clicked: new Date().toISOString(),
          click_count: 1
        };

        console.log('Current token data:', parsedTokenData);
        console.log('Current click count:', parsedTokenData.click_count);
        console.log('Assessment:', assessment);
        console.log('Impact:', SCORE_IMPACTS[assessment]);

        // Calculate new values based on assessment
        const impact = SCORE_IMPACTS[assessment];
        const adjustedDate = new Date();
        adjustedDate.setDate(adjustedDate.getDate() + impact.days_penalty);
        
        const newClickCount = Math.max(0, parsedTokenData.click_count + impact.click_count);
        console.log('New click count:', newClickCount);
        
        // If click count reaches 0, remove the token (mastered)
        if (newClickCount === 0) {
          console.log('Token reached mastery, removing from array');
          const updatedTokensArray = tokensArray.filter((tokenString: string) => {
            try {
              const colonIndex = tokenString.indexOf(':{');
              if (colonIndex === -1) {
                console.log('Keeping malformed token:', tokenString);
                return true; // Keep malformed tokens
              }
              
              const currentText = tokenString.substring(0, colonIndex);
              const keeping = currentText !== currentCard.term;
              console.log('Checking token:', currentText, 'keeping:', keeping);
              return keeping; // Remove the mastered token
            } catch (error) {
              console.error('Error filtering token:', error);
              return true; // Keep tokens that cause errors
            }
          });

          console.log('Original array length:', tokensArray.length);
          console.log('Updated array length:', updatedTokensArray.length);
          console.log('Removing mastered token:', currentCard.term);

          // Update the document
          const updateResult = await databases.updateDocument(
            APPWRITE_USER_DATABASE_ID,
            APPWRITE_TOKEN_COLLECTION_ID,
            documentId,
            {
              tokens: updatedTokensArray
            }
          );
          console.log('Update result:', updateResult);

          // Remove the mastered card from local state
          setFlashcards(prev => prev.filter(card => card.term !== currentCard.term));
        } else {
          // Update the token with new click count
          const newTokenData = {
            first_encountered: parsedTokenData.first_encountered,
            last_clicked: adjustedDate.toISOString(),
            click_count: newClickCount
          };

          console.log('New token data:', newTokenData);

          // Update the token in the array
          const updatedTokensArray = tokensArray.map((tokenString: string) => {
            try {
              const colonIndex = tokenString.indexOf(':{');
              if (colonIndex === -1) {
                console.log('Keeping malformed token:', tokenString);
                return tokenString;
              }
              
              const currentText = tokenString.substring(0, colonIndex);
              const newString = currentText === currentCard.term 
                ? `${currentCard.term}:${JSON.stringify(newTokenData)}`
                : tokenString;
              console.log('Mapping token:', currentText, 'matches current term:', currentText === currentCard.term);
              return newString;
            } catch (error) {
              console.error('Error updating token:', error);
              return tokenString;
            }
          });

          console.log('Original array length:', tokensArray.length);
          console.log('Updated array length:', updatedTokensArray.length);
          console.log('First few tokens before:', tokensArray.slice(0, 3));
          console.log('First few tokens after:', updatedTokensArray.slice(0, 3));

          // Update the document
          const updateResult = await databases.updateDocument(
            APPWRITE_USER_DATABASE_ID,
            APPWRITE_TOKEN_COLLECTION_ID,
            documentId,
            {
              tokens: updatedTokensArray
            }
          );
          console.log('Update result:', updateResult);

          // Update the mastery level in local state
          setFlashcards(prev => prev.map(card => 
            card.term === currentCard.term 
              ? { 
                  ...card, 
                  masteryLevel: Math.max(0, card.masteryLevel + (impact.click_count * -10)), // Inverse relationship
                  difficulty: getDifficultyFromMastery(Math.max(0, card.masteryLevel + (impact.click_count * -10)))
                }
              : card
          ));
        }

        // Move to next card
        handleNext();
        
        // Update session stats based on assessment
        setSessionStats(prev => ({
          ...prev,
          cardsStudied: prev.cardsStudied + 1,
          correctAnswers: assessment === 'good' || assessment === 'easy' 
            ? prev.correctAnswers + 1 
            : prev.correctAnswers
        }));

      } catch (error: any) {
        if (error?.code === 404) {
          console.error('Token document not found');
          return;
        }
        console.error('Error details:', error);
        throw error;
      }

    } catch (error) {
      console.error('Failed to process assessment:', error);
      console.error('Error details:', error);
      setAlertConfig({
        title: 'Assessment Failed',
        text: 'Failed to save your assessment. Please try again.',
        type: 'error'
      });
      setShowAlert(true);
    } finally {
      setIsAssessing(false);
      setShowAssessment(false);
    }
  };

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
              Flashcards
            </Text>
      </View>
        </View>
        
        <View className="flex-1 justify-center items-center py-20">
          <LottieView
            source={require('@/assets/lottie/empty-box.json')}
            autoPlay
            loop
            style={{ width: 200, height: 200 }}
          />
          <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
            No flashcards available
          </Text>
          <Text className="text-gray-600 text-base text-center max-w-xs">
            You don't have any words to review right now. Try reading some stories to add words to your collection!
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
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

      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#6366f1" />
          </View>
        ) : flashcards.length === 0 ? (
          <View className="flex-1 justify-center items-center py-20">
            <LottieView
              source={require('@/assets/lottie/empty-box.json')}
              autoPlay
              loop
              style={{ width: 200, height: 200 }}
            />
            <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
              No flashcards available
            </Text>
            <Text className="text-gray-600 text-base text-center max-w-xs">
              You don't have any words to review right now. Try reading some stories to add words to your collection!
            </Text>
          </View>
        ) : (
          <View className="flex-1">
            <View className="flex-1 justify-center items-center px-4">
              <Flashcard
                key={currentCard.id}
                term={currentCard.term}
                definition={currentCard.definition}
                usage={currentCard.usage}
                pronunciation={currentCard.pronunciation}
                partOfSpeech={currentCard.partOfSpeech}
                onCardFlip={handleCardFlip}
                audioUri={audioUri}
                onAudioPlay={handleAudioPlay}
                audioLoading={audioLoading}
              />
            </View>

            {/* Assessment buttons - now always visible */}
            <View className="px-4 pb-10">
              <View className="flex-row justify-between gap-2">
                <TouchableOpacity 
                  className="flex-1 py-3 bg-rose-500 rounded-xl items-center shadow-sm"
                  onPress={() => handleAssessment('again')}
                  disabled={isAssessing}
                >
                  <Text className="text-white font-semibold text-base">Again</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  className="flex-1 py-3 bg-amber-500 rounded-xl items-center shadow-sm"
                  onPress={() => handleAssessment('hard')}
                  disabled={isAssessing}
                >
                  <Text className="text-white font-semibold text-base">Hard</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  className="flex-1 py-3 bg-emerald-500 rounded-xl items-center shadow-sm"
                  onPress={() => handleAssessment('good')}
                  disabled={isAssessing}
                >
                  <Text className="text-white font-semibold text-base">Good</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  className="flex-1 py-3 bg-indigo-600 rounded-xl items-center shadow-sm"
                  onPress={() => handleAssessment('easy')}
                  disabled={isAssessing}
                >
                  <Text className="text-white font-semibold text-base">Easy</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Navigation buttons */}
            <View className="flex-row justify-between items-center px-4 pb-6">
              <TouchableOpacity
                onPress={handlePrevious}
                className="p-2"
              >
                <ChevronLeft size={24} color="#666" />
              </TouchableOpacity>

              <View className="flex-row items-center">
                <TouchableOpacity
                  onPress={() => setIsAutoPlay(!isAutoPlay)}
                  className="p-2"
                >
                  {isAutoPlay ? (
                    <Pause size={24} color="#666" />
                  ) : (
                    <Play size={24} color="#666" />
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleShuffle}
                  className="p-2 ml-4"
                >
                  <Shuffle size={24} color="#666" />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleReset}
                  className="p-2 ml-4"
                >
                  <RotateCcw size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={handleNext}
                className="p-2"
              >
                <ChevronRight size={24} color="#666" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Animated.View>

      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
        onConfirm={alertConfig.onConfirm}
      />
    </SafeAreaView>
  );
}