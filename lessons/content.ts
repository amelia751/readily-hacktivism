interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: number; // in minutes
  type: 'lesson' | 'practice' | 'story' | 'conversation' | 'pronunciation';
  keyPoints: string[];
  vocabulary?: { word: string; translation: string; pronunciation: string }[];
  grammarPoint?: string;
  culturalNote?: string;
  dialogue?: { speaker: string; text: string; translation: string }[];
  aiIntroduction: string;
  exercises: Exercise[];
  completionReward: number; // XP points
}

interface Exercise {
  id: string;
  type: 'multipleChoice' | 'fillBlank' | 'matching' | 'speaking' | 'writing' | 'listening' | 'ordering' | 'translation';
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
  audioUrl?: string;
  pairs?: { left: string; right: string }[];
  items?: string[];
  correctOrder?: string[];
  sourceText?: string;
  targetLanguage?: string;
  hints?: string[];
}

interface Chapter {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
  estimatedTime: number;
  difficulty: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  culturalTheme: string;
  totalXP: number;
}

const mockCourse: Chapter[] = [
  {
    id: '1',
    title: 'Spanish Foundations',
    description: 'Master the essential building blocks of Spanish communication',
    estimatedTime: 45,
    difficulty: 'A1',
    culturalTheme: 'Daily Life in Spain',
    totalXP: 500,
    lessons: [
      {
        id: '1-1',
        title: 'Greetings & First Impressions',
        description: 'Learn to greet people and make a great first impression in Spanish',
        duration: 8,
        type: 'lesson',
        completionReward: 100,
        aiIntroduction: "¡Hola! I'm Sofia, your Spanish tutor. Today we'll master the art of Spanish greetings and first impressions. These are the golden keys that open doors to meaningful conversations and lasting friendships in the Spanish-speaking world!",
        keyPoints: [
          'Essential greetings for different times of day',
          'Formal vs informal greeting situations',
          'Cultural context: Spanish greeting customs',
          'Body language and personal space in Spanish culture',
          'How to respond appropriately to different greetings'
        ],
        vocabulary: [
          { word: 'Hola', translation: 'Hello', pronunciation: '/ˈo.la/' },
          { word: 'Buenos días', translation: 'Good morning', pronunciation: '/ˈbwe.nos ˈdi.as/' },
          { word: 'Buenas tardes', translation: 'Good afternoon', pronunciation: '/ˈbwe.nas ˈtar.des/' },
          { word: 'Buenas noches', translation: 'Good evening/night', pronunciation: '/ˈbwe.nas ˈno.tʃes/' },
          { word: 'Adiós', translation: 'Goodbye', pronunciation: '/a.ˈðjos/' },
          { word: 'Hasta luego', translation: 'See you later', pronunciation: '/ˈas.ta ˈlwe.ɣo/' },
          { word: 'Mucho gusto', translation: 'Nice to meet you', pronunciation: '/ˈmu.tʃo ˈɣus.to/' },
          { word: '¿Cómo está?', translation: 'How are you? (formal)', pronunciation: '/ˈko.mo es.ˈta/' }
        ],
        culturalNote: "In Spanish-speaking countries, greetings often include physical contact like handshakes, hugs, or cheek kisses, depending on the relationship and region.",
        dialogue: [
          { speaker: 'María', text: 'Buenos días, ¿cómo está usted?', translation: 'Good morning, how are you?' },
          { speaker: 'Carlos', text: 'Muy bien, gracias. ¿Y usted?', translation: 'Very well, thank you. And you?' },
          { speaker: 'María', text: 'Excelente. Mucho gusto en conocerle.', translation: 'Excellent. Nice to meet you.' }
        ],
        exercises: [
          {
            id: 'ex1-1',
            type: 'multipleChoice',
            question: 'What is the appropriate greeting for 2 PM?',
            options: ['Buenos días', 'Buenas tardes', 'Buenas noches', 'Hola'],
            correctAnswer: 'Buenas tardes',
            explanation: 'Buenas tardes is used from noon until evening (around 6-8 PM).'
          },
          {
            id: 'ex1-2',
            type: 'matching',
            question: 'Match the Spanish greetings with their English translations',
            pairs: [
              { left: 'Hola', right: 'Hello' },
              { left: 'Adiós', right: 'Goodbye' },
              { left: 'Mucho gusto', right: 'Nice to meet you' },
              { left: 'Hasta luego', right: 'See you later' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'ex1-3',
            type: 'listening',
            question: 'Listen to the greeting and select what you heard',
            audioUrl: 'buenos-dias.mp3',
            options: ['Buenos días', 'Buenas tardes', 'Buenas noches', 'Hola'],
            correctAnswer: 'Buenos días',
            explanation: 'Listen carefully to the pronunciation and time of day context.'
          },
          {
            id: 'ex1-4',
            type: 'ordering',
            question: 'Put these words in the correct order to form a proper greeting',
            items: ['días', 'Buenos', '¿cómo', 'está?'],
            correctOrder: ['Buenos', 'días', '¿cómo', 'está?'],
            correctAnswer: 'Buenos días ¿cómo está?',
            explanation: 'Start with the greeting, then ask how they are.'
          }
        ]
      },
      {
        id: '1-2',
        title: 'Personal Introductions',
        description: 'Share your name, origin, and basic personal information',
        duration: 10,
        type: 'lesson',
        completionReward: 120,
        aiIntroduction: "¡Excelente! Now that you've mastered greetings, let's learn how to introduce yourself with confidence. You'll discover how to share your name, where you're from, and create that important personal connection that makes conversations memorable!",
        keyPoints: [
          'How to state your name clearly and confidently',
          'Expressing where you are from using "soy de"',
          'Basic personal information sharing',
          'Asking others about themselves politely',
          'Cultural tip: Spanish naming conventions'
        ],
        vocabulary: [
          { word: 'Me llamo', translation: 'My name is', pronunciation: '/me ˈʎa.mo/' },
          { word: 'Soy', translation: 'I am', pronunciation: '/soj/' },
          { word: 'Soy de', translation: 'I am from', pronunciation: '/soj de/' },
          { word: '¿Cómo te llamas?', translation: 'What is your name?', pronunciation: '/ˈko.mo te ˈʎa.mas/' },
          { word: '¿De dónde eres?', translation: 'Where are you from?', pronunciation: '/de ˈdon.de ˈe.res/' },
          { word: 'Vivo en', translation: 'I live in', pronunciation: '/ˈbi.bo en/' },
          { word: 'Trabajo en', translation: 'I work in', pronunciation: '/tra.ˈba.xo en/' },
          { word: 'Estudio', translation: 'I study', pronunciation: '/es.ˈtu.djo/' }
        ],
        grammarPoint: 'Using "ser" (to be) for permanent characteristics vs "estar" (to be) for temporary states',
        exercises: [
          {
            id: 'ex2-1',
            type: 'fillBlank',
            question: 'Complete: "_____ llamo María y _____ de México."',
            options: ['Me', 'soy', 'te', 'es'],
            correctAnswer: ['Me', 'soy'],
            explanation: 'Use "Me llamo" for "My name is" and "soy de" for "I am from".'
          },
          {
            id: 'ex2-2',
            type: 'speaking',
            question: 'Practice introducing yourself: Say your name and where you are from',
            correctAnswer: 'Me llamo [name] y soy de [place]',
            explanation: 'Remember to speak clearly and with confidence!'
          },
          {
            id: 'ex2-3',
            type: 'translation',
            question: 'Translate this sentence to Spanish:',
            sourceText: 'My name is Ana and I am from Spain',
            targetLanguage: 'es',
            correctAnswer: 'Me llamo Ana y soy de España',
            hints: ['Use "Me llamo" for name', 'Use "soy de" for origin'],
            explanation: 'Remember the structure: Me llamo + name + y soy de + place'
          },
          {
            id: 'ex2-4',
            type: 'listening',
            question: 'Listen to the introduction and identify the person\'s name',
            audioUrl: 'introduction-carlos.mp3',
            options: ['Carlos', 'Marco', 'Pablo', 'Diego'],
            correctAnswer: 'Carlos',
            explanation: 'Pay attention to the "Me llamo..." part of the introduction.'
          }
        ]
      },
      {
        id: '1-3',
        title: 'Family & Relationships',
        description: 'Talk about your family members and important relationships',
        duration: 12,
        type: 'lesson',
        completionReward: 150,
        aiIntroduction: "¡Perfecto! Family is the heart of Spanish-speaking cultures. Today we'll learn how to talk about your family members and relationships. This vocabulary will help you connect on a deeper level with Spanish speakers and understand their values!",
        keyPoints: [
          'Essential family member vocabulary',
          'Describing family relationships',
          'Using possessive adjectives (mi, tu, su)',
          'Cultural insight: Family importance in Hispanic cultures',
          'Asking about others\' families respectfully'
        ],
        vocabulary: [
          { word: 'familia', translation: 'family', pronunciation: '/fa.ˈmi.lja/' },
          { word: 'padre/papá', translation: 'father/dad', pronunciation: '/ˈpa.dre/ /pa.ˈpa/' },
          { word: 'madre/mamá', translation: 'mother/mom', pronunciation: '/ˈma.dre/ /ma.ˈma/' },
          { word: 'hermano', translation: 'brother', pronunciation: '/er.ˈma.no/' },
          { word: 'hermana', translation: 'sister', pronunciation: '/er.ˈma.na/' },
          { word: 'hijo', translation: 'son', pronunciation: '/ˈi.xo/' },
          { word: 'hija', translation: 'daughter', pronunciation: '/ˈi.xa/' },
          { word: 'abuelo', translation: 'grandfather', pronunciation: '/a.ˈbwe.lo/' },
          { word: 'abuela', translation: 'grandmother', pronunciation: '/a.ˈbwe.la/' },
          { word: 'esposo/marido', translation: 'husband', pronunciation: '/es.ˈpo.so/ /ma.ˈri.do/' }
        ],
        grammarPoint: 'Possessive adjectives: mi (my), tu (your), su (his/her/their)',
        culturalNote: 'In Hispanic cultures, extended family often plays a central role in daily life, and family gatherings are frequent and important social events.',
        exercises: [
          {
            id: 'ex3-1',
            type: 'multipleChoice',
            question: 'How do you say "my sister" in Spanish?',
            options: ['mi hermana', 'tu hermana', 'su hermana', 'la hermana'],
            correctAnswer: 'mi hermana',
            explanation: 'Use "mi" (my) + "hermana" (sister) = "mi hermana".'
          },
          {
            id: 'ex3-2',
            type: 'writing',
            question: 'Write a sentence describing your family using at least 3 family member words',
            correctAnswer: 'Mi familia tiene mi padre, mi madre y mi hermano.',
            explanation: 'Great! Remember to use possessive adjectives before family member nouns.'
          },
          {
            id: 'ex3-3',
            type: 'ordering',
            question: 'Arrange these words to describe a complete family',
            items: ['familia', 'Mi', 'grande', 'muy', 'es'],
            correctOrder: ['Mi', 'familia', 'es', 'muy', 'grande'],
            correctAnswer: 'Mi familia es muy grande',
            explanation: 'Subject + verb + adjective structure: Mi familia es muy grande'
          },
          {
            id: 'ex3-4',
            type: 'translation',
            question: 'Translate to Spanish:',
            sourceText: 'I have two brothers and one sister',
            targetLanguage: 'es',
            correctAnswer: 'Tengo dos hermanos y una hermana',
            hints: ['Use "tengo" for "I have"', 'Numbers: dos (two), una (one)'],
            explanation: 'Structure: Tengo + number + family members'
          }
        ]
      },
      {
        id: '1-4',
        title: 'Café Conversation Practice',
        description: 'Put it all together in a real café scenario',
        duration: 15,
        type: 'conversation',
        completionReward: 200,
        aiIntroduction: "¡Fantástico! Now let's put everything together in a real-world scenario. Imagine you're at a charming café in Barcelona, meeting someone new. This is where your Spanish skills come to life!",
        keyPoints: [
          'Combining greetings, introductions, and small talk',
          'Ordering basic items at a café',
          'Polite conversation starters',
          'Cultural etiquette in Spanish cafés',
          'Graceful conversation endings'
        ],
        vocabulary: [
          { word: 'café', translation: 'coffee', pronunciation: '/ka.ˈfe/' },
          { word: 'por favor', translation: 'please', pronunciation: '/por fa.ˈbor/' },
          { word: 'gracias', translation: 'thank you', pronunciation: '/ˈɡra.θjas/' },
          { word: 'de nada', translation: 'you\'re welcome', pronunciation: '/de ˈna.da/' },
          { word: 'la cuenta', translation: 'the bill', pronunciation: '/la ˈkwen.ta/' },
          { word: '¿Cuánto cuesta?', translation: 'How much does it cost?', pronunciation: '/ˈkwan.to ˈkwes.ta/' }
        ],
        dialogue: [
          { speaker: 'Ana', text: 'Hola, buenos días. ¿Cómo está?', translation: 'Hello, good morning. How are you?' },
          { speaker: 'Luis', text: 'Muy bien, gracias. Me llamo Luis, ¿y usted?', translation: 'Very well, thank you. My name is Luis, and you?' },
          { speaker: 'Ana', text: 'Soy Ana. Mucho gusto. ¿De dónde es?', translation: 'I\'m Ana. Nice to meet you. Where are you from?' },
          { speaker: 'Luis', text: 'Soy de Madrid. ¿Le gustaría un café?', translation: 'I\'m from Madrid. Would you like a coffee?' }
        ],
        exercises: [
          {
            id: 'ex4-1',
            type: 'listening',
            question: 'Listen to the café conversation and answer: What does Luis offer Ana?',
            options: ['Tea', 'Coffee', 'Water', 'Juice'],
            correctAnswer: 'Coffee',
            audioUrl: 'cafe-conversation.mp3',
            explanation: 'Listen for "¿Le gustaría un café?" which means "Would you like a coffee?"'
          },
          {
            id: 'ex4-2',
            type: 'speaking',
            question: 'Role-play: Greet someone at a café and introduce yourself',
            correctAnswer: 'Hola, buenos días. Me llamo [name]. ¿Cómo está?',
            explanation: 'Perfect! You\'re ready for real conversations!'
          },
          {
            id: 'ex4-3',
            type: 'ordering',
            question: 'Put this café conversation in the correct order',
            items: ['Mucho gusto', 'Hola, buenos días', 'Me llamo Luis', '¿Cómo está?'],
            correctOrder: ['Hola, buenos días', '¿Cómo está?', 'Me llamo Luis', 'Mucho gusto'],
            correctAnswer: 'Hola, buenos días ¿Cómo está? Me llamo Luis Mucho gusto',
            explanation: 'Conversation flow: Greeting → How are you → Introduction → Nice to meet you'
          },
          {
            id: 'ex4-4',
            type: 'translation',
            question: 'Translate this café phrase:',
            sourceText: 'Would you like a coffee?',
            targetLanguage: 'es',
            correctAnswer: '¿Le gustaría un café?',
            hints: ['Use "Le gustaría" for polite "would you like"'],
            explanation: 'This is a polite way to offer something in Spanish'
          }
        ]
      }
    ]
  },
  {
    id: '2',
    title: 'Daily Life & Routines',
    description: 'Express daily activities, time, and common routines',
    estimatedTime: 60,
    difficulty: 'A2',
    culturalTheme: 'Spanish Daily Rhythms',
    totalXP: 650,
    lessons: [
      {
        id: '2-1',
        title: 'Telling Time Like a Native',
        description: 'Master time expressions and daily schedules',
        duration: 10,
        type: 'lesson',
        completionReward: 130,
        aiIntroduction: "¡Hola de nuevo! Time is the rhythm of life, and today we'll learn to dance to the Spanish beat! You'll master telling time, making appointments, and never miss another siesta hour!",
        keyPoints: [
          'Hour and minute expressions in Spanish',
          'AM and PM equivalents (mañana, tarde, noche)',
          'Asking and telling time naturally',
          'Time-related cultural practices',
          'Making appointments and scheduling'
        ],
        vocabulary: [
          { word: '¿Qué hora es?', translation: 'What time is it?', pronunciation: '/ke ˈo.ra es/' },
          { word: 'Son las', translation: 'It\'s (plural hours)', pronunciation: '/son las/' },
          { word: 'Es la', translation: 'It\'s (one o\'clock)', pronunciation: '/es la/' },
          { word: 'y media', translation: 'and a half', pronunciation: '/i ˈme.dja/' },
          { word: 'y cuarto', translation: 'and a quarter', pronunciation: '/i ˈkwar.to/' },
          { word: 'menos cuarto', translation: 'quarter to', pronunciation: '/ˈme.nos ˈkwar.to/' },
          { word: 'en punto', translation: 'o\'clock (sharp)', pronunciation: '/en ˈpun.to/' },
          { word: 'de la mañana', translation: 'in the morning', pronunciation: '/de la ma.ˈɲa.na/' }
        ],
        culturalNote: 'Spanish-speaking countries often have different daily rhythms, with later lunch times (2-3 PM) and dinner times (9-10 PM).',
        exercises: [
          {
            id: 'ex5-1',
            type: 'multipleChoice',
            question: 'How do you say "It\'s 3:30" in Spanish?',
            options: ['Son las tres y media', 'Es la tres y media', 'Son las tres y cuarto', 'Es las tres y media'],
            correctAnswer: 'Son las tres y media',
            explanation: 'Use "Son las" for plural hours (2-12) and "y media" for 30 minutes.'
          },
          {
            id: 'ex5-2',
            type: 'listening',
            question: 'Listen to the time and select the correct option',
            audioUrl: 'time-quarter-past-two.mp3',
            options: ['2:15', '2:30', '2:45', '3:15'],
            correctAnswer: '2:15',
            explanation: 'Listen for "dos y cuarto" which means "quarter past two"'
          },
          {
            id: 'ex5-3',
            type: 'translation',
            question: 'Translate to Spanish:',
            sourceText: 'What time is it?',
            targetLanguage: 'es',
            correctAnswer: '¿Qué hora es?',
            hints: ['This is a common question about time'],
            explanation: 'This is the standard way to ask for the time in Spanish'
          }
        ]
      },
      {
        id: '2-2',
        title: 'Daily Routine Verbs',
        description: 'Essential verbs for describing your day',
        duration: 12,
        type: 'lesson',
        completionReward: 140,
        aiIntroduction: "¡Muy bien! Now let's learn the action words that describe your daily adventures. From sunrise to sunset, you'll be able to tell your complete story in Spanish!",
        keyPoints: [
          'Morning routine verbs and expressions',
          'Work and study activity vocabulary',
          'Evening and leisure activities',
          'Present tense conjugation basics',
          'Reflexive verbs for personal care'
        ],
        vocabulary: [
          { word: 'levantarse', translation: 'to get up', pronunciation: '/le.ban.ˈtar.se/' },
          { word: 'desayunar', translation: 'to have breakfast', pronunciation: '/de.sa.ju.ˈnar/' },
          { word: 'trabajar', translation: 'to work', pronunciation: '/tra.ba.ˈxar/' },
          { word: 'estudiar', translation: 'to study', pronunciation: '/es.tu.ˈdjar/' },
          { word: 'comer', translation: 'to eat/have lunch', pronunciation: '/ko.ˈmer/' },
          { word: 'dormir', translation: 'to sleep', pronunciation: '/dor.ˈmir/' },
          { word: 'ducharse', translation: 'to shower', pronunciation: '/du.ˈtʃar.se/' },
          { word: 'vestirse', translation: 'to get dressed', pronunciation: '/bes.ˈtir.se/' }
        ],
        grammarPoint: 'Present tense regular verbs: -ar, -er, -ir endings',
        exercises: [
          {
            id: 'ex6-1',
            type: 'fillBlank',
            question: 'Complete: "Yo _____ a las 7 de la mañana." (get up)',
            options: ['levanto', 'me levanto', 'levanta', 'se levanta'],
            correctAnswer: 'me levanto',
            explanation: 'Reflexive verbs like "levantarse" need the reflexive pronoun "me" with "yo".'
          },
          {
            id: 'ex6-2',
            type: 'ordering',
            question: 'Put these daily activities in a logical order',
            items: ['desayuno', 'me levanto', 'me ducho', 'trabajo'],
            correctOrder: ['me levanto', 'me ducho', 'desayuno', 'trabajo'],
            correctAnswer: 'me levanto me ducho desayuno trabajo',
            explanation: 'Logical morning routine: wake up → shower → breakfast → work'
          },
          {
            id: 'ex6-3',
            type: 'translation',
            question: 'Translate to Spanish:',
            sourceText: 'I wake up at 7 AM and have breakfast',
            targetLanguage: 'es',
            correctAnswer: 'Me levanto a las 7 de la mañana y desayuno',
            hints: ['Use reflexive "me levanto"', 'Time: "a las 7 de la mañana"'],
            explanation: 'Remember to use reflexive verbs for personal activities'
          }
        ]
      }
    ]
  },
  {
    id: '3',
    title: 'Food & Dining Culture',
    description: 'Navigate restaurants, order food, and discuss culinary preferences',
    estimatedTime: 75,
    difficulty: 'B1',
    culturalTheme: 'Spanish Gastronomy',
    totalXP: 800,
    lessons: [
      {
        id: '3-1',
        title: 'Restaurant Essentials',
        description: 'Master dining out with confidence',
        duration: 15,
        type: 'lesson',
        completionReward: 180,
        aiIntroduction: "¡Bienvenidos! Food is the soul of Spanish culture. Today we'll learn everything you need to enjoy incredible meals at Spanish restaurants. ¡Buen provecho!",
        keyPoints: [
          'Restaurant vocabulary and phrases',
          'Menu navigation and food categories',
          'Ordering politely and making requests',
          'Dietary restrictions and preferences',
          'Spanish dining etiquette and customs'
        ],
        vocabulary: [
          { word: 'restaurante', translation: 'restaurant', pronunciation: '/res.tau.ˈran.te/' },
          { word: 'menú', translation: 'menu', pronunciation: '/me.ˈnu/' },
          { word: 'camarero', translation: 'waiter', pronunciation: '/ka.ma.ˈre.ro/' },
          { word: 'plato', translation: 'dish/plate', pronunciation: '/ˈpla.to/' },
          { word: 'bebida', translation: 'drink', pronunciation: '/be.ˈbi.da/' }
        ],
        exercises: [
          {
            id: 'ex7-1',
            type: 'multipleChoice',
            question: 'How do you ask for the menu in Spanish?',
            options: ['¿La cuenta, por favor?', '¿El menú, por favor?', '¿La comida, por favor?', '¿El plato, por favor?'],
            correctAnswer: '¿El menú, por favor?',
            explanation: 'Use "¿El menú, por favor?" to politely ask for the menu.'
          }
        ]
      }
    ]
  }
];

export { mockCourse, type Chapter, type Exercise, type Lesson };
