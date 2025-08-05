import { LEVELS } from '@/constants/levels';
import { getAITutorMessage } from '@/constants/aiTutorMessages';
import { fetchWithJwt } from '@/lib/appwrite';
import { useCourse } from '@/lib/queries';
import { retryConfig, withRetry } from '@/utils/retryUtils';
import { useRouter } from 'expo-router';
import { Award, CircleCheck as CheckCircle, ChevronRight, FileText, GraduationCap, Lightbulb, Mic, MicOff, RotateCcw, Send, Star, Target, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SecondaryHeader from '../../../components/secondaryHeader';

const { width } = Dimensions.get('window');

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';

// Helper function to strip code fences from LLM output and clean control characters
function stripCodeFences(str: string) {
  return str
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // Remove control characters
    .replace(/\r\n/g, '\n') // Normalize line endings
    .replace(/\r/g, '\n') // Normalize line endings
    .trim();
}

// Helper functions for localized interface messages
function getWelcomeMessage(instructLanguage: string, lessonTitle: string): string {
  return getAITutorMessage('welcome', instructLanguage, lessonTitle);
}

function getOutlineMessage(instructLanguage: string): string {
  return getAITutorMessage('outline', instructLanguage);
}

function getExerciseIntroMessage(instructLanguage: string): string {
  return getAITutorMessage('exerciseIntro', instructLanguage);
}

function getButtonText(key: string, instructLanguage: string): string {
  return getAITutorMessage(key, instructLanguage);
}

function getErrorMessage(instructLanguage: string): string {
  return getAITutorMessage('errorFallback', instructLanguage);
}

// AI lesson generation function
async function generateLessonContent(learnLanguage: string, instructLanguage: string, level: number, levelDescription: string): Promise<{
  lesson: LessonOutline;
  exercises: any[];
}> {
  const prompt = `You are an expert language tutor creating a personalized lesson plan.

STUDENT PROFILE:
- Learning: ${learnLanguage}
- Instruction Language: ${instructLanguage}
- Level: ${level} (${levelDescription})

TASK: Create a comprehensive lesson plan with exercises appropriate for this level.

CRITICAL: You must respond with ONLY a valid JSON object in this EXACT format:
{
  "lesson": {
    "title": "lesson title in ${instructLanguage}",
    "keyPoints": ["point 1", "point 2", "point 3", "point 4"],
    "exercises": 5,
    "estimatedTime": 25
  },
  "exercises": [
    {
      "question": "question text in ${instructLanguage}",
      "options": ["option1 in ${learnLanguage}", "option2 in ${learnLanguage}", "option3 in ${learnLanguage}", "option4 in ${learnLanguage}"],
      "correctAnswer": "correct option in ${learnLanguage}",
      "explanation": "explanation in ${instructLanguage}"
    },
    {
      "question": "question text in ${instructLanguage}",
      "options": ["option1 in ${learnLanguage}", "option2 in ${learnLanguage}", "option3 in ${learnLanguage}", "option4 in ${learnLanguage}"],
      "correctAnswer": "correct option in ${learnLanguage}",
      "explanation": "explanation in ${instructLanguage}"
    },
    {
      "question": "question text in ${instructLanguage}",
      "options": ["option1 in ${learnLanguage}", "option2 in ${learnLanguage}", "option3 in ${learnLanguage}", "option4 in ${learnLanguage}"],
      "correctAnswer": "correct option in ${learnLanguage}",
      "explanation": "explanation in ${instructLanguage}"
    },
    {
      "question": "question text in ${instructLanguage}",
      "options": ["option1 in ${learnLanguage}", "option2 in ${learnLanguage}", "option3 in ${learnLanguage}", "option4 in ${learnLanguage}"],
      "correctAnswer": "correct option in ${learnLanguage}",
      "explanation": "explanation in ${instructLanguage}"
    },
    {
      "question": "question text in ${instructLanguage}",
      "options": ["option1 in ${learnLanguage}", "option2 in ${learnLanguage}", "option3 in ${learnLanguage}", "option4 in ${learnLanguage}"],
      "correctAnswer": "correct option in ${learnLanguage}",
      "explanation": "explanation in ${instructLanguage}"
    }
  ]
}

REQUIREMENTS:
- Choose a relevant topic for ${learnLanguage} at level ${level}
- Create exactly 4 key learning points
- Generate exactly 5 multiple-choice exercises
- Questions should be in ${instructLanguage}
- Answer options should be in ${learnLanguage}
- Explanations should be in ${instructLanguage}
- Content difficulty should match level ${level}
- Include cultural context when relevant
- Use only standard ASCII quotes (") and apostrophes (')
- Avoid special Unicode characters that may break JSON parsing
- Return ONLY the JSON object, no additional text

Your response:`;

  return withRetry(async () => {
    const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });

    if (!response.ok) {
      throw new Error(`AI API Error: ${response.status}`);
    }

    const data = await response.json();
    const output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
    
    if (!output) {
      throw new Error('No AI response received');
    }
    
    const cleanOutput = stripCodeFences(typeof output === 'string' ? output : '');
    
    if (!cleanOutput) {
      throw new Error('Empty response after cleaning');
    }
    
    let parsed;
    try {
      // Additional cleaning for problematic characters
      const finalCleanOutput = cleanOutput
        .replace(/[\u201C\u201D]/g, '"') // Replace smart quotes
        .replace(/[\u2018\u2019]/g, "'") // Replace smart apostrophes
        .replace(/[\u2013\u2014]/g, "-") // Replace em/en dashes
        .replace(/\u00A0/g, " ") // Replace non-breaking spaces
        .replace(/\u2022/g, "•") // Normalize bullet points
        .replace(/\u2026/g, "..."); // Replace ellipsis
      
      parsed = JSON.parse(finalCleanOutput);
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.error('Raw output:', output);
      console.error('Cleaned output:', cleanOutput);
      
      // Try to extract JSON from the response if it's malformed
      const jsonMatch = cleanOutput.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          const extractedJson = jsonMatch[0]
            .replace(/[\u201C\u201D]/g, '"')
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/[\u2013\u2014]/g, "-")
            .replace(/\u00A0/g, " ")
            .replace(/\u2022/g, "•")
            .replace(/\u2026/g, "...");
          parsed = JSON.parse(extractedJson);
          console.log('Successfully parsed extracted JSON');
        } catch (extractError) {
          console.error('Failed to parse extracted JSON:', extractError);
          throw new Error('Failed to parse AI response as JSON');
        }
      } else {
        throw new Error('Failed to parse AI response as JSON');
      }
    }
    
    // Validate response structure
    if (!parsed.lesson || !parsed.exercises) {
      throw new Error('Invalid response structure: missing lesson or exercises');
    }
    
    if (!parsed.lesson.title || !Array.isArray(parsed.lesson.keyPoints) || !Array.isArray(parsed.exercises)) {
      throw new Error('Invalid lesson structure: missing required fields');
    }
    
    if (parsed.exercises.length !== 5) {
      throw new Error(`Expected 5 exercises, got ${parsed.exercises.length}`);
    }
    
    // Validate each exercise
    for (let i = 0; i < parsed.exercises.length; i++) {
      const exercise = parsed.exercises[i];
      if (!exercise.question || !Array.isArray(exercise.options) || !exercise.correctAnswer || !exercise.explanation) {
        throw new Error(`Exercise ${i + 1} missing required fields`);
      }
      if (exercise.options.length !== 4) {
        throw new Error(`Exercise ${i + 1} should have exactly 4 options`);
      }
    }
    
    return {
      lesson: parsed.lesson,
      exercises: parsed.exercises
    };
  }, retryConfig.ai);
}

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
  quickReplies?: QuickReply[];
  showInlineInput?: boolean;
  inlineInputType?: 'question' | 'modify_plan';
  inlineInputPlaceholder?: string;
}

interface QuickReply {
  id: string;
  text: string;
  action: string;
  icon?: string;
  style?: 'primary' | 'secondary' | 'outline';
}

interface LessonOutline {
  title: string;
  keyPoints: string[];
  exercises: number;
  estimatedTime: number;
}

export default function AITutorScreen() {
  const router = useRouter();
  const { data: course } = useCourse();
  
  // User language settings
  const current_learn = course?.current_learn || 'zh-CN';
  const current_instruct = course?.current_instruct || 'en';
  const current_level = course?.current_level || 0;
  const levelDescription = LEVELS[current_level] || LEVELS[0];
  
  // State management
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [lessonStage, setLessonStage] = useState<'welcome' | 'outline' | 'content' | 'exercises' | 'summary'>('welcome');
  const [currentExercise, setCurrentExercise] = useState(0);
  const [lessonProgress, setLessonProgress] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentLesson, setCurrentLesson] = useState<LessonOutline | null>(null);
  const [currentExercises, setCurrentExercises] = useState<any[]>([]);
  const [inlineInputs, setInlineInputs] = useState<{ [messageId: string]: string }>({});
  const [showingInlineInput, setShowingInlineInput] = useState<string | null>(null);
  
  const scrollViewRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const typingAnim = useRef(new Animated.Value(0)).current;

  // Initialize with welcome message and generate lesson content
  useEffect(() => {
    const initializeLesson = async () => {
      try {
        setIsGenerating(true);
        
        // Generate lesson content using AI
        const { lesson, exercises } = await generateLessonContent(
          current_learn,
          current_instruct,
          current_level,
          levelDescription
        );
        
        setCurrentLesson(lesson);
        setCurrentExercises(exercises);
        
        // Generate localized welcome message
        const welcomeText = getWelcomeMessage(current_instruct, lesson.title);
        
        const welcomeMessage: Message = {
          id: Date.now().toString(),
          text: welcomeText,
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'welcome'
        };
        
        setMessages([welcomeMessage]);
        setIsTyping(true);
        
        // Generate localized outline message and simulate AI typing
        setTimeout(() => {
          setIsTyping(false);
          
          const outlineText = getOutlineMessage(current_instruct);
          
          const outlineMessage: Message = {
            id: (Date.now() + 1).toString(),
            text: outlineText,
            sender: 'ai',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'outline',
            quickReplies: [
              {
                id: 'start_lesson',
                text: getButtonText('startLesson', current_instruct),
                action: 'start_lesson',
                style: 'primary'
              },
              {
                id: 'modify_plan',
                text: getButtonText('modifyPlan', current_instruct),
                action: 'modify_plan',
                style: 'secondary'
              },
              {
                id: 'ask_question',
                text: getButtonText('askQuestion', current_instruct),
                action: 'ask_question',
                style: 'outline'
              }
            ]
          };
          setMessages(prev => [...prev, outlineMessage]);
          setLessonStage('outline');
        }, 2000);
        
      } catch (error) {
        console.error('Failed to generate lesson content:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('Error details:', {
          message: errorMessage,
          stack: error instanceof Error ? error.stack : undefined,
          learningLanguage: current_learn,
          instructionLanguage: current_instruct,
          level: current_level,
          levelDescription: levelDescription
        });
        
        // Generate fallback welcome message in user's language
        const fallbackWelcome = getWelcomeMessage(current_instruct, 'Basic Language Learning');
        const errorText = getErrorMessage(current_instruct);
        
        const fallbackMessage: Message = {
          id: Date.now().toString(),
          text: `${fallbackWelcome}\n\n${errorText}`,
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'welcome',
          quickReplies: [
            {
              id: 'retry',
              text: getButtonText('tryAgain', current_instruct),
              action: 'retry',
              style: 'primary'
            }
          ]
        };
        setMessages([fallbackMessage]);
      } finally {
        setIsGenerating(false);
      }
    };

    initializeLesson();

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
  }, [current_learn, current_instruct, current_level, levelDescription]);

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
        setLessonProgress(30 + (currentExercise / currentExercises.length) * 50);
        break;
      case 'summary':
        setLessonProgress(100);
        break;
    }
  }, [lessonStage, currentExercise, currentExercises.length]);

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

  const startLessonContent = async () => {
    if (!currentLesson) return;
    
    setIsTyping(true);
    
    try {
      const prompt = `You are an expert language tutor teaching ${current_learn} to a student who speaks ${current_instruct}.

STUDENT PROFILE:
- Learning: ${current_learn}
- Native Language: ${current_instruct}
- Level: ${current_level} (${levelDescription})

CURRENT LESSON: ${currentLesson.title}
KEY POINTS: ${currentLesson.keyPoints.join(', ')}

TASK: Create concise, digestible lesson content that teaches these key points. Keep it SHORT and focused for effective learning.

CRITICAL: You must respond with ONLY a valid JSON object in this EXACT format:
{
  "content": "**[Topic Title]**\n\n*Brief introduction (1-2 sentences)*\n\n**Key Vocabulary:**\n• **${current_learn} word/phrase** - translation\n• **${current_learn} word/phrase** - translation\n• **${current_learn} word/phrase** - translation\n\n**Quick Examples:**\n• *${current_learn} example* → translation\n• *${current_learn} example* → translation\n\n**💡 Pro Tip:** One helpful tip for remembering or using these concepts.\n\nReady to practice what you've learned?",
  "quickReplies": [
    {
      "id": "start_exercises",
      "text": "Start Exercises",
      "action": "start_exercises",
      "style": "primary"
    },
    {
      "id": "ask_question",
      "text": "Ask Question",
      "action": "ask_question",
      "style": "outline"
    },
    {
      "id": "more_examples",
      "text": "More Examples",
      "action": "more_examples",
      "style": "secondary"
    }
  ]
}

REQUIREMENTS:
- Keep content SHORT (150-250 words maximum)
- Use markdown formatting: **bold** for headings, *italics* for emphasis
- Include exactly 3 key vocabulary/phrases in ${current_learn} with translations
- Provide exactly 2 usage examples
- Brief introduction (1-2 sentences only)
- One practical tip at the end
- Content difficulty should match ${levelDescription}
- Explanations must be in ${current_instruct}
- Examples must be in ${current_learn}
- Use bullet points and clear formatting
- Use only standard ASCII quotes (") and apostrophes (')
- Avoid special Unicode characters that may break JSON parsing
- Return ONLY the JSON object, no additional text

Your response:`;

      const response = await withRetry(async () => {
        const result = await fetchWithJwt(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });

        if (!result.ok) {
          throw new Error(`Content generation failed: ${result.status}`);
        }

        const data = await result.json();
        const output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
        
        if (!output) {
          throw new Error('No AI response received');
        }
        
        const cleanOutput = stripCodeFences(typeof output === 'string' ? output : '');
        
        if (!cleanOutput) {
          throw new Error('Empty response after cleaning');
        }
        
        let parsed;
        try {
          // Additional cleaning for problematic characters
          const finalCleanOutput = cleanOutput
            .replace(/[\u201C\u201D]/g, '"') // Replace smart quotes
            .replace(/[\u2018\u2019]/g, "'") // Replace smart apostrophes
            .replace(/[\u2013\u2014]/g, "-") // Replace em/en dashes
            .replace(/\u00A0/g, " ") // Replace non-breaking spaces
            .replace(/\u2022/g, "•") // Normalize bullet points
            .replace(/\u2026/g, "..."); // Replace ellipsis
          
          parsed = JSON.parse(finalCleanOutput);
        } catch (parseError) {
          console.error('Content JSON Parse Error:', parseError);
          console.error('Raw output:', output);
          console.error('Cleaned output:', cleanOutput);
          
          // Try to extract JSON from the response if it's malformed
          const jsonMatch = cleanOutput.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            try {
              const extractedJson = jsonMatch[0]
                .replace(/[\u201C\u201D]/g, '"')
                .replace(/[\u2018\u2019]/g, "'")
                .replace(/[\u2013\u2014]/g, "-")
                .replace(/\u00A0/g, " ")
                .replace(/\u2022/g, "•")
                .replace(/\u2026/g, "...");
              parsed = JSON.parse(extractedJson);
              console.log('Successfully parsed extracted JSON');
            } catch (extractError) {
              console.error('Failed to parse extracted JSON:', extractError);
              throw new Error('Failed to parse lesson content as JSON');
            }
          } else {
            throw new Error('Failed to parse lesson content as JSON');
          }
        }
        
        // Validate response structure
        if (!parsed.content || !Array.isArray(parsed.quickReplies)) {
          throw new Error('Invalid content structure: missing content or quickReplies');
        }
        
        return parsed;
      }, retryConfig.ai);

      const contentIntro: Message = {
        id: Date.now().toString(),
        text: response.content,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickReplies: response.quickReplies || [
          {
            id: 'start_exercises',
            text: 'Start Exercises',
            action: 'start_exercises',
            style: 'primary'
          },
          {
            id: 'ask_question',
            text: 'Ask Question',
            action: 'ask_question',
            style: 'outline'
          }
        ]
      };
      
      setMessages(prev => [...prev, contentIntro]);
      setLessonStage('content');
      
    } catch (error) {
      console.error('Failed to generate lesson content:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Content generation error details:', {
        message: errorMessage,
        stack: error instanceof Error ? error.stack : undefined,
        lessonTitle: currentLesson.title,
        keyPoints: currentLesson.keyPoints
      });
      
      // Fallback content with more specific information
      const fallbackContent: Message = {
        id: Date.now().toString(),
        text: `Let's begin with ${currentLesson.title}. This lesson will cover the key concepts you need to know at your current level.\n\nKey Points:\n${currentLesson.keyPoints.map(point => `• ${point}`).join('\n')}\n\nI'll provide a simplified lesson format due to a temporary AI service issue.`,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickReplies: [
          {
            id: 'start_exercises',
            text: 'Start Exercises',
            action: 'start_exercises',
            style: 'primary'
          },
          {
            id: 'ask_question',
            text: 'Ask Question',
            action: 'ask_question',
            style: 'outline'
          }
        ]
      };
      
      setMessages(prev => [...prev, fallbackContent]);
      setLessonStage('content');
    } finally {
      setIsTyping(false);
    }
  };

  const startExercises = () => {
    // Generate localized exercise intro message
    const exerciseIntroText = getExerciseIntroMessage(current_instruct);
    
    const exerciseIntro: Message = {
      id: Date.now().toString(),
      text: exerciseIntroText,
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
    if (index >= currentExercises.length) {
      // All exercises completed, move to summary
      finishLesson().catch(error => {
        console.error('Failed to finish lesson:', error);
      });
      return;
    }

    const exercise = currentExercises[index];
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
    const currentEx = currentExercises[currentExercise];
    const isCorrect = answer.toLowerCase() === currentEx.correctAnswer.toLowerCase() || 
                      currentEx.options?.findIndex((opt: string) => 
                        opt.toLowerCase() === answer.toLowerCase()) === 
                      currentEx.options?.findIndex((opt: string) => 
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
        ? `**✅ Correct!** ${currentEx.explanation}`
        : `**❌ Not quite.** The correct answer is "${currentEx.correctAnswer}". ${currentEx.explanation}`,
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text' // Always use 'text' type for exercise feedback
    };
    
    setMessages(prev => [...prev, feedbackMessage]);

    // Move to next exercise after a delay
    setTimeout(() => {
      sendExercise(currentExercise + 1);
    }, 2000);
  };

  const finishLesson = async () => {
    if (!currentLesson) return;
    
    setIsTyping(true);
    
    try {
      const prompt = `You are an expert language tutor. The student has completed their lesson on ${currentLesson.title}.

LESSON DETAILS:
- Title: ${currentLesson.title}
- Key Points: ${currentLesson.keyPoints.join(', ')}
- Learning: ${current_learn}
- Instruction Language: ${current_instruct}
- Level: ${current_level} (${levelDescription})

TASK: Create a congratulatory lesson completion message that:
1. Congratulates the student
2. Summarizes what they learned (key points)
3. Provides 2-3 practical homework suggestions
4. Encourages continued practice

CRITICAL: You must respond with ONLY a valid JSON object in this EXACT format:
{
  "content": "\n\n*Congratulations! You've successfully completed: ${currentLesson.title}*\n\n**What You Learned:**\n• Key point 1\n• Key point 2\n• Key point 3\n\n**Practice Suggestions:**\n1. Practical homework task 1\n2. Practical homework task 2\n3. Practical homework task 3\n\n**💡 Keep It Up:** Encouraging message about continued learning\n\nGreat job today!"
}

REQUIREMENTS:
- Keep content SHORT (150-200 words maximum)
- Use markdown formatting: **bold** for headings, *italics* for emphasis
- Content must be in ${current_instruct}
- Reference the actual lesson title and key points
- Provide practical, actionable homework suggestions
- Be encouraging and motivational
- Use only standard ASCII quotes (") and apostrophes (')
- Return ONLY the JSON object, no additional text

Your response:`;

      const response = await withRetry(async () => {
        const result = await fetchWithJwt(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });

        if (!result.ok) {
          throw new Error(`Summary generation failed: ${result.status}`);
        }

        const data = await result.json();
        const output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
        
        if (!output) {
          throw new Error('No AI response received');
        }
        
        const cleanOutput = stripCodeFences(typeof output === 'string' ? output : '');
        
        if (!cleanOutput) {
          throw new Error('Empty response after cleaning');
        }
        
        let parsed;
        try {
          // Additional cleaning for problematic characters
          const finalCleanOutput = cleanOutput
            .replace(/[\u201C\u201D]/g, '"') // Replace smart quotes
            .replace(/[\u2018\u2019]/g, "'") // Replace smart apostrophes
            .replace(/[\u2013\u2014]/g, "-") // Replace em/en dashes
            .replace(/\u00A0/g, " ") // Replace non-breaking spaces
            .replace(/\u2022/g, "•") // Normalize bullet points
            .replace(/\u2026/g, "..."); // Replace ellipsis
          
          parsed = JSON.parse(finalCleanOutput);
        } catch (parseError) {
          console.error('Summary JSON Parse Error:', parseError);
          console.error('Raw output:', output);
          console.error('Cleaned output:', cleanOutput);
          
          // Try to extract JSON from the response if it's malformed
          const jsonMatch = cleanOutput.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            try {
              const extractedJson = jsonMatch[0]
                .replace(/[\u201C\u201D]/g, '"')
                .replace(/[\u2018\u2019]/g, "'")
                .replace(/[\u2013\u2014]/g, "-")
                .replace(/\u00A0/g, " ")
                .replace(/\u2022/g, "•")
                .replace(/\u2026/g, "...");
              parsed = JSON.parse(extractedJson);
              console.log('Successfully parsed extracted JSON');
            } catch (extractError) {
              console.error('Failed to parse extracted JSON:', extractError);
              throw new Error('Failed to parse lesson summary as JSON');
            }
          } else {
            throw new Error('Failed to parse lesson summary as JSON');
          }
        }
        
        // Validate response structure
        if (!parsed.content) {
          throw new Error('Invalid summary structure: missing content');
        }
        
        return parsed;
      }, retryConfig.ai);

      const summaryMessage: Message = {
        id: Date.now().toString(),
        text: response.content,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'summary'
      };
      
      setMessages(prev => [...prev, summaryMessage]);
      setLessonStage('summary');
      
    } catch (error) {
      console.error('Failed to generate lesson summary:', error);
      
      // Fallback summary
      const fallbackSummary: Message = {
        id: Date.now().toString(),
        text: `**🎉 Lesson Complete!**\n\n*Congratulations! You've successfully completed: ${currentLesson.title}*\n\n**What You Learned:**\n${currentLesson.keyPoints.map(point => `• ${point}`).join('\n')}\n\n**Practice Suggestions:**\n1. Review the key vocabulary from today's lesson\n2. Practice using these concepts in real conversations\n3. Come back tomorrow for more practice\n\n**💡 Keep It Up:** Great job today! Consistent practice is the key to language learning success.\n\nGreat job today!`,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'summary'
      };
      
      setMessages(prev => [...prev, fallbackSummary]);
      setLessonStage('summary');
    } finally {
      setIsTyping(false);
    }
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

  const handleQuickReply = (quickReply: QuickReply) => {
    // Create a user message with the button text
    const userMessage: Message = {
      id: Date.now().toString(),
      text: quickReply.text,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    // Process the action after a short delay
    setTimeout(() => {
      setIsTyping(false);
      handleQuickReplyAction(quickReply.action);
    }, 1000);
  };

  const handleQuickReplyAction = (action: string) => {
    switch (action) {
      case 'continue':
      case 'start_lesson':
        startLessonContent();
        break;
      
      case 'start_exercises':
        startExercises();
        break;
      
      case 'ask_question':
        // Show inline input for question
        showInlineInputForAction('question', 'What would you like to know about this lesson?');
        break;
      
      case 'modify_plan':
        // Show inline input for modification
        showInlineInputForAction('modify_plan', 'What would you like to modify in the lesson plan?');
        break;
      
      case 'regional_differences':
        generateAIResponse('regional_differences', 'Tell me about regional differences.');
        break;
      
      case 'pronunciation_help':
        generateAIResponse('pronunciation_help', 'I need help with pronunciation.');
        break;
      
      case 'accept_changes':
        // Accept the modified lesson plan and continue
        const acceptMessage: Message = {
          id: Date.now().toString(),
          text: "Great! I've updated the lesson plan based on your preferences. Let's continue with the modified lesson.",
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          quickReplies: [
            {
              id: 'start_lesson',
              text: 'Start Lesson',
              action: 'start_lesson',
              style: 'primary'
            }
          ]
        };
        setMessages(prev => [...prev, acceptMessage]);
        break;
      
      case 'retry':
        // Retry lesson generation
        window.location.reload();
        break;
      
      default:
        generateAIResponse('general', 'Continue with the lesson.');
    }
  };

  const showInlineInputForAction = (inputType: 'question' | 'modify_plan', placeholder: string) => {
    console.log('showInlineInputForAction called with:', inputType, placeholder);
    
    // Update the last AI message to show inline input
    setMessages(prev => {
      console.log('Current messages before update:', prev.map(m => ({ id: m.id, sender: m.sender, type: m.type, hasQuickReplies: !!m.quickReplies })));
      
      // Find the last AI message with quick replies
      let lastAIMessageIndex = -1;
      for (let i = prev.length - 1; i >= 0; i--) {
        if (prev[i].sender === 'ai' && prev[i].quickReplies && prev[i].quickReplies!.length > 0) {
          lastAIMessageIndex = i;
          break;
        }
      }
      
      console.log('Found last AI message with quick replies at index:', lastAIMessageIndex);
      
      if (lastAIMessageIndex === -1) {
        console.log('No AI message with quick replies found');
        return prev;
      }
      
      const updated = prev.map((msg, index) => {
        if (index === lastAIMessageIndex) {
          console.log('Updating message with inline input:', msg.id);
          return {
            ...msg,
            showInlineInput: true,
            inlineInputType: inputType,
            inlineInputPlaceholder: placeholder,
            quickReplies: [] // Hide quick replies when showing input
          };
        }
        return msg;
      });
      
      console.log('Updated messages:', updated.map(m => ({ id: m.id, showInlineInput: m.showInlineInput, type: m.type })));
      return updated;
    });
    setShowingInlineInput(inputType);
  };

  const handleInlineInputSubmit = async (messageId: string, inputType: 'question' | 'modify_plan', inputValue: string) => {
    if (!inputValue.trim()) return;

    // Hide the inline input
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, showInlineInput: false } : msg
    ));
    setShowingInlineInput(null);
    setInlineInputs(prev => ({ ...prev, [messageId]: '' }));

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue.trim(),
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMessage]);

    // Generate AI response based on input type
    if (inputType === 'question') {
      await generateAIResponse('user_question', inputValue.trim());
    } else if (inputType === 'modify_plan') {
      await handlePlanModification(inputValue.trim());
    }
  };

  const handlePlanModification = async (modification: string) => {
    if (!currentLesson) return;
    
    setIsTyping(true);
    
    try {
      const prompt = `You are an expert language tutor. The student wants to modify their lesson plan.

CURRENT LESSON:
- Title: ${currentLesson.title}
- Key Points: ${currentLesson.keyPoints.join(', ')}
- Learning: ${current_learn}
- Instruction Language: ${current_instruct}
- Level: ${current_level} (${levelDescription})

STUDENT'S MODIFICATION REQUEST: ${modification}

TASK: 
1. Acknowledge their request
2. Provide a modified lesson plan if appropriate
3. Explain what changes you're making
4. Offer options to proceed

Return ONLY a JSON object:
{
  "response": "**Plan Updated!**\n\n*I've modified the lesson based on your request.*\n\n**New Focus:** Brief description of changes\n\n**Updated Key Points:**\n• Point 1\n• Point 2\n• Point 3\n\nReady to start with these changes?",
  "modifiedLesson": {
    "title": "updated lesson title",
    "keyPoints": ["updated point 1", "updated point 2", "etc"]
  },
  "quickReplies": [
    {
      "id": "accept_changes",
      "text": "Use Modified Plan",
      "action": "accept_changes",
      "style": "primary"
    },
    {
      "id": "keep_original",
      "text": "Keep Original",
      "action": "start_lesson",
      "style": "secondary"
    }
  ]
}`;

      const response = await withRetry(async () => {
        const result = await fetchWithJwt(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });

        if (!result.ok) {
          throw new Error(`Plan modification failed: ${result.status}`);
        }

        const data = await result.json();
        const output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
        const cleanOutput = stripCodeFences(typeof output === 'string' ? output : '');
        
        return JSON.parse(cleanOutput);
      }, retryConfig.ai);

      // Update current lesson if modified
      if (response.modifiedLesson) {
        setCurrentLesson(prev => prev ? {
          ...prev,
          title: response.modifiedLesson.title,
          keyPoints: response.modifiedLesson.keyPoints
        } : null);
      }

      const aiMessage: Message = {
        id: Date.now().toString(),
        text: response.response,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickReplies: response.quickReplies || []
      };

      setMessages(prev => [...prev, aiMessage]);
      
    } catch (error) {
      console.error('Failed to modify plan:', error);
      
      const fallbackMessage: Message = {
        id: Date.now().toString(),
        text: "I understand you'd like to modify the lesson plan. Let's continue with the current plan for now, and I'll incorporate your feedback as we go.",
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickReplies: [
          {
            id: 'continue',
            text: 'Continue',
            action: 'start_lesson',
            style: 'primary'
          }
        ]
      };
      
      setMessages(prev => [...prev, fallbackMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  // AI-powered conversation handler
  const generateAIResponse = async (context: string, userInput: string) => {
    if (!currentLesson) return;
    
    setIsTyping(true);
    
    try {
      const prompt = `You are an expert language tutor teaching ${current_learn} to a student who speaks ${current_instruct}. 

STUDENT PROFILE:
- Learning: ${current_learn}
- Native Language: ${current_instruct}
- Level: ${current_level} (${levelDescription})

CURRENT LESSON:
- Title: ${currentLesson.title}
- Key Points: ${currentLesson.keyPoints.join(', ')}
- Stage: ${lessonStage}

CONTEXT: ${context}
USER INPUT: ${userInput}

TASK: Provide a helpful, educational response that:
1. Stays relevant to the current lesson
2. Matches the student's proficiency level
3. Is encouraging and supportive
4. Provides 2-3 quick reply options for the student to continue

Return ONLY a JSON object in this exact format:
{
  "response": "**Response Title**\n\n*Brief helpful answer (1-2 sentences)*\n\n**Example:** *${current_learn} example* → translation\n\n💡 Keep practicing!",
  "quickReplies": [
    {
      "id": "action_id",
      "text": "button text",
      "action": "action_name",
      "style": "primary|secondary|outline"
    }
  ]
}

RESPONSE GUIDELINES:
- Keep responses SHORT (100-150 words maximum)
- Use markdown formatting: **bold** for headings, *italics* for emphasis
- Be encouraging and supportive
- Include one practical example if relevant
- Include 2-3 relevant quick reply options
- Use ${current_instruct} for explanations
- Include ${current_learn} examples when helpful`;

      const response = await withRetry(async () => {
        const result = await fetchWithJwt(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });

        if (!result.ok) {
          throw new Error(`AI response generation failed: ${result.status}`);
        }

        const data = await result.json();
        const output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
        const cleanOutput = stripCodeFences(typeof output === 'string' ? output : '');
        
        return JSON.parse(cleanOutput);
      }, retryConfig.ai);

      const aiMessage: Message = {
        id: Date.now().toString(),
        text: response.response,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickReplies: response.quickReplies || []
      };

      setMessages(prev => [...prev, aiMessage]);
      
    } catch (error) {
      console.error('Failed to generate AI response:', error);
      
      // Fallback response
      const fallbackMessage: Message = {
        id: Date.now().toString(),
        text: "I understand your question. Let's continue with the lesson to explore this topic further.",
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickReplies: [
          {
            id: 'continue',
            text: 'Continue',
            action: lessonStage === 'outline' ? 'start_lesson' : 'start_exercises',
            style: 'primary'
          }
        ]
      };
      
      setMessages(prev => [...prev, fallbackMessage]);
    } finally {
      setIsTyping(false);
    }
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

  const renderFormattedText = (text: string) => {
    // Simple markdown-like formatting for React Native Text
    if (!text) return '';
    
    // Clean the text first
    const cleanText = text
      .replace(/[\u201C\u201D]/g, '"') // Replace smart quotes
      .replace(/[\u2018\u2019]/g, "'") // Replace smart apostrophes
      .replace(/[\u2013\u2014]/g, "-") // Replace em/en dashes
      .replace(/\u00A0/g, " ") // Replace non-breaking spaces
      .replace(/\u2026/g, "..."); // Replace ellipsis
    
    const parts = cleanText.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        // Bold text
        return (
          <Text key={index} style={{ fontWeight: 'bold', fontFamily: 'Inter-Bold' }}>
            {part.slice(2, -2)}
          </Text>
        );
      } else if (part.startsWith('*') && part.endsWith('*')) {
        // Italic text
        return (
          <Text key={index} style={{ fontStyle: 'italic', fontFamily: 'Inter-Italic' }}>
            {part.slice(1, -1)}
          </Text>
        );
      } else {
        // Regular text
        return part;
      }
    });
  };

  const renderQuickReplyButtons = (quickReplies: QuickReply[]) => {
    if (!quickReplies || quickReplies.length === 0) return null;

    return (
      <View style={styles.quickRepliesContainer}>
        {quickReplies.map((reply) => (
          <TouchableOpacity
            key={reply.id}
            style={[
              styles.quickReplyButton,
              reply.style === 'primary' && styles.primaryQuickReply,
              reply.style === 'secondary' && styles.secondaryQuickReply,
              reply.style === 'outline' && styles.outlineQuickReply
            ]}
            onPress={() => handleQuickReply(reply)}
          >
            <Text style={[
              styles.quickReplyText,
              reply.style === 'primary' && styles.primaryQuickReplyText,
              reply.style === 'secondary' && styles.secondaryQuickReplyText,
              reply.style === 'outline' && styles.outlineQuickReplyText
            ]}>
              {reply.text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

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
                <Text style={styles.lessonTitle}>{currentLesson?.title}</Text>
              </View>
              
              <View style={styles.keyPointsContainer}>
                {currentLesson?.keyPoints.map((point, index) => (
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
                  <GraduationCap size={14} color="#6b7280" strokeWidth={2} />
                  <Text style={styles.lessonMetaText}>{currentLesson?.exercises} exercises</Text>
                </View>
                <View style={styles.lessonMeta}>
                  <Award size={14} color="#6b7280" strokeWidth={2} />
                  <Text style={styles.lessonMetaText}>{currentLesson?.estimatedTime} minutes</Text>
                </View>
              </View>
              
              <Text style={styles.confirmPrompt}>
                Ready to begin? Choose an option below or ask any questions.
              </Text>
            </View>
            {message.showInlineInput ? renderInlineInput(message) : (message.quickReplies && renderQuickReplyButtons(message.quickReplies))}
          </View>
        );
      
      case 'exercise':
        return (
          <View style={[styles.messageBubble, styles.aiMessage, styles.exerciseMessage]}>
            <View style={styles.exerciseHeader}>
              <Target size={18} color="#4f46e5" strokeWidth={2} />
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
                      <View style={styles.wrongAnswerIcon}>
                        <X size={12} color="#ffffff" strokeWidth={2} />
                      </View>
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
            
            <Text style={styles.messageText}>{renderFormattedText(message.text)}</Text>
            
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
            <Text style={styles.messageText}>{renderFormattedText(message.text)}</Text>
            {message.showInlineInput ? renderInlineInput(message) : (message.quickReplies && renderQuickReplyButtons(message.quickReplies))}
          </View>
        );
      
      default:
        return (
          <View>
            <View style={[
              styles.messageBubble, 
              isAI ? styles.aiMessage : styles.userMessage
            ]}>
              <Text style={[
                styles.messageText,
                isAI ? styles.aiMessageText : styles.userMessageText
              ]}>
                {renderFormattedText(message.text)}
              </Text>
              <Text style={[
                styles.timestamp,
                isAI ? styles.aiTimestamp : styles.userTimestamp
              ]}>
                {message.timestamp}
              </Text>
            </View>
            {isAI && message.showInlineInput ? renderInlineInput(message) : (isAI && message.quickReplies && renderQuickReplyButtons(message.quickReplies))}
          </View>
        );
    }
  };

  const renderInlineInput = (message: Message) => {
    if (!message.showInlineInput || !message.inlineInputType) return null;

    const inputValue = inlineInputs[message.id] || '';

    return (
      <View style={styles.inlineInputContainer}>
        <TextInput
          style={styles.inlineInput}
          placeholder={message.inlineInputPlaceholder}
          placeholderTextColor="#9ca3af"
          value={inputValue}
          onChangeText={(text) => setInlineInputs(prev => ({ ...prev, [message.id]: text }))}
          multiline
          maxLength={200}
          autoFocus
        />
        <View style={styles.inlineInputActions}>
          <TouchableOpacity
            style={styles.inlineInputCancelButton}
            onPress={() => {
              setMessages(prev => prev.map(msg => 
                msg.id === message.id ? { ...msg, showInlineInput: false } : msg
              ));
              setShowingInlineInput(null);
              setInlineInputs(prev => ({ ...prev, [message.id]: '' }));
            }}
          >
            <Text style={styles.inlineInputCancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.inlineInputSubmitButton, !inputValue.trim() && styles.inlineInputSubmitDisabled]}
            onPress={() => handleInlineInputSubmit(message.id, message.inlineInputType!, inputValue)}
            disabled={!inputValue.trim()}
          >
            <Send size={16} color={inputValue.trim() ? "#ffffff" : "#9ca3af"} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.container}>
      <SecondaryHeader 
        icon={require('@/assets/features/tutor.png')}
        label="AI Language Tutor"
        onBackPress={() => router.back()}
      />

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
            <Star size={14} color={lessonStage !== 'welcome' ? "#10b981" : "#6b7280"} strokeWidth={2} />
          </View>
          
          <View style={styles.stageDivider} />
          
          <View style={[
            styles.lessonStageItem, 
            (lessonStage !== 'welcome' && lessonStage !== 'outline') && styles.completedStage,
            lessonStage === 'outline' && styles.activeStage
          ]}>
            <FileText size={14} color={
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
            <GraduationCap size={14} color={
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
  progressHeader: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    alignItems: 'center',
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
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 8,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
    flex: 1,
    flexWrap: 'wrap',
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
  quickRepliesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 8,
  },
  quickReplyButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
  },
  primaryQuickReply: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  secondaryQuickReply: {
    backgroundColor: '#f3f4f6',
    borderColor: '#d1d5db',
  },
  outlineQuickReply: {
    backgroundColor: 'transparent',
    borderColor: '#4f46e5',
  },
  quickReplyText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    textAlign: 'center',
  },
  primaryQuickReplyText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  secondaryQuickReplyText: {
    color: '#374151',
  },
  outlineQuickReplyText: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  inlineInputContainer: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  inlineInput: {
    fontSize: 14,
    color: '#111827',
    fontFamily: 'Inter-Regular',
    minHeight: 40,
    paddingTop: 0,
    paddingBottom: 0,
  },
  inlineInputActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  inlineInputCancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  inlineInputCancelText: {
    fontSize: 14,
    color: '#4f46e5',
    fontFamily: 'Inter-Medium',
  },
  inlineInputSubmitButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#4f46e5',
    borderWidth: 1,
    borderColor: '#4f46e5',
  },
  inlineInputSubmitDisabled: {
    backgroundColor: '#d1d5db',
    borderColor: '#d1d5db',
  },
  wrongAnswerIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
});