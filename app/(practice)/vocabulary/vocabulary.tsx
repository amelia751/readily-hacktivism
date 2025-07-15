import { CourseToggle } from '@/components/courseToggle';
import CustomAlert from '@/components/ui/CustomAlert';
import { fetchCourse, fetchUser } from '@/lib/queries';
import { deleteTokenFromDatabase, getUserTokens } from '@/utils/tokenTracking';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import LottieView from 'lottie-react-native';
import { ArrowLeft, Search, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, FlatList, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView, PanGestureHandler, State } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

interface VocabularyWord {
  text: string;
  first_encountered: string;
  last_clicked: string;
  click_count: number;
  days_without_click: number;
  total_days_learning: number;
  mastery_score: number;
  status: 'new' | 'learning' | 'mastered';
}

interface AlertConfig {
  visible: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  text: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

// Progress Circle Component
const ProgressCircle = ({ progress, size = 40, strokeWidth = 4 }: { progress: number; size?: number; strokeWidth?: number }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;
  
  // Color based on progress
  const getColor = (progress: number) => {
    if (progress >= 80) return '#10b981'; // green-500
    if (progress >= 60) return '#f59e0b'; // amber-500
    if (progress >= 40) return '#f97316'; // orange-500
    return '#ef4444'; // red-500
  };

  return (
    <View style={{ width: size, height: size }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: '#f3f4f6',
          position: 'relative',
          transform: [{ rotate: '-90deg' }],
        }}
      >
        <View
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: getColor(progress),
            borderRightColor: 'transparent',
            borderBottomColor: 'transparent',
            position: 'absolute',
            transform: [
              { rotate: `${(progress / 100) * 360}deg` }
            ],
          }}
        />
      </View>
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: size / 3, fontWeight: 'bold', color: getColor(progress) }}>
          {Math.round(progress)}
        </Text>
      </View>
    </View>
  );
};

// Vocabulary Item Component with Swipe Gesture
const VocabularyItem = ({ 
  item, 
  onDelete 
}: { 
  item: VocabularyWord; 
  onDelete: (word: VocabularyWord) => void; 
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const [isRevealed, setIsRevealed] = useState(false);

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    { useNativeDriver: true }
  );

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.state === State.END) {
      const { translationX, velocityX } = event.nativeEvent;
      
      // Only handle horizontal swipes with significant movement or velocity
      if (Math.abs(translationX) > 20 || Math.abs(velocityX) > 500) {
        if (translationX < -80 || velocityX < -500) {
          // Swipe left to reveal delete button
          setIsRevealed(true);
          Animated.spring(translateX, {
            toValue: -80,
            useNativeDriver: true,
          }).start();
        } else if ((translationX > 20 || velocityX > 500) && isRevealed) {
          // Swipe right to hide delete button
          setIsRevealed(false);
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        } else {
          // Snap back to current state
          Animated.spring(translateX, {
            toValue: isRevealed ? -80 : 0,
            useNativeDriver: true,
          }).start();
        }
      } else {
        // Snap back to current state for small movements
        Animated.spring(translateX, {
          toValue: isRevealed ? -80 : 0,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  // Calculate progress percentage (inverse of click count for mastery)
  const getProgressPercentage = (word: VocabularyWord) => {
    // Use mastery score directly as it's already calculated in tokenTracking
    // Mastery score ranges from 0-100, where 100 is fully mastered
    return Math.max(0, Math.min(100, word.mastery_score));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'mastered': return '#10b981'; // green
      case 'learning': return '#f59e0b'; // amber
      case 'new': return '#ef4444'; // red
      default: return '#6b7280'; // gray
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'mastered': return 'Mastered';
      case 'learning': return 'Learning';
      case 'new': return 'New';
      default: return 'Unknown';
    }
  };

  const progress = getProgressPercentage(item);

  return (
    <View style={{ position: 'relative', marginHorizontal: 16, marginVertical: 4 }}>
      {/* Delete button background */}
      {isRevealed && (
        <View className="absolute right-1 top-0 bottom-0 w-20 bg-red-500 rounded-xl justify-center items-center z-10 ml-0.5">
          <TouchableOpacity
            onPress={() => onDelete(item)}
            className="w-full h-full justify-center items-center"
            style={{ height: '100%' }}
          >
            <Trash2 size={24} color="white" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      )}

      {/* Main content */}
      <PanGestureHandler
        onGestureEvent={onGestureEvent}
        onHandlerStateChange={onHandlerStateChange}
        activeOffsetX={[-10, 10]}
        failOffsetY={[-5, 5]}
      >
        <Animated.View 
          style={{ 
            transform: [{ translateX }], 
            backgroundColor: 'white',
            borderRadius: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
            elevation: 2,
            zIndex: 2,
            minHeight: 80
          }}
        >
          <View style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              {/* Progress Circle */}
              <ProgressCircle progress={progress} size={50} strokeWidth={4} />
              
              {/* Word Info */}
              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text style={{ 
                  fontSize: 18, 
                  fontFamily: 'Inter-Bold', 
                  color: '#111827', 
                  marginBottom: 4 
                }}>
                  {item.text}
                </Text>
                                 <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                   <View 
                     style={{ 
                       backgroundColor: getStatusColor(item.status), 
                       paddingHorizontal: 8, 
                       paddingVertical: 2, 
                       borderRadius: 12 
                     }}
                   >
                     <Text style={{ 
                       fontSize: 12, 
                       fontFamily: 'Inter-SemiBold', 
                       color: 'white' 
                     }}>
                       {getStatusText(item.status)}
                     </Text>
                   </View>
                   {item.click_count > 1 && (
                     <Text style={{ 
                       fontSize: 12, 
                       fontFamily: 'Inter-Regular', 
                       color: '#6b7280',
                       marginLeft: 8 
                     }}>
                       {item.click_count} clicks
                     </Text>
                   )}
                 </View>
                 {item.total_days_learning > 0 && (
                   <Text style={{ 
                     fontSize: 12, 
                     fontFamily: 'Inter-Regular', 
                     color: '#9ca3af' 
                   }}>
                     Learning for {item.total_days_learning} days
                   </Text>
                 )}
              </View>
            </View>
          </View>
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
};

// Loading Skeleton Component
const VocabularyLoadingSkeleton = () => {
  return (
    <View style={{ padding: 16 }}>
      {[...Array(8)].map((_, index) => (
        <View 
          key={index}
          style={{
            backgroundColor: '#f3f4f6',
            borderRadius: 12,
            padding: 16,
            marginBottom: 12,
            flexDirection: 'row',
            alignItems: 'center'
          }}
        >
          {/* Progress circle skeleton */}
          <View style={{
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: '#e5e7eb'
          }} />
          
          {/* Content skeleton */}
          <View style={{ flex: 1, marginLeft: 16 }}>
            <View style={{
              height: 18,
              backgroundColor: '#e5e7eb',
              borderRadius: 4,
              marginBottom: 8,
              width: `${60 + Math.random() * 30}%`
            }} />
            <View style={{
              height: 14,
              backgroundColor: '#e5e7eb',
              borderRadius: 4,
              marginBottom: 4,
              width: `${40 + Math.random() * 20}%`
            }} />
            <View style={{
              height: 12,
              backgroundColor: '#e5e7eb',
              borderRadius: 4,
              width: `${30 + Math.random() * 25}%`
            }} />
          </View>
        </View>
      ))}
    </View>
  );
};

export default function VocabularyScreen() {
  const [vocabularyWords, setVocabularyWords] = useState<VocabularyWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [alertConfig, setAlertConfig] = useState<AlertConfig>({
    visible: false,
    type: 'info',
    title: '',
    text: ''
  });

  const { data: userRaw } = useQuery({ queryKey: ['user'], queryFn: fetchUser });
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const user = userRaw || {};
  const course = courseRaw || {};

     // Load vocabulary words
   useEffect(() => {
     const loadVocabulary = async () => {
       if (!user.id || !course.current_learn) return;
       
       setLoading(true);
       try {
         const tokens = await getUserTokens(user.id, course.current_learn);
         
         // Filter out any invalid or default data
         const validTokens = tokens.filter(token => {
           return token && 
                  token.text && 
                  token.text.trim().length > 0 &&
                  token.click_count > 0 &&
                  token.first_encountered &&
                  token.last_clicked;
         });
         
         setVocabularyWords(validTokens);
       } catch (error) {
         console.error('Failed to load vocabulary:', error);
         setAlertConfig({
           visible: true,
           type: 'error',
           title: 'Error',
           text: 'Failed to load vocabulary. Please try again.'
         });
       } finally {
         setLoading(false);
       }
     };

     loadVocabulary();
   }, [user.id, course.current_learn]);

  // Filter words based on search
  const filteredWords = vocabularyWords.filter(word =>
    word.text.toLowerCase().includes(search.toLowerCase())
  );

  // Handle word deletion
  const handleDeleteWord = async (word: VocabularyWord) => {
    if (!user.id || !course.current_learn) return;

    try {
      await deleteTokenFromDatabase(user.id, course.current_learn, word.text);
      
      // Update UI
      setVocabularyWords(prev => prev.filter(w => w.text !== word.text));
      
      setAlertConfig({
        visible: true,
        type: 'success',
        title: 'Success',
        text: `"${word.text}" has been removed from your vocabulary.`
      });
    } catch (error) {
      console.error('Failed to delete word:', error);
      setAlertConfig({
        visible: true,
        type: 'error',
        title: 'Error',
        text: 'Failed to delete word. Please try again.'
      });
    }
  };

  const showDeleteConfirmation = (word: VocabularyWord) => {
    setAlertConfig({
      visible: true,
      type: 'warning',
      title: 'Delete Word',
      text: `Are you sure you want to remove "${word.text}" from your vocabulary? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      onConfirm: () => {
        handleDeleteWord(word);
        setAlertConfig(prev => ({ ...prev, visible: false }));
      },
      onCancel: () => {
        setAlertConfig(prev => ({ ...prev, visible: false }));
      }
    });
  };

  const renderVocabularyItem = ({ item }: { item: VocabularyWord }) => {
    return <VocabularyItem item={item} onDelete={showDeleteConfirmation} />;
  };

  // Statistics
  const totalWords = vocabularyWords.length;
  const masteredWords = vocabularyWords.filter(word => word.status === 'mastered').length;
  const newWords = vocabularyWords.filter(word => word.status === 'new').length;
  const learningWords = vocabularyWords.filter(word => word.status === 'learning').length;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        {/* Header */}
        <View className="pt-4 pb-3 bg-white border-b border-gray-200">
          <View className="flex-row items-center justify-between px-4 mb-2">
            <View className="flex-row items-center flex-1">
              <TouchableOpacity
                onPress={() => router.back()}
                className="mr-3 p-2 -ml-2"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <ArrowLeft size={24} color="#393B3C" strokeWidth={2} />
              </TouchableOpacity>
              <View className="flex-1">
                <Text className="text-[18px] font-semibold text-[#393B3C]">Vocabulary</Text>
                <View className="flex-row items-center mt-1">
                  <Text className="text-sm text-gray-500">
                    {totalWords} total
                  </Text>
                  {masteredWords > 0 && (
                    <>
                      <Text className="text-sm text-gray-400 mx-1">•</Text>
                      <Text className="text-sm text-green-600">
                        {masteredWords} mastered
                      </Text>
                    </>
                  )}
                  {newWords > 0 && (
                    <>
                      <Text className="text-sm text-gray-400 mx-1">•</Text>
                      <Text className="text-sm text-red-500">
                        {newWords} new
                      </Text>
                    </>
                  )}
                </View>
              </View>
            </View>
            <View className={Platform.OS === 'android' ? 'mr-3' : 'mr-1'}>
              <CourseToggle />
            </View>
          </View>
        </View>

        {/* Search Bar */}
        <View className="mx-4 mt-4 mb-2">
          <View className={`flex-row items-center rounded-full px-3 bg-white border border-gray-400`} 
                style={{ paddingVertical: Platform.OS === 'android' ? 6 : 14 }}>
            <Search size={18} color="#6b7280" strokeWidth={2} />
            <TextInput
              placeholder="Search vocabulary..."
              placeholderTextColor="#9ca3af"
              className="flex-1 ml-3 text-gray-900 font-['Inter-Regular']"
              value={search}
              onChangeText={setSearch}
              blurOnSubmit={false}
              returnKeyType="search"
              style={Platform.OS === 'android' ? {
                height: 30,
                paddingVertical: 0,
                textAlignVertical: 'center',
                includeFontPadding: false
              } : {}}
            />
            {search.length > 0 && (
              <TouchableOpacity 
                onPress={() => setSearch('')}
                className="ml-2 p-1"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={16} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        

        {/* Content */}
        <View className="flex-1">
          {loading ? (
            <VocabularyLoadingSkeleton />
          ) : filteredWords.length > 0 ? (
            <FlatList
              data={filteredWords}
              keyExtractor={item => item.text}
              renderItem={renderVocabularyItem}
              contentContainerStyle={{ paddingVertical: 8, paddingBottom: 100 }}
              showsVerticalScrollIndicator={false}
            />
          ) : search.length > 0 ? (
            <View className="flex-1 justify-center items-center mb-20">
              <LottieView
                source={require('@/assets/lottie/empty-box.json')}
                autoPlay
                loop
                style={{ width: 200, height: 200 }}
              />
              <Text className="font-bold text-xl text-gray-900 mb-2 text-center">
                No matching words
              </Text>
              <Text className="text-gray-600 text-base text-center max-w-xs">
                Try adjusting your search terms
              </Text>
            </View>
          ) : (
            <View className="flex-1 justify-center items-center mb-20">
              <LottieView
                source={require('@/assets/lottie/empty-box.json')}
                autoPlay
                loop
                style={{ width: 200, height: 200 }}
              />
              <Text className="font-bold text-xl text-gray-900 mb-2 text-center">
                No vocabulary yet
              </Text>
              <Text className="text-gray-600 text-base text-center max-w-xs">
                Start reading stories or chatting to build your vocabulary
              </Text>
            </View>
          )}
        </View>

        {/* Custom Alert */}
        <CustomAlert
          visible={alertConfig.visible}
          type={alertConfig.type}
          title={alertConfig.title}
          text={alertConfig.text}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
          onConfirm={alertConfig.onConfirm}
          onCancel={alertConfig.onCancel}
          onClose={() => setAlertConfig(prev => ({ ...prev, visible: false }))}
        />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
} 