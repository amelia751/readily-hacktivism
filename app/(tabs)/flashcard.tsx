import Flashcard from '@/components/cards';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Settings, Shuffle, Star } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { Alert, Animated, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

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
}

const mockFlashcards: FlashcardData[] = [
  {
    id: '1',
    term: 'Serendipity',
    definition: 'The occurrence of events by chance in a happy or beneficial way',
    usage: 'Meeting my best friend was pure serendipity.',
    partOfSpeech: 'noun',
    pronunciation: '/ˌserənˈdipədē/',
    difficulty: 'medium',
    isBookmarked: true,
    masteryLevel: 75,
  },
  {
    id: '2',
    term: 'Ephemeral',
    definition: 'Lasting for a very short time; transitory',
    usage: 'The beauty of cherry blossoms is ephemeral.',
    partOfSpeech: 'adjective',
    pronunciation: '/əˈfem(ə)rəl/',
    difficulty: 'hard',
    isBookmarked: false,
    masteryLevel: 45,
  },
  {
    id: '3',
    term: 'Ubiquitous',
    definition: 'Present, appearing, or found everywhere',
    usage: 'Smartphones have become ubiquitous in modern society.',
    partOfSpeech: 'adjective',
    pronunciation: '/yo͞oˈbikwədəs/',
    difficulty: 'medium',
    isBookmarked: true,
    masteryLevel: 90,
  },
  {
    id: '4',
    term: 'Mellifluous',
    definition: 'Sweet or musical; pleasant to hear',
    usage: 'Her mellifluous voice captivated the audience.',
    partOfSpeech: 'adjective',
    pronunciation: '/məˈliflo͞oəs/',
    difficulty: 'hard',
    isBookmarked: false,
    masteryLevel: 30,
  },
  {
    id: '5',
    term: 'Resilient',
    definition: 'Able to withstand or recover quickly from difficult conditions',
    usage: 'Children are remarkably resilient in the face of adversity.',
    partOfSpeech: 'adjective',
    pronunciation: '/rəˈzilyənt/',
    difficulty: 'easy',
    isBookmarked: true,
    masteryLevel: 85,
  },
];

export default function FlashcardScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flashcards, setFlashcards] = useState<FlashcardData[]>(mockFlashcards);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    cardsStudied: 0,
    correctAnswers: 0,
    timeSpent: 0,
  });

  const autoPlayInterval = useRef<NodeJS.Timeout | null>(null);
  const sessionStartTime = useRef(Date.now());
  const fadeAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    return () => {
      if (autoPlayInterval.current) {
        clearInterval(autoPlayInterval.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (isAutoPlay) {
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
  }, [isAutoPlay, currentIndex]);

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

  const handleBookmarkToggle = () => {
    const updatedCards = flashcards.map(card => 
      card.id === currentCard.id 
        ? { ...card, isBookmarked: !card.isBookmarked }
        : card
    );
    setFlashcards(updatedCards);
  };

  const handleAudioPlay = () => {
    // Simulate audio playback
    Alert.alert('🔊 Audio', `Playing pronunciation for "${currentCard.term}"`);
  };

  const handleCardFlip = (isFlipped: boolean) => {
    if (isFlipped) {
      setSessionStats(prev => ({ 
        ...prev, 
        timeSpent: Math.floor((Date.now() - sessionStartTime.current) / 1000)
      }));
    }
  };

  const getDifficultyStats = () => {
    const easy = filteredCards.filter(card => card.difficulty === 'easy').length;
    const medium = filteredCards.filter(card => card.difficulty === 'medium').length;
    const hard = filteredCards.filter(card => card.difficulty === 'hard').length;
    return { easy, medium, hard };
  };

  const difficultyStats = getDifficultyStats();

  if (!currentCard) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <BookOpen size={64} color="#9ca3af" strokeWidth={1} />
          <Text style={styles.emptyTitle}>No flashcards available</Text>
          <Text style={styles.emptySubtitle}>
            {showBookmarkedOnly 
              ? 'No bookmarked cards found. Try bookmarking some cards first.'
              : 'Add some flashcards to start studying.'
            }
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <BookOpen size={24} color="#4f46e5" strokeWidth={2} />
          <Text style={styles.headerTitle}>Flashcards</Text>
        </View>
        
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={[styles.headerButton, showBookmarkedOnly && styles.activeHeaderButton]}
            onPress={() => {
              setShowBookmarkedOnly(!showBookmarkedOnly);
              setCurrentIndex(0);
            }}
          >
            <Star size={20} color={showBookmarkedOnly ? '#fbbf24' : '#6b7280'} 
                  fill={showBookmarkedOnly ? '#fbbf24' : 'transparent'} strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.headerButton}>
            <Settings size={20} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{currentIndex + 1}</Text>
          <Text style={styles.statLabel}>of {filteredCards.length}</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{sessionStats.cardsStudied}</Text>
          <Text style={styles.statLabel}>studied</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{Math.round(currentCard.masteryLevel)}%</Text>
          <Text style={styles.statLabel}>mastery</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{sessionStats.timeSpent}s</Text>
          <Text style={styles.statLabel}>time</Text>
        </View>
      </View>

      {/* Difficulty Distribution */}
      <View style={styles.difficultyBar}>
        <View style={styles.difficultyItem}>
          <View style={[styles.difficultyDot, { backgroundColor: '#10b981' }]} />
          <Text style={styles.difficultyText}>Easy ({difficultyStats.easy})</Text>
        </View>
        <View style={styles.difficultyItem}>
          <View style={[styles.difficultyDot, { backgroundColor: '#f59e0b' }]} />
          <Text style={styles.difficultyText}>Medium ({difficultyStats.medium})</Text>
        </View>
        <View style={styles.difficultyItem}>
          <View style={[styles.difficultyDot, { backgroundColor: '#ef4444' }]} />
          <Text style={styles.difficultyText}>Hard ({difficultyStats.hard})</Text>
        </View>
      </View>

      {/* Main Content */}
      <Animated.View 
        style={[
          styles.content,
          { opacity: fadeAnim }
        ]}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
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
            showProgress={true}
            progressValue={currentCard.masteryLevel}
          />
        </ScrollView>
      </Animated.View>

      {/* Navigation Controls */}
      <View style={styles.navigationContainer}>
        <View style={styles.navigationRow}>
          <TouchableOpacity 
            style={styles.navButton}
            onPress={handlePrevious}
          >
            <ChevronLeft size={24} color="#4f46e5" strokeWidth={2} />
          </TouchableOpacity>

          <View style={styles.centerControls}>
            <TouchableOpacity 
              style={[styles.controlButton, isAutoPlay && styles.activeControlButton]}
              onPress={() => setIsAutoPlay(!isAutoPlay)}
            >
              {isAutoPlay ? (
                <Pause size={20} color="white" strokeWidth={2} />
              ) : (
                <Play size={20} color="#4f46e5" strokeWidth={2} />
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.controlButton}
              onPress={handleShuffle}
            >
              <Shuffle size={20} color="#4f46e5" strokeWidth={2} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.controlButton}
              onPress={handleReset}
            >
              <RotateCcw size={20} color="#4f46e5" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={styles.navButton}
            onPress={handleNext}
          >
            <ChevronRight size={24} color="#4f46e5" strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressIndicator}>
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={['#4f46e5', '#7c3aed']}
              style={[
                styles.progressFill,
                { width: `${((currentIndex + 1) / filteredCards.length) * 100}%` }
              ]}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerButton: {
    padding: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  activeHeaderButton: {
    backgroundColor: '#fef3c7',
    borderColor: '#fbbf24',
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
    marginTop: 2,
  },
  difficultyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    gap: 20,
  },
  difficultyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  difficultyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  difficultyText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
    justifyContent: 'center',
  },
  navigationContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  navigationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  navButton: {
    width: 48,
    height: 48,
    backgroundColor: '#f9fafb',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  controlButton: {
    width: 44,
    height: 44,
    backgroundColor: '#f9fafb',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  activeControlButton: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  progressIndicator: {
    alignItems: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    fontFamily: 'Inter-Bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 24,
  },
});