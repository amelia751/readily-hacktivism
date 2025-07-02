interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: number; // in minutes
  type: 'lesson' | 'practice' | 'story' | 'conversation' | 'pronunciation';
  status: 'locked' | 'available' | 'completed' | 'current';
  keyPoints: string[];
  vocabulary?: { word: string; translation: string; pronunciation: string }[];
  grammarPoints?: string[];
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
  progress: number;
  isUnlocked: boolean;
  estimatedTime: number;
  difficulty: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  culturalTheme: string;
  objectives: string[];
  totalXP: number;
}

const chapterSix: Chapter = {
  id: 'zh-beginner-6',
  title: '餐馆与饮食 Restaurants and Dining',
  description: 'Master essential vocabulary and expressions for dining out in Chinese restaurants',
  progress: 0,
  isUnlocked: false,
  estimatedTime: 210, // 3.5 hours total
  difficulty: 'A2',
  culturalTheme: 'Chinese Food Culture and Dining Etiquette',
  objectives: [
    'Learn essential restaurant and dining vocabulary',
    'Master ordering food and drinks in Chinese',
    'Understand Chinese menu organization and dish types',
    'Navigate restaurant interactions with confidence',
    'Appreciate Chinese dining customs and etiquette'
  ],
  totalXP: 1600,
  lessons: [
    {
      id: 'zh-6-1',
      title: '餐馆基础 Restaurant Basics',
      description: 'Learn essential vocabulary for restaurant settings and interactions',
      duration: 25,
      type: 'lesson',
      status: 'locked',
      completionReward: 200,
      aiIntroduction: "你好！Food is central to Chinese culture, and dining out is a key social activity. Today we'll learn essential vocabulary for navigating Chinese restaurants. From finding a table to paying the bill, you'll master the basics of restaurant interactions in Chinese!",
      keyPoints: [
        'Essential restaurant vocabulary and settings',
        'Basic restaurant interactions and greetings',
        'Types of Chinese dining establishments',
        'Table settings and dining equipment',
        'Initial restaurant etiquette'
      ],
      vocabulary: [
        { word: '餐馆', translation: 'restaurant', pronunciation: 'cān guǎn' },
        { word: '饭店', translation: 'restaurant/hotel', pronunciation: 'fàn diàn' },
        { word: '菜馆', translation: 'restaurant (specifically for food)', pronunciation: 'cài guǎn' },
        { word: '小吃店', translation: 'snack shop', pronunciation: 'xiǎo chī diàn' },
        { word: '服务员', translation: 'waiter/waitress', pronunciation: 'fú wù yuán' },
        { word: '厨师', translation: 'chef/cook', pronunciation: 'chú shī' },
        { word: '顾客', translation: 'customer', pronunciation: 'gù kè' },
        { word: '菜单', translation: 'menu', pronunciation: 'cài dān' },
        { word: '位子', translation: 'seat', pronunciation: 'wèi zi' },
        { word: '桌子', translation: 'table', pronunciation: 'zhuō zi' },
        { word: '筷子', translation: 'chopsticks', pronunciation: 'kuài zi' },
        { word: '勺子', translation: 'spoon', pronunciation: 'sháo zi' },
        { word: '碗', translation: 'bowl', pronunciation: 'wǎn' },
        { word: '盘子', translation: 'plate', pronunciation: 'pán zi' },
        { word: '杯子', translation: 'cup/glass', pronunciation: 'bēi zi' },
        { word: '茶壶', translation: 'teapot', pronunciation: 'chá hú' },
        { word: '预订', translation: 'to reserve', pronunciation: 'yù dìng' },
        { word: '点菜', translation: 'to order food', pronunciation: 'diǎn cài' },
        { word: '结账', translation: 'to pay the bill', pronunciation: 'jié zhàng' }
      ],
      grammarPoints: [
        'Polite expressions using 请 (qǐng) meaning "please"',
        'The structure 有 + noun + 吗？ for asking about availability',
        'The measure word 位 (wèi) for counting people',
        'The measure word 张 (zhāng) for flat objects like tables',
        'The structure 想 (xiǎng) + verb for expressing desires'
      ],
      culturalNote: "Chinese restaurants often have round tables with a lazy Susan (转盘, zhuàn pán) in the center for sharing dishes. Unlike in Western dining where each person orders their own dish, Chinese meals are typically shared family-style. Reservations are recommended for popular restaurants, especially during weekends and holidays. In traditional Chinese restaurants, you may need to be proactive in calling the server's attention, often by raising your hand and saying '服务员' (fú wù yuán).",
      dialogue: [
        { speaker: '顾客 (Gù kè)', text: '你好！请问有位子吗？', translation: 'Hello! Do you have any seats available?' },
        { speaker: '服务员 (Fú wù yuán)', text: '您好！几位？', translation: 'Hello! How many people?' },
        { speaker: '顾客 (Gù kè)', text: '两位。', translation: 'Two people.' },
        { speaker: '服务员 (Fú wù yuán)', text: '有的，请跟我来。', translation: 'Yes, please follow me.' },
        { speaker: '服务员 (Fú wù yuán)', text: '这是菜单，请看一下。需要我介绍一下菜吗？', translation: 'Here\'s the menu, please take a look. Would you like me to introduce the dishes?' },
        { speaker: '顾客 (Gù kè)', text: '好的，请推荐一些你们的特色菜。', translation: 'Yes, please recommend some of your specialty dishes.' },
        { speaker: '服务员 (Fú wù yuán)', text: '我们的北京烤鸭和宫保鸡丁很有名。', translation: 'Our Peking duck and Kung Pao chicken are very famous.' },
        { speaker: '顾客 (Gù kè)', text: '听起来不错。请给我们拿两双筷子和两个碗。', translation: 'Sounds good. Please bring us two pairs of chopsticks and two bowls.' }
      ],
      exercises: [
        {
          id: 'zh-ex6-1-1',
          type: 'multipleChoice',
          question: 'How do you ask "Do you have any seats available?" in a restaurant?',
          options: ['有桌子吗？', '有位子吗？', '有没有地方？', '可以坐吗？'],
          correctAnswer: '有位子吗？',
          explanation: '有位子吗？(yǒu wèi zi ma) is the standard way to ask if there are seats available in a restaurant.'
        },
        {
          id: 'zh-ex6-1-2',
          type: 'matching',
          question: 'Match the Chinese restaurant terms with their English meanings',
          pairs: [
            { left: '服务员', right: 'waiter/waitress' },
            { left: '菜单', right: 'menu' },
            { left: '筷子', right: 'chopsticks' },
            { left: '结账', right: 'to pay the bill' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex6-1-3',
          type: 'translation',
          question: 'Translate to Chinese: "Please recommend some specialty dishes"',
          sourceText: 'Please recommend some specialty dishes',
          targetLanguage: 'zh',
          correctAnswer: '请推荐一些特色菜',
          hints: ['Use 请 for "please"', '推荐 means "recommend"'],
          explanation: '请推荐一些特色菜 (qǐng tuī jiàn yī xiē tè sè cài) is a polite way to ask for recommendations.'
        },
        {
          id: 'zh-ex6-1-4',
          type: 'speaking',
          question: 'Practice saying: "A table for four people, please"',
          correctAnswer: '请给我们四位的桌子',
          explanation: 'This sentence uses the measure word 位 (wèi) for counting people and politely requests a table.'
        },
        {
          id: 'zh-ex6-1-5',
          type: 'fillBlank',
          question: 'Complete: "请给我们拿两___筷子。" (Please bring us two pairs of chopsticks.)',
          options: ['个', '把', '双', '只'],
          correctAnswer: '双',
          explanation: '双 (shuāng) is the measure word for pairs of items, including chopsticks.'
        }
      ]
    },
    {
      id: 'zh-6-2',
      title: '点菜 Ordering Food',
      description: 'Master the language of ordering food and drinks in Chinese restaurants',
      duration: 30,
      type: 'lesson',
      status: 'locked',
      completionReward: 250,
      aiIntroduction: "很好！Now that you know restaurant basics, let's learn how to order food and drinks in Chinese. This is where your Chinese skills really come to life in practical situations! You'll master the specific language patterns used for ordering, learn about portion sizes, and discover how to make special requests.",
      keyPoints: [
        'Ordering phrases and expressions',
        'Food and beverage vocabulary',
        'Specifying quantities and portions',
        'Making special requests and modifications',
        'Confirming orders and asking questions'
      ],
      vocabulary: [
        { word: '点菜', translation: 'to order food', pronunciation: 'diǎn cài' },
        { word: '要', translation: 'to want/to order', pronunciation: 'yào' },
        { word: '菜', translation: 'dish', pronunciation: 'cài' },
        { word: '饭', translation: 'rice/meal', pronunciation: 'fàn' },
        { word: '面', translation: 'noodles', pronunciation: 'miàn' },
        { word: '汤', translation: 'soup', pronunciation: 'tāng' },
        { word: '水', translation: 'water', pronunciation: 'shuǐ' },
        { word: '茶', translation: 'tea', pronunciation: 'chá' },
        { word: '咖啡', translation: 'coffee', pronunciation: 'kā fēi' },
        { word: '啤酒', translation: 'beer', pronunciation: 'pí jiǔ' },
        { word: '果汁', translation: 'fruit juice', pronunciation: 'guǒ zhī' },
        { word: '可乐', translation: 'cola', pronunciation: 'kě lè' },
        { word: '小份', translation: 'small portion', pronunciation: 'xiǎo fèn' },
        { word: '大份', translation: 'large portion', pronunciation: 'dà fèn' },
        { word: '辣', translation: 'spicy', pronunciation: 'là' },
        { word: '不要太辣', translation: 'not too spicy', pronunciation: 'bú yào tài là' },
        { word: '甜', translation: 'sweet', pronunciation: 'tián' },
        { word: '咸', translation: 'salty', pronunciation: 'xián' },
        { word: '素食', translation: 'vegetarian food', pronunciation: 'sù shí' },
        { word: '推荐', translation: 'to recommend', pronunciation: 'tuī jiàn' }
      ],
      grammarPoints: [
        'Using 要 (yào) to order: 我要一杯茶 (I want a cup of tea)',
        'Measure words: 一杯 (yī bēi) for drinks, 一份 (yī fèn) for portions',
        'The structure 不要 (bú yào) for negation in orders',
        'The question structure 有没有 (yǒu méi yǒu) for asking about availability',
        'The structure 可以 (kě yǐ) for making requests'
      ],
      culturalNote: "When ordering in Chinese restaurants, it's common to order dishes for the whole table to share, rather than individual meals. A balanced Chinese meal typically includes a variety of dishes with different flavors, textures, and cooking methods. It's customary to order approximately one dish per person, plus a soup and rice. Tea is often served throughout the meal at no extra charge. In many authentic Chinese restaurants, particularly in China, you might need to be assertive to get the server's attention, as they may not check on you regularly as in Western restaurants.",
      dialogue: [
        { speaker: '服务员 (Fú wù yuán)', text: '请问您要点什么？', translation: 'What would you like to order?' },
        { speaker: '顾客 (Gù kè)', text: '我要一份宫保鸡丁，一份青菜，还有一份蛋花汤。', translation: 'I\'d like an order of Kung Pao chicken, an order of green vegetables, and an egg drop soup.' },
        { speaker: '服务员 (Fú wù yuán)', text: '好的。宫保鸡丁要不要辣？', translation: 'Okay. Would you like the Kung Pao chicken spicy?' },
        { speaker: '顾客 (Gù kè)', text: '不要太辣，微辣就好。', translation: 'Not too spicy, just a little spicy is fine.' },
        { speaker: '服务员 (Fú wù yuán)', text: '明白了。您要喝点什么？', translation: 'Understood. What would you like to drink?' },
        { speaker: '顾客 (Gù kè)', text: '请给我一杯绿茶和一杯温水。', translation: 'Please give me a cup of green tea and a cup of warm water.' },
        { speaker: '服务员 (Fú wù yuán)', text: '好的。您还需要米饭吗？', translation: 'Okay. Do you need rice as well?' },
        { speaker: '顾客 (Gù kè)', text: '是的，两碗米饭。', translation: 'Yes, two bowls of rice.' },
        { speaker: '服务员 (Fú wù yuán)', text: '好的，我重复一下您的订单：一份宫保鸡丁，微辣；一份青菜；一份蛋花汤；两碗米饭；一杯绿茶和一杯温水。', translation: 'Okay, let me repeat your order: one Kung Pao chicken, mildly spicy; one green vegetables; one egg drop soup; two bowls of rice; one cup of green tea and one cup of warm water.' },
        { speaker: '顾客 (Gù kè)', text: '对，就是这些。', translation: 'Yes, that\'s all.' }
      ],
      exercises: [
        {
          id: 'zh-ex6-2-1',
          type: 'multipleChoice',
          question: 'How do you say "I\'d like a cup of coffee" in Chinese?',
          options: ['我想咖啡', '我要一咖啡', '我要一杯咖啡', '给我咖啡'],
          correctAnswer: '我要一杯咖啡',
          explanation: '我要一杯咖啡 (wǒ yào yī bēi kā fēi) uses the correct measure word 杯 (bēi) for drinks and the verb 要 (yào) for ordering.'
        },
        {
          id: 'zh-ex6-2-2',
          type: 'matching',
          question: 'Match the Chinese measure words with their appropriate nouns',
          pairs: [
            { left: '一杯', right: '茶 (tea)' },
            { left: '一碗', right: '米饭 (rice)' },
            { left: '一份', right: '宫保鸡丁 (Kung Pao chicken)' },
            { left: '一盘', right: '水果 (fruit)' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex6-2-3',
          type: 'translation',
          question: 'Translate to Chinese: "I want two bowls of noodles, not too spicy"',
          sourceText: 'I want two bowls of noodles, not too spicy',
          targetLanguage: 'zh',
          correctAnswer: '我要两碗面，不要太辣',
          hints: ['Use 要 for "want"', '碗 is the measure word for noodles'],
          explanation: '我要两碗面，不要太辣 (wǒ yào liǎng wǎn miàn, bú yào tài là) correctly orders noodles with a specification about spiciness.'
        },
        {
          id: 'zh-ex6-2-4',
          type: 'speaking',
          question: 'Practice ordering: "I\'d like a plate of dumplings and a cup of tea"',
          correctAnswer: '我要一盘饺子和一杯茶',
          explanation: 'This sentence uses appropriate measure words (盘 for dumplings and 杯 for tea) and the verb 要 for ordering.'
        },
        {
          id: 'zh-ex6-2-5',
          type: 'fillBlank',
          question: 'Complete: "请给我一___啤酒。" (Please give me a bottle of beer.)',
          options: ['杯', '碗', '瓶', '盘'],
          correctAnswer: '瓶',
          explanation: '瓶 (píng) is the measure word for bottles, including bottled drinks like beer.'
        }
      ]
    },
    {
      id: 'zh-6-3',
      title: '中国菜系 Chinese Cuisine Types',
      description: 'Learn about major Chinese regional cuisines and famous dishes',
      duration: 28,
      type: 'lesson',
      status: 'locked',
      completionReward: 230,
      aiIntroduction: "太棒了！China has one of the world's richest culinary traditions, with distinct regional cuisines. Today we'll explore the major Chinese cuisine types, their characteristics, and famous dishes. This knowledge will enhance your dining experiences and help you appreciate the diversity of Chinese food culture!",
      keyPoints: [
        'Major regional cuisines in China',
        'Characteristics of different Chinese cooking styles',
        'Famous dishes from various regions',
        'Ingredients and flavors in Chinese cooking',
        'Cultural significance of regional cuisines'
      ],
      vocabulary: [
        { word: '菜系', translation: 'cuisine type', pronunciation: 'cài xì' },
        { word: '川菜', translation: 'Sichuan cuisine', pronunciation: 'chuān cài' },
        { word: '粤菜', translation: 'Cantonese cuisine', pronunciation: 'yuè cài' },
        { word: '鲁菜', translation: 'Shandong cuisine', pronunciation: 'lǔ cài' },
        { word: '苏菜', translation: 'Jiangsu cuisine', pronunciation: 'sū cài' },
        { word: '浙菜', translation: 'Zhejiang cuisine', pronunciation: 'zhè cài' },
        { word: '闽菜', translation: 'Fujian cuisine', pronunciation: 'mǐn cài' },
        { word: '湘菜', translation: 'Hunan cuisine', pronunciation: 'xiāng cài' },
        { word: '徽菜', translation: 'Anhui cuisine', pronunciation: 'huī cài' },
        { word: '北京烤鸭', translation: 'Peking duck', pronunciation: 'běi jīng kǎo yā' },
        { word: '麻婆豆腐', translation: 'Mapo tofu', pronunciation: 'má pó dòu fu' },
        { word: '小笼包', translation: 'soup dumplings', pronunciation: 'xiǎo lóng bāo' },
        { word: '火锅', translation: 'hot pot', pronunciation: 'huǒ guō' },
        { word: '点心', translation: 'dim sum', pronunciation: 'diǎn xin' },
        { word: '炒', translation: 'to stir-fry', pronunciation: 'chǎo' },
        { word: '蒸', translation: 'to steam', pronunciation: 'zhēng' },
        { word: '煮', translation: 'to boil', pronunciation: 'zhǔ' },
        { word: '烤', translation: 'to roast/bake', pronunciation: 'kǎo' },
        { word: '辣', translation: 'spicy', pronunciation: 'là' },
        { word: '酸', translation: 'sour', pronunciation: 'suān' },
        { word: '甜', translation: 'sweet', pronunciation: 'tián' },
        { word: '咸', translation: 'salty', pronunciation: 'xián' }
      ],
      grammarPoints: [
        'The structure 最有名的是... (zuì yǒu míng de shì...) for "the most famous is..."',
        'The structure 以...为主 (yǐ...wéi zhǔ) meaning "mainly/primarily..."',
        'The structure 不仅...而且... (bù jǐn...ér qiě...) meaning "not only...but also..."',
        'The structure 尤其是 (yóu qí shì) meaning "especially"',
        'The structure 据说 (jù shuō) meaning "it is said that..."'
      ],
      culturalNote: "Chinese cuisine is incredibly diverse, reflecting China's vast geography and history. The concept of 'Chinese food' abroad often represents only a small fraction of authentic Chinese cooking. Food in China is not just about sustenance but carries deep cultural significance, with certain dishes being essential for specific festivals and life events. Chinese dining emphasizes balance in flavors, textures, and nutritional properties, following principles like the balance of yin and yang. Regional cuisines developed based on local ingredients, climate, and cultural preferences, resulting in distinct cooking styles across the country.",
      dialogue: [
        { speaker: '外国朋友 (Wàiguó péngyou)', text: '中国有哪些主要的菜系？', translation: 'What are the main cuisine types in China?' },
        { speaker: '中国朋友 (Zhōngguó péngyou)', text: '中国有八大菜系，最有名的是川菜、粤菜、鲁菜和苏菜。', translation: 'China has eight major cuisine types. The most famous are Sichuan, Cantonese, Shandong, and Jiangsu cuisines.' },
        { speaker: '外国朋友 (Wàiguó péngyou)', text: '它们有什么特点？', translation: 'What are their characteristics?' },
        { speaker: '中国朋友 (Zhōngguó péngyou)', text: '川菜以辣为主，很有特色。粤菜清淡鲜美，注重食材的原味。', translation: 'Sichuan cuisine is mainly spicy and very distinctive. Cantonese cuisine is light and fresh, emphasizing the original flavor of ingredients.' },
        { speaker: '中国朋友 (Zhōngguó péngyou)', text: '鲁菜口味咸香，擅长烹饪海鲜和汤类。苏菜精致美观，甜味较重。', translation: 'Shandong cuisine is salty and fragrant, specializing in seafood and soups. Jiangsu cuisine is delicate and beautiful, with stronger sweet flavors.' },
        { speaker: '外国朋友 (Wàiguó péngyou)', text: '有什么著名的菜你推荐我尝试？', translation: 'What famous dishes do you recommend I try?' },
        { speaker: '中国朋友 (Zhōngguó péngyou)', text: '川菜中的麻婆豆腐和宫保鸡丁，粤菜中的点心和烧鹅都很有名。', translation: 'Mapo tofu and Kung Pao chicken from Sichuan cuisine, dim sum and roast goose from Cantonese cuisine are all very famous.' },
        { speaker: '中国朋友 (Zhōngguó péngyou)', text: '北京烤鸭也是必尝的美食，虽然它不属于八大菜系。', translation: 'Peking duck is also a must-try delicacy, although it doesn\'t belong to the eight major cuisine types.' },
        { speaker: '外国朋友 (Wàiguó péngyou)', text: '听起来都很美味！我想尝试火锅，那是哪个菜系的？', translation: 'They all sound delicious! I want to try hot pot. Which cuisine type is that from?' },
        { speaker: '中国朋友 (Zhōngguó péngyou)', text: '火锅最初来自四川，是川菜的代表。现在全国各地都有不同风格的火锅。', translation: 'Hot pot originally came from Sichuan and is representative of Sichuan cuisine. Now there are different styles of hot pot throughout the country.' }
      ],
      exercises: [
        {
          id: 'zh-ex6-3-1',
          type: 'multipleChoice',
          question: 'According to the dialogue, which cuisine is known for being spicy?',
          options: ['粤菜', '川菜', '鲁菜', '苏菜'],
          correctAnswer: '川菜',
          explanation: 'According to the dialogue, Sichuan cuisine (川菜) is mainly spicy and very distinctive.'
        },
        {
          id: 'zh-ex6-3-2',
          type: 'matching',
          question: 'Match the Chinese cuisine types with their characteristics',
          pairs: [
            { left: '川菜', right: 'spicy' },
            { left: '粤菜', right: 'light and fresh' },
            { left: '鲁菜', right: 'salty and good with seafood' },
            { left: '苏菜', right: 'delicate and sweet' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex6-3-3',
          type: 'translation',
          question: 'Translate to Chinese: "Peking duck is a famous Beijing dish"',
          sourceText: 'Peking duck is a famous Beijing dish',
          targetLanguage: 'zh',
          correctAnswer: '北京烤鸭是著名的北京菜',
          hints: ['北京烤鸭 is "Peking duck"', '著名 means "famous"'],
          explanation: '北京烤鸭是著名的北京菜 (běi jīng kǎo yā shì zhù míng de běi jīng cài) correctly identifies this famous dish from Beijing.'
        },
        {
          id: 'zh-ex6-3-4',
          type: 'speaking',
          question: 'Practice saying: "I want to try Sichuan hot pot"',
          correctAnswer: '我想尝试四川火锅',
          explanation: 'This sentence expresses your desire to try a specific regional dish.'
        },
        {
          id: 'zh-ex6-3-5',
          type: 'writing',
          question: 'Write a paragraph describing a Chinese cuisine type and its characteristics',
          correctAnswer: '粤菜是中国八大菜系之一，源于广东省。粤菜的特点是清淡、鲜美，注重食材的原味。粤菜的烹饪方法多样，包括蒸、炒、煎等。著名的粤菜有点心、烧鹅和白切鸡。粤菜在国际上很受欢迎，尤其是在唐人街。',
          explanation: 'Excellent! You\'ve provided a comprehensive description of Cantonese cuisine, including its origin, characteristics, cooking methods, and famous dishes.'
        }
      ]
    },
    {
      id: 'zh-6-4',
      title: '茶馆文化 Tea House Culture',
      description: 'Explore Chinese tea culture and tea house etiquette',
      duration: 32,
      type: 'lesson',
      status: 'locked',
      completionReward: 270,
      aiIntroduction: "太好了！Tea is much more than just a beverage in China—it's a cultural institution with thousands of years of history. Today we'll explore Chinese tea culture, tea house etiquette, and the language of tea appreciation. This knowledge will help you participate in an important aspect of Chinese social and cultural life!",
      keyPoints: [
        'Tea house vocabulary and settings',
        'Types of Chinese tea and their characteristics',
        'Tea ceremony basics and terminology',
        'Tea house etiquette and customs',
        'Cultural significance of tea in Chinese society'
      ],
      vocabulary: [
        { word: '茶馆', translation: 'tea house', pronunciation: 'chá guǎn' },
        { word: '茶', translation: 'tea', pronunciation: 'chá' },
        { word: '茶叶', translation: 'tea leaves', pronunciation: 'chá yè' },
        { word: '绿茶', translation: 'green tea', pronunciation: 'lǜ chá' },
        { word: '红茶', translation: 'black tea', pronunciation: 'hóng chá' },
        { word: '乌龙茶', translation: 'oolong tea', pronunciation: 'wū lóng chá' },
        { word: '普洱茶', translation: 'pu\'er tea', pronunciation: 'pǔ ěr chá' },
        { word: '花茶', translation: 'flower tea', pronunciation: 'huā chá' },
        { word: '茉莉花茶', translation: 'jasmine tea', pronunciation: 'mò li huā chá' },
        { word: '茶壶', translation: 'teapot', pronunciation: 'chá hú' },
        { word: '茶杯', translation: 'teacup', pronunciation: 'chá bēi' },
        { word: '茶艺', translation: 'tea ceremony', pronunciation: 'chá yì' },
        { word: '泡茶', translation: 'to brew tea', pronunciation: 'pào chá' },
        { word: '品茶', translation: 'to taste/appreciate tea', pronunciation: 'pǐn chá' },
        { word: '功夫茶', translation: 'kung fu tea (traditional brewing method)', pronunciation: 'gōng fu chá' },
        { word: '茶点', translation: 'tea snacks', pronunciation: 'chá diǎn' },
        { word: '香', translation: 'fragrant', pronunciation: 'xiāng' },
        { word: '苦', translation: 'bitter', pronunciation: 'kǔ' },
        { word: '甘', translation: 'sweet aftertaste', pronunciation: 'gān' }
      ],
      grammarPoints: [
        'Using 要 (yào) to order: 我要一壶龙井茶 (I want a pot of Longjing tea)',
        'Measure words: 一杯 (yī bēi) for cup of tea, 一壶 (yī hú) for pot of tea',
        'The structure 先...然后... (xiān...rán hòu...) for sequential actions',
        'The structure 越...越... (yuè...yuè...) for "the more...the more..."',
        'The structure 一边...一边... (yī biān...yī biān...) for simultaneous actions'
      ],
      culturalNote: "Tea culture in China dates back thousands of years and is deeply integrated into daily life and philosophy. Different regions have their preferred tea varieties, brewing methods, and tea house customs. In traditional tea houses, customers often spend hours chatting, playing games like mahjong, or simply enjoying the atmosphere. The Chinese tea ceremony emphasizes the harmony between humans and nature, with precise steps that highlight the tea's aroma, color, and taste. The saying '茶禅一味' (chá chán yī wèi) reflects how tea culture and Zen Buddhism are intertwined, both emphasizing mindfulness and appreciation of the moment.",
      dialogue: [
        { speaker: '顾客 (Gù kè)', text: '你好，请问有什么茶推荐？', translation: 'Hello, what tea would you recommend?' },
        { speaker: '茶馆老板 (Chá guǎn lǎo bǎn)', text: '您好！我们有龙井、铁观音、普洱和茉莉花茶。您喜欢什么口味？', translation: 'Hello! We have Longjing, Tieguanyin, Pu\'er, and jasmine tea. What flavor do you prefer?' },
        { speaker: '顾客 (Gù kè)', text: '我喜欢清淡一点的。', translation: 'I prefer something light.' },
        { speaker: '茶馆老板 (Chá guǎn lǎo bǎn)', text: '那我推荐龙井，它是绿茶，清香爽口。', translation: 'Then I recommend Longjing. It\'s a green tea, fresh and refreshing.' },
        { speaker: '顾客 (Gù kè)', text: '好，请给我一壶龙井茶。', translation: 'Good, please give me a pot of Longjing tea.' },
        { speaker: '茶馆老板 (Chá guǎn lǎo bǎn)', text: '好的。您要点些茶点吗？我们有杏仁饼和绿豆糕。', translation: 'Okay. Would you like some tea snacks? We have almond cookies and mung bean cakes.' },
        { speaker: '顾客 (Gù kè)', text: '来一份杏仁饼吧。请问怎么泡这种茶？', translation: 'I\'ll have some almond cookies. How do I brew this type of tea?' },
        { speaker: '茶馆老板 (Chá guǎn lǎo bǎn)', text: '先用开水烫一下茶具，然后放茶叶，水温不要太高，大约80度。', translation: 'First rinse the tea set with hot water, then add tea leaves. The water temperature shouldn\'t be too high, about 80 degrees.' },
        { speaker: '茶馆老板 (Chá guǎn lǎo bǎn)', text: '泡一分钟就可以喝了。第一泡茶叶只是唤醒，第二泡才是最好的。', translation: 'Steep for one minute and it\'s ready to drink. The first infusion just awakens the leaves; the second is the best.' },
        { speaker: '顾客 (Gù kè)', text: '明白了，谢谢您的介绍！', translation: 'I understand. Thank you for the introduction!' }
      ],
      exercises: [
        {
          id: 'zh-ex6-4-1',
          type: 'multipleChoice',
          question: 'According to the dialogue, which tea is recommended for someone who prefers a light taste?',
          options: ['普洱茶', '龙井', '铁观音', '茉莉花茶'],
          correctAnswer: '龙井',
          explanation: 'According to the dialogue, Longjing (龙井) is recommended as a green tea that is fresh and refreshing for someone who prefers a light taste.'
        },
        {
          id: 'zh-ex6-4-2',
          type: 'matching',
          question: 'Match the Chinese tea terms with their English meanings',
          pairs: [
            { left: '绿茶', right: 'green tea' },
            { left: '红茶', right: 'black tea' },
            { left: '乌龙茶', right: 'oolong tea' },
            { left: '茶艺', right: 'tea ceremony' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex6-4-3',
          type: 'translation',
          question: 'Translate to Chinese: "I would like a pot of jasmine tea"',
          sourceText: 'I would like a pot of jasmine tea',
          targetLanguage: 'zh',
          correctAnswer: '我要一壶茉莉花茶',
          hints: ['Use 要 for "would like"', '壶 is the measure word for pots'],
          explanation: '我要一壶茉莉花茶 (wǒ yào yī hú mò li huā chá) correctly uses the measure word 壶 for a pot of tea.'
        },
        {
          id: 'zh-ex6-4-4',
          type: 'ordering',
          question: 'Put these tea brewing steps in the correct order',
          items: ['放茶叶', '倒入热水', '烫茶具', '品茶'],
          correctOrder: ['烫茶具', '放茶叶', '倒入热水', '品茶'],
          correctAnswer: '烫茶具 放茶叶 倒入热水 品茶',
          explanation: 'The correct order for brewing tea is: rinse tea set → add tea leaves → pour hot water → taste the tea.'
        },
        {
          id: 'zh-ex6-4-5',
          type: 'speaking',
          question: 'Practice saying: "This tea is fragrant and has a sweet aftertaste"',
          correctAnswer: '这个茶很香，有甘味',
          explanation: 'This sentence uses appropriate tea tasting vocabulary to describe the tea\'s qualities.'
        }
      ]
    },
    {
      id: 'zh-6-5',
      title: '中国饮食礼仪 Chinese Dining Etiquette',
      description: 'Master proper dining etiquette and customs in Chinese culture',
      duration: 35,
      type: 'lesson',
      status: 'locked',
      completionReward: 300,
      aiIntroduction: "很棒！Understanding Chinese dining etiquette is essential for successful social interactions. Today we'll explore proper table manners, seating customs, and the social aspects of Chinese meals. These cultural insights will help you navigate dining situations with confidence and show respect for Chinese traditions!",
      keyPoints: [
        'Table manners and proper dining behavior',
        'Seating arrangements and their significance',
        'Serving and eating customs',
        'Host and guest responsibilities',
        'Social aspects of Chinese meals'
      ],
      vocabulary: [
        { word: '礼仪', translation: 'etiquette', pronunciation: 'lǐ yí' },
        { word: '座位', translation: 'seat', pronunciation: 'zuò wèi' },
        { word: '主人', translation: 'host', pronunciation: 'zhǔ rén' },
        { word: '客人', translation: 'guest', pronunciation: 'kè rén' },
        { word: '敬酒', translation: 'to toast/propose a toast', pronunciation: 'jìng jiǔ' },
        { word: '干杯', translation: 'cheers', pronunciation: 'gān bēi' },
        { word: '随意', translation: 'casual/as you please', pronunciation: 'suí yì' },
        { word: '公筷', translation: 'serving chopsticks', pronunciation: 'gōng kuài' },
        { word: '轮流', translation: 'to take turns', pronunciation: 'lún liú' },
        { word: '谦让', translation: 'to be modest/yield to others', pronunciation: 'qiān ràng' },
        { word: '夹菜', translation: 'to pick up food with chopsticks', pronunciation: 'jiā cài' },
        { word: '倒茶', translation: 'to pour tea', pronunciation: 'dào chá' },
        { word: '添饭', translation: 'to add more rice', pronunciation: 'tiān fàn' },
        { word: '剩菜', translation: 'leftover food', pronunciation: 'shèng cài' },
        { word: '客气', translation: 'polite/courteous', pronunciation: 'kè qi' },
        { word: '敬茶', translation: 'to serve tea respectfully', pronunciation: 'jìng chá' },
        { word: '长辈', translation: 'elder/senior', pronunciation: 'zhǎng bèi' },
        { word: '晚辈', translation: 'younger generation', pronunciation: 'wǎn bèi' }
      ],
      grammarPoints: [
        'The structure 应该 (yīng gāi) for expressing what one should do',
        'The structure 不应该 (bù yīng gāi) for expressing what one should not do',
        'The structure 可以 (kě yǐ) for expressing what is permissible',
        'The structure 不可以 (bù kě yǐ) for expressing what is not permissible',
        'The structure 最好 (zuì hǎo) for giving recommendations'
      ],
      culturalNote: "Chinese dining etiquette reflects important cultural values like respect for elders, harmony, and group cohesion. The most honored seat is typically facing the entrance or facing east, often reserved for the eldest or most distinguished guest. Serving others before yourself is considered polite, and it's common to place choice morsels on others' plates as a sign of consideration. Making appreciative comments about the food shows respect to the host and chef. While emptying your plate shows appreciation for the food, leaving a small amount at the end of the meal indicates that the host provided more than enough food. Chopstick etiquette is particularly important - never stick chopsticks vertically in rice (resembles funeral incense) or tap them on bowls (resembles begging).",
      dialogue: [
        { speaker: '王先生 (Wáng xiānsheng)', text: '欢迎大家来我家吃饭！请坐，请坐。', translation: 'Welcome everyone to my home for dinner! Please sit, please sit.' },
        { speaker: '王先生 (Wáng xiānsheng)', text: '李教授，您请坐这里，这是主位。', translation: 'Professor Li, please sit here. This is the seat of honor.' },
        { speaker: '李教授 (Lǐ jiàoshòu)', text: '哪里，哪里，我不应该坐主位。', translation: 'No, no, I shouldn\'t sit in the seat of honor.' },
        { speaker: '王先生 (Wáng xiānsheng)', text: '您是我们的贵客，请不要客气。', translation: 'You are our honored guest, please don\'t be modest.' },
        { speaker: '王先生 (Wáng xiānsheng)', text: '菜马上就好。大家先喝点茶。', translation: 'The food will be ready soon. Everyone please have some tea first.' },
        { speaker: '张小姐 (Zhāng xiǎojiě)', text: '王先生，在中国吃饭有什么特别的礼仪吗？', translation: 'Mr. Wang, are there any special dining etiquettes in China?' },
        { speaker: '王先生 (Wáng xiānsheng)', text: '有几点需要注意：用公筷夹菜，不要把筷子插在饭里，吃饭时不要发出声音。', translation: 'There are several points to note: use serving chopsticks to take food, don\'t stick chopsticks vertically in rice, and don\'t make noise while eating.' },
        { speaker: '王先生 (Wáng xiānsheng)', text: '最重要的是尊重长辈，让长辈先吃。也可以给别人夹菜，表示关心。', translation: 'Most importantly, respect elders and let them eat first. You can also serve food to others to show care.' },
        { speaker: '张小姐 (Zhāng xiǎojiě)', text: '明白了。敬酒有什么规矩吗？', translation: 'I understand. Are there any rules for toasting?' },
        { speaker: '王先生 (Wáng xiānsheng)', text: '敬长辈时，酒杯要低于长辈的杯子，表示尊敬。', translation: 'When toasting elders, your glass should be lower than theirs to show respect.' }
      ],
      exercises: [
        {
          id: 'zh-ex6-5-1',
          type: 'multipleChoice',
          question: 'According to Chinese dining etiquette, where should the most honored guest sit?',
          options: ['靠近门的位置', '主位', '任何位置', '厨房旁边'],
          correctAnswer: '主位',
          explanation: 'According to the dialogue, the most honored guest should sit in the seat of honor (主位, zhǔ wèi).'
        },
        {
          id: 'zh-ex6-5-2',
          type: 'matching',
          question: 'Match the Chinese etiquette terms with their English meanings',
          pairs: [
            { left: '敬酒', right: 'to toast' },
            { left: '公筷', right: 'serving chopsticks' },
            { left: '谦让', right: 'to be modest/yield to others' },
            { left: '长辈', right: 'elder/senior' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex6-5-3',
          type: 'translation',
          question: 'Translate to Chinese: "You should use serving chopsticks to take food"',
          sourceText: 'You should use serving chopsticks to take food',
          targetLanguage: 'zh',
          correctAnswer: '你应该用公筷夹菜',
          hints: ['Use 应该 for "should"', '公筷 means "serving chopsticks"'],
          explanation: '你应该用公筷夹菜 (nǐ yīng gāi yòng gōng kuài jiā cài) correctly expresses a dining etiquette rule.'
        },
        {
          id: 'zh-ex6-5-4',
          type: 'fillBlank',
          question: 'Complete: "敬长辈时，酒杯要_____长辈的杯子，表示尊敬。" (When toasting elders, your glass should be lower than theirs to show respect.)',
          options: ['高于', '低于', '等于', '碰到'],
          correctAnswer: '低于',
          explanation: '低于 (dī yú) means "lower than" and is the correct term for describing the proper position of your glass when toasting elders.'
        },
        {
          id: 'zh-ex6-5-5',
          type: 'writing',
          question: 'Write a paragraph describing at least three important Chinese dining etiquette rules',
          correctAnswer: '在中国餐桌上有几个重要的礼仪规则。首先，应该尊重长辈，让他们先吃，先喝。其次，不应该把筷子插在饭里，因为这样像祭祀用的香。第三，可以给别人夹菜表示友好，但最好用公筷。最后，吃饭时不要发出声音，这被认为是不礼貌的。',
          explanation: 'Excellent! You\'ve described several important Chinese dining etiquette rules clearly and accurately.'
        }
      ]
    },
    {
      id: 'zh-6-6',
      title: '实用对话：在餐馆 Practical Dialogue: At the Restaurant',
      description: 'Put everything together in a comprehensive restaurant scenario',
      duration: 40,
      type: 'practice',
      status: 'locked',
      completionReward: 350,
      aiIntroduction: "恭喜你！You've learned so much about Chinese dining culture! Now let's put everything together in a realistic restaurant scenario. This comprehensive practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to confidently navigate Chinese restaurants and enjoy authentic culinary experiences!",
      keyPoints: [
        'Integrating restaurant vocabulary in natural conversation',
        'Applying ordering phrases and etiquette in context',
        'Navigating a complete restaurant experience from entry to payment',
        'Handling special requests and potential issues',
        'Demonstrating cultural awareness in dining situations'
      ],
      vocabulary: [
        { word: '预订', translation: 'to reserve', pronunciation: 'yù dìng' },
        { word: '包间', translation: 'private room', pronunciation: 'bāo jiān' },
        { word: '招牌菜', translation: 'signature dish', pronunciation: 'zhāo pái cài' },
        { word: '套餐', translation: 'set meal', pronunciation: 'tào cān' },
        { word: '推荐', translation: 'to recommend', pronunciation: 'tuī jiàn' },
        { word: '口味', translation: 'taste/flavor', pronunciation: 'kǒu wèi' },
        { word: '食物过敏', translation: 'food allergy', pronunciation: 'shí wù guò mǐn' },
        { word: '忌口', translation: 'dietary restriction', pronunciation: 'jì kǒu' },
        { word: '加菜', translation: 'to order additional dishes', pronunciation: 'jiā cài' },
        { word: '上菜', translation: 'to serve dishes', pronunciation: 'shàng cài' },
        { word: '慢用', translation: 'enjoy your meal', pronunciation: 'màn yòng' },
        { word: '买单', translation: 'to ask for the bill', pronunciation: 'mǎi dān' },
        { word: '付款', translation: 'to pay', pronunciation: 'fù kuǎn' },
        { word: '小费', translation: 'tip', pronunciation: 'xiǎo fèi' },
        { word: '刷卡', translation: 'to pay by card', pronunciation: 'shuā kǎ' },
        { word: '微信支付', translation: 'WeChat Pay', pronunciation: 'wēi xìn zhī fù' },
        { word: '支付宝', translation: 'Alipay', pronunciation: 'zhī fù bǎo' }
      ],
      grammarPoints: [
        'Review of polite expressions using 请 (qǐng)',
        'Review of using 要 (yào) for ordering',
        'Review of measure words for food and drinks',
        'The structure 能...吗？ (néng...ma?) for making requests',
        'The structure 麻烦你 (má fan nǐ) for polite requests'
      ],
      culturalNote: "A complete Chinese restaurant experience involves several stages, each with its own etiquette. Reservations are recommended for popular restaurants, especially during holidays. In authentic Chinese restaurants, it's common to be proactive in calling for service rather than waiting for servers to check on you. Tipping is not traditionally expected in mainland China, though it's becoming more common in upscale establishments in major cities. Mobile payment methods like WeChat Pay and Alipay are now ubiquitous in China, even in small restaurants. When dining with Chinese hosts, they will typically insist on paying the bill as a matter of hospitality and 'face' (面子, miàn zi).",
      dialogue: [
        { speaker: '服务员 (Fú wù yuán)', text: '您好，欢迎光临！几位？', translation: 'Hello, welcome! How many people?' },
        { speaker: '李先生 (Lǐ xiānsheng)', text: '你好，我们预订了六点的位子，四个人，姓李。', translation: 'Hello, we reserved a table for four at 6 o\'clock, under the name Li.' },
        { speaker: '服务员 (Fú wù yuán)', text: '李先生，您好！您预订的包间已经准备好了，请跟我来。', translation: 'Hello, Mr. Li! Your reserved private room is ready. Please follow me.' },
        { speaker: '服务员 (Fú wù yuán)', text: '这是菜单，请慢慢看。我们的招牌菜是北京烤鸭和宫保鸡丁。', translation: 'Here\'s the menu, please take your time. Our signature dishes are Peking duck and Kung Pao chicken.' },
        { speaker: '李先生 (Lǐ xiānsheng)', text: '谢谢。我们要一只北京烤鸭，一份宫保鸡丁，一份鱼香肉丝和一份青菜。', translation: 'Thank you. We\'d like one Peking duck, one Kung Pao chicken, one Yu-Xiang shredded pork, and one green vegetable dish.' },
        { speaker: '王女士 (Wáng nǚshì)', text: '服务员，我对海鲜过敏，鱼香肉丝里有海鲜吗？', translation: 'Waiter, I\'m allergic to seafood. Does the Yu-Xiang shredded pork contain seafood?' },
        { speaker: '服务员 (Fú wù yuán)', text: '没有，这道菜只有猪肉和蔬菜。您还需要什么饮料吗？', translation: 'No, this dish only contains pork and vegetables. Would you like any drinks?' },
        { speaker: '李先生 (Lǐ xiānsheng)', text: '请给我们一壶茉莉花茶和四杯温水。', translation: 'Please give us a pot of jasmine tea and four cups of warm water.' },
        { speaker: '服务员 (Fú wù yuán)', text: '好的，请稍等。', translation: 'Okay, please wait a moment.' },
        { speaker: '(一小时后 / One hour later)', text: '', translation: '' },
        { speaker: '李先生 (Lǐ xiānsheng)', text: '服务员，请买单。', translation: 'Waiter, please bring the bill.' },
        { speaker: '服务员 (Fú wù yuán)', text: '好的，一共是568元。您要刷卡还是微信支付？', translation: 'Okay, the total is 568 yuan. Would you like to pay by card or WeChat Pay?' },
        { speaker: '李先生 (Lǐ xiānsheng)', text: '微信支付。', translation: 'WeChat Pay.' },
        { speaker: '服务员 (Fú wù yuán)', text: '好的，这是二维码，请扫一下。', translation: 'Okay, here\'s the QR code. Please scan it.' },
        { speaker: '李先生 (Lǐ xiānsheng)', text: '已经付款了。谢谢！', translation: 'Payment completed. Thank you!' },
        { speaker: '服务员 (Fú wù yuán)', text: '谢谢惠顾，欢迎下次再来！', translation: 'Thank you for your patronage. Welcome to come again!' }
      ],
      exercises: [
        {
          id: 'zh-ex6-6-1',
          type: 'ordering',
          question: 'Put these restaurant interactions in the correct sequence',
          items: ['点菜', '预订', '付款', '上菜'],
          correctOrder: ['预订', '点菜', '上菜', '付款'],
          correctAnswer: '预订 点菜 上菜 付款',
          explanation: 'The correct sequence of restaurant interactions is: making a reservation → ordering food → serving the dishes → paying the bill.'
        },
        {
          id: 'zh-ex6-6-2',
          type: 'multipleChoice',
          question: 'How do you ask for the bill in a Chinese restaurant?',
          options: ['账单在哪里？', '我要付钱', '请买单', '给我账单'],
          correctAnswer: '请买单',
          explanation: '请买单 (qǐng mǎi dān) is the standard way to ask for the bill in a Chinese restaurant.'
        },
        {
          id: 'zh-ex6-6-3',
          type: 'translation',
          question: 'Translate to Chinese: "I\'m allergic to peanuts, does this dish contain peanuts?"',
          sourceText: 'I\'m allergic to peanuts, does this dish contain peanuts?',
          targetLanguage: 'zh',
          correctAnswer: '我对花生过敏，这个菜里有花生吗？',
          hints: ['Use 对...过敏 for "allergic to"', '花生 means "peanuts"'],
          explanation: '我对花生过敏，这个菜里有花生吗？correctly expresses a food allergy concern in a restaurant setting.'
        },
        {
          id: 'zh-ex6-6-4',
          type: 'speaking',
          question: 'Practice saying: "We would like a pot of tea and four glasses of water"',
          correctAnswer: '我们要一壶茶和四杯水',
          explanation: 'This sentence correctly uses measure words (壶 for pot and 杯 for glass) and the verb 要 for ordering.'
        },
        {
          id: 'zh-ex6-6-5',
          type: 'writing',
          question: 'Write a complete dialogue between you and a server when ordering food in a restaurant',
          correctAnswer: '服务员：您好，请问要点什么？\n我：你们有什么推荐的菜？\n服务员：我们的宫保鸡丁和水煮鱼很受欢迎。\n我：好，那我要一份宫保鸡丁，不要太辣，还有一碗米饭和一杯茶。\n服务员：好的，稍等片刻。\n我：请问，洗手间在哪里？\n服务员：在右边走到底。\n我：谢谢！',
          explanation: 'Excellent! You\'ve created a natural dialogue that includes ordering, asking for recommendations, making special requests, and asking about facilities.'
        }
      ]
    }
  ]
};

export { chapterSix, type Chapter, type Exercise, type Lesson };
