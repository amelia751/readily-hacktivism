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
  
  const chapterThirteen: Chapter = {
    id: 'zh-beginner-13',
    title: '天气 Weather',
    description: 'Master essential vocabulary and expressions for discussing weather patterns and forecasts',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 180, // 3 hours total
    difficulty: 'A1',
    culturalTheme: 'Chinese Weather Concepts and Seasonal Customs',
    objectives: [
      'Learn essential weather vocabulary and expressions',
      'Master describing different weather conditions',
      'Understand how to compare weather between locations',
      'Develop skills for making simple weather forecasts',
      'Explore cultural aspects of weather in Chinese society'
    ],
    totalXP: 1200,
    lessons: [
      {
        id: 'zh-13-1',
        title: '基本天气词汇 Basic Weather Vocabulary',
        description: 'Learn essential terms for describing weather conditions',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！Weather is a perfect conversation starter in any language. Today we'll learn essential Chinese vocabulary for describing various weather conditions. From sunny days to stormy nights, you'll be able to discuss the weather fluently and understand weather forecasts. This practical vocabulary will help you connect with Chinese speakers in everyday situations!",
        keyPoints: [
          'Basic weather condition terminology',
          'Temperature and climate vocabulary',
          'Weather-related verbs and expressions',
          'Common weather phrases and idioms',
          'Understanding simple weather descriptions'
        ],
        vocabulary: [
          { word: '天气', translation: 'weather', pronunciation: 'tiān qì' },
          { word: '晴天', translation: 'sunny day', pronunciation: 'qíng tiān' },
          { word: '阴天', translation: 'cloudy day', pronunciation: 'yīn tiān' },
          { word: '多云', translation: 'partly cloudy', pronunciation: 'duō yún' },
          { word: '下雨', translation: 'to rain', pronunciation: 'xià yǔ' },
          { word: '下雪', translation: 'to snow', pronunciation: 'xià xuě' },
          { word: '刮风', translation: 'to be windy', pronunciation: 'guā fēng' },
          { word: '打雷', translation: 'thunder', pronunciation: 'dǎ léi' },
          { word: '闪电', translation: 'lightning', pronunciation: 'shǎn diàn' },
          { word: '雾', translation: 'fog', pronunciation: 'wù' },
          { word: '霾', translation: 'haze/smog', pronunciation: 'mái' },
          { word: '温度', translation: 'temperature', pronunciation: 'wēn dù' },
          { word: '湿度', translation: 'humidity', pronunciation: 'shī dù' },
          { word: '热', translation: 'hot', pronunciation: 'rè' },
          { word: '冷', translation: 'cold', pronunciation: 'lěng' },
          { word: '暖和', translation: 'warm', pronunciation: 'nuǎn huo' },
          { word: '凉快', translation: 'cool', pronunciation: 'liáng kuai' },
          { word: '度', translation: 'degree', pronunciation: 'dù' },
          { word: '零下', translation: 'below zero', pronunciation: 'líng xià' },
          { word: '零上', translation: 'above zero', pronunciation: 'líng shàng' }
        ],
        grammarPoints: [
          'The structure 今天+天气+怎么样 (jīn tiān + tiān qì + zěn me yàng) for "How\'s the weather today?"',
          'Weather verbs with 下 (xià) for precipitation: 下雨 (xià yǔ), 下雪 (xià xuě)',
          'The particle 了 (le) for change of state in weather: 天气变热了 (tiān qì biàn rè le)',
          'The structure 太...了 (tài...le) for emphasis with weather adjectives',
          'The adverb 很 (hěn) with weather adjectives: 很热 (hěn rè), 很冷 (hěn lěng)'
        ],
        culturalNote: "Weather is a common conversation topic in China, as it is in many cultures. Chinese people are very conscious of temperature changes and often advise each other to dress appropriately for the weather. The concept of 'getting cold' (着凉, zháo liáng) is taken seriously as a health concern. In traditional Chinese medicine, weather is believed to affect health directly, with concepts like 'wind cold' (风寒, fēng hán) or 'summer heat' (暑热, shǔ rè) describing both weather conditions and their effects on the body. Chinese people often use weather-related idioms to describe situations or emotions, such as '晴天霹雳' (qíng tiān pī lì, 'a bolt from the blue') for a sudden shock.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '早上好，王芳！今天天气怎么样？', translation: 'Good morning, Wang Fang! How\'s the weather today?' },
          { speaker: '王芳 (Wáng Fāng)', text: '早上好！今天天气很好，是晴天。', translation: 'Good morning! The weather is very good today, it\'s sunny.' },
          { speaker: '李明 (Lǐ Míng)', text: '温度怎么样？热不热？', translation: 'How\'s the temperature? Is it hot?' },
          { speaker: '王芳 (Wáng Fāng)', text: '现在不热，很凉快，大概二十度。但是下午会变热，可能到三十度。', translation: 'It\'s not hot now, it\'s cool, about 20 degrees. But it will get hot in the afternoon, possibly reaching 30 degrees.' },
          { speaker: '李明 (Lǐ Míng)', text: '昨天下雨了，今天终于是晴天了。', translation: 'It rained yesterday, finally it\'s sunny today.' },
          { speaker: '王芳 (Wáng Fāng)', text: '是啊，但是天气预报说明天又要下雨了。', translation: 'Yes, but the weather forecast says it will rain again tomorrow.' },
          { speaker: '李明 (Lǐ Míng)', text: '真的吗？会下大雨吗？', translation: 'Really? Will it rain heavily?' },
          { speaker: '王芳 (Wáng Fāng)', text: '不会，只是小雨。不过可能会刮风，你明天出门要带伞。', translation: 'No, just light rain. But it might be windy, you should bring an umbrella when you go out tomorrow.' }
        ],
        exercises: [
          {
            id: 'zh-ex13-1-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what will the weather be like tomorrow?',
            options: ['晴天', '阴天', '下雨', '下雪'],
            correctAnswer: '下雨',
            explanation: 'Wang Fang says 天气预报说明天又要下雨了 (the weather forecast says it will rain again tomorrow).'
          },
          {
            id: 'zh-ex13-1-2',
            type: 'matching',
            question: 'Match the Chinese weather terms with their English meanings',
            pairs: [
              { left: '晴天', right: 'sunny day' },
              { left: '下雨', right: 'to rain' },
              { left: '刮风', right: 'to be windy' },
              { left: '多云', right: 'partly cloudy' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex13-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "Today is very hot, about 35 degrees"',
            sourceText: 'Today is very hot, about 35 degrees',
            targetLanguage: 'zh',
            correctAnswer: '今天很热，大概三十五度',
            hints: ['Use 很热 for "very hot"', '大概 means "about"', '度 means "degree"'],
            explanation: '今天很热，大概三十五度 correctly describes the temperature using the structure subject + 很 + adjective'
          },
          {
            id: 'zh-ex13-1-4',
            type: 'speaking',
            question: 'Practice asking: "How\'s the weather in Beijing today?"',
            correctAnswer: '今天北京的天气怎么样？',
            explanation: 'This question uses the structure location + 的 + 天气 + 怎么样 to ask about weather in a specific place'
          },
          {
            id: 'zh-ex13-1-5',
            type: 'fillBlank',
            question: 'Complete: "昨天_____了，今天是_____天。" (It snowed yesterday, today is a cloudy day.)',
            options: ['下雨', '下雪', '晴', '阴'],
            correctAnswer: ['下雪', '阴'],
            explanation: '下雪 (xià xuě) means "to snow" and 阴天 (yīn tiān) means "cloudy day"'
          }
        ]
      },
      {
        id: 'zh-13-2',
        title: '描述天气变化 Describing Weather Changes',
        description: 'Learn to discuss weather patterns and changes over time',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "很好！Weather is constantly changing, and being able to describe these changes is important for daily conversations. Today we'll learn how to discuss weather patterns, transitions between seasons, and changes throughout the day. You'll master the vocabulary and grammar needed to express how weather conditions evolve over time!",
        keyPoints: [
          'Vocabulary for weather changes and transitions',
          'Describing weather patterns over time',
          'Expressing sudden weather changes',
          'Seasonal weather transitions',
          'Daily weather fluctuations'
        ],
        vocabulary: [
          { word: '变化', translation: 'change', pronunciation: 'biàn huà' },
          { word: '天气变化', translation: 'weather change', pronunciation: 'tiān qì biàn huà' },
          { word: '转晴', translation: 'to clear up', pronunciation: 'zhuǎn qíng' },
          { word: '转阴', translation: 'to become cloudy', pronunciation: 'zhuǎn yīn' },
          { word: '放晴', translation: 'to clear up (after rain)', pronunciation: 'fàng qíng' },
          { word: '转凉', translation: 'to become cool', pronunciation: 'zhuǎn liáng' },
          { word: '变热', translation: 'to become hot', pronunciation: 'biàn rè' },
          { word: '变冷', translation: 'to become cold', pronunciation: 'biàn lěng' },
          { word: '升温', translation: 'temperature rise', pronunciation: 'shēng wēn' },
          { word: '降温', translation: 'temperature drop', pronunciation: 'jiàng wēn' },
          { word: '忽然', translation: 'suddenly', pronunciation: 'hū rán' },
          { word: '逐渐', translation: 'gradually', pronunciation: 'zhú jiàn' },
          { word: '持续', translation: 'to continue/persist', pronunciation: 'chí xù' },
          { word: '天气预报', translation: 'weather forecast', pronunciation: 'tiān qì yù bào' },
          { word: '气候', translation: 'climate', pronunciation: 'qì hòu' },
          { word: '气象', translation: 'meteorology', pronunciation: 'qì xiàng' },
          { word: '天气趋势', translation: 'weather trend', pronunciation: 'tiān qì qū shì' }
        ],
        grammarPoints: [
          'The particle 了 (le) for indicating change: 天气变冷了 (tiān qì biàn lěng le)',
          'The structure 越来越... (yuè lái yuè...) for "more and more...": 天气越来越热 (tiān qì yuè lái yuè rè)',
          'The structure 从...到... (cóng...dào...) for describing change over time',
          'The adverb 突然 (tū rán) for sudden changes',
          'The structure 先...然后... (xiān...rán hòu...) for sequential weather changes'
        ],
        culturalNote: "Chinese people are very attentive to weather changes and their potential health impacts. There's a traditional concept called '穿衣指数' (chuān yī zhǐ shù, 'clothing index') in Chinese weather forecasts that suggests appropriate clothing for the day's weather. The traditional Chinese calendar divides the year into 24 solar terms (二十四节气, èr shí sì jié qì), each associated with specific weather patterns and agricultural activities. These solar terms, such as '立春' (lì chūn, 'Beginning of Spring') or '小暑' (xiǎo shǔ, 'Minor Heat'), are still referenced in modern weather discussions and influence how people perceive seasonal transitions.",
        dialogue: [
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '同学们，最近天气变化很大，你们注意到了吗？', translation: 'Students, have you noticed the significant weather changes recently?' },
          { speaker: '小明 (Xiǎo Míng)', text: '是的，上周还很热，这周突然变冷了。', translation: 'Yes, it was still hot last week, but this week it suddenly became cold.' },
          { speaker: '小红 (Xiǎo Hóng)', text: '而且早晚温差很大，早上很冷，中午又变热了。', translation: 'And there\'s a big temperature difference between morning and evening. It\'s cold in the morning, then gets hot again at noon.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '这是秋天的特点。天气预报说这周气温会逐渐降低。', translation: 'This is characteristic of autumn. The weather forecast says temperatures will gradually decrease this week.' },
          { speaker: '小明 (Xiǎo Míng)', text: '昨天还下雨了，但是雨后天气转晴，非常舒服。', translation: 'It also rained yesterday, but after the rain, the weather cleared up and was very comfortable.' },
          { speaker: '小红 (Xiǎo Hóng)', text: '是啊，我喜欢秋高气爽的感觉。不过，天气越来越冷了，冬天快到了。', translation: 'Yes, I like the feeling of clear autumn days. However, the weather is getting colder, winter is coming soon.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '对，北京的冬天很冷，温度会降到零下。大家要注意增加衣物，预防感冒。', translation: 'Right, Beijing\'s winter is very cold, with temperatures dropping below zero. Everyone should add more clothing to prevent catching a cold.' },
          { speaker: '小明 (Xiǎo Míng)', text: '老师，您觉得明天会下雪吗？', translation: 'Teacher, do you think it will snow tomorrow?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '根据天气预报，明天气温会继续下降，但是不会下雪，可能会有大风。', translation: 'According to the weather forecast, the temperature will continue to drop tomorrow, but it won\'t snow. There might be strong winds.' }
        ],
        exercises: [
          {
            id: 'zh-ex13-2-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is characteristic of autumn?',
            options: ['持续高温', '经常下雪', '温度稳定', '早晚温差大'],
            correctAnswer: '早晚温差大',
            explanation: 'The teacher says 这是秋天的特点 in response to the comment about big temperature differences between morning and evening.'
          },
          {
            id: 'zh-ex13-2-2',
            type: 'matching',
            question: 'Match the Chinese weather change terms with their English meanings',
            pairs: [
              { left: '转晴', right: 'to clear up' },
              { left: '变冷', right: 'to become cold' },
              { left: '降温', right: 'temperature drop' },
              { left: '持续', right: 'to continue/persist' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex13-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "The weather is getting hotter and hotter"',
            sourceText: 'The weather is getting hotter and hotter',
            targetLanguage: 'zh',
            correctAnswer: '天气越来越热',
            hints: ['Use 越来越 for "more and more"', '热 means "hot"'],
            explanation: '天气越来越热 uses the structure 越来越... to express an increasing trend'
          },
          {
            id: 'zh-ex13-2-4',
            type: 'speaking',
            question: 'Practice saying: "Yesterday it was raining, but today the weather has cleared up"',
            correctAnswer: '昨天下雨了，但是今天天气转晴了',
            explanation: 'This sentence uses 转晴 (zhuǎn qíng) to describe the weather clearing up after rain'
          },
          {
            id: 'zh-ex13-2-5',
            type: 'fillBlank',
            question: 'Complete: "根据天气预报，明天气温会_____，可能会有大风。" (According to the weather forecast, the temperature will continue to drop tomorrow, and there might be strong winds.)',
            options: ['升高', '继续下降', '保持不变', '波动'],
            correctAnswer: '继续下降',
            explanation: '继续下降 (jì xù xià jiàng) means "continue to drop" and is the appropriate phrase for describing decreasing temperatures'
          }
        ]
      },
      {
        id: 'zh-13-3',
        title: '比较不同地区的天气 Comparing Weather in Different Locations',
        description: 'Learn to compare and contrast weather conditions across different places',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！China spans many climate zones, from tropical Hainan to subarctic Heilongjiang. Today we'll learn how to compare weather conditions between different locations, discuss regional climate characteristics, and understand geographical weather variations. This knowledge will help you engage in more sophisticated weather conversations and better understand China's diverse climate patterns!",
        keyPoints: [
          'Comparing weather between different locations',
          'Regional climate vocabulary and expressions',
          'Geographical weather variations',
          'Comparative structures for weather discussions',
          'Climate zone terminology'
        ],
        vocabulary: [
          { word: '比较', translation: 'to compare', pronunciation: 'bǐ jiào' },
          { word: '地区', translation: 'region/area', pronunciation: 'dì qū' },
          { word: '北方', translation: 'north/northern region', pronunciation: 'běi fāng' },
          { word: '南方', translation: 'south/southern region', pronunciation: 'nán fāng' },
          { word: '东部', translation: 'eastern region', pronunciation: 'dōng bù' },
          { word: '西部', translation: 'western region', pronunciation: 'xī bù' },
          { word: '沿海', translation: 'coastal', pronunciation: 'yán hǎi' },
          { word: '内陆', translation: 'inland', pronunciation: 'nèi lù' },
          { word: '高原', translation: 'plateau', pronunciation: 'gāo yuán' },
          { word: '平原', translation: 'plain', pronunciation: 'píng yuán' },
          { word: '干燥', translation: 'dry', pronunciation: 'gān zào' },
          { word: '潮湿', translation: 'humid', pronunciation: 'cháo shī' },
          { word: '气候', translation: 'climate', pronunciation: 'qì hòu' },
          { word: '热带', translation: 'tropical', pronunciation: 'rè dài' },
          { word: '温带', translation: 'temperate', pronunciation: 'wēn dài' },
          { word: '寒带', translation: 'frigid zone', pronunciation: 'hán dài' },
          { word: '四季', translation: 'four seasons', pronunciation: 'sì jì' },
          { word: '气候带', translation: 'climate zone', pronunciation: 'qì hòu dài' }
        ],
        grammarPoints: [
          'Comparative sentences with 比 (bǐ): 北京比上海冷 (běi jīng bǐ shàng hǎi lěng)',
          'The structure 跟...一样 (gēn...yí yàng) for expressing similarity',
          'The structure 没有...那么... (méi yǒu...nà me...) for negative comparison',
          'The structure 最 (zuì) + adjective for superlatives',
          'The adverb 比较 (bǐ jiào) meaning "relatively/quite"'
        ],
        culturalNote: "China's vast territory encompasses almost every climate type, which has profoundly influenced regional cultures, architecture, cuisine, and lifestyles. The traditional North-South divide (南北差异, nán běi chā yì) refers not only to geographical separation but also to cultural differences partly shaped by climate. Northern Chinese homes traditionally feature kang (炕, kàng) - heated brick beds - to combat harsh winters, while southern architecture emphasizes ventilation for humid summers. Chinese people are very aware of regional climate differences and often discuss them when meeting people from different regions. There's a saying: '北方人怕热，南方人怕冷' (běi fāng rén pà rè, nán fāng rén pà lěng) meaning 'Northerners fear heat, Southerners fear cold,' reflecting how people adapt to their native climate.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '今天我们来讨论中国不同地区的天气和气候。', translation: 'Today we\'ll discuss the weather and climate in different regions of China.' },
          { speaker: '李明 (Lǐ Míng)', text: '老师，我是北京人。北京的冬天比南方冷多了，对吗？', translation: 'Teacher, I\'m from Beijing. Beijing\'s winter is much colder than the south, right?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '是的，北方的冬天比南方冷得多。比如，北京的冬天经常零下，但是广州几乎不会结冰。', translation: 'Yes, northern winters are much colder than southern ones. For example, Beijing\'s winter is often below zero, but Guangzhou almost never freezes.' },
          { speaker: '张华 (Zhāng Huá)', text: '我是上海人。上海比北京潮湿，特别是夏天，又热又潮湿。', translation: 'I\'m from Shanghai. Shanghai is more humid than Beijing, especially in summer - it\'s both hot and humid.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '没错。沿海城市通常比内陆城市潮湿。西部地区，比如新疆，气候比较干燥。', translation: 'That\'s right. Coastal cities are usually more humid than inland cities. Western regions, like Xinjiang, have a relatively dry climate.' },
          { speaker: '刘芳 (Liú Fāng)', text: '我去过云南。那里的气候很特别，被称为"四季如春"。', translation: 'I\'ve been to Yunnan. The climate there is very special, known as "spring all year round."' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '是的，因为云南是高原地区，海拔高，所以气温比较适中。中国最热的地方是吐鲁番，夏天温度可以达到四十多度。', translation: 'Yes, because Yunnan is a plateau region with high altitude, so the temperature is relatively moderate. The hottest place in China is Turpan, where summer temperatures can reach over 40 degrees.' },
          { speaker: '李明 (Lǐ Míng)', text: '那最冷的地方是哪里？', translation: 'Then where is the coldest place?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '最冷的地方是黑龙江的漠河，冬天可以到零下四十度。跟北京比，北京的冬天就不算太冷了。', translation: 'The coldest place is Mohe in Heilongjiang, where winter temperatures can reach minus 40 degrees. Compared to that, Beijing\'s winter isn\'t that cold.' }
        ],
        exercises: [
          {
            id: 'zh-ex13-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, which place is known as "spring all year round"?',
            options: ['北京', '上海', '云南', '新疆'],
            correctAnswer: '云南',
            explanation: 'Liu Fang mentions that Yunnan\'s climate is special and known as "四季如春" (spring all year round).'
          },
          {
            id: 'zh-ex13-3-2',
            type: 'matching',
            question: 'Match the Chinese regional climate terms with their English meanings',
            pairs: [
              { left: '北方', right: 'northern region' },
              { left: '沿海', right: 'coastal' },
              { left: '内陆', right: 'inland' },
              { left: '高原', right: 'plateau' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex13-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "Shanghai is more humid than Beijing"',
            sourceText: 'Shanghai is more humid than Beijing',
            targetLanguage: 'zh',
            correctAnswer: '上海比北京潮湿',
            hints: ['Use 比 for comparison', '潮湿 means "humid"'],
            explanation: '上海比北京潮湿 uses the comparative structure with 比 to compare humidity levels'
          },
          {
            id: 'zh-ex13-3-4',
            type: 'speaking',
            question: 'Practice saying: "The winter in the north is much colder than in the south"',
            correctAnswer: '北方的冬天比南方冷得多',
            explanation: 'This sentence uses 比...冷得多 to express that something is much colder than something else'
          },
          {
            id: 'zh-ex13-3-5',
            type: 'fillBlank',
            question: 'Complete: "中国最热的地方是_____，夏天温度可以达到四十多度。" (The hottest place in China is Turpan, where summer temperatures can reach over 40 degrees.)',
            options: ['北京', '上海', '吐鲁番', '漠河'],
            correctAnswer: '吐鲁番',
            explanation: '吐鲁番 (tǔ lǔ fān) is mentioned in the dialogue as the hottest place in China'
          }
        ]
      },
      {
        id: 'zh-13-4',
        title: '天气预报 Weather Forecasts',
        description: 'Learn to understand and create simple weather forecasts',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 270,
        aiIntroduction: "很棒！Weather forecasts are essential for planning activities and preparing for changing conditions. Today we'll learn how to understand Chinese weather forecasts and make simple predictions ourselves. You'll master the vocabulary and structures used in forecasting, helping you plan your activities based on expected weather conditions!",
        keyPoints: [
          'Weather forecast terminology',
          'Making simple weather predictions',
          'Understanding forecast probability expressions',
          'Time frames in weather forecasts',
          'Planning activities based on weather'
        ],
        vocabulary: [
          { word: '天气预报', translation: 'weather forecast', pronunciation: 'tiān qì yù bào' },
          { word: '预测', translation: 'to predict/forecast', pronunciation: 'yù cè' },
          { word: '可能', translation: 'possibly/might', pronunciation: 'kě néng' },
          { word: '可能性', translation: 'possibility/probability', pronunciation: 'kě néng xìng' },
          { word: '预计', translation: 'to estimate/expect', pronunciation: 'yù jì' },
          { word: '将会', translation: 'will (formal)', pronunciation: 'jiāng huì' },
          { word: '未来', translation: 'future', pronunciation: 'wèi lái' },
          { word: '明天', translation: 'tomorrow', pronunciation: 'míng tiān' },
          { word: '后天', translation: 'day after tomorrow', pronunciation: 'hòu tiān' },
          { word: '这周', translation: 'this week', pronunciation: 'zhè zhōu' },
          { word: '下周', translation: 'next week', pronunciation: 'xià zhōu' },
          { word: '降水概率', translation: 'precipitation probability', pronunciation: 'jiàng shuǐ gài lǜ' },
          { word: '阵雨', translation: 'shower', pronunciation: 'zhèn yǔ' },
          { word: '雷阵雨', translation: 'thundershower', pronunciation: 'léi zhèn yǔ' },
          { word: '大雨', translation: 'heavy rain', pronunciation: 'dà yǔ' },
          { word: '小雨', translation: 'light rain', pronunciation: 'xiǎo yǔ' },
          { word: '暴雨', translation: 'rainstorm', pronunciation: 'bào yǔ' },
          { word: '天气趋势', translation: 'weather trend', pronunciation: 'tiān qì qū shì' },
          { word: '气象台', translation: 'meteorological station', pronunciation: 'qì xiàng tái' }
        ],
        grammarPoints: [
          'The modal verb 会 (huì) for future predictions: 明天会下雨 (míng tiān huì xià yǔ)',
          'The structure 可能会 (kě néng huì) for "might/may": 明天可能会下雨 (míng tiān kě néng huì xià yǔ)',
          'The structure 大概 (dà gài) for approximation: 大概二十度 (dà gài èr shí dù)',
          'The structure 应该 (yīng gāi) for "should/probably": 明天应该是晴天 (míng tiān yīng gāi shì qíng tiān)',
          'The structure 如果...就... (rú guǒ...jiù...) for conditional weather statements'
        ],
        culturalNote: "Weather forecasts in China are taken very seriously, especially with the country's history of agricultural dependence and natural disasters. The China Meteorological Administration provides detailed forecasts through various media channels. Chinese weather reports often include practical advice like the '穿衣指数' (chuān yī zhǐ shù, 'clothing index') suggesting what to wear, or the '洗车指数' (xǐ chē zhǐ shù, 'car-washing index') indicating if it's a good day to wash your car. Mobile weather apps are extremely popular, with many Chinese checking them daily. During extreme weather events like typhoons or heavy pollution days, government alerts are sent directly to mobile phones. Weather forecasting terminology in Chinese can be quite precise, with specific terms for different intensities of rain, snow, and wind.",
        dialogue: [
          { speaker: '电视主持人 (Diàn shì zhǔ chí rén)', text: '现在播报今天的天气预报。', translation: 'Now for today\'s weather forecast.' },
          { speaker: '电视主持人 (Diàn shì zhǔ chí rén)', text: '北京今天晴转多云，气温18到26度，微风。明天多云转阴，有阵雨，气温16到24度。', translation: 'Beijing today will be sunny turning to partly cloudy, temperature 18 to 26 degrees, light breeze. Tomorrow will be partly cloudy turning to overcast with showers, temperature 16 to 24 degrees.' },
          { speaker: '李明 (Lǐ Míng)', text: '听起来明天会下雨，我们的野餐可能要取消了。', translation: 'Sounds like it will rain tomorrow, we might have to cancel our picnic.' },
          { speaker: '王芳 (Wáng Fāng)', text: '不一定，预报说的是阵雨，可能只下一会儿。我们可以等天气预报更新后再决定。', translation: 'Not necessarily, the forecast mentions showers, which might only last a short while. We can wait for an updated forecast before deciding.' },
          { speaker: '李明 (Lǐ Míng)', text: '好主意。你知道后天的天气预报吗？', translation: 'Good idea. Do you know the forecast for the day after tomorrow?' },
          { speaker: '王芳 (Wáng Fāng)', text: '我看了手机上的天气预报，后天应该是晴天，气温会回升到28度。', translation: 'I checked the weather forecast on my phone, the day after tomorrow should be sunny with temperatures rising back to 28 degrees.' },
          { speaker: '李明 (Lǐ Míng)', text: '那太好了！如果明天下雨，我们可以把野餐改到后天。', translation: 'That\'s great! If it rains tomorrow, we can reschedule the picnic for the day after tomorrow.' },
          { speaker: '王芳 (Wáng Fāng)', text: '对。不过天气预报有时候不太准确，我们还是要关注最新的预报。', translation: 'Right. But weather forecasts are sometimes inaccurate, so we should keep an eye on the latest updates.' }
        ],
        exercises: [
          {
            id: 'zh-ex13-4-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is the weather forecast for tomorrow?',
            options: ['晴天', '多云转阴，有阵雨', '晴转多云', '阴天转晴'],
            correctAnswer: '多云转阴，有阵雨',
            explanation: 'The TV host says 明天多云转阴，有阵雨 (Tomorrow will be partly cloudy turning to overcast with showers).'
          },
          {
            id: 'zh-ex13-4-2',
            type: 'matching',
            question: 'Match the Chinese forecast terms with their English meanings',
            pairs: [
              { left: '阵雨', right: 'shower' },
              { left: '气温', right: 'temperature' },
              { left: '预计', right: 'to estimate/expect' },
              { left: '可能性', right: 'possibility/probability' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex13-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "According to the weather forecast, it will probably rain tomorrow"',
            sourceText: 'According to the weather forecast, it will probably rain tomorrow',
            targetLanguage: 'zh',
            correctAnswer: '根据天气预报，明天可能会下雨',
            hints: ['Use 根据 for "according to"', '可能会 means "probably will"'],
            explanation: '根据天气预报，明天可能会下雨 correctly uses 根据 to cite the source and 可能会 to express probability'
          },
          {
            id: 'zh-ex13-4-4',
            type: 'speaking',
            question: 'Practice saying: "If it\'s sunny tomorrow, we can go to the park"',
            correctAnswer: '如果明天是晴天，我们可以去公园',
            explanation: 'This sentence uses the conditional structure 如果...就... (with implied 就) to discuss plans based on weather'
          },
          {
            id: 'zh-ex13-4-5',
            type: 'fillBlank',
            question: 'Complete: "北京今天晴转多云，气温_____到_____度，微风。" (Beijing today will be sunny turning to partly cloudy, temperature 18 to 26 degrees, light breeze.)',
            options: ['十八', '二十六', '十六', '二十四'],
            correctAnswer: ['十八', '二十六'],
            explanation: 'The temperature range mentioned in the dialogue is 18 to 26 degrees'
          }
        ]
      },
      {
        id: 'zh-13-5',
        title: '天气与活动规划 Weather and Activity Planning',
        description: 'Learn to plan activities based on weather conditions',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "太棒了！Weather significantly influences our daily plans and activities. Today we'll learn how to discuss activity planning based on weather conditions, make alternative arrangements for bad weather, and express preferences for different weather types. These practical skills will help you coordinate social activities and travel plans in Chinese!",
        keyPoints: [
          'Planning activities based on weather',
          'Discussing weather preferences for different activities',
          'Making alternative arrangements for bad weather',
          'Weather-appropriate clothing and preparations',
          'Seasonal activities and weather considerations'
        ],
        vocabulary: [
          { word: '计划', translation: 'plan', pronunciation: 'jì huà' },
          { word: '安排', translation: 'to arrange', pronunciation: 'ān pái' },
          { word: '活动', translation: 'activity', pronunciation: 'huó dòng' },
          { word: '户外活动', translation: 'outdoor activity', pronunciation: 'hù wài huó dòng' },
          { word: '室内活动', translation: 'indoor activity', pronunciation: 'shì nèi huó dòng' },
          { word: '取消', translation: 'to cancel', pronunciation: 'qǔ xiāo' },
          { word: '延期', translation: 'to postpone', pronunciation: 'yán qī' },
          { word: '改期', translation: 'to reschedule', pronunciation: 'gǎi qī' },
          { word: '适合', translation: 'suitable', pronunciation: 'shì hé' },
          { word: '不适合', translation: 'unsuitable', pronunciation: 'bù shì hé' },
          { word: '带伞', translation: 'to bring an umbrella', pronunciation: 'dài sǎn' },
          { word: '穿', translation: 'to wear', pronunciation: 'chuān' },
          { word: '穿衣服', translation: 'to dress', pronunciation: 'chuān yī fu' },
          { word: '防晒霜', translation: 'sunscreen', pronunciation: 'fáng shài shuāng' },
          { word: '雨衣', translation: 'raincoat', pronunciation: 'yǔ yī' },
          { word: '雨伞', translation: 'umbrella', pronunciation: 'yǔ sǎn' },
          { word: '太阳镜', translation: 'sunglasses', pronunciation: 'tài yáng jìng' },
          { word: '备选方案', translation: 'alternative plan', pronunciation: 'bèi xuǎn fāng àn' }
        ],
        grammarPoints: [
          'The structure 如果...就... (rú guǒ...jiù...) for weather-dependent plans',
          'The structure 要是...的话 (yào shì...de huà) for hypothetical situations',
          'The structure 适合 (shì hé) + activity for suitability',
          'The structure 因为...所以... (yīn wèi...suǒ yǐ...) for weather-based reasoning',
          'The structure 建议 (jiàn yì) for making suggestions based on weather'
        ],
        culturalNote: "Chinese people often plan activities with careful consideration of weather conditions. The concept of '天人合一' (tiān rén hé yī, 'unity of heaven and humanity') in traditional Chinese philosophy emphasizes harmony with natural conditions, including weather. Many traditional Chinese festivals are tied to seasonal weather patterns, such as the Dragon Boat Festival during early summer rains or the Mid-Autumn Festival during harvest season. In modern China, air quality has become an important factor in outdoor activity planning, especially in major cities. Many Chinese use dedicated apps that combine weather and air quality information. Chinese people are generally quite adaptable to weather changes and often have ready alternatives for different conditions.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '王芳，这个周末天气预报说是晴天，我们去爬山吧？', translation: 'Wang Fang, the weather forecast says it will be sunny this weekend. Shall we go hiking?' },
          { speaker: '王芳 (Wáng Fāng)', text: '好主意！不过我刚看了最新的天气预报，周六可能有阵雨，周日才是晴天。', translation: 'Good idea! But I just checked the latest forecast, there might be showers on Saturday, only Sunday will be sunny.' },
          { speaker: '李明 (Lǐ Míng)', text: '那我们周日去爬山吧。如果周六下雨，我们可以去看电影。', translation: 'Then let\'s go hiking on Sunday. If it rains on Saturday, we can go see a movie.' },
          { speaker: '王芳 (Wáng Fāng)', text: '好的。周日爬山需要带什么？', translation: 'Okay. What should we bring for hiking on Sunday?' },
          { speaker: '李明 (Lǐ Míng)', text: '天气预报说周日气温会达到30度，很热，所以要带足够的水和防晒霜。', translation: 'The weather forecast says the temperature will reach 30 degrees on Sunday, very hot, so bring enough water and sunscreen.' },
          { speaker: '王芳 (Wáng Fāng)', text: '明白了。我还会带太阳镜和帽子。你觉得需要带雨伞吗？以防万一。', translation: 'Got it. I\'ll also bring sunglasses and a hat. Do you think we need to bring umbrellas? Just in case.' },
          { speaker: '李明 (Lǐ Míng)', text: '好主意，山上的天气变化很快。如果突然下雨，我们就下山。', translation: 'Good idea, the weather in the mountains can change quickly. If it suddenly rains, we\'ll come down the mountain.' },
          { speaker: '王芳 (Wáng Fāng)', text: '对了，如果周日天气不好，我们的备选方案是什么？', translation: 'By the way, what\'s our alternative plan if the weather is bad on Sunday?' },
          { speaker: '李明 (Lǐ Míng)', text: '如果周日也下雨，我们可以去博物馆。那是室内活动，不受天气影响。', translation: 'If it also rains on Sunday, we can go to the museum. That\'s an indoor activity, not affected by weather.' }
        ],
        exercises: [
          {
            id: 'zh-ex13-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is the alternative plan if it rains on Sunday?',
            options: ['去看电影', '去爬山', '去博物馆', '待在家里'],
            correctAnswer: '去博物馆',
            explanation: 'Li Ming says 如果周日也下雨，我们可以去博物馆 (If it also rains on Sunday, we can go to the museum).'
          },
          {
            id: 'zh-ex13-5-2',
            type: 'matching',
            question: 'Match the Chinese weather preparation terms with their English meanings',
            pairs: [
              { left: '防晒霜', right: 'sunscreen' },
              { left: '雨伞', right: 'umbrella' },
              { left: '太阳镜', right: 'sunglasses' },
              { left: '备选方案', right: 'alternative plan' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex13-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "If it\'s too hot tomorrow, we should go swimming instead of hiking"',
            sourceText: 'If it\'s too hot tomorrow, we should go swimming instead of hiking',
            targetLanguage: 'zh',
            correctAnswer: '如果明天太热了，我们应该去游泳而不是爬山',
            hints: ['Use 如果...就... for "if...then..."', '应该 means "should"', '而不是 means "instead of"'],
            explanation: '如果明天太热了，我们应该去游泳而不是爬山 uses the conditional structure to suggest an alternative activity based on weather'
          },
          {
            id: 'zh-ex13-5-4',
            type: 'speaking',
            question: 'Practice saying: "Rainy weather is suitable for reading books at home"',
            correctAnswer: '下雨天适合在家看书',
            explanation: 'This sentence uses 适合 (shì hé) to express that an activity is suitable for a particular weather condition'
          },
          {
            id: 'zh-ex13-5-5',
            type: 'writing',
            question: 'Write a paragraph about your preferred activities for different weather conditions',
            correctAnswer: '我喜欢根据天气安排不同的活动。晴天的时候，我喜欢去公园散步或者爬山，因为阳光明媚，心情也好。下雨天，我更喜欢在家看书或者看电影，听着雨声很舒服。下雪天最适合和朋友一起喝热茶聊天。如果天气太热，我会去游泳或者待在有空调的地方。',
            explanation: 'Excellent! You\'ve described various activities for different weather conditions, using appropriate vocabulary and grammar structures.'
          }
        ]
      },
      {
        id: 'zh-13-6',
        title: '复习与实践：天气交流 Review and Practice: Weather Communication',
        description: 'Consolidate your learning with comprehensive review and real-life scenarios',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 350,
        aiIntroduction: "恭喜你！You've learned so much about discussing weather in Chinese! Now let's put everything together in realistic scenarios. This comprehensive practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to engage in natural conversations about weather in various contexts!",
        keyPoints: [
          'Integrating all weather vocabulary in context',
          'Applying grammar in complex weather discussions',
          'Discussing weather in different social situations',
          'Handling weather-related problems and planning',
          'Demonstrating cultural awareness in weather conversations'
        ],
        vocabulary: [
          { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
          { word: '实践', translation: 'practice', pronunciation: 'shí jiàn' },
          { word: '应用', translation: 'to apply', pronunciation: 'yìng yòng' },
          { word: '情景', translation: 'scenario', pronunciation: 'qíng jǐng' },
          { word: '交流', translation: 'to communicate/exchange', pronunciation: 'jiāo liú' },
          { word: '日常对话', translation: 'daily conversation', pronunciation: 'rì cháng duì huà' },
          { word: '表达', translation: 'to express', pronunciation: 'biǎo dá' },
          { word: '理解', translation: 'to understand', pronunciation: 'lǐ jiě' },
          { word: '流利', translation: 'fluent', pronunciation: 'liú lì' },
          { word: '自然', translation: 'natural', pronunciation: 'zì rán' }
        ],
        grammarPoints: [
          'Review of all previous grammar structures',
          'Complex sentence formation',
          'Combining multiple grammar points',
          'Practical application of learned patterns',
          'Register variation (formal vs. informal language)'
        ],
        culturalNote: "Weather conversations in China go beyond small talk - they reflect cultural values, regional identities, and practical concerns. Chinese people often connect weather to health, mood, and daily decisions in ways that might seem more pronounced than in some Western cultures. Understanding these connections helps you engage more meaningfully in weather discussions. Weather idioms and proverbs are frequently used in everyday speech, such as '风调雨顺' (fēng tiáo yǔ shùn, 'favorable weather for crops') to wish for good conditions or prosperity. Being able to discuss weather appropriately in Chinese demonstrates not just language proficiency but cultural awareness.",
        dialogue: [
          { speaker: '场景一：初次见面 (Scene 1: First Meeting)', text: '', translation: '' },
          { speaker: '李先生 (Lǐ xiānsheng)', text: '你好！今天天气真好，阳光明媚。', translation: 'Hello! The weather is really nice today, bright and sunny.' },
          { speaker: '王女士 (Wáng nǚshì)', text: '是啊，比昨天好多了。昨天下雨，今天终于放晴了。', translation: 'Yes, much better than yesterday. It rained yesterday, but finally cleared up today.' },
          { speaker: '李先生 (Lǐ xiānsheng)', text: '你是北京人吗？', translation: 'Are you from Beijing?' },
          { speaker: '王女士 (Wáng nǚshì)', text: '不是，我是上海人。北京比上海干燥多了，我还不太习惯。', translation: 'No, I\'m from Shanghai. Beijing is much drier than Shanghai, I\'m not quite used to it yet.' },
          { speaker: '场景二：讨论旅行计划 (Scene 2: Discussing Travel Plans)', text: '', translation: '' },
          { speaker: '张华 (Zhāng Huá)', text: '我们下个月去云南旅游，你觉得那时候天气怎么样？', translation: 'We\'re traveling to Yunnan next month. How do you think the weather will be then?' },
          { speaker: '刘芳 (Liú Fāng)', text: '云南的气候很特别，一年四季都像春天。不过现在是雨季，可能会经常下雨。', translation: 'Yunnan\'s climate is very special, like spring all year round. But it\'s the rainy season now, so it might rain frequently.' },
          { speaker: '张华 (Zhāng Huá)', text: '那我们需要带雨伞和雨衣了。气温大概是多少？', translation: 'Then we\'ll need to bring umbrellas and raincoats. What\'s the approximate temperature?' },
          { speaker: '刘芳 (Liú Fāng)', text: '白天大约20到25度，晚上可能降到15度左右。建议带一些薄外套。', translation: 'About 20 to 25 degrees during the day, possibly dropping to around 15 degrees at night. I suggest bringing some light jackets.' },
          { speaker: '场景三：谈论天气变化 (Scene 3: Discussing Weather Changes)', text: '', translation: '' },
          { speaker: '老王 (Lǎo Wáng)', text: '这几年的天气变化真大，你有没有感觉到？', translation: 'The weather has changed so much in recent years, have you noticed?' },
          { speaker: '老李 (Lǎo Lǐ)', text: '是啊，以前冬天更冷，夏天没这么热。现在四季不太明显了。', translation: 'Yes, winters used to be colder, and summers weren\'t this hot. Now the four seasons aren\'t as distinct.' },
          { speaker: '老王 (Lǎo Wáng)', text: '对，而且极端天气越来越多，忽然暴雨，忽然高温。', translation: 'Right, and there\'s more extreme weather, sudden heavy rain, sudden high temperatures.' },
          { speaker: '老李 (Lǎo Lǐ)', text: '是全球气候变化的影响吧。我们应该更注意环保，减少污染。', translation: 'It\'s probably the effect of global climate change. We should pay more attention to environmental protection and reduce pollution.' }
        ],
        exercises: [
          {
            id: 'zh-ex13-6-1',
            type: 'multipleChoice',
            question: 'In Scene 2, what is mentioned about Yunnan\'s climate?',
            options: ['四季分明', '常年寒冷', '一年四季都像春天', '非常炎热'],
            correctAnswer: '一年四季都像春天',
            explanation: 'Liu Fang says 云南的气候很特别，一年四季都像春天 (Yunnan\'s climate is very special, like spring all year round).'
          },
          {
            id: 'zh-ex13-6-2',
            type: 'ordering',
            question: 'Arrange these phrases to form a logical weather conversation opener',
            items: ['比昨天好多了', '今天天气真好', '阳光明媚', '你觉得呢'],
            correctOrder: ['今天天气真好', '阳光明媚', '比昨天好多了', '你觉得呢'],
            correctAnswer: '今天天气真好 阳光明媚 比昨天好多了 你觉得呢',
            explanation: 'A natural conversation flow: general comment → specific description → comparison → asking for opinion'
          },
          {
            id: 'zh-ex13-6-3',
            type: 'translation',
            question: 'Translate this complex weather statement to Chinese: "If it rains tomorrow morning, we\'ll go to the museum, but if it\'s sunny, we can go to the park instead"',
            sourceText: 'If it rains tomorrow morning, we\'ll go to the museum, but if it\'s sunny, we can go to the park instead',
            targetLanguage: 'zh',
            correctAnswer: '如果明天上午下雨，我们就去博物馆，但是如果是晴天，我们可以去公园',
            hints: ['Use 如果...就... for "if...then..."', '但是 means "but"'],
            explanation: 'This sentence uses conditional structures to present alternative plans based on different weather conditions'
          },
          {
            id: 'zh-ex13-6-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "The weather in Beijing is getting hotter and drier every year, so we need to pay more attention to environmental protection"',
            correctAnswer: '北京的天气一年比一年热和干燥，所以我们需要更加注意环保',
            explanation: 'This sentence combines a description of weather trends with a conclusion about necessary actions'
          },
          {
            id: 'zh-ex13-6-5',
            type: 'writing',
            question: 'Write a weather forecast for your city for the next three days, including temperature, precipitation, and recommendations',
            correctAnswer: '未来三天天气预报：今天晴天，气温20到28度，适合户外活动。明天多云转阴，有小雨的可能，气温18到25度，建议带伞。后天阴转晴，气温19到27度，早晚温差大，请适当增减衣物。',
            explanation: 'Excellent! You\'ve created a comprehensive weather forecast that includes conditions, temperatures, and practical recommendations.'
          }
        ]
      }
    ]
  };
  
  export { chapterThirteen, type Chapter, type Exercise, type Lesson };
