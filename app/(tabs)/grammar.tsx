// import { router } from 'expo-router';
// import { ArrowLeft, BookOpen, Check, ChevronRight, Filter, MessageCircle, Plus, Search, Send, Star, Users, X } from 'lucide-react-native';
// import { useEffect, useRef, useState } from 'react';
// import { Animated, Dimensions, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const { width } = Dimensions.get('window');

// interface GrammarTopic {
//   id: string;
//   title: string;
//   description: string;
//   level: 'beginner' | 'intermediate' | 'advanced';
//   language: string;
//   flag: string;
//   examples: string[];
//   explanation: string;
//   exercises: Exercise[];
// }

// interface Exercise {
//   id: string;
//   question: string;
//   options?: string[];
//   correctAnswer: string;
//   explanation: string;
// }

// interface ForumPost {
//   id: string;
//   title: string;
//   content: string;
//   author: {
//     name: string;
//     avatar: string;
//     level: string;
//   };
//   timestamp: string;
//   likes: number;
//   answers: number;
//   isLiked?: boolean;
//   language: string;
//   flag: string;
// }

// const mockGrammarTopics: GrammarTopic[] = [
//   {
//     id: '1',
//     title: 'Present Tense Verbs',
//     description: 'Learn how to conjugate and use present tense verbs in Spanish',
//     level: 'beginner',
//     language: 'Spanish',
//     flag: '🇪🇸',
//     examples: [
//       'Yo hablo español. (I speak Spanish.)',
//       'Tú comes una manzana. (You eat an apple.)',
//       'Ella vive en Madrid. (She lives in Madrid.)'
//     ],
//     explanation: 'In Spanish, present tense verbs change their endings based on the subject. There are three main verb groups: -ar, -er, and -ir verbs.\n\n-ar verbs: hablo, hablas, habla, hablamos, habláis, hablan\n-er verbs: como, comes, come, comemos, coméis, comen\n-ir verbs: vivo, vives, vive, vivimos, vivís, viven\n\nRegular verbs follow these patterns, while irregular verbs have unique conjugations that must be memorized.',
//     exercises: [
//       {
//         id: '1-1',
//         question: 'Complete: "Yo _____ español todos los días." (hablar)',
//         options: ['hablo', 'hablas', 'habla', 'hablamos'],
//         correctAnswer: 'hablo',
//         explanation: 'For "yo" (I) with -ar verbs, the ending is -o.'
//       },
//       {
//         id: '1-2',
//         question: 'Complete: "Ellos _____ en la universidad." (estudiar)',
//         options: ['estudio', 'estudias', 'estudian', 'estudiamos'],
//         correctAnswer: 'estudian',
//         explanation: 'For "ellos/ellas" (they) with -ar verbs, the ending is -an.'
//       },
//       {
//         id: '1-3',
//         question: 'Which sentence is correct?',
//         options: [
//           'Nosotros come pizza.',
//           'Nosotros comemos pizza.',
//           'Nosotros comes pizza.',
//           'Nosotros comer pizza.'
//         ],
//         correctAnswer: 'Nosotros comemos pizza.',
//         explanation: 'For "nosotros" (we) with -er verbs, the ending is -emos.'
//       }
//     ]
//   },
//   {
//     id: '2',
//     title: 'Past Tense (Preterite)',
//     description: 'Master the preterite tense for talking about completed actions',
//     level: 'intermediate',
//     language: 'Spanish',
//     flag: '🇪🇸',
//     examples: [
//       'Yo hablé con mi amigo ayer. (I spoke with my friend yesterday.)',
//       'Ella comió pasta. (She ate pasta.)',
//       'Nosotros fuimos al cine. (We went to the movies.)'
//     ],
//     explanation: 'The preterite tense in Spanish is used to talk about completed actions in the past. Regular verbs follow specific patterns:\n\n-ar verbs: hablé, hablaste, habló, hablamos, hablasteis, hablaron\n-er/-ir verbs: comí, comiste, comió, comimos, comisteis, comieron\n\nMany common verbs are irregular in the preterite, including: ser/ir, hacer, tener, estar, and poder.',
//     exercises: [
//       {
//         id: '2-1',
//         question: 'Complete: "Yo _____ una carta ayer." (escribir)',
//         options: ['escribo', 'escribí', 'escribió', 'escribiste'],
//         correctAnswer: 'escribí',
//         explanation: 'For "yo" (I) with -ir verbs in the preterite, the ending is -í.'
//       },
//       {
//         id: '2-2',
//         question: 'Complete: "Ellos _____ a la fiesta el sábado." (ir)',
//         options: ['fueron', 'iban', 'van', 'irán'],
//         correctAnswer: 'fueron',
//         explanation: 'The verb "ir" (to go) is irregular in the preterite. For "ellos/ellas" (they), it\'s "fueron".'
//       },
//       {
//         id: '2-3',
//         question: 'Which sentence uses the preterite correctly?',
//         options: [
//           'Yo estaba en casa cuando llamaste.',
//           'Yo estuve en casa cuando llamaste.',
//           'Yo estoy en casa cuando llamaste.',
//           'Yo estaré en casa cuando llamaste.'
//         ],
//         correctAnswer: 'Yo estuve en casa cuando llamaste.',
//         explanation: '"Estuve" is the preterite form of "estar" for "yo" (I), indicating I was at home for a specific, completed period.'
//       }
//     ]
//   },
//   {
//     id: '3',
//     title: 'Particles: は vs が',
//     description: 'Understand the difference between these essential Japanese particles',
//     level: 'beginner',
//     language: 'Japanese',
//     flag: '🇯🇵',
//     examples: [
//       '私は学生です。(Watashi wa gakusei desu.) - I am a student.',
//       '誰が来ましたか？(Dare ga kimashita ka?) - Who came?',
//       'これは本です。(Kore wa hon desu.) - This is a book.'
//     ],
//     explanation: 'The particles は (wa) and が (ga) are both used to mark the subject of a sentence, but they have different functions:\n\nは (wa) is the topic marker. It introduces what the sentence is about.\nが (ga) is the subject marker. It identifies who or what performs the action.\n\nは is often used for information that is already known or has been introduced, while が is used for new information or to emphasize the subject.',
//     exercises: [
//       {
//         id: '3-1',
//         question: 'Complete: "私___日本人です。" (I am Japanese.)',
//         options: ['は', 'が', 'を', 'に'],
//         correctAnswer: 'は',
//         explanation: 'Use は (wa) here because "I" is the topic of the sentence.'
//       },
//       {
//         id: '3-2',
//         question: 'Complete: "誰___学生ですか？" (Who is a student?)',
//         options: ['は', 'が', 'を', 'に'],
//         correctAnswer: 'が',
//         explanation: 'Use が (ga) with question words like 誰 (dare - who) to ask about the subject.'
//       },
//       {
//         id: '3-3',
//         question: 'Which sentence is correct for "The cat is sleeping"?',
//         options: [
//           '猫は寝ています。',
//           '猫が寝ています。',
//           '猫を寝ています。',
//           '猫に寝ています。'
//         ],
//         correctAnswer: '猫は寝ています。',
//         explanation: 'Use は (wa) when stating what the cat (as a topic) is doing.'
//       }
//     ]
//   },
//   {
//     id: '4',
//     title: 'Verb Tenses in French',
//     description: 'Master the present, past, and future tenses in French',
//     level: 'intermediate',
//     language: 'French',
//     flag: '🇫🇷',
//     examples: [
//       'Je parle français. (I speak French.)',
//       'J\'ai parlé avec mon ami. (I spoke with my friend.)',
//       'Je parlerai demain. (I will speak tomorrow.)'
//     ],
//     explanation: 'French has several tenses to express actions in different time frames:\n\nPresent (Le Présent): Je parle (I speak)\nPast Composite (Le Passé Composé): J\'ai parlé (I spoke/I have spoken)\nFuture Simple (Le Futur Simple): Je parlerai (I will speak)\n\nEach tense has its own conjugation patterns and uses. The passé composé is formed with an auxiliary verb (avoir or être) plus the past participle.',
//     exercises: [
//       {
//         id: '4-1',
//         question: 'Complete: "Nous _____ au cinéma hier." (aller - passé composé)',
//         options: ['allons', 'sommes allés', 'irons', 'allions'],
//         correctAnswer: 'sommes allés',
//         explanation: 'For passé composé with "aller", use être + past participle: "sommes allés".'
//       },
//       {
//         id: '4-2',
//         question: 'Complete: "Demain, ils _____ leurs amis." (voir - futur simple)',
//         options: ['voient', 'ont vu', 'verront', 'voyaient'],
//         correctAnswer: 'verront',
//         explanation: 'For futur simple with "voir", the correct form is "verront" for "ils".'
//       },
//       {
//         id: '4-3',
//         question: 'Which sentence is in the present tense?',
//         options: [
//           'J\'ai mangé une pomme.',
//           'Je mangerai une pomme.',
//           'Je mange une pomme.',
//           'Je mangeais une pomme.'
//         ],
//         correctAnswer: 'Je mange une pomme.',
//         explanation: '"Je mange" is the present tense conjugation of "manger" (to eat).'
//       }
//     ]
//   },
//   {
//     id: '5',
//     title: 'Chinese Measure Words',
//     description: 'Learn how to use measure words (classifiers) in Mandarin Chinese',
//     level: 'beginner',
//     language: 'Chinese',
//     flag: '🇨🇳',
//     examples: [
//       '一本书 (yī běn shū) - one book',
//       '三杯茶 (sān bēi chá) - three cups of tea',
//       '两张纸 (liǎng zhāng zhǐ) - two sheets of paper'
//     ],
//     explanation: 'In Chinese, when counting objects, you need to use measure words (also called classifiers) between the number and the noun. Different objects use different measure words based on their shape, function, or category.\n\nCommon measure words include:\n本 (běn) - for books\n杯 (bēi) - for drinks\n张 (zhāng) - for flat objects\n个 (gè) - general measure word for many objects\n\nUsing the correct measure word is important for speaking natural Chinese.',
//     exercises: [
//       {
//         id: '5-1',
//         question: 'Complete: "三___苹果" (three apples)',
//         options: ['个', '本', '杯', '张'],
//         correctAnswer: '个',
//         explanation: 'Use 个 (gè) for apples and many other common objects.'
//       },
//       {
//         id: '5-2',
//         question: 'Complete: "一___报纸" (one newspaper)',
//         options: ['个', '本', '份', '张'],
//         correctAnswer: '份',
//         explanation: 'Use 份 (fèn) for newspapers, documents, and portions.'
//       },
//       {
//         id: '5-3',
//         question: 'Which is correct for "two bottles of water"?',
//         options: [
//           '两个水',
//           '两杯水',
//           '两瓶水',
//           '两本水'
//         ],
//         correctAnswer: '两瓶水',
//         explanation: 'Use 瓶 (píng) for bottles. 两 (liǎng) is used instead of 二 (èr) when counting objects.'
//       }
//     ]
//   }
// ];

// const mockForumPosts: ForumPost[] = [
//   {
//     id: '1',
//     title: 'When to use "ser" vs "estar" in Spanish?',
//     content: 'I keep mixing up when to use "ser" and when to use "estar" since they both mean "to be" in English. Can someone explain the basic rule for choosing between them? I especially get confused with descriptions of people and places.',
//     author: {
//       name: 'Emily Chen',
//       avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
//       level: 'Beginner'
//     },
//     timestamp: '2h ago',
//     likes: 24,
//     answers: 8,
//     language: 'Spanish',
//     flag: '🇪🇸'
//   },
//   {
//     id: '2',
//     title: 'Understanding Japanese particles は, が, and を',
//     content: 'I\'m struggling to understand when to use the different particles in Japanese. I know は (wa) is the topic marker and が (ga) is the subject marker, but in practice I get confused. And を (wo) for direct objects adds another layer of complexity. Could someone provide some clear examples?',
//     author: {
//       name: 'Michael Rodriguez',
//       avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
//       level: 'Intermediate'
//     },
//     timestamp: '5h ago',
//     likes: 42,
//     answers: 15,
//     language: 'Japanese',
//     flag: '🇯🇵'
//   },
//   {
//     id: '3',
//     title: 'French passé composé vs imparfait',
//     content: 'I\'m having trouble distinguishing when to use passé composé and when to use imparfait when talking about past events in French. Are there any simple rules or tricks to remember the difference? I especially struggle with verbs that can use both depending on context.',
//     author: {
//       name: 'Sarah Johnson',
//       avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
//       level: 'Intermediate'
//     },
//     timestamp: '1d ago',
//     likes: 18,
//     answers: 7,
//     language: 'French',
//     flag: '🇫🇷'
//   },
//   {
//     id: '4',
//     title: 'German cases: Akkusativ vs Dativ',
//     content: 'I\'m confused about when to use Akkusativ and when to use Dativ in German. I understand that Akkusativ is for direct objects and Dativ for indirect objects, but I still make mistakes. Are there any prepositions that always take one case or the other? Any tips would be appreciated!',
//     author: {
//       name: 'David Kim',
//       avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
//       level: 'Advanced'
//     },
//     timestamp: '2d ago',
//     likes: 31,
//     answers: 12,
//     language: 'German',
//     flag: '🇩🇪'
//   },
//   {
//     id: '5',
//     title: 'Chinese measure words (classifiers) - how to remember them?',
//     content: 'I\'m finding it challenging to remember all the different measure words in Mandarin. There seem to be so many, and they\'re required when counting objects. Does anyone have a good system or mnemonic for remembering which measure words go with which objects? Are there any general patterns I should look for?',
//     author: {
//       name: 'Aisha Patel',
//       avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
//       level: 'Beginner'
//     },
//     timestamp: '3d ago',
//     likes: 87,
//     answers: 34,
//     language: 'Chinese',
//     flag: '🇨🇳'
//   }
// ];

// export default function GrammarScreen() {
//   const [activeTab, setActiveTab] = useState<'topics' | 'forum'>('topics');
//   const [searchQuery, setSearchQuery] = useState('');
//   const [selectedTopic, setSelectedTopic] = useState<GrammarTopic | null>(null);
//   const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
//   const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
//   const [isAnswerChecked, setIsAnswerChecked] = useState(false);
//   const [isCorrect, setIsCorrect] = useState(false);
//   const [forumReply, setForumReply] = useState('');
  
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const slideAnim = useRef(new Animated.Value(50)).current;

//   useEffect(() => {
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 800,
//         useNativeDriver: true,
//       }),
//       Animated.timing(slideAnim, {
//         toValue: 0,
//         duration: 600,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   }, []);

//   const filteredTopics = mockGrammarTopics.filter(topic =>
//     topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
//     topic.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
//     topic.language.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   const filteredPosts = mockForumPosts.filter(post =>
//     post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
//     post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
//     post.language.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   const handleTopicSelect = (topic: GrammarTopic) => {
//     setSelectedTopic(topic);
//     setCurrentExerciseIndex(0);
//     setSelectedAnswer(null);
//     setIsAnswerChecked(false);
//   };

//   const handleBackToTopics = () => {
//     setSelectedTopic(null);
//   };

//   const handleAnswerSelect = (answer: string) => {
//     if (isAnswerChecked) return;
//     setSelectedAnswer(answer);
//   };

//   const handleCheckAnswer = () => {
//     if (!selectedTopic || !selectedAnswer) return;
    
//     const currentExercise = selectedTopic.exercises[currentExerciseIndex];
//     const isCorrect = selectedAnswer === currentExercise.correctAnswer;
    
//     setIsCorrect(isCorrect);
//     setIsAnswerChecked(true);
//   };

//   const handleNextExercise = () => {
//     if (!selectedTopic) return;
    
//     if (currentExerciseIndex < selectedTopic.exercises.length - 1) {
//       setCurrentExerciseIndex(currentExerciseIndex + 1);
//       setSelectedAnswer(null);
//       setIsAnswerChecked(false);
//     } else {
//       // All exercises completed
//       handleBackToTopics();
//     }
//   };

//   const handlePostPress = (postId: string) => {
//     // Navigate to post detail
//     router.push(`/community/post/${postId}`);
//   };

//   const handleLikePost = (postId: string) => {
//     // Toggle like status
//   };

//   const getLevelColor = (level: string) => {
//     switch (level.toLowerCase()) {
//       case 'beginner': return '#10b981';
//       case 'intermediate': return '#f59e0b';
//       case 'advanced': return '#ef4444';
//       default: return '#6b7280';
//     }
//   };

//   const renderTopicCard = (topic: GrammarTopic) => (
//     <TouchableOpacity
//       key={topic.id}
//       style={styles.topicCard}
//       onPress={() => handleTopicSelect(topic)}
//     >
//       <View style={styles.topicHeader}>
//         <View style={styles.topicLanguage}>
//           <Text style={styles.topicFlag}>{topic.flag}</Text>
//           <Text style={styles.topicLanguageText}>{topic.language}</Text>
//         </View>
//         <View style={[styles.levelBadge, { backgroundColor: getLevelColor(topic.level) }]}>
//           <Text style={styles.levelText}>{topic.level}</Text>
//         </View>
//       </View>
      
//       <Text style={styles.topicTitle}>{topic.title}</Text>
//       <Text style={styles.topicDescription}>{topic.description}</Text>
      
//       <View style={styles.topicFooter}>
//         <Text style={styles.examplesCount}>{topic.examples.length} examples</Text>
//         <View style={styles.arrowContainer}>
//           <ChevronRight size={20} color="#4f46e5" strokeWidth={2} />
//         </View>
//       </View>
//     </TouchableOpacity>
//   );

//   const renderForumPost = (post: ForumPost) => (
//     <TouchableOpacity
//       key={post.id}
//       style={styles.forumPost}
//       onPress={() => handlePostPress(post.id)}
//     >
//       <View style={styles.postHeader}>
//         <View style={styles.authorInfo}>
//           <Image source={{ uri: post.author.avatar }} style={styles.authorAvatar} />
//           <View>
//             <Text style={styles.authorName}>{post.author.name}</Text>
//             <View style={styles.authorMeta}>
//               <Text style={[styles.authorLevel, { color: getLevelColor(post.author.level) }]}>
//                 {post.author.level}
//               </Text>
//               <Text style={styles.postTimestamp}>{post.timestamp}</Text>
//             </View>
//           </View>
//         </View>
//         <View style={styles.languageBadge}>
//           <Text style={styles.languageFlag}>{post.flag}</Text>
//           <Text style={styles.languageName}>{post.language}</Text>
//         </View>
//       </View>
      
//       <Text style={styles.postTitle}>{post.title}</Text>
//       <Text style={styles.postContent} numberOfLines={2}>
//         {post.content}
//       </Text>
      
//       <View style={styles.postFooter}>
//         <TouchableOpacity 
//           style={styles.postAction}
//           onPress={() => handleLikePost(post.id)}
//         >
//           <Star 
//             size={16} 
//             color={post.isLiked ? "#ef4444" : "#6b7280"} 
//             fill={post.isLiked ? "#ef4444" : "transparent"}
//             strokeWidth={2} 
//           />
//           <Text style={styles.actionText}>{post.likes}</Text>
//         </TouchableOpacity>
        
//         <View style={styles.postAction}>
//           <MessageCircle size={16} color="#6b7280" strokeWidth={2} />
//           <Text style={styles.actionText}>{post.answers}</Text>
//         </View>
//       </View>
//     </TouchableOpacity>
//   );

//   const renderTopicDetail = () => {
//     if (!selectedTopic) return null;
    
//     const currentExercise = selectedTopic.exercises[currentExerciseIndex];
    
//     return (
//       <ScrollView style={styles.topicDetailContainer} showsVerticalScrollIndicator={false}>
//         {/* Topic Header */}
//         <View style={styles.topicDetailHeader}>
//           <TouchableOpacity 
//             style={styles.backButton}
//             onPress={handleBackToTopics}
//           >
//             <ArrowLeft size={20} color="#4f46e5" strokeWidth={2} />
//             <Text style={styles.backButtonText}>Back to Topics</Text>
//           </TouchableOpacity>
          
//           <View style={styles.topicDetailMeta}>
//             <View style={styles.topicLanguage}>
//               <Text style={styles.topicFlag}>{selectedTopic.flag}</Text>
//               <Text style={styles.topicLanguageText}>{selectedTopic.language}</Text>
//             </View>
//             <View style={[styles.levelBadge, { backgroundColor: getLevelColor(selectedTopic.level) }]}>
//               <Text style={styles.levelText}>{selectedTopic.level}</Text>
//             </View>
//           </View>
//         </View>
        
//         {/* Topic Content */}
//         <View style={styles.topicContent}>
//           <Text style={styles.topicDetailTitle}>{selectedTopic.title}</Text>
//           <Text style={styles.topicDetailDescription}>{selectedTopic.description}</Text>
          
//           <View style={styles.explanationContainer}>
//             <Text style={styles.sectionTitle}>Explanation</Text>
//             <Text style={styles.explanationText}>{selectedTopic.explanation}</Text>
//           </View>
          
//           <View style={styles.examplesContainer}>
//             <Text style={styles.sectionTitle}>Examples</Text>
//             {selectedTopic.examples.map((example, index) => (
//               <View key={index} style={styles.exampleItem}>
//                 <Text style={styles.exampleText}>{example}</Text>
//               </View>
//             ))}
//           </View>
          
//           {/* Exercises */}
//           <View style={styles.exercisesContainer}>
//             <Text style={styles.sectionTitle}>Practice Exercises</Text>
//             <Text style={styles.exerciseProgress}>
//               Exercise {currentExerciseIndex + 1} of {selectedTopic.exercises.length}
//             </Text>
            
//             <View style={styles.exerciseCard}>
//               <Text style={styles.exerciseQuestion}>{currentExercise.question}</Text>
              
//               {currentExercise.options && (
//                 <View style={styles.optionsContainer}>
//                   {currentExercise.options.map((option, index) => (
//                     <TouchableOpacity
//                       key={index}
//                       style={[
//                         styles.optionButton,
//                         selectedAnswer === option && styles.selectedOption,
//                         isAnswerChecked && option === currentExercise.correctAnswer && styles.correctOption,
//                         isAnswerChecked && selectedAnswer === option && selectedAnswer !== currentExercise.correctAnswer && styles.incorrectOption
//                       ]}
//                       onPress={() => handleAnswerSelect(option)}
//                       disabled={isAnswerChecked}
//                     >
//                       <Text style={[
//                         styles.optionText,
//                         selectedAnswer === option && styles.selectedOptionText,
//                         isAnswerChecked && option === currentExercise.correctAnswer && styles.correctOptionText,
//                         isAnswerChecked && selectedAnswer === option && selectedAnswer !== currentExercise.correctAnswer && styles.incorrectOptionText
//                       ]}>
//                         {option}
//                       </Text>
                      
//                       {isAnswerChecked && option === currentExercise.correctAnswer && (
//                         <Check size={16} color="#10b981" strokeWidth={2} />
//                       )}
                      
//                       {isAnswerChecked && selectedAnswer === option && selectedAnswer !== currentExercise.correctAnswer && (
//                         <X size={16} color="#ef4444" strokeWidth={2} />
//                       )}
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               )}
              
//               {isAnswerChecked && (
//                 <View style={styles.feedbackContainer}>
//                   <Text style={[
//                     styles.feedbackText,
//                     isCorrect ? styles.correctFeedback : styles.incorrectFeedback
//                   ]}>
//                     {isCorrect ? 'Correct!' : 'Incorrect!'}
//                   </Text>
//                   <Text style={styles.explanationText}>{currentExercise.explanation}</Text>
//                 </View>
//               )}
              
//               <View style={styles.exerciseActions}>
//                 {!isAnswerChecked ? (
//                   <TouchableOpacity
//                     style={[styles.checkButton, !selectedAnswer && styles.disabledButton]}
//                     onPress={handleCheckAnswer}
//                     disabled={!selectedAnswer}
//                   >
//                     <Text style={styles.checkButtonText}>Check Answer</Text>
//                   </TouchableOpacity>
//                 ) : (
//                   <TouchableOpacity
//                     style={styles.nextButton}
//                     onPress={handleNextExercise}
//                   >
//                     <Text style={styles.nextButtonText}>
//                       {currentExerciseIndex < selectedTopic.exercises.length - 1 ? 'Next Exercise' : 'Finish'}
//                     </Text>
//                   </TouchableOpacity>
//                 )}
//               </View>
//             </View>
//           </View>
//         </View>
//       </ScrollView>
//     );
//   };

//   const renderTopicsTab = () => (
//     <Animated.View 
//       style={[
//         styles.tabContent,
//         {
//           opacity: fadeAnim,
//           transform: [{ translateY: slideAnim }]
//         }
//       ]}
//     >
//       {selectedTopic ? (
//         renderTopicDetail()
//       ) : (
//         <>
//           <View style={styles.searchContainer}>
//             <Search size={20} color="#6b7280" strokeWidth={2} />
//             <TextInput
//               style={styles.searchInput}
//               placeholder="Search grammar topics..."
//               placeholderTextColor="#9ca3af"
//               value={searchQuery}
//               onChangeText={setSearchQuery}
//             />
//             <TouchableOpacity style={styles.filterButton}>
//               <Filter size={20} color="#6b7280" strokeWidth={2} />
//             </TouchableOpacity>
//           </View>
          
//           <ScrollView style={styles.topicsContainer} showsVerticalScrollIndicator={false}>
//             <Text style={styles.sectionTitle}>Popular Grammar Topics</Text>
//             {filteredTopics.map(renderTopicCard)}
//           </ScrollView>
//         </>
//       )}
//     </Animated.View>
//   );

//   const renderForumTab = () => (
//     <Animated.View 
//       style={[
//         styles.tabContent,
//         {
//           opacity: fadeAnim,
//           transform: [{ translateY: slideAnim }]
//         }
//       ]}
//     >
//       <View style={styles.searchContainer}>
//         <Search size={20} color="#6b7280" strokeWidth={2} />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search grammar questions..."
//           placeholderTextColor="#9ca3af"
//           value={searchQuery}
//           onChangeText={setSearchQuery}
//         />
//         <TouchableOpacity style={styles.filterButton}>
//           <Filter size={20} color="#6b7280" strokeWidth={2} />
//         </TouchableOpacity>
//       </View>
      
//       <ScrollView style={styles.forumContainer} showsVerticalScrollIndicator={false}>
//         <View style={styles.forumHeader}>
//           <Text style={styles.sectionTitle}>Grammar Questions</Text>
//           <TouchableOpacity style={styles.askButton}>
//             <Plus size={16} color="white" strokeWidth={2} />
//             <Text style={styles.askButtonText}>Ask Question</Text>
//           </TouchableOpacity>
//         </View>
        
//         {filteredPosts.map(renderForumPost)}
        
//         <View style={styles.forumInputContainer}>
//           <Text style={styles.forumInputLabel}>Have a grammar question?</Text>
//           <View style={styles.forumInputWrapper}>
//             <TextInput
//               style={styles.forumInput}
//               placeholder="Type your question here..."
//               placeholderTextColor="#9ca3af"
//               value={forumReply}
//               onChangeText={setForumReply}
//               multiline
//             />
//             <TouchableOpacity 
//               style={[styles.sendButton, !forumReply.trim() && styles.disabledButton]}
//               disabled={!forumReply.trim()}
//             >
//               <Send size={20} color={forumReply.trim() ? "white" : "#9ca3af"} strokeWidth={2} />
//             </TouchableOpacity>
//           </View>
//         </View>
//       </ScrollView>
//     </Animated.View>
//   );

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <View style={styles.headerContent}>
//           <BookOpen size={24} color="#4f46e5" strokeWidth={2} />
//           <Text style={styles.headerTitle}>Grammar Guide</Text>
//         </View>
//       </View>

//       {/* Tab Navigation */}
//       <View style={styles.tabNavigation}>
//         <TouchableOpacity
//           style={[styles.tabButton, activeTab === 'topics' && styles.activeTabButton]}
//           onPress={() => setActiveTab('topics')}
//         >
//           <BookOpen size={20} color={activeTab === 'topics' ? '#4f46e5' : '#6b7280'} strokeWidth={2} />
//           <Text style={[styles.tabButtonText, activeTab === 'topics' && styles.activeTabButtonText]}>
//             Topics
//           </Text>
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={[styles.tabButton, activeTab === 'forum' && styles.activeTabButton]}
//           onPress={() => setActiveTab('forum')}
//         >
//           <Users size={20} color={activeTab === 'forum' ? '#4f46e5' : '#6b7280'} strokeWidth={2} />
//           <Text style={[styles.tabButtonText, activeTab === 'forum' && styles.activeTabButtonText]}>
//             Forum
//           </Text>
//         </TouchableOpacity>
//       </View>

//       {/* Content */}
//       <View style={styles.content}>
//         {activeTab === 'topics' && renderTopicsTab()}
//         {activeTab === 'forum' && renderForumTab()}
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f9fafb',
//   },
//   header: {
//     backgroundColor: '#ffffff',
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#e5e7eb',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//     elevation: 2,
//   },
//   headerContent: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#111827',
//     fontFamily: 'Inter-Bold',
//   },
//   tabNavigation: {
//     flexDirection: 'row',
//     backgroundColor: '#ffffff',
//     paddingHorizontal: 20,
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f3f4f6',
//   },
//   tabButton: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingVertical: 12,
//     gap: 8,
//     borderBottomWidth: 2,
//     borderBottomColor: 'transparent',
//   },
//   activeTabButton: {
//     borderBottomColor: '#4f46e5',
//   },
//   tabButtonText: {
//     fontSize: 16,
//     fontWeight: '500',
//     color: '#6b7280',
//     fontFamily: 'Inter-Medium',
//   },
//   activeTabButtonText: {
//     color: '#4f46e5',
//     fontWeight: '600',
//   },
//   content: {
//     flex: 1,
//   },
//   tabContent: {
//     flex: 1,
//   },
//   searchContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#ffffff',
//     marginHorizontal: 20,
//     marginVertical: 16,
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//     elevation: 2,
//   },
//   searchInput: {
//     flex: 1,
//     marginLeft: 12,
//     fontSize: 16,
//     color: '#111827',
//     fontFamily: 'Inter-Regular',
//   },
//   filterButton: {
//     padding: 8,
//     backgroundColor: '#f3f4f6',
//     borderRadius: 8,
//   },
//   topicsContainer: {
//     flex: 1,
//     paddingHorizontal: 20,
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#111827',
//     marginBottom: 16,
//     fontFamily: 'Inter-Bold',
//   },
//   topicCard: {
//     backgroundColor: '#ffffff',
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 16,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 8,
//     elevation: 3,
//     borderWidth: 1,
//     borderColor: '#f1f5f9',
//   },
//   topicHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: 12,
//   },
//   topicLanguage: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   topicFlag: {
//     fontSize: 18,
//   },
//   topicLanguageText: {
//     fontSize: 14,
//     color: '#4b5563',
//     fontFamily: 'Inter-Medium',
//   },
//   levelBadge: {
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 12,
//   },
//   levelText: {
//     fontSize: 12,
//     color: 'white',
//     fontWeight: '600',
//     fontFamily: 'Inter-SemiBold',
//     textTransform: 'capitalize',
//   },
//   topicTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#111827',
//     marginBottom: 8,
//     fontFamily: 'Inter-Bold',
//   },
//   topicDescription: {
//     fontSize: 14,
//     color: '#4b5563',
//     marginBottom: 16,
//     lineHeight: 20,
//     fontFamily: 'Inter-Regular',
//   },
//   topicFooter: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },
//   examplesCount: {
//     fontSize: 14,
//     color: '#6b7280',
//     fontFamily: 'Inter-Regular',
//   },
//   arrowContainer: {
//     backgroundColor: '#f3f4f6',
//     padding: 8,
//     borderRadius: 20,
//   },
//   topicDetailContainer: {
//     flex: 1,
//     paddingHorizontal: 20,
//   },
//   topicDetailHeader: {
//     marginVertical: 16,
//   },
//   backButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//     marginBottom: 16,
//   },
//   backButtonText: {
//     fontSize: 16,
//     color: '#4f46e5',
//     fontFamily: 'Inter-Medium',
//   },
//   topicDetailMeta: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },
//   topicContent: {
//     backgroundColor: '#ffffff',
//     borderRadius: 16,
//     padding: 20,
//     marginBottom: 20,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 8,
//     elevation: 3,
//     borderWidth: 1,
//     borderColor: '#f1f5f9',
//   },
//   topicDetailTitle: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#111827',
//     marginBottom: 8,
//     fontFamily: 'Inter-Bold',
//   },
//   topicDetailDescription: {
//     fontSize: 16,
//     color: '#4b5563',
//     marginBottom: 20,
//     lineHeight: 24,
//     fontFamily: 'Inter-Regular',
//   },
//   explanationContainer: {
//     marginBottom: 20,
//   },
//   explanationText: {
//     fontSize: 16,
//     color: '#4b5563',
//     lineHeight: 24,
//     fontFamily: 'Inter-Regular',
//   },
//   examplesContainer: {
//     marginBottom: 20,
//   },
//   exampleItem: {
//     backgroundColor: '#f3f4f6',
//     borderRadius: 8,
//     padding: 12,
//     marginBottom: 8,
//     borderLeftWidth: 4,
//     borderLeftColor: '#4f46e5',
//   },
//   exampleText: {
//     fontSize: 16,
//     color: '#111827',
//     fontFamily: 'Inter-Regular',
//   },
//   exercisesContainer: {
//     marginBottom: 20,
//   },
//   exerciseProgress: {
//     fontSize: 14,
//     color: '#6b7280',
//     marginBottom: 12,
//     fontFamily: 'Inter-Regular',
//   },
//   exerciseCard: {
//     backgroundColor: '#f9fafb',
//     borderRadius: 12,
//     padding: 16,
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//   },
//   exerciseQuestion: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#111827',
//     marginBottom: 16,
//     lineHeight: 24,
//     fontFamily: 'Inter-SemiBold',
//   },
//   optionsContainer: {
//     gap: 12,
//     marginBottom: 16,
//   },
//   optionButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//     borderRadius: 8,
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//   },
//   selectedOption: {
//     borderColor: '#4f46e5',
//     backgroundColor: '#ede9fe',
//   },
//   correctOption: {
//     borderColor: '#10b981',
//     backgroundColor: '#d1fae5',
//   },
//   incorrectOption: {
//     borderColor: '#ef4444',
//     backgroundColor: '#fee2e2',
//   },
//   optionText: {
//     fontSize: 16,
//     color: '#4b5563',
//     fontFamily: 'Inter-Regular',
//   },
//   selectedOptionText: {
//     color: '#4f46e5',
//     fontWeight: '600',
//     fontFamily: 'Inter-SemiBold',
//   },
//   correctOptionText: {
//     color: '#10b981',
//     fontWeight: '600',
//     fontFamily: 'Inter-SemiBold',
//   },
//   incorrectOptionText: {
//     color: '#ef4444',
//     fontWeight: '600',
//     fontFamily: 'Inter-SemiBold',
//   },
//   feedbackContainer: {
//     backgroundColor: '#f3f4f6',
//     borderRadius: 8,
//     padding: 16,
//     marginBottom: 16,
//   },
//   feedbackText: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginBottom: 8,
//     fontFamily: 'Inter-Bold',
//   },
//   correctFeedback: {
//     color: '#10b981',
//   },
//   incorrectFeedback: {
//     color: '#ef4444',
//   },
//   exerciseActions: {
//     alignItems: 'center',
//   },
//   checkButton: {
//     backgroundColor: '#4f46e5',
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//     width: '100%',
//   },
//   disabledButton: {
//     backgroundColor: '#9ca3af',
//     opacity: 0.7,
//   },
//   checkButtonText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//     fontFamily: 'Inter-SemiBold',
//   },
//   nextButton: {
//     backgroundColor: '#4f46e5',
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//     width: '100%',
//   },
//   nextButtonText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//     fontFamily: 'Inter-SemiBold',
//   },
//   forumContainer: {
//     flex: 1,
//     paddingHorizontal: 20,
//   },
//   forumHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: 16,
//   },
//   askButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#4f46e5',
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 6,
//   },
//   askButtonText: {
//     color: 'white',
//     fontSize: 14,
//     fontWeight: '600',
//     fontFamily: 'Inter-SemiBold',
//   },
//   forumPost: {
//     backgroundColor: '#ffffff',
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 16,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.05,
//     shadowRadius: 8,
//     elevation: 3,
//     borderWidth: 1,
//     borderColor: '#f1f5f9',
//   },
//   postHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: 12,
//   },
//   authorInfo: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//   },
//   authorAvatar: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//   },
//   authorName: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#111827',
//     fontFamily: 'Inter-SemiBold',
//   },
//   authorMeta: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   authorLevel: {
//     fontSize: 12,
//     fontFamily: 'Inter-Medium',
//   },
//   postTimestamp: {
//     fontSize: 12,
//     color: '#6b7280',
//     fontFamily: 'Inter-Regular',
//   },
//   languageBadge: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#f3f4f6',
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 8,
//     gap: 4,
//   },
//   languageFlag: {
//     fontSize: 14,
//   },
//   languageName: {
//     fontSize: 12,
//     color: '#4b5563',
//     fontFamily: 'Inter-Medium',
//   },
//   postTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#111827',
//     marginBottom: 8,
//     fontFamily: 'Inter-Bold',
//   },
//   postContent: {
//     fontSize: 14,
//     color: '#4b5563',
//     marginBottom: 12,
//     lineHeight: 20,
//     fontFamily: 'Inter-Regular',
//   },
//   postFooter: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 16,
//   },
//   postAction: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//   },
//   actionText: {
//     fontSize: 14,
//     color: '#6b7280',
//     fontFamily: 'Inter-Regular',
//   },
//   forumInputContainer: {
//     marginTop: 20,
//     marginBottom: 40,
//   },
//   forumInputLabel: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#111827',
//     marginBottom: 12,
//     fontFamily: 'Inter-SemiBold',
//   },
//   forumInputWrapper: {
//     flexDirection: 'row',
//     alignItems: 'flex-end',
//     backgroundColor: '#ffffff',
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//   },
//   forumInput: {
//     flex: 1,
//     fontSize: 16,
//     color: '#111827',
//     fontFamily: 'Inter-Regular',
//     maxHeight: 100,
//     minHeight: 40,
//   },
//   sendButton: {
//     backgroundColor: '#4f46e5',
//     padding: 10,
//     borderRadius: 20,
//     marginLeft: 12,
//   },
// });

import { ArrowLeft, BookOpen, Check, ChevronRight, Filter, Heart, MessageCircle, Search, Send, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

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

interface Exercise {
  id: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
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

const mockGrammarTopics: GrammarTopic[] = [
  {
    id: '1',
    title: 'Present Tense Verbs',
    description: 'Learn how to conjugate and use present tense verbs in Spanish',
    level: 'beginner',
    language: 'Spanish',
    flag: '🇪🇸',
    examples: [
      'Yo hablo español. (I speak Spanish.)',
      'Tú comes una manzana. (You eat an apple.)',
      'Ella vive en Madrid. (She lives in Madrid.)'
    ],
    explanation: 'In Spanish, present tense verbs change their endings based on the subject. There are three main verb groups: -ar, -er, and -ir verbs.\n\n-ar verbs: hablo, hablas, habla, hablamos, habláis, hablan\n-er verbs: como, comes, come, comemos, coméis, comen\n-ir verbs: vivo, vives, vive, vivimos, vivís, viven\n\nRegular verbs follow these patterns, while irregular verbs have unique conjugations that must be memorized.',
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
  {
    id: '2',
    title: 'Past Tense (Preterite)',
    description: 'Master the preterite tense for talking about completed actions',
    level: 'intermediate',
    language: 'Spanish',
    flag: '🇪🇸',
    examples: [
      'Yo hablé con mi amigo ayer. (I spoke with my friend yesterday.)',
      'Ella comió pasta. (She ate pasta.)',
      'Nosotros fuimos al cine. (We went to the movies.)'
    ],
    explanation: 'The preterite tense in Spanish is used to talk about completed actions in the past. Regular verbs follow specific patterns:\n\n-ar verbs: hablé, hablaste, habló, hablamos, hablasteis, hablaron\n-er/-ir verbs: comí, comiste, comió, comimos, comisteis, comieron\n\nMany common verbs are irregular in the preterite, including: ser/ir, hacer, tener, estar, and poder.',
    exercises: [
      {
        id: '2-1',
        question: 'Complete: "Yo _____ una carta ayer." (escribir)',
        options: ['escribo', 'escribí', 'escribió', 'escribiste'],
        correctAnswer: 'escribí',
        explanation: 'For "yo" (I) with -ir verbs in the preterite, the ending is -í.'
      },
      {
        id: '2-2',
        question: 'Complete: "Ellos _____ a la fiesta el sábado." (ir)',
        options: ['fueron', 'iban', 'van', 'irán'],
        correctAnswer: 'fueron',
        explanation: 'The verb "ir" (to go) is irregular in the preterite. For "ellos/ellas" (they), it\'s "fueron".'
      },
      {
        id: '2-3',
        question: 'Which sentence uses the preterite correctly?',
        options: [
          'Yo estaba en casa cuando llamaste.',
          'Yo estuve en casa cuando llamaste.',
          'Yo estoy en casa cuando llamaste.',
          'Yo estaré en casa cuando llamaste.'
        ],
        correctAnswer: 'Yo estuve en casa cuando llamaste.',
        explanation: '"Estuve" is the preterite form of "estar" for "yo" (I), indicating I was at home for a specific, completed period.'
      }
    ]
  },
  {
    id: '3',
    title: 'Particles: は vs が',
    description: 'Understand the difference between these essential Japanese particles',
    level: 'beginner',
    language: 'Japanese',
    flag: '🇯🇵',
    examples: [
      '私は学生です。(Watashi wa gakusei desu.) - I am a student.',
      '誰が来ましたか？(Dare ga kimashita ka?) - Who came?',
      'これは本です。(Kore wa hon desu.) - This is a book.'
    ],
    explanation: 'The particles は (wa) and が (ga) are both used to mark the subject of a sentence, but they have different functions:\n\nは (wa) is the topic marker. It introduces what the sentence is about.\nが (ga) is the subject marker. It identifies who or what performs the action.\n\nは is often used for information that is already known or has been introduced, while が is used for new information or to emphasize the subject.',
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
      },
      {
        id: '3-3',
        question: 'Which sentence is correct for "The cat is sleeping"?',
        options: [
          '猫は寝ています。',
          '猫が寝ています。',
          '猫を寝ています。',
          '猫に寝ています。'
        ],
        correctAnswer: '猫は寝ています。',
        explanation: 'Use は (wa) when stating what the cat (as a topic) is doing.'
      }
    ]
  },
  {
    id: '4',
    title: 'Verb Tenses in French',
    description: 'Master the present, past, and future tenses in French',
    level: 'intermediate',
    language: 'French',
    flag: '🇫🇷',
    examples: [
      'Je parle français. (I speak French.)',
      'J\'ai parlé avec mon ami. (I spoke with my friend.)',
      'Je parlerai demain. (I will speak tomorrow.)'
    ],
    explanation: 'French has several tenses to express actions in different time frames:\n\nPresent (Le Présent): Je parle (I speak)\nPast Composite (Le Passé Composé): J\'ai parlé (I spoke/I have spoken)\nFuture Simple (Le Futur Simple): Je parlerai (I will speak)\n\nEach tense has its own conjugation patterns and uses. The passé composé is formed with an auxiliary verb (avoir or être) plus the past participle.',
    exercises: [
      {
        id: '4-1',
        question: 'Complete: "Nous _____ au cinéma hier." (aller - passé composé)',
        options: ['allons', 'sommes allés', 'irons', 'allions'],
        correctAnswer: 'sommes allés',
        explanation: 'For passé composé with "aller", use être + past participle: "sommes allés".'
      },
      {
        id: '4-2',
        question: 'Complete: "Demain, ils _____ leurs amis." (voir - futur simple)',
        options: ['voient', 'ont vu', 'verront', 'voyaient'],
        correctAnswer: 'verront',
        explanation: 'For futur simple with "voir", the correct form is "verront" for "ils".'
      },
      {
        id: '4-3',
        question: 'Which sentence is in the present tense?',
        options: [
          'J\'ai mangé une pomme.',
          'Je mangerai une pomme.',
          'Je mange une pomme.',
          'Je mangeais une pomme.'
        ],
        correctAnswer: 'Je mange une pomme.',
        explanation: '"Je mange" is the present tense conjugation of "manger" (to eat).'
      }
    ]
  },
  {
    id: '5',
    title: 'Chinese Measure Words',
    description: 'Learn how to use measure words (classifiers) in Mandarin Chinese',
    level: 'beginner',
    language: 'Chinese',
    flag: '🇨🇳',
    examples: [
      '一本书 (yī běn shū) - one book',
      '三杯茶 (sān bēi chá) - three cups of tea',
      '两张纸 (liǎng zhāng zhǐ) - two sheets of paper'
    ],
    explanation: 'In Chinese, when counting objects, you need to use measure words (also called classifiers) between the number and the noun. Different objects use different measure words based on their shape, function, or category.\n\nCommon measure words include:\n本 (běn) - for books\n杯 (bēi) - for drinks\n张 (zhāng) - for flat objects\n个 (gè) - general measure word for many objects\n\nUsing the correct measure word is important for speaking natural Chinese.',
    exercises: [
      {
        id: '5-1',
        question: 'Complete: "三___苹果" (three apples)',
        options: ['个', '本', '杯', '张'],
        correctAnswer: '个',
        explanation: 'Use 个 (gè) for apples and many other common objects.'
      },
      {
        id: '5-2',
        question: 'Complete: "一___报纸" (one newspaper)',
        options: ['个', '本', '份', '张'],
        correctAnswer: '份',
        explanation: 'Use 份 (fèn) for newspapers, documents, and portions.'
      },
      {
        id: '5-3',
        question: 'Which is correct for "two bottles of water"?',
        options: [
          '两个水',
          '两杯水',
          '两瓶水',
          '两本水'
        ],
        correctAnswer: '两瓶水',
        explanation: 'Use 瓶 (píng) for bottles. 两 (liǎng) is used instead of 二 (èr) when counting objects.'
      }
    ]
  }
];

// Mock topic-specific forum questions
const mockTopicQuestions: { [key: string]: GrammarQuestion[] } = {
  '1': [
    {
      id: '1-1',
      content: 'I keep mixing up when to use "ser" and when to use "estar" since they both mean "to be" in English. Can someone explain the basic rule for choosing between them? I especially get confused with descriptions of people and places.',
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
          content: 'Great question! The basic rule is: use "ser" for permanent characteristics (identity, nationality, profession) and "estar" for temporary states or locations. For example: "Soy profesor" (I am a teacher - permanent) vs "Estoy cansado" (I am tired - temporary).',
          author: {
            name: 'Carlos Mendez',
            avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
            level: 'Native'
          },
          timestamp: '1h ago',
          likes: 18
        },
        {
          id: '1-1-2',
          content: 'I remember it with the acronym PLACE for estar: Position, Location, Action, Condition, Emotion. Everything else usually uses ser!',
          author: {
            name: 'Sarah Johnson',
            avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
            level: 'Advanced'
          },
          timestamp: '45m ago',
          likes: 12
        }
      ]
    },
    {
      id: '1-2',
      content: 'When describing a person as "boring" or "interesting", which verb should I use? "Él es aburrido" or "Él está aburrido"?',
      author: {
        name: 'Michael Rodriguez',
        avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        level: 'Intermediate'
      },
      timestamp: '1d ago',
      likes: 15,
      replies: [
        {
          id: '1-2-1',
          content: 'This is a great example of how ser/estar can change meaning! "Él es aburrido" means "He is a boring person" (permanent characteristic). "Él está aburrido" means "He is bored" (temporary state). So it depends on what you want to say!',
          author: {
            name: 'Ana Martinez',
            avatar: 'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
            level: 'Native'
          },
          timestamp: '20h ago',
          likes: 22
        }
      ]
    }
  ],
  '3': [
    {
      id: '3-1',
      content: 'I\'m struggling to understand when to use the different particles in Japanese. I know は (wa) is the topic marker and が (ga) is the subject marker, but in practice I get confused. Could someone provide some clear examples?',
      author: {
        name: 'David Kim',
        avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        level: 'Intermediate'
      },
      timestamp: '3d ago',
      likes: 42,
      replies: [
        {
          id: '3-1-1',
          content: 'Think of は (wa) as setting the topic of conversation, while が (ga) identifies who/what is doing the action. For example: 私は学生です (Watashi wa gakusei desu) = "As for me, I am a student" vs 誰が学生ですか (Dare ga gakusei desu ka) = "Who is a student?"',
          author: {
            name: 'Yuki Tanaka',
            avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
            level: 'Native'
          },
          timestamp: '2d ago',
          likes: 35
        }
      ]
    }
  ],
  '4': [
    {
      id: '4-1',
      content: 'I\'m having trouble distinguishing when to use passé composé and when to use imparfait when talking about past events in French. Are there any simple rules to remember?',
      author: {
        name: 'Emma Davis',
        avatar: 'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        level: 'Intermediate'
      },
      timestamp: '4d ago',
      likes: 28,
      replies: [
        {
          id: '4-1-1',
          content: 'Think of passé composé as a camera (specific actions, completed events) and imparfait as a video camera (ongoing situations, background, habits). "J\'ai mangé une pomme" (I ate an apple - specific action) vs "Je mangeais quand il est arrivé" (I was eating when he arrived - ongoing).',
          author: {
            name: 'Sophie Dubois',
            avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
            level: 'Native'
          },
          timestamp: '3d ago',
          likes: 42
        }
      ]
    }
  ],
  '5': [
    {
      id: '5-1',
      content: 'I\'m finding it challenging to remember all the different measure words in Mandarin. Does anyone have a good system for remembering which measure words go with which objects?',
      author: {
        name: 'Aisha Patel',
        avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        level: 'Beginner'
      },
      timestamp: '1w ago',
      likes: 87,
      replies: [
        {
          id: '5-1-1',
          content: 'I group them by categories: 个 (gè) for general objects, 本 (běn) for books, 张 (zhāng) for flat things, 条 (tiáo) for long flexible things, etc. Practice with flashcards showing objects and their measure words together!',
          author: {
            name: 'Chen Wei',
            avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
            level: 'Native'
          },
          timestamp: '6d ago',
          likes: 65
        }
      ]
    }
  ]
};

export default function GrammarScreen() {
  const [activeTab, setActiveTab] = useState<'topics' | 'forum'>('topics');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<GrammarTopic | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [topicQuestions, setTopicQuestions] = useState<GrammarQuestion[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);
  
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

  const filteredTopics = mockGrammarTopics.filter(topic =>
    topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    topic.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    topic.language.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTopicSelect = (topic: GrammarTopic) => {
    setSelectedTopic(topic);
    setCurrentExerciseIndex(0);
    setSelectedAnswer(null);
    setIsAnswerChecked(false);
    
    // Load topic-specific questions
    const topicId = topic.id;
    const questions = mockTopicQuestions[topicId] || [];
    setTopicQuestions(questions);
  };

  const handleBackToTopics = () => {
    setSelectedTopic(null);
    setTopicQuestions([]);
  };

  const handleAnswerSelect = (answer: string) => {
    if (isAnswerChecked) return;
    setSelectedAnswer(answer);
  };

  const handleCheckAnswer = () => {
    if (!selectedTopic || !selectedAnswer) return;
    
    const currentExercise = selectedTopic.exercises[currentExerciseIndex];
    const isCorrect = selectedAnswer === currentExercise.correctAnswer;
    
    setIsCorrect(isCorrect);
    setIsAnswerChecked(true);
  };

  const handleNextExercise = () => {
    if (!selectedTopic) return;
    
    if (currentExerciseIndex < selectedTopic.exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setSelectedAnswer(null);
      setIsAnswerChecked(false);
    } else {
      // All exercises completed
      handleBackToTopics();
    }
  };

  const handleLikeQuestion = (questionId: string) => {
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
  };

  const getLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner': return '#10b981';
      case 'intermediate': return '#f59e0b';
      case 'advanced': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const handleSubmitQuestion = () => {
    if (!newQuestion.trim() || !selectedTopic || isSubmittingQuestion) return;
    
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
      
      setTopicQuestions([newQuestionObj, ...topicQuestions]);
      setNewQuestion('');
      setIsSubmittingQuestion(false);
    }, 1000);
  };

  const renderTopicCard = (topic: GrammarTopic) => (
    <TouchableOpacity
      key={topic.id}
      style={styles.topicCard}
      onPress={() => handleTopicSelect(topic)}
    >
      <View style={styles.topicHeader}>
        <View style={styles.topicLanguage}>
          <Text style={styles.topicFlag}>{topic.flag}</Text>
          <Text style={styles.topicLanguageText}>{topic.language}</Text>
        </View>
        <View style={[styles.levelBadge, { backgroundColor: getLevelColor(topic.level) }]}>
          <Text style={styles.levelText}>{topic.level}</Text>
        </View>
      </View>
      
      <Text style={styles.topicTitle}>{topic.title}</Text>
      <Text style={styles.topicDescription}>{topic.description}</Text>
      
      <View style={styles.topicFooter}>
        <Text style={styles.examplesCount}>{topic.examples.length} examples</Text>
        <View style={styles.arrowContainer}>
          <ChevronRight size={20} color="#4f46e5" strokeWidth={2} />
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderQuestion = (question: GrammarQuestion) => (
    <View key={question.id} style={styles.questionCard}>
      <View style={styles.questionHeader}>
        <View style={styles.authorInfo}>
          <Image source={{ uri: question.author.avatar }} style={styles.authorAvatar} />
          <View>
            <Text style={styles.authorName}>{question.author.name}</Text>
            <View style={styles.authorMeta}>
              <Text style={[styles.authorLevel, { color: getLevelColor(question.author.level) }]}>
                {question.author.level}
              </Text>
              <Text style={styles.questionTimestamp}>{question.timestamp}</Text>
            </View>
          </View>
        </View>
      </View>
      
      <Text style={styles.questionContent}>
        {question.content}
      </Text>
      
      <View style={styles.questionFooter}>
        <TouchableOpacity 
          style={styles.optionButton}
          onPress={() => handleLikeQuestion(question.id)}
        >
          <Heart 
            size={18} 
            color={question.isLiked ? "#ef4444" : "#6b7280"} 
            fill={question.isLiked ? "#ef4444" : "transparent"}
            strokeWidth={2} 
          />
          <Text style={[styles.actionText, question.isLiked && styles.likedText]}>
            {question.likes}
          </Text>
        </TouchableOpacity>
        
        <View style={styles.optionButton}>
          <MessageCircle size={18} color="#6b7280" strokeWidth={2} />
          <Text style={styles.actionText}>{question.replies?.length || 0}</Text>
        </View>
      </View>
      
      {/* Replies */}
      {question.replies && question.replies.length > 0 && (
        <View style={styles.repliesContainer}>
          <Text style={styles.repliesTitle}>Replies</Text>
          {question.replies.map(reply => (
            <View key={reply.id} style={styles.replyCard}>
              <View style={styles.replyHeader}>
                <Image source={{ uri: reply.author.avatar }} style={styles.replyAuthorAvatar} />
                <View style={styles.replyAuthorInfo}>
                  <Text style={styles.replyAuthorName}>{reply.author.name}</Text>
                  <View style={styles.replyAuthorMeta}>
                    <Text style={[styles.replyAuthorLevel, { color: getLevelColor(reply.author.level) }]}>
                      {reply.author.level}
                    </Text>
                    <Text style={styles.replyTimestamp}>{reply.timestamp}</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.replyContent}>{reply.content}</Text>
              <View style={styles.replyFooter}>
                <TouchableOpacity style={styles.replyAction}>
                  <Heart 
                    size={16} 
                    color={reply.isLiked ? "#ef4444" : "#6b7280"} 
                    fill={reply.isLiked ? "#ef4444" : "transparent"}
                    strokeWidth={2} 
                  />
                  <Text style={styles.replyActionText}>{reply.likes}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const renderTopicDetail = () => {
    if (!selectedTopic) return null;
    
    const currentExercise = selectedTopic.exercises[currentExerciseIndex];
    
    return (
      <View style={styles.topicDetailContainer}>
        <ScrollView style={styles.topicDetailScroll} showsVerticalScrollIndicator={false}>
          {/* Topic Header */}
          <View style={styles.topicDetailHeader}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={handleBackToTopics}
            >
              <ArrowLeft size={20} color="#4f46e5" strokeWidth={2} />
              <Text style={styles.backButtonText}>Back to Topics</Text>
            </TouchableOpacity>
            
            <View style={styles.topicDetailMeta}>
              <View style={styles.topicLanguage}>
                <Text style={styles.topicFlag}>{selectedTopic.flag}</Text>
                <Text style={styles.topicLanguageText}>{selectedTopic.language}</Text>
              </View>
              <View style={[styles.levelBadge, { backgroundColor: getLevelColor(selectedTopic.level) }]}>
                <Text style={styles.levelText}>{selectedTopic.level}</Text>
              </View>
            </View>
          </View>
          
          {/* Tab Navigation for Topic Detail */}
          <View style={styles.topicTabNavigation}>
            <TouchableOpacity
              style={[styles.topicTabButton, activeTab === 'topics' && styles.activeTopicTabButton]}
              onPress={() => setActiveTab('topics')}
            >
              <BookOpen size={18} color={activeTab === 'topics' ? '#4f46e5' : '#6b7280'} strokeWidth={2} />
              <Text style={[styles.topicTabButtonText, activeTab === 'topics' && styles.activeTopicTabButtonText]}>
                Lesson
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.topicTabButton, activeTab === 'forum' && styles.activeTopicTabButton]}
              onPress={() => setActiveTab('forum')}
            >
              <MessageCircle size={18} color={activeTab === 'forum' ? '#4f46e5' : '#6b7280'} strokeWidth={2} />
              <Text style={[styles.topicTabButtonText, activeTab === 'forum' && styles.activeTopicTabButtonText]}>
                Discussion
              </Text>
            </TouchableOpacity>
          </View>
          
          {activeTab === 'topics' ? (
            /* Topic Content */
            <View style={styles.topicContent}>
              <Text style={styles.topicDetailTitle}>{selectedTopic.title}</Text>
              <Text style={styles.topicDetailDescription}>{selectedTopic.description}</Text>
              
              <View style={styles.explanationContainer}>
                <Text style={styles.sectionTitle}>Explanation</Text>
                <Text style={styles.explanationText}>{selectedTopic.explanation}</Text>
              </View>
              
              <View style={styles.examplesContainer}>
                <Text style={styles.sectionTitle}>Examples</Text>
                {selectedTopic.examples.map((example, index) => (
                  <View key={index} style={styles.exampleItem}>
                    <Text style={styles.exampleText}>{example}</Text>
                  </View>
                ))}
              </View>
              
              {/* Exercises */}
              <View style={styles.exercisesContainer}>
                <Text style={styles.sectionTitle}>Practice Exercises</Text>
                <Text style={styles.exerciseProgress}>
                  Exercise {currentExerciseIndex + 1} of {selectedTopic.exercises.length}
                </Text>
                
                <View style={styles.exerciseCard}>
                  <Text style={styles.exerciseQuestion}>{currentExercise.question}</Text>
                  
                  {currentExercise.options && (
                    <View style={styles.optionsContainer}>
                      {currentExercise.options.map((option, index) => (
                        <TouchableOpacity
                          key={index}
                          style={[
                            styles.optionButton,
                            selectedAnswer === option && styles.selectedOption,
                            isAnswerChecked && option === currentExercise.correctAnswer && styles.correctOption,
                            isAnswerChecked && selectedAnswer === option && selectedAnswer !== currentExercise.correctAnswer && styles.incorrectOption
                          ]}
                          onPress={() => handleAnswerSelect(option)}
                          disabled={isAnswerChecked}
                        >
                          <Text style={[
                            styles.optionText,
                            selectedAnswer === option && styles.selectedOptionText,
                            isAnswerChecked && option === currentExercise.correctAnswer && styles.correctOptionText,
                            isAnswerChecked && selectedAnswer === option && selectedAnswer !== currentExercise.correctAnswer && styles.incorrectOptionText
                          ]}>
                            {option}
                          </Text>
                          
                          {isAnswerChecked && option === currentExercise.correctAnswer && (
                            <Check size={16} color="#10b981" strokeWidth={2} />
                          )}
                          
                          {isAnswerChecked && selectedAnswer === option && selectedAnswer !== currentExercise.correctAnswer && (
                            <X size={16} color="#ef4444" strokeWidth={2} />
                          )}
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                  
                  {isAnswerChecked && (
                    <View style={styles.feedbackContainer}>
                      <Text style={[
                        styles.feedbackText,
                        isCorrect ? styles.correctFeedback : styles.incorrectFeedback
                      ]}>
                        {isCorrect ? 'Correct!' : 'Incorrect!'}
                      </Text>
                      <Text style={styles.explanationText}>{currentExercise.explanation}</Text>
                    </View>
                  )}
                  
                  <View style={styles.exerciseActions}>
                    {!isAnswerChecked ? (
                      <TouchableOpacity
                        style={[styles.checkButton, !selectedAnswer && styles.disabledButton]}
                        onPress={handleCheckAnswer}
                        disabled={!selectedAnswer}
                      >
                        <Text style={styles.checkButtonText}>Check Answer</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.nextButton}
                        onPress={handleNextExercise}
                      >
                        <Text style={styles.nextButtonText}>
                          {currentExerciseIndex < selectedTopic.exercises.length - 1 ? 'Next Exercise' : 'Finish'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            </View>
          ) : (
            /* Topic-specific Forum */
            <View style={styles.topicForumContainer}>
              <Text style={styles.forumTitle}>
                Questions about {selectedTopic.title}
              </Text>
              
              {/* Ask a question */}
              <View style={styles.askQuestionContainer}>
                <TextInput
                  style={styles.questionInput}
                  placeholder={`Ask a question about ${selectedTopic.title}...`}
                  placeholderTextColor="#9ca3af"
                  value={newQuestion}
                  onChangeText={setNewQuestion}
                  multiline
                  textAlignVertical="top"
                />
                <TouchableOpacity 
                  style={[styles.submitQuestionButton, (!newQuestion.trim() || isSubmittingQuestion) && styles.disabledButton]}
                  onPress={handleSubmitQuestion}
                  disabled={!newQuestion.trim() || isSubmittingQuestion}
                >
                  <Send size={20} color={!newQuestion.trim() || isSubmittingQuestion ? "#9ca3af" : "white"} strokeWidth={2} />
                </TouchableOpacity>
              </View>
              
              {/* Questions list */}
              {topicQuestions.length > 0 ? (
                topicQuestions.map(renderQuestion)
              ) : (
                <View style={styles.emptyQuestionsState}>
                  <MessageCircle size={48} color="#d1d5db" strokeWidth={1.5} />
                  <Text style={styles.emptyQuestionsTitle}>No questions yet</Text>
                  <Text style={styles.emptyQuestionsText}>
                    Be the first to ask a question about this grammar topic!
                  </Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    );
  };

  const renderTopicsTab = () => (
    <Animated.View 
      style={[
        styles.tabContent,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      {selectedTopic ? (
        renderTopicDetail()
      ) : (
        <>
          <View style={styles.searchContainer}>
            <Search size={20} color="#6b7280" strokeWidth={2} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search grammar topics..."
              placeholderTextColor="#9ca3af"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity style={styles.filterButton}>
              <Filter size={20} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.topicsContainer} showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>Popular Grammar Topics</Text>
            {filteredTopics.map(renderTopicCard)}
          </ScrollView>
        </>
      )}
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <BookOpen size={24} color="#4f46e5" strokeWidth={2} />
          <Text style={styles.headerTitle}>Grammar Guide</Text>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'topics' && styles.activeTabButton]}
          onPress={() => {
            if (selectedTopic) {
              setActiveTab('topics');
            } else {
              setActiveTab('topics');
            }
          }}
        >
          <BookOpen size={20} color={activeTab === 'topics' ? '#4f46e5' : '#6b7280'} strokeWidth={2} />
          <Text style={[styles.tabButtonText, activeTab === 'topics' && styles.activeTabButtonText]}>
            Topics
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'forum' && styles.activeTabButton, !selectedTopic && styles.disabledTabButton]}
          onPress={() => {
            if (selectedTopic) {
              setActiveTab('forum');
            }
          }}
          disabled={!selectedTopic}
        >
          <MessageCircle size={20} color={activeTab === 'forum' && selectedTopic ? '#4f46e5' : '#6b7280'} strokeWidth={2} />
          <Text style={[styles.tabButtonText, activeTab === 'forum' && styles.activeTabButtonText]}>
            Discussion
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {selectedTopic ? renderTopicDetail() : renderTopicsTab()}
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
    gap: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabButton: {
    borderBottomColor: '#4f46e5',
  },
  tabButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  activeTabButtonText: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  disabledTabButton: {
    opacity: 0.5,
  },
  content: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Regular',
  },
  filterButton: {
    padding: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  topicsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
    fontFamily: 'Inter-Bold',
  },
  topicCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  topicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  topicLanguage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topicFlag: {
    fontSize: 18,
  },
  topicLanguageText: {
    fontSize: 14,
    color: '#4b5563',
    fontFamily: 'Inter-Medium',
  },
  levelBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  levelText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    textTransform: 'capitalize',
  },
  topicTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    fontFamily: 'Inter-Bold',
  },
  topicDescription: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 16,
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
  },
  topicFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  examplesCount: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  arrowContainer: {
    backgroundColor: '#f3f4f6',
    padding: 8,
    borderRadius: 20,
  },
  topicDetailContainer: {
    flex: 1,
  },
  topicDetailScroll: {
    flex: 1,
  },
  topicDetailHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  backButtonText: {
    fontSize: 16,
    color: '#4f46e5',
    fontFamily: 'Inter-Medium',
  },
  topicDetailMeta: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topicTabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  topicTabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTopicTabButton: {
    borderBottomColor: '#4f46e5',
  },
  topicTabButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  activeTopicTabButtonText: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  topicContent: {
    backgroundColor: '#ffffff',
    padding: 20,
  },
  topicDetailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    fontFamily: 'Inter-Bold',
  },
  topicDetailDescription: {
    fontSize: 16,
    color: '#4b5563',
    marginBottom: 20,
    lineHeight: 24,
    fontFamily: 'Inter-Regular',
  },
  explanationContainer: {
    marginBottom: 20,
  },
  explanationText: {
    fontSize: 16,
    color: '#4b5563',
    lineHeight: 24,
    fontFamily: 'Inter-Regular',
  },
  examplesContainer: {
    marginBottom: 20,
  },
  exampleItem: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4f46e5',
  },
  exampleText: {
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Regular',
  },
  exercisesContainer: {
    marginBottom: 20,
  },
  exerciseProgress: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
    fontFamily: 'Inter-Regular',
  },
  exerciseCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  exerciseQuestion: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
    lineHeight: 24,
    fontFamily: 'Inter-SemiBold',
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 16,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  selectedOption: {
    borderColor: '#4f46e5',
    backgroundColor: '#ede9fe',
  },
  correctOption: {
    borderColor: '#10b981',
    backgroundColor: '#d1fae5',
  },
  incorrectOption: {
    borderColor: '#ef4444',
    backgroundColor: '#fee2e2',
  },
  optionText: {
    fontSize: 16,
    color: '#4b5563',
    fontFamily: 'Inter-Regular',
  },
  selectedOptionText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  correctOptionText: {
    color: '#10b981',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  incorrectOptionText: {
    color: '#ef4444',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  feedbackContainer: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  feedbackText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    fontFamily: 'Inter-Bold',
  },
  correctFeedback: {
    color: '#10b981',
  },
  incorrectFeedback: {
    color: '#ef4444',
  },
  exerciseActions: {
    alignItems: 'center',
  },
  checkButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
    opacity: 0.7,
  },
  checkButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  nextButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
  },
  nextButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  topicForumContainer: {
    padding: 20,
  },
  forumTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 20,
    fontFamily: 'Inter-Bold',
  },
  askQuestionContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  questionInput: {
    flex: 1,
    minHeight: 80,
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Regular',
    textAlignVertical: 'top',
  },
  submitQuestionButton: {
    alignSelf: 'flex-end',
    backgroundColor: '#4f46e5',
    padding: 12,
    borderRadius: 12,
    marginLeft: 12,
  },
  questionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
  },
  authorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  authorLevel: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
  },
  questionTimestamp: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  questionContent: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 12,
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
  },
  questionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  postAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  repliesContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  repliesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    fontFamily: 'Inter-SemiBold',
  },
  replyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  replyAuthorAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 8,
  },
  replyAuthorInfo: {
    flex: 1,
  },
  replyAuthorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
  },
  replyAuthorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  replyAuthorLevel: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
  },
  replyTimestamp: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  replyContent: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
    marginBottom: 8,
  },
  replyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  replyAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  replyActionText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  emptyQuestionsState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyQuestionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  emptyQuestionsText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
    paddingHorizontal: 40,
  },
  likedText: {
    color: '#ef4444',
  },
});