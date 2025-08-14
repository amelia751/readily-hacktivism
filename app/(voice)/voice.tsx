import SecondaryHeader from '@/components/secondaryHeader';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { BarChart3, Mic } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Image,
    LayoutChangeEvent,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const VoiceCoachScreen = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'coach' | 'progress'>('coach');
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
  const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
  const [tabPositions, setTabPositions] = useState<{ [key: string]: number }>({});

  // Measure tab layout
  const onTabLayout = (event: LayoutChangeEvent, tab: 'coach' | 'progress') => {
    const { width, x } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [tab]: width }));
    setTabPositions(prev => ({ ...prev, [tab]: x }));
  };

  // Handle tab change with animation
  const handleTabChange = (newTab: 'coach' | 'progress') => {
    // Animate the tab indicator
    Animated.spring(tabIndicatorAnim, {
      toValue: tabPositions[newTab] || 0,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Start content fade out
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: newTab === 'coach' ? -20 : 20,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start(() => {
      setActiveTab(newTab);
      // Reset slide position for entrance animation
      slideAnim.setValue(newTab === 'coach' ? 20 : -20);
      // Start fade in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        })
      ]).start();
    });
  };

  const renderCoachTab = () => (
    <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
      {/* Your SpeechScan Header */}
      <View className="bg-white rounded-2xl p-4 mb-4 border border-slate-200 shadow-sm">
        <View className="flex-row items-center justify-between mb-6">
          <Text className="text-gray-900 text-2xl font-bold">Your SpeechScan</Text>
          <View className="bg-indigo-600 rounded-full px-4 py-2">
            <Text className="text-white font-medium">Day 1 of 7</Text>
          </View>
        </View>

        {/* Progress Days */}
        <View className="flex-row justify-between mb-4">
          <View className="items-center">
            <View className="w-20 h-2 bg-green-500 rounded-full mb-2" />
            <Text className="text-gray-600 text-sm">Day 1</Text>
          </View>
          <View className="items-center">
            <View className="w-20 h-2 bg-gray-300 rounded-full mb-2" />
            <Text className="text-gray-600 text-sm">Day 2</Text>
          </View>
          <View className="items-center">
            <View className="w-20 h-2 bg-gray-300 rounded-full mb-2" />
            <Text className="text-gray-600 text-sm">Day 3</Text>
          </View>
        </View>
      </View>

      {/* Today's Plan */}
      <Text className="text-gray-900 text-2xl font-bold mb-4">Today's Plan</Text>

      {/* Coach Message */}
      <View className="bg-white rounded-2xl p-4 mb-4 border border-slate-200 shadow-sm">
        <View className="flex-row items-start">
          <View className="w-10 h-10 bg-gray-200 rounded-full mr-3 items-center justify-center">
            <Image 
              source={{ uri: 'https://via.placeholder.com/40x40/6B7280/FFFFFF?text=C' }}
              className="w-8 h-8 rounded-full"
            />
          </View>
          <View className="flex-1">
            <Text className="text-gray-800 text-base leading-6">
              Great work on the assessment. Next, let's practice the words that were difficult for you.
            </Text>
          </View>
        </View>
      </View>

      {/* Initial Assessment Card */}
      <View className="bg-white rounded-2xl p-4 mb-4 border border-slate-200 shadow-sm relative">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
          <Text className="text-gray-900 text-lg font-semibold mb-2">Initial Assessment</Text>
            <View className="bg-green-500 rounded-lg px-3 py-1 self-start">
              <Text className="text-white font-bold">73%</Text>
            </View>
          </View>
          <View className="w-16 h-16 bg-indigo-600 rounded-full items-center justify-center">
            <BarChart3 size={24} color="white" />
          </View>
        </View>
      </View>

      {/* Practice Set Card */}
      <LinearGradient
        colors={['#4F46E5', '#6366F1', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="rounded-3xl p-4 mb-6"
      >
        <View className="absolute top-3 right-3 bg-yellow-400 rounded-lg px-3 py-1">
          <Text className="text-black text-xs font-bold">FREE PREVIEW</Text>
        </View>
        
        <View className="items-center mt-4">
          <View className="w-32 h-32 bg-black/20 rounded-full items-center justify-center mb-4">
            <View className="flex-row flex-wrap justify-center items-center">
              <Text className="text-gray-900 text-sm m-1 bg-white/20 rounded px-2 py-1">there</Text>
              <Text className="text-gray-900 text-sm m-1 bg-white/20 rounded px-2 py-1">You're</Text>
              <Text className="text-gray-900 text-sm m-1 bg-white/20 rounded px-2 py-1">sugar</Text>
              <Text className="text-gray-900 text-sm m-1 bg-white/20 rounded px-2 py-1">another</Text>
              <Text className="text-gray-900 text-sm m-1 bg-white/20 rounded px-2 py-1">push</Text>
              <Text className="text-gray-900 text-sm m-1 bg-white/20 rounded px-2 py-1">cookie</Text>
            </View>
          </View>
          
          <View className="items-center mb-4">
            <Mic size={24} color="white" />
            <Text className="text-gray-900 text-lg font-semibold mt-2">Practice Set</Text>
            <Text className="text-gray-900 text-2xl font-bold">Challenge Words</Text>
            <View className="flex-row items-center mt-2">
              <Text className="text-gray-900 text-lg">2/10</Text>
              <View className="w-20 h-2 bg-white/30 rounded-full ml-2">
                <View className="w-4 h-2 bg-white rounded-full" />
              </View>
            </View>
          </View>
          
          <TouchableOpacity className="bg-white rounded-full py-4 w-full items-center justify-center mb-4">
            <View className="flex-row items-center">
              <Mic size={20} color="#4F46E5" />
              <Text className="text-indigo-600 text-lg font-semibold ml-2">Continue Practice</Text>
            </View>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </ScrollView>
  );

  const renderProgressTab = () => (
    <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
      {/* Stats Overview */}
      <View className="bg-white rounded-2xl p-4 mb-6 border border-slate-200 shadow-sm">
        <Text className="text-gray-900 text-xl font-bold mb-4">Speech Progress</Text>
        
        <View className="flex-row justify-between mb-4">
          <View className="items-center flex-1">
            <Text className="text-3xl font-bold text-green-500">73%</Text>
            <Text className="text-gray-600 text-sm">Overall Score</Text>
          </View>
          <View className="items-center flex-1">
            <Text className="text-3xl font-bold text-blue-500">24</Text>
            <Text className="text-gray-600 text-sm">Words Practiced</Text>
          </View>
          <View className="items-center flex-1">
            <Text className="text-3xl font-bold text-orange-500">3</Text>
            <Text className="text-gray-600 text-sm">Days Active</Text>
          </View>
        </View>
      </View>

      {/* Recent Practice Sessions */}
      <Text className="text-gray-900 text-xl font-bold mb-4">Recent Sessions</Text>
      
      <View className="bg-white rounded-2xl p-4 mb-4 border border-slate-200 shadow-sm">
        <View className="flex-row justify-between items-center mb-2">
          <Text className="text-gray-900 font-semibold">Challenge Words Set 1</Text>
          <Text className="text-green-500 font-bold">85%</Text>
        </View>
        <Text className="text-gray-500 text-sm mb-2">6 words practiced • 2 hours ago</Text>
        <View className="flex-row flex-wrap">
          <Text className="text-xs bg-green-100 text-green-700 rounded px-2 py-1 mr-2 mb-1">there </Text>
          <Text className="text-xs bg-green-100 text-green-700 rounded px-2 py-1 mr-2 mb-1">sugar </Text>
          <Text className="text-xs bg-red-100 text-red-700 rounded px-2 py-1 mr-2 mb-1">another </Text>
          <Text className="text-xs bg-green-100 text-green-700 rounded px-2 py-1 mr-2 mb-1">push </Text>
        </View>
      </View>

      <View className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 mb-4">
        <View className="flex-row justify-between items-center mb-2">
          <Text className="text-gray-900 font-semibold">Initial Assessment</Text>
          <Text className="text-orange-500 font-bold">73%</Text>
        </View>
        <Text className="text-gray-500 text-sm mb-2">10 words assessed • Yesterday</Text>
        <View className="flex-row flex-wrap">
          <Text className="text-xs bg-green-100 text-green-700 rounded px-2 py-1 mr-2 mb-1">hello </Text>
          <Text className="text-xs bg-green-100 text-green-700 rounded px-2 py-1 mr-2 mb-1">world </Text>
          <Text className="text-xs bg-red-100 text-red-700 rounded px-2 py-1 mr-2 mb-1">pronunciation </Text>
          <Text className="text-xs bg-red-100 text-red-700 rounded px-2 py-1 mr-2 mb-1">difficult </Text>
        </View>
      </View>

      {/* Improvement Areas */}
      <Text className="text-gray-900 text-xl font-bold mb-4">Areas to Improve</Text>
      
      <View className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 mb-4">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-gray-900 font-semibold">Consonant Clusters</Text>
          <Text className="text-red-500">Needs Work</Text>
        </View>
        <View className="w-full h-2 bg-gray-200 rounded-full">
          <View className="w-1/3 h-2 bg-red-500 rounded-full" />
        </View>
        <Text className="text-gray-500 text-sm mt-2">Words like "strength", "months"</Text>
      </View>

      <View className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 mb-4">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-gray-900 font-semibold">Vowel Sounds</Text>
          <Text className="text-yellow-600">Good</Text>
        </View>
        <View className="w-full h-2 bg-gray-200 rounded-full">
          <View className="w-3/4 h-2 bg-yellow-500 rounded-full" />
        </View>
        <Text className="text-gray-500 text-sm mt-2">Most vowel sounds are clear</Text>
      </View>

      <View className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 mb-6">
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-gray-900 font-semibold">Word Stress</Text>
          <Text className="text-green-600">Excellent</Text>
        </View>
        <View className="w-full h-2 bg-gray-200 rounded-full">
          <View className="w-5/6 h-2 bg-green-500 rounded-full" />
        </View>
        <Text className="text-gray-500 text-sm mt-2">Great rhythm and emphasis</Text>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['bottom']}>
      <SecondaryHeader
        icon={require('../../assets/features/voice-coach.png')}
        label="Voice Coach"
        onBackPress={() => router.back()}
      />
      
      {/* Tabs */}
      <View className="flex-row border-b border-gray-200 bg-white relative">
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('coach')}
          onLayout={(e) => onTabLayout(e, 'coach')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'coach' ? 'text-indigo-600' : 'text-gray-500'}`}>Coach</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('progress')}
          onLayout={(e) => onTabLayout(e, 'progress')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'progress' ? 'text-indigo-600' : 'text-gray-500'}`}>Progress</Text>
        </TouchableOpacity>
        
        {/* Animated tab indicator */}
        <Animated.View 
          className="absolute bottom-0 h-0.5 bg-indigo-600"
          style={{
            transform: [{ translateX: tabIndicatorAnim }],
            width: tabWidths[activeTab] || 0,
          }}
        />
      </View>
        
      {/* Content based on active tab */}
      <Animated.View 
        style={{ 
          flex: 1,
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }]
        }}
      >
        {activeTab === 'coach' ? renderCoachTab() : renderProgressTab()}
      </Animated.View>
    </SafeAreaView>
  );
};

export default VoiceCoachScreen;