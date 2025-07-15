import { CourseToggle } from '@/components/courseToggle';
import { Course, fetchCourse } from '@/lib/queries';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, BookOpen, Check, Heart, MessageCircle, Send, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, LayoutChangeEvent, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Exercise {
  id: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

interface GrammarTopic {
  id: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  language: string;
  flag: string;
  examples: string[];
  explanation: string;
  exercises: Exercise[];
}

interface GrammarStructure {
  pattern: string;
  icon?: string;
  explanation?: string;
}

interface GrammarExample {
  original: string;
  romanization?: string;
  translation: string;
  highlight?: string; // word to highlight
}

interface GrammarTable {
  headers: string[];
  rows: string[][];
}

interface EnhancedGrammarTopic extends GrammarTopic {
  structure?: GrammarStructure;
  detailedExamples?: GrammarExample[];
  conjugationTable?: GrammarTable;
  usageNotes?: string[];
  additionalSections?: {
    title: string;
    content: string;
    type: 'text' | 'list' | 'note';
  }[];
}

interface GrammarQuestion {
  id: string;
  content: string;
  author: {
    name: string;
    avatar: string;
    level: string;
  };
  timestamp: string;
  likes: number;
  replies?: GrammarReply[];
  isLiked?: boolean;
}

interface GrammarReply {
  id: string;
  content: string;
  author: {
    name: string;
    avatar: string;
    level: string;
  };
  timestamp: string;
  likes: number;
  isLiked?: boolean;
}

// Mock data for enhanced grammar topics
const mockGrammarTopics: { [key: string]: EnhancedGrammarTopic } = {
  '1': {
    id: '1',
    title: 'Present Tense Verbs',
    description: 'Learn how to conjugate and use present tense verbs in Spanish',
    level: 'beginner',
    language: 'Spanish',
    flag: '🇪🇸',
    structure: {
      pattern: 'Subject + Verb (conjugated) + Object',
      icon: '🔄',
      explanation: 'The verb changes its ending based on who is performing the action'
    },
    examples: [
      'Yo hablo español. (I speak Spanish.)',
      'Tú comes una manzana. (You eat an apple.)',
      'Ella vive en Madrid. (She lives in Madrid.)'
    ],
    detailedExamples: [
      {
        original: 'Yo hablo español todos los días.',
        romanization: 'YO HAH-bloh es-pahn-YOHL TOH-dohs lohs DEE-ahs',
        translation: 'I speak Spanish every day.',
        highlight: 'hablo'
      },
      {
        original: 'Ella come una manzana roja.',
        romanization: 'EH-yah KOH-meh OO-nah mahn-SAH-nah ROH-hah',
        translation: 'She eats a red apple.',
        highlight: 'come'
      },
      {
        original: 'Nosotros vivimos en Barcelona.',
        romanization: 'noh-SOH-trohs bee-BEE-mohs en bar-theh-LOH-nah',
        translation: 'We live in Barcelona.',
        highlight: 'vivimos'
      }
    ],
    conjugationTable: {
      headers: ['Person', '-AR (hablar)', '-ER (comer)', '-IR (vivir)'],
      rows: [
        ['Yo', 'hablo', 'como', 'vivo'],
        ['Tú', 'hablas', 'comes', 'vives'],
        ['Él/Ella', 'habla', 'come', 'vive'],
        ['Nosotros', 'hablamos', 'comemos', 'vivimos'],
        ['Vosotros', 'habláis', 'coméis', 'vivís'],
        ['Ellos/Ellas', 'hablan', 'comen', 'viven']
      ]
    },
    usageNotes: [
      'Use present tense for habitual actions',
      'Use present tense for general truths',
      'Use present tense for actions happening now',
      'Regular verbs follow the patterns shown above'
    ],
    additionalSections: [
      {
        title: 'Common Irregular Verbs',
        content: 'Some verbs don\'t follow the regular patterns:\n• ser (to be): soy, eres, es, somos, sois, son\n• tener (to have): tengo, tienes, tiene, tenemos, tenéis, tienen\n• ir (to go): voy, vas, va, vamos, vais, van',
        type: 'list'
      },
      {
        title: 'Important Note',
        content: 'Remember that Spanish doesn\'t always require subject pronouns since the verb ending tells us who is performing the action.',
        type: 'note'
      }
    ],
    explanation: 'In Spanish, present tense verbs change their endings based on the subject. There are three main verb groups: -ar, -er, and -ir verbs.\n\nEach group has its own set of endings that you add to the verb stem (the infinitive without -ar, -er, or -ir).',
    exercises: [
      {
        id: '1-1',
        question: 'Complete: "Yo _____ español todos los días." (hablar)',
        options: ['hablo', 'hablas', 'habla', 'hablamos'],
        correctAnswer: 'hablo',
        explanation: 'For "yo" (I) with -ar verbs, the ending is -o.'
      },
      {
        id: '1-2',
        question: 'Complete: "Ellos _____ en la universidad." (estudiar)',
        options: ['estudio', 'estudias', 'estudian', 'estudiamos'],
        correctAnswer: 'estudian',
        explanation: 'For "ellos/ellas" (they) with -ar verbs, the ending is -an.'
      },
      {
        id: '1-3',
        question: 'Which sentence is correct?',
        options: [
          'Nosotros come pizza.',
          'Nosotros comemos pizza.',
          'Nosotros comes pizza.',
          'Nosotros comer pizza.'
        ],
        correctAnswer: 'Nosotros comemos pizza.',
        explanation: 'For "nosotros" (we) with -er verbs, the ending is -emos.'
      }
    ]
  },
  '2': {
    id: '2',
    title: 'Chinese Grammar: 一...就... Pattern',
    description: 'Master the cause-and-effect pattern using 一...就...',
    level: 'intermediate',
    language: 'Chinese',
    flag: '🇨🇳',
    structure: {
      pattern: '一 + Reason，就 + Result',
      icon: '⚡',
      explanation: 'In this case, 一 means "every time," followed by some certain condition, which could be the reason or the cause of what happens after 就. The subjects of the two "Events" are usually the same.'
    },
    examples: [
      '我一想到这件事就不高兴。(I get upset every time I think about this.)',
      '她一生气就脸红。(Every time she gets angry, her face turns red.)',
      '你怎么一吃火锅就拉肚子？(How come you get diarrhea every time you eat hotpot?)'
    ],
    detailedExamples: [
      {
        original: '我一想到这件事就不高兴。',
        romanization: 'Wǒ yī xiǎngdào zhè jiàn shì jiù bù gāoxìng.',
        translation: 'Every time I think about this, I get upset.',
        highlight: '一...就'
      },
      {
        original: '她一生气就脸红。',
        romanization: 'Tā yī shēngqì jiù liǎn hóng.',
        translation: 'Every time she gets angry, her face turns red.',
        highlight: '一...就'
      },
      {
        original: '你怎么一吃火锅就拉肚子？',
        romanization: 'Nǐ zěnme yī chī huǒguō jiù lādùzi?',
        translation: 'How come you get diarrhea every time you eat hotpot?',
        highlight: '一...就'
      },
      {
        original: '他一看到蜘蛛就害怕。',
        romanization: 'Tā yī kàndào zhīzhū jiù hàipà.',
        translation: 'He gets scared every time he sees a spider.',
        highlight: '一...就'
      }
    ],
    conjugationTable: {
      headers: ['Component', 'Function', 'Example'],
      rows: [
        ['一', 'Indicates "every time/as soon as"', '一看到 (as soon as I see)'],
        ['Trigger Event', 'The condition or cause', '想到这件事 (think about this)'],
        ['就', 'Indicates immediate result', '就不高兴 (then get upset)'],
        ['Result Event', 'The consequence or effect', '不高兴 (become unhappy)']
      ]
    },
    usageNotes: [
      'The subjects of both clauses are usually the same person',
      'The result happens immediately after the trigger',
      'Often used to describe habitual reactions',
      'Can express both positive and negative outcomes'
    ],
    additionalSections: [
      {
        title: 'Variations',
        content: '• 一...就... (most common)\n• 只要...就... (as long as...then...)\n• 每当...就... (whenever...then...)',
        type: 'list'
      },
      {
        title: 'Time Sequence',
        content: 'This pattern emphasizes the immediate relationship between cause and effect, showing that the result happens right after the trigger event.',
        type: 'note'
      }
    ],
    explanation: 'The 一...就... pattern is used to express cause and effect relationships where one action immediately triggers another. It emphasizes the habitual or predictable nature of the response.',
    exercises: [
      {
        id: '2-1',
        question: 'Complete: "我___看到他___想起那件事。" (Every time I see him, I think of that incident)',
        options: ['一...就', '如果...就', '因为...所以', '虽然...但是'],
        correctAnswer: '一...就',
        explanation: 'Use 一...就 to show immediate cause and effect relationship.'
      },
      {
        id: '2-2',
        question: 'Which sentence correctly uses 一...就...?',
        options: [
          '他一下雨就不想出门。',
          '他下雨一就不想出门。',
          '他一下雨不想就出门。',
          '下雨他一就不想出门。'
        ],
        correctAnswer: '他一下雨就不想出门。',
        explanation: 'The correct pattern is Subject + 一 + Trigger + 就 + Result.'
      }
    ]
  },
  '3': {
    id: '3',
    title: 'Japanese Particles: は vs が',
    description: 'Understand the difference between these essential Japanese particles',
    level: 'beginner',
    language: 'Japanese',
    flag: '🇯🇵',
    structure: {
      pattern: 'は = Topic Marker, が = Subject Marker',
      icon: '🎯',
      explanation: 'は introduces what you\'re talking about, が identifies who/what does the action'
    },
    examples: [
      '私は学生です。(I am a student.)',
      '誰が来ましたか？(Who came?)',
      'これは本です。(This is a book.)'
    ],
    detailedExamples: [
      {
        original: '私は学生です。',
        romanization: 'Watashi wa gakusei desu.',
        translation: 'I am a student.',
        highlight: 'は'
      },
      {
        original: '誰が来ましたか？',
        romanization: 'Dare ga kimashita ka?',
        translation: 'Who came?',
        highlight: 'が'
      },
      {
        original: '猫が魚を食べています。',
        romanization: 'Neko ga sakana o tabete imasu.',
        translation: 'The cat is eating fish.',
        highlight: 'が'
      }
    ],
    conjugationTable: {
      headers: ['Particle', 'Function', 'Usage', 'Example'],
      rows: [
        ['は (wa)', 'Topic Marker', 'Sets conversation topic', '私は日本人です'],
        ['が (ga)', 'Subject Marker', 'Identifies subject/doer', '誰が来ましたか？'],
        ['は (wa)', 'Contrast', 'Shows difference', 'りんごは好きです'],
        ['が (ga)', 'New Information', 'Introduces new info', '犬がいます']
      ]
    },
    usageNotes: [
      'は is pronounced "wa" not "ha"',
      'Use は for topics already introduced',
      'Use が for new information',
      'Question words (誰、何、どこ) usually take が'
    ],
    explanation: 'The particles は (wa) and が (ga) are both used to mark the subject of a sentence, but they have different functions:\n\nは (wa) is the topic marker. It introduces what the sentence is about.\nが (ga) is the subject marker. It identifies who or what performs the action.',
    exercises: [
      {
        id: '3-1',
        question: 'Complete: "私___日本人です。" (I am Japanese.)',
        options: ['は', 'が', 'を', 'に'],
        correctAnswer: 'は',
        explanation: 'Use は (wa) here because "I" is the topic of the sentence.'
      },
      {
        id: '3-2',
        question: 'Complete: "誰___学生ですか？" (Who is a student?)',
        options: ['は', 'が', 'を', 'に'],
        correctAnswer: 'が',
        explanation: 'Use が (ga) with question words like 誰 (dare - who) to ask about the subject.'
      }
    ]
  }
};

// Mock topic-specific forum questions
const mockTopicQuestions: { [key: string]: GrammarQuestion[] } = {
  '1': [
    {
      id: '1-1',
      content: 'I keep mixing up when to use "ser" and when to use "estar" since they both mean "to be" in English. Can someone explain the basic rule for choosing between them?',
      author: {
        name: 'Emily Chen',
        avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        level: 'Beginner'
      },
      timestamp: '2h ago',
      likes: 24,
      replies: [
        {
          id: '1-1-1',
          content: 'Great question! The basic rule is: use "ser" for permanent characteristics (identity, nationality, profession) and "estar" for temporary states or locations.',
          author: {
            name: 'Carlos Mendez',
            avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
            level: 'Native'
          },
          timestamp: '1h ago',
          likes: 18
        }
      ]
    }
  ],
  '2': [
    {
      id: '2-1',
      content: 'I\'m having trouble understanding when to use 一...就... versus other similar patterns like 只要...就... or 每当...就... . Can someone explain the differences?',
      author: {
        name: 'Alex Thompson',
        avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        level: 'Intermediate'
      },
      timestamp: '1d ago',
      likes: 32,
      replies: [
        {
          id: '2-1-1',
          content: '一...就... emphasizes immediate cause-effect, 只要...就... means "as long as", and 每当...就... is "whenever". The timing and conditions are slightly different!',
          author: {
            name: 'Li Wei',
            avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
            level: 'Native'
          },
          timestamp: '20h ago',
          likes: 28
        }
      ]
    }
  ]
};

export default function GrammarLessonScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<'lesson' | 'discussion'>('lesson');
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [topicQuestions, setTopicQuestions] = useState<GrammarQuestion[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);
  
  // Accordion state for grammar concepts
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({
    'conjugation': true, // Default open
    'usage': false,
    'additional': false
  });

  // Animation refs for tab transitions
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;

  // Tab layout tracking
  const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
  const [tabPositions, setTabPositions] = useState<{ [key: string]: number }>({});

  // Get course data for current learning language
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course: Course = courseRaw || {};
  const current_learn = course.current_learn || 'en';

  // Get the current topic
  const topic = mockGrammarTopics[id || '1'];

  useEffect(() => {
    if (topic && id) {
      // Load topic-specific questions
      const questions = mockTopicQuestions[id] || [];
      setTopicQuestions(questions);
    }
  }, [topic, id]);

  // Initialize tab indicator to lesson position
  useEffect(() => {
    if (tabPositions['lesson'] !== undefined) {
      tabIndicatorAnim.setValue(tabPositions['lesson']);
    }
  }, [tabPositions]);

  const onTabLayout = (event: LayoutChangeEvent, tab: 'lesson' | 'discussion') => {
    const { width, x } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [tab]: width }));
    setTabPositions(prev => ({ ...prev, [tab]: x }));
  };

  // Handle tab change with animation
  const handleTabChange = (newTab: 'lesson' | 'discussion') => {
    // Animate the tab indicator
    Animated.spring(tabIndicatorAnim, {
      toValue: tabPositions[newTab] || 0,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Start fade out
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: newTab === 'lesson' ? -20 : 20,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start(() => {
      setActiveTab(newTab);
      // Reset slide position for entrance animation
      slideAnim.setValue(newTab === 'lesson' ? 20 : -20);
      // Start fade in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    });
  };

  const toggleSection = (sectionKey: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };

  const getLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner': return '#10b981';
      case 'intermediate': return '#f59e0b';
      case 'advanced': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const handleAnswerSelect = (answer: string) => {
    if (isAnswerChecked) return;
    setSelectedAnswer(answer);
  };

  const handleCheckAnswer = () => {
    if (!topic || !selectedAnswer) return;
    
    const currentExercise = topic.exercises[currentExerciseIndex];
    const isCorrect = selectedAnswer === currentExercise.correctAnswer;
    
    setIsCorrect(isCorrect);
    setIsAnswerChecked(true);
  };

  const handleNextExercise = () => {
    if (!topic) return;
    
    if (currentExerciseIndex < topic.exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setSelectedAnswer(null);
      setIsAnswerChecked(false);
    } else {
      // All exercises completed
      router.back();
    }
  };

  const handleLikeQuestion = (questionId: string) => {
    try {
      setTopicQuestions(prevQuestions => 
        prevQuestions.map(question => 
          question.id === questionId 
            ? { 
                ...question, 
                likes: question.isLiked ? question.likes - 1 : question.likes + 1,
                isLiked: !question.isLiked 
              } 
            : question
        )
      );
    } catch (error) {
      console.error('Error liking question:', error);
    }
  };

  const handleSubmitQuestion = () => {
    if (!newQuestion.trim() || !topic || isSubmittingQuestion) return;
    
    try {
      setIsSubmittingQuestion(true);
      
      // Simulate API call
      setTimeout(() => {
        const newQuestionObj: GrammarQuestion = {
          id: Date.now().toString(),
          content: newQuestion,
          author: {
            name: 'You',
            avatar: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
            level: 'Learning'
          },
          timestamp: 'Just now',
          likes: 0,
          replies: []
        };
        
        setTopicQuestions(prev => [newQuestionObj, ...prev]);
        setNewQuestion('');
        setIsSubmittingQuestion(false);
      }, 1000);
    } catch (error) {
      console.error('Error submitting question:', error);
      setIsSubmittingQuestion(false);
    }
  };

  const renderDetailedExample = (example: GrammarExample, index: number) => (
    <View key={index} className="bg-gray-50 rounded-lg p-4 mb-3 border-l-4 border-indigo-600">
      <Text className="text-lg font-medium text-gray-900 mb-2">
        {example.original.split(example.highlight || '').map((part, i) => (
          <Text key={i}>
            {part}
            {i < example.original.split(example.highlight || '').length - 1 && (
              <Text className="bg-yellow-200 text-yellow-800 px-1 rounded">
                {example.highlight}
              </Text>
            )}
          </Text>
        ))}
      </Text>
      <Text className="text-base text-gray-700">{example.translation}</Text>
    </View>
  );

  const renderTable = (table: GrammarTable) => (
    <View className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-4">
      {/* Table Header */}
      <View className="flex-row bg-gray-100 border-b border-gray-200">
        {table.headers.map((header, index) => (
          <Text key={index} className={`flex-1 text-sm font-semibold text-gray-900 p-3 text-center ${
            index < table.headers.length - 1 ? 'border-r border-gray-200' : ''
          }`}>
            {header}
          </Text>
        ))}
      </View>
      
      {/* Table Rows */}
      {table.rows.map((row, rowIndex) => (
        <View key={rowIndex} className={`flex-row ${
          rowIndex < table.rows.length - 1 ? 'border-b border-gray-200' : ''
        }`}>
          {row.map((cell, cellIndex) => (
            <Text key={cellIndex} className={`flex-1 text-sm text-gray-700 p-3 text-center ${
              cellIndex < row.length - 1 ? 'border-r border-gray-200' : ''
            }`}>
              {cell}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );

  if (!topic) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        <View className="flex-1 justify-center items-center">
          <Text className="text-lg text-gray-600">Topic not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentExercise = topic.exercises[currentExerciseIndex];

  const renderQuestion = (question: GrammarQuestion) => (
    <View key={question.id} className="bg-white rounded-xl p-4 mb-4 shadow-sm border border-gray-100">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-3">
          <Image source={{ uri: question.author.avatar }} className="w-10 h-10 rounded-full" />
          <View>
            <Text className="text-sm font-semibold text-gray-900">{question.author.name}</Text>
            <View className="flex-row items-center gap-2">
              <Text 
                className="text-xs font-medium"
                style={{ color: getLevelColor(question.author.level) }}
              >
                {question.author.level}
              </Text>
              <Text className="text-xs text-gray-500">{question.timestamp}</Text>
            </View>
          </View>
        </View>
      </View>
      
      <Text className="text-sm text-gray-700 leading-5 mb-3">
        {question.content}
      </Text>
      
      <View className="flex-row items-center gap-4">
        <TouchableOpacity 
          className="flex-row items-center gap-1"
          onPress={() => handleLikeQuestion(question.id)}
        >
          <Heart 
            size={16} 
            color={question.isLiked ? "#ef4444" : "#6b7280"} 
            fill={question.isLiked ? "#ef4444" : "transparent"}
            strokeWidth={2} 
          />
          <Text className={`text-sm ${question.isLiked ? 'text-red-500' : 'text-gray-600'}`}>
            {question.likes}
          </Text>
        </TouchableOpacity>
        
        <View className="flex-row items-center gap-1">
          <MessageCircle size={16} color="#6b7280" strokeWidth={2} />
          <Text className="text-sm text-gray-600">{question.replies?.length || 0}</Text>
        </View>
      </View>
      
      {/* Replies */}
      {question.replies && question.replies.length > 0 && (
        <View className="mt-4 pt-4 border-t border-gray-100">
          <Text className="text-sm font-semibold text-gray-900 mb-3">Replies</Text>
          {question.replies.map(reply => (
            <View key={reply.id} className="bg-gray-50 rounded-lg p-3 mb-3">
              <View className="flex-row items-center mb-2">
                <Image source={{ uri: reply.author.avatar }} className="w-7 h-7 rounded-full mr-2" />
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-gray-900">{reply.author.name}</Text>
                  <View className="flex-row items-center gap-2">
                    <Text 
                      className="text-xs font-medium"
                      style={{ color: getLevelColor(reply.author.level) }}
                    >
                      {reply.author.level}
                    </Text>
                    <Text className="text-xs text-gray-500">{reply.timestamp}</Text>
                  </View>
                </View>
              </View>
              <Text className="text-sm text-gray-700 leading-5 mb-2">{reply.content}</Text>
              <View className="flex-row items-center">
                <TouchableOpacity className="flex-row items-center gap-1">
                  <Heart 
                    size={14} 
                    color={reply.isLiked ? "#ef4444" : "#6b7280"} 
                    fill={reply.isLiked ? "#ef4444" : "transparent"}
                    strokeWidth={2} 
                  />
                  <Text className="text-xs text-gray-600">{reply.likes}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const renderLearnTab = () => (
    <ScrollView className="flex-1 bg-white" showsVerticalScrollIndicator={false}>
      {/* Indigo Header Section - Duolingo Style */}
      <View className="bg-indigo-600 px-5 py-6 mb-0">
        <Text className="text-white text-xs font-bold uppercase tracking-wide mb-1">
          {topic.level.toUpperCase()} LEVEL
        </Text>
        <Text className="text-2xl font-bold text-white mb-2">{topic.title}</Text>
        <Text className="text-indigo-100 text-base leading-6">{topic.description}</Text>
      </View>
      
      {/* Structure Pattern Card */}
      {topic.structure && (
        <View className="bg-white border-b border-gray-200 px-5 py-6">
          <View className="flex-row items-center gap-2 mb-4">
            <BookOpen size={20} color="#4f46e5" strokeWidth={2} />
            <Text className="text-lg font-bold text-gray-900">Pattern</Text>
          </View>
          
          <View className="bg-indigo-50 rounded-lg p-4 border border-indigo-200 mb-4">
            <Text className="text-xl font-bold text-indigo-900 text-center mb-2">
              {topic.structure.pattern}
            </Text>
            {topic.structure.explanation && (
              <Text className="text-indigo-700 text-center text-sm leading-5">
                {topic.structure.explanation}
              </Text>
            )}
          </View>
        </View>
      )}
      
      {/* Key Phrases Section - Clean like Duolingo */}
      <View className="bg-white border-b border-gray-200 px-5 py-6">
        <View className="flex-row items-center gap-2 mb-4">
          <Text className="text-indigo-600 font-bold text-sm">KEY PHRASES</Text>
        </View>
        <Text className="text-lg font-bold text-gray-900 mb-4">Use basic phrases</Text>
        
        <View className="space-y-3">
          {topic.detailedExamples ? (
            topic.detailedExamples.map((example, index) => (
              <View key={index} className="border-b border-gray-100 pb-3">
                <View className="flex-row items-center gap-3 mb-1">
                  <TouchableOpacity className="w-8 h-8 bg-indigo-600 rounded-full items-center justify-center">
                    <Text className="text-white text-xs">▶</Text>
                  </TouchableOpacity>
                  <Text className="text-lg font-medium text-gray-900 flex-1">
                    {example.original.split(example.highlight || '').map((part, i) => (
                      <Text key={i}>
                        {part}
                        {i < example.original.split(example.highlight || '').length - 1 && (
                          <Text className="underline font-bold">
                            {example.highlight}
                          </Text>
                        )}
                      </Text>
                    ))}
                  </Text>
                </View>
                <Text className="text-gray-600 ml-11 text-sm">{example.translation}</Text>
              </View>
            ))
          ) : (
            topic.examples.map((example, index) => (
              <View key={index} className="border-b border-gray-100 pb-3">
                <View className="flex-row items-center gap-3 mb-1">
                  <TouchableOpacity className="w-8 h-8 bg-indigo-600 rounded-full items-center justify-center">
                    <Text className="text-white text-xs">▶</Text>
                  </TouchableOpacity>
                  <Text className="text-base text-gray-900 flex-1">{example}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </View>
      
      {/* Grammar Concepts - Functional Accordion Style */}
      <View className="bg-white border-b border-gray-200 px-5 py-6">
        <View className="flex-row items-center gap-2 mb-4">
          <BookOpen size={20} color="#4f46e5" strokeWidth={2} />
          <Text className="text-lg font-bold text-gray-900">Grammar concepts</Text>
        </View>
        
        {/* Conjugation/Pattern Table */}
        {topic.conjugationTable && (
          <View className="mb-4">
            <TouchableOpacity 
              className="flex-row items-center justify-between py-3 border-b border-gray-100"
              onPress={() => toggleSection('conjugation')}
            >
              <Text className="text-base font-medium text-gray-900">
                {topic.language === 'Chinese' ? 'Pattern breakdown' : 'Conjugation'}
              </Text>
              <Text className={`text-gray-400 transform ${expandedSections.conjugation ? 'rotate-180' : ''}`}>
                ▼
              </Text>
            </TouchableOpacity>
            {expandedSections.conjugation && (
              <View className="py-4">
                {renderTable(topic.conjugationTable)}
              </View>
            )}
          </View>
        )}
        
        {/* Usage Notes as Accordion Items */}
        {topic.usageNotes && (
          <View className="mb-4">
            <TouchableOpacity 
              className="flex-row items-center justify-between py-3 border-b border-gray-100"
              onPress={() => toggleSection('usage')}
            >
              <Text className="text-base font-medium text-gray-900">Usage rules</Text>
              <Text className={`text-gray-400 transform ${expandedSections.usage ? 'rotate-180' : ''}`}>
                ▼
              </Text>
            </TouchableOpacity>
            {expandedSections.usage && (
              <View className="py-4">
                {topic.usageNotes.map((note, index) => (
                  <View key={index} className="flex-row items-start gap-3 mb-3">
                    <View className="w-2 h-2 bg-indigo-600 rounded-full mt-2" />
                    <Text className="text-gray-700 text-base flex-1 leading-6">{note}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
        
        {/* Additional Sections as Accordion */}
        {topic.additionalSections && topic.additionalSections.map((section, index) => (
          <View key={index} className="mb-4">
            <TouchableOpacity 
              className="flex-row items-center justify-between py-3 border-b border-gray-100"
              onPress={() => toggleSection(`additional-${index}`)}
            >
              <Text className="text-base font-medium text-gray-900">{section.title}</Text>
              <Text className={`text-gray-400 transform ${expandedSections[`additional-${index}`] ? 'rotate-180' : ''}`}>
                ▼
              </Text>
            </TouchableOpacity>
            {expandedSections[`additional-${index}`] && (
              <View className="py-4">
                <Text className="text-gray-700 text-base leading-6">{section.content}</Text>
              </View>
            )}
          </View>
        ))}
      </View>
      
      {/* Practice Section - Clean Duolingo Style */}
      <View className="bg-white px-5 py-6">
        <View className="flex-row items-center gap-2 mb-4">
          <Text className="text-indigo-600 font-bold text-sm">PRACTICE</Text>
        </View>
        <Text className="text-lg font-bold text-gray-900 mb-2">Exercise {currentExerciseIndex + 1} of {topic.exercises.length}</Text>
        
        <Text className="text-base text-gray-700 mb-6 leading-6">{currentExercise.question}</Text>
        
        {currentExercise.options && (
          <View className="space-y-3 mb-6">
            {currentExercise.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                className={`rounded-lg px-4 py-4 border-2 ${
                  selectedAnswer === option 
                    ? 'border-indigo-500 bg-indigo-50' 
                    : 'border-gray-200 bg-white'
                } ${
                  isAnswerChecked && option === currentExercise.correctAnswer 
                    ? 'border-green-500 bg-green-50' 
                    : ''
                } ${
                  isAnswerChecked && selectedAnswer === option && selectedAnswer !== currentExercise.correctAnswer 
                    ? 'border-red-500 bg-red-50' 
                    : ''
                }`}
                onPress={() => handleAnswerSelect(option)}
                disabled={isAnswerChecked}
              >
                <View className="flex-row items-center justify-between">
                  <Text className={`text-base ${
                    selectedAnswer === option ? 'text-indigo-700' : 'text-gray-900'
                  } ${
                    isAnswerChecked && option === currentExercise.correctAnswer ? 'text-green-700' : ''
                  } ${
                    isAnswerChecked && selectedAnswer === option && selectedAnswer !== currentExercise.correctAnswer ? 'text-red-700' : ''
                  }`}>
                    {option}
                  </Text>
                  
                  {isAnswerChecked && option === currentExercise.correctAnswer && (
                    <View className="w-6 h-6 bg-green-500 rounded-full items-center justify-center">
                      <Check size={14} color="white" strokeWidth={2.5} />
                    </View>
                  )}
                  
                  {isAnswerChecked && selectedAnswer === option && selectedAnswer !== currentExercise.correctAnswer && (
                    <View className="w-6 h-6 bg-red-500 rounded-full items-center justify-center">
                      <X size={14} color="white" strokeWidth={2.5} />
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
        
        {isAnswerChecked && (
          <View className={`rounded-lg p-4 mb-6 border ${
            isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
          }`}>
            <Text className={`text-base font-bold mb-2 ${
              isCorrect ? 'text-green-700' : 'text-red-700'
            }`}>
              {isCorrect ? 'Correct!' : 'Incorrect'}
            </Text>
            <Text className="text-gray-700 text-sm leading-5">{currentExercise.explanation}</Text>
          </View>
        )}
        
        <View className="items-center">
          {!isAnswerChecked ? (
            <TouchableOpacity
              className={`bg-indigo-600 px-8 py-4 rounded-lg w-full items-center ${
                !selectedAnswer ? 'opacity-50' : ''
              }`}
              onPress={handleCheckAnswer}
              disabled={!selectedAnswer}
            >
              <Text className="text-white text-base font-bold">CHECK</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              className="bg-green-500 px-8 py-4 rounded-lg w-full items-center"
              onPress={handleNextExercise}
            >
              <Text className="text-white text-base font-bold">
                {currentExerciseIndex < topic.exercises.length - 1 ? 'CONTINUE' : 'FINISH'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </ScrollView>
  );

  const renderSupportTab = () => {
    if (!topic) return null;
    
    return (
    <ScrollView className="flex-1 bg-white" showsVerticalScrollIndicator={false}>
      {/* Indigo Header Section - Duolingo Style */}
      <View className="bg-indigo-600 px-5 py-6 mb-0">
        <Text className="text-white text-xs font-bold uppercase tracking-wide mb-1">
          COMMUNITY
        </Text>
        <Text className="text-2xl font-bold text-white mb-2">Discussion</Text>
        <Text className="text-indigo-100 text-base leading-6">
          Ask questions about {topic.title}
        </Text>
      </View>

      {/* Ask a Question Section */}
      <View className="bg-white border-b border-gray-200 px-5 py-6">
        <Text className="text-lg font-bold text-gray-900 mb-4">Ask a question</Text>
        
        <View className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden mb-4">
          <TextInput
            className="min-h-20 text-base text-gray-900 px-4 py-4 leading-6"
            placeholder={`Ask about ${topic.title}...`}
            placeholderTextColor="#9ca3af"
            value={newQuestion}
            onChangeText={setNewQuestion}
            multiline
            textAlignVertical="top"
          />
        </View>
        
        <TouchableOpacity 
          className={`bg-indigo-600 px-6 py-3 rounded-lg self-end flex-row items-center gap-2 ${
            (!newQuestion.trim() || isSubmittingQuestion) ? 'opacity-50' : ''
          }`}
          onPress={handleSubmitQuestion}
          disabled={!newQuestion.trim() || isSubmittingQuestion}
        >
          <Send size={16} color="white" strokeWidth={2} />
          <Text className="text-white font-bold text-sm">
            {isSubmittingQuestion ? 'POSTING...' : 'POST'}
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Questions List */}
      <View className="bg-white px-5 py-6">
        <Text className="text-lg font-bold text-gray-900 mb-4">
          Questions ({topicQuestions.length})
        </Text>
        
        {topicQuestions.length > 0 ? (
          <View className="space-y-6">
            {topicQuestions.map((question, index) => (
              <View key={question.id} className={`${index > 0 ? 'pt-6 border-t border-gray-100' : ''}`}>
                <View className="flex-row items-start gap-3 mb-3">
                  <Image source={{ uri: question.author.avatar }} className="w-10 h-10 rounded-full" />
                  <View className="flex-1">
                    <View className="flex-row items-center gap-2 mb-1">
                      <Text className="text-sm font-semibold text-gray-900">{question.author.name}</Text>
                      <View className="px-2 py-1 rounded" style={{ backgroundColor: getLevelColor(question.author.level) }}>
                        <Text className="text-xs font-semibold text-white">{question.author.level}</Text>
                      </View>
                      <Text className="text-xs text-gray-500">{question.timestamp}</Text>
                    </View>
                    
                    <Text className="text-gray-800 text-base leading-6 mb-3">
                      {question.content}
                    </Text>
                    
                    <View className="flex-row items-center gap-4">
                      <TouchableOpacity 
                        className="flex-row items-center gap-1"
                        onPress={() => handleLikeQuestion(question.id)}
                      >
                        <Heart 
                          size={16} 
                          color={question.isLiked ? "#ef4444" : "#6b7280"} 
                          fill={question.isLiked ? "#ef4444" : "transparent"}
                          strokeWidth={2} 
                        />
                        <Text className={`text-sm ${question.isLiked ? 'text-red-500' : 'text-gray-600'}`}>
                          {question.likes}
                        </Text>
                      </TouchableOpacity>
                      
                      <View className="flex-row items-center gap-1">
                        <MessageCircle size={16} color="#6b7280" strokeWidth={2} />
                        <Text className="text-sm text-gray-600">{question.replies?.length || 0}</Text>
                      </View>
                    </View>
                    
                    {/* Replies */}
                    {question.replies && question.replies.length > 0 && (
                      <View className="mt-4 pt-4 border-t border-gray-100">
                        <Text className="text-sm font-semibold text-gray-900 mb-3">Replies</Text>
                        <View className="space-y-3">
                          {question.replies.map(reply => (
                            <View key={reply.id} className="flex-row items-start gap-3">
                              <Image source={{ uri: reply.author.avatar }} className="w-8 h-8 rounded-full" />
                              <View className="flex-1">
                                <View className="flex-row items-center gap-2 mb-1">
                                  <Text className="text-sm font-semibold text-gray-900">{reply.author.name}</Text>
                                  <View className="px-2 py-0.5 rounded" style={{ backgroundColor: getLevelColor(reply.author.level) }}>
                                    <Text className="text-xs font-semibold text-white">{reply.author.level}</Text>
                                  </View>
                                  <Text className="text-xs text-gray-500">{reply.timestamp}</Text>
                                </View>
                                <Text className="text-sm text-gray-700 leading-5 mb-2">{reply.content}</Text>
                                <TouchableOpacity className="flex-row items-center gap-1 self-start">
                                  <Heart 
                                    size={14} 
                                    color={reply.isLiked ? "#ef4444" : "#6b7280"} 
                                    fill={reply.isLiked ? "#ef4444" : "transparent"}
                                    strokeWidth={2} 
                                  />
                                  <Text className="text-xs text-gray-600">{reply.likes}</Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View className="flex-1 justify-center items-center py-16">
            <View className="w-16 h-16 bg-indigo-50 rounded-full items-center justify-center mb-4">
              <MessageCircle size={32} color="#4f46e5" strokeWidth={2} />
            </View>
            <Text className="text-lg font-bold text-gray-900 mb-2 text-center">
              No questions yet
            </Text>
            <Text className="text-gray-600 text-base text-center max-w-xs leading-6">
              Be the first to ask a question about {topic.title}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="pt-4 pb-3 bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between px-4 mb-2">
          <View className="flex-1 flex-row items-center">
            <TouchableOpacity 
              onPress={() => router.back()}
              className="mr-3 p-1"
            >
              <ArrowLeft size={20} color="#4f46e5" strokeWidth={2} />
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="text-[18px] font-semibold text-[#393B3C]">{topic.title}</Text>
            </View>
          </View>
          <View className={Platform.OS === 'android' ? "mr-3" : "mr-1"}>
            <CourseToggle />
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View className="flex-row border-b border-gray-200 relative">
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('lesson')}
          onLayout={(e) => onTabLayout(e, 'lesson')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'lesson' ? 'text-indigo-600' : 'text-gray-400'}`}>
            Lesson
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('discussion')}
          onLayout={(e) => onTabLayout(e, 'discussion')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'discussion' ? 'text-indigo-600' : 'text-gray-400'}`}>
            Discussion
          </Text>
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

      {/* Animated Content Container */}
      <Animated.View 
        className="flex-1"
        style={{
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }]
        }}
      >
        {activeTab === 'lesson' ? renderLearnTab() : renderSupportTab()}
      </Animated.View>
    </SafeAreaView>
  );
}