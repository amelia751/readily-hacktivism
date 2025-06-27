import { RotateCcw, Star, StarOff, Volume2 } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

interface FlashcardProps {
  term: string;
  definition: string;
  usage?: string;
  partOfSpeech?: string;
  pronunciation?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  isBookmarked?: boolean;
  onBookmarkToggle?: () => void;
  onAudioPlay?: () => void;
  onCardFlip?: (isFlipped: boolean) => void;
  showProgress?: boolean;
  progressValue?: number;
}

export default function Flashcard({
  term,
  definition,
  usage,
  partOfSpeech,
  pronunciation,
  difficulty = 'medium',
  isBookmarked = false,
  onBookmarkToggle,
  onAudioPlay,
  onCardFlip,
  showProgress = false,
  progressValue = 0,
}: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  
  const flipAnimation = useRef(new Animated.Value(0)).current;
  const scaleAnimation = useRef(new Animated.Value(1)).current;
  const progressAnimation = useRef(new Animated.Value(progressValue)).current;

  React.useEffect(() => {
    Animated.timing(progressAnimation, {
      toValue: progressValue,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [progressValue]);

  const handleCardPress = () => {
    if (isPressed) return; // Prevent double taps
    
    setIsPressed(true);
    const newFlippedState = !isFlipped;
    
    // Scale animation for press feedback
    Animated.sequence([
      Animated.timing(scaleAnimation, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnimation, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Flip animation
    Animated.timing(flipAnimation, {
      toValue: newFlippedState ? 1 : 0,
      duration: 600,
      useNativeDriver: true,
    }).start(() => {
      setIsPressed(false);
    });

    setIsFlipped(newFlippedState);
    onCardFlip?.(newFlippedState);

    // Announce to screen readers
    AccessibilityInfo.announceForAccessibility(
      newFlippedState ? `Showing definition: ${definition}` : `Showing term: ${term}`
    );
  };

  const handleReset = () => {
    if (isFlipped) {
      Animated.timing(flipAnimation, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start();
      setIsFlipped(false);
      onCardFlip?.(false);
    }
  };

  const getDifficultyColor = () => {
    switch (difficulty) {
      case 'easy': return '#10b981';
      case 'medium': return '#f59e0b';
      case 'hard': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const frontAnimatedStyle = {
    transform: [
      {
        rotateY: flipAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '180deg'],
        }),
      },
      { scale: scaleAnimation },
    ],
  };

  const backAnimatedStyle = {
    transform: [
      {
        rotateY: flipAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: ['180deg', '360deg'],
        }),
      },
      { scale: scaleAnimation },
    ],
  };

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      {showProgress && (
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <Animated.View 
              style={[
                styles.progressFill,
                {
                  width: progressAnimation.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                    extrapolate: 'clamp',
                  }),
                }
              ]}
            />
          </View>
          <Text style={styles.progressText}>{Math.round(progressValue)}%</Text>
        </View>
      )}

      {/* Card Container */}
      <View style={styles.cardContainer}>
        {/* Front Side */}
        <Animated.View 
          style={[styles.card, styles.cardFront, frontAnimatedStyle]}
          pointerEvents={isFlipped ? 'none' : 'auto'}
        >
          <TouchableOpacity
            style={styles.cardTouchable}
            onPress={handleCardPress}
            activeOpacity={0.9}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={`Flashcard term: ${term}. Tap to reveal definition.`}
            accessibilityHint="Double tap to flip card and see the definition"
          >
            {/* Header */}
            <View style={styles.cardHeader}>
              <View style={styles.headerLeft}>
                {partOfSpeech && (
                  <View style={[styles.partOfSpeechBadge, { backgroundColor: getDifficultyColor() }]}>
                    <Text style={styles.partOfSpeechText}>{partOfSpeech}</Text>
                  </View>
                )}
                <View style={[styles.difficultyIndicator, { backgroundColor: getDifficultyColor() }]} />
              </View>
              
              <View style={styles.headerRight}>
                {onAudioPlay && (
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={onAudioPlay}
                    accessible={true}
                    accessibilityLabel="Play pronunciation"
                  >
                    <Volume2 size={20} color="#6b7280" strokeWidth={2} />
                  </TouchableOpacity>
                )}
                
                {onBookmarkToggle && (
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={onBookmarkToggle}
                    accessible={true}
                    accessibilityLabel={isBookmarked ? "Remove bookmark" : "Add bookmark"}
                  >
                    {isBookmarked ? (
                      <Star size={20} color="#fbbf24" fill="#fbbf24" strokeWidth={2} />
                    ) : (
                      <StarOff size={20} color="#6b7280" strokeWidth={2} />
                    )}
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Main Content */}
            <View style={styles.cardContent}>
              <Text style={styles.term}>{term}</Text>
              
              {pronunciation && (
                <Text style={styles.pronunciation}>{pronunciation}</Text>
              )}
              
              <View style={styles.frontFooter}>
                <Text style={styles.tapHint}>Tap to reveal definition</Text>
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* Back Side */}
        <Animated.View 
          style={[styles.card, styles.cardBack, backAnimatedStyle]}
          pointerEvents={isFlipped ? 'auto' : 'none'}
        >
          <TouchableOpacity
            style={styles.cardTouchable}
            onPress={handleCardPress}
            activeOpacity={0.9}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={`Definition: ${definition}. Tap to return to term.`}
            accessibilityHint="Double tap to flip back to the term"
          >
            {/* Header */}
            <View style={styles.cardHeader}>
              <View style={styles.headerLeft}>
                <Text style={styles.definitionLabel}>Definition</Text>
              </View>
              
              <TouchableOpacity 
                style={styles.resetButton}
                onPress={handleReset}
                accessible={true}
                accessibilityLabel="Reset card to front"
              >
                <RotateCcw size={18} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            {/* Main Content */}
            <View style={styles.cardContent}>
              <Text style={styles.definition}>{definition}</Text>
              
              {usage && (
                <View style={styles.usageContainer}>
                  <Text style={styles.usageLabel}>Example:</Text>
                  <Text style={styles.usage}>"{usage}"</Text>
                </View>
              )}
              
              <View style={styles.backFooter}>
                <Text style={styles.tapHint}>Tap to return to term</Text>
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
    marginRight: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4f46e5',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    fontFamily: 'Inter-SemiBold',
    minWidth: 35,
    textAlign: 'right',
  },
  cardContainer: {
    height: 280,
    position: 'relative',
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 20,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
    backfaceVisibility: 'hidden',
  },
  cardFront: {
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  cardBack: {
    backgroundColor: '#f8fafc',
    borderWidth: 2,
    borderColor: '#4f46e5',
  },
  cardTouchable: {
    flex: 1,
    padding: 24,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  partOfSpeechBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  partOfSpeechText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  difficultyIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  definitionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4f46e5',
    fontFamily: 'Inter-SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  actionButton: {
    padding: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  resetButton: {
    padding: 6,
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  term: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 40,
  },
  pronunciation: {
    fontSize: 16,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 20,
  },
  definition: {
    fontSize: 20,
    fontWeight: '500',
    color: '#374151',
    fontFamily: 'Inter-Medium',
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 20,
  },
  usageContainer: {
    backgroundColor: '#ede9fe',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#8b5cf6',
  },
  usageLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7c3aed',
    fontFamily: 'Inter-SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  usage: {
    fontSize: 16,
    color: '#374151',
    fontFamily: 'Inter-Regular',
    fontStyle: 'italic',
    lineHeight: 22,
  },
  frontFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  backFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  tapHint: {
    fontSize: 12,
    color: '#9ca3af',
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    opacity: 0.8,
  },
});