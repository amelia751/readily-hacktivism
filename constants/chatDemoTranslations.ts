// Chat Demo Translations for all supported languages
// Including both native and learning languages (46 total language codes)

import { getOriginalTexts } from './chatDemoOriginalTexts';

export interface ChatDemoMessage {
  id: string;
  sender: 'me' | 'other';
  text: string;
  translation: string;
  tokens?: string[];
  clickableTokens?: string[];
  staticTokens?: string[];
  timestamp: string;
  language: string;
}

// All language codes from both NATIVE_LANGUAGES and LEARN_LANGUAGES
export const ALL_LANGUAGE_CODES = [
  'ar', 'bn', 'zh-CN', 'zh-TW', 'cs', 'da', 'nl', 'en', 'et', 'fil', 'fi', 
  'fr', 'de', 'el', 'gu', 'he', 'hi', 'hu', 'id', 'it', 'ja', 'kn', 'ko', 
  'lv', 'lt', 'ms', 'ml', 'mr', 'no', 'pl', 'pt', 'ro', 'ru', 'sk', 'sl', 
  'es', 'sv', 'sw', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi'
];

// Demo conversations for each language
export const CHAT_DEMO_CONVERSATIONS: Record<string, ChatDemoMessage[]> = {
  // Arabic
  'ar': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'مرحبا! كيف حالك اليوم؟',
      tokens: ['مرحبا', '!', 'كيف', 'حالك', 'اليوم', '؟'],
      clickableTokens: ['مرحبا', 'كيف', 'حالك', 'اليوم'],
      staticTokens: ['!', '؟'],
      timestamp: '10:30',
      language: 'ar'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'أنا بخير، شكرا لك!',
      tokens: ['أنا', 'بخير', '،', 'شكرا', 'لك', '!'],
      clickableTokens: ['أنا', 'بخير', 'شكرا', 'لك'],
      staticTokens: ['،', '!'],
      timestamp: '10:31',
      language: 'ar'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'ماذا تتعلم اليوم؟',
      tokens: ['ماذا', 'تتعلم', 'اليوم', '؟'],
      clickableTokens: ['ماذا', 'تتعلم', 'اليوم'],
      staticTokens: ['؟'],
      timestamp: '10:32',
      language: 'ar'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Arabic conversation!',
      translation: 'أتدرب على المحادثة بالعربية!',
      tokens: ['أتدرب', 'على', 'المحادثة', 'بالعربية', '!'],
      clickableTokens: ['أتدرب', 'على', 'المحادثة', 'بالعربية'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'ar'
    }
  ],

  // Chinese Simplified
  'zh-CN': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: '你好！你今天怎么样？',
      tokens: ['你好', '！', '你', '今天', '怎么样', '？'],
      clickableTokens: ['你好', '你', '今天', '怎么样'],
      staticTokens: ['！', '？'],
      timestamp: '10:30',
      language: 'zh-CN'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: '我很好，谢谢你！',
      tokens: ['我', '很', '好', '，', '谢谢', '你', '！'],
      clickableTokens: ['我', '很', '好', '谢谢', '你'],
      staticTokens: ['，', '！'],
      timestamp: '10:31',
      language: 'zh-CN'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: '你今天学什么？',
      tokens: ['你', '今天', '学', '什么', '？'],
      clickableTokens: ['你', '今天', '学', '什么'],
      staticTokens: ['？'],
      timestamp: '10:32',
      language: 'zh-CN'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Chinese conversation!',
      translation: '我在练习中文对话！',
      tokens: ['我', '在', '练习', '中文', '对话', '！'],
      clickableTokens: ['我', '在', '练习', '中文', '对话'],
      staticTokens: ['！'],
      timestamp: '10:33',
      language: 'zh-CN'
    }
  ],

  // Spanish
  'es': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: '¡Hola! ¿Cómo estás hoy?',
      tokens: ['¡', 'Hola', '!', '¿', 'Cómo', 'estás', 'hoy', '?'],
      clickableTokens: ['Hola', 'Cómo', 'estás', 'hoy'],
      staticTokens: ['¡', '!', '¿', '?'],
      timestamp: '10:30',
      language: 'es'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: '¡Estoy bien, gracias!',
      tokens: ['¡', 'Estoy', 'bien', ',', 'gracias', '!'],
      clickableTokens: ['Estoy', 'bien', 'gracias'],
      staticTokens: ['¡', ',', '!'],
      timestamp: '10:31',
      language: 'es'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: '¿Qué estás aprendiendo hoy?',
      tokens: ['¿', 'Qué', 'estás', 'aprendiendo', 'hoy', '?'],
      clickableTokens: ['Qué', 'estás', 'aprendiendo', 'hoy'],
      staticTokens: ['¿', '?'],
      timestamp: '10:32',
      language: 'es'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Spanish conversation!',
      translation: '¡Estoy practicando conversación en español!',
      tokens: ['¡', 'Estoy', 'practicando', 'conversación', 'en', 'español', '!'],
      clickableTokens: ['Estoy', 'practicando', 'conversación', 'en', 'español'],
      staticTokens: ['¡', '!'],
      timestamp: '10:33',
      language: 'es'
    }
  ],

  // French
  'fr': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Salut ! Comment allez-vous aujourd\'hui ?',
      tokens: ['Salut', '!', 'Comment', 'allez-vous', 'aujourd\'hui', '?'],
      clickableTokens: ['Salut', 'Comment', 'allez-vous', 'aujourd\'hui'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'fr'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Je vais bien, merci !',
      tokens: ['Je', 'vais', 'bien', ',', 'merci', '!'],
      clickableTokens: ['Je', 'vais', 'bien', 'merci'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'fr'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Qu\'apprenez-vous aujourd\'hui ?',
      tokens: ['Qu\'apprenez-vous', 'aujourd\'hui', '?'],
      clickableTokens: ['Qu\'apprenez-vous', 'aujourd\'hui'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'fr'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing French conversation!',
      translation: 'Je pratique la conversation française !',
      tokens: ['Je', 'pratique', 'la', 'conversation', 'française', '!'],
      clickableTokens: ['Je', 'pratique', 'la', 'conversation', 'française'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'fr'
    }
  ],

  // German
  'de': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Hallo! Wie geht es dir heute?',
      tokens: ['Hallo', '!', 'Wie', 'geht', 'es', 'dir', 'heute', '?'],
      clickableTokens: ['Hallo', 'Wie', 'geht', 'es', 'dir', 'heute'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'de'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Mir geht es gut, danke!',
      tokens: ['Mir', 'geht', 'es', 'gut', ',', 'danke', '!'],
      clickableTokens: ['Mir', 'geht', 'es', 'gut', 'danke'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'de'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Was lernst du heute?',
      tokens: ['Was', 'lernst', 'du', 'heute', '?'],
      clickableTokens: ['Was', 'lernst', 'du', 'heute'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'de'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing German conversation!',
      translation: 'Ich übe deutsche Konversation!',
      tokens: ['Ich', 'übe', 'deutsche', 'Konversation', '!'],
      clickableTokens: ['Ich', 'übe', 'deutsche', 'Konversation'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'de'
    }
  ],

  // Japanese
  'ja': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'こんにちは！今日はいかがですか？',
      tokens: ['こんにちは', '！', '今日', 'は', 'いかが', 'です', 'か', '？'],
      clickableTokens: ['こんにちは', '今日', 'いかが', 'です'],
      staticTokens: ['！', 'は', 'か', '？'],
      timestamp: '10:30',
      language: 'ja'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: '元気です、ありがとうございます！',
      tokens: ['元気', 'です', '、', 'ありがとう', 'ございます', '！'],
      clickableTokens: ['元気', 'です', 'ありがとう', 'ございます'],
      staticTokens: ['、', '！'],
      timestamp: '10:31',
      language: 'ja'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: '今日は何を勉強していますか？',
      tokens: ['今日', 'は', '何', 'を', '勉強', 'して', 'います', 'か', '？'],
      clickableTokens: ['今日', '何', '勉強', 'して', 'います'],
      staticTokens: ['は', 'を', 'か', '？'],
      timestamp: '10:32',
      language: 'ja'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Japanese conversation!',
      translation: '日本語の会話を練習しています！',
      tokens: ['日本語', 'の', '会話', 'を', '練習', 'して', 'います', '！'],
      clickableTokens: ['日本語', '会話', '練習', 'して', 'います'],
      staticTokens: ['の', 'を', '！'],
      timestamp: '10:33',
      language: 'ja'
    }
  ],

  // Korean
  'ko': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: '안녕하세요! 오늘 어떻게 지내세요?',
      tokens: ['안녕하세요', '!', '오늘', '어떻게', '지내세요', '?'],
      clickableTokens: ['안녕하세요', '오늘', '어떻게', '지내세요'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'ko'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: '잘 지내고 있어요, 감사합니다!',
      tokens: ['잘', '지내고', '있어요', ',', '감사합니다', '!'],
      clickableTokens: ['잘', '지내고', '있어요', '감사합니다'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'ko'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: '오늘은 무엇을 공부하고 계세요?',
      tokens: ['오늘은', '무엇을', '공부하고', '계세요', '?'],
      clickableTokens: ['오늘은', '무엇을', '공부하고', '계세요'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'ko'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Korean conversation!',
      translation: '한국어 회화를 연습하고 있어요!',
      tokens: ['한국어', '회화를', '연습하고', '있어요', '!'],
      clickableTokens: ['한국어', '회화를', '연습하고', '있어요'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'ko'
    }
  ],

  // Italian
  'it': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Ciao! Come stai oggi?',
      tokens: ['Ciao', '!', 'Come', 'stai', 'oggi', '?'],
      clickableTokens: ['Ciao', 'Come', 'stai', 'oggi'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'it'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Sto bene, grazie!',
      tokens: ['Sto', 'bene', ',', 'grazie', '!'],
      clickableTokens: ['Sto', 'bene', 'grazie'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'it'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Cosa stai imparando oggi?',
      tokens: ['Cosa', 'stai', 'imparando', 'oggi', '?'],
      clickableTokens: ['Cosa', 'stai', 'imparando', 'oggi'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'it'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Italian conversation!',
      translation: 'Sto praticando la conversazione italiana!',
      tokens: ['Sto', 'praticando', 'la', 'conversazione', 'italiana', '!'],
      clickableTokens: ['Sto', 'praticando', 'la', 'conversazione', 'italiana'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'it'
    }
  ],

  // Portuguese
  'pt': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Olá! Como você está hoje?',
      tokens: ['Olá', '!', 'Como', 'você', 'está', 'hoje', '?'],
      clickableTokens: ['Olá', 'Como', 'você', 'está', 'hoje'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'pt'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Estou bem, obrigado!',
      tokens: ['Estou', 'bem', ',', 'obrigado', '!'],
      clickableTokens: ['Estou', 'bem', 'obrigado'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'pt'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'O que você está aprendendo hoje?',
      tokens: ['O', 'que', 'você', 'está', 'aprendendo', 'hoje', '?'],
      clickableTokens: ['O', 'que', 'você', 'está', 'aprendendo', 'hoje'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'pt'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Portuguese conversation!',
      translation: 'Estou praticando conversação em português!',
      tokens: ['Estou', 'praticando', 'conversação', 'em', 'português', '!'],
      clickableTokens: ['Estou', 'praticando', 'conversação', 'em', 'português'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'pt'
    }
  ],

  // Russian
  'ru': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Привет! Как дела сегодня?',
      tokens: ['Привет', '!', 'Как', 'дела', 'сегодня', '?'],
      clickableTokens: ['Привет', 'Как', 'дела', 'сегодня'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'ru'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'У меня всё хорошо, спасибо!',
      tokens: ['У', 'меня', 'всё', 'хорошо', ',', 'спасибо', '!'],
      clickableTokens: ['У', 'меня', 'всё', 'хорошо', 'спасибо'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'ru'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Что вы изучаете сегодня?',
      tokens: ['Что', 'вы', 'изучаете', 'сегодня', '?'],
      clickableTokens: ['Что', 'вы', 'изучаете', 'сегодня'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'ru'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Russian conversation!',
      translation: 'Я практикую русский разговор!',
      tokens: ['Я', 'практикую', 'русский', 'разговор', '!'],
      clickableTokens: ['Я', 'практикую', 'русский', 'разговор'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'ru'
    }
  ],

  // Dutch
  'nl': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Hallo! Hoe gaat het vandaag?',
      tokens: ['Hallo', '!', 'Hoe', 'gaat', 'het', 'vandaag', '?'],
      clickableTokens: ['Hallo', 'Hoe', 'gaat', 'het', 'vandaag'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'nl'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Het gaat goed met me, dank je!',
      tokens: ['Het', 'gaat', 'goed', 'met', 'me', ',', 'dank', 'je', '!'],
      clickableTokens: ['Het', 'gaat', 'goed', 'met', 'me', 'dank', 'je'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'nl'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Wat leer je vandaag?',
      tokens: ['Wat', 'leer', 'je', 'vandaag', '?'],
      clickableTokens: ['Wat', 'leer', 'je', 'vandaag'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'nl'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Dutch conversation!',
      translation: 'Ik oefen Nederlandse gesprekken!',
      tokens: ['Ik', 'oefen', 'Nederlandse', 'gesprekken', '!'],
      clickableTokens: ['Ik', 'oefen', 'Nederlandse', 'gesprekken'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'nl'
    }
  ],

  // Hindi
  'hi': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'नमस्ते! आज आप कैसे हैं?',
      tokens: ['नमस्ते', '!', 'आज', 'आप', 'कैसे', 'हैं', '?'],
      clickableTokens: ['नमस्ते', 'आज', 'आप', 'कैसे', 'हैं'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'hi'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'मैं अच्छा हूँ, धन्यवाद!',
      tokens: ['मैं', 'अच्छा', 'हूँ', ',', 'धन्यवाद', '!'],
      clickableTokens: ['मैं', 'अच्छा', 'हूँ', 'धन्यवाद'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'hi'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'आज आप क्या सीख रहे हैं?',
      tokens: ['आज', 'आप', 'क्या', 'सीख', 'रहे', 'हैं', '?'],
      clickableTokens: ['आज', 'आप', 'क्या', 'सीख', 'रहे', 'हैं'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'hi'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Hindi conversation!',
      translation: 'मैं हिंदी वार्तालाप का अभ्यास कर रहा हूँ!',
      tokens: ['मैं', 'हिंदी', 'वार्तालाप', 'का', 'अभ्यास', 'कर', 'रहा', 'हूँ', '!'],
      clickableTokens: ['मैं', 'हिंदी', 'वार्तालाप', 'का', 'अभ्यास', 'कर', 'रहा', 'हूँ'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'hi'
    }
  ],

  // Add English as fallback
  'en': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Hello! How are you today?',
      tokens: ['Hello', '!', 'How', 'are', 'you', 'today', '?'],
      clickableTokens: ['Hello', 'How', 'are', 'you', 'today'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'en'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'I am doing well, thank you!',
      tokens: ['I', 'am', 'doing', 'well', ',', 'thank', 'you', '!'],
      clickableTokens: ['I', 'am', 'doing', 'well', 'thank', 'you'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'en'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'What are you learning today?',
      tokens: ['What', 'are', 'you', 'learning', 'today', '?'],
      clickableTokens: ['What', 'are', 'you', 'learning', 'today'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'en'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing English conversation!',
      translation: 'I am practicing English conversation!',
      tokens: ['I', 'am', 'practicing', 'English', 'conversation', '!'],
      clickableTokens: ['I', 'am', 'practicing', 'English', 'conversation'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'en'
    }
  ],

  // Chinese Traditional
  'zh-TW': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: '你好！你今天好嗎？',
      tokens: ['你好', '！', '你', '今天', '好', '嗎', '？'],
      clickableTokens: ['你好', '你', '今天', '好', '嗎'],
      staticTokens: ['！', '？'],
      timestamp: '10:30',
      language: 'zh-TW'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: '我很好，謝謝你！',
      tokens: ['我', '很', '好', '，', '謝謝', '你', '！'],
      clickableTokens: ['我', '很', '好', '謝謝', '你'],
      staticTokens: ['，', '！'],
      timestamp: '10:31',
      language: 'zh-TW'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: '你今天學什麼？',
      tokens: ['你', '今天', '學', '什麼', '？'],
      clickableTokens: ['你', '今天', '學', '什麼'],
      staticTokens: ['？'],
      timestamp: '10:32',
      language: 'zh-TW'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Chinese conversation!',
      translation: '我在練習中文對話！',
      tokens: ['我', '在', '練習', '中文', '對話', '！'],
      clickableTokens: ['我', '在', '練習', '中文', '對話'],
      staticTokens: ['！'],
      timestamp: '10:33',
      language: 'zh-TW'
    }
  ],

  // Indonesian
  'id': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Halo! Apa kabar hari ini?',
      tokens: ['Halo', '!', 'Apa', 'kabar', 'hari', 'ini', '?'],
      clickableTokens: ['Halo', 'Apa', 'kabar', 'hari', 'ini'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'id'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Saya baik-baik saja, terima kasih!',
      tokens: ['Saya', 'baik-baik', 'saja', ',', 'terima', 'kasih', '!'],
      clickableTokens: ['Saya', 'baik-baik', 'saja', 'terima', 'kasih'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'id'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Apa yang sedang kamu pelajari hari ini?',
      tokens: ['Apa', 'yang', 'sedang', 'kamu', 'pelajari', 'hari', 'ini', '?'],
      clickableTokens: ['Apa', 'yang', 'sedang', 'kamu', 'pelajari', 'hari', 'ini'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'id'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Indonesian conversation!',
      translation: 'Saya sedang berlatih percakapan bahasa Indonesia!',
      tokens: ['Saya', 'sedang', 'berlatih', 'percakapan', 'bahasa', 'Indonesia', '!'],
      clickableTokens: ['Saya', 'sedang', 'berlatih', 'percakapan', 'bahasa', 'Indonesia'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'id'
    }
  ],

  // Polish
  'pl': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Cześć! Jak się dzisiaj masz?',
      tokens: ['Cześć', '!', 'Jak', 'się', 'dzisiaj', 'masz', '?'],
      clickableTokens: ['Cześć', 'Jak', 'się', 'dzisiaj', 'masz'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'pl'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Mam się dobrze, dziękuję!',
      tokens: ['Mam', 'się', 'dobrze', ',', 'dziękuję', '!'],
      clickableTokens: ['Mam', 'się', 'dobrze', 'dziękuję'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'pl'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Czego się dzisiaj uczysz?',
      tokens: ['Czego', 'się', 'dzisiaj', 'uczysz', '?'],
      clickableTokens: ['Czego', 'się', 'dzisiaj', 'uczysz'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'pl'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Polish conversation!',
      translation: 'Ćwiczę polską konwersację!',
      tokens: ['Ćwiczę', 'polską', 'konwersację', '!'],
      clickableTokens: ['Ćwiczę', 'polską', 'konwersację'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'pl'
    }
  ],

  // Vietnamese
  'vi': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Xin chào! Hôm nay bạn như thế nào?',
      tokens: ['Xin', 'chào', '!', 'Hôm', 'nay', 'bạn', 'như', 'thế', 'nào', '?'],
      clickableTokens: ['Xin', 'chào', 'Hôm', 'nay', 'bạn', 'như', 'thế', 'nào'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'vi'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Tôi khỏe, cảm ơn bạn!',
      tokens: ['Tôi', 'khỏe', ',', 'cảm', 'ơn', 'bạn', '!'],
      clickableTokens: ['Tôi', 'khỏe', 'cảm', 'ơn', 'bạn'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'vi'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Hôm nay bạn đang học gì?',
      tokens: ['Hôm', 'nay', 'bạn', 'đang', 'học', 'gì', '?'],
      clickableTokens: ['Hôm', 'nay', 'bạn', 'đang', 'học', 'gì'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'vi'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Vietnamese conversation!',
      translation: 'Tôi đang luyện tập hội thoại tiếng Việt!',
      tokens: ['Tôi', 'đang', 'luyện', 'tập', 'hội', 'thoại', 'tiếng', 'Việt', '!'],
      clickableTokens: ['Tôi', 'đang', 'luyện', 'tập', 'hội', 'thoại', 'tiếng', 'Việt'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'vi'
    }
  ],

  // Ukrainian
  'uk': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Привіт! Як справи сьогодні?',
      tokens: ['Привіт', '!', 'Як', 'справи', 'сьогодні', '?'],
      clickableTokens: ['Привіт', 'Як', 'справи', 'сьогодні'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'uk'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'У мене все добре, дякую!',
      tokens: ['У', 'мене', 'все', 'добре', ',', 'дякую', '!'],
      clickableTokens: ['У', 'мене', 'все', 'добре', 'дякую'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'uk'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Що ви вивчаете сьогодні?',
      tokens: ['Що', 'ви', 'вивчаете', 'сьогодні', '?'],
      clickableTokens: ['Що', 'ви', 'вивчаете', 'сьогодні'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'uk'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Ukrainian conversation!',
      translation: 'Я практикую українську розмову!',
      tokens: ['Я', 'практикую', 'українську', 'розмову', '!'],
      clickableTokens: ['Я', 'практикую', 'українську', 'розмову'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'uk'
    }
  ],

  // Swahili
  'sw': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Hujambo! Habari za leo?',
      tokens: ['Hujambo', '!', 'Habari', 'za', 'leo', '?'],
      clickableTokens: ['Hujambo', 'Habari', 'za', 'leo'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'sw'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Nipo vizuri, asante!',
      tokens: ['Nipo', 'vizuri', ',', 'asante', '!'],
      clickableTokens: ['Nipo', 'vizuri', 'asante'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'sw'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Unajifunza nini leo?',
      tokens: ['Unajifunza', 'nini', 'leo', '?'],
      clickableTokens: ['Unajifunza', 'nini', 'leo'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'sw'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Swahili conversation!',
      translation: 'Ninafanya mazoezi ya mazungumzo ya Kiswahili!',
      tokens: ['Ninafanya', 'mazoezi', 'ya', 'mazungumzo', 'ya', 'Kiswahili', '!'],
      clickableTokens: ['Ninafanya', 'mazoezi', 'ya', 'mazungumzo', 'ya', 'Kiswahili'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'sw'
    }
  ],

  // Urdu
  'ur': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'سلام! آج آپ کیسے ہیں؟',
      tokens: ['سلام', '!', 'آج', 'آپ', 'کیسے', 'ہیں', '؟'],
      clickableTokens: ['سلام', 'آج', 'آپ', 'کیسے', 'ہیں'],
      staticTokens: ['!', '؟'],
      timestamp: '10:30',
      language: 'ur'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'میں ٹھیک ہوں، شکریہ!',
      tokens: ['میں', 'ٹھیک', 'ہوں', '،', 'شکریہ', '!'],
      clickableTokens: ['میں', 'ٹھیک', 'ہوں', 'شکریہ'],
      staticTokens: ['،', '!'],
      timestamp: '10:31',
      language: 'ur'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'آج آپ کیا سیکھ رہے ہیں؟',
      tokens: ['آج', 'آپ', 'کیا', 'سیکھ', 'رہے', 'ہیں', '؟'],
      clickableTokens: ['آج', 'آپ', 'کیا', 'سیکھ', 'رہے', 'ہیں'],
      staticTokens: ['؟'],
      timestamp: '10:32',
      language: 'ur'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Urdu conversation!',
      translation: 'میں اردو بات چیت کی مشق کر رہا ہوں!',
      tokens: ['میں', 'اردو', 'بات', 'چیت', 'کی', 'مشق', 'کر', 'رہا', 'ہوں', '!'],
      clickableTokens: ['میں', 'اردو', 'بات', 'چیت', 'کی', 'مشق', 'کر', 'رہا', 'ہوں'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'ur'
    }
  ],

  // Bengali
  'bn': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'হ্যালো! আজ আপনি কেমন আছেন?',
      tokens: ['হ্যালো', '!', 'আজ', 'আপনি', 'কেমন', 'আছেন', '?'],
      clickableTokens: ['হ্যালো', 'আজ', 'আপনি', 'কেমন', 'আছেন'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'bn'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'আমি ভাল আছি, ধন্যবাদ!',
      tokens: ['আমি', 'ভাল', 'আছি', ',', 'ধন্যবাদ', '!'],
      clickableTokens: ['আমি', 'ভাল', 'আছি', 'ধন্যবাদ'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'bn'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'আজ আপনি কি শিখছেন?',
      tokens: ['আজ', 'আপনি', 'কি', 'শিখছেন', '?'],
      clickableTokens: ['আজ', 'আপনি', 'কি', 'শিখছেন'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'bn'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Bengali conversation!',
      translation: 'আমি বাংলা কথোপকথনের অনুশীলন করছি!',
      tokens: ['আমি', 'বাংলা', 'কথোপকথনের', 'অনুশীলন', 'করছি', '!'],
      clickableTokens: ['আমি', 'বাংলা', 'কথোপকথনের', 'অনুশীলন', 'করছি'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'bn'
    }
  ],

  // Thai
  'th': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'สวัสดี! วันนี้เป็นอย่างไรบ้าง?',
      tokens: ['สวัสดี', '!', 'วันนี้', 'เป็น', 'อย่างไร', 'บ้าง', '?'],
      clickableTokens: ['สวัสดี', 'วันนี้', 'เป็น', 'อย่างไร', 'บ้าง'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'th'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'ฉันสบายดี ขอบคุณ!',
      tokens: ['ฉัน', 'สบายดี', ',', 'ขอบคุณ', '!'],
      clickableTokens: ['ฉัน', 'สบายดี', 'ขอบคุณ'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'th'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'วันนี้คุณเรียนอะไร?',
      tokens: ['วันนี้', 'คุณ', 'เรียน', 'อะไร', '?'],
      clickableTokens: ['วันนี้', 'คุณ', 'เรียน', 'อะไร'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'th'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Thai conversation!',
      translation: 'ฉันกำลังฝึกสนทนาภาษาไทย!',
      tokens: ['ฉัน', 'กำลัง', 'ฝึก', 'สนทนา', 'ภาษาไทย', '!'],
      clickableTokens: ['ฉัน', 'กำลัง', 'ฝึก', 'สนทนา', 'ภาษาไทย'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'th'
    }
  ],

  // Turkish
  'tr': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Merhaba! Bugün nasılsın?',
      tokens: ['Merhaba', '!', 'Bugün', 'nasılsın', '?'],
      clickableTokens: ['Merhaba', 'Bugün', 'nasılsın'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'tr'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'İyiyim, teşekkür ederim!',
      tokens: ['İyiyim', ',', 'teşekkür', 'ederim', '!'],
      clickableTokens: ['İyiyim', 'teşekkür', 'ederim'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'tr'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Bugün ne öğreniyorsun?',
      tokens: ['Bugün', 'ne', 'öğreniyorsun', '?'],
      clickableTokens: ['Bugün', 'ne', 'öğreniyorsun'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'tr'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Turkish conversation!',
      translation: 'Türkçe konuşma pratiği yapıyorum!',
      tokens: ['Türkçe', 'konuşma', 'pratiği', 'yapıyorum', '!'],
      clickableTokens: ['Türkçe', 'konuşma', 'pratiği', 'yapıyorum'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'tr'
    }
  ],

  // Tamil
  'ta': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'வணக்கம்! இன்று நீங்கள் எப்படி இருக்கிறீர்கள்?',
      tokens: ['வணக்கம்', '!', 'இன்று', 'நீங்கள்', 'எப்படி', 'இருக்கிறீர்கள்', '?'],
      clickableTokens: ['வணக்கம்', 'இன்று', 'நீங்கள்', 'எப்படி', 'இருக்கிறீர்கள்'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'ta'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'நான் நல்லாயிருக்கேன், நன்றி!',
      tokens: ['நான்', 'நல்லாயிருக்கேன்', ',', 'நன்றி', '!'],
      clickableTokens: ['நான்', 'நல்லாயிருக்கேன்', 'நன்றி'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'ta'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'இன்று நீங்கள் என்ன கற்றுக் கொண்டிருக்கிறீர்கள்?',
      tokens: ['இன்று', 'நீங்கள்', 'என்ன', 'கற்றுக்', 'கொண்டிருக்கிறீர்கள்', '?'],
      clickableTokens: ['இன்று', 'நீங்கள்', 'என்ன', 'கற்றுக்', 'கொண்டிருக்கிறீர்கள்'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'ta'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Tamil conversation!',
      translation: 'நான் தமிழ் உரையாடல் பயிற்சி செய்கிறேன்!',
      tokens: ['நான்', 'தமிழ்', 'உரையாடல்', 'பயிற்சி', 'செய்கிறேன்', '!'],
      clickableTokens: ['நான்', 'தமிழ்', 'உரையாடல்', 'பயிற்சி', 'செய்கிறேன்'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'ta'
    }
  ],

  // Telugu
  'te': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'హలో! ఈరోజు మీరు ఎలా ఉన్నారు?',
      tokens: ['హలో', '!', 'ఈరోజు', 'మీరు', 'ఎలా', 'ఉన్నారు', '?'],
      clickableTokens: ['హలో', 'ఈరోజు', 'మీరు', 'ఎలా', 'ఉన్నారు'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'te'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'నేను బాగున్నాను, ధన్యవాదాలు!',
      tokens: ['నేను', 'బాగున్నాను', ',', 'ధన్యవాదాలు', '!'],
      clickableTokens: ['నేను', 'బాగున్నాను', 'ధన్యవాదాలు'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'te'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'ఈరోజు మీరు ఏమి నేర్చుకుంటున్నారు?',
      tokens: ['ఈరోజు', 'మీరు', 'ఏమి', 'నేర్చుకుంటున్నారు', '?'],
      clickableTokens: ['ఈరోజు', 'మీరు', 'ఏమి', 'నేర్చుకుంటున్నారు'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'te'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Telugu conversation!',
      translation: 'నేను తెలుగు సంభాషణ అభ్యాసం చేస్తున్నాను!',
      tokens: ['నేను', 'తెలుగు', 'సంభాషణ', 'అభ్యాసం', 'చేస్తున్నాను', '!'],
      clickableTokens: ['నేను', 'తెలుగు', 'సంభాషణ', 'అభ్యాసం', 'చేస్తున్నాను'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'te'
    }
  ],

  // Gujarati
  'gu': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'હેલો! આજે તમે કેમ છો?',
      tokens: ['હેલો', '!', 'આજે', 'તમે', 'કેમ', 'છો', '?'],
      clickableTokens: ['હેલો', 'આજે', 'તમે', 'કેમ', 'છો'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'gu'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'હું સારો છું, આભાર!',
      tokens: ['હું', 'સારો', 'છું', ',', 'આભાર', '!'],
      clickableTokens: ['હું', 'સારો', 'છું', 'આભાર'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'gu'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'આજે તમે શું શીખી રહ્યા છો?',
      tokens: ['આજે', 'તમે', 'શું', 'શીખી', 'રહ્યા', 'છો', '?'],
      clickableTokens: ['આજે', 'તમે', 'શું', 'શીખી', 'રહ્યા', 'છો'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'gu'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Gujarati conversation!',
      translation: 'હું ગુજરાતી વાતચીતની પ્રેક્ટિસ કરી રહ્યો છું!',
      tokens: ['હું', 'ગુજરાતી', 'વાતચીતની', 'પ્રેક્ટિસ', 'કરી', 'રહ્યો', 'છું', '!'],
      clickableTokens: ['હું', 'ગુજરાતી', 'વાતચીતની', 'પ્રેક્ટિસ', 'કરી', 'રહ્યો', 'છું'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'gu'
    }
  ],

  // Kannada
  'kn': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'ಹಲೋ! ಇಂದು ನೀವು ಹೇಗಿದ್ದೀರಿ?',
      tokens: ['ಹಲೋ', '!', 'ಇಂದು', 'ನೀವು', 'ಹೇಗಿದ್ದೀರಿ', '?'],
      clickableTokens: ['ಹಲೋ', 'ಇಂದು', 'ನೀವು', 'ಹೇಗಿದ್ದೀರಿ'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'kn'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಧನ್ಯವಾದಗಳು!',
      tokens: ['ನಾನು', 'ಚೆನ್ನಾಗಿದ್ದೇನೆ', ',', 'ಧನ್ಯವಾದಗಳು', '!'],
      clickableTokens: ['ನಾನು', 'ಚೆನ್ನಾಗಿದ್ದೇನೆ', 'ಧನ್ಯವಾದಗಳು'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'kn'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'ಇಂದು ನೀವು ಏನು ಕಲಿಯುತ್ತಿದ್ದೀರಿ?',
      tokens: ['ಇಂದು', 'ನೀವು', 'ಏನು', 'ಕಲಿಯುತ್ತಿದ್ದೀರಿ', '?'],
      clickableTokens: ['ಇಂದು', 'ನೀವು', 'ಏನು', 'ಕಲಿಯುತ್ತಿದ್ದೀರಿ'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'kn'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Kannada conversation!',
      translation: 'ನಾನು ಕನ್ನಡ ಸಂಭಾಷಣೆಯ ಅಭ್ಯಾಸ ಮಾಡುತ್ತಿದ್ದೇನೆ!',
      tokens: ['ನಾನು', 'ಕನ್ನಡ', 'ಸಂಭಾಷಣೆಯ', 'ಅಭ್ಯಾಸ', 'ಮಾಡುತ್ತಿದ್ದೇನೆ', '!'],
      clickableTokens: ['ನಾನು', 'ಕನ್ನಡ', 'ಸಂಭಾಷಣೆಯ', 'ಅಭ್ಯಾಸ', 'ಮಾಡುತ್ತಿದ್ದೇನೆ'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'kn'
    }
  ],

  // Malayalam
  'ml': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'ഹലോ! ഇന്ന് നിങ്ങൾ എങ്ങനെയാണ്?',
      tokens: ['ഹലോ', '!', 'ഇന്ന്', 'നിങ്ങൾ', 'എങ്ങനെയാണ്', '?'],
      clickableTokens: ['ഹലോ', 'ഇന്ന്', 'നിങ്ങൾ', 'എങ്ങനെയാണ്'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'ml'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'ഞാൻ സുഖമായിട്ടാണ്, നന്ദി!',
      tokens: ['ഞാൻ', 'സുഖമായിട്ടാണ്', ',', 'നന്ദി', '!'],
      clickableTokens: ['ഞാൻ', 'സുഖമായിട്ടാണ്', 'നന്ദി'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'ml'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'ഇന്ന് നിങ്ങൾ എന്താണ് പഠിക്കുന്നത്?',
      tokens: ['ഇന്ന്', 'നിങ്ങൾ', 'എന്താണ്', 'പഠിക്കുന്നത്', '?'],
      clickableTokens: ['ഇന്ന്', 'നിങ്ങൾ', 'എന്താണ്', 'പഠിക്കുന്നത്'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'ml'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Malayalam conversation!',
      translation: 'ഞാൻ മലയാളം സംഭാഷണം അഭ്യസിക്കുകയാണ്!',
      tokens: ['ഞാൻ', 'മലയാളം', 'സംഭാഷണം', 'അഭ്യസിക്കുകയാണ്', '!'],
      clickableTokens: ['ഞാൻ', 'മലയാളം', 'സംഭാഷണം', 'അഭ്യസിക്കുകയാണ്'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'ml'
    }
  ],

  // Marathi
  'mr': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'नमस्कार! आज तुम्ही कसे आहात?',
      tokens: ['नमस्कार', '!', 'आज', 'तुम्ही', 'कसे', 'आहात', '?'],
      clickableTokens: ['नमस्कार', 'आज', 'तुम्ही', 'कसे', 'आहात'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'mr'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'मी बरा आहे, धन्यवाद!',
      tokens: ['मी', 'बरा', 'आहे', ',', 'धन्यवाद', '!'],
      clickableTokens: ['मी', 'बरा', 'आहे', 'धन्यवाद'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'mr'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'आज तुम्ही काय शिकत आहात?',
      tokens: ['आज', 'तुम्ही', 'काय', 'शिकत', 'आहात', '?'],
      clickableTokens: ['आज', 'तुम्ही', 'काय', 'शिकत', 'आहात'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'mr'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Marathi conversation!',
      translation: 'मी मराठी संभाषणाचा सराव करत आहे!',
      tokens: ['मी', 'मराठी', 'संभाषणाचा', 'सराव', 'करत', 'आहे', '!'],
      clickableTokens: ['मी', 'मराठी', 'संभाषणाचा', 'सराव', 'करत', 'आहे'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'mr'
    }
  ],

  // Czech
  'cs': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Ahoj! Jak se dnes máš?',
      tokens: ['Ahoj', '!', 'Jak', 'se', 'dnes', 'máš', '?'],
      clickableTokens: ['Ahoj', 'Jak', 'se', 'dnes', 'máš'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'cs'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Mám se dobře, děkuji!',
      tokens: ['Mám', 'se', 'dobře', ',', 'děkuji', '!'],
      clickableTokens: ['Mám', 'se', 'dobře', 'děkuji'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'cs'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Co se dnes učíš?',
      tokens: ['Co', 'se', 'dnes', 'učíš', '?'],
      clickableTokens: ['Co', 'se', 'dnes', 'učíš'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'cs'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Czech conversation!',
      translation: 'Cvičím českou konverzaci!',
      tokens: ['Cvičím', 'českou', 'konverzaci', '!'],
      clickableTokens: ['Cvičím', 'českou', 'konverzaci'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'cs'
    }
  ],

  // Danish
  'da': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Hej! Hvordan har du det i dag?',
      tokens: ['Hej', '!', 'Hvordan', 'har', 'du', 'det', 'i', 'dag', '?'],
      clickableTokens: ['Hej', 'Hvordan', 'har', 'du', 'det', 'i', 'dag'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'da'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Jeg har det godt, tak!',
      tokens: ['Jeg', 'har', 'det', 'godt', ',', 'tak', '!'],
      clickableTokens: ['Jeg', 'har', 'det', 'godt', 'tak'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'da'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Hvad lærer du i dag?',
      tokens: ['Hvad', 'lærer', 'du', 'i', 'dag', '?'],
      clickableTokens: ['Hvad', 'lærer', 'du', 'i', 'dag'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'da'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Danish conversation!',
      translation: 'Jeg øver dansk samtale!',
      tokens: ['Jeg', 'øver', 'dansk', 'samtale', '!'],
      clickableTokens: ['Jeg', 'øver', 'dansk', 'samtale'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'da'
    }
  ],

  // Estonian
  'et': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Tere! Kuidas sul täna läheb?',
      tokens: ['Tere', '!', 'Kuidas', 'sul', 'täna', 'läheb', '?'],
      clickableTokens: ['Tere', 'Kuidas', 'sul', 'täna', 'läheb'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'et'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Mul läheb hästi, aitäh!',
      tokens: ['Mul', 'läheb', 'hästi', ',', 'aitäh', '!'],
      clickableTokens: ['Mul', 'läheb', 'hästi', 'aitäh'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'et'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Mida sa täna õpid?',
      tokens: ['Mida', 'sa', 'täna', 'õpid', '?'],
      clickableTokens: ['Mida', 'sa', 'täna', 'õpid'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'et'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Estonian conversation!',
      translation: 'Ma harjutan eesti keele vestlust!',
      tokens: ['Ma', 'harjutan', 'eesti', 'keele', 'vestlust', '!'],
      clickableTokens: ['Ma', 'harjutan', 'eesti', 'keele', 'vestlust'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'et'
    }
  ],

  // Filipino
  'fil': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Kumusta! Kumusta ka ngayon?',
      tokens: ['Kumusta', '!', 'Kumusta', 'ka', 'ngayon', '?'],
      clickableTokens: ['Kumusta', 'ka', 'ngayon'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'fil'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Ayos lang ako, salamat!',
      tokens: ['Ayos', 'lang', 'ako', ',', 'salamat', '!'],
      clickableTokens: ['Ayos', 'lang', 'ako', 'salamat'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'fil'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Ano ang inyong natututunan ngayon?',
      tokens: ['Ano', 'ang', 'inyong', 'natututunan', 'ngayon', '?'],
      clickableTokens: ['Ano', 'ang', 'inyong', 'natututunan', 'ngayon'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'fil'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Filipino conversation!',
      translation: 'Nag-eensayo ako ng pag-uusap sa Filipino!',
      tokens: ['Nag-eensayo', 'ako', 'ng', 'pag-uusap', 'sa', 'Filipino', '!'],
      clickableTokens: ['Nag-eensayo', 'ako', 'ng', 'pag-uusap', 'sa', 'Filipino'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'fil'
    }
  ],

  // Finnish
  'fi': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Hei! Miten voit tänään?',
      tokens: ['Hei', '!', 'Miten', 'voit', 'tänään', '?'],
      clickableTokens: ['Hei', 'Miten', 'voit', 'tänään'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'fi'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Voin hyvin, kiitos!',
      tokens: ['Voin', 'hyvin', ',', 'kiitos', '!'],
      clickableTokens: ['Voin', 'hyvin', 'kiitos'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'fi'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Mitä opit tänään?',
      tokens: ['Mitä', 'opit', 'tänään', '?'],
      clickableTokens: ['Mitä', 'opit', 'tänään'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'fi'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Finnish conversation!',
      translation: 'Harjoittelen suomen kielen keskustelua!',
      tokens: ['Harjoittelen', 'suomen', 'kielen', 'keskustelua', '!'],
      clickableTokens: ['Harjoittelen', 'suomen', 'kielen', 'keskustelua'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'fi'
    }
  ],

  // Greek
  'el': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Γεια σας! Πώς είστε σήμερα;',
      tokens: ['Γεια', 'σας', '!', 'Πώς', 'είστε', 'σήμερα', ';'],
      clickableTokens: ['Γεια', 'σας', 'Πώς', 'είστε', 'σήμερα'],
      staticTokens: ['!', ';'],
      timestamp: '10:30',
      language: 'el'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Είμαι καλά, ευχαριστώ!',
      tokens: ['Είμαι', 'καλά', ',', 'ευχαριστώ', '!'],
      clickableTokens: ['Είμαι', 'καλά', 'ευχαριστώ'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'el'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Τι μαθαίνετε σήμερα;',
      tokens: ['Τι', 'μαθαίνετε', 'σήμερα', ';'],
      clickableTokens: ['Τι', 'μαθαίνετε', 'σήμερα'],
      staticTokens: [';'],
      timestamp: '10:32',
      language: 'el'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Greek conversation!',
      translation: 'Εξασκώ την ελληνική συνομιλία!',
      tokens: ['Εξασκώ', 'την', 'ελληνική', 'συνομιλία', '!'],
      clickableTokens: ['Εξασκώ', 'την', 'ελληνική', 'συνομιλία'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'el'
    }
  ],

  // Hebrew
  'he': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'שלום! איך אתה היום?',
      tokens: ['שלום', '!', 'איך', 'אתה', 'היום', '?'],
      clickableTokens: ['שלום', 'איך', 'אתה', 'היום'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'he'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'אני בסדר, תודה!',
      tokens: ['אני', 'בסדר', ',', 'תודה', '!'],
      clickableTokens: ['אני', 'בסדר', 'תודה'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'he'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'מה אתה לומד היום?',
      tokens: ['מה', 'אתה', 'לומד', 'היום', '?'],
      clickableTokens: ['מה', 'אתה', 'לומד', 'היום'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'he'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Hebrew conversation!',
      translation: 'אני מתרגל שיחה בעברית!',
      tokens: ['אני', 'מתרגל', 'שיחה', 'בעברית', '!'],
      clickableTokens: ['אני', 'מתרגל', 'שיחה', 'בעברית'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'he'
    }
  ],

  // Hungarian
  'hu': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Szia! Hogy vagy ma?',
      tokens: ['Szia', '!', 'Hogy', 'vagy', 'ma', '?'],
      clickableTokens: ['Szia', 'Hogy', 'vagy', 'ma'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'hu'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Jól vagyok, köszönöm!',
      tokens: ['Jól', 'vagyok', ',', 'köszönöm', '!'],
      clickableTokens: ['Jól', 'vagyok', 'köszönöm'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'hu'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Mit tanulsz ma?',
      tokens: ['Mit', 'tanulsz', 'ma', '?'],
      clickableTokens: ['Mit', 'tanulsz', 'ma'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'hu'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Hungarian conversation!',
      translation: 'Magyar beszélgetést gyakorlok!',
      tokens: ['Magyar', 'beszélgetést', 'gyakorlok', '!'],
      clickableTokens: ['Magyar', 'beszélgetést', 'gyakorlok'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'hu'
    }
  ],

  // Latvian
  'lv': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Sveiki! Kā jums šodien klājas?',
      tokens: ['Sveiki', '!', 'Kā', 'jums', 'šodien', 'klājas', '?'],
      clickableTokens: ['Sveiki', 'Kā', 'jums', 'šodien', 'klājas'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'lv'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Man klājas labi, paldies!',
      tokens: ['Man', 'klājas', 'labi', ',', 'paldies', '!'],
      clickableTokens: ['Man', 'klājas', 'labi', 'paldies'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'lv'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Ko jūs šodien mācāties?',
      tokens: ['Ko', 'jūs', 'šodien', 'mācāties', '?'],
      clickableTokens: ['Ko', 'jūs', 'šodien', 'mācāties'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'lv'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Latvian conversation!',
      translation: 'Es praktizēju latviešu sarunu!',
      tokens: ['Es', 'praktizēju', 'latviešu', 'sarunu', '!'],
      clickableTokens: ['Es', 'praktizēju', 'latviešu', 'sarunu'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'lv'
    }
  ],

  // Lithuanian
  'lt': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Labas! Kaip šiandien sekasi?',
      tokens: ['Labas', '!', 'Kaip', 'šiandien', 'sekasi', '?'],
      clickableTokens: ['Labas', 'Kaip', 'šiandien', 'sekasi'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'lt'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Man sekasi gerai, ačiū!',
      tokens: ['Man', 'sekasi', 'gerai', ',', 'ačiū', '!'],
      clickableTokens: ['Man', 'sekasi', 'gerai', 'ačiū'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'lt'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Ko mokotės šiandien?',
      tokens: ['Ko', 'mokotės', 'šiandien', '?'],
      clickableTokens: ['Ko', 'mokotės', 'šiandien'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'lt'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Lithuanian conversation!',
      translation: 'Praktikuoju lietuvių pokalbį!',
      tokens: ['Praktikuoju', 'lietuvių', 'pokalbį', '!'],
      clickableTokens: ['Praktikuoju', 'lietuvių', 'pokalbį'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'lt'
    }
  ],

  // Malay
  'ms': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Hello! Apa khabar hari ini?',
      tokens: ['Hello', '!', 'Apa', 'khabar', 'hari', 'ini', '?'],
      clickableTokens: ['Hello', 'Apa', 'khabar', 'hari', 'ini'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'ms'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Saya sihat, terima kasih!',
      tokens: ['Saya', 'sihat', ',', 'terima', 'kasih', '!'],
      clickableTokens: ['Saya', 'sihat', 'terima', 'kasih'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'ms'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Apa yang awak belajar hari ini?',
      tokens: ['Apa', 'yang', 'awak', 'belajar', 'hari', 'ini', '?'],
      clickableTokens: ['Apa', 'yang', 'awak', 'belajar', 'hari', 'ini'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'ms'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Malay conversation!',
      translation: 'Saya berlatih perbualan bahasa Melayu!',
      tokens: ['Saya', 'berlatih', 'perbualan', 'bahasa', 'Melayu', '!'],
      clickableTokens: ['Saya', 'berlatih', 'perbualan', 'bahasa', 'Melayu'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'ms'
    }
  ],

  // Norwegian
  'no': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Hei! Hvordan har du det i dag?',
      tokens: ['Hei', '!', 'Hvordan', 'har', 'du', 'det', 'i', 'dag', '?'],
      clickableTokens: ['Hei', 'Hvordan', 'har', 'du', 'det', 'i', 'dag'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'no'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Jeg har det bra, takk!',
      tokens: ['Jeg', 'har', 'det', 'bra', ',', 'takk', '!'],
      clickableTokens: ['Jeg', 'har', 'det', 'bra', 'takk'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'no'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Hva lærer du i dag?',
      tokens: ['Hva', 'lærer', 'du', 'i', 'dag', '?'],
      clickableTokens: ['Hva', 'lærer', 'du', 'i', 'dag'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'no'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Norwegian conversation!',
      translation: 'Jeg øver på norsk samtale!',
      tokens: ['Jeg', 'øver', 'på', 'norsk', 'samtale', '!'],
      clickableTokens: ['Jeg', 'øver', 'på', 'norsk', 'samtale'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'no'
    }
  ],

  // Romanian
  'ro': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Salut! Cum ești astăzi?',
      tokens: ['Salut', '!', 'Cum', 'ești', 'astăzi', '?'],
      clickableTokens: ['Salut', 'Cum', 'ești', 'astăzi'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'ro'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Sunt bine, mulțumesc!',
      tokens: ['Sunt', 'bine', ',', 'mulțumesc', '!'],
      clickableTokens: ['Sunt', 'bine', 'mulțumesc'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'ro'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Ce înveți azi?',
      tokens: ['Ce', 'înveți', 'azi', '?'],
      clickableTokens: ['Ce', 'înveți', 'azi'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'ro'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Romanian conversation!',
      translation: 'Exersez conversația română!',
      tokens: ['Exersez', 'conversația', 'română', '!'],
      clickableTokens: ['Exersez', 'conversația', 'română'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'ro'
    }
  ],

  // Slovak
  'sk': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Ahoj! Ako sa máš dnes?',
      tokens: ['Ahoj', '!', 'Ako', 'sa', 'máš', 'dnes', '?'],
      clickableTokens: ['Ahoj', 'Ako', 'sa', 'máš', 'dnes'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'sk'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Mám sa dobre, ďakujem!',
      tokens: ['Mám', 'sa', 'dobre', ',', 'ďakujem', '!'],
      clickableTokens: ['Mám', 'sa', 'dobre', 'ďakujem'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'sk'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Čo sa učíš dnes?',
      tokens: ['Čo', 'sa', 'učíš', 'dnes', '?'],
      clickableTokens: ['Čo', 'sa', 'učíš', 'dnes'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'sk'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Slovak conversation!',
      translation: 'Cvičím slovenskú konverzáciu!',
      tokens: ['Cvičím', 'slovenskú', 'konverzáciu', '!'],
      clickableTokens: ['Cvičím', 'slovenskú', 'konverzáciu'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'sk'
    }
  ],

  // Slovenian
  'sl': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Pozdravljeni! Kako ste danes?',
      tokens: ['Pozdravljeni', '!', 'Kako', 'ste', 'danes', '?'],
      clickableTokens: ['Pozdravljeni', 'Kako', 'ste', 'danes'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'sl'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Dobro sem, hvala!',
      tokens: ['Dobro', 'sem', ',', 'hvala', '!'],
      clickableTokens: ['Dobro', 'sem', 'hvala'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'sl'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Kaj se učite danes?',
      tokens: ['Kaj', 'se', 'učite', 'danes', '?'],
      clickableTokens: ['Kaj', 'se', 'učite', 'danes'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'sl'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Slovenian conversation!',
      translation: 'Vadim slovenski pogovor!',
      tokens: ['Vadim', 'slovenski', 'pogovor', '!'],
      clickableTokens: ['Vadim', 'slovenski', 'pogovor'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'sl'
    }
  ],

  // Swedish
  'sv': [
    {
      id: '1',
      sender: 'other',
      text: 'Hello! How are you today?',
      translation: 'Hej! Hur mår du idag?',
      tokens: ['Hej', '!', 'Hur', 'mår', 'du', 'idag', '?'],
      clickableTokens: ['Hej', 'Hur', 'mår', 'du', 'idag'],
      staticTokens: ['!', '?'],
      timestamp: '10:30',
      language: 'sv'
    },
    {
      id: '2',
      sender: 'me',
      text: 'I am doing well, thank you!',
      translation: 'Jag mår bra, tack!',
      tokens: ['Jag', 'mår', 'bra', ',', 'tack', '!'],
      clickableTokens: ['Jag', 'mår', 'bra', 'tack'],
      staticTokens: [',', '!'],
      timestamp: '10:31',
      language: 'sv'
    },
    {
      id: '3',
      sender: 'other',
      text: 'What are you learning today?',
      translation: 'Vad lär du dig idag?',
      tokens: ['Vad', 'lär', 'du', 'dig', 'idag', '?'],
      clickableTokens: ['Vad', 'lär', 'du', 'dig', 'idag'],
      staticTokens: ['?'],
      timestamp: '10:32',
      language: 'sv'
    },
    {
      id: '4',
      sender: 'me',
      text: 'I am practicing Swedish conversation!',
      translation: 'Jag övar svensk konversation!',
      tokens: ['Jag', 'övar', 'svensk', 'konversation', '!'],
      clickableTokens: ['Jag', 'övar', 'svensk', 'konversation'],
      staticTokens: ['!'],
      timestamp: '10:33',
      language: 'sv'
    }
  ]
};

// All languages now have proper translations above!

// Function to get conversation for specific instruction and learning languages
export const getChatDemoConversation = (
  learningLanguage: string, 
  instructionLanguage: string = 'en'
): ChatDemoMessage[] => {
  // Get the base conversation for the learning language
  const baseConversation = CHAT_DEMO_CONVERSATIONS[learningLanguage] || CHAT_DEMO_CONVERSATIONS['en'];
  
  // Get original texts in the instruction language
  const originalTexts = getOriginalTexts(instructionLanguage);
  
  // Create new conversation with correct text/translation mapping
  return baseConversation.map((message, index) => ({
    ...message,
    text: originalTexts[index] || message.text, // Original text in instruction language
    // translation stays in the learning language
  }));
};
