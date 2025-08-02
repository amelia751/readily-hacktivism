export const MAIN_FEATURES = [
  {
    key: 'miniStories',
    icon: require('../assets/features/mini-stories.png'),
    color: '#FFBCC3',
  },
  {
    key: 'roleplay',
    icon: require('../assets/features/roleplay.png'),
    color: '#FFF389',
  },
  {
    key: 'dictionary',
    icon: require('../assets/features/smart-dictionary.png'),
  },
  {
    key: 'flashcards',
    icon: require('../assets/features/flashcards.png'),
  },
  {
    key: 'tutor',
    icon: require('../assets/features/tutor.png'),
    color: '#B4E0FF',
  },
  {
    key: 'drills',
    icon: require('../assets/features/drills.png'),
  },
  {
    key: 'chat',
    icon: require('../assets/features/chat.png'),
  },
  {
    key: 'ocr',
    icon: require('../assets/features/scan.png'),
  },
  {
    key: 'translate',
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
 