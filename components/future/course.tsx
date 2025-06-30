import { CourseToggle } from '@/components/courseToggle';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { Course, fetchCourse, useUser, useUserCourses } from '@/lib/queries';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowRight, BookOpen, Calendar, ChevronRight, Clock, Mic, Play, Star, Target, TrendingUp, Volume2, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, Modal, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { mockCourse, type Chapter, type Exercise, type Lesson } from '../../lessons/content';

const { width } = Dimensions.get('window');

const PROFICIENCY_LEVELS = [
  { level: 0, name: 'A1', description: 'Beginner', color: '#ef4444' },
  { level: 1, name: 'A2', description: 'Elementary', color: '#f97316' },
  { level: 2, name: 'B1', description: 'Intermediate', color: '#eab308' },
  { level: 3, name: 'B2', description: 'Upper Intermediate', color: '#22c55e' },
  { level: 4, name: 'C1', description: 'Advanced', color: '#3b82f6' },
  { level: 5, name: 'C2', description: 'Proficient', color: '#8b5cf6' },
];

const LEARNING_STATS = [
  { icon: TrendingUp, label: 'Streak', value: '7 days', color: '#ef4444' },
  { icon: Target, label: 'Goal', value: '15 min/day', color: '#3b82f6' },
  { icon: Star, label: 'XP This Week', value: '450', color: '#eab308' },
  { icon: Calendar, label: 'Total Days', value: '23', color: '#22c55e' },
];

const COURSE_PROGRESS = [
  { skill: 'Vocabulary', progress: 75, total: 500, color: '#3b82f6' },
  { skill: 'Grammar', progress: 60, total: 200, color: '#22c55e' },
  { skill: 'Listening', progress: 45, total: 150, color: '#f59e0b' },
  { skill: 'Speaking', progress: 30, total: 100, color: '#ef4444' },
];

export default function CourseScreen() {
  const router = useRouter();
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const { data: user } = useUser();
  const { data: userCourses = [] } = useUserCourses(user?.id);
  
  const course: Course = courseRaw || {};
  const current_learn = course.current_learn || '';
  const current_instruct = course.current_instruct || '';
  const current_level = course.current_level || 0;

  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [currentStep, setCurrentStep] = useState<'intro' | 'keypoints' | 'vocabulary' | 'cultural' | 'dialogue' | 'exercises'>('intro');
  const [currentExercise, setCurrentExercise] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{ [key: string]: any }>({});
  const [showCongrats, setShowCongrats] = useState(false);
  const [lessonProgress, setLessonProgress] = useState(0);
  const [isRecording, setIsRecording] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Get language information
  const learnLanguage = LEARN_LANGUAGES.find(l => l.code === current_learn);
  const instructLanguage = NATIVE_LANGUAGES.find(l => l.code === current_instruct);
  const currentProficiency = PROFICIENCY_LEVELS[current_level] || PROFICIENCY_LEVELS[0];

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

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: lessonProgress,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [lessonProgress]);

  const handleChapterPress = (chapter: Chapter) => {
    setSelectedChapter(chapter);
  };

  const handleLessonPress = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setShowLessonModal(true);
    setCurrentStep('intro');
    setLessonProgress(0);
    setCurrentExercise(0);
    setUserAnswers({});
  };

  const handleContinue = () => {
    const steps = ['intro', 'keypoints', 'vocabulary', 'cultural', 'dialogue', 'exercises'];
    const currentIndex = steps.indexOf(currentStep);
    const newProgress = ((currentIndex + 1) / steps.length) * 100;
    setLessonProgress(newProgress);

    if (currentStep === 'intro') {
      setCurrentStep('keypoints');
    } else if (currentStep === 'keypoints') {
      setCurrentStep('vocabulary');
    } else if (currentStep === 'vocabulary') {
      setCurrentStep('cultural');
    } else if (currentStep === 'cultural') {
      setCurrentStep('dialogue');
    } else if (currentStep === 'dialogue') {
      setCurrentStep('exercises');
    } else if (currentStep === 'exercises') {
      if (currentExercise < (selectedLesson?.exercises.length || 0) - 1) {
        setCurrentExercise(currentExercise + 1);
      } else {
        handleLessonComplete();
      }
    }
  };

  const handleLessonComplete = () => {
    setShowCongrats(true);
    setLessonProgress(100);
    setTimeout(() => {
      setShowCongrats(false);
      setShowLessonModal(false);
      setSelectedLesson(null);
      setSelectedChapter(null);
    }, 3000);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'A1': return '#10b981';
      case 'A2': return '#22c55e';
      case 'B1': return '#f59e0b';
      case 'B2': return '#f97316';
      case 'C1': return '#ef4444';
      case 'C2': return '#dc2626';
      default: return '#6b7280';
    }
  };



  const renderExercise = (exercise: Exercise) => {
    switch (exercise.type) {
      case 'multipleChoice':
        return (
          <View className="bg-white p-5 rounded-xl shadow-md">
            <Text className="text-lg font-bold text-gray-800 font-inter-bold mb-5 text-center">
              {exercise.question}
            </Text>
            <View className="gap-3">
              {exercise.options?.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  className={`bg-slate-50 p-4 rounded-xl border-2 ${
                    userAnswers[exercise.id] === option 
                      ? 'bg-indigo-50 border-indigo-500' 
                      : 'border-slate-200'
                  }`}
                  onPress={() => setUserAnswers({...userAnswers, [exercise.id]: option})}
                >
                  <Text className={`text-base font-inter-medium text-center ${
                    userAnswers[exercise.id] === option 
                      ? 'text-indigo-600 font-bold' 
                      : 'text-gray-800'
                  }`}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 'listening':
        return (
          <View className="bg-white p-5 rounded-xl shadow-md">
            <Text className="text-lg font-bold text-gray-800 font-inter-bold mb-5 text-center">
              {exercise.question}
            </Text>
            
            {/* Audio Player */}
            <View className="items-center mb-5">
              <TouchableOpacity className="bg-blue-500 w-16 h-16 rounded-full items-center justify-center shadow-lg mb-3">
                <Play size={24} color="white" strokeWidth={2} />
              </TouchableOpacity>
              <Text className="text-sm text-gray-600 font-inter-regular">
                Tap to play audio
              </Text>
            </View>

            <View className="gap-3">
              {exercise.options?.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  className={`bg-slate-50 p-4 rounded-xl border-2 ${
                    userAnswers[exercise.id] === option 
                      ? 'bg-blue-50 border-blue-500' 
                      : 'border-slate-200'
                  }`}
                  onPress={() => setUserAnswers({...userAnswers, [exercise.id]: option})}
                >
                  <Text className={`text-base font-inter-medium text-center ${
                    userAnswers[exercise.id] === option 
                      ? 'text-blue-600 font-bold' 
                      : 'text-gray-800'
                  }`}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 'ordering':
        return (
          <View className="bg-white p-5 rounded-xl shadow-md">
            <Text className="text-lg font-bold text-gray-800 font-inter-bold mb-5 text-center">
              {exercise.question}
            </Text>
            
            <Text className="text-sm text-gray-600 font-inter-regular mb-4 text-center">
              Drag the words to arrange them in the correct order
            </Text>

            <View className="gap-3 mb-4">
              {exercise.items?.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  className="bg-amber-50 p-4 rounded-xl border-2 border-amber-200 items-center"
                >
                  <Text className="text-base text-amber-800 font-inter-medium">
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View className="bg-slate-100 p-4 rounded-xl min-h-16 border-2 border-dashed border-slate-300">
              <Text className="text-sm text-gray-500 font-inter-regular text-center">
                Drop words here in correct order
              </Text>
            </View>
          </View>
        );

      case 'translation':
        return (
          <View className="bg-white p-5 rounded-xl shadow-md">
            <Text className="text-lg font-bold text-gray-800 font-inter-bold mb-5 text-center">
              {exercise.question}
            </Text>
            
            {/* Source Text */}
            <View className="bg-emerald-50 p-4 rounded-xl border-l-4 border-emerald-500 mb-4">
              <Text className="text-base text-emerald-800 font-inter-medium text-center">
                "{exercise.sourceText}"
              </Text>
            </View>

            {/* Hints */}
            {exercise.hints && exercise.hints.length > 0 && (
              <View className="mb-4">
                <Text className="text-sm font-bold text-gray-700 font-inter-bold mb-2">
                  💡 Hints:
                </Text>
                {exercise.hints.map((hint, index) => (
                  <Text key={index} className="text-sm text-gray-600 font-inter-regular mb-1">
                    • {hint}
                  </Text>
                ))}
              </View>
            )}

            {/* Text Input Area */}
            <View className="bg-slate-50 p-4 rounded-xl border-2 border-slate-200 min-h-20">
              <Text className="text-sm text-gray-500 font-inter-regular">
                Type your translation here...
              </Text>
            </View>

            {/* Check Answer Button */}
            <TouchableOpacity 
              className="bg-emerald-500 p-3 rounded-xl mt-4"
              onPress={() => {
                // Handle answer checking logic here
                console.log('Check translation answer');
              }}
            >
              <Text className="text-white font-bold text-center font-inter-bold">
                Check Answer
              </Text>
            </TouchableOpacity>
          </View>
        );

      case 'speaking':
        return (
          <View className="bg-white p-5 rounded-xl shadow-md">
            <Text className="text-lg font-bold text-gray-800 font-inter-bold mb-5 text-center">
              {exercise.question}
            </Text>
            <View className="items-center gap-4">
              <TouchableOpacity
                className={`w-20 h-20 rounded-full items-center justify-center shadow-lg ${
                  isRecording ? 'bg-red-600 scale-110' : 'bg-red-500'
                }`}
                onPress={() => setIsRecording(!isRecording)}
                style={{
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.2,
                  shadowRadius: 8,
                  elevation: 8,
                }}
              >
                <Mic size={32} color="white" strokeWidth={2} />
              </TouchableOpacity>
              <Text className="text-sm text-gray-600 font-inter-regular text-center">
                {isRecording ? 'Recording... Tap to stop' : 'Tap to start recording'}
              </Text>
            </View>
          </View>
        );

      case 'matching':
        return (
          <View className="bg-white p-5 rounded-xl shadow-md">
            <Text className="text-lg font-bold text-gray-800 font-inter-bold mb-5 text-center">
              {exercise.question}
            </Text>
            <View className="flex-row gap-4">
              <View className="flex-1 gap-3">
                {exercise.pairs?.map((pair, index) => (
                  <TouchableOpacity key={`left-${index}`} className="bg-slate-50 p-4 rounded-xl border-2 border-slate-200 items-center">
                    <Text className="text-sm text-gray-800 font-inter-medium">
                      {pair.left}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View className="flex-1 gap-3">
                {exercise.pairs?.map((pair, index) => (
                  <TouchableOpacity key={`right-${index}`} className="bg-slate-50 p-4 rounded-xl border-2 border-slate-200 items-center">
                    <Text className="text-sm text-gray-800 font-inter-medium">
                      {pair.right}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        );

      default:
        return (
          <View className="bg-white p-5 rounded-xl shadow-md">
            <Text className="text-lg font-bold text-gray-800 font-inter-bold mb-5 text-center">
              {exercise.question}
            </Text>
            <Text className="text-sm text-gray-600 font-inter-regular text-center italic">
              Exercise type: {exercise.type}
            </Text>
          </View>
        );
    }
  };

  const renderChapterCard = (chapter: Chapter) => (
    <TouchableOpacity
      key={chapter.id}
      className="bg-white rounded-2xl p-5 mb-4 border border-slate-200 shadow-sm"
      onPress={() => handleChapterPress(chapter)}
      activeOpacity={0.8}
    >
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-lg font-bold text-gray-800 font-inter-bold flex-1">
          {chapter.title}
        </Text>
        <Text className="text-sm font-medium text-gray-600 font-inter-medium ml-2">
          {chapter.description}
        </Text>
      </View>
      
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-base font-medium text-indigo-600 font-inter-medium">
          {chapter.culturalTheme}
        </Text>
        <View 
          className="px-3 py-1 rounded-full"
          style={{ backgroundColor: getDifficultyColor(chapter.difficulty) }}
        >
          <Text className="text-white text-sm font-bold font-inter-bold">
            {chapter.difficulty}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Clock size={14} color="#6b7280" strokeWidth={2} />
          <Text className="text-sm text-gray-600 font-inter-regular ml-1">
            {chapter.estimatedTime} min
          </Text>
        </View>
        
        <View className="flex-row items-center">
          <BookOpen size={14} color="#6b7280" strokeWidth={2} />
          <Text className="text-sm text-gray-600 font-inter-regular ml-1">
            {chapter.lessons.length} lessons
          </Text>
        </View>
        
        <View className="flex-row items-center">
          <Star size={14} color="#fbbf24" strokeWidth={2} />
          <Text className="text-sm text-amber-500 font-inter-medium ml-1">
            {chapter.totalXP} XP
          </Text>
        </View>
        
        <View className="flex-row items-center">
          <ChevronRight size={16} color="#4f46e5" strokeWidth={2} />
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderLessonModal = () => (
    <Modal
      visible={showLessonModal}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={() => setShowLessonModal(false)}
    >
      <View className="flex-1 bg-slate-50" style={{ marginTop: Platform.OS === 'ios' ? 50 : 25 }}>
        {/* Modal Header */}
        <View className="flex-row items-center justify-between px-5 py-4 bg-white border-b border-slate-200">
          <TouchableOpacity onPress={() => setShowLessonModal(false)}>
            <X size={24} color="#111827" strokeWidth={2} />
          </TouchableOpacity>
          <Text className="text-lg font-bold text-gray-800 font-inter-bold">
            {selectedLesson?.title}
          </Text>
          <View className="w-6" />
        </View>

        {/* Progress Bar */}
        <View className="flex-row items-center px-5 py-3 bg-white border-b border-slate-100">
          <View className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden mr-3">
            <Animated.View 
              className="h-full bg-indigo-600 rounded-full"
              style={{
                  width: progressAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                    extrapolate: 'clamp',
                  }),
              }}
            />
          </View>
          <Text className="text-sm font-bold text-indigo-600 font-inter-bold min-w-10 text-right">
            {Math.round(lessonProgress)}%
          </Text>
        </View>

        <ScrollView className="flex-1 p-5" showsVerticalScrollIndicator={false}>
          {/* AI Introduction */}
          {currentStep === 'intro' && selectedLesson && (
            <View className="rounded-2xl overflow-hidden mb-5">
              <LinearGradient
                colors={['#667eea', '#764ba2']}
                className="p-6"
              >
                <View className="flex-row items-center gap-3 mb-5">
                  <Image 
                    source={{ uri: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop' }}
                    className="w-15 h-15 rounded-full border-3 border-white"
                  />
                  <View className="flex-1">
                    <Text className="text-xl font-bold text-white font-inter-bold">
                      Sofia
                    </Text>
                    <Text className="text-sm text-white/90 font-inter-regular">
                      Your Spanish Tutor
                    </Text>
                  </View>
                  <TouchableOpacity className="bg-white/20 p-3 rounded-full">
                    <Volume2 size={20} color="white" strokeWidth={2} />
                  </TouchableOpacity>
                </View>

                <View className="bg-white/95 rounded-2xl p-5">
                  <Text className="text-base text-gray-800 font-inter-regular leading-6">
                    {selectedLesson.aiIntroduction}
                  </Text>
                </View>
              </LinearGradient>
            </View>
          )}

          {/* Key Points */}
          {currentStep === 'keypoints' && selectedLesson && (
            <View className="mb-5">
              <Text className="text-xl font-bold text-gray-800 font-inter-bold mb-1">
                What You'll Master Today
              </Text>
              <Text className="text-sm text-gray-600 font-inter-regular mb-6">
                Master Spanish through structured, engaging lessons with cultural insights
              </Text>
              
              <View className="gap-3">
                {selectedLesson.keyPoints.map((point, index) => (
                  <View key={index} className="flex-row items-start gap-3 bg-white p-4 rounded-xl shadow-sm">
                    <View className="w-6 h-6 bg-indigo-600 rounded-full items-center justify-center">
                      <Text className="text-xs font-bold text-white font-inter-bold">
                        {index + 1}
                      </Text>
                    </View>
                    <Text className="flex-1 text-sm text-gray-800 font-inter-regular leading-5">
                      {point}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Vocabulary */}
          {currentStep === 'vocabulary' && selectedLesson?.vocabulary && (
            <View className="mb-5">
              <Text className="text-xl font-bold text-gray-800 font-inter-bold mb-6">
                Essential Vocabulary
              </Text>
              
              <View className="gap-3">
                {selectedLesson.vocabulary.map((item, index) => (
                  <View key={index} className="bg-white p-4 rounded-xl border-l-4 border-emerald-500 shadow-sm">
                    <View className="flex-row items-center justify-between mb-1">
                      <Text className="text-lg font-bold text-gray-800 font-inter-bold">
                        {item.word}
                      </Text>
                      <TouchableOpacity className="p-1">
                        <Volume2 size={16} color="#4f46e5" strokeWidth={2} />
                      </TouchableOpacity>
                    </View>
                    <Text className="text-sm text-gray-600 font-inter-regular mb-0.5">
                      {item.translation}
                    </Text>
                    <Text className="text-xs text-emerald-600 font-inter-medium italic">
                      {item.pronunciation}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Cultural Note */}
          {currentStep === 'cultural' && selectedLesson?.culturalNote && (
            <View className="mb-5">
              <Text className="text-xl font-bold text-gray-800 font-inter-bold mb-6">
                Cultural Insight
              </Text>
              
              <View className="bg-amber-50 p-5 rounded-xl border-l-4 border-amber-500 items-center">
                <Text className="text-3xl mb-3">🌍</Text>
                <Text className="text-sm text-amber-800 font-inter-regular leading-5 text-center">
                  {selectedLesson.culturalNote}
                </Text>
              </View>
            </View>
          )}

          {/* Dialogue */}
          {currentStep === 'dialogue' && selectedLesson?.dialogue && (
            <View className="mb-5">
              <Text className="text-xl font-bold text-gray-800 font-inter-bold mb-6">
                Sample Conversation
              </Text>
              
              <View className="gap-3">
                {selectedLesson.dialogue.map((line, index) => (
                  <View key={index} className="bg-white p-4 rounded-xl shadow-sm">
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-sm font-bold text-indigo-600 font-inter-bold">
                        {line.speaker}:
                      </Text>
                      <TouchableOpacity className="p-1">
                        <Volume2 size={14} color="#6b7280" strokeWidth={2} />
                      </TouchableOpacity>
                    </View>
                    <Text className="text-base text-gray-800 font-inter-medium mb-1">
                      {line.text}
                    </Text>
                    <Text className="text-sm text-gray-600 font-inter-regular italic">
                      {line.translation}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Exercises */}
          {currentStep === 'exercises' && selectedLesson?.exercises && (
            <View className="mb-5">
              <Text className="text-xl font-bold text-gray-800 font-inter-bold mb-6">
                Practice Exercise {currentExercise + 1} of {selectedLesson.exercises.length}
              </Text>
              
              {renderExercise(selectedLesson.exercises[currentExercise])}
            </View>
          )}
        </ScrollView>

        {/* Continue Button */}
        <View className="p-5 bg-white border-t border-slate-200">
          <TouchableOpacity 
            className="rounded-xl overflow-hidden shadow-md"
            onPress={handleContinue}
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <LinearGradient
              colors={['#4f46e5', '#7c3aed']}
              className="flex-row items-center justify-center py-4 gap-2"
            >
              <Text className="text-white text-base font-bold font-inter-bold">
                {currentStep === 'exercises' && currentExercise === (selectedLesson?.exercises.length || 0) - 1 
                  ? 'Complete Lesson' 
                  : 'Continue'}
              </Text>
              <ArrowRight size={20} color="white" strokeWidth={2} />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Congratulations Screen */}
        {showCongrats && (
          <View className="absolute inset-0 bg-black/80 items-center justify-center">
            <LinearGradient
              colors={['#10b981', '#059669']}
              className="mx-5 rounded-2xl p-10 items-center shadow-2xl"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.25,
                shadowRadius: 16,
                elevation: 12,
              }}
            >
              <Star size={64} color="#fbbf24" fill="#fbbf24" strokeWidth={2} />
              <Text className="text-3xl font-bold text-white font-inter-bold mt-5 mb-2">
                ¡Excelente!
              </Text>
              <Text className="text-lg text-white/90 font-inter-medium mb-4">
                Lesson Complete!
              </Text>
              <Text className="text-base text-white/90 font-inter-regular text-center leading-6 mb-5">
                You've earned {selectedLesson?.completionReward} XP and mastered {selectedLesson?.title}!
              </Text>
              <View className="gap-2">
                <Text className="text-sm text-white/90 font-inter-medium text-center">
                  🎯 Progress: {Math.round(lessonProgress)}%
                </Text>
                <Text className="text-sm text-white/90 font-inter-medium text-center">
                  ⭐ XP Earned: {selectedLesson?.completionReward}
                </Text>
              </View>
            </LinearGradient>
          </View>
        )}
      </View>
    </Modal>
  );

  const renderChapterLessons = (chapter: Chapter) => (
    <View className="mt-4">
      <Text className="text-xl font-bold text-gray-800 font-inter-bold mb-4 px-6">
        Lessons
      </Text>
      
      {chapter.lessons.map((lesson, index) => (
        <TouchableOpacity
          key={lesson.id}
          className="bg-white mx-6 mb-3 p-4 rounded-xl border border-slate-200 shadow-sm"
          onPress={() => handleLessonPress(lesson)}
          activeOpacity={0.8}
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-base font-bold text-gray-800 font-inter-bold mb-1">
                {lesson.title}
              </Text>
              <Text className="text-sm text-gray-600 font-inter-regular mb-2">
                {lesson.description}
              </Text>
              <View className="flex-row items-center">
                <Clock size={12} color="#6b7280" strokeWidth={2} />
                <Text className="text-xs text-gray-500 font-inter-regular ml-1">
                  {lesson.duration} min
                </Text>
                <Star size={12} color="#fbbf24" strokeWidth={2} style={{ marginLeft: 12 }} />
                <Text className="text-xs text-amber-500 font-inter-medium ml-1">
                  {lesson.completionReward} XP
                </Text>
              </View>
            </View>
            
            <View className="ml-3">
              <Play size={20} color="#4f46e5" strokeWidth={2} />
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverviewTab = () => (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      {/* Current Course Header */}
      <View className="bg-white rounded-2xl p-6 mb-4 border border-slate-200 shadow-sm">
        <View className="flex-row items-center mb-4">
          <Image 
            source={{ uri: learnLanguage?.flag }} 
            className="w-16 h-16 rounded-full mr-4"
            defaultSource={{ uri: 'https://via.placeholder.com/64x64.png?text=🌐' }}
          />
          <View className="flex-1">
            <Text className="text-2xl font-bold text-gray-800 font-inter-bold">
              {learnLanguage?.label || 'Language Course'}
            </Text>
            <Text className="text-base text-gray-600 font-inter-regular">
              Learning from {instructLanguage?.label || 'English'}
            </Text>
            <View className="flex-row items-center mt-2">
              <View 
                className="px-3 py-1 rounded-full mr-2"
                style={{ backgroundColor: currentProficiency.color + '20' }}
              >
                <Text 
                  className="text-sm font-semibold font-inter-semibold"
                  style={{ color: currentProficiency.color }}
                >
                  {currentProficiency.name} - {currentProficiency.description}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      {/* Header */}
      <View className="pt-4 pb-3 bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between px-4 pb-2">
          <View className="flex-1">
            <Text className="text-lg font-semibold text-[#393B3C] font-inter-semibold">
              Course
            </Text>
            <Text className="text-sm text-gray-500 mt-0.5 font-inter-regular">
              Manage your learning journey
            </Text>
          </View>
          <View className={Platform.OS === 'android' ? 'mr-3' : 'mr-1'}>
            <CourseToggle />
          </View>
        </View>
      </View>
      
      {/* Content */}
      <Animated.View 
        className="flex-1"
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }}
      >
        <ScrollView showsVerticalScrollIndicator={false} className="px-4">
          {!selectedChapter ? (
            <>
              {/* Current Course Header */}
              <View className="bg-white rounded-2xl p-6 mt-4 mb-4 border border-slate-200 shadow-sm">
                <View className="flex-row items-center mb-4">
                  <Image 
                    source={{ uri: learnLanguage?.flag }} 
                    className="w-16 h-16 rounded-full mr-4"
                    defaultSource={{ uri: 'https://via.placeholder.com/64x64.png?text=🌐' }}
                  />
                  <View className="flex-1">
                    <Text className="text-2xl font-bold text-gray-800 font-inter-bold">
                      {learnLanguage?.label || 'Language Course'}
                    </Text>
                    <Text className="text-base text-gray-600 font-inter-regular">
                      Learning from {instructLanguage?.label || 'English'}
                    </Text>
                    <View className="flex-row items-center mt-2">
                      <View 
                        className="px-3 py-1 rounded-full mr-2"
                        style={{ backgroundColor: currentProficiency.color + '20' }}
                      >
                        <Text 
                          className="text-sm font-semibold font-inter-semibold"
                          style={{ color: currentProficiency.color }}
                        >
                          {currentProficiency.name} - {currentProficiency.description}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>

              {/* Course Chapters - Full Width */}
              <View className="mb-4">
                <Text className="text-xl font-semibold text-gray-800 font-inter-semibold mb-4 px-1">
                  Course Chapters
                </Text>
                {mockCourse.map(renderChapterCard)}
              </View>
            </>
          ) : (
            <View className="pt-4">
              {renderChapterLessons(selectedChapter)}
            </View>
          )}
        </ScrollView>
      </Animated.View>

      {/* Lesson Modal */}
      {renderLessonModal()}
    </SafeAreaView>
  );
}