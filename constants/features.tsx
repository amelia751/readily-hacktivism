export const MAIN_FEATURES = [
  {
    key: 'miniStories',
    icon: require('../assets/features/mini-stories.png'),
    name: 'Mini Stories',
    description: 'Read generated stories based on your prompts, or discover stories written by others.',
    color: '#FFBCC3',
  },
  {
    key: 'miniChats',
    icon: require('../assets/features/mini-chats.png'),
    name: 'Mini Chats',
    description: 'Read conversations based on your prompts, or discover dialogues crafted by others.',
    color: '#FFF389',
  },
  {
    key: 'smartDictionary',
    icon: require('../assets/features/smart-dictionary.png'),
    name: 'Smart Dictionary',
    description: 'Easily search and save words into your personalized lessons',
  },
  {
    key: 'flashcards',
    icon: require('../assets/features/flashcards.png'),
    name: 'Flashcards',
    description: 'Master vocabulary with intelligent flashcards powered by our spaced repetition algorithms.',
  },
  {
    key: 'roleplay',
    icon: require('../assets/features/roleplay.png'),
    name: 'Roleplay Chatbot',
    description: "Engage in interactive scenarios based on your prompts or prompts created by others.",
    color: '#B4E0FF',
  },
  {
    key: 'drills',
    icon: require('../assets/features/drills.png'),
    name: 'Custom Drills',
    description: "Review what matters — based on what you're learning, not generic word lists.",
  },
  {
    key: 'chat',
    icon: require('../assets/features/chat.png'),
    name: 'Chat with Anyone',
    description: "Talk to anyone — we'll translate your chats into your target language in real time.",
  },
  {
    key: 'scan',
    icon: require('../assets/features/scan.png'),
    name: 'Scan & Save',
    description: "Translate text instantly and save new words to review later — great for travel.",
  },
  {
    key: 'translate',
    icon: require('../assets/features/translate.png'),
    name: 'Translate & Save',
    description: "Translate like Google — but smarter. Save new words straight to your learning deck.",
  },
  {
    key: 'grammar',
    icon: require('../assets/features/grammar.png'),
    name: 'Grammar Guide',
    description: "Master grammar with bite-sized lessons and practice tailored to you.",
    color: '#BEE5A6',
  },
 ];
 
 
 export const COURSE_FEATURES: Record<string, Array<{ key: string; icon: any; name: string; description: string; color: string }>> = {
  'zh-CN': [
    {
      key: 'learnPinyin',
      icon: require('../assets/features/learn-pinyin.png'),
      name: 'Learn Pinyin',
      description: 'Master Chinese pronunciation with interactive Pinyin lessons.',
      color: '#FF94A3',
    },
    // Add more Chinese-specific features here
  ],
  'hi': [
    {
      key: 'devanagari',
      icon: require('../assets/features/learn-devanagari.png'),
      name: 'Learn Devanagari',
      description: 'Learn the Hindi script with step-by-step guides and practice.',
      color: '#FFF3B0',
    },
    // Add more Hindi-specific features here
  ],
  // Add more language codes and their features as needed
 };
 