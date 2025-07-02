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
  
  const chapterFourteen: Chapter = {
    id: 'zh-beginner-14',
    title: '餐馆用餐 Dining Out',
    description: 'Master essential vocabulary and expressions for restaurant experiences in China',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 210, // 3.5 hours total
    difficulty: 'A2',
    culturalTheme: 'Chinese Dining Culture and Restaurant Etiquette',
    objectives: [
      'Learn essential restaurant vocabulary and dining expressions',
      'Master ordering food and drinks in Chinese',
      'Understand Chinese menu organization and dish types',
      'Navigate restaurant interactions with confidence',
      'Appreciate Chinese dining customs and etiquette'
    ],
    totalXP: 1500,
    lessons: [
      {
        id: 'zh-14-1',
        title: '餐馆基础词汇 Restaurant Basics',
        description: 'Learn essential vocabulary for restaurant settings and interactions',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！Food is central to Chinese culture, and dining out is a key social activity. Today we'll learn essential vocabulary for navigating Chinese restaurants. From finding a table to understanding menu categories, you'll master the basics of restaurant interactions in Chinese!",
        keyPoints: [
          'Restaurant and dining establishment vocabulary',
          'Basic restaurant interactions and greetings',
          'Types of Chinese dining venues',
          'Table settings and dining equipment',
          'Initial restaurant etiquette'
        ],
        vocabulary: [
          { word: '餐馆', translation: 'restaurant', pronunciation: 'cān guǎn' },
          { word: '饭店', translation: 'restaurant/hotel', pronunciation: 'fàn diàn' },
          { word: '菜馆', translation: 'restaurant (specifically for food)', pronunciation: 'cài guǎn' },
          { word: '小吃店', translation: 'snack shop', pronunciation: 'xiǎo chī diàn' },
          { word: '火锅店', translation: 'hot pot restaurant', pronunciation: 'huǒ guō diàn' },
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
          'The structure 有没有 (yǒu méi yǒu) for asking about availability',
          'The measure word 位 (wèi) for counting people',
          'The measure word 张 (zhāng) for flat objects like tables',
          'The structure 请问 (qǐng wèn) for polite inquiries',
          'The structure 想要 (xiǎng yào) for expressing desires'
        ],
        culturalNote: "Chinese restaurants often have round tables with a lazy Susan (转盘, zhuàn pán) in the center for sharing dishes. Unlike in Western dining where each person orders their own dish, Chinese meals are typically shared family-style. Reservations are recommended for popular restaurants, especially during weekends and holidays. In traditional Chinese restaurants, you may need to be proactive in calling the server's attention, often by raising your hand and saying '服务员' (fú wù yuán). Tea is commonly served throughout the meal at no extra charge. Chinese dining emphasizes balance in flavors, textures, and nutritional properties, following principles like the balance of yin and yang.",
        dialogue: [
          { speaker: '顾客 (Gù kè)', text: '你好！请问有位子吗？', translation: 'Hello! Do you have any seats available?' },
          { speaker: '服务员 (Fú wù yuán)', text: '您好！几位？', translation: 'Hello! How many people?' },
          { speaker: '顾客 (Gù kè)', text: '四位。', translation: 'Four people.' },
          { speaker: '服务员 (Fú wù yuán)', text: '有的，请跟我来。这是菜单，请慢慢看。', translation: 'Yes, please follow me. Here\'s the menu, please take your time.' },
          { speaker: '顾客 (Gù kè)', text: '谢谢。请问有什么推荐的菜？', translation: 'Thank you. What dishes do you recommend?' },
          { speaker: '服务员 (Fú wù yuán)', text: '我们的招牌菜是北京烤鸭和宫保鸡丁。', translation: 'Our signature dishes are Peking duck and Kung Pao chicken.' },
          { speaker: '顾客 (Gù kè)', text: '好的，我们要一份北京烤鸭。请再给我们拿四双筷子和四个碗。', translation: 'Good, we\'ll have one Peking duck. Please also bring us four pairs of chopsticks and four bowls.' },
          { speaker: '服务员 (Fú wù yuán)', text: '好的，马上给您拿。您还需要什么饮料吗？', translation: 'Certainly, I\'ll bring them right away. Would you like any drinks?' },
          { speaker: '顾客 (Gù kè)', text: '要一壶茶和四杯水，谢谢。', translation: 'A pot of tea and four glasses of water, thank you.' }
        ],
        exercises: [
          {
            id: 'zh-ex14-1-1',
            type: 'multipleChoice',
            question: 'How do you ask "Do you have any seats available?" in Chinese?',
            options: ['有桌子吗？', '有位子吗？', '有没有地方？', '可以坐吗？'],
            correctAnswer: '有位子吗？',
            explanation: '有位子吗？(yǒu wèi zi ma) is the standard way to ask if there are seats available in a restaurant.'
          },
          {
            id: 'zh-ex14-1-2',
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
            id: 'zh-ex14-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "A table for six people, please"',
            sourceText: 'A table for six people, please',
            targetLanguage: 'zh',
            correctAnswer: '请给我们六位的桌子',
            hints: ['Use 请 for "please"', '位 is the measure word for people'],
            explanation: '请给我们六位的桌子 uses the measure word 位 (wèi) for counting people and makes a polite request'
          },
          {
            id: 'zh-ex14-1-4',
            type: 'speaking',
            question: 'Practice saying: "What dishes do you recommend?"',
            correctAnswer: '你们有什么推荐的菜？',
            explanation: 'This question asks for menu recommendations using 推荐 (tuī jiàn) for "recommend"'
          },
          {
            id: 'zh-ex14-1-5',
            type: 'fillBlank',
            question: 'Complete: "请再给我们拿四_____筷子和四_____碗。" (Please also bring us four pairs of chopsticks and four bowls.)',
            options: ['个', '把', '双', '只'],
            correctAnswer: ['双', '个'],
            explanation: '双 (shuāng) is the measure word for pairs of items like chopsticks, and 个 (gè) is a general measure word used for bowls'
          }
        ]
      },
      {
        id: 'zh-14-2',
        title: '点菜技巧 Ordering Food',
        description: 'Master the language of ordering food and drinks in Chinese restaurants',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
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
          { word: '小份', translation: 'small portion', pronunciation: 'xiǎo fèn' },
          { word: '大份', translation: 'large portion', pronunciation: 'dà fèn' },
          { word: '辣', translation: 'spicy', pronunciation: 'là' },
          { word: '不要太辣', translation: 'not too spicy', pronunciation: 'bú yào tài là' },
          { word: '甜', translation: 'sweet', pronunciation: 'tián' },
          { word: '咸', translation: 'salty', pronunciation: 'xián' },
          { word: '素食', translation: 'vegetarian food', pronunciation: 'sù shí' },
          { word: '过敏', translation: 'allergic', pronunciation: 'guò mǐn' },
          { word: '推荐', translation: 'to recommend', pronunciation: 'tuī jiàn' }
        ],
        grammarPoints: [
          'Using 要 (yào) to order: 我要一碗米饭 (wǒ yào yī wǎn mǐ fàn)',
          'Measure words for food: 一碗 (yī wǎn), 一盘 (yī pán), 一份 (yī fèn)',
          'The structure 不要 (bú yào) for negation in orders',
          'The question structure 有没有 (yǒu méi yǒu) for asking about availability',
          'The structure 可以 (kě yǐ) for making requests'
        ],
        culturalNote: "When ordering in Chinese restaurants, it's common to order dishes for the whole table to share, rather than individual meals. A balanced Chinese meal typically includes a variety of dishes with different flavors, textures, and cooking methods. It's customary to order approximately one dish per person, plus a soup and rice. The host or eldest person often orders for the group, consulting with others about preferences. In authentic Chinese restaurants, particularly in China, you might need to be assertive to get the server's attention, as they may not check on you regularly as in Western restaurants. It's perfectly acceptable to add more dishes later if the initial order isn't enough.",
        dialogue: [
          { speaker: '服务员 (Fú wù yuán)', text: '您们准备好点菜了吗？', translation: 'Are you ready to order?' },
          { speaker: '顾客 (Gù kè)', text: '准备好了。我们要一份宫保鸡丁，一份鱼香肉丝，一份青菜，还有一份蛋花汤。', translation: 'Yes, we\'re ready. We\'d like one Kung Pao chicken, one Yu-Xiang shredded pork, one green vegetable dish, and one egg drop soup.' },
          { speaker: '服务员 (Fú wù yuán)', text: '好的。宫保鸡丁要不要辣？', translation: 'Okay. Would you like the Kung Pao chicken spicy?' },
          { speaker: '顾客 (Gù kè)', text: '不要太辣，微辣就好。', translation: 'Not too spicy, just a little spicy is fine.' },
          { speaker: '服务员 (Fú wù yuán)', text: '明白了。您们需要米饭吗？', translation: 'Understood. Do you need rice?' },
          { speaker: '顾客 (Gù kè)', text: '要两碗米饭。请问有没有素菜？我朋友是素食主义者。', translation: 'Two bowls of rice, please. Do you have any vegetarian dishes? My friend is a vegetarian.' },
          { speaker: '服务员 (Fú wù yuán)', text: '有，我们有素炒时蔬和蘑菇豆腐汤，都是纯素的。', translation: 'Yes, we have stir-fried seasonal vegetables and mushroom tofu soup, both are purely vegetarian.' },
          { speaker: '顾客 (Gù kè)', text: '那再加一份素炒时蔬。饮料我们要一壶茶和两瓶啤酒。', translation: 'Then add one stir-fried seasonal vegetables. For drinks, we\'d like a pot of tea and two bottles of beer.' },
          { speaker: '服务员 (Fú wù yuán)', text: '好的，我重复一下您的订单：宫保鸡丁，微辣；鱼香肉丝；素炒时蔬；蛋花汤；两碗米饭；一壶茶和两瓶啤酒。', translation: 'Okay, let me repeat your order: Kung Pao chicken, mildly spicy; Yu-Xiang shredded pork; stir-fried seasonal vegetables; egg drop soup; two bowls of rice; a pot of tea and two bottles of beer.' },
          { speaker: '顾客 (Gù kè)', text: '对，就是这些。', translation: 'Yes, that\'s all.' }
        ],
        exercises: [
          {
            id: 'zh-ex14-2-1',
            type: 'multipleChoice',
            question: 'How does the customer want the Kung Pao chicken prepared?',
            options: ['不辣', '微辣', '中辣', '特辣'],
            correctAnswer: '微辣',
            explanation: 'The customer says 不要太辣，微辣就好 (Not too spicy, just a little spicy is fine).'
          },
          {
            id: 'zh-ex14-2-2',
            type: 'matching',
            question: 'Match the Chinese food and drink terms with their English meanings',
            pairs: [
              { left: '米饭', right: 'rice' },
              { left: '蛋花汤', right: 'egg drop soup' },
              { left: '素食', right: 'vegetarian food' },
              { left: '啤酒', right: 'beer' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex14-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "I\'d like a bowl of noodles and a cup of tea"',
            sourceText: 'I\'d like a bowl of noodles and a cup of tea',
            targetLanguage: 'zh',
            correctAnswer: '我要一碗面和一杯茶',
            hints: ['Use 要 for "would like"', '碗 is the measure word for noodles', '杯 is the measure word for tea'],
            explanation: '我要一碗面和一杯茶 uses appropriate measure words for each item and the verb 要 for ordering'
          },
          {
            id: 'zh-ex14-2-4',
            type: 'speaking',
            question: 'Practice asking: "Do you have any vegetarian dishes?"',
            correctAnswer: '你们有素菜吗？',
            explanation: 'This question asks about the availability of vegetarian options using 素菜 (sù cài)'
          },
          {
            id: 'zh-ex14-2-5',
            type: 'fillBlank',
            question: 'Complete: "饮料我们要一_____茶和两_____啤酒。" (For drinks, we\'d like a pot of tea and two bottles of beer.)',
            options: ['杯', '壶', '瓶', '盘'],
            correctAnswer: ['壶', '瓶'],
            explanation: '壶 (hú) is the measure word for pots, and 瓶 (píng) is the measure word for bottles'
          }
        ]
      },
      {
        id: 'zh-14-3',
        title: '中国菜系 Chinese Cuisine Types',
        description: 'Learn about major Chinese regional cuisines and famous dishes',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！China has one of the world's richest culinary traditions, with distinct regional cuisines. Today we'll explore the major Chinese cuisine types, their characteristics, and famous dishes. This knowledge will enhance your dining experiences and help you appreciate the diversity of Chinese food culture!",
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
          { word: '麻辣', translation: 'numbing and spicy', pronunciation: 'má là' },
          { word: '清淡', translation: 'light/mild flavor', pronunciation: 'qīng dàn' }
        ],
        grammarPoints: [
          'The structure 以...为主 (yǐ...wéi zhǔ) meaning "mainly/primarily..."',
          'The structure 不仅...而且... (bù jǐn...ér qiě...) meaning "not only...but also..."',
          'The structure 最有名的是... (zuì yǒu míng de shì...) for "the most famous is..."',
          'The structure 尤其是 (yóu qí shì) meaning "especially"',
          'The structure 据说 (jù shuō) meaning "it is said that..."'
        ],
        culturalNote: "Chinese cuisine is incredibly diverse, reflecting China's vast geography and history. The concept of 'Chinese food' abroad often represents only a small fraction of authentic Chinese cooking. Food in China is not just about sustenance but carries deep cultural significance, with certain dishes being essential for specific festivals and life events. The 'Eight Great Cuisines' (八大菜系, bā dà cài xì) are considered the most influential regional cooking styles, though there are many more regional variations. Chinese culinary philosophy emphasizes balance in flavors, textures, and nutritional properties, following principles like the balance of yin and yang. Dining together is a central social activity, and the ability to appreciate and discuss different cuisines is considered a mark of cultural sophistication.",
        dialogue: [
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '中国菜真丰富！有哪些主要的菜系？', translation: 'Chinese cuisine is so diverse! What are the main cuisine types?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '中国有八大菜系，最有名的是川菜、粤菜、鲁菜和苏菜。', translation: 'China has eight major cuisine types. The most famous are Sichuan, Cantonese, Shandong, and Jiangsu cuisines.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '它们有什么特点？', translation: 'What are their characteristics?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '川菜以辣为主，很有特色。粤菜清淡鲜美，注重食材的原味。', translation: 'Sichuan cuisine is mainly spicy and very distinctive. Cantonese cuisine is light and fresh, emphasizing the original flavor of ingredients.' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '鲁菜口味咸香，擅长烹饪海鲜和汤类。苏菜精致美观，甜味较重。', translation: 'Shandong cuisine is salty and fragrant, specializing in seafood and soups. Jiangsu cuisine is delicate and beautiful, with stronger sweet flavors.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '有什么著名的菜你推荐我尝试？', translation: 'What famous dishes do you recommend I try?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '川菜中的麻婆豆腐和宫保鸡丁，粤菜中的点心和烧鹅都很有名。', translation: 'Mapo tofu and Kung Pao chicken from Sichuan cuisine, dim sum and roast goose from Cantonese cuisine are all very famous.' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '北京烤鸭也是必尝的美食，虽然它不属于八大菜系。', translation: 'Peking duck is also a must-try delicacy, although it doesn\'t belong to the eight major cuisine types.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '听起来都很美味！我想尝试火锅，那是哪个菜系的？', translation: 'They all sound delicious! I want to try hot pot. Which cuisine type is that from?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '火锅最初来自四川，是川菜的代表。现在全国各地都有不同风格的火锅。', translation: 'Hot pot originally came from Sichuan and is representative of Sichuan cuisine. Now there are different styles of hot pot throughout the country.' }
        ],
        exercises: [
          {
            id: 'zh-ex14-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, which cuisine is known for being spicy?',
            options: ['粤菜', '川菜', '鲁菜', '苏菜'],
            correctAnswer: '川菜',
            explanation: 'The Chinese friend says 川菜以辣为主 (Sichuan cuisine is mainly spicy).'
          },
          {
            id: 'zh-ex14-3-2',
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
            id: 'zh-ex14-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "Peking duck is a famous Beijing dish"',
            sourceText: 'Peking duck is a famous Beijing dish',
            targetLanguage: 'zh',
            correctAnswer: '北京烤鸭是著名的北京菜',
            hints: ['北京烤鸭 is "Peking duck"', '著名 means "famous"'],
            explanation: '北京烤鸭是著名的北京菜 correctly identifies this famous dish from Beijing'
          },
          {
            id: 'zh-ex14-3-4',
            type: 'speaking',
            question: 'Practice saying: "I want to try Sichuan hot pot"',
            correctAnswer: '我想尝试四川火锅',
            explanation: 'This sentence expresses your desire to try a specific regional dish'
          },
          {
            id: 'zh-ex14-3-5',
            type: 'writing',
            question: 'Write a paragraph describing a Chinese cuisine type and its characteristics',
            correctAnswer: '粤菜是中国八大菜系之一，源于广东省。粤菜的特点是清淡、鲜美，注重食材的原味。粤菜的烹饪方法多样，包括蒸、炒、煎等。著名的粤菜有点心、烧鹅和白切鸡。粤菜在国际上很受欢迎，尤其是在唐人街。',
            explanation: 'Excellent! You\'ve provided a comprehensive description of Cantonese cuisine, including its origin, characteristics, cooking methods, and famous dishes.'
          }
        ]
      },
      {
        id: 'zh-14-4',
        title: '点菜与特殊要求 Ordering and Special Requests',
        description: 'Learn to order food and make special dietary requests',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 270,
        aiIntroduction: "很棒！Being able to order exactly what you want and communicate special dietary needs is essential for a satisfying dining experience. Today we'll learn how to order food, make special requests, and handle dietary restrictions in Chinese restaurants. These skills will help you customize your dining experience to your preferences and needs!",
        keyPoints: [
          'Advanced ordering techniques',
          'Communicating dietary restrictions',
          'Making special requests about preparation',
          'Asking about ingredients and allergens',
          'Modifying standard menu items'
        ],
        vocabulary: [
          { word: '特殊要求', translation: 'special request', pronunciation: 'tè shū yāo qiú' },
          { word: '食物过敏', translation: 'food allergy', pronunciation: 'shí wù guò mǐn' },
          { word: '过敏原', translation: 'allergen', pronunciation: 'guò mǐn yuán' },
          { word: '不吃', translation: 'don\'t eat', pronunciation: 'bù chī' },
          { word: '不能吃', translation: 'cannot eat', pronunciation: 'bù néng chī' },
          { word: '素食主义者', translation: 'vegetarian', pronunciation: 'sù shí zhǔ yì zhě' },
          { word: '纯素食者', translation: 'vegan', pronunciation: 'chún sù shí zhě' },
          { word: '清真', translation: 'halal', pronunciation: 'qīng zhēn' },
          { word: '少油', translation: 'less oil', pronunciation: 'shǎo yóu' },
          { word: '少盐', translation: 'less salt', pronunciation: 'shǎo yán' },
          { word: '少糖', translation: 'less sugar', pronunciation: 'shǎo táng' },
          { word: '不要放', translation: 'don\'t add', pronunciation: 'bú yào fàng' },
          { word: '加', translation: 'to add', pronunciation: 'jiā' },
          { word: '去掉', translation: 'to remove', pronunciation: 'qù diào' },
          { word: '单点', translation: 'to order separately', pronunciation: 'dān diǎn' },
          { word: '套餐', translation: 'set meal', pronunciation: 'tào cān' },
          { word: '调料', translation: 'seasoning', pronunciation: 'tiáo liào' },
          { word: '食材', translation: 'ingredient', pronunciation: 'shí cái' }
        ],
        grammarPoints: [
          'The structure 可以...吗？(kě yǐ...ma?) for making requests',
          'The structure 不要 (bú yào) + verb for negative requests',
          'The structure 能不能 (néng bù néng) for "can or cannot"',
          'The structure 麻烦 (má fan) for polite requests',
          'The structure 对...过敏 (duì...guò mǐn) for expressing allergies'
        ],
        culturalNote: "Chinese cuisine traditionally accommodates various dietary preferences through its diverse cooking methods and ingredients. Vegetarian cuisine has a long history in China, particularly influenced by Buddhist dietary practices. The concept of 'real vegetarian' (纯素, chún sù) in China typically means no animal products, including eggs and dairy. Food allergies are becoming more recognized in China, though awareness varies. When communicating dietary restrictions, being specific and clear is important, as concepts like 'vegetarian' might be interpreted differently. In traditional Chinese dining culture, it's uncommon to make many special requests about how dishes are prepared, as this might be seen as questioning the chef's expertise. However, in modern restaurants, especially those catering to international clientele, special requests are increasingly accommodated.",
        dialogue: [
          { speaker: '顾客 (Gù kè)', text: '服务员，我对海鲜过敏，这个菜里有海鲜吗？', translation: 'Waiter, I\'m allergic to seafood. Does this dish contain seafood?' },
          { speaker: '服务员 (Fú wù yuán)', text: '这道菜有虾和鱼露。如果您对海鲜过敏，建议您不要点这个。', translation: 'This dish contains shrimp and fish sauce. If you\'re allergic to seafood, I suggest you don\'t order this.' },
          { speaker: '顾客 (Gù kè)', text: '谢谢提醒。我的朋友是素食主义者，有什么适合她的菜吗？', translation: 'Thanks for the reminder. My friend is a vegetarian. Are there any suitable dishes for her?' },
          { speaker: '服务员 (Fú wù yuán)', text: '我们有素炒时蔬、蘑菇豆腐和素春卷，都是纯素的。', translation: 'We have stir-fried seasonal vegetables, mushroom tofu, and vegetarian spring rolls, all are purely vegetarian.' },
          { speaker: '顾客 (Gù kè)', text: '好的，我们要一份素炒时蔬。宫保鸡丁可以少放辣椒吗？', translation: 'Good, we\'ll have one stir-fried seasonal vegetables. Can you put less chili in the Kung Pao chicken?' },
          { speaker: '服务员 (Fú wù yuán)', text: '可以的，我会告诉厨师少放辣椒。', translation: 'Yes, I\'ll tell the chef to use less chili.' },
          { speaker: '顾客 (Gù kè)', text: '谢谢。这个糖醋排骨是用什么糖做的？我不能吃太多糖。', translation: 'Thank you. What kind of sugar is used in this sweet and sour ribs? I can\'t eat too much sugar.' },
          { speaker: '服务员 (Fú wù yuán)', text: '我们用的是白糖。如果您担心，可以要求少放糖或者选择其他菜。', translation: 'We use white sugar. If you\'re concerned, you can request less sugar or choose other dishes.' },
          { speaker: '顾客 (Gù kè)', text: '那请做糖醋排骨，但是少放糖。另外，我们的米饭可以现在上吗？', translation: 'Then please make the sweet and sour ribs with less sugar. Also, can our rice be served now?' },
          { speaker: '服务员 (Fú wù yuán)', text: '没问题，我这就去安排。', translation: 'No problem, I\'ll arrange that right away.' }
        ],
        exercises: [
          {
            id: 'zh-ex14-4-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, why should the customer avoid the first dish mentioned?',
            options: ['太辣了', '有海鲜', '太甜了', '不是素食'],
            correctAnswer: '有海鲜',
            explanation: 'The waiter says 这道菜有虾和鱼露 (This dish contains shrimp and fish sauce) and advises against it due to the customer\'s seafood allergy.'
          },
          {
            id: 'zh-ex14-4-2',
            type: 'matching',
            question: 'Match the Chinese dietary terms with their English meanings',
            pairs: [
              { left: '素食主义者', right: 'vegetarian' },
              { left: '食物过敏', right: 'food allergy' },
              { left: '少放', right: 'put less' },
              { left: '不能吃', right: 'cannot eat' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex14-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "I\'m allergic to peanuts, please don\'t add peanuts"',
            sourceText: 'I\'m allergic to peanuts, please don\'t add peanuts',
            targetLanguage: 'zh',
            correctAnswer: '我对花生过敏，请不要加花生',
            hints: ['Use 对...过敏 for "allergic to"', '不要加 means "don\'t add"'],
            explanation: '我对花生过敏，请不要加花生 correctly expresses an allergy and makes a specific request'
          },
          {
            id: 'zh-ex14-4-4',
            type: 'speaking',
            question: 'Practice asking: "Can you make this dish less spicy?"',
            correctAnswer: '这个菜可以做得不那么辣吗？',
            explanation: 'This question uses 可以...吗？ to make a polite request about food preparation'
          },
          {
            id: 'zh-ex14-4-5',
            type: 'fillBlank',
            question: 'Complete: "我的朋友是_____，有什么适合她的菜吗？" (My friend is a vegetarian. Are there any suitable dishes for her?)',
            options: ['过敏', '素食主义者', '清真', '纯素食者'],
            correctAnswer: '素食主义者',
            explanation: '素食主义者 (sù shí zhǔ yì zhě) means "vegetarian" in Chinese'
          }
        ]
      },
      {
        id: 'zh-14-5',
        title: '中国餐桌礼仪 Chinese Table Manners',
        description: 'Master proper dining etiquette and customs in Chinese culture',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "太棒了！Understanding Chinese dining etiquette is essential for successful social interactions. Today we'll explore proper table manners, seating customs, and the social aspects of Chinese meals. These cultural insights will help you navigate dining situations with confidence and show respect for Chinese traditions!",
        keyPoints: [
          'Table manners and proper dining behavior',
          'Seating arrangements and their significance',
          'Serving and eating customs',
          'Host and guest responsibilities',
          'Social aspects of Chinese meals'
        ],
        vocabulary: [
          { word: '礼仪', translation: 'etiquette', pronunciation: 'lǐ yí' },
          { word: '餐桌礼仪', translation: 'table manners', pronunciation: 'cān zhuō lǐ yí' },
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
        culturalNote: "Chinese dining etiquette reflects important cultural values like respect for elders, harmony, and group cohesion. The most honored seat is typically facing the entrance or facing east, often reserved for the eldest or most distinguished guest. Serving others before yourself is considered polite, and it's common to place choice morsels on others' plates as a sign of consideration. Making appreciative comments about the food shows respect to the host and chef. While emptying your plate shows appreciation for the food, leaving a small amount at the end of the meal indicates that the host provided more than enough food. Chopstick etiquette is particularly important - never stick chopsticks vertically in rice (resembles funeral incense) or tap them on bowls (resembles begging). In formal settings, wait for the host to begin eating before you start.",
        dialogue: [
          { speaker: '王先生 (Wáng xiānsheng)', text: '欢迎大家来我家吃饭！请坐，请坐。', translation: 'Welcome everyone to my home for dinner! Please sit, please sit.' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '李教授，您请坐这里，这是主位。', translation: 'Professor Li, please sit here. This is the seat of honor.' },
          { speaker: '李教授 (Lǐ jiàoshòu)', text: '哪里，哪里，我不应该坐主位。', translation: 'No, no, I shouldn\'t sit in the seat of honor.' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '您是我们的贵客，请不要客气。', translation: 'You are our honored guest, please don\'t be modest.' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '大家请用公筷夹菜，这样更卫生。', translation: 'Everyone please use the serving chopsticks to take food, it\'s more hygienic.' },
          { speaker: '张小姐 (Zhāng xiǎojiě)', text: '王先生，在中国吃饭有什么特别的礼仪吗？', translation: 'Mr. Wang, are there any special dining etiquettes in China?' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '有几点需要注意：用公筷夹菜，不要把筷子插在饭里，吃饭时不要发出声音。', translation: 'There are several points to note: use serving chopsticks to take food, don\'t stick chopsticks vertically in rice, and don\'t make noise while eating.' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '最重要的是尊重长辈，让长辈先吃。也可以给别人夹菜，表示关心。', translation: 'Most importantly, respect elders and let them eat first. You can also serve food to others to show care.' },
          { speaker: '张小姐 (Zhāng xiǎojiě)', text: '明白了。敬酒有什么规矩吗？', translation: 'I understand. Are there any rules for toasting?' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '敬长辈时，酒杯要低于长辈的杯子，表示尊敬。', translation: 'When toasting elders, your glass should be lower than theirs to show respect.' }
        ],
        exercises: [
          {
            id: 'zh-ex14-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, where should the most honored guest sit?',
            options: ['靠近门的位置', '主位', '任何位置', '厨房旁边'],
            correctAnswer: '主位',
            explanation: 'Mr. Wang says 李教授，您请坐这里，这是主位 (Professor Li, please sit here. This is the seat of honor).'
          },
          {
            id: 'zh-ex14-5-2',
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
            id: 'zh-ex14-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "You should use serving chopsticks to take food"',
            sourceText: 'You should use serving chopsticks to take food',
            targetLanguage: 'zh',
            correctAnswer: '你应该用公筷夹菜',
            hints: ['Use 应该 for "should"', '公筷 means "serving chopsticks"'],
            explanation: '你应该用公筷夹菜 uses the structure 应该 (yīng gāi) to express a dining etiquette rule'
          },
          {
            id: 'zh-ex14-5-4',
            type: 'speaking',
            question: 'Practice saying: "When toasting elders, your glass should be lower than theirs"',
            correctAnswer: '敬长辈时，酒杯要低于长辈的杯子',
            explanation: 'This sentence explains an important rule of respect when toasting in Chinese culture'
          },
          {
            id: 'zh-ex14-5-5',
            type: 'fillBlank',
            question: 'Complete: "最重要的是_____长辈，让长辈_____吃。" (Most importantly, respect elders and let them eat first.)',
            options: ['尊重', '喜欢', '先', '多'],
            correctAnswer: ['尊重', '先'],
            explanation: '尊重 (zūn zhòng) means "respect" and 先 (xiān) means "first"'
          }
        ]
      },
      {
        id: 'zh-14-6',
        title: '综合实践：餐厅体验 Comprehensive Practice: Restaurant Experience',
        description: 'Put everything together in a complete restaurant experience',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 350,
        aiIntroduction: "恭喜你！You've learned so much about Chinese dining! Now let's put everything together in a comprehensive restaurant experience. This practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to navigate Chinese restaurants with confidence and enjoy authentic culinary experiences!",
        keyPoints: [
          'Integrating all restaurant vocabulary in context',
          'Applying grammar in complex dining scenarios',
          'Navigating a complete restaurant experience',
          'Handling various dining situations',
          'Demonstrating cultural awareness in Chinese restaurants'
        ],
        vocabulary: [
          { word: '用餐体验', translation: 'dining experience', pronunciation: 'yòng cān tǐ yàn' },
          { word: '消费', translation: 'to spend/consumption', pronunciation: 'xiāo fèi' },
          { word: '服务质量', translation: 'service quality', pronunciation: 'fú wù zhì liàng' },
          { word: '用餐环境', translation: 'dining environment', pronunciation: 'yòng cān huán jìng' },
          { word: '满意', translation: 'satisfied', pronunciation: 'mǎn yì' },
          { word: '不满意', translation: 'unsatisfied', pronunciation: 'bù mǎn yì' },
          { word: '投诉', translation: 'to complain', pronunciation: 'tóu sù' },
          { word: '表扬', translation: 'to praise', pronunciation: 'biǎo yáng' },
          { word: '小费', translation: 'tip', pronunciation: 'xiǎo fèi' },
          { word: '评价', translation: 'to evaluate/review', pronunciation: 'píng jià' }
        ],
        grammarPoints: [
          'Review of all previous grammar structures',
          'Complex sentence formation',
          'Combining multiple grammar points',
          'Practical application of learned patterns',
          'Register variation (formal vs. informal language)'
        ],
        culturalNote: "A complete Chinese dining experience involves understanding both the practical aspects of ordering and the cultural nuances of shared meals. In China, dining is a highly social activity where relationships are built and maintained. Business deals are often discussed over meals, and the ability to navigate restaurant etiquette can be crucial for professional success. While tipping is not traditionally expected in mainland China, it's becoming more common in upscale establishments in major cities. In authentic Chinese restaurants, meals typically progress from cold dishes to hot dishes, then soups and staples like rice or noodles. The pace of the meal is usually leisurely, with conversation being as important as the food itself.",
        dialogue: [
          { speaker: '场景一：预订餐厅 (Scene 1: Reserving a Restaurant)', text: '', translation: '' },
          { speaker: '顾客 (Gù kè)', text: '您好，我想预订今晚七点的位子。', translation: 'Hello, I\'d like to reserve a table for 7 PM tonight.' },
          { speaker: '餐厅接待 (Cān tīng jiē dài)', text: '好的，请问几位？', translation: 'Okay, how many people?' },
          { speaker: '顾客 (Gù kè)', text: '六位。有没有靠窗的位置？', translation: 'Six people. Is there a table by the window?' },
          { speaker: '餐厅接待 (Cān tīng jiē dài)', text: '有的。请问您贵姓？', translation: 'Yes, there is. May I have your surname?' },
          { speaker: '顾客 (Gù kè)', text: '我姓李。', translation: 'My surname is Li.' },
          { speaker: '场景二：点菜 (Scene 2: Ordering)', text: '', translation: '' },
          { speaker: '服务员 (Fú wù yuán)', text: '李先生，您好！这是我们的菜单，今天有什么特别推荐的菜吗？', translation: 'Hello, Mr. Li! Here\'s our menu. Are there any special recommendations today?' },
          { speaker: '服务员 (Fú wù yuán)', text: '今天的特色菜是松鼠桂鱼和东坡肉，都很受欢迎。', translation: 'Today\'s specials are Squirrel-shaped Mandarin Fish and Dongpo Pork, both are very popular.' },
          { speaker: '顾客 (Gù kè)', text: '好，我们要一份松鼠桂鱼。我朋友对海鲜过敏，这个菜里有其他海鲜吗？', translation: 'Good, we\'ll have one Squirrel-shaped Mandarin Fish. My friend is allergic to seafood. Does this dish contain other seafood?' },
          { speaker: '服务员 (Fú wù yuán)', text: '没有，只有鱼。如果您朋友对鱼也过敏，可以选择东坡肉，那是猪肉做的。', translation: 'No, just fish. If your friend is also allergic to fish, you can choose Dongpo Pork, which is made from pork.' },
          { speaker: '场景三：用餐和结账 (Scene 3: Dining and Paying)', text: '', translation: '' },
          { speaker: '服务员 (Fú wù yuán)', text: '请慢用！需要我再给您添些茶吗？', translation: 'Enjoy your meal! Would you like me to refill your tea?' },
          { speaker: '顾客 (Gù kè)', text: '好的，谢谢。这个菜非常好吃！', translation: 'Yes, thank you. This dish is delicious!' },
          { speaker: '服务员 (Fú wù yuán)', text: '谢谢您的夸奖。您还需要点些甜点吗？', translation: 'Thank you for your compliment. Would you like to order some dessert?' },
          { speaker: '顾客 (Gù kè)', text: '不用了，我们吃好了。请买单。', translation: 'No need, we\'re finished. Please bring the bill.' },
          { speaker: '服务员 (Fú wù yuán)', text: '好的，您一共消费了568元。', translation: 'Okay, your total is 568 yuan.' },
          { speaker: '顾客 (Gù kè)', text: '我可以用信用卡付款吗？', translation: 'Can I pay by credit card?' },
          { speaker: '服务员 (Fú wù yuán)', text: '可以的。谢谢惠顾，欢迎下次再来！', translation: 'Yes, you can. Thank you for your patronage. Welcome to come again!' }
        ],
        exercises: [
          {
            id: 'zh-ex14-6-1',
            type: 'multipleChoice',
            question: 'In Scene 2, why does the server suggest Dongpo Pork as an alternative?',
            options: ['因为更好吃', '因为更便宜', '因为朋友对海鲜过敏', '因为做得更快'],
            correctAnswer: '因为朋友对海鲜过敏',
            explanation: 'The server suggests Dongpo Pork because it\'s made from pork, not seafood, which the customer\'s friend is allergic to.'
          },
          {
            id: 'zh-ex14-6-2',
            type: 'ordering',
            question: 'Put these restaurant interactions in the correct sequence',
            items: ['结账', '点菜', '预订餐厅', '用餐'],
            correctOrder: ['预订餐厅', '点菜', '用餐', '结账'],
            correctAnswer: '预订餐厅 点菜 用餐 结账',
            explanation: 'The logical sequence of restaurant interactions is: reserving → ordering → dining → paying'
          },
          {
            id: 'zh-ex14-6-3',
            type: 'translation',
            question: 'Translate to Chinese: "This dish is very delicious, I\'d like to order another one"',
            sourceText: 'This dish is very delicious, I\'d like to order another one',
            targetLanguage: 'zh',
            correctAnswer: '这个菜很好吃，我想再点一份',
            hints: ['Use 很好吃 for "very delicious"', '再点 means "order again/more"'],
            explanation: '这个菜很好吃，我想再点一份 expresses appreciation for the food and a desire to order more'
          },
          {
            id: 'zh-ex14-6-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "If everyone has finished eating, we can ask for the bill and then go to the cafe next door for dessert"',
            correctAnswer: '如果大家都吃好了，我们可以买单，然后去隔壁的咖啡馆吃甜点',
            explanation: 'This sentence combines a conditional clause with sequential actions, using appropriate restaurant vocabulary'
          },
          {
            id: 'zh-ex14-6-5',
            type: 'writing',
            question: 'Write a paragraph describing your ideal dining experience in a Chinese restaurant',
            correctAnswer: '我理想的中国餐厅体验是这样的：首先，餐厅环境应该安静舒适，有传统的中国装饰。服务员要热情有礼貌，能够推荐特色菜。我会点几道不同口味的菜，比如一道辣菜，一道清淡的菜，还有一个汤。我喜欢和朋友一起分享美食，边吃边聊天。最后，价格要合理，食物新鲜美味。',
            explanation: 'Excellent! You\'ve described a comprehensive ideal dining experience, covering environment, service, food selection, social aspects, and value.'
          }
        ]
      }
    ]
  };
  
  export { chapterFourteen, type Chapter, type Exercise, type Lesson };
