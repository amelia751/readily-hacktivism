import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Award, BookOpen, Clock, Flame, Play, RotateCcw, Star, Target, Trophy, X, Zap } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface PracticeStats {
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  accuracy: number;
  streak: number;
  wordsLearned: number;
  timeSpent: number;
}

interface MasteredWord {
  id: string;
  word: string;
  translation: string;
  language: string;
  masteryLevel: number;
  lastPracticed: string;
}

interface MistakeWord {
  id: string;
  word: string;
  translation: string;
  language: string;
  incorrectCount: number;
  lastMistake: string;
  commonMistake: string;
}

const practiceStats: PracticeStats = {
  totalQuestions: 247,
  correctAnswers: 198,
  wrongAnswers: 49,
  accuracy: 80,
  streak: 12,
  wordsLearned: 156,
  timeSpent: 1240 // minutes
};

const masteredWords: MasteredWord[] = [
  { id: '1', word: 'hola', translation: 'hello', language: 'es', masteryLevel: 5, lastPracticed: '2 hours ago' },
  { id: '2', word: 'gracias', translation: 'thank you', language: 'es', masteryLevel: 5, lastPracticed: '1 day ago' },
  { id: '3', word: 'buenos días', translation: 'good morning', language: 'es', masteryLevel: 4, lastPracticed: '3 hours ago' },
  { id: '4', word: 'por favor', translation: 'please', language: 'es', masteryLevel: 5, lastPracticed: '5 hours ago' },
  { id: '5', word: 'adiós', translation: 'goodbye', language: 'es', masteryLevel: 4, lastPracticed: '1 day ago' },
  { id: '6', word: 'sí', translation: 'yes', language: 'es', masteryLevel: 5, lastPracticed: '4 hours ago' },
];

const mistakeWords: MistakeWord[] = [
  { id: '1', word: 'ser', translation: 'to be (permanent)', language: 'es', incorrectCount: 8, lastMistake: '1 hour ago', commonMistake: 'confused with "estar"' },
  { id: '2', word: 'estar', translation: 'to be (temporary)', language: 'es', incorrectCount: 6, lastMistake: '2 hours ago', commonMistake: 'confused with "ser"' },
  { id: '3', word: 'tener', translation: 'to have', language: 'es', incorrectCount: 4, lastMistake: '1 day ago', commonMistake: 'conjugation errors' },
  { id: '4', word: 'hacer', translation: 'to do/make', language: 'es', incorrectCount: 5, lastMistake: '3 hours ago', commonMistake: 'irregular forms' },
];

const practiceTypes = [
  {
    id: 'matching',
    title: 'Word Matching',
    description: 'Match words with their pronunciations',
    icon: '🎯',
    difficulty: 'Easy',
    estimatedTime: 5,
    color: ['#06d6a0', '#118ab2'],
    questionsCount: 15
  },
  {
    id: 'fillBlank',
    title: 'Fill in the Blank',
    description: 'Complete sentences with missing words',
    icon: '✏️',
    difficulty: 'Medium',
    estimatedTime: 8,
    color: ['#f72585', '#b5179e'],
    questionsCount: 12
  },
  {
    id: 'multipleChoice',
    title: 'Translation Quiz',
    description: 'Choose the correct translation',
    icon: '🧠',
    difficulty: 'Easy',
    estimatedTime: 6,
    color: ['#7209b7', '#480ca8'],
    questionsCount: 20
  },
  {
    id: 'sentenceBuilder',
    title: 'Sentence Builder',
    description: 'Build sentences from word blocks',
    icon: '🔧',
    difficulty: 'Hard',
    estimatedTime: 12,
    color: ['#ff6b35', '#f7931e'],
    questionsCount: 10
  },
  {
    id: 'mistakes',
    title: 'Review Mistakes',
    description: 'Practice words you got wrong',
    icon: '🔄',
    difficulty: 'Medium',
    estimatedTime: 10,
    color: ['#4361ee', '#3f37c9'],
    questionsCount: mistakeWords.length
  },
  {
    id: 'mastered',
    title: 'Reinforce Mastery',
    description: 'Keep mastered words fresh',
    icon: '⭐',
    difficulty: 'Easy',
    estimatedTime: 7,
    color: ['#ffd60a', '#ffbe0b'],
    questionsCount: 8
  }
];

export default function PracticeLessonScreen() {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'mastered' | 'mistakes'>('overview');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handlePracticePress = (practiceType: typeof practiceTypes[0]) => {
    router.push('/practice');
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return '#10b981';
      case 'Medium': return '#f59e0b';
      case 'Hard': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getMasteryStars = (level: number) => {
    return Array.from({ length: 5 }).map((_, index) => (
      <Star
        key={index}
        size={12}
        color={index < level ? "#fbbf24" : "#e5e7eb"}
        fill={index < level ? "#fbbf24" : "transparent"}
        strokeWidth={1}
      />
    ));
  };

  const renderOverviewTab = () => (
    <Animated.View 
      style={[
        styles.tabContent,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      {/* Stats Cards */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <LinearGradient colors={['#4f46e5', '#7c3aed']} style={styles.statGradient}>
            <Target size={24} color="white" strokeWidth={2} />
            <Text style={styles.statValue}>{practiceStats.accuracy}%</Text>
            <Text style={styles.statLabel}>Accuracy</Text>
          </LinearGradient>
        </View>

        <View style={styles.statCard}>
          <LinearGradient colors={['#10b981', '#059669']} style={styles.statGradient}>
            <Flame size={24} color="white" strokeWidth={2} />
            <Text style={styles.statValue}>{practiceStats.streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </LinearGradient>
        </View>

        <View style={styles.statCard}>
          <LinearGradient colors={['#f59e0b', '#d97706']} style={styles.statGradient}>
            <BookOpen size={24} color="white" strokeWidth={2} />
            <Text style={styles.statValue}>{practiceStats.wordsLearned}</Text>
            <Text style={styles.statLabel}>Words Learned</Text>
          </LinearGradient>
        </View>

        <View style={styles.statCard}>
          <LinearGradient colors={['#ef4444', '#dc2626']} style={styles.statGradient}>
            <Clock size={24} color="white" strokeWidth={2} />
            <Text style={styles.statValue}>{Math.floor(practiceStats.timeSpent / 60)}h</Text>
            <Text style={styles.statLabel}>Time Spent</Text>
          </LinearGradient>
        </View>
      </View>

      {/* Practice Types */}
      <View style={styles.practiceSection}>
        <Text style={styles.sectionTitle}>Choose Your Practice</Text>
        <Text style={styles.sectionSubtitle}>Select a practice type to improve your skills</Text>

        <View style={styles.practiceGrid}>
          {practiceTypes.map((practice, index) => (
            <TouchableOpacity
              key={practice.id}
              style={styles.practiceCard}
              onPress={() => handlePracticePress(practice)}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={practice.color}
                style={styles.practiceGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.practiceHeader}>
                  <Text style={styles.practiceEmoji}>{practice.icon}</Text>
                  <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(practice.difficulty) }]}>
                    <Text style={styles.difficultyText}>{practice.difficulty}</Text>
                  </View>
                </View>

                <View style={styles.practiceContent}>
                  <Text style={styles.practiceTitle}>{practice.title}</Text>
                  <Text style={styles.practiceDescription}>{practice.description}</Text>
                </View>

                <View style={styles.practiceFooter}>
                  <View style={styles.practiceInfo}>
                    <Clock size={14} color="rgba(255,255,255,0.8)" strokeWidth={2} />
                    <Text style={styles.practiceTime}>{practice.estimatedTime}min</Text>
                  </View>
                  <View style={styles.practiceInfo}>
                    <Target size={14} color="rgba(255,255,255,0.8)" strokeWidth={2} />
                    <Text style={styles.practiceQuestions}>{practice.questionsCount} questions</Text>
                  </View>
                </View>

                <TouchableOpacity style={styles.playButton}>
                  <Play size={16} color="white" strokeWidth={2} />
                </TouchableOpacity>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Animated.View>
  );

  const renderMasteredTab = () => (
    <Animated.View 
      style={[
        styles.tabContent,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      <View style={styles.masteredHeader}>
        <Award size={24} color="#fbbf24" strokeWidth={2} />
        <Text style={styles.masteredTitle}>Mastered Words ({masteredWords.length})</Text>
      </View>
      <Text style={styles.masteredSubtitle}>Words you've completely mastered</Text>

      <View style={styles.wordsList}>
        {masteredWords.map((word) => (
          <View key={word.id} style={styles.wordCard}>
            <View style={styles.wordHeader}>
              <View style={styles.wordInfo}>
                <Text style={styles.wordText}>{word.word}</Text>
                <Text style={styles.wordTranslation}>{word.translation}</Text>
              </View>
              <View style={styles.masteryLevel}>
                {getMasteryStars(word.masteryLevel)}
              </View>
            </View>
            <View style={styles.wordFooter}>
              <Text style={styles.lastPracticed}>Last practiced: {word.lastPracticed}</Text>
              <TouchableOpacity style={styles.practiceWordButton}>
                <Text style={styles.practiceWordText}>Practice</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </Animated.View>
  );

  const renderMistakesTab = () => (
    <Animated.View 
      style={[
        styles.tabContent,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      <View style={styles.mistakesHeader}>
        <RotateCcw size={24} color="#ef4444" strokeWidth={2} />
        <Text style={styles.mistakesTitle}>Review Mistakes ({mistakeWords.length})</Text>
      </View>
      <Text style={styles.mistakesSubtitle}>Words that need more practice</Text>

      <View style={styles.wordsList}>
        {mistakeWords.map((word) => (
          <View key={word.id} style={styles.mistakeCard}>
            <View style={styles.mistakeHeader}>
              <View style={styles.wordInfo}>
                <Text style={styles.wordText}>{word.word}</Text>
                <Text style={styles.wordTranslation}>{word.translation}</Text>
              </View>
              <View style={styles.mistakeCount}>
                <X size={16} color="#ef4444" strokeWidth={2} />
                <Text style={styles.mistakeCountText}>{word.incorrectCount}</Text>
              </View>
            </View>
            <View style={styles.mistakeDetails}>
              <Text style={styles.commonMistake}>Common mistake: {word.commonMistake}</Text>
              <Text style={styles.lastMistake}>Last mistake: {word.lastMistake}</Text>
            </View>
            <TouchableOpacity style={styles.reviewButton}>
              <Text style={styles.reviewButtonText}>Review Now</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#4f46e5', '#7c3aed']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Practice Hub</Text>
          <Text style={styles.headerSubtitle}>Strengthen your Spanish skills</Text>
        </View>
        
        <View style={styles.headerStats}>
          <View style={styles.headerStat}>
            <Zap size={16} color="#fbbf24" strokeWidth={2} />
            <Text style={styles.headerStatText}>2,450 XP</Text>
          </View>
          <View style={styles.headerStat}>
            <Trophy size={16} color="#fbbf24" strokeWidth={2} />
            <Text style={styles.headerStatText}>Level 5</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'overview' && styles.activeTab]}
          onPress={() => setSelectedTab('overview')}
        >
          <Target size={20} color={selectedTab === 'overview' ? '#4f46e5' : '#6b7280'} strokeWidth={2} />
          <Text style={[styles.tabText, selectedTab === 'overview' && styles.activeTabText]}>
            Overview
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'mastered' && styles.activeTab]}
          onPress={() => setSelectedTab('mastered')}
        >
          <Star size={20} color={selectedTab === 'mastered' ? '#4f46e5' : '#6b7280'} strokeWidth={2} />
          <Text style={[styles.tabText, selectedTab === 'mastered' && styles.activeTabText]}>
            Mastered
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, selectedTab === 'mistakes' && styles.activeTab]}
          onPress={() => setSelectedTab('mistakes')}
        >
          <RotateCcw size={20} color={selectedTab === 'mistakes' ? '#4f46e5' : '#6b7280'} strokeWidth={2} />
          <Text style={[styles.tabText, selectedTab === 'mistakes' && styles.activeTabText]}>
            Mistakes
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedTab === 'overview' && renderOverviewTab()}
        {selectedTab === 'mastered' && renderMasteredTab()}
        {selectedTab === 'mistakes' && renderMistakesTab()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Inter-Regular',
    marginTop: 2,
  },
  headerStats: {
    flexDirection: 'row',
    gap: 16,
  },
  headerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  headerStatText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#ede9fe',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  activeTabText: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    width: (width - 56) / 2,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statGradient: {
    padding: 20,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter-Medium',
    marginTop: 4,
  },
  practiceSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
    marginBottom: 20,
  },
  practiceGrid: {
    gap: 16,
  },
  practiceCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  practiceGradient: {
    padding: 20,
    position: 'relative',
  },
  practiceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  practiceEmoji: {
    fontSize: 32,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
  },
  practiceContent: {
    marginBottom: 16,
  },
  practiceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
    marginBottom: 4,
  },
  practiceDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
  practiceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  practiceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  practiceTime: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Inter-Medium',
  },
  practiceQuestions: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Inter-Medium',
  },
  playButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 8,
    borderRadius: 20,
  },
  masteredHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  masteredTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
  },
  masteredSubtitle: {
    fontSize: 14,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
    marginBottom: 20,
  },
  wordsList: {
    gap: 12,
  },
  wordCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  wordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  wordInfo: {
    flex: 1,
  },
  wordText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
  },
  wordTranslation: {
    fontSize: 14,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
    marginTop: 2,
  },
  masteryLevel: {
    flexDirection: 'row',
    gap: 2,
  },
  wordFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastPracticed: {
    fontSize: 12,
    color: '#94a3b8',
    fontFamily: 'Inter-Regular',
  },
  practiceWordButton: {
    backgroundColor: '#ede9fe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  practiceWordText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4f46e5',
    fontFamily: 'Inter-SemiBold',
  },
  mistakesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  mistakesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
  },
  mistakesSubtitle: {
    fontSize: 14,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
    marginBottom: 20,
  },
  mistakeCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
  },
  mistakeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  mistakeCount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  mistakeCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ef4444',
    fontFamily: 'Inter-SemiBold',
  },
  mistakeDetails: {
    marginBottom: 12,
  },
  commonMistake: {
    fontSize: 14,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
    marginBottom: 4,
  },
  lastMistake: {
    fontSize: 12,
    color: '#94a3b8',
    fontFamily: 'Inter-Regular',
  },
  reviewButton: {
    backgroundColor: '#fef2f2',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  reviewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ef4444',
    fontFamily: 'Inter-SemiBold',
  },
});