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
    title: '在茶馆 At the Tea House',
    description: 'Master tea house etiquette and conversation in this quintessential Chinese social setting',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 240, // 4 hours total
    difficulty: 'A2',
    culturalTheme: 'Chinese Tea Culture and Social Hospitality',
    objectives: [
      'Navigate Chinese tea houses with cultural awareness and proper etiquette',
      'Order different types of tea and snacks using appropriate terminology',
      'Engage in polite conversation with tea house staff and other patrons',
      'Understand the cultural significance of tea in Chinese society',
      'Apply previously learned vocabulary and grammar in authentic tea house scenarios'
    ],
    totalXP: 1800,
    lessons: [
      {
        id: 'zh-6-1',
        title: '茶文化简介 Introduction to Tea Culture',
        description: 'Learn about the rich history and cultural significance of tea in China',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！I'm 李老师 (Teacher Li). Today we'll explore the fascinating world of Chinese tea culture. Tea is not just a beverage in China—it's a cultural treasure with over 4,000 years of history! Understanding tea culture will give you deep insights into Chinese philosophy, social customs, and daily life. Let's begin this flavorful journey together!",
        keyPoints: [
          'Combining all learned vocabulary in natural conversation',
          'Tea house etiquette and cultural practices',
          'Ordering tea and snacks in Chinese',
          'Making polite conversation with strangers',
          'Understanding Chinese hospitality customs'
        ],
        vocabulary: [
          { word: '茶', translation: 'tea', pronunciation: 'chá' },
          { word: '茶馆', translation: 'tea house', pronunciation: 'chá guǎn' },
          { word: '茶文化', translation: 'tea culture', pronunciation: 'chá wén huà' },
          { word: '茶艺', translation: 'tea ceremony', pronunciation: 'chá yì' },
          { word: '茶叶', translation: 'tea leaves', pronunciation: 'chá yè' },
          { word: '绿茶', translation: 'green tea', pronunciation: 'lǜ chá' },
          { word: '红茶', translation: 'black tea', pronunciation: 'hóng chá' },
          { word: '乌龙茶', translation: 'oolong tea', pronunciation: 'wū lóng chá' },
          { word: '普洱茶', translation: 'pu\'er tea', pronunciation: 'pǔ ěr chá' },
          { word: '茉莉花茶', translation: 'jasmine tea', pronunciation: 'mò lì huā chá' },
          { word: '茶壶', translation: 'teapot', pronunciation: 'chá hú' },
          { word: '茶杯', translation: 'teacup', pronunciation: 'chá bēi' },
          { word: '品茶', translation: 'to taste tea', pronunciation: 'pǐn chá' },
          { word: '泡茶', translation: 'to brew tea', pronunciation: 'pào chá' }
        ],
        grammarPoints: [
          'The structure 不仅...而且... (bù jǐn...ér qiě...) meaning "not only...but also..."',
          'The adverb 已经 (yǐ jīng) meaning "already"',
          'The structure 对...来说 (duì...lái shuō) meaning "for/to..."',
          'The adverb 一直 (yì zhí) meaning "all along/continuously"',
          'The structure 从...到... (cóng...dào...) meaning "from...to..."'
        ],
        culturalNote: "Tea is considered one of the seven necessities of Chinese daily life, alongside firewood, rice, oil, salt, soy sauce, and vinegar. The Chinese tea ceremony embodies important cultural values like harmony, respect, and mindfulness. Different regions of China have their own tea specialties and drinking customs. In traditional Chinese medicine, various teas are believed to have specific health benefits.",
        dialogue: [
          { speaker: '导游 (Dǎo yóu)', text: '中国的茶文化有四千多年的历史。', translation: 'Chinese tea culture has a history of over 4,000 years.' },
          { speaker: '学生 (Xué sheng)', text: '哇，这么久！中国人为什么这么喜欢喝茶？', translation: 'Wow, that\'s so long! Why do Chinese people like drinking tea so much?' },
          { speaker: '导游 (Dǎo yóu)', text: '茶不仅是饮料，而且是中国文化的重要部分。', translation: 'Tea is not only a beverage but also an important part of Chinese culture.' },
          { speaker: '学生 (Xué sheng)', text: '中国有哪些常见的茶？', translation: 'What are some common teas in China?' },
          { speaker: '导游 (Dǎo yóu)', text: '中国有很多种茶，比如绿茶、红茶、乌龙茶和普洱茶。', translation: 'China has many types of tea, such as green tea, black tea, oolong tea, and pu\'er tea.' },
          { speaker: '学生 (Xué sheng)', text: '不同的茶有什么特点？', translation: 'What are the characteristics of different teas?' },
          { speaker: '导游 (Dǎo yóu)', text: '绿茶清香，红茶浓郁，乌龙茶介于两者之间，普洱茶有独特的陈香。', translation: 'Green tea is fresh and fragrant, black tea is rich, oolong tea is between the two, and pu\'er tea has a unique aged aroma.' },
          { speaker: '学生 (Xué sheng)', text: '我很想学习怎么泡茶。', translation: 'I really want to learn how to brew tea.' },
          { speaker: '导游 (Dǎo yóu)', text: '明天我们会去茶馆，你可以亲自体验中国茶艺。', translation: 'Tomorrow we\'ll go to a tea house, and you can experience Chinese tea ceremony yourself.' }
        ],
        exercises: [
          {
            id: 'zh-ex25-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how long has Chinese tea culture existed?',
            options: ['两千年', '三千年', '四千多年', '五千年'],
            correctAnswer: '四千多年',
            explanation: '对话中提到"中国的茶文化有四千多年的历史" (Chinese tea culture has a history of over 4,000 years).'
          },
          {
            id: 'zh-ex25-2',
            type: 'matching',
            question: 'Match the Chinese tea types with their English translations',
            pairs: [
              { left: '绿茶', right: 'green tea' },
              { left: '红茶', right: 'black tea' },
              { left: '乌龙茶', right: 'oolong tea' },
              { left: '普洱茶', right: 'pu\'er tea' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex25-3',
            type: 'translation',
            question: 'Translate to Chinese: "Tea is not only a beverage but also an important part of Chinese culture"',
            sourceText: 'Tea is not only a beverage but also an important part of Chinese culture',
            targetLanguage: 'zh',
            correctAnswer: '茶不仅是饮料，而且是中国文化的重要部分',
            hints: ['Use 不仅...而且... for "not only...but also..."', '饮料 means "beverage"'],
            explanation: 'This sentence uses the 不仅...而且... structure to emphasize the dual nature of tea in Chinese culture'
          },
          {
            id: 'zh-ex25-4',
            type: 'speaking',
            question: 'Practice saying: "I want to learn how to brew tea"',
            correctAnswer: '我想学习怎么泡茶',
            explanation: 'This sentence expresses your interest in learning the tea brewing process'
          },
          {
            id: 'zh-ex25-5',
            type: 'fillBlank',
            question: 'Complete: "绿茶___，红茶___，乌龙茶介于两者之间。" (Green tea is fresh and fragrant, black tea is rich, oolong tea is between the two)',
            options: ['清香', '浓郁', '甜', '苦'],
            correctAnswer: ['清香', '浓郁'],
            explanation: '绿茶清香，红茶浓郁 describes the characteristic flavors of these two tea types'
          }
        ]
      },
      {
        id: 'zh-6-2',
        title: '茶馆环境 Tea House Environment',
        description: 'Learn about tea house settings, atmosphere, and proper etiquette',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "欢迎！Today we'll explore the unique environment of Chinese tea houses. These special places are more than just places to drink tea—they're cultural institutions where people gather to relax, socialize, and appreciate tea culture. You'll learn about the atmosphere, layout, and proper behavior in traditional and modern tea houses!",
        keyPoints: [
          'Combining all learned vocabulary in natural conversation',
          'Tea house etiquette and cultural practices',
          'Ordering tea and snacks in Chinese',
          'Making polite conversation with strangers',
          'Understanding Chinese hospitality customs'
        ],
        vocabulary: [
          { word: '环境', translation: 'environment/setting', pronunciation: 'huán jìng' },
          { word: '氛围', translation: 'atmosphere', pronunciation: 'fēn wéi' },
          { word: '传统', translation: 'traditional', pronunciation: 'chuán tǒng' },
          { word: '现代', translation: 'modern', pronunciation: 'xiàn dài' },
          { word: '安静', translation: 'quiet', pronunciation: 'ān jìng' },
          { word: '舒服', translation: 'comfortable', pronunciation: 'shū fu' },
          { word: '座位', translation: 'seat', pronunciation: 'zuò wèi' },
          { word: '包间', translation: 'private room', pronunciation: 'bāo jiān' },
          { word: '大厅', translation: 'main hall', pronunciation: 'dà tīng' },
          { word: '装饰', translation: 'decoration', pronunciation: 'zhuāng shì' },
          { word: '古典', translation: 'classical', pronunciation: 'gǔ diǎn' },
          { word: '木桌', translation: 'wooden table', pronunciation: 'mù zhuō' },
          { word: '竹椅', translation: 'bamboo chair', pronunciation: 'zhú yǐ' },
          { word: '茶具', translation: 'tea set', pronunciation: 'chá jù' }
        ],
        grammarPoints: [
          'The structure 越...越... (yuè...yuè...) meaning "the more...the more..."',
          'The adverb 才 (cái) meaning "only then"',
          'The structure 虽然...但是... (suī rán...dàn shì...) meaning "although...but..."',
          'The adverb 到处 (dào chù) meaning "everywhere"',
          'The structure 除了...以外 (chú le...yǐ wài) meaning "besides/except for..."'
        ],
        culturalNote: "Traditional Chinese tea houses often feature wooden furniture, calligraphy, and classical decorations that create a serene atmosphere. In southern China, especially Sichuan, tea houses are lively social hubs where people play mahjong and chat loudly. Modern tea houses in cities like Shanghai and Beijing often blend traditional elements with contemporary design. The layout of a tea house is carefully arranged according to feng shui principles to promote harmony and positive energy flow.",
        dialogue: [
          { speaker: '导游 (Dǎo yóu)', text: '这是北京最有名的传统茶馆之一。', translation: 'This is one of the most famous traditional tea houses in Beijing.' },
          { speaker: '游客 (Yóu kè)', text: '哇，环境真漂亮！我喜欢这种古典的装饰。', translation: 'Wow, the environment is beautiful! I like this classical decoration.' },
          { speaker: '导游 (Dǎo yóu)', text: '是的，这里的木桌和竹椅都是手工制作的。', translation: 'Yes, the wooden tables and bamboo chairs are all handmade.' },
          { speaker: '游客 (Yóu kè)', text: '茶馆里很安静，人们都在小声说话。', translation: 'It\'s very quiet in the tea house, people are speaking softly.' },
          { speaker: '导游 (Dǎo yóu)', text: '在北方的茶馆，人们喜欢安静的环境品茶。但是在南方，特别是四川的茶馆，氛围更热闹。', translation: 'In northern tea houses, people prefer a quiet environment to appreciate tea. But in the south, especially Sichuan tea houses, the atmosphere is more lively.' },
          { speaker: '游客 (Yóu kè)', text: '我们坐在大厅还是包间？', translation: 'Should we sit in the main hall or a private room?' },
          { speaker: '导游 (Dǎo yóu)', text: '今天我们坐在大厅，这样你可以看到更多茶馆的活动。', translation: 'Today we\'ll sit in the main hall, so you can see more activities in the tea house.' },
          { speaker: '游客 (Yóu kè)', text: '我注意到每张桌子上都有一套茶具。', translation: 'I notice there\'s a tea set on each table.' },
          { speaker: '导游 (Dǎo yóu)', text: '是的，每个茶馆都有自己特色的茶具。这里的茶具是紫砂的，很有收藏价值。', translation: 'Yes, each tea house has its own distinctive tea sets. The tea sets here are purple clay, very collectible.' }
        ],
        exercises: [
          {
            id: 'zh-ex26-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is different about tea houses in northern and southern China?',
            options: ['北方茶馆更大', '南方茶馆更安静', '北方茶馆更安静', '南方没有茶馆'],
            correctAnswer: '北方茶馆更安静',
            explanation: '对话中提到"在北方的茶馆，人们喜欢安静的环境品茶。但是在南方，特别是四川的茶馆，氛围更热闹。" (In northern tea houses, people prefer a quiet environment to appreciate tea. But in the south, especially Sichuan tea houses, the atmosphere is more lively.)'
          },
          {
            id: 'zh-ex26-2',
            type: 'matching',
            question: 'Match the Chinese tea house terms with their English translations',
            pairs: [
              { left: '包间', right: 'private room' },
              { left: '大厅', right: 'main hall' },
              { left: '茶具', right: 'tea set' },
              { left: '环境', right: 'environment' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex26-3',
            type: 'translation',
            question: 'Translate to Chinese: "The wooden tables and bamboo chairs are all handmade"',
            sourceText: 'The wooden tables and bamboo chairs are all handmade',
            targetLanguage: 'zh',
            correctAnswer: '木桌和竹椅都是手工制作的',
            hints: ['Use 木桌 for "wooden tables"', '竹椅 means "bamboo chairs"', '手工制作 means "handmade"'],
            explanation: 'This sentence describes the craftsmanship of traditional tea house furniture'
          },
          {
            id: 'zh-ex26-4',
            type: 'speaking',
            question: 'Practice saying: "I like this classical decoration"',
            correctAnswer: '我喜欢这种古典的装饰',
            explanation: 'This expresses appreciation for the traditional aesthetic of the tea house'
          },
          {
            id: 'zh-ex26-5',
            type: 'listening',
            question: 'Listen to the description and identify what material the tea sets are made of',
            audioUrl: 'tea-set-material.mp3',
            options: ['瓷器', '紫砂', '玻璃', '银'],
            correctAnswer: '紫砂',
            explanation: 'Listen for 紫砂 (zǐ shā) meaning "purple clay", a famous material for traditional Chinese tea sets'
          }
        ]
      },
      {
        id: 'zh-6-3',
        title: '点茶和点心 Ordering Tea and Snacks',
        description: 'Learn to order different types of tea and accompanying snacks',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "太好了！Now that we understand tea culture and tea house environments, let's learn how to order tea and snacks! This is where your Chinese skills will really shine in practical conversation. You'll discover the rich variety of Chinese teas, how to express your preferences, and how to order traditional tea house snacks!",
        keyPoints: [
          'Combining all learned vocabulary in natural conversation',
          'Tea house etiquette and cultural practices',
          'Ordering tea and snacks in Chinese',
          'Making polite conversation with strangers',
          'Understanding Chinese hospitality customs'
        ],
        vocabulary: [
          { word: '点茶', translation: 'to order tea', pronunciation: 'diǎn chá' },
          { word: '点心', translation: 'dim sum/snacks', pronunciation: 'diǎn xin' },
          { word: '推荐', translation: 'to recommend', pronunciation: 'tuī jiàn' },
          { word: '特色', translation: 'specialty/feature', pronunciation: 'tè sè' },
          { word: '口味', translation: 'taste/flavor', pronunciation: 'kǒu wèi' },
          { word: '清淡', translation: 'light/mild', pronunciation: 'qīng dàn' },
          { word: '浓', translation: 'strong/rich', pronunciation: 'nóng' },
          { word: '苦', translation: 'bitter', pronunciation: 'kǔ' },
          { word: '甜', translation: 'sweet', pronunciation: 'tián' },
          { word: '小吃', translation: 'snack', pronunciation: 'xiǎo chī' },
          { word: '糕点', translation: 'pastry', pronunciation: 'gāo diǎn' },
          { word: '花生', translation: 'peanut', pronunciation: 'huā shēng' },
          { word: '瓜子', translation: 'melon seeds', pronunciation: 'guā zǐ' },
          { word: '价格', translation: 'price', pronunciation: 'jià gé' },
          { word: '份', translation: 'portion (measure word)', pronunciation: 'fèn' }
        ],
        grammarPoints: [
          'The structure 要...还是... (yào...hái shì...) for offering choices',
          'The adverb 先 (xiān) meaning "first"',
          'The structure 因为...所以... (yīn wèi...suǒ yǐ...) meaning "because...therefore..."',
          'The adverb 再 (zài) meaning "again" or "then"',
          'The structure 如果...就... (rú guǒ...jiù...) meaning "if...then..."'
        ],
        culturalNote: "In Chinese tea houses, tea is typically served in small cups to preserve its aroma and flavor. It's customary to refill others' cups before your own as a sign of respect. Light snacks like sunflower seeds, peanuts, and small pastries often accompany tea. When someone pours tea for you, it's polite to tap your fingers on the table as a gesture of thanks—this tradition originated during the Qing Dynasty when Emperor Qianlong traveled incognito and his servants couldn't bow to him publicly.",
        dialogue: [
          { speaker: '服务员 (Fú wù yuán)', text: '欢迎光临！请问您想喝什么茶？', translation: 'Welcome! What tea would you like to drink?' },
          { speaker: '顾客 (Gù kè)', text: '你们有什么推荐的茶？', translation: 'What tea do you recommend?' },
          { speaker: '服务员 (Fú wù yuán)', text: '我们的龙井是特色，很受欢迎。如果您喜欢清淡的，可以选择白茶；如果喜欢浓一点的，可以试试普洱。', translation: 'Our Longjing tea is a specialty and very popular. If you prefer something light, you can choose white tea; if you prefer something stronger, you can try pu\'er.' },
          { speaker: '顾客 (Gù kè)', text: '那我要一壶龙井吧。你们有什么点心？', translation: 'Then I\'ll have a pot of Longjing. What snacks do you have?' },
          { speaker: '服务员 (Fú wù yuán)', text: '我们有花生、瓜子、糕点和一些传统小吃。', translation: 'We have peanuts, melon seeds, pastries, and some traditional snacks.' },
          { speaker: '顾客 (Gù kè)', text: '给我一份花生和一份糕点，谢谢。', translation: 'Give me a portion of peanuts and a portion of pastries, thank you.' },
          { speaker: '服务员 (Fú wù yuán)', text: '好的，请稍等。', translation: 'Okay, please wait a moment.' },
          { speaker: '顾客 (Gù kè)', text: '请问，茶和点心一共多少钱？', translation: 'Excuse me, how much is the tea and snacks in total?' },
          { speaker: '服务员 (Fú wù yuán)', text: '龙井茶六十元，花生十元，糕点二十元，一共九十元。', translation: 'Longjing tea is 60 yuan, peanuts are 10 yuan, pastries are 20 yuan, 90 yuan in total.' }
        ],
        exercises: [
          {
            id: 'zh-ex27-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, which tea is described as the specialty of this tea house?',
            options: ['白茶', '龙井', '普洱', '茉莉花茶'],
            correctAnswer: '龙井',
            explanation: '对话中服务员说"我们的龙井是特色，很受欢迎。" (Our Longjing tea is a specialty and very popular.)'
          },
          {
            id: 'zh-ex27-2',
            type: 'matching',
            question: 'Match the Chinese tea flavor descriptions with their English meanings',
            pairs: [
              { left: '清淡', right: 'light/mild' },
              { left: '浓', right: 'strong/rich' },
              { left: '苦', right: 'bitter' },
              { left: '甜', right: 'sweet' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex27-3',
            type: 'fillBlank',
            question: 'Complete: "给我一___花生和一___糕点。" (Give me a portion of peanuts and a portion of pastries)',
            options: ['个', '份', '杯', '盘'],
            correctAnswer: ['份', '份'],
            explanation: '份 (fèn) is the appropriate measure word for portions of food items like snacks'
          },
          {
            id: 'zh-ex27-4',
            type: 'translation',
            question: 'Translate to Chinese: "How much is the tea and snacks in total?"',
            sourceText: 'How much is the tea and snacks in total?',
            targetLanguage: 'zh',
            correctAnswer: '茶和点心一共多少钱？',
            hints: ['Use 一共 for "in total"', '多少钱 means "how much money"'],
            explanation: 'This is how you would ask for the total price of your order'
          },
          {
            id: 'zh-ex27-5',
            type: 'speaking',
            question: 'Practice ordering: "I\'d like a pot of oolong tea and some melon seeds"',
            correctAnswer: '我要一壶乌龙茶和一份瓜子',
            explanation: 'This sentence uses the structure for ordering tea and snacks in a tea house'
          }
        ]
      },
      {
        id: 'zh-6-4',
        title: '茶艺表演 Tea Ceremony Performance',
        description: 'Learn about the traditional Chinese tea ceremony and its cultural significance',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 280,
        aiIntroduction: "欢迎！Today we'll explore the elegant art of Chinese tea ceremony (茶艺). This ancient ritual is a beautiful expression of Chinese philosophy and aesthetics. You'll learn about the precise movements, special equipment, and cultural meaning behind each step of preparing and serving tea. This knowledge will deepen your appreciation of Chinese culture!",
        keyPoints: [
          'Combining all learned vocabulary in natural conversation',
          'Tea house etiquette and cultural practices',
          'Ordering tea and snacks in Chinese',
          'Making polite conversation with strangers',
          'Understanding Chinese hospitality customs'
        ],
        vocabulary: [
          { word: '茶艺', translation: 'tea ceremony', pronunciation: 'chá yì' },
          { word: '表演', translation: 'performance', pronunciation: 'biǎo yǎn' },
          { word: '茶艺师', translation: 'tea master', pronunciation: 'chá yì shī' },
          { word: '功夫茶', translation: 'kung fu tea (elaborate tea ritual)', pronunciation: 'gōng fu chá' },
          { word: '茶道', translation: 'tea way/philosophy', pronunciation: 'chá dào' },
          { word: '冲泡', translation: 'to brew/steep', pronunciation: 'chōng pào' },
          { word: '温杯', translation: 'warm the cups', pronunciation: 'wēn bēi' },
          { word: '赏茶', translation: 'appreciate tea', pronunciation: 'shǎng chá' },
          { word: '闻香', translation: 'smell the aroma', pronunciation: 'wén xiāng' },
          { word: '品茶', translation: 'taste tea', pronunciation: 'pǐn chá' },
          { word: '茶盘', translation: 'tea tray', pronunciation: 'chá pán' },
          { word: '茶宠', translation: 'tea pet (figurine)', pronunciation: 'chá chǒng' },
          { word: '茶针', translation: 'tea pick', pronunciation: 'chá zhēn' },
          { word: '茶则', translation: 'tea scoop', pronunciation: 'chá zé' }
        ],
        grammarPoints: [
          'The structure 一边...一边... (yì biān...yì biān...) meaning "while..."',
          'The adverb 慢慢地 (màn man de) meaning "slowly"',
          'The structure 首先...然后...最后... (shǒu xiān...rán hòu...zuì hòu...) meaning "first...then...finally..."',
          'The adverb 专门 (zhuān mén) meaning "specially/specifically"',
          'The structure 不但...而且... (bú dàn...ér qiě...) meaning "not only...but also..."'
        ],
        culturalNote: "The Chinese tea ceremony (茶艺) is a ritualized form of making and serving tea that dates back to the Tang Dynasty. It emphasizes harmony, respect, purity, and tranquility. Each movement in the ceremony has symbolic meaning, and the process is designed to engage all five senses. Tea pets (茶宠) are small clay figurines that are kept on the tea tray and 'raised' by pouring tea over them, gradually changing their appearance over time. The most famous style of Chinese tea ceremony is Gongfu Cha (功夫茶), which originated in Fujian and Guangdong provinces.",
        dialogue: [
          { speaker: '导游 (Dǎo yóu)', text: '今天我们有幸观看茶艺表演。', translation: 'Today we are fortunate to watch a tea ceremony performance.' },
          { speaker: '茶艺师 (Chá yì shī)', text: '欢迎大家！我今天要表演的是功夫茶。', translation: 'Welcome everyone! Today I will perform Gongfu tea ceremony.' },
          { speaker: '茶艺师 (Chá yì shī)', text: '首先，我们要温壶温杯。', translation: 'First, we need to warm the teapot and cups.' },
          { speaker: '游客 (Yóu kè)', text: '为什么要温壶温杯？', translation: 'Why do you need to warm the teapot and cups?' },
          { speaker: '茶艺师 (Chá yì shī)', text: '这样可以提高茶的香气。然后，我们放入茶叶。', translation: 'This enhances the tea\'s aroma. Then, we add the tea leaves.' },
          { speaker: '茶艺师 (Chá yì shī)', text: '接下来，我们冲泡茶叶。第一泡茶是用来洗茶的，不喝。', translation: 'Next, we brew the tea leaves. The first brew is used to wash the tea and is not for drinking.' },
          { speaker: '游客 (Yóu kè)', text: '为什么第一泡不喝？', translation: 'Why don\'t we drink the first brew?' },
          { speaker: '茶艺师 (Chá yì shī)', text: '第一泡是为了清洁茶叶，也是为了唤醒茶叶的香气。', translation: 'The first brew is to clean the tea leaves and also to awaken the tea\'s aroma.' },
          { speaker: '茶艺师 (Chá yì shī)', text: '现在我们可以品茶了。请先闻香，然后小口品尝。', translation: 'Now we can taste the tea. Please smell the aroma first, then taste it in small sips.' },
          { speaker: '游客 (Yóu kè)', text: '茶的香气真好闻，味道也很清新！', translation: 'The tea\'s aroma smells wonderful, and the taste is very fresh!' }
        ],
        exercises: [
          {
            id: 'zh-ex28-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is the purpose of warming the teapot and cups?',
            options: ['节约时间', '提高茶的香气', '让茶更甜', '让茶更苦'],
            correctAnswer: '提高茶的香气',
            explanation: '对话中茶艺师说"这样可以提高茶的香气。" (This enhances the tea\'s aroma.)'
          },
          {
            id: 'zh-ex28-2',
            type: 'ordering',
            question: 'Put these tea ceremony steps in the correct order',
            items: ['品茶', '温壶温杯', '冲泡茶叶', '放入茶叶', '闻香'],
            correctOrder: ['温壶温杯', '放入茶叶', '冲泡茶叶', '闻香', '品茶'],
            correctAnswer: '温壶温杯 放入茶叶 冲泡茶叶 闻香 品茶',
            explanation: 'The correct order of the tea ceremony: warm the teapot and cups → add tea leaves → brew the tea → smell the aroma → taste the tea'
          },
          {
            id: 'zh-ex28-3',
            type: 'translation',
            question: 'Translate to Chinese: "The first brew is used to clean the tea leaves"',
            sourceText: 'The first brew is used to clean the tea leaves',
            targetLanguage: 'zh',
            correctAnswer: '第一泡茶是用来清洁茶叶的',
            hints: ['Use 第一泡 for "first brew"', '清洁 means "to clean"'],
            explanation: 'This explains the purpose of the first brewing in the tea ceremony'
          },
          {
            id: 'zh-ex28-4',
            type: 'matching',
            question: 'Match the Chinese tea ceremony terms with their English meanings',
            pairs: [
              { left: '茶艺师', right: 'tea master' },
              { left: '功夫茶', right: 'kung fu tea ceremony' },
              { left: '茶盘', right: 'tea tray' },
              { left: '茶宠', right: 'tea pet' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex28-5',
            type: 'speaking',
            question: 'Practice saying: "Please smell the aroma first, then taste it in small sips"',
            correctAnswer: '请先闻香，然后小口品尝',
            explanation: 'This instruction follows the proper sequence for appreciating tea'
          }
        ]
      },
      {
        id: 'zh-6-5',
        title: '茶馆社交 Socializing at the Tea House',
        description: 'Learn to engage in polite conversation and make new acquaintances at tea houses',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 320,
        aiIntroduction: "你好！Chinese tea houses are wonderful places for socializing and making new friends. Today we'll learn how to engage in polite conversation with strangers, discuss appropriate topics, and build connections in this unique social setting. These skills will help you integrate into Chinese social circles and practice your language in authentic situations!",
        keyPoints: [
          'Combining all learned vocabulary in natural conversation',
          'Tea house etiquette and cultural practices',
          'Ordering tea and snacks in Chinese',
          'Making polite conversation with strangers',
          'Understanding Chinese hospitality customs'
        ],
        vocabulary: [
          { word: '社交', translation: 'social interaction', pronunciation: 'shè jiāo' },
          { word: '聊天', translation: 'to chat', pronunciation: 'liáo tiān' },
          { word: '话题', translation: 'topic', pronunciation: 'huà tí' },
          { word: '认识', translation: 'to get to know', pronunciation: 'rèn shi' },
          { word: '介绍', translation: 'to introduce', pronunciation: 'jiè shào' },
          { word: '打扰', translation: 'to disturb/bother', pronunciation: 'dǎ rǎo' },
          { word: '失礼', translation: 'impolite', pronunciation: 'shī lǐ' },
          { word: '客气', translation: 'polite/courteous', pronunciation: 'kè qi' },
          { word: '随便', translation: 'casual/informal', pronunciation: 'suí biàn' },
          { word: '共同', translation: 'common/shared', pronunciation: 'gòng tóng' },
          { word: '兴趣', translation: 'interest', pronunciation: 'xìng qù' },
          { word: '交换', translation: 'to exchange', pronunciation: 'jiāo huàn' },
          { word: '名片', translation: 'business card', pronunciation: 'míng piàn' },
          { word: '联系方式', translation: 'contact information', pronunciation: 'lián xì fāng shì' }
        ],
        grammarPoints: [
          'The structure 是否 (shì fǒu) for yes/no questions in formal contexts',
          'The adverb 偶尔 (ǒu ěr) meaning "occasionally"',
          'The structure 无论...都... (wú lùn...dōu...) meaning "no matter what...all..."',
          'The adverb 难怪 (nán guài) meaning "no wonder"',
          'The structure 既然...就... (jì rán...jiù...) meaning "since...then..."'
        ],
        culturalNote: "In Chinese tea houses, it's acceptable to strike up conversations with strangers, especially if you're sharing a table. However, certain topics are considered inappropriate for initial conversations, such as personal income, marital problems, or controversial political issues. Business discussions often take place in tea houses, as the relaxed atmosphere is conducive to building relationships (关系, guānxi) before discussing specific deals. In traditional settings, younger people should show respect to elders by pouring tea for them and using honorific language.",
        dialogue: [
          { speaker: '王先生 (Wáng xiān sheng)', text: '您好！请问这个座位有人吗？', translation: 'Hello! Is this seat taken?' },
          { speaker: '李先生 (Lǐ xiān sheng)', text: '没有人，请坐。', translation: 'No one is sitting here, please sit down.' },
          { speaker: '王先生 (Wáng xiān sheng)', text: '谢谢。我是王明，冒昧打扰了。', translation: 'Thank you. I\'m Wang Ming, sorry to disturb you.' },
          { speaker: '李先生 (Lǐ xiān sheng)', text: '不打扰，我是李建国。您也是来品茶的吗？', translation: 'No disturbance at all, I\'m Li Jianguo. Are you also here to appreciate tea?' },
          { speaker: '王先生 (Wáng xiān sheng)', text: '是的，我很喜欢这里的铁观音。您喝的是什么茶？', translation: 'Yes, I really like the Tieguanyin here. What tea are you drinking?' },
          { speaker: '李先生 (Lǐ xiān sheng)', text: '我喝的是大红袍，您要尝尝吗？', translation: 'I\'m drinking Da Hong Pao, would you like to try some?' },
          { speaker: '王先生 (Wáng xiān sheng)', text: '太感谢了，我很想尝尝。您经常来这家茶馆吗？', translation: 'Thank you very much, I\'d love to try it. Do you come to this tea house often?' },
          { speaker: '李先生 (Lǐ xiān sheng)', text: '我每周末都来。这里安静，适合看书和思考。您是做什么工作的？', translation: 'I come every weekend. It\'s quiet here, good for reading and thinking. What do you do for work?' },
          { speaker: '王先生 (Wáng xiān sheng)', text: '我是大学教授，教历史。您呢？', translation: 'I\'m a university professor, teaching history. How about you?' },
          { speaker: '李先生 (Lǐ xiān sheng)', text: '我是建筑师。很高兴认识您，我们交换一下联系方式吧。', translation: 'I\'m an architect. Nice to meet you, let\'s exchange contact information.' }
        ],
        exercises: [
          {
            id: 'zh-ex29-1',
            type: 'multipleChoice',
            question: 'What is the polite way to ask if a seat is taken?',
            options: ['这是你的位子吗？', '我可以坐这里吗？', '这个座位有人吗？', '这里可以坐吗？'],
            correctAnswer: '这个座位有人吗？',
            explanation: '这个座位有人吗？(zhè ge zuò wèi yǒu rén ma) is a polite way to ask if a seat is available.'
          },
          {
            id: 'zh-ex29-2',
            type: 'translation',
            question: 'Translate to Chinese: "I\'m sorry to disturb you"',
            sourceText: 'I\'m sorry to disturb you',
            targetLanguage: 'zh',
            correctAnswer: '对不起，打扰了',
            hints: ['Use 对不起 for "I\'m sorry"', '打扰 means "to disturb"'],
            explanation: 'This is a polite expression when interrupting someone or starting a conversation with a stranger'
          },
          {
            id: 'zh-ex29-3',
            type: 'fillBlank',
            question: 'Complete: "您要___吗？" (Would you like to try some?)',
            options: ['看看', '尝尝', '听听', '想想'],
            correctAnswer: '尝尝',
            explanation: '尝尝 (cháng chang) means "to taste/try" and is used for food and beverages'
          },
          {
            id: 'zh-ex29-4',
            type: 'speaking',
            question: 'Practice saying: "I come here every weekend"',
            correctAnswer: '我每周末都来这里',
            explanation: 'This sentence uses 每 (měi) for "every" and 都 (dōu) for emphasis'
          },
          {
            id: 'zh-ex29-5',
            type: 'writing',
            question: 'Write a short dialogue introducing yourself to someone at a tea house',
            correctAnswer: '我：您好！请问这个座位有人吗？\n对方：没有，请坐。\n我：谢谢。我叫[your name]。您喝的是什么茶？\n对方：我喝的是龙井。您要尝尝吗？\n我：好的，谢谢。',
            explanation: 'Good! You\'ve created a natural tea house introduction dialogue with appropriate politeness.'
          }
        ]
      },
      {
        id: 'zh-6-6',
        title: '茶馆游戏 Tea House Games',
        description: 'Learn about traditional games played in Chinese tea houses',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "欢迎回来！Chinese tea houses are not just for drinking tea—they're also social spaces where people enjoy various traditional games. Today we'll explore popular tea house pastimes like Chinese chess, Go, and mahjong. You'll learn game-related vocabulary and how these activities enhance the tea house experience!",
        keyPoints: [
          'Combining all learned vocabulary in natural conversation',
          'Tea house etiquette and cultural practices',
          'Ordering tea and snacks in Chinese',
          'Making polite conversation with strangers',
          'Understanding Chinese hospitality customs'
        ],
        vocabulary: [
          { word: '下棋', translation: 'to play chess', pronunciation: 'xià qí' },
          { word: '象棋', translation: 'Chinese chess', pronunciation: 'xiàng qí' },
          { word: '围棋', translation: 'Go (board game)', pronunciation: 'wéi qí' },
          { word: '麻将', translation: 'mahjong', pronunciation: 'má jiàng' },
          { word: '打牌', translation: 'to play cards', pronunciation: 'dǎ pái' },
          { word: '输', translation: 'to lose', pronunciation: 'shū' },
          { word: '赢', translation: 'to win', pronunciation: 'yíng' },
          { word: '规则', translation: 'rules', pronunciation: 'guī zé' },
          { word: '高手', translation: 'expert/master', pronunciation: 'gāo shǒu' },
          { word: '新手', translation: 'beginner/novice', pronunciation: 'xīn shǒu' },
          { word: '对手', translation: 'opponent', pronunciation: 'duì shǒu' },
          { word: '比赛', translation: 'match/competition', pronunciation: 'bǐ sài' },
          { word: '娱乐', translation: 'entertainment', pronunciation: 'yú lè' },
          { word: '消遣', translation: 'pastime', pronunciation: 'xiāo qiǎn' }
        ],
        grammarPoints: [
          'The structure 只要...就... (zhǐ yào...jiù...) meaning "as long as...then..."',
          'The adverb 终于 (zhōng yú) meaning "finally"',
          'The structure 即使...也... (jí shǐ...yě...) meaning "even if...still..."',
          'The adverb 差点儿 (chà diǎnr) meaning "almost"',
          'The structure 一...就... (yī...jiù...) meaning "as soon as...then..."'
        ],
        culturalNote: "Traditional games are an integral part of Chinese tea house culture, especially in southern China. Chinese chess (象棋) and Go (围棋) are ancient strategic board games that have been played for thousands of years and are considered arts that cultivate the mind. Mahjong (麻将) is a tile-based game that became popular during the Qing Dynasty and is now played throughout East and Southeast Asia. In traditional tea houses, elderly patrons often gather daily to play these games, creating a community atmosphere. Game playing is seen as a way to exercise the mind while enjoying tea and conversation.",
        dialogue: [
          { speaker: '老王 (Lǎo Wáng)', text: '小李，来下盘象棋吧！', translation: 'Xiao Li, come play a game of Chinese chess!' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '好啊，不过我是新手，你别笑话我。', translation: 'Sure, but I\'m a beginner, don\'t laugh at me.' },
          { speaker: '老王 (Lǎo Wáng)', text: '没关系，慢慢学。你知道象棋的基本规则吗？', translation: 'No problem, learn slowly. Do you know the basic rules of Chinese chess?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '大概知道一点。这个棋子怎么走？', translation: 'I know a little bit. How does this piece move?' },
          { speaker: '老王 (Lǎo Wáng)', text: '这是"马"，走"日"字，先一步直的，再一步斜的。', translation: 'This is the "horse," it moves in an "L" shape, first one step straight, then one step diagonal.' },
          { speaker: '服务员 (Fú wù yuán)', text: '两位需要添茶吗？', translation: 'Would you two like more tea?' },
          { speaker: '老王 (Lǎo Wáng)', text: '好的，谢谢。下棋的时候喝茶，是很享受的事情。', translation: 'Yes, thank you. Drinking tea while playing chess is very enjoyable.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我看那边有人在打麻将，声音真热闹。', translation: 'I see people playing mahjong over there, it sounds lively.' },
          { speaker: '老王 (Lǎo Wáng)', text: '是啊，在四川的茶馆，打麻将是最常见的活动。', translation: 'Yes, in Sichuan tea houses, playing mahjong is the most common activity.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我输了！再来一盘吧。', translation: 'I lost! Let\'s play another round.' }
        ],
        exercises: [
          {
            id: 'zh-ex30-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how does the "horse" piece move in Chinese chess?',
            options: ['直线走', '斜着走', '"日"字形走', '任意方向走'],
            correctAnswer: '"日"字形走',
            explanation: '对话中老王说"这是"马"，走"日"字，先一步直的，再一步斜的。" (This is the "horse," it moves in an "L" shape, first one step straight, then one step diagonal.)'
          },
          {
            id: 'zh-ex30-2',
            type: 'matching',
            question: 'Match the Chinese game terms with their English translations',
            pairs: [
              { left: '象棋', right: 'Chinese chess' },
              { left: '围棋', right: 'Go' },
              { left: '麻将', right: 'mahjong' },
              { left: '打牌', right: 'to play cards' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex30-3',
            type: 'translation',
            question: 'Translate to Chinese: "Drinking tea while playing chess is very enjoyable"',
            sourceText: 'Drinking tea while playing chess is very enjoyable',
            targetLanguage: 'zh',
            correctAnswer: '下棋的时候喝茶，是很享受的事情',
            hints: ['Use 下棋的时候 for "while playing chess"', '享受 means "enjoy"'],
            explanation: 'This sentence expresses the pleasure of combining tea drinking with chess playing'
          },
          {
            id: 'zh-ex30-4',
            type: 'speaking',
            question: 'Practice saying: "I lost! Let\'s play another round"',
            correctAnswer: '我输了！再来一盘吧',
            explanation: 'This is a natural response after losing a game and wanting to play again'
          },
          {
            id: 'zh-ex30-5',
            type: 'listening',
            question: 'Listen to the conversation and identify which game is most common in Sichuan tea houses',
            audioUrl: 'sichuan-tea-house-games.mp3',
            options: ['象棋', '围棋', '麻将', '扑克牌'],
            correctAnswer: '麻将',
            explanation: 'Listen for "在四川的茶馆，打麻将是最常见的活动。" (In Sichuan tea houses, playing mahjong is the most common activity.)'
          }
        ]
      },
      {
        id: 'zh-6-7',
        title: '茶馆礼仪 Tea House Etiquette',
        description: 'Master proper behavior and cultural norms in Chinese tea houses',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "你好！Proper etiquette is essential in Chinese tea houses. Today we'll learn the unwritten rules and cultural expectations that will help you navigate tea house settings with confidence and respect. From seating arrangements to tapping fingers as thanks, these customs will help you blend in and show cultural awareness!",
        keyPoints: [
          'Combining all learned vocabulary in natural conversation',
          'Tea house etiquette and cultural practices',
          'Ordering tea and snacks in Chinese',
          'Making polite conversation with strangers',
          'Understanding Chinese hospitality customs'
        ],
        vocabulary: [
          { word: '礼仪', translation: 'etiquette', pronunciation: 'lǐ yí' },
          { word: '尊重', translation: 'respect', pronunciation: 'zūn zhòng' },
          { word: '谦虚', translation: 'modest/humble', pronunciation: 'qiān xū' },
          { word: '敬茶', translation: 'to serve tea respectfully', pronunciation: 'jìng chá' },
          { word: '倒茶', translation: 'to pour tea', pronunciation: 'dào chá' },
          { word: '敲桌子', translation: 'to tap the table', pronunciation: 'qiāo zhuō zi' },
          { word: '感谢', translation: 'to thank', pronunciation: 'gǎn xiè' },
          { word: '轻声', translation: 'in a low voice', pronunciation: 'qīng shēng' },
          { word: '吵闹', translation: 'noisy', pronunciation: 'chǎo nào' },
          { word: '合适', translation: 'appropriate', pronunciation: 'hé shì' },
          { word: '不合适', translation: 'inappropriate', pronunciation: 'bù hé shì' },
          { word: '禁止', translation: 'forbidden', pronunciation: 'jìn zhǐ' },
          { word: '允许', translation: 'allowed', pronunciation: 'yǔn xǔ' },
          { word: '入乡随俗', translation: 'when in Rome, do as the Romans do', pronunciation: 'rù xiāng suí sú' }
        ],
        grammarPoints: [
          'The structure 应该 (yīng gāi) vs. 不应该 (bù yīng gāi) for "should" vs. "should not"',
          'The adverb 千万 (qiān wàn) for emphasis in advice',
          'The structure 宁可...也不... (níng kě...yě bù...) meaning "would rather...than..."',
          'The adverb 务必 (wù bì) meaning "must/be sure to"',
          'The structure 与其...不如... (yǔ qí...bù rú...) meaning "rather than...it\'s better to..."'
        ],
        culturalNote: "Tea house etiquette varies by region in China, but some universal principles apply. In formal settings, the host should pour tea for guests, and younger people should serve elders. When someone pours tea for you, tapping your fingers on the table is a silent way of saying 'thank you'—this gesture originated from a story about Emperor Qianlong traveling incognito. In northern China, tea houses tend to be quieter, while southern tea houses, especially in Sichuan, are more boisterous. Using both hands to hold your cup shows respect, and it's polite to refill others' cups before your own.",
        dialogue: [
          { speaker: '导游 (Dǎo yóu)', text: '在中国茶馆，有一些礼仪需要注意。', translation: 'In Chinese tea houses, there are some etiquette points to pay attention to.' },
          { speaker: '游客 (Yóu kè)', text: '比如说什么？', translation: 'Such as?' },
          { speaker: '导游 (Dǎo yóu)', text: '首先，当别人给你倒茶时，你可以用手指轻轻敲桌子表示感谢。', translation: 'First, when someone pours tea for you, you can gently tap your fingers on the table to express thanks.' },
          { speaker: '游客 (Yóu kè)', text: '为什么要敲桌子？', translation: 'Why tap the table?' },
          { speaker: '导游 (Dǎo yóu)', text: '这个习俗来自一个关于乾隆皇帝的故事。他微服出访时，臣子不能下跪，就用手指代替。', translation: 'This custom comes from a story about Emperor Qianlong. When he traveled incognito, his servants couldn\'t kneel, so they used their fingers instead.' },
          { speaker: '导游 (Dǎo yóu)', text: '其次，应该先给长辈或客人倒茶，最后才给自己倒。', translation: 'Secondly, you should pour tea for elders or guests first, and for yourself last.' },
          { speaker: '游客 (Yóu kè)', text: '在茶馆里可以大声说话吗？', translation: 'Can we speak loudly in the tea house?' },
          { speaker: '导游 (Dǎo yóu)', text: '这要看茶馆的类型。在北方的传统茶馆，人们通常轻声交谈。但在四川的茶馆，气氛更热闹，说话声音可以大一些。', translation: 'It depends on the type of tea house. In traditional northern tea houses, people usually speak softly. But in Sichuan tea houses, the atmosphere is more lively, and you can speak a bit louder.' },
          { speaker: '导游 (Dǎo yóu)', text: '最后，品茶时应该用双手捧杯，这表示尊重。', translation: 'Finally, when tasting tea, you should hold the cup with both hands, which shows respect.' }
        ],
        exercises: [
          {
            id: 'zh-ex31-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, why do people tap their fingers on the table when someone pours tea for them?',
            options: ['表示茶很好喝', '表示感谢', '表示茶太烫了', '表示想要更多茶'],
            correctAnswer: '表示感谢',
            explanation: '对话中导游说"当别人给你倒茶时，你可以用手指轻轻敲桌子表示感谢。" (When someone pours tea for you, you can gently tap your fingers on the table to express thanks.)'
          },
          {
            id: 'zh-ex31-2',
            type: 'matching',
            question: 'Match the Chinese etiquette terms with their English meanings',
            pairs: [
              { left: '礼仪', right: 'etiquette' },
              { left: '尊重', right: 'respect' },
              { left: '敬茶', right: 'to serve tea respectfully' },
              { left: '谦虚', right: 'modest/humble' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex31-3',
            type: 'translation',
            question: 'Translate to Chinese: "You should pour tea for elders first"',
            sourceText: 'You should pour tea for elders first',
            targetLanguage: 'zh',
            correctAnswer: '你应该先给长辈倒茶',
            hints: ['Use 应该 for "should"', '长辈 means "elders"', '先 means "first"'],
            explanation: 'This sentence expresses an important rule of tea etiquette regarding respect for elders'
          },
          {
            id: 'zh-ex31-4',
            type: 'fillBlank',
            question: 'Complete: "品茶时应该用___捧杯，这表示尊重。" (When tasting tea, you should hold the cup with both hands, which shows respect)',
            options: ['一只手', '双手', '三只手', '任何方式'],
            correctAnswer: '双手',
            explanation: '双手 (shuāng shǒu) means "both hands" and using both hands to hold the teacup is a sign of respect'
          },
          {
            id: 'zh-ex31-5',
            type: 'speaking',
            question: 'Practice saying: "When in Rome, do as the Romans do"',
            correctAnswer: '入乡随俗',
            explanation: 'This Chinese idiom 入乡随俗 (rù xiāng suí sú) means to follow local customs when in a new place'
          }
        ]
      },
      {
        id: 'zh-6-8',
        title: '综合实践：茶馆之旅 Comprehensive Practice: Tea House Visit',
        description: 'Put everything together in a complete tea house experience',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 400,
        aiIntroduction: "恭喜你！You've learned so much about Chinese tea culture and tea houses. Now it's time to put everything together in a comprehensive practice. We'll simulate a complete tea house visit from entering to leaving, integrating all the vocabulary, cultural knowledge, and conversation skills you've acquired. This will prepare you for authentic tea house experiences in China!",
        keyPoints: [
          'Combining all learned vocabulary in natural conversation',
          'Tea house etiquette and cultural practices',
          'Ordering tea and snacks in Chinese',
          'Making polite conversation with strangers',
          'Understanding Chinese hospitality customs'
        ],
        vocabulary: [
          { word: '综合', translation: 'comprehensive', pronunciation: 'zōng hé' },
          { word: '实践', translation: 'practice', pronunciation: 'shí jiàn' },
          { word: '应用', translation: 'to apply', pronunciation: 'yìng yòng' },
          { word: '流利', translation: 'fluent', pronunciation: 'liú lì' },
          { word: '自然', translation: 'natural', pronunciation: 'zì rán' },
          { word: '场景', translation: 'scenario', pronunciation: 'chǎng jǐng' },
          { word: '角色扮演', translation: 'role-play', pronunciation: 'jué sè bàn yǎn' },
          { word: '情景对话', translation: 'situational dialogue', pronunciation: 'qíng jǐng duì huà' },
          { word: '掌握', translation: 'to master', pronunciation: 'zhǎng wò' },
          { word: '提高', translation: 'to improve', pronunciation: 'tí gāo' }
        ],
        grammarPoints: [
          'Review of all previous grammar structures',
          'Complex sentence formation',
          'Combining multiple grammar points',
          'Natural conversation flow',
          'Idiomatic expressions related to tea culture'
        ],
        culturalNote: "A visit to a Chinese tea house is a multi-sensory experience that engages all five senses and provides insight into Chinese values of harmony, respect, and mindfulness. The Chinese saying '茶禅一味' (chá chán yī wèi) means 'tea and Zen share the same taste,' highlighting the meditative aspect of tea appreciation. In modern China, traditional tea houses coexist with contemporary cafés, but the cultural significance of tea remains strong across generations.",
        dialogue: [
          { speaker: '旅游指南 (Lǚ yóu zhǐ nán)', text: '今天我们将体验完整的茶馆之旅，从进门到离开。', translation: 'Today we will experience a complete tea house journey, from entering to leaving.' },
          { speaker: '旅游指南 (Lǚ yóu zhǐ nán)', text: '首先，进入茶馆时，我们应该轻声说"您好"向服务员打招呼。', translation: 'First, when entering the tea house, we should softly say "hello" to greet the server.' },
          { speaker: '游客 (Yóu kè)', text: '您好！请问有位子吗？', translation: 'Hello! Do you have seats available?' },
          { speaker: '服务员 (Fú wù yuán)', text: '欢迎光临！有的，请问几位？', translation: 'Welcome! Yes, how many people?' },
          { speaker: '游客 (Yóu kè)', text: '两位。能坐靠窗的位置吗？', translation: 'Two people. Can we sit by the window?' },
          { speaker: '服务员 (Fú wù yuán)', text: '没问题，请跟我来。这是我们的茶单。', translation: 'No problem, please follow me. Here is our tea menu.' },
          { speaker: '游客 (Yóu kè)', text: '谢谢。您能推荐一款茶吗？我们是第一次来。', translation: 'Thank you. Can you recommend a tea? It\'s our first time here.' },
          { speaker: '服务员 (Fú wù yuán)', text: '我推荐铁观音，清香型的，很适合初次品茶的人。', translation: 'I recommend Tieguanyin, the fragrant type, very suitable for first-time tea tasters.' },
          { speaker: '游客 (Yóu kè)', text: '好的，就要一壶铁观音。再来一份茶点拼盘。', translation: 'Okay, we\'ll have a pot of Tieguanyin. And a platter of tea snacks.' },
          { speaker: '服务员 (Fú wù yuán)', text: '好的，请稍等。', translation: 'Okay, please wait a moment.' },
          { speaker: '旅游指南 (Lǚ yóu zhǐ nán)', text: '当茶上来后，我们应该先闻香，然后小口品尝，用双手捧杯。', translation: 'When the tea arrives, we should first smell the aroma, then taste it in small sips, holding the cup with both hands.' },
          { speaker: '游客 (Yóu kè)', text: '这茶真香！我能看到茶叶在水中舒展，很漂亮。', translation: 'This tea smells wonderful! I can see the tea leaves unfurling in the water, very beautiful.' },
          { speaker: '旅游指南 (Lǚ yóu zhǐ nán)', text: '离开时，我们应该感谢服务员，并适当留小费。', translation: 'When leaving, we should thank the server and leave an appropriate tip.' },
          { speaker: '游客 (Yóu kè)', text: '谢谢您的服务，茶很好喝。', translation: 'Thank you for your service, the tea was delicious.' },
          { speaker: '服务员 (Fú wù yuán)', text: '不客气，欢迎下次再来！', translation: 'You\'re welcome, welcome to come again!' }
        ],
        exercises: [
          {
            id: 'zh-ex32-1',
            type: 'ordering',
            question: 'Put these tea house visit steps in the correct order',
            items: ['品茶', '点茶', '进入茶馆', '付款离开', '选择座位'],
            correctOrder: ['进入茶馆', '选择座位', '点茶', '品茶', '付款离开'],
            correctAnswer: '进入茶馆 选择座位 点茶 品茶 付款离开',
            explanation: 'The correct sequence for a tea house visit: enter the tea house → choose seats → order tea → taste tea → pay and leave'
          },
          {
            id: 'zh-ex32-2',
            type: 'multipleChoice',
            question: 'What tea does the server recommend for first-time tea tasters?',
            options: ['普洱茶', '龙井', '铁观音', '大红袍'],
            correctAnswer: '铁观音',
            explanation: '对话中服务员说"我推荐铁观音，清香型的，很适合初次品茶的人。" (I recommend Tieguanyin, the fragrant type, very suitable for first-time tea tasters.)'
          },
          {
            id: 'zh-ex32-3',
            type: 'translation',
            question: 'Translate this complete sentence to Chinese: "When the tea arrives, we should first smell the aroma, then taste it in small sips"',
            sourceText: 'When the tea arrives, we should first smell the aroma, then taste it in small sips',
            targetLanguage: 'zh',
            correctAnswer: '当茶上来后，我们应该先闻香，然后小口品尝',
            hints: ['Use 当...后 for "when"', '应该 means "should"', '先...然后... means "first...then..."'],
            explanation: 'This sentence describes the proper sequence for appreciating tea'
          },
          {
            id: 'zh-ex32-4',
            type: 'speaking',
            question: 'Practice this complete tea house interaction: "Hello! Can you recommend a tea? It\'s our first time here."',
            correctAnswer: '您好！您能推荐一款茶吗？我们是第一次来',
            explanation: 'This is a natural way to ask for recommendations as a first-time visitor'
          },
          {
            id: 'zh-ex32-5',
            type: 'writing',
            question: 'Write a paragraph describing your ideal tea house experience, including the environment, tea selection, and activities',
            correctAnswer: '我理想的茶馆体验是在一个安静、古典的环境中。我会选择一个靠窗的座位，点一壶铁观音或者龙井茶。我喜欢慢慢品茶，闻茶香，看茶叶在水中舒展。我也会带一本书，一边喝茶一边看书。如果有朋友一起去，我们可以下象棋或者聊天。茶馆是放松和享受传统文化的好地方。',
            explanation: 'Excellent! You\'ve created a comprehensive description that incorporates tea house environment, tea selection, and activities while showing cultural understanding.'
          }
        ]
      }
    ]
  };
  
  export { chapterSix, type Chapter, type Exercise, type Lesson };
