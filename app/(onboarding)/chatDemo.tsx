import ChatBubble from '@/components/ChatBubble';
import { ChatDemoMessage, getChatDemoConversation } from '@/constants/chatDemoTranslations';
import { getCurrentUser } from '@/lib/appwrite';
import { useCourse } from '@/lib/queries';
import { useRouter } from 'expo-router';
import { CheckCircle, Lightbulb } from 'lucide-react-native';
import { usePostHog } from 'posthog-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getUserTokens } from '@/utils/tokenTracking';

const { width } = Dimensions.get('window');

export default function ChatDemo() {
  const router = useRouter();
  const posthog = usePostHog();
  const [messages, setMessages] = useState<ChatDemoMessage[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [wordClicked, setWordClicked] = useState(false);
  const [clickedWord, setClickedWord] = useState<string>('');
  const [canProceed, setCanProceed] = useState(false);
  const [showCustomAlert, setShowCustomAlert] = useState(false);

  const [visibleMessages, setVisibleMessages] = useState<number>(0);

  // Get user's current learning and instruction languages
  const { data: course } = useCourse();
  const learningLanguage = course?.current_learn || 'zh-CN';
  const instructionLanguage = course?.current_instruct || 'en';

  // Memoize demo messages to prevent infinite re-renders
  const demoMessages = useMemo(() => {
    return getChatDemoConversation(learningLanguage, instructionLanguage);
  }, [learningLanguage, instructionLanguage]);

  // Use ref to track if animation has been initialized
  const animationInitialized = useRef(false);

  // Animation values
  const progressOpacity = useSharedValue(0);
  const buttonScale = useSharedValue(0);
  const instructionOpacity = useSharedValue(0);
  const headerOpacity = useSharedValue(0);
  const lottieScale = useSharedValue(0);
  
  // Individual message animation values (max 4 messages)
  const message1Opacity = useSharedValue(0);
  const message1TranslateY = useSharedValue(20);
  const message2Opacity = useSharedValue(0);
  const message2TranslateY = useSharedValue(20);
  const message3Opacity = useSharedValue(0);
  const message3TranslateY = useSharedValue(20);
  const message4Opacity = useSharedValue(0);
  const message4TranslateY = useSharedValue(20);

  // Track demo start
  useEffect(() => {
    posthog.capture('chat_demo_started', { 
      learningLanguage, 
      instructionLanguage 
    });
    
    // Start entrance animations
    headerOpacity.value = withTiming(1, { duration: 600 });
    setTimeout(() => {
      lottieScale.value = withSpring(1);
    }, 300);
  }, [posthog, learningLanguage, instructionLanguage]);

  // Start animation sequence for messages - add them one by one
  useEffect(() => {
    if (demoMessages.length === 0 || animationInitialized.current) return;

    animationInitialized.current = true;

    const showNextMessage = (index: number) => {
      if (index < demoMessages.length) {
        setTimeout(() => {
          // Add this message to the visible messages
          setMessages(prev => [...prev, demoMessages[index]]);
          setVisibleMessages(index + 1);
          
          // Animate message appearance based on index
          if (index === 0) {
            message1Opacity.value = withTiming(1, { duration: 600 });
            message1TranslateY.value = withTiming(0, { duration: 600 });
          } else if (index === 1) {
            message2Opacity.value = withTiming(1, { duration: 600 });
            message2TranslateY.value = withTiming(0, { duration: 600 });
          } else if (index === 2) {
            message3Opacity.value = withTiming(1, { duration: 600 });
            message3TranslateY.value = withTiming(0, { duration: 600 });
          } else if (index === 3) {
            message4Opacity.value = withTiming(1, { duration: 600 });
            message4TranslateY.value = withTiming(0, { duration: 600 });
          }
          
          // Show instruction after all messages are visible
          if (index === demoMessages.length - 1) {
            setTimeout(() => {
              instructionOpacity.value = withTiming(1, { duration: 500 });
            }, 1000);
          } else {
            // Show next message after delay
            showNextMessage(index + 1);
          }
        }, index === 0 ? 1500 : 2000); // First message after 1.5s, others after 2s
      }
    };
    
    // Reset messages and animation values, then start the sequence
    setMessages([]);
    setVisibleMessages(0);
    
    // Reset all animation values to initial state
    message1Opacity.value = 0;
    message1TranslateY.value = 20;
    message2Opacity.value = 0;
    message2TranslateY.value = 20;
    message3Opacity.value = 0;
    message3TranslateY.value = 20;
    message4Opacity.value = 0;
    message4TranslateY.value = 20;
    
    showNextMessage(0);
  }, [demoMessages.length]); // Only depend on length, not the array itself

  // Show continue button after all messages are visible
  useEffect(() => {
    if (visibleMessages === demoMessages.length) {
      setTimeout(() => {
        progressOpacity.value = withTiming(1, { duration: 500 });
        buttonScale.value = withSpring(1);
      }, 2000); // Show button 2 seconds after last message
    }
  }, [visibleMessages, demoMessages.length]);

  // Debug canProceed state
  useEffect(() => {
    console.log('canProceed state changed:', canProceed);
    console.log('wordClicked state:', wordClicked);
    console.log('clickedWord:', clickedWord);
  }, [canProceed, wordClicked, clickedWord]);

  // Handle word click in demo - only allow learning tokens
  const handleWordClick = (word: string) => {
    console.log('Demo word clicked:', word);
    
    // Check if this word is a clickable learning token
    const isLearningToken = demoMessages.some(message => 
      message.clickableTokens?.includes(word)
    );
    
    if (isLearningToken && !wordClicked) {
      console.log('✅ Learning token clicked - enabling continue');
      setWordClicked(true);
      setClickedWord(word);
      setCanProceed(true);
      
      // No alert - let dictionary show naturally
      
      posthog.capture('chat_demo_word_clicked', { word, isLearningToken: true });
    } else if (!isLearningToken) {
      console.log('❌ Not a learning token');
      posthog.capture('chat_demo_non_learning_word_clicked', { word });
    }
  };

  // Animated styles
  const instructionStyle = useAnimatedStyle(() => ({
    opacity: instructionOpacity.value,
  }));

  const progressStyle = useAnimatedStyle(() => ({
    opacity: progressOpacity.value,
  }));

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
  }));

  const lottieStyle = useAnimatedStyle(() => ({
    transform: [{ scale: lottieScale.value }],
  }));

  // Individual message animated styles
  const message1Style = useAnimatedStyle(() => ({
    opacity: message1Opacity.value,
    transform: [{ translateY: message1TranslateY.value }],
  }));

  const message2Style = useAnimatedStyle(() => ({
    opacity: message2Opacity.value,
    transform: [{ translateY: message2TranslateY.value }],
  }));

  const message3Style = useAnimatedStyle(() => ({
    opacity: message3Opacity.value,
    transform: [{ translateY: message3TranslateY.value }],
  }));

  const message4Style = useAnimatedStyle(() => ({
    opacity: message4Opacity.value,
    transform: [{ translateY: message4TranslateY.value }],
  }));

  const handleContinue = async () => {
    console.log('Continue button pressed');
    
    try {
      // Get current user to check their tokens
      const user = await getCurrentUser();
      if (!user?.$id) {
        console.log('❌ No user found');
        return;
      }
      
      // Check if user has any learning tokens in this language
      const userTokens = await getUserTokens(user.$id, learningLanguage);
      const learningTokens = userTokens.filter(token => 
        token.status === 'learning' || token.status === 'new'
      );
      
      console.log(`Found ${learningTokens.length} learning tokens for ${learningLanguage}`);
      
      if (learningTokens.length === 0) {
        // No learning tokens found - show custom alert encouraging word interaction
        setShowCustomAlert(true);
        posthog.capture('chat_demo_no_tokens_alert_shown', { 
          learningLanguage,
          totalMessages: demoMessages.length 
        });
        return;
      }
      
      // User has learning tokens, proceed to drill demo
      const wordToUse = clickedWord || learningTokens[0].text;
      console.log('✅ Proceeding to drill demo with word:', wordToUse);
      
      posthog.capture('chat_demo_completed', { 
        clickedWord: wordToUse,
        totalMessages: demoMessages.length,
        learningTokensCount: learningTokens.length
      });
      
      // Pass a word to the drill demo
      router.push({
        pathname: '/(onboarding)/drillDemo',
        params: { demoWord: wordToUse }
      });
      
    } catch (error) {
      console.error('Error checking learning tokens:', error);
      // Fallback - proceed anyway
      posthog.capture('chat_demo_token_check_error', { 
        error: error instanceof Error ? error.message : String(error),
        learningLanguage 
      });
      
      router.push({
        pathname: '/(onboarding)/drillDemo',
        params: { demoWord: clickedWord || 'hello' }
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header with Animation */}
      <Animated.View style={[headerStyle]} className="px-6 pt-4 pb-2">
        <Text className="text-[28px] font-bold text-center mb-2" style={{ fontFamily: 'Inter-Bold', color: '#1e293b' }}>
          Invite Friends
        </Text>
        <Text className="text-[16px] text-center text-gray-600 mb-4" style={{ fontFamily: 'Inter-Regular' }}>
          And chat in any languages
        </Text>
      </Animated.View>

      {/* Main Content Area */}
      <View className="flex-1 px-6">
        {/* Animated Lottie Character */}


        {/* Chat Container to match real chat styling */}
        <View className="flex-1 bg-white rounded-3xl p-4 border border-gray-200" 
              style={{ minHeight: 400 }}>
          
          {/* Chat Header */}
          <View className="flex-row items-center justify-center mb-4 pb-3 border-b border-gray-300">
            <View className="w-3 h-3 bg-green-400 rounded-full mr-2"></View>
            <Text className="text-[16px] font-semibold text-gray-700" style={{ fontFamily: 'Inter-SemiBold' }}>
              Demo Conversation
            </Text>
          </View>
          
          {/* Chat Messages */}
          <ScrollView 
            className="flex-1" 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            {messages.map((message, index) => {
              // Get the appropriate animated style for this message index
              let messageStyle;
              if (index === 0) messageStyle = message1Style;
              else if (index === 1) messageStyle = message2Style;
              else if (index === 2) messageStyle = message3Style;
              else if (index === 3) messageStyle = message4Style;
              else messageStyle = { opacity: 1 }; // fallback
              
              return (
                            <Animated.View
              key={message.id}
              style={messageStyle}
            >
              <ChatBubble
                message={message}
                onWordPress={handleWordClick}
              />
            </Animated.View>
              );
            })}
          </ScrollView>
          
                    {/* Instruction overlay - only shows when word hasn't been clicked */}
          {!wordClicked && (
            <Animated.View 
              style={[instructionStyle]} 
              className="absolute bottom-4 left-4 right-4"
            >
              <View className="bg-amber-500 rounded-3xl p-4">
                <View className="flex-row items-center mb-2">
                  <View className="w-8 h-8 bg-white/20 rounded-lg items-center justify-center mr-3">
                    <Lightbulb size={16} color="white" />
                  </View>
                  <Text className="text-white text-lg font-bold" style={{ fontFamily: 'Inter-Bold' }}>
                    Tap. Learn. Master.
                  </Text>
                </View>
                <Text className="text-white/90 text-sm" style={{ fontFamily: 'Inter-Regular' }}>
                  Don't know a word? Just tap it — our dynamic dictionary delivers instant definitions.
                </Text>
              </View>
            </Animated.View>
          )}

          {/* Success overlay - shows when word has been clicked */}
          {wordClicked && (
            <Animated.View 
              style={[instructionStyle]} 
              className="absolute bottom-4 left-4 right-4"
            >
              <View className="bg-emerald-500 rounded-3xl p-4">
                <View className="flex-row items-center mb-2">
                  <View className="w-8 h-8 bg-white/20 rounded-lg items-center justify-center mr-3">
                    <CheckCircle size={16} color="white" />
                  </View>
                  <Text className="text-white text-lg font-bold" style={{ fontFamily: 'Inter-Bold' }}>
                    Word Saved!
                  </Text>
                </View>
                <Text className="text-white/90 text-sm" style={{ fontFamily: 'Inter-Regular' }}>
                  Your word has been saved to the learning deck. Tap Continue to practice it.
                </Text>
              </View>
            </Animated.View>
          )}
        </View>
      </View>

      {/* Continue Button - always enabled for onboarding */}
      <Animated.View style={[progressStyle]} className="px-6">
        <Animated.View style={[buttonStyle]}>
          <TouchableOpacity
            className="py-4 w-full rounded-full mt-2 bg-indigo-600"
            style={{ marginBottom: 40 }}
            onPress={handleContinue}
          >
            <Text className="text-[18px] font-bold text-center text-white">
              Continue
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>

      {/* Custom Alert Overlay */}
      {showCustomAlert && (
        <View className="absolute inset-0 bg-black/50 justify-center items-center z-50">
          <View className="bg-white rounded-2xl p-6 mx-6 max-w-sm">
            <View className="items-center mb-4">
              <View className="w-12 h-12 bg-amber-100 rounded-full items-center justify-center mb-3">
                <Lightbulb size={24} color="#f59e0b" />
              </View>
              <Text className="text-xl font-bold text-gray-900 text-center">
                Try tapping a word!
              </Text>
            </View>
            <Text className="text-gray-600 text-center mb-6 leading-5">
              Tap any word in the conversation to see our smart dictionary.
            </Text>
            <TouchableOpacity
              className="bg-indigo-600 py-3 rounded-full"
              onPress={() => setShowCustomAlert(false)}
            >
              <Text className="text-white text-center font-semibold">
                Got it
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

    </SafeAreaView>
  );
}
