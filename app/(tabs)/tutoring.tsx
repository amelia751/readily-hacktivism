import { Award, BookOpen, Brain, CircleCheck as CheckCircle, ChevronRight, Lightbulb, Mic, MicOff, RotateCcw, Send, Sparkles, Circle as XCircle, Zap } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: string;
  type?: 'text' | 'question' | 'exercise' | 'summary' | 'welcome' | 'outline';
  options?: string[];
  correctAnswer?: string;
  userAnswer?: string;
  isCorrect?: boolean;
  explanation?: string;
}

interface LessonOutline {
  title: string;
  keyPoints: string[];
  exercises: number;
  estimatedTime: number;
}

// Mock lesson data
const mockLesson: LessonOutline = {
  title: "Spanish Greetings and Introductions",
  keyPoints: [
    "Common greetings for different times of day",
    "Formal vs. informal introductions",
    "Basic conversation starters",
    "Cultural context for Spanish greetings",
    "Essential vocabulary for first meetings"
  ],
  exercises: 5,
  estimatedTime: 20
};

// Mock exercises
const mockExercises = [
  {
    question: "How do you say 'Good morning' in Spanish?",
    options: ["Buenos días", "Buenas tardes", "Buenas noches", "Hola"],
    correctAnswer: "Buenos días",
    explanation: "Buenos días is used in the morning until around noon."
  },
  {
    question: "Which greeting would you use in the evening?",
    options: ["Buenos días", "Buenas tardes", "Buenas noches", "Hasta luego"],
    correctAnswer: "Buenas noches",
    explanation: "Buenas noches is used in the evening and at night."
  },
  {
    question: "What's the appropriate response to '¿Cómo estás?'",
    options: ["Mucho gusto", "Estoy bien, gracias", "Buenos días", "Me llamo..."],
    correctAnswer: "Estoy bien, gracias",
    explanation: "'¿Cómo estás?' means 'How are you?' and 'Estoy bien, gracias' means 'I'm well, thank you.'"
  },
  {
    question: "Which phrase is used to introduce yourself?",
    options: ["¿Cómo te llamas?", "Encantado de conocerte", "Me llamo...", "¿De dónde eres?"],
    correctAnswer: "Me llamo...",
    explanation: "'Me llamo...' means 'My name is...' and is the standard way to introduce yourself."
  },
  {
    question: "What does 'Mucho gusto' mean?",
    options: ["Thank you very much", "Nice to meet you", "How are you?", "See you later"],
    correctAnswer: "Nice to meet you",
    explanation: "'Mucho gusto' is used when meeting someone for the first time and means 'Nice to meet you.'"
  }
];

export default function AITutorScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [lessonStage, setLessonStage] = useState<'welcome' | 'outline' | 'content' | 'exercises' | 'summary'>('welcome');
  const [currentExercise, setCurrentExercise] = useState(0);
  const [lessonProgress, setLessonProgress] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  
  const scrollViewRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const typingAnim = useRef(new Animated.Value(0)).current;

  // Initialize with welcome message
  useEffect(() => {
    setTimeout(() => {
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        text: `¡Hola! I'm Sofia, your Spanish tutor. Today we'll be learning about Spanish greetings and introductions. This is a fundamental skill that will help you start conversations with confidence!`,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'welcome'
      };
      setMessages([welcomeMessage]);
      setIsTyping(true);
      
      // Simulate AI typing the outline message
      setTimeout(() => {
        setIsTyping(false);
        const outlineMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: `Here's what we'll cover in today's lesson:`,
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'outline'
        };
        setMessages(prev => [...prev, outlineMessage]);
        setLessonStage('outline');
      }, 2000);
    }, 1000);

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

  // Typing animation
  useEffect(() => {
    if (isTyping) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(typingAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(typingAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      typingAnim.setValue(0);
    }
  }, [isTyping]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  // Update progress based on lesson stage
  useEffect(() => {
    switch (lessonStage) {
      case 'welcome':
        setLessonProgress(0);
        break;
      case 'outline':
        setLessonProgress(10);
        break;
      case 'content':
        setLessonProgress(30);
        break;
      case 'exercises':
        // Calculate progress based on current exercise
        setLessonProgress(30 + (currentExercise / mockExercises.length) * 50);
        break;
      case 'summary':
        setLessonProgress(100);
        break;
    }
  }, [lessonStage, currentExercise]);

  const sendMessage = () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Process user message based on current lesson stage
    setTimeout(() => {
      handleUserMessage(userMessage);
    }, 1000);
  };

  const handleUserMessage = (userMessage: Message) => {
    setIsTyping(false);

    switch (lessonStage) {
      case 'outline':
        // If user confirms, move to content stage
        if (userMessage.text.toLowerCase().includes('yes') || 
            userMessage.text.toLowerCase().includes('start') ||
            userMessage.text.toLowerCase().includes('ready') ||
            userMessage.text.toLowerCase().includes('begin')) {
          startLessonContent();
        } else {
          // Handle questions or modifications
          const aiResponse: Message = {
            id: Date.now().toString(),
            text: "Great question! Before we begin, is there anything specific about Spanish greetings you'd like to focus on? Or shall we proceed with the lesson as outlined?",
            sender: 'ai',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages(prev => [...prev, aiResponse]);
        }
        break;
      
      case 'content':
        // If user is ready for exercises
        if (userMessage.text.toLowerCase().includes('ready') ||
            userMessage.text.toLowerCase().includes('exercise') ||
            userMessage.text.toLowerCase().includes('practice')) {
          startExercises();
        } else {
          // Handle questions about content
          const aiResponse: Message = {
            id: Date.now().toString(),
            text: "That's a great point! Spanish greetings do vary by region. Would you like to learn more about regional differences, or shall we move on to some practice exercises?",
            sender: 'ai',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages(prev => [...prev, aiResponse]);
        }
        break;
      
      case 'exercises':
        // Process answer for current exercise
        processExerciseAnswer(userMessage.text);
        break;
      
      case 'summary':
        // Handle post-lesson questions
        const aiResponse: Message = {
          id: Date.now().toString(),
          text: "I'm glad you enjoyed the lesson! Your homework is to practice these greetings with at least 3 different people. Would you like to review any part of today's lesson before we finish?",
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, aiResponse]);
        break;
    }
  };

  const startLessonContent = () => {
    const contentIntro: Message = {
      id: Date.now().toString(),
      text: "¡Excelente! Let's begin with the basics of Spanish greetings.\n\n" +
            "In Spanish culture, greetings are very important and often more elaborate than in English. Here are the essential greetings:\n\n" +
            "• Buenos días - Good morning (until around noon)\n" +
            "• Buenas tardes - Good afternoon (from noon until sunset)\n" +
            "• Buenas noches - Good evening/night (after sunset)\n" +
            "• Hola - Hello (informal, can be used anytime)\n\n" +
            "After greeting someone, it's common to ask how they're doing:\n\n" +
            "• ¿Cómo estás? - How are you? (informal)\n" +
            "• ¿Cómo está usted? - How are you? (formal)\n\n" +
            "To which you might respond:\n\n" +
            "• Estoy bien, gracias - I'm well, thank you\n" +
            "• Muy bien, ¿y tú? - Very well, and you?\n\n" +
            "When introducing yourself, you would say:\n\n" +
            "• Me llamo [your name] - My name is [your name]\n" +
            "• Soy [your name] - I am [your name]\n\n" +
            "And when meeting someone for the first time:\n\n" +
            "• Mucho gusto - Nice to meet you\n" +
            "• Encantado/a - Delighted (to meet you)\n\n" +
            "Do you have any questions about these phrases?",
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, contentIntro]);
    setLessonStage('content');
  };

  const startExercises = () => {
    const exerciseIntro: Message = {
      id: Date.now().toString(),
      text: "Now let's practice what we've learned with some exercises! I'll present you with questions, and you can either type your answer or select from the options provided.",
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, exerciseIntro]);
    
    // Send first exercise after a short delay
    setTimeout(() => {
      sendExercise(0);
    }, 1000);
    
    setLessonStage('exercises');
  };

  const sendExercise = (index: number) => {
    if (index >= mockExercises.length) {
      // All exercises completed, move to summary
      finishLesson();
      return;
    }

    const exercise = mockExercises[index];
    const exerciseMessage: Message = {
      id: Date.now().toString(),
      text: exercise.question,
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'exercise',
      options: exercise.options,
      correctAnswer: exercise.correctAnswer,
      explanation: exercise.explanation
    };
    
    setMessages(prev => [...prev, exerciseMessage]);
    setCurrentExercise(index);
  };

  const processExerciseAnswer = (answer: string) => {
    const currentEx = mockExercises[currentExercise];
    const isCorrect = answer.toLowerCase() === currentEx.correctAnswer.toLowerCase() || 
                      currentEx.options?.findIndex(opt => 
                        opt.toLowerCase() === answer.toLowerCase()) === 
                      currentEx.options?.findIndex(opt => 
                        opt.toLowerCase() === currentEx.correctAnswer.toLowerCase());
    
    // Update the exercise message with user's answer
    setMessages(prev => prev.map(msg => {
      if (msg.type === 'exercise' && !msg.userAnswer && msg.text === currentEx.question) {
        return {
          ...msg,
          userAnswer: answer,
          isCorrect
        };
      }
      return msg;
    }));

    // Send feedback
    const feedbackMessage: Message = {
      id: Date.now().toString(),
      text: isCorrect 
        ? `¡Correcto! ${currentEx.explanation}`
        : `Not quite. The correct answer is "${currentEx.correctAnswer}". ${currentEx.explanation}`,
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: isCorrect ? 'summary' : 'text'
    };
    
    setMessages(prev => [...prev, feedbackMessage]);

    // Move to next exercise after a delay
    setTimeout(() => {
      sendExercise(currentExercise + 1);
    }, 2000);
  };

  const finishLesson = () => {
    const summaryMessage: Message = {
      id: Date.now().toString(),
      text: "¡Felicidades! You've completed today's lesson on Spanish greetings and introductions.\n\n" +
            "Let's review what we learned:\n\n" +
            "• Time-specific greetings: Buenos días, buenas tardes, buenas noches\n" +
            "• Informal vs formal greetings and questions\n" +
            "• How to introduce yourself: Me llamo... / Soy...\n" +
            "• Polite expressions when meeting someone: Mucho gusto, encantado/a\n\n" +
            "Your homework:\n" +
            "1. Practice these greetings with at least 3 different people\n" +
            "2. Write a short dialogue using at least 5 expressions from today\n" +
            "3. Listen to Spanish conversations and identify the greetings\n\n" +
            "Next lesson, we'll learn about numbers and basic questions in Spanish.\n\n" +
            "¿Tienes alguna pregunta? (Do you have any questions?)",
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'summary'
    };
    
    setMessages(prev => [...prev, summaryMessage]);
    setLessonStage('summary');
  };

  const handleOptionSelect = (option: string) => {
    // Simulate user selecting an option
    const userMessage: Message = {
      id: Date.now().toString(),
      text: option,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    // Process the selected option
    setTimeout(() => {
      processExerciseAnswer(option);
    }, 500);
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // In a real app, this would trigger speech recognition
    if (isRecording) {
      // Simulate speech recognition result
      setTimeout(() => {
        setInputText("Estoy bien, gracias");
      }, 1500);
    }
  };
xw
  const restartLesson = () => {
    // Clear messages and start over
    setMessages([]);
    setLessonStage('welcome');
    setCurrentExercise(0);
    setLessonProgress(0);
    
    // Re-initialize with welcome message
    setTimeout(() => {
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        text: `¡Hola! I'm Sofia, your Spanish tutor. Today we'll be learning about Spanish greetings and introductions. This is a fundamental skill that will help you start conversations with confidence!`,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'welcome'
      };
      setMessages([welcomeMessage]);
      setIsTyping(true);
      
      setTimeout(() => {
        setIsTyping(false);
        const outlineMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: `Here's what we'll cover in today's lesson:`,
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'outline'
        };
        setMessages(prev => [...prev, outlineMessage]);
        setLessonStage('outline');
      }, 2000);
    }, 1000);
  };

  const renderMessage = (message: Message) => {
    const isAI = message.sender === 'ai';
    
    // Render different message types
    switch (message.type) {
      case 'outline':
        return (
          <View style={[styles.messageBubble, styles.aiMessage, styles.outlineMessage]}>
            <Text style={styles.messageText}>{message.text}</Text>
            <View style={styles.outlineContainer}>
              <View style={styles.lessonTitleContainer}>
                <BookOpen size={18} color="#4f46e5" strokeWidth={2} />
                <Text style={styles.lessonTitle}>{mockLesson.title}</Text>
              </View>
              
              <View style={styles.keyPointsContainer}>
                {mockLesson.keyPoints.map((point, index) => (
                  <View key={index} style={styles.keyPoint}>
                    <View style={styles.keyPointBullet}>
                      <Text style={styles.keyPointBulletText}>•</Text>
                    </View>
                    <Text style={styles.keyPointText}>{point}</Text>
                  </View>
                ))}
              </View>
              
              <View style={styles.lessonMetaContainer}>
                <View style={styles.lessonMeta}>
                  <Brain size={14} color="#6b7280" strokeWidth={2} />
                  <Text style={styles.lessonMetaText}>{mockLesson.exercises} exercises</Text>
                </View>
                <View style={styles.lessonMeta}>
                  <Award size={14} color="#6b7280" strokeWidth={2} />
                  <Text style={styles.lessonMetaText}>{mockLesson.estimatedTime} minutes</Text>
                </View>
              </View>
              
              <Text style={styles.confirmPrompt}>
                Ready to begin? Type "yes" or ask any questions about the lesson plan.
              </Text>
            </View>
          </View>
        );
      
      case 'exercise':
        return (
          <View style={[styles.messageBubble, styles.aiMessage, styles.exerciseMessage]}>
            <View style={styles.exerciseHeader}>
              <Zap size={18} color="#4f46e5" strokeWidth={2} />
              <Text style={styles.exerciseTitle}>Practice Exercise</Text>
            </View>
            
            <Text style={styles.exerciseQuestion}>{message.text}</Text>
            
            {message.options && (
              <View style={styles.optionsContainer}>
                {message.options.map((option, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.optionButton,
                      message.userAnswer && option === message.userAnswer && 
                        (message.isCorrect ? styles.correctOption : styles.wrongOption),
                      message.userAnswer && option === message.correctAnswer && !message.isCorrect && 
                        styles.highlightCorrectOption
                    ]}
                    onPress={() => handleOptionSelect(option)}
                    disabled={!!message.userAnswer}
                  >
                    <Text style={[
                      styles.optionText,
                      message.userAnswer && option === message.userAnswer && 
                        (message.isCorrect ? styles.correctOptionText : styles.wrongOptionText),
                      message.userAnswer && option === message.correctAnswer && !message.isCorrect && 
                        styles.highlightCorrectOptionText
                    ]}>
                      {option}
                    </Text>
                    
                    {message.userAnswer && option === message.userAnswer && message.isCorrect && (
                      <CheckCircle size={16} color="#10b981" strokeWidth={2} />
                    )}
                    
                    {message.userAnswer && option === message.userAnswer && !message.isCorrect && (
                      <XCircle size={16} color="#ef4444" strokeWidth={2} />
                    )}
                    
                    {message.userAnswer && option === message.correctAnswer && !message.isCorrect && (
                      <CheckCircle size={16} color="#10b981" strokeWidth={2} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        );
      
      case 'summary':
        return (
          <View style={[styles.messageBubble, styles.aiMessage, styles.summaryMessage]}>
            <View style={styles.summaryHeader}>
              <Award size={18} color="#4f46e5" strokeWidth={2} />
              <Text style={styles.summaryTitle}>
                {lessonStage === 'summary' ? 'Lesson Complete!' : 'Correct!'}
              </Text>
            </View>
            
            <Text style={styles.messageText}>{message.text}</Text>
            
            {lessonStage === 'summary' && (
              <View style={styles.summaryActions}>
                <TouchableOpacity style={styles.summaryButton} onPress={restartLesson}>
                  <RotateCcw size={16} color="#4f46e5" strokeWidth={2} />
                  <Text style={styles.summaryButtonText}>Restart Lesson</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.summaryButton}>
                  <ChevronRight size={16} color="#4f46e5" strokeWidth={2} />
                  <Text style={styles.summaryButtonText}>Next Lesson</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );
      
      case 'welcome':
        return (
          <View style={[styles.messageBubble, styles.aiMessage, styles.welcomeMessage]}>
            <View style={styles.tutorInfoContainer}>
              <Image 
                source={{ uri: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop' }}
                style={styles.tutorAvatar}
              />
              <View style={styles.tutorInfo}>
                <Text style={styles.tutorName}>Sofia</Text>
                <Text style={styles.tutorRole}>Spanish Tutor</Text>
              </View>
            </View>
            <Text style={styles.messageText}>{message.text}</Text>
          </View>
        );
      
      default:
        return (
          <View style={[
            styles.messageBubble, 
            isAI ? styles.aiMessage : styles.userMessage
          ]}>
            <Text style={[
              styles.messageText,
              isAI ? styles.aiMessageText : styles.userMessageText
            ]}>
              {message.text}
            </Text>
            <Text style={[
              styles.timestamp,
              isAI ? styles.aiTimestamp : styles.userTimestamp
            ]}>
              {message.timestamp}
            </Text>
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <Animated.View 
        style={[
          styles.header,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <View style={styles.tutorAvatarSmall}>
              <Text style={styles.tutorAvatarText}>S</Text>
            </View>
            <View>
              <Text style={styles.headerTitle}>AI Language Tutor</Text>
              <Text style={styles.headerSubtitle}>{mockLesson.title}</Text>
            </View>
          </View>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${lessonProgress}%` }]} />
            </View>
            <Text style={styles.progressText}>{Math.round(lessonProgress)}%</Text>
          </View>
        </View>
      </Animated.View>

      {/* Messages */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message) => (
          <View 
            key={message.id} 
            style={[
              styles.messageContainer,
              message.sender === 'user' ? styles.userMessageContainer : styles.aiMessageContainer
            ]}
          >
            {renderMessage(message)}
          </View>
        ))}
        
        {/* AI Typing Indicator */}
        {isTyping && (
          <View style={styles.aiMessageContainer}>
            <View style={[styles.messageBubble, styles.aiMessage, styles.typingIndicator]}>
              <Animated.View style={[styles.typingDot, { opacity: typingAnim }]} />
              <Animated.View style={[styles.typingDot, { opacity: typingAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.3, 1],
              }) }]} />
              <Animated.View style={[styles.typingDot, { opacity: typingAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.1, 0.7],
              }) }]} />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            placeholder="Type your message..."
            placeholderTextColor="#9ca3af"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          
          <View style={styles.inputActions}>
            <TouchableOpacity 
              style={[styles.micButton, isRecording && styles.recordingButton]}
              onPress={toggleRecording}
            >
              {isRecording ? (
                <MicOff size={20} color="white" strokeWidth={2} />
              ) : (
                <Mic size={20} color="#6b7280" strokeWidth={2} />
              )}
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.sendButton, !inputText.trim() && styles.disabledButton]}
              onPress={sendMessage}
              disabled={!inputText.trim()}
            >
              <Send size={20} color={inputText.trim() ? "white" : "#9ca3af"} strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Lesson Stage Indicator */}
        <View style={styles.lessonStageContainer}>
          <View style={[
            styles.lessonStageItem, 
            lessonStage !== 'welcome' && styles.completedStage
          ]}>
            <Sparkles size={14} color={lessonStage !== 'welcome' ? "#10b981" : "#6b7280"} strokeWidth={2} />
          </View>
          
          <View style={styles.stageDivider} />
          
          <View style={[
            styles.lessonStageItem, 
            (lessonStage !== 'welcome' && lessonStage !== 'outline') && styles.completedStage,
            lessonStage === 'outline' && styles.activeStage
          ]}>
            <BookOpen size={14} color={
              (lessonStage !== 'welcome' && lessonStage !== 'outline') ? "#10b981" : 
              lessonStage === 'outline' ? "#4f46e5" : "#6b7280"
            } strokeWidth={2} />
          </View>
          
          <View style={styles.stageDivider} />
          
          <View style={[
            styles.lessonStageItem, 
            (lessonStage !== 'welcome' && lessonStage !== 'outline' && lessonStage !== 'content') && styles.completedStage,
            lessonStage === 'content' && styles.activeStage
          ]}>
            <Lightbulb size={14} color={
              (lessonStage !== 'welcome' && lessonStage !== 'outline' && lessonStage !== 'content') ? "#10b981" : 
              lessonStage === 'content' ? "#4f46e5" : "#6b7280"
            } strokeWidth={2} />
          </View>
          
          <View style={styles.stageDivider} />
          
          <View style={[
            styles.lessonStageItem, 
            lessonStage === 'summary' && styles.completedStage,
            lessonStage === 'exercises' && styles.activeStage
          ]}>
            <Brain size={14} color={
              lessonStage === 'summary' ? "#10b981" : 
              lessonStage === 'exercises' ? "#4f46e5" : "#6b7280"
            } strokeWidth={2} />
          </View>
          
          <View style={styles.stageDivider} />
          
          <View style={[
            styles.lessonStageItem, 
            lessonStage === 'summary' && styles.activeStage
          ]}>
            <Award size={14} color={lessonStage === 'summary' ? "#4f46e5" : "#6b7280"} strokeWidth={2} />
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
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tutorAvatarSmall: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tutorAvatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: 120,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4f46e5',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
    minWidth: 30,
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  messageContainer: {
    marginBottom: 16,
    maxWidth: '85%',
  },
  userMessageContainer: {
    alignSelf: 'flex-end',
  },
  aiMessageContainer: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  userMessage: {
    backgroundColor: '#4f46e5',
  },
  aiMessage: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  welcomeMessage: {
    borderColor: '#c7d2fe',
    backgroundColor: '#eef2ff',
  },
  outlineMessage: {
    borderColor: '#c7d2fe',
  },
  exerciseMessage: {
    borderColor: '#dbeafe',
    backgroundColor: '#eff6ff',
  },
  summaryMessage: {
    borderColor: '#bbf7d0',
    backgroundColor: '#f0fdf4',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: 'Inter-Regular',
  },
  aiMessageText: {
    color: '#111827',
  },
  userMessageText: {
    color: '#ffffff',
  },
  timestamp: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
    fontFamily: 'Inter-Regular',
  },
  aiTimestamp: {
    color: '#9ca3af',
  },
  userTimestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  tutorInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  tutorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  tutorInfo: {
    flex: 1,
  },
  tutorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  tutorRole: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  outlineContainer: {
    marginTop: 16,
    backgroundColor: '#f5f7ff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4f46e5',
  },
  lessonTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  keyPointsContainer: {
    marginBottom: 16,
  },
  keyPoint: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  keyPointBullet: {
    width: 16,
    alignItems: 'center',
    marginTop: 2,
  },
  keyPointBulletText: {
    fontSize: 16,
    color: '#4f46e5',
    fontWeight: 'bold',
  },
  keyPointText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
  lessonMetaContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 16,
  },
  lessonMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lessonMetaText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  confirmPrompt: {
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    textAlign: 'center',
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  exerciseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e40af',
    fontFamily: 'Inter-SemiBold',
  },
  exerciseQuestion: {
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Medium',
    marginBottom: 16,
    lineHeight: 22,
  },
  optionsContainer: {
    gap: 8,
  },
  optionButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  correctOption: {
    backgroundColor: '#d1fae5',
    borderColor: '#10b981',
  },
  wrongOption: {
    backgroundColor: '#fee2e2',
    borderColor: '#ef4444',
  },
  highlightCorrectOption: {
    backgroundColor: '#d1fae5',
    borderColor: '#10b981',
  },
  optionText: {
    fontSize: 14,
    color: '#374151',
    fontFamily: 'Inter-Regular',
  },
  correctOptionText: {
    color: '#065f46',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  wrongOptionText: {
    color: '#b91c1c',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  highlightCorrectOptionText: {
    color: '#065f46',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#065f46',
    fontFamily: 'Inter-SemiBold',
  },
  summaryActions: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  summaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  summaryButtonText: {
    fontSize: 14,
    color: '#4f46e5',
    fontFamily: 'Inter-Medium',
  },
  inputContainer: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    padding: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#f3f4f6',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Regular',
    maxHeight: 100,
    paddingTop: 8,
    paddingBottom: 8,
  },
  inputActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 8,
  },
  micButton: {
    backgroundColor: '#f3f4f6',
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  recordingButton: {
    backgroundColor: '#ef4444',
    borderColor: '#ef4444',
  },
  sendButton: {
    backgroundColor: '#4f46e5',
    padding: 8,
    borderRadius: 20,
  },
  disabledButton: {
    backgroundColor: '#d1d5db',
  },
  lessonStageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  lessonStageItem: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  activeStage: {
    backgroundColor: '#ede9fe',
    borderColor: '#4f46e5',
  },
  completedStage: {
    backgroundColor: '#d1fae5',
    borderColor: '#10b981',
  },
  stageDivider: {
    width: 20,
    height: 1,
    backgroundColor: '#d1d5db',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6b7280',
  },
});