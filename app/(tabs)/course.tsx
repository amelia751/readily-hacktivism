import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowRight, BookOpen, CircleCheck as CheckCircle, ChevronRight, Clock, Lock, Play, Star, Volume2, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: number; // in minutes
  type: 'lesson' | 'practice' | 'story' | 'conversation';
  status: 'locked' | 'available' | 'completed' | 'current';
  keyPoints: string[];
  vocabulary: { word: string; translation: string }[];
  grammarPoint?: string;
  aiIntroduction: string;
  practiceType?: 'listening' | 'translation' | 'matching' | 'fillBlank';
}

interface Chapter {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
  progress: number;
  isUnlocked: boolean;
  estimatedTime: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

const mockCourse: Chapter[] = [
  {
    id: '1',
    title: 'Spanish Basics',
    description: 'Learn fundamental Spanish greetings, introductions, and basic phrases',
    progress: 75,
    isUnlocked: true,
    estimatedTime: 45,
    difficulty: 'beginner',
    lessons: [
      {
        id: '1-1',
        title: 'Greetings & Introductions',
        description: 'Learn how to greet people and introduce yourself in Spanish',
        duration: 8,
        type: 'lesson',
        status: 'completed',
        aiIntroduction: "¡Hola! I'm Sofia, your Spanish tutor. Today we'll learn the most important greetings and how to introduce yourself. These are the first words you'll use when meeting Spanish speakers!",
        keyPoints: [
          'Basic greetings for different times of day',
          'How to introduce yourself with name and origin',
          'Formal vs informal greetings',
          'Common responses to greetings'
        ],
        vocabulary: [
          { word: 'Hola', translation: 'Hello' },
          { word: 'Buenos días', translation: 'Good morning' },
          { word: 'Buenas tardes', translation: 'Good afternoon' },
          { word: 'Me llamo', translation: 'My name is' },
          { word: 'Soy de', translation: 'I am from' }
        ],
        grammarPoint: 'Using "ser" (to be) for introductions',
        practiceType: 'translation'
      },
      {
        id: '1-2',
        title: 'Numbers 1-20',
        description: 'Master Spanish numbers from one to twenty',
        duration: 6,
        type: 'lesson',
        status: 'completed',
        aiIntroduction: "¡Excelente! Now let's learn numbers in Spanish. Numbers are everywhere - telling time, shopping, giving your phone number. Let's make counting in Spanish as natural as breathing!",
        keyPoints: [
          'Numbers 1-10 with pronunciation',
          'Numbers 11-20 and their patterns',
          'Using numbers in everyday situations',
          'Pronunciation tips for tricky numbers'
        ],
        vocabulary: [
          { word: 'uno', translation: 'one' },
          { word: 'dos', translation: 'two' },
          { word: 'tres', translation: 'three' },
          { word: 'diez', translation: 'ten' },
          { word: 'veinte', translation: 'twenty' }
        ],
        practiceType: 'listening'
      },
      {
        id: '1-3',
        title: 'Family Members',
        description: 'Learn vocabulary for family relationships',
        duration: 10,
        type: 'lesson',
        status: 'current',
        aiIntroduction: "¡Perfecto! Family is so important in Spanish-speaking cultures. Today we'll learn how to talk about your family members and ask about others' families. ¡La familia es todo!",
        keyPoints: [
          'Immediate family vocabulary',
          'Extended family terms',
          'Asking about family members',
          'Cultural notes about family importance'
        ],
        vocabulary: [
          { word: 'familia', translation: 'family' },
          { word: 'padre', translation: 'father' },
          { word: 'madre', translation: 'mother' },
          { word: 'hermano', translation: 'brother' },
          { word: 'hermana', translation: 'sister' }
        ],
        grammarPoint: 'Possessive adjectives (mi, tu, su)',
        practiceType: 'matching'
      },
      {
        id: '1-4',
        title: 'Café Conversation',
        description: 'Practice ordering at a café through roleplay',
        duration: 12,
        type: 'conversation',
        status: 'available',
        aiIntroduction: "¡Fantástico! Let's put everything together in a real conversation. Imagine you're at a café in Madrid - let's practice ordering coffee and having a friendly chat with the barista!",
        keyPoints: [
          'Ordering food and drinks',
          'Polite expressions and courtesy',
          'Asking for the bill',
          'Small talk with service staff'
        ],
        vocabulary: [
          { word: 'café', translation: 'coffee' },
          { word: 'por favor', translation: 'please' },
          { word: 'gracias', translation: 'thank you' },
          { word: 'la cuenta', translation: 'the bill' },
          { word: '¿Cuánto cuesta?', translation: 'How much does it cost?' }
        ],
        practiceType: 'fillBlank'
      }
    ]
  },
  {
    id: '2',
    title: 'Daily Activities',
    description: 'Express daily routines, time, and common activities',
    progress: 25,
    isUnlocked: true,
    estimatedTime: 60,
    difficulty: 'beginner',
    lessons: [
      {
        id: '2-1',
        title: 'Telling Time',
        description: 'Learn to ask and tell time in Spanish',
        duration: 8,
        type: 'lesson',
        status: 'completed',
        aiIntroduction: "¡Hola de nuevo! Time is essential for organizing our day. Today we'll master telling time in Spanish so you can make appointments, catch trains, and never be late again!",
        keyPoints: [
          'Hour and minute expressions',
          'AM and PM in Spanish',
          'Asking "What time is it?"',
          'Time-related vocabulary'
        ],
        vocabulary: [
          { word: '¿Qué hora es?', translation: 'What time is it?' },
          { word: 'Son las', translation: "It's (plural hours)" },
          { word: 'Es la', translation: "It's (one o'clock)" },
          { word: 'y media', translation: 'and a half' },
          { word: 'y cuarto', translation: 'and a quarter' }
        ],
        practiceType: 'translation'
      },
      {
        id: '2-2',
        title: 'Daily Routine Verbs',
        description: 'Common verbs for describing your daily activities',
        duration: 10,
        type: 'lesson',
        status: 'available',
        aiIntroduction: "¡Muy bien! Now let's learn the verbs that describe what we do every day. From waking up to going to sleep, you'll be able to describe your entire routine in Spanish!",
        keyPoints: [
          'Morning routine verbs',
          'Work and study activities',
          'Evening routine verbs',
          'Verb conjugation basics'
        ],
        vocabulary: [
          { word: 'levantarse', translation: 'to get up' },
          { word: 'desayunar', translation: 'to have breakfast' },
          { word: 'trabajar', translation: 'to work' },
          { word: 'estudiar', translation: 'to study' },
          { word: 'dormir', translation: 'to sleep' }
        ],
        grammarPoint: 'Present tense regular verbs',
        practiceType: 'matching'
      },
      {
        id: '2-3',
        title: 'Weekend Plans',
        description: 'Talk about leisure activities and weekend plans',
        duration: 12,
        type: 'story',
        status: 'locked',
        aiIntroduction: "¡Excelente progreso! Weekends are for fun and relaxation. Let's learn how to talk about your hobbies, make plans with friends, and enjoy your free time in Spanish!",
        keyPoints: [
          'Leisure activity vocabulary',
          'Making plans and invitations',
          'Expressing preferences',
          'Weekend-specific expressions'
        ],
        vocabulary: [
          { word: 'fin de semana', translation: 'weekend' },
          { word: 'ir al cine', translation: 'to go to the movies' },
          { word: 'hacer deporte', translation: 'to do sports' },
          { word: 'salir con amigos', translation: 'to go out with friends' },
          { word: 'descansar', translation: 'to rest' }
        ],
        practiceType: 'listening'
      }
    ]
  },
  {
    id: '3',
    title: 'Food & Dining',
    description: 'Navigate restaurants, order food, and discuss culinary preferences',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 75,
    difficulty: 'intermediate',
    lessons: [
      {
        id: '3-1',
        title: 'Restaurant Vocabulary',
        description: 'Essential words for dining out',
        duration: 10,
        type: 'lesson',
        status: 'locked',
        aiIntroduction: "¡Bienvenidos! Food is a huge part of Spanish culture. Today we'll learn everything you need to enjoy amazing meals at Spanish restaurants. ¡Buen provecho!",
        keyPoints: [
          'Restaurant items and utensils',
          'Menu sections and food types',
          'Ordering politely',
          'Dietary restrictions and preferences'
        ],
        vocabulary: [
          { word: 'restaurante', translation: 'restaurant' },
          { word: 'menú', translation: 'menu' },
          { word: 'camarero', translation: 'waiter' },
          { word: 'plato', translation: 'dish/plate' },
          { word: 'bebida', translation: 'drink' }
        ],
        practiceType: 'translation'
      }
    ]
  }
];

export default function CourseScreen() {
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [showAIIntro, setShowAIIntro] = useState(false);
  const [currentStep, setCurrentStep] = useState<'intro' | 'keypoints' | 'practice'>('intro');
  const [showCongrats, setShowCongrats] = useState(false);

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

  const handleChapterPress = (chapter: Chapter) => {
    if (chapter.isUnlocked) {
      setSelectedChapter(chapter);
    }
  };

  const handleLessonPress = (lesson: Lesson) => {
    if (lesson.status !== 'locked') {
      setSelectedLesson(lesson);
      setShowLessonModal(true);
      setCurrentStep('intro');
      setShowAIIntro(true);
    }
  };

  const handleContinue = () => {
    if (currentStep === 'intro') {
      setShowAIIntro(false);
      setCurrentStep('keypoints');
    } else if (currentStep === 'keypoints') {
      setCurrentStep('practice');
      // Navigate to practice screen
      router.push('/practice');
      setShowLessonModal(false);
    }
  };

  const handleLessonComplete = () => {
    setShowCongrats(true);
    setTimeout(() => {
      setShowCongrats(false);
      setShowLessonModal(false);
      setSelectedLesson(null);
    }, 3000);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return '#10b981';
      case 'intermediate': return '#f59e0b';
      case 'advanced': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={20} color="#10b981" strokeWidth={2} />;
      case 'current':
        return <Play size={20} color="#4f46e5" strokeWidth={2} />;
      case 'available':
        return <Play size={20} color="#6b7280" strokeWidth={2} />;
      case 'locked':
        return <Lock size={20} color="#9ca3af" strokeWidth={2} />;
      default:
        return null;
    }
  };

  const renderChapterCard = (chapter: Chapter) => (
    <TouchableOpacity
      key={chapter.id}
      style={[
        styles.chapterCard,
        !chapter.isUnlocked && styles.lockedChapter
      ]}
      onPress={() => handleChapterPress(chapter)}
      activeOpacity={chapter.isUnlocked ? 0.8 : 1}
    >
      <LinearGradient
        colors={chapter.isUnlocked ? ['#4f46e5', '#7c3aed'] : ['#9ca3af', '#6b7280']}
        style={styles.chapterGradient}
      >
        <View style={styles.chapterHeader}>
          <View style={styles.chapterInfo}>
            <Text style={styles.chapterTitle}>{chapter.title}</Text>
            <Text style={styles.chapterDescription}>{chapter.description}</Text>
          </View>
          
          <View style={styles.chapterMeta}>
            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(chapter.difficulty) }]}>
              <Text style={styles.difficultyText}>{chapter.difficulty}</Text>
            </View>
            {!chapter.isUnlocked && (
              <Lock size={24} color="rgba(255,255,255,0.8)" strokeWidth={2} />
            )}
          </View>
        </View>

        <View style={styles.chapterStats}>
          <View style={styles.statItem}>
            <Clock size={16} color="rgba(255,255,255,0.8)" strokeWidth={2} />
            <Text style={styles.statText}>{chapter.estimatedTime} min</Text>
          </View>
          
          <View style={styles.statItem}>
            <BookOpen size={16} color="rgba(255,255,255,0.8)" strokeWidth={2} />
            <Text style={styles.statText}>{chapter.lessons.length} lessons</Text>
          </View>
        </View>

        {chapter.isUnlocked && (
          <View style={styles.progressSection}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${chapter.progress}%` }]} />
            </View>
            <Text style={styles.progressText}>{chapter.progress}% complete</Text>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderLessonModal = () => (
    <Modal
      visible={showLessonModal}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={() => setShowLessonModal(false)}
    >
      <SafeAreaView style={styles.modalContainer}>
        {/* Modal Header */}
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowLessonModal(false)}>
            <X size={24} color="#111827" strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>{selectedLesson?.title}</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* AI Introduction */}
        {showAIIntro && selectedLesson && (
          <View style={styles.aiIntroContainer}>
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.aiIntroGradient}
            >
              <View style={styles.aiTutorSection}>
                <Image 
                  source={{ uri: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop' }}
                  style={styles.tutorAvatar}
                />
                <View style={styles.tutorInfo}>
                  <Text style={styles.tutorName}>Sofia</Text>
                  <Text style={styles.tutorRole}>Your Spanish Tutor</Text>
                </View>
                <TouchableOpacity style={styles.audioButton}>
                  <Volume2 size={20} color="white" strokeWidth={2} />
                </TouchableOpacity>
              </View>

              <View style={styles.speechBubble}>
                <Text style={styles.aiIntroText}>{selectedLesson.aiIntroduction}</Text>
              </View>

              <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
                <Text style={styles.continueButtonText}>Continue</Text>
                <ArrowRight size={20} color="#4f46e5" strokeWidth={2} />
              </TouchableOpacity>
            </LinearGradient>
          </View>
        )}

        {/* Key Points */}
        {currentStep === 'keypoints' && selectedLesson && (
          <ScrollView style={styles.keyPointsContainer} showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>What You'll Learn</Text>
            
            <View style={styles.keyPointsList}>
              {selectedLesson.keyPoints.map((point, index) => (
                <View key={index} style={styles.keyPointItem}>
                  <View style={styles.keyPointNumber}>
                    <Text style={styles.keyPointNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.keyPointText}>{point}</Text>
                </View>
              ))}
            </View>

            {selectedLesson.vocabulary.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Key Vocabulary</Text>
                <View style={styles.vocabularyGrid}>
                  {selectedLesson.vocabulary.map((item, index) => (
                    <View key={index} style={styles.vocabularyCard}>
                      <Text style={styles.vocabularyWord}>{item.word}</Text>
                      <Text style={styles.vocabularyTranslation}>{item.translation}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            {selectedLesson.grammarPoint && (
              <>
                <Text style={styles.sectionTitle}>Grammar Focus</Text>
                <View style={styles.grammarCard}>
                  <Text style={styles.grammarText}>{selectedLesson.grammarPoint}</Text>
                </View>
              </>
            )}

            <TouchableOpacity style={styles.startPracticeButton} onPress={handleContinue}>
              <LinearGradient
                colors={['#4f46e5', '#7c3aed']}
                style={styles.startPracticeGradient}
              >
                <Text style={styles.startPracticeText}>Start Practice</Text>
                <Play size={20} color="white" strokeWidth={2} />
              </LinearGradient>
            </TouchableOpacity>
          </ScrollView>
        )}

        {/* Congratulations Screen */}
        {showCongrats && (
          <View style={styles.congratsContainer}>
            <LinearGradient
              colors={['#10b981', '#059669']}
              style={styles.congratsGradient}
            >
              <Star size={64} color="#fbbf24" fill="#fbbf24" strokeWidth={2} />
              <Text style={styles.congratsTitle}>¡Excelente!</Text>
              <Text style={styles.congratsSubtitle}>You completed the lesson!</Text>
              <Text style={styles.congratsMessage}>
                Great job mastering {selectedLesson?.title}. You're making amazing progress!
              </Text>
            </LinearGradient>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );

  const renderChapterLessons = (chapter: Chapter) => (
    <View style={styles.lessonsContainer}>
      <Text style={styles.lessonsTitle}>Lessons in {chapter.title}</Text>
      
      {chapter.lessons.map((lesson, index) => (
        <TouchableOpacity
          key={lesson.id}
          style={[
            styles.lessonCard,
            lesson.status === 'locked' && styles.lockedLesson
          ]}
          onPress={() => handleLessonPress(lesson)}
          activeOpacity={lesson.status !== 'locked' ? 0.8 : 1}
        >
          <View style={styles.lessonContent}>
            <View style={styles.lessonHeader}>
              <View style={styles.lessonNumber}>
                <Text style={styles.lessonNumberText}>{index + 1}</Text>
              </View>
              
              <View style={styles.lessonInfo}>
                <Text style={[
                  styles.lessonTitle,
                  lesson.status === 'locked' && styles.lockedText
                ]}>
                  {lesson.title}
                </Text>
                <Text style={[
                  styles.lessonDescription,
                  lesson.status === 'locked' && styles.lockedText
                ]}>
                  {lesson.description}
                </Text>
              </View>

              <View style={styles.lessonMeta}>
                {getStatusIcon(lesson.status)}
              </View>
            </View>

            <View style={styles.lessonFooter}>
              <View style={styles.lessonStats}>
                <Clock size={14} color="#6b7280" strokeWidth={2} />
                <Text style={styles.lessonDuration}>{lesson.duration} min</Text>
              </View>
              
              <View style={styles.lessonType}>
                <Text style={styles.lessonTypeText}>{lesson.type}</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <BookOpen size={24} color="#4f46e5" strokeWidth={2} />
          <Text style={styles.headerTitle}>Spanish Course</Text>
        </View>
      </View>

      {/* Content */}
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          {!selectedChapter ? (
            <>
              <Text style={styles.sectionTitle}>Your Learning Path</Text>
              <Text style={styles.sectionSubtitle}>
                Follow our structured course to master Spanish step by step
              </Text>
              
              <View style={styles.chaptersContainer}>
                {mockCourse.map(renderChapterCard)}
              </View>
            </>
          ) : (
            <>
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => setSelectedChapter(null)}
              >
                <ChevronRight size={20} color="#4f46e5" strokeWidth={2} style={{ transform: [{ rotate: '180deg' }] }} />
                <Text style={styles.backButtonText}>Back to Chapters</Text>
              </TouchableOpacity>
              
              {renderChapterLessons(selectedChapter)}
            </>
          )}
        </ScrollView>
      </Animated.View>

      {/* Lesson Modal */}
      {renderLessonModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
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
    marginBottom: 24,
  },
  chaptersContainer: {
    gap: 16,
  },
  chapterCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  lockedChapter: {
    opacity: 0.7,
  },
  chapterGradient: {
    padding: 20,
  },
  chapterHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  chapterInfo: {
    flex: 1,
    marginRight: 16,
  },
  chapterTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
    marginBottom: 4,
  },
  chapterDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
  chapterMeta: {
    alignItems: 'flex-end',
    gap: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
    textTransform: 'capitalize',
  },
  chapterStats: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter-Medium',
  },
  progressSection: {
    gap: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter-Medium',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    paddingVertical: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#4f46e5',
    fontFamily: 'Inter-Medium',
  },
  lessonsContainer: {
    gap: 16,
  },
  lessonsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
    marginBottom: 16,
  },
  lessonCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  lockedLesson: {
    opacity: 0.6,
  },
  lessonContent: {
    gap: 12,
  },
  lessonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  lessonNumber: {
    width: 32,
    height: 32,
    backgroundColor: '#4f46e5',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
  },
  lessonInfo: {
    flex: 1,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
    marginBottom: 2,
  },
  lessonDescription: {
    fontSize: 14,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
  },
  lockedText: {
    color: '#9ca3af',
  },
  lessonMeta: {
    alignItems: 'center',
  },
  lessonFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 44,
  },
  lessonStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  lessonDuration: {
    fontSize: 12,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
  },
  lessonType: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  lessonTypeText: {
    fontSize: 12,
    color: '#64748b',
    fontFamily: 'Inter-Medium',
    textTransform: 'capitalize',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
  },
  aiIntroContainer: {
    flex: 1,
    margin: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  aiIntroGradient: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  aiTutorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  tutorAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: 'white',
  },
  tutorInfo: {
    flex: 1,
  },
  tutorName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
  },
  tutorRole: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter-Regular',
  },
  audioButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 12,
    borderRadius: 20,
  },
  speechBubble: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  aiIntroText: {
    fontSize: 16,
    color: '#1e293b',
    fontFamily: 'Inter-Regular',
    lineHeight: 24,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4f46e5',
    fontFamily: 'Inter-Bold',
  },
  keyPointsContainer: {
    flex: 1,
    padding: 20,
  },
  keyPointsList: {
    gap: 16,
    marginBottom: 32,
  },
  keyPointItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  keyPointNumber: {
    width: 24,
    height: 24,
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyPointNumberText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
  },
  keyPointText: {
    flex: 1,
    fontSize: 14,
    color: '#1e293b',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
  vocabularyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  vocabularyCard: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
    minWidth: (width - 64) / 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  vocabularyWord: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
    marginBottom: 2,
  },
  vocabularyTranslation: {
    fontSize: 14,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
  },
  grammarCard: {
    backgroundColor: '#ede9fe',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#8b5cf6',
    marginBottom: 32,
  },
  grammarText: {
    fontSize: 14,
    color: '#1e293b',
    fontFamily: 'Inter-Medium',
  },
  startPracticeButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
  },
  startPracticeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  startPracticeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
  },
  congratsContainer: {
    flex: 1,
    margin: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  congratsGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  congratsTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
    marginTop: 20,
    marginBottom: 8,
  },
  congratsSubtitle: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter-Medium',
    marginBottom: 16,
  },
  congratsMessage: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 24,
  },
});