import { router } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useEffect, useState } from 'react';
import {
    Animated,
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

interface LessonCompletionData {
  lessonId: string;
  title: string;
  completedAt: string;
  stats: {
    totalXP: number;
    accuracy: number;
    timeSpent: string;
  };
  performance: {
    correct: number;
    total: number;
    streak: number;
  };
  rewards: {
    xpEarned: number;
    badgesUnlocked: string[];
    levelUp: boolean;
  };
  nextLesson: {
    id: string;
    title: string;
    difficulty: string;
  };
}

export default function LessonCompleteScreen() {
  const [completionData, setCompletionData] = useState<LessonCompletionData | null>(null);
  const [animationValue] = useState(new Animated.Value(0));

  useEffect(() => {
    // Load completion data from JSON file
    loadCompletionData();
    
    // Start entrance animation
    Animated.spring(animationValue, {
      toValue: 1,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadCompletionData = async () => {
    try {
      // In a real app, this would come from props or navigation params
      // For now, using the JSON data structure
      const mockData: LessonCompletionData = {
        lessonId: "lesson-001",
        title: "Lesson complete!",
        completedAt: new Date().toISOString(),
        stats: {
          totalXP: 25,
          accuracy: 94,
          timeSpent: "3:34"
        },
        performance: {
          correct: 17,
          total: 18,
          streak: 5
        },
        rewards: {
          xpEarned: 25,
          badgesUnlocked: [],
          levelUp: false
        },
        nextLesson: {
          id: "lesson-002",
          title: "Numbers and Counting",
          difficulty: "beginner"
        }
      };
      
      setCompletionData(mockData);
    } catch (error) {
      console.error('Failed to load completion data:', error);
    }
  };

  const handleClaimXP = () => {
    // Handle XP claiming logic here
    console.log('Claiming XP...');
    // Navigate back to practice or next lesson
    router.push('/(tabs)/practice');
  };

  if (!completionData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: animationValue,
            transform: [
              {
                scale: animationValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1],
                })
              }
            ]
          }
        ]}
      >
        {/* Character Animation */}
        <View style={styles.characterContainer}>
          <LottieView
            source={require('@/assets/lottie/digital-high-five.json')}
            autoPlay
            loop={false}
            style={styles.characterAnimation}
          />
        </View>

        {/* Title */}
        <Text style={styles.title}>{completionData.title}</Text>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          {/* Total XP Card */}
          <View style={[styles.statCard, styles.xpCard]}>
            <Text style={styles.statLabel}>TOTAL XP</Text>
            <View style={styles.statValueContainer}>
              <Text style={styles.xpIcon}>⚡</Text>
              <Text style={styles.statValue}>{completionData.stats.totalXP}</Text>
            </View>
          </View>

          {/* Accuracy Card */}
          <View style={[styles.statCard, styles.accuracyCard]}>
            <Text style={styles.statLabel}>GREAT</Text>
            <View style={styles.statValueContainer}>
              <Text style={styles.accuracyIcon}>✓</Text>
              <Text style={styles.statValue}>{completionData.stats.accuracy}%</Text>
            </View>
          </View>

          {/* Time Card */}
          <View style={[styles.statCard, styles.timeCard]}>
            <Text style={styles.statLabel}>QUICK</Text>
            <View style={styles.statValueContainer}>
              <Text style={styles.timeIcon}>⏱</Text>
              <Text style={styles.statValue}>{completionData.stats.timeSpent}</Text>
            </View>
          </View>
        </View>

        {/* Claim XP Button */}
        <TouchableOpacity 
          style={styles.claimButton}
          onPress={handleClaimXP}
          activeOpacity={0.8}
        >
          <Text style={styles.claimButtonText}>CLAIM XP</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  characterContainer: {
    marginBottom: 40,
    alignItems: 'center',
  },
  characterAnimation: {
    width: 200,
    height: 200,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fbbf24',
    fontFamily: 'Inter-Bold',
    marginBottom: 60,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 80,
    width: '100%',
    justifyContent: 'center',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  xpCard: {
    borderColor: '#fbbf24',
  },
  accuracyCard: {
    borderColor: '#10b981',
  },
  timeCard: {
    borderColor: '#3b82f6',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
    color: '#6b7280',
  },
  statValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
    color: '#1e293b',
  },
  xpIcon: {
    fontSize: 20,
    color: '#fbbf24',
  },
  accuracyIcon: {
    fontSize: 20,
    color: '#10b981',
  },
  timeIcon: {
    fontSize: 20,
    color: '#3b82f6',
  },
  claimButton: {
    backgroundColor: '#4f46e5',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  claimButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
}); 