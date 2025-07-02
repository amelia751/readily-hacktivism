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
  
  const chapterTwelve: Chapter = {
    id: 'zh-beginner-12',
    title: '在北京机场 At Beijing Airport',
    description: 'Master essential vocabulary and expressions for navigating airports and air travel in China',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 210, // 3.5 hours total
    difficulty: 'A1',
    culturalTheme: 'Chinese Airport Culture and Air Travel Etiquette',
    objectives: [
      'Learn essential airport and air travel vocabulary',
      'Master check-in and security procedures in Chinese',
      'Understand how to ask for assistance and directions at airports',
      'Navigate travel document requirements and customs',
      'Appreciate Chinese hospitality and service culture in air travel'
    ],
    totalXP: 1600,
    lessons: [
      {
        id: 'zh-12-1',
        title: '机场词汇 Airport Vocabulary',
        description: 'Learn essential terminology for navigating Chinese airports',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！Beijing Capital International Airport is one of the busiest airports in the world, and navigating any airport in a foreign language can be challenging. Today we'll learn essential airport vocabulary that will help you find your way, understand announcements, and have a smooth travel experience in Chinese airports!",
        keyPoints: [
          'Airport vocabulary and procedures',
          'Airport facilities and locations',
          'Understanding airport signage',
          'Terminal navigation terminology',
          'Airport transportation options'
        ],
        vocabulary: [
          { word: '机场', translation: 'airport', pronunciation: 'jī chǎng' },
          { word: '航站楼', translation: 'terminal', pronunciation: 'háng zhàn lóu' },
          { word: '出发厅', translation: 'departure hall', pronunciation: 'chū fā tīng' },
          { word: '到达厅', translation: 'arrival hall', pronunciation: 'dào dá tīng' },
          { word: '候机厅', translation: 'departure lounge', pronunciation: 'hòu jī tīng' },
          { word: '登机口', translation: 'boarding gate', pronunciation: 'dēng jī kǒu' },
          { word: '行李转盘', translation: 'baggage carousel', pronunciation: 'xíng lǐ zhuǎn pán' },
          { word: '行李车', translation: 'luggage cart', pronunciation: 'xíng lǐ chē' },
          { word: '海关', translation: 'customs', pronunciation: 'hǎi guān' },
          { word: '入境', translation: 'immigration (entry)', pronunciation: 'rù jìng' },
          { word: '出境', translation: 'immigration (exit)', pronunciation: 'chū jìng' },
          { word: '免税店', translation: 'duty-free shop', pronunciation: 'miǎn shuì diàn' },
          { word: '休息室', translation: 'lounge', pronunciation: 'xiū xí shì' },
          { word: '洗手间', translation: 'restroom', pronunciation: 'xǐ shǒu jiān' },
          { word: '餐厅', translation: 'restaurant', pronunciation: 'cān tīng' },
          { word: '换钱处', translation: 'currency exchange', pronunciation: 'huàn qián chù' },
          { word: '信息台', translation: 'information desk', pronunciation: 'xìn xī tái' },
          { word: '机场巴士', translation: 'airport shuttle', pronunciation: 'jī chǎng bā shì' },
          { word: '出租车站', translation: 'taxi stand', pronunciation: 'chū zū chē zhàn' },
          { word: '地铁站', translation: 'subway station', pronunciation: 'dì tiě zhàn' }
        ],
        grammarPoints: [
          'The structure 在...里/在...内 (zài...lǐ/zài...nèi) for location',
          'The question word 哪里 (nǎ lǐ) for asking about location',
          'The structure 从...到... (cóng...dào...) for movement from one place to another',
          'The structure 怎么走 (zěnme zǒu) for asking directions',
          'The structure 往...走 (wǎng...zǒu) for giving directions'
        ],
        culturalNote: "Chinese airports, especially in major cities like Beijing, Shanghai, and Guangzhou, are modern, massive, and efficiently run. Beijing Capital International Airport's Terminal 3 was once the world's largest airport terminal building. Chinese airports typically have clear signage in both Chinese and English, though announcements may be harder to understand. Airport staff in international terminals usually speak basic English. Chinese airports are known for punctuality and security, with multiple ID and ticket checks throughout the process. Many Chinese airports connect directly to city centers via subway or high-speed rail links, making ground transportation convenient.",
        dialogue: [
          { speaker: '旅客 (Lǚ kè)', text: '请问，国际出发厅在哪里？', translation: 'Excuse me, where is the international departure hall?' },
          { speaker: '机场工作人员 (Jī chǎng gōng zuò rén yuán)', text: '国际出发厅在T3航站楼。您现在在T2，需要坐摆渡车去T3。', translation: 'The international departure hall is in Terminal 3. You\'re currently in Terminal 2 and need to take the shuttle bus to Terminal 3.' },
          { speaker: '旅客 (Lǚ kè)', text: '摆渡车在哪里上车？', translation: 'Where do I board the shuttle bus?' },
          { speaker: '机场工作人员 (Jī chǎng gōng zuò rén yuán)', text: '出发厅外面，往右走，就能看到摆渡车站。', translation: 'Outside the departure hall, walk to the right, and you\'ll see the shuttle bus station.' },
          { speaker: '旅客 (Lǚ kè)', text: '谢谢。T3航站楼里有餐厅和免税店吗？', translation: 'Thank you. Are there restaurants and duty-free shops in Terminal 3?' },
          { speaker: '机场工作人员 (Jī chǎng gōng zuò rén yuán)', text: '有，安检后的候机厅里有很多餐厅和免税店。', translation: 'Yes, there are many restaurants and duty-free shops in the departure lounge after security check.' },
          { speaker: '旅客 (Lǚ kè)', text: '从T3到市中心怎么走最方便？', translation: 'What\'s the most convenient way to get from Terminal 3 to downtown?' },
          { speaker: '机场工作人员 (Jī chǎng gōng zuò rén yuán)', text: '您可以坐机场快轨，很快，大约25分钟就到市中心。出租车也可以，但是可能会堵车。', translation: 'You can take the Airport Express, it\'s fast and takes about 25 minutes to downtown. Taxis are also available, but there might be traffic jams.' }
        ],
        exercises: [
          {
            id: 'zh-ex12-1-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, where is the international departure hall located?',
            options: ['T1航站楼', 'T2航站楼', 'T3航站楼', 'T4航站楼'],
            correctAnswer: 'T3航站楼',
            explanation: 'The airport staff says 国际出发厅在T3航站楼 (The international departure hall is in Terminal 3).'
          },
          {
            id: 'zh-ex12-1-2',
            type: 'matching',
            question: 'Match the Chinese airport terms with their English meanings',
            pairs: [
              { left: '出发厅', right: 'departure hall' },
              { left: '登机口', right: 'boarding gate' },
              { left: '候机厅', right: 'departure lounge' },
              { left: '行李转盘', right: 'baggage carousel' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex12-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "Where is the nearest restroom?"',
            sourceText: 'Where is the nearest restroom?',
            targetLanguage: 'zh',
            correctAnswer: '最近的洗手间在哪里？',
            hints: ['Use 最近的 for "nearest"', '洗手间 means "restroom"', '在哪里 means "where is"'],
            explanation: '最近的洗手间在哪里？ correctly asks about the location of the nearest restroom'
          },
          {
            id: 'zh-ex12-1-4',
            type: 'speaking',
            question: 'Practice asking: "How do I get to the baggage claim area?"',
            correctAnswer: '去行李领取处怎么走？',
            explanation: 'This question uses 怎么走 to ask for directions to the baggage claim area'
          },
          {
            id: 'zh-ex12-1-5',
            type: 'fillBlank',
            question: 'Complete: "安检后的_____里有很多餐厅和免税店。" (There are many restaurants and duty-free shops in the departure lounge after security check.)',
            options: ['出发厅', '到达厅', '候机厅', '海关'],
            correctAnswer: '候机厅',
            explanation: '候机厅 (hòu jī tīng) means "departure lounge" where passengers wait after security check'
          }
        ]
      },
      {
        id: 'zh-12-2',
        title: '值机和安检 Check-in and Security',
        description: 'Master the language of airport check-in and security procedures',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "很好！Check-in and security procedures are critical parts of the airport experience. Today we'll learn the vocabulary and expressions needed to navigate these processes smoothly in Chinese airports. From checking in your luggage to passing through security, you'll be prepared for every step of the journey!",
        keyPoints: [
          'Check-in and security processes',
          'Document verification procedures',
          'Luggage handling and regulations',
          'Security screening vocabulary',
          'Common check-in and security issues'
        ],
        vocabulary: [
          { word: '值机', translation: 'check-in', pronunciation: 'zhí jī' },
          { word: '安检', translation: 'security check', pronunciation: 'ān jiǎn' },
          { word: '登机牌', translation: 'boarding pass', pronunciation: 'dēng jī pái' },
          { word: '护照', translation: 'passport', pronunciation: 'hù zhào' },
          { word: '签证', translation: 'visa', pronunciation: 'qiān zhèng' },
          { word: '身份证', translation: 'ID card', pronunciation: 'shēn fèn zhèng' },
          { word: '行李', translation: 'luggage', pronunciation: 'xíng lǐ' },
          { word: '托运行李', translation: 'checked luggage', pronunciation: 'tuō yùn xíng lǐ' },
          { word: '随身行李', translation: 'carry-on luggage', pronunciation: 'suí shēn xíng lǐ' },
          { word: '行李超重', translation: 'overweight luggage', pronunciation: 'xíng lǐ chāo zhòng' },
          { word: '行李限额', translation: 'baggage allowance', pronunciation: 'xíng lǐ xiàn é' },
          { word: '金属探测器', translation: 'metal detector', pronunciation: 'jīn shǔ tàn cè qì' },
          { word: '安检门', translation: 'security gate', pronunciation: 'ān jiǎn mén' },
          { word: '液体', translation: 'liquid', pronunciation: 'yè tǐ' },
          { word: '禁止携带', translation: 'prohibited to carry', pronunciation: 'jìn zhǐ xié dài' },
          { word: '开箱检查', translation: 'open luggage for inspection', pronunciation: 'kāi xiāng jiǎn chá' },
          { word: '自助值机', translation: 'self check-in', pronunciation: 'zì zhù zhí jī' },
          { word: '柜台值机', translation: 'counter check-in', pronunciation: 'guì tái zhí jī' }
        ],
        grammarPoints: [
          'The structure 请 (qǐng) + verb for polite requests',
          'The structure 需要 (xū yào) for expressing necessity',
          'The structure 可以 (kě yǐ) for permission',
          'The structure 不可以 (bù kě yǐ) for prohibition',
          'The structure 麻烦您 (má fan nín) for polite requests'
        ],
        culturalNote: "Chinese airports have strict security procedures, often requiring multiple document checks. International travelers should expect to show their passport and boarding pass at least 3-4 times before boarding. Most Chinese airports now offer self-check-in kiosks with English options, though counter service is still widely available. Security staff may be less fluent in English than check-in staff, so knowing basic Chinese phrases can be helpful. Liquid restrictions are similar to international standards (100ml containers), but enforcement can be particularly strict. Chinese passengers often arrive at airports well in advance of their flights, especially for international travel, creating a culture of early arrival.",
        dialogue: [
          { speaker: '旅客 (Lǚ kè)', text: '您好，我要办理去上海的值机手续。', translation: 'Hello, I need to check in for my flight to Shanghai.' },
          { speaker: '值机员 (Zhí jī yuán)', text: '您好，请出示您的护照和订票信息。', translation: 'Hello, please show your passport and booking information.' },
          { speaker: '旅客 (Lǚ kè)', text: '给您。我可以托运多少行李？', translation: 'Here you are. How much luggage can I check in?' },
          { speaker: '值机员 (Zhí jī yuán)', text: '经济舱旅客可以免费托运一件23公斤的行李。您有几件行李要托运？', translation: 'Economy class passengers can check in one piece of luggage up to 23 kilograms for free. How many pieces of luggage do you want to check in?' },
          { speaker: '旅客 (Lǚ kè)', text: '我有一个大箱子，大概20公斤。', translation: 'I have one large suitcase, about 20 kilograms.' },
          { speaker: '值机员 (Zhí jī yuán)', text: '好的，请把行李放在传送带上。这是您的登机牌，您的登机口是C12，11点开始登机。', translation: 'Okay, please put your luggage on the conveyor belt. Here\'s your boarding pass. Your boarding gate is C12, boarding starts at 11 o\'clock.' },
          { speaker: '旅客 (Lǚ kè)', text: '谢谢。安检在哪里？', translation: 'Thank you. Where is the security check?' },
          { speaker: '值机员 (Zhí jī yuán)', text: '安检在前方左转。请记住，随身行李中不能携带超过100毫升的液体。', translation: 'The security check is ahead on the left. Please remember that you cannot carry liquids over 100 milliliters in your carry-on luggage.' },
          { speaker: '旅客 (Lǚ kè)', text: '明白了。安检需要把电脑拿出来吗？', translation: 'I understand. Do I need to take out my laptop for the security check?' },
          { speaker: '值机员 (Zhí jī yuán)', text: '是的，电脑和大型电子设备需要单独放在托盘中检查。', translation: 'Yes, laptops and large electronic devices need to be placed separately in a tray for inspection.' }
        ],
        exercises: [
          {
            id: 'zh-ex12-2-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is the baggage allowance for economy class passengers?',
            options: ['一件20公斤', '一件23公斤', '两件23公斤', '没有限制'],
            correctAnswer: '一件23公斤',
            explanation: 'The check-in staff says 经济舱旅客可以免费托运一件23公斤的行李 (Economy class passengers can check in one piece of luggage up to 23 kilograms for free).'
          },
          {
            id: 'zh-ex12-2-2',
            type: 'matching',
            question: 'Match the Chinese check-in and security terms with their English meanings',
            pairs: [
              { left: '值机', right: 'check-in' },
              { left: '登机牌', right: 'boarding pass' },
              { left: '托运行李', right: 'checked luggage' },
              { left: '安检', right: 'security check' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex12-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "I need to check in for my flight to Beijing"',
            sourceText: 'I need to check in for my flight to Beijing',
            targetLanguage: 'zh',
            correctAnswer: '我需要办理去北京的值机手续',
            hints: ['Use 办理...手续 for "to process/complete"', '值机 means "check-in"'],
            explanation: '我需要办理去北京的值机手续 correctly expresses the need to check in for a specific flight'
          },
          {
            id: 'zh-ex12-2-4',
            type: 'speaking',
            question: 'Practice saying: "Do I need to take out my electronic devices for security check?"',
            correctAnswer: '安检时需要把电子设备拿出来吗？',
            explanation: 'This question asks about security check procedures for electronic devices'
          },
          {
            id: 'zh-ex12-2-5',
            type: 'fillBlank',
            question: 'Complete: "随身行李中不能携带超过_____毫升的液体。" (You cannot carry liquids over 100 milliliters in your carry-on luggage.)',
            options: ['50', '100', '200', '500'],
            correctAnswer: '100',
            explanation: 'The international standard for liquids in carry-on luggage is 100 milliliters per container'
          }
        ]
      },
      {
        id: 'zh-12-3',
        title: '寻求帮助 Asking for Assistance',
        description: 'Learn how to ask for help and directions at Chinese airports',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！Knowing how to ask for assistance is crucial when navigating airports, especially in a foreign country. Today we'll learn how to ask for help, request information, and handle unexpected situations in Chinese airports. These essential phrases will help you solve problems and find your way with confidence!",
        keyPoints: [
          'Asking for assistance and directions',
          'Requesting information about flights and services',
          'Vocabulary for common airport problems',
          'Polite expressions for seeking help',
          'Understanding responses to questions'
        ],
        vocabulary: [
          { word: '帮助', translation: 'help', pronunciation: 'bāng zhù' },
          { word: '问题', translation: 'problem/question', pronunciation: 'wèn tí' },
          { word: '迷路', translation: 'to get lost', pronunciation: 'mí lù' },
          { word: '指示牌', translation: 'sign', pronunciation: 'zhǐ shì pái' },
          { word: '问讯处', translation: 'information counter', pronunciation: 'wèn xùn chù' },
          { word: '服务台', translation: 'service desk', pronunciation: 'fú wù tái' },
          { word: '航班信息', translation: 'flight information', pronunciation: 'háng bān xìn xī' },
          { word: '航班状态', translation: 'flight status', pronunciation: 'háng bān zhuàng tài' },
          { word: '延误', translation: 'delay', pronunciation: 'yán wù' },
          { word: '取消', translation: 'cancellation', pronunciation: 'qǔ xiāo' },
          { word: '改签', translation: 'to change reservation', pronunciation: 'gǎi qiān' },
          { word: '寻找', translation: 'to look for', pronunciation: 'xún zhǎo' },
          { word: '丢失', translation: 'to lose', pronunciation: 'diū shī' },
          { word: '失物招领处', translation: 'lost and found', pronunciation: 'shī wù zhāo lǐng chù' },
          { word: '翻译', translation: 'translation/interpreter', pronunciation: 'fān yì' },
          { word: '紧急情况', translation: 'emergency', pronunciation: 'jǐn jí qíng kuàng' },
          { word: '广播', translation: 'announcement', pronunciation: 'guǎng bō' }
        ],
        grammarPoints: [
          'The structure 请问 (qǐng wèn) for polite inquiries',
          'The structure 能...吗？(néng...ma?) for "Can you...?"',
          'The structure 在哪里 (zài nǎ lǐ) for asking about location',
          'The structure 怎么办 (zěnme bàn) for "What should I do?"',
          'The structure 麻烦您 (má fan nín) for polite requests'
        ],
        culturalNote: "Chinese airports, especially in major cities, typically have staff who can provide basic assistance in English, particularly at information counters. However, knowing key phrases in Chinese can significantly improve your experience. Chinese service culture emphasizes efficiency, sometimes at the expense of what Westerners might consider warmth. Staff may appear direct or brisk but are generally helpful. In Chinese culture, it's acceptable to be somewhat persistent when seeking assistance, especially in busy environments like airports. Many Chinese airports now offer volunteer helpers (often wearing distinctive vests or badges) specifically to assist foreign travelers.",
        dialogue: [
          { speaker: '旅客 (Lǚ kè)', text: '请问，问讯处在哪里？', translation: 'Excuse me, where is the information counter?' },
          { speaker: '机场工作人员 (Jī chǎng gōng zuò rén yuán)', text: '问讯处在出发大厅的中央，那边有个蓝色的"i"标志。', translation: 'The information counter is in the center of the departure hall, there\'s a blue "i" sign over there.' },
          { speaker: '旅客 (Lǚ kè)', text: '谢谢。我还有一个问题，我的航班延误了，我该怎么办？', translation: 'Thank you. I have another question. My flight is delayed. What should I do?' },
          { speaker: '机场工作人员 (Jī chǎng gōng zuò rén yuán)', text: '您可以去问讯处或者您所乘坐航空公司的柜台咨询。您是哪个航空公司的航班？', translation: 'You can go to the information counter or your airline\'s counter to inquire. Which airline is your flight with?' },
          { speaker: '旅客 (Lǚ kè)', text: '中国国际航空公司。', translation: 'Air China.' },
          { speaker: '机场工作人员 (Jī chǎng gōng zuò rén yuán)', text: '国航的柜台在4号区域。您可以在那里了解最新的航班信息和安排。', translation: 'Air China\'s counter is in Area 4. You can get the latest flight information and arrangements there.' },
          { speaker: '旅客 (Lǚ kè)', text: '我的行李可能丢了，失物招领处在哪里？', translation: 'I may have lost my luggage. Where is the lost and found?' },
          { speaker: '机场工作人员 (Jī chǎng gōng zuò rén yuán)', text: '失物招领处在到达厅的B区。如果是托运行李丢失，您需要去航空公司的行李查询柜台。', translation: 'The lost and found is in Area B of the arrival hall. If it\'s checked luggage that\'s lost, you need to go to the airline\'s baggage inquiry counter.' },
          { speaker: '旅客 (Lǚ kè)', text: '明白了，非常感谢您的帮助！', translation: 'I understand. Thank you very much for your help!' }
        ],
        exercises: [
          {
            id: 'zh-ex12-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, where is Air China\'s counter located?',
            options: ['1号区域', '2号区域', '3号区域', '4号区域'],
            correctAnswer: '4号区域',
            explanation: 'The airport staff says 国航的柜台在4号区域 (Air China\'s counter is in Area 4).'
          },
          {
            id: 'zh-ex12-3-2',
            type: 'matching',
            question: 'Match the Chinese assistance terms with their English meanings',
            pairs: [
              { left: '问讯处', right: 'information counter' },
              { left: '失物招领处', right: 'lost and found' },
              { left: '航班信息', right: 'flight information' },
              { left: '延误', right: 'delay' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex12-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "Excuse me, I can\'t find my boarding gate"',
            sourceText: 'Excuse me, I can\'t find my boarding gate',
            targetLanguage: 'zh',
            correctAnswer: '请问，我找不到我的登机口',
            hints: ['Use 请问 for "excuse me"', '找不到 means "can\'t find"', '登机口 means "boarding gate"'],
            explanation: '请问，我找不到我的登机口 uses the polite inquiry structure with 请问 and expresses inability with 找不到'
          },
          {
            id: 'zh-ex12-3-4',
            type: 'speaking',
            question: 'Practice asking: "Can you help me find the baggage claim area?"',
            correctAnswer: '您能帮我找行李领取处吗？',
            explanation: 'This question uses 能...吗？ to politely ask for assistance finding a specific location'
          },
          {
            id: 'zh-ex12-3-5',
            type: 'fillBlank',
            question: 'Complete: "我的航班_____了，我该_____？" (My flight is delayed, what should I do?)',
            options: ['取消', '延误', '改签', '怎么办'],
            correctAnswer: ['延误', '怎么办'],
            explanation: '延误 (yán wù) means "delay" and 怎么办 (zěnme bàn) means "what should I do"'
          }
        ]
      },
      {
        id: 'zh-12-4',
        title: '旅行证件 Travel Documents',
        description: 'Learn vocabulary related to passports, visas, and travel documentation',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 270,
        aiIntroduction: "非常好！Understanding travel documents is essential for international travel. Today we'll explore the vocabulary related to passports, visas, customs forms, and other important documentation needed for air travel to and from China. This knowledge will help you navigate immigration and customs procedures with confidence!",
        keyPoints: [
          'Travel document vocabulary',
          'Passport and visa terminology',
          'Immigration and customs forms',
          'Document verification procedures',
          'Common document-related issues'
        ],
        vocabulary: [
          { word: '护照', translation: 'passport', pronunciation: 'hù zhào' },
          { word: '签证', translation: 'visa', pronunciation: 'qiān zhèng' },
          { word: '有效期', translation: 'validity period', pronunciation: 'yǒu xiào qī' },
          { word: '过期', translation: 'expired', pronunciation: 'guò qī' },
          { word: '出入境卡', translation: 'arrival/departure card', pronunciation: 'chū rù jìng kǎ' },
          { word: '海关申报单', translation: 'customs declaration form', pronunciation: 'hǎi guān shēn bào dān' },
          { word: '身份证明', translation: 'identification', pronunciation: 'shēn fèn zhèng míng' },
          { word: '旅行证件', translation: 'travel documents', pronunciation: 'lǚ xíng zhèng jiàn' },
          { word: '盖章', translation: 'to stamp', pronunciation: 'gài zhāng' },
          { word: '入境章', translation: 'entry stamp', pronunciation: 'rù jìng zhāng' },
          { word: '出境章', translation: 'exit stamp', pronunciation: 'chū jìng zhāng' },
          { word: '居留许可', translation: 'residence permit', pronunciation: 'jū liú xǔ kě' },
          { word: '旅行保险', translation: 'travel insurance', pronunciation: 'lǚ xíng bǎo xiǎn' },
          { word: '健康码', translation: 'health code', pronunciation: 'jiàn kāng mǎ' },
          { word: '核酸检测报告', translation: 'nucleic acid test report', pronunciation: 'hé suān jiǎn cè bào gào' },
          { word: '疫苗接种证明', translation: 'vaccination certificate', pronunciation: 'yì miáo jiē zhòng zhèng míng' },
          { word: '审核', translation: 'to verify/check', pronunciation: 'shěn hé' },
          { word: '拒绝入境', translation: 'entry denied', pronunciation: 'jù jué rù jìng' }
        ],
        grammarPoints: [
          'The structure 需要 (xū yào) for expressing necessity',
          'The structure 必须 (bì xū) for expressing obligation',
          'The structure 如果...就... (rú guǒ...jiù...) for conditional statements',
          'The structure 是否 (shì fǒu) for yes/no questions in formal contexts',
          'The structure 请出示 (qǐng chū shì) for "please show"'
        ],
        culturalNote: "China has strict documentation requirements for foreign visitors. Passports must be valid for at least six months beyond your stay, and visas must be obtained in advance for most nationalities. Immigration officers in Chinese airports are typically efficient but formal, and may ask additional questions about your purpose of visit or accommodation. Fingerprinting is required for most foreign visitors upon entry. China has implemented various health documentation requirements since the COVID-19 pandemic, which may include health codes or vaccination certificates. Always check the latest requirements before travel. Chinese customs has specific restrictions on items like publications, electronics, and food products, so it's important to complete customs declaration forms accurately.",
        dialogue: [
          { speaker: '入境官员 (Rù jìng guān yuán)', text: '您好，请出示您的护照和签证。', translation: 'Hello, please show your passport and visa.' },
          { speaker: '旅客 (Lǚ kè)', text: '给您，这是我的护照和签证。', translation: 'Here you are, this is my passport and visa.' },
          { speaker: '入境官员 (Rù jìng guān yuán)', text: '您来中国的目的是什么？', translation: 'What is the purpose of your visit to China?' },
          { speaker: '旅客 (Lǚ kè)', text: '我是来旅游的。', translation: 'I\'m here for tourism.' },
          { speaker: '入境官员 (Rù jìng guān yuán)', text: '您计划在中国停留多长时间？', translation: 'How long do you plan to stay in China?' },
          { speaker: '旅客 (Lǚ kè)', text: '两周。', translation: 'Two weeks.' },
          { speaker: '入境官员 (Rù jìng guān yuán)', text: '您在中国的住址是什么？', translation: 'What is your address in China?' },
          { speaker: '旅客 (Lǚ kè)', text: '北京香格里拉酒店。', translation: 'Shangri-La Hotel, Beijing.' },
          { speaker: '入境官员 (Rù jìng guān yuán)', text: '您填写了出入境卡吗？', translation: 'Have you filled out the arrival/departure card?' },
          { speaker: '旅客 (Lǚ kè)', text: '是的，给您。', translation: 'Yes, here it is.' },
          { speaker: '入境官员 (Rù jìng guān yuán)', text: '好的，请把您的行李拿去海关检查。欢迎来到中国。', translation: 'Okay, please take your luggage for customs inspection. Welcome to China.' },
          { speaker: '旅客 (Lǚ kè)', text: '谢谢！', translation: 'Thank you!' }
        ],
        exercises: [
          {
            id: 'zh-ex12-4-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is the traveler\'s purpose for visiting China?',
            options: ['商务', '学习', '旅游', '探亲'],
            correctAnswer: '旅游',
            explanation: 'The traveler says 我是来旅游的 (I\'m here for tourism).'
          },
          {
            id: 'zh-ex12-4-2',
            type: 'matching',
            question: 'Match the Chinese document terms with their English meanings',
            pairs: [
              { left: '护照', right: 'passport' },
              { left: '签证', right: 'visa' },
              { left: '出入境卡', right: 'arrival/departure card' },
              { left: '海关申报单', right: 'customs declaration form' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex12-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "My passport is valid for five more years"',
            sourceText: 'My passport is valid for five more years',
            targetLanguage: 'zh',
            correctAnswer: '我的护照还有五年的有效期',
            hints: ['Use 有效期 for "validity period"', '还有 means "still has"'],
            explanation: '我的护照还有五年的有效期 correctly expresses the remaining validity period of a passport'
          },
          {
            id: 'zh-ex12-4-4',
            type: 'speaking',
            question: 'Practice saying: "I need to fill out a customs declaration form"',
            correctAnswer: '我需要填写海关申报单',
            explanation: 'This sentence uses 需要 to express necessity and the correct term for customs declaration form'
          },
          {
            id: 'zh-ex12-4-5',
            type: 'fillBlank',
            question: 'Complete: "请出示您的_____和_____。" (Please show your passport and visa.)',
            options: ['护照', '签证', '身份证', '登机牌'],
            correctAnswer: ['护照', '签证'],
            explanation: '护照 (hù zhào) means "passport" and 签证 (qiān zhèng) means "visa"'
          }
        ]
      },
      {
        id: 'zh-12-5',
        title: '中国机场服务与礼仪 Chinese Airport Service and Etiquette',
        description: 'Understand Chinese hospitality culture and service expectations at airports',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "太棒了！Chinese airports reflect the country's emphasis on efficiency, modernization, and hospitality. Today we'll explore the service culture at Chinese airports, including staff interactions, passenger expectations, and cultural norms. Understanding these aspects will help you navigate the Chinese airport experience with cultural awareness and appreciation!",
        keyPoints: [
          'Chinese hospitality and travel customs',
          'Service expectations and interactions',
          'Cultural norms in Chinese airports',
          'Polite expressions and responses',
          'Handling service issues respectfully'
        ],
        vocabulary: [
          { word: '服务', translation: 'service', pronunciation: 'fú wù' },
          { word: '礼仪', translation: 'etiquette', pronunciation: 'lǐ yí' },
          { word: '热情', translation: 'warm/enthusiastic', pronunciation: 'rè qíng' },
          { word: '效率', translation: 'efficiency', pronunciation: 'xiào lǜ' },
          { word: '排队', translation: 'to queue/line up', pronunciation: 'pái duì' },
          { word: '插队', translation: 'to cut in line', pronunciation: 'chā duì' },
          { word: '礼貌', translation: 'politeness', pronunciation: 'lǐ mào' },
          { word: '尊重', translation: 'respect', pronunciation: 'zūn zhòng' },
          { word: '投诉', translation: 'to complain', pronunciation: 'tóu sù' },
          { word: '表扬', translation: 'to praise', pronunciation: 'biǎo yáng' },
          { word: '满意', translation: 'satisfied', pronunciation: 'mǎn yì' },
          { word: '不满意', translation: 'unsatisfied', pronunciation: 'bù mǎn yì' },
          { word: '道歉', translation: 'to apologize', pronunciation: 'dào qiàn' },
          { word: '感谢', translation: 'to thank', pronunciation: 'gǎn xiè' },
          { word: '欢迎', translation: 'to welcome', pronunciation: 'huān yíng' },
          { word: '贵宾室', translation: 'VIP lounge', pronunciation: 'guì bīn shì' },
          { word: '特殊服务', translation: 'special service', pronunciation: 'tè shū fú wù' },
          { word: '顾客体验', translation: 'customer experience', pronunciation: 'gù kè tǐ yàn' }
        ],
        grammarPoints: [
          'Complimentary expressions (I)',
          'The adverb 又 (yòu) meaning "again"',
          'The preposition 对 (duì) meaning "to" or "towards"',
          'The adverb 还 (hái) meaning "still"',
          'Kinship terms'
        ],
        culturalNote: "Chinese airport service culture balances efficiency with hospitality. Staff are typically formal but helpful, with a focus on processing passengers quickly. The concept of 'face' (面子, miàn zi) influences service interactions - both staff and passengers try to avoid public confrontations or embarrassment. Chinese passengers often have high expectations for service, especially in premium classes or VIP areas. Gift-giving is part of Chinese business culture, and airline staff may receive small gifts from frequent travelers during holidays. Queuing behavior has improved significantly in recent years, though during busy periods or delays, lines may become less orderly. Chinese airports increasingly emphasize the passenger experience, with many offering cultural activities, local cuisine, and unique amenities that showcase Chinese culture.",
        dialogue: [
          { speaker: '机场广播 (Jī chǎng guǎng bō)', text: '尊敬的旅客们，欢迎来到北京首都国际机场。我们竭诚为您服务。', translation: 'Dear passengers, welcome to Beijing Capital International Airport. We are dedicated to serving you.' },
          { speaker: '外国旅客 (Wàiguó lǚ kè)', text: '您好，我的行李好像丢了，我该怎么办？', translation: 'Hello, my luggage seems to be lost. What should I do?' },
          { speaker: '服务人员 (Fú wù rén yuán)', text: '您好，请不要着急。请您提供您的行李牌和航班信息，我们会帮您查询。', translation: 'Hello, please don\'t worry. Please provide your luggage tag and flight information, and we\'ll help you track it.' },
          { speaker: '外国旅客 (Wàiguó lǚ kè)', text: '谢谢您的帮助。中国的机场服务真好。', translation: 'Thank you for your help. The service at Chinese airports is really good.' },
          { speaker: '服务人员 (Fú wù rén yuán)', text: '不客气，这是我们应该做的。在中国，我们重视宾客的体验。', translation: 'You\'re welcome, it\'s what we should do. In China, we value the guest experience.' },
          { speaker: '外国旅客 (Wàiguó lǚ kè)', text: '我注意到大家都很有秩序地排队，这很好。', translation: 'I\'ve noticed that everyone queues in an orderly manner, which is nice.' },
          { speaker: '服务人员 (Fú wù rén yuán)', text: '是的，排队是基本礼仪。如果您需要任何帮助，可以到服务台咨询，那里的工作人员会说英语。', translation: 'Yes, queuing is basic etiquette. If you need any help, you can inquire at the service desk. The staff there speak English.' },
          { speaker: '外国旅客 (Wàiguó lǚ kè)', text: '好的。请问，贵宾室在哪里？我是商务舱旅客。', translation: 'Okay. Where is the VIP lounge? I\'m a business class passenger.' },
          { speaker: '服务人员 (Fú wù rén yuán)', text: '贵宾室在安检后的二楼，请出示您的登机牌，工作人员会为您指引。祝您旅途愉快！', translation: 'The VIP lounge is on the second floor after security. Please show your boarding pass, and the staff will guide you. Have a pleasant journey!' }
        ],
        exercises: [
          {
            id: 'zh-ex12-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, where is the VIP lounge located?',
            options: ['安检前的一楼', '安检后的一楼', '安检前的二楼', '安检后的二楼'],
            correctAnswer: '安检后的二楼',
            explanation: 'The service staff says 贵宾室在安检后的二楼 (The VIP lounge is on the second floor after security).'
          },
          {
            id: 'zh-ex12-5-2',
            type: 'matching',
            question: 'Match the Chinese service terms with their English meanings',
            pairs: [
              { left: '服务', right: 'service' },
              { left: '礼仪', right: 'etiquette' },
              { left: '排队', right: 'to queue' },
              { left: '满意', right: 'satisfied' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex12-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "Thank you for your excellent service"',
            sourceText: 'Thank you for your excellent service',
            targetLanguage: 'zh',
            correctAnswer: '谢谢您的优质服务',
            hints: ['Use 谢谢 for "thank you"', '优质 means "excellent"', '服务 means "service"'],
            explanation: '谢谢您的优质服务 expresses appreciation for high-quality service'
          },
          {
            id: 'zh-ex12-5-4',
            type: 'speaking',
            question: 'Practice saying: "I\'m very satisfied with the airport service"',
            correctAnswer: '我对机场的服务很满意',
            explanation: 'This sentence uses 对...满意 to express satisfaction with a specific service'
          },
          {
            id: 'zh-ex12-5-5',
            type: 'writing',
            question: 'Write a paragraph describing a positive experience you had with service at an airport',
            correctAnswer: '上个月我在北京首都国际机场有一次很好的经历。当时我的航班延误了，但是机场的服务人员非常热情地帮助我。他们不仅为我提供了免费的餐券，还帮我改签了下一班航班。整个过程非常高效，工作人员态度很好，让我感到宾至如归。中国机场的服务真的很周到。',
            explanation: 'Excellent! You\'ve described a positive service experience using appropriate vocabulary and grammar structures, including 不仅...还... to list multiple positive aspects.'
          }
        ]
      },
      {
        id: 'zh-12-6',
        title: '综合实践：机场情景 Comprehensive Practice: Airport Scenarios',
        description: 'Put everything together in realistic airport situations',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 350,
        aiIntroduction: "恭喜你！You've learned so much about navigating airports in Chinese! Now let's put everything together in realistic scenarios. This comprehensive practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to handle a variety of situations at Chinese airports with confidence!",
        keyPoints: [
          'Integrating airport vocabulary in context',
          'Applying grammar in complex travel scenarios',
          'Navigating multiple airport situations',
          'Solving common travel problems',
          'Demonstrating cultural awareness in airport interactions'
        ],
        vocabulary: [
          { word: '实际应用', translation: 'practical application', pronunciation: 'shí jì yìng yòng' },
          { word: '综合能力', translation: 'comprehensive ability', pronunciation: 'zōng hé néng lì' },
          { word: '情景对话', translation: 'situational dialogue', pronunciation: 'qíng jǐng duì huà' },
          { word: '解决问题', translation: 'to solve problems', pronunciation: 'jiě jué wèn tí' },
          { word: '应对', translation: 'to cope with', pronunciation: 'yìng duì' },
          { word: '熟练', translation: 'proficient', pronunciation: 'shú liàn' },
          { word: '自信', translation: 'confidence', pronunciation: 'zì xìn' },
          { word: '流利', translation: 'fluent', pronunciation: 'liú lì' },
          { word: '准确', translation: 'accurate', pronunciation: 'zhǔn què' },
          { word: '得体', translation: 'appropriate', pronunciation: 'dé tǐ' }
        ],
        grammarPoints: [
          'Review of all previous grammar structures',
          'Complex sentence formation',
          'Combining multiple grammar points',
          'Practical application of learned patterns',
          'Register variation (formal vs. informal language)'
        ],
        culturalNote: "Navigating Chinese airports successfully requires both linguistic skills and cultural awareness. Understanding the emphasis on efficiency, respect for authority, and the balance between assertiveness and courtesy will help you have a positive experience. Chinese airports continue to evolve rapidly, with new technologies and procedures being introduced regularly. The ability to adapt quickly, remain patient during busy periods, and communicate basic needs in Chinese will significantly enhance your travel experience. Remember that staff are generally willing to help, even with language barriers, especially if approached with politeness and respect.",
        dialogue: [
          { speaker: '场景一：值机柜台 (Scene 1: Check-in Counter)', text: '', translation: '' },
          { speaker: '旅客 (Lǚ kè)', text: '您好，我要办理去上海的值机手续。', translation: 'Hello, I need to check in for my flight to Shanghai.' },
          { speaker: '值机员 (Zhí jī yuán)', text: '您好，请出示您的护照和订票信息。', translation: 'Hello, please show your passport and booking information.' },
          { speaker: '旅客 (Lǚ kè)', text: '给您。请问我可以选择靠窗的位置吗？', translation: 'Here you are. May I choose a window seat?' },
          { speaker: '值机员 (Zhí jī yuán)', text: '可以的。14A是靠窗的位置，可以吗？', translation: 'Yes, you can. 14A is a window seat, is that okay?' },
          { speaker: '旅客 (Lǚ kè)', text: '好的，谢谢。我的行李超重了怎么办？', translation: 'Yes, thank you. What if my luggage is overweight?' },
          { speaker: '值机员 (Zhí jī yuán)', text: '如果超重，需要支付额外费用，每公斤50元。', translation: 'If it\'s overweight, you\'ll need to pay an additional fee of 50 yuan per kilogram.' },
          { speaker: '场景二：安检 (Scene 2: Security Check)', text: '', translation: '' },
          { speaker: '安检人员 (Ān jiǎn rén yuán)', text: '请出示您的登机牌和护照。', translation: 'Please show your boarding pass and passport.' },
          { speaker: '旅客 (Lǚ kè)', text: '给您。', translation: 'Here you are.' },
          { speaker: '安检人员 (Ān jiǎn rén yuán)', text: '请把电脑和大型电子设备取出来，放在单独的托盘里。', translation: 'Please take out your laptop and large electronic devices and place them in a separate tray.' },
          { speaker: '旅客 (Lǚ kè)', text: '好的。我的水可以带过去吗？', translation: 'Okay. Can I bring my water through?' },
          { speaker: '安检人员 (Ān jiǎn rén yuán)', text: '不可以，超过100毫升的液体不能带入。您可以把水喝完或者扔掉。', translation: 'No, liquids over 100 milliliters cannot be brought in. You can finish your water or throw it away.' },
          { speaker: '场景三：登机口 (Scene 3: Boarding Gate)', text: '', translation: '' },
          { speaker: '机场广播 (Jī chǎng guǎng bō)', text: '各位旅客请注意，CA1234航班现在开始登机，请前往C12登机口。', translation: 'Attention all passengers, Flight CA1234 is now boarding. Please proceed to Gate C12.' },
          { speaker: '旅客 (Lǚ kè)', text: '请问，这是去上海的航班吗？', translation: 'Excuse me, is this the flight to Shanghai?' },
          { speaker: '登机口工作人员 (Dēng jī kǒu gōng zuò rén yuán)', text: '是的，这是CA1234航班，目的地是上海。请出示您的登机牌和护照。', translation: 'Yes, this is Flight CA1234 with destination Shanghai. Please show your boarding pass and passport.' },
          { speaker: '旅客 (Lǚ kè)', text: '给您。请问这个航班会准时起飞吗？', translation: 'Here you are. Will this flight depart on time?' },
          { speaker: '登机口工作人员 (Dēng jī kǒu gōng zuò rén yuán)', text: '是的，目前没有延误。祝您旅途愉快！', translation: 'Yes, there\'s no delay at the moment. Have a pleasant journey!' }
        ],
        exercises: [
          {
            id: 'zh-ex12-6-1',
            type: 'multipleChoice',
            question: 'According to Scene 1, how much is the fee for overweight luggage per kilogram?',
            options: ['30元', '40元', '50元', '60元'],
            correctAnswer: '50元',
            explanation: 'The check-in staff says 如果超重，需要支付额外费用，每公斤50元 (If it\'s overweight, you\'ll need to pay an additional fee of 50 yuan per kilogram).'
          },
          {
            id: 'zh-ex12-6-2',
            type: 'ordering',
            question: 'Put these airport procedures in the correct sequence',
            items: ['登机', '安检', '值机', '海关检查'],
            correctOrder: ['值机', '安检', '海关检查', '登机'],
            correctAnswer: '值机 安检 海关检查 登机',
            explanation: 'The correct sequence of airport procedures is: check-in → security check → customs inspection → boarding'
          },
          {
            id: 'zh-ex12-6-3',
            type: 'translation',
            question: 'Translate this complex sentence to Chinese: "If my flight is delayed, I\'ll need to change my connecting flight to Guangzhou"',
            sourceText: 'If my flight is delayed, I\'ll need to change my connecting flight to Guangzhou',
            targetLanguage: 'zh',
            correctAnswer: '如果我的航班延误了，我需要改签我去广州的转机航班',
            hints: ['Use 如果...就... for "if...then..."', '延误 means "delayed"', '转机航班 means "connecting flight"'],
            explanation: 'This sentence uses the conditional structure 如果...就... (with implied 就) to describe a potential situation and its consequence'
          },
          {
            id: 'zh-ex12-6-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "Although I arrived at the airport two hours early, I still almost missed my flight because the security line was too long"',
            correctAnswer: '虽然我提前两个小时到了机场，但是因为安检排队太长，我还是差点儿误机',
            explanation: 'This sentence combines 虽然...但是... (although...but...) with 因为 (because) to explain a complex situation'
          },
          {
            id: 'zh-ex12-6-5',
            type: 'writing',
            question: 'Write a paragraph describing your experience going through an airport, from check-in to boarding',
            correctAnswer: '今天我去机场坐飞机。首先，我在值机柜台办理了登机手续，托运了一件行李。然后，我去了安检，把电脑和手机放在托盘里，通过了安检门。安检后，我在候机厅等待，去了免税店看了看。登机前，我去了洗手间，然后听到广播通知开始登机。我出示了登机牌和护照，顺利登机了。整个过程很顺利，机场的工作人员都很有礼貌，服务很好。',
            explanation: 'Excellent! You\'ve created a comprehensive description of the airport process using appropriate vocabulary, correct sequence, and various grammar structures from this chapter.'
          }
        ]
      }
    ]
  };
  
  export { chapterTwelve, type Chapter, type Exercise, type Lesson };
