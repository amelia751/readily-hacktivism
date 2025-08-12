export const MAIN_FEATURES = [
  {
    key: 'miniStories',
    name: 'Mini Stories',
    description: 'Read generated stories based on your prompts, or discover stories written by others.',
    icon: require('../assets/features/mini-stories.png'),
    color: '#FFBCC3',
  },
  {
    key: 'smartRead',
    name: 'Smart Read',
    description: 'Explore books in any language. Tap to view definitions and add words to your learning deck.',
    icon: require('../assets/features/smart-read.png'),
    color: '#C7F2E8',
  },
  {
    key: 'roleplay',
    name: 'Roleplay',
    description: 'Act out real world scenarios to develop your conversational skills for specific situations.',
    icon: require('../assets/features/roleplay.png'),
    color: '#FFF389',
  },
  {
    key: 'dictionary',
    name: 'Smart Dictionary',
    description: 'Understand word meanings, explore usage examples, and enhance your vocabulary.',
    icon: require('../assets/features/smart-dictionary.png'),
  },
  {
    key: 'flashcards',
    name: 'Flashcards',
    description: 'Review vocabulary and phrases using spaced repetition to improve retention.',
    icon: require('../assets/features/flashcards.png'),
  },
  // {
  //   key: 'tutor',
  //   name: 'AI Tutor',
  //   description: 'Get personalized lessons and feedback from an AI tutor tailored to your learning pace.',
  //   icon: require('../assets/features/tutor.png'),
  //   color: '#B4E0FF',
  // },
  {
    key: 'drills',
    name: 'Practice Drills',
    description: 'Master language skills through targeted exercises designed for your proficiency level.',
    icon: require('../assets/features/drills.png'),
  },
  {
    key: 'chat',
    name: 'Chat',
    description: 'Talk to anyone — we’ll translate your chats into your target language in real time.',
    icon: require('../assets/features/chat.png'),
  },
  // {
  //   key: 'ocr',
  //   name: 'OCR',
  //   description: 'Point your camera at text to instantly translate and learn from real-world content.',
  //   icon: require('../assets/features/scan.png'),
  // },
  {
    key: 'translate',
    name: 'Translate',
    description: 'Quickly translate text between languages with context and pronunciation guides.',
    icon: require('../assets/features/translate.png'),
    color: '#D9CCFF',
  },
 ];
 
 
 export const COURSE_FEATURES: Record<string, Array<{ key: string; icon: any; color?: string }>> = {
  'zh-CN': [
    {
      key: 'learnPinyin',
      icon: require('../assets/features/learn-pinyin.png'),
      color: '#FFBCC3',
    },
  ],
  'hi': [
    {
      key: 'devanagari',
      icon: require('../assets/features/learn-devanagari.png'),
      color: '#FFF3B0',
    },
  ],
 };
 