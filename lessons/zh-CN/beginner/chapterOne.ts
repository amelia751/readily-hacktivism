interface Lesson {
    id: string;
    title: string;
    description: string;
    duration: number; // in minutes
    type: 'lesson' | 'practice' | 'story' | 'conversation' | 'pronunciation';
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
    estimatedTime: number;
    difficulty: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
    culturalTheme: string;
    objectives: string[];
    totalXP: number;
  }
  
  const chapterOne: Chapter = {
    id: 'zh-beginner-1',
    title: '你好！Chinese Greetings',
    description: 'Master essential Chinese greetings and first impressions',
    estimatedTime: 180, // 3 hours total
    difficulty: 'A1',
    culturalTheme: 'Chinese Greeting Customs and Etiquette',
    objectives: [
      'Learn essential Chinese greetings for different times of day',
      'Understand formal vs informal greeting situations in Chinese culture',
      'Master proper pronunciation of tones in greetings',
      'Recognize and respond to common greeting questions',
      'Apply appropriate body language and cultural etiquette when greeting'
    ],
    totalXP: 1200,
    lessons: [
      {
        id: 'zh-1-1',
        title: '基本问候语 Basic Greetings',
        description: 'Learn essential Chinese greetings for different situations',
        duration: 15,
        type: 'lesson',
        completionReward: 100,
        aiIntroduction: "你好！I'm 李老师 (Teacher Li), your Chinese tutor. Today we'll learn the beautiful art of Chinese greetings. In Chinese culture, proper greetings show respect and create harmony. The way you greet someone can establish the tone for your entire relationship. Let's start your journey into the world's most spoken language!",
        keyPoints: [
          'Essential Chinese greetings for different times of day',
          'Formal vs informal greeting situations in Chinese culture',
          'Proper pronunciation of tones in greetings',
          'Cultural context: Chinese greeting customs and etiquette',
          'How to respond appropriately to different greetings'
        ],
        vocabulary: [
          { word: '你好', translation: 'Hello', pronunciation: 'nǐ hǎo' },
          { word: '您好', translation: 'Hello (formal)', pronunciation: 'nín hǎo' },
          { word: '早上好', translation: 'Good morning', pronunciation: 'zǎo shàng hǎo' },
          { word: '下午好', translation: 'Good afternoon', pronunciation: 'xià wǔ hǎo' },
          { word: '晚上好', translation: 'Good evening', pronunciation: 'wǎn shàng hǎo' },
          { word: '再见', translation: 'Goodbye', pronunciation: 'zài jiàn' },
          { word: '明天见', translation: 'See you tomorrow', pronunciation: 'míng tiān jiàn' },
          { word: '谢谢', translation: 'Thank you', pronunciation: 'xiè xiè' },
          { word: '不客气', translation: 'You\'re welcome', pronunciation: 'bú kè qì' },
          { word: '对不起', translation: 'Sorry', pronunciation: 'duì bù qǐ' },
          { word: '没关系', translation: 'It\'s okay/No problem', pronunciation: 'méi guān xi' }
        ],
        grammarPoints: [
          'The verb 好 (hǎo) meaning "good" in greetings',
          'The difference between 你 (nǐ) and 您 (nín) for respect levels',
          'Time expressions with 早上 (zǎo shang), 下午 (xià wǔ), and 晚上 (wǎn shang)'
        ],
        culturalNote: "In Chinese culture, greetings often include asking about meals (吃了吗？'Have you eaten?') as a way of showing care. Bowing slightly or nodding shows respect, especially to elders. Physical contact like handshakes is less common than in Western cultures, particularly in more traditional settings.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '早上好，李明！', translation: 'Good morning, Li Ming!' },
          { speaker: '李明 (Lǐ Míng)', text: '王老师，早上好！', translation: 'Good morning, Teacher Wang!' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你好吗？', translation: 'How are you?' },
          { speaker: '李明 (Lǐ Míng)', text: '我很好，谢谢！您呢？', translation: 'I\'m very well, thank you! And you?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '我也很好。', translation: 'I\'m also very well.' },
          { speaker: '李明 (Lǐ Míng)', text: '再见，王老师！', translation: 'Goodbye, Teacher Wang!' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '再见，明天见！', translation: 'Goodbye, see you tomorrow!' }
        ],
        exercises: [
          {
            id: 'zh-ex1-1',
            type: 'multipleChoice',
            question: 'What is the appropriate greeting for 8 AM?',
            options: ['早上好', '下午好', '晚上好', '你好'],
            correctAnswer: '早上好',
            explanation: '早上好 (zǎo shàng hǎo) is used in the morning, typically from around 5 AM until 10 AM.'
          },
          {
            id: 'zh-ex1-2',
            type: 'matching',
            question: 'Match the Chinese greetings with their English translations',
            pairs: [
              { left: '你好', right: 'Hello' },
              { left: '再见', right: 'Goodbye' },
              { left: '谢谢', right: 'Thank you' },
              { left: '不客气', right: 'You\'re welcome' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex1-3',
            type: 'listening',
            question: 'Listen to the greeting and select what you heard',
            audioUrl: 'ni-hao.mp3',
            options: ['你好', '您好', '早上好', '下午好'],
            correctAnswer: '你好',
            explanation: 'Listen carefully to the tone - 你好 (nǐ hǎo) uses third tone then third tone.'
          },
          {
            id: 'zh-ex1-4',
            type: 'speaking',
            question: 'Practice saying "Good morning" in Chinese',
            correctAnswer: '早上好',
            explanation: 'Remember: zǎo (third tone) shàng (fourth tone) hǎo (third tone)'
          },
          {
            id: 'zh-ex1-5',
            type: 'translation',
            question: 'Translate to Chinese: "How are you?"',
            sourceText: 'How are you?',
            targetLanguage: 'zh',
            correctAnswer: '你好吗？',
            hints: ['Add 吗 at the end to form a question'],
            explanation: '你好吗？(nǐ hǎo ma) literally asks "Are you good?" and is a common greeting.'
          }
        ]
      },
      {
        id: 'zh-1-2',
        title: '自我介绍 Self-Introduction',
        description: 'Learn to introduce yourself and exchange basic personal information',
        duration: 20,
        type: 'lesson',
        completionReward: 150,
        aiIntroduction: "很好！Now that you've mastered basic greetings, let's learn how to introduce yourself in Chinese. Names are very important in Chinese culture - they often carry deep meaning and family history. Today you'll learn to share your name, nationality, and create meaningful connections with Chinese speakers!",
        keyPoints: [
          'How to state your name using 我叫 (wǒ jiào) and 我是 (wǒ shì)',
          'Asking someone\'s name politely',
          'Expressing nationality and origin',
          'Understanding Chinese name structure and cultural significance',
          'Exchanging basic personal information'
        ],
        vocabulary: [
          { word: '我', translation: 'I/me', pronunciation: 'wǒ' },
          { word: '你', translation: 'you', pronunciation: 'nǐ' },
          { word: '他', translation: 'he/him', pronunciation: 'tā' },
          { word: '她', translation: 'she/her', pronunciation: 'tā' },
          { word: '叫', translation: 'to be called', pronunciation: 'jiào' },
          { word: '我叫', translation: 'My name is', pronunciation: 'wǒ jiào' },
          { word: '你叫什么名字？', translation: 'What is your name?', pronunciation: 'nǐ jiào shén me míng zi?' },
          { word: '名字', translation: 'name', pronunciation: 'míng zi' },
          { word: '是', translation: 'to be', pronunciation: 'shì' },
          { word: '中国人', translation: 'Chinese person', pronunciation: 'zhōng guó rén' },
          { word: '美国人', translation: 'American person', pronunciation: 'měi guó rén' },
          { word: '学生', translation: 'student', pronunciation: 'xué shēng' },
          { word: '老师', translation: 'teacher', pronunciation: 'lǎo shī' },
          { word: '认识', translation: 'to know (someone)', pronunciation: 'rèn shi' },
          { word: '很高兴认识你', translation: 'Nice to meet you', pronunciation: 'hěn gāo xìng rèn shi nǐ' }
        ],
        grammarPoints: [
          'Using 我叫 (wǒ jiào) vs 我是 (wǒ shì) for introductions',
          'Question word 什么 (shén me) meaning "what"',
          'The verb 是 (shì) for identity and nationality',
          'The structure of Chinese names: family name + given name'
        ],
        culturalNote: "Chinese names traditionally put the family name first, followed by the given name. This reflects the cultural emphasis on family identity before individual identity. Many Chinese people adopt English names for international communication, but traditional Chinese names often have beautiful meanings related to virtues, nature, or aspirations.",
        dialogue: [
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '同学们好！', translation: 'Hello, students!' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '我叫李明，是你们的中文老师。', translation: 'My name is Li Ming, I am your Chinese teacher.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '请你介绍一下自己。你叫什么名字？', translation: 'Please introduce yourself. What is your name?' },
          { speaker: '学生 (Xuésheng)', text: '我叫大卫，我是美国人。', translation: 'My name is David, I am American.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '很高兴认识你，大卫。', translation: 'Nice to meet you, David.' },
          { speaker: '学生 (Xuésheng)', text: '我也很高兴认识您，李老师。', translation: 'I\'m also pleased to meet you, Teacher Li.' }
        ],
        exercises: [
          {
            id: 'zh-ex2-1',
            type: 'fillBlank',
            question: 'Complete: "_____ 叫王明。" (My name is Wang Ming)',
            options: ['我', '你', '他', '她'],
            correctAnswer: '我',
            explanation: 'Use 我 (wǒ) meaning "I" to introduce yourself.'
          },
          {
            id: 'zh-ex2-2',
            type: 'translation',
            question: 'Translate to Chinese: "What is your name?"',
            sourceText: 'What is your name?',
            targetLanguage: 'zh',
            correctAnswer: '你叫什么名字？',
            hints: ['Use 你叫 for "you are called"', '什么 means "what"'],
            explanation: 'The structure is: 你 + 叫 + 什么 + 名字 + ？'
          },
          {
            id: 'zh-ex2-3',
            type: 'speaking',
            question: 'Practice introducing yourself: Say "My name is..." with your own name',
            correctAnswer: '我叫[your name]',
            explanation: 'Remember to use clear tones: wǒ (third tone) jiào (fourth tone)'
          },
          {
            id: 'zh-ex2-4',
            type: 'multipleChoice',
            question: 'How do you say "I am American" in Chinese?',
            options: ['我是美国', '我美国人', '我是美国人', '美国人是我'],
            correctAnswer: '我是美国人',
            explanation: '我是美国人 (wǒ shì měi guó rén) follows the pattern: I + am + nationality + person'
          },
          {
            id: 'zh-ex2-5',
            type: 'ordering',
            question: 'Put these introduction phrases in the correct order',
            items: ['我是学生', '我叫王明', '很高兴认识你', '你好'],
            correctOrder: ['你好', '我叫王明', '我是学生', '很高兴认识你'],
            correctAnswer: '你好 我叫王明 我是学生 很高兴认识你',
            explanation: 'A natural introduction follows: greeting → name → occupation/identity → pleasantry'
          }
        ]
      },
      {
        id: 'zh-1-3',
        title: '问候语和礼貌用语 Greetings and Polite Expressions',
        description: 'Master everyday greetings and essential polite expressions',
        duration: 18,
        type: 'lesson',
        completionReward: 120,
        aiIntroduction: "做得好！Politeness is highly valued in Chinese culture. Today we'll expand your greeting skills with essential polite expressions that will help you navigate social situations with grace. These phrases will show respect and help you build positive relationships with Chinese speakers!",
        keyPoints: [
          'Common greeting questions and appropriate responses',
          'Essential polite expressions for daily interactions',
          'Expressing gratitude and apologies properly',
          'Age-appropriate greetings and respect language',
          'Regional greeting variations in Chinese-speaking areas'
        ],
        vocabulary: [
          { word: '你好吗？', translation: 'How are you?', pronunciation: 'nǐ hǎo ma?' },
          { word: '我很好', translation: 'I\'m fine/well', pronunciation: 'wǒ hěn hǎo' },
          { word: '吃了吗？', translation: 'Have you eaten?', pronunciation: 'chī le ma?' },
          { word: '吃了', translation: 'Yes, I have eaten', pronunciation: 'chī le' },
          { word: '还没呢', translation: 'Not yet', pronunciation: 'hái méi ne' },
          { word: '请', translation: 'Please', pronunciation: 'qǐng' },
          { word: '对不起', translation: 'Sorry', pronunciation: 'duì bù qǐ' },
          { word: '没关系', translation: 'It\'s okay/No problem', pronunciation: 'méi guān xi' },
          { word: '打扰了', translation: 'Excuse me/Sorry to bother you', pronunciation: 'dǎ rǎo le' },
          { word: '不好意思', translation: 'Excuse me/I\'m embarrassed', pronunciation: 'bù hǎo yì si' },
          { word: '谢谢你', translation: 'Thank you', pronunciation: 'xiè xiè nǐ' },
          { word: '不用谢', translation: 'You\'re welcome', pronunciation: 'bú yòng xiè' }
        ],
        grammarPoints: [
          'The question particle 吗 (ma) for yes/no questions',
          'The adverb 很 (hěn) meaning "very" in responses',
          'The negative 没 (méi) for past actions',
          'The particle 了 (le) indicating completed action',
          'The adverb 还 (hái) meaning "still" or "yet"'
        ],
        culturalNote: "In Chinese culture, asking 'Have you eaten?' (吃了吗？) is a common greeting that doesn't actually require a detailed response about your meals. It stems from historical periods when food was scarce and shows care for the other person's wellbeing. Similarly, Chinese people often show modesty by declining compliments rather than saying 'thank you.'",
        dialogue: [
          { speaker: '张阿姨 (Zhāng Āyí)', text: '小李，你好啊！吃了吗？', translation: 'Little Li, hello! Have you eaten?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '张阿姨好！吃了，谢谢。您吃了吗？', translation: 'Hello, Auntie Zhang! Yes, I have, thank you. Have you eaten?' },
          { speaker: '张阿姨 (Zhāng Āyí)', text: '我也吃了。你最近好吗？', translation: 'I\'ve eaten too. How have you been lately?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我很好，谢谢。您身体好吗？', translation: 'I\'m well, thank you. How is your health?' },
          { speaker: '张阿姨 (Zhāng Āyí)', text: '还不错，就是有点儿累。', translation: 'Not bad, just a bit tired.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '您要多休息。对不起，我要去上课了。', translation: 'You should rest more. I\'m sorry, I need to go to class now.' },
          { speaker: '张阿姨 (Zhāng Āyí)', text: '没关系，再见！', translation: 'No problem, goodbye!' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '再见，张阿姨！', translation: 'Goodbye, Auntie Zhang!' }
        ],
        exercises: [
          {
            id: 'zh-ex3-1',
            type: 'multipleChoice',
            question: 'What is the appropriate response to "吃了吗？" (Have you eaten?)',
            options: ['我很好', '谢谢', '吃了', '再见'],
            correctAnswer: '吃了',
            explanation: '吃了 (chī le) meaning "I have eaten" is the appropriate response to this common greeting.'
          },
          {
            id: 'zh-ex3-2',
            type: 'matching',
            question: 'Match the Chinese polite expressions with their English meanings',
            pairs: [
              { left: '对不起', right: 'Sorry' },
              { left: '没关系', right: 'It\'s okay' },
              { left: '请', right: 'Please' },
              { left: '不好意思', right: 'Excuse me' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex3-3',
            type: 'translation',
            question: 'Translate to Chinese: "Thank you very much"',
            sourceText: 'Thank you very much',
            targetLanguage: 'zh',
            correctAnswer: '非常谢谢',
            hints: ['Use 非常 for "very much"', '谢谢 means "thank you"'],
            explanation: '非常谢谢 (fēi cháng xiè xiè) expresses stronger gratitude than just 谢谢'
          },
          {
            id: 'zh-ex3-4',
            type: 'speaking',
            question: 'Practice saying: "I\'m sorry to bother you"',
            correctAnswer: '对不起，打扰了',
            explanation: 'This polite expression shows consideration when interrupting someone'
          },
          {
            id: 'zh-ex3-5',
            type: 'listening',
            question: 'Listen to the greeting and select the appropriate response',
            audioUrl: 'ni-hao-ma.mp3',
            options: ['我很好，谢谢', '再见', '你叫什么名字？', '请坐'],
            correctAnswer: '我很好，谢谢',
            explanation: 'The greeting is 你好吗？(How are you?), so the appropriate response is 我很好，谢谢 (I\'m fine, thank you)'
          }
        ]
      },
      {
        id: 'zh-1-4',
        title: '询问国籍和身份 Asking about Nationality and Identity',
        description: 'Learn to ask and answer questions about nationality, occupation, and identity',
        duration: 22,
        type: 'lesson',
        completionReward: 180,
        aiIntroduction: "太好了！After greetings and introductions, conversations often move to questions about nationality and occupation. Today we'll learn how to ask and answer these common questions in Chinese. This will help you share your background and learn about others in meaningful conversations!",
        keyPoints: [
          'Vocabulary for countries and nationalities',
          'Asking about someone\'s nationality and occupation',
          'Expressing your own background and identity',
          'Understanding the structure of identity questions',
          'Cultural aspects of discussing background in Chinese contexts'
        ],
        vocabulary: [
          { word: '哪国人', translation: 'which country\'s person/nationality', pronunciation: 'nǎ guó rén' },
          { word: '中国', translation: 'China', pronunciation: 'zhōng guó' },
          { word: '美国', translation: 'United States', pronunciation: 'měi guó' },
          { word: '英国', translation: 'United Kingdom', pronunciation: 'yīng guó' },
          { word: '法国', translation: 'France', pronunciation: 'fǎ guó' },
          { word: '日本', translation: 'Japan', pronunciation: 'rì běn' },
          { word: '韩国', translation: 'South Korea', pronunciation: 'hán guó' },
          { word: '加拿大', translation: 'Canada', pronunciation: 'jiā ná dà' },
          { word: '澳大利亚', translation: 'Australia', pronunciation: 'ào dà lì yà' },
          { word: '工作', translation: 'job/work', pronunciation: 'gōng zuò' },
          { word: '做什么工作', translation: 'what work do you do', pronunciation: 'zuò shén me gōng zuò' },
          { word: '老师', translation: 'teacher', pronunciation: 'lǎo shī' },
          { word: '学生', translation: 'student', pronunciation: 'xué sheng' },
          { word: '医生', translation: 'doctor', pronunciation: 'yī shēng' },
          { word: '工程师', translation: 'engineer', pronunciation: 'gōng chéng shī' }
        ],
        grammarPoints: [
          'The question structure 你是哪国人？(Which country are you from?)',
          'The verb 是 (shì) for stating identity and facts',
          'The measure word 个 (gè) for counting people',
          'The question word 什么 (shén me) in occupation questions',
          'The structure 做 + occupation to express what someone does for work'
        ],
        culturalNote: "In Chinese business settings, exchanging business cards is an important ritual done with both hands. When meeting Chinese people, they may ask direct questions about your age, marital status, or salary that might seem personal in Western cultures - this is usually friendly curiosity rather than rudeness.",
        dialogue: [
          { speaker: '王明 (Wáng Míng)', text: '你好！你是哪国人？', translation: 'Hello! What nationality are you?' },
          { speaker: '大卫 (Dà wèi)', text: '我是美国人。你呢？', translation: 'I\'m American. How about you?' },
          { speaker: '王明 (Wáng Míng)', text: '我是中国人。你做什么工作？', translation: 'I\'m Chinese. What do you do for work?' },
          { speaker: '大卫 (Dà wèi)', text: '我是英语老师。你呢？', translation: 'I\'m an English teacher. And you?' },
          { speaker: '王明 (Wáng Míng)', text: '我是学生，在北京大学学习计算机。', translation: 'I\'m a student, studying computer science at Peking University.' },
          { speaker: '大卫 (Dà wèi)', text: '真好！你的英语说得很好。', translation: 'That\'s great! Your English is very good.' },
          { speaker: '王明 (Wáng Míng)', text: '谢谢！你的中文也不错。', translation: 'Thank you! Your Chinese is also good.' }
        ],
        exercises: [
          {
            id: 'zh-ex4-1',
            type: 'multipleChoice',
            question: 'How do you ask "What nationality are you?" in Chinese?',
            options: ['你是什么人？', '你是哪里的？', '你是哪国人？', '你的国家是什么？'],
            correctAnswer: '你是哪国人？',
            explanation: '你是哪国人？(nǐ shì nǎ guó rén) is the standard way to ask about nationality.'
          },
          {
            id: 'zh-ex4-2',
            type: 'matching',
            question: 'Match the countries with their Chinese names',
            pairs: [
              { left: '中国', right: 'China' },
              { left: '美国', right: 'United States' },
              { left: '英国', right: 'United Kingdom' },
              { left: '日本', right: 'Japan' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex4-3',
            type: 'translation',
            question: 'Translate to Chinese: "I am a doctor"',
            sourceText: 'I am a doctor',
            targetLanguage: 'zh',
            correctAnswer: '我是医生',
            hints: ['Use 是 for "am"', '医生 means "doctor"'],
            explanation: '我是医生 (wǒ shì yī shēng) follows the pattern: I + am + occupation'
          },
          {
            id: 'zh-ex4-4',
            type: 'speaking',
            question: 'Practice asking: "What do you do for work?"',
            correctAnswer: '你做什么工作？',
            explanation: 'This is a common way to ask about someone\'s occupation'
          },
          {
            id: 'zh-ex4-5',
            type: 'fillBlank',
            question: 'Complete: "我是_____人。" (I am Canadian)',
            options: ['中国', '美国', '加拿大', '英国'],
            correctAnswer: '加拿大',
            explanation: '加拿大 (jiā ná dà) is "Canada" in Chinese, so 加拿大人 means "Canadian person"'
          }
        ]
      },
      {
        id: 'zh-1-5',
        title: '数字和年龄 Numbers and Age',
        description: 'Learn Chinese numbers and how to discuss age appropriately',
        duration: 20,
        type: 'lesson',
        completionReward: 150,
        aiIntroduction: "很棒！Numbers are essential in any language, and in Chinese, they're particularly important for discussing age, which is a common topic in initial conversations. Today we'll master Chinese numbers and learn how to ask and tell age appropriately. This will expand your ability to share personal information and understand others!",
        keyPoints: [
          'Chinese numbers from 0-100',
          'Asking and telling age politely',
          'Cultural significance of age in Chinese society',
          'Number pronunciation and tone patterns',
          'Age-related expressions and customs'
        ],
        vocabulary: [
          { word: '零', translation: 'zero', pronunciation: 'líng' },
          { word: '一', translation: 'one', pronunciation: 'yī' },
          { word: '二', translation: 'two', pronunciation: 'èr' },
          { word: '三', translation: 'three', pronunciation: 'sān' },
          { word: '四', translation: 'four', pronunciation: 'sì' },
          { word: '五', translation: 'five', pronunciation: 'wǔ' },
          { word: '六', translation: 'six', pronunciation: 'liù' },
          { word: '七', translation: 'seven', pronunciation: 'qī' },
          { word: '八', translation: 'eight', pronunciation: 'bā' },
          { word: '九', translation: 'nine', pronunciation: 'jiǔ' },
          { word: '十', translation: 'ten', pronunciation: 'shí' },
          { word: '百', translation: 'hundred', pronunciation: 'bǎi' },
          { word: '岁', translation: 'years old (age)', pronunciation: 'suì' },
          { word: '多大', translation: 'how old', pronunciation: 'duō dà' },
          { word: '年龄', translation: 'age', pronunciation: 'nián líng' }
        ],
        grammarPoints: [
          'Number structure for teens and multiples of ten',
          'The measure word 岁 (suì) for age',
          'The question structure 你多大了？(How old are you?)',
          'The particle 了 (le) indicating current state',
          'The structure for complex numbers (21, 35, etc.)'
        ],
        culturalNote: "Age is very important in Chinese culture and determines social hierarchy. Asking someone's age is common and not considered rude as it might be in some Western cultures. Elders are highly respected, and people often address each other using age-related terms like 'older brother' or 'younger sister' rather than names.",
        dialogue: [
          { speaker: '李阿姨 (Lǐ Āyí)', text: '小王，你今年多大了？', translation: 'Little Wang, how old are you this year?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我今年二十岁了。', translation: 'I\'m 20 years old this year.' },
          { speaker: '李阿姨 (Lǐ Āyí)', text: '二十岁，真年轻！你在大学学习吗？', translation: '20 years old, so young! Are you studying at university?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '是的，我是大学二年级学生。李阿姨，您多大年龄？', translation: 'Yes, I\'m a second-year university student. Auntie Li, how old are you?' },
          { speaker: '李阿姨 (Lǐ Āyí)', text: '我四十八岁了。', translation: 'I\'m 48 years old.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '您看起来很年轻！', translation: 'You look very young!' },
          { speaker: '李阿姨 (Lǐ Āyí)', text: '谢谢你！', translation: 'Thank you!' }
        ],
        exercises: [
          {
            id: 'zh-ex5-1',
            type: 'multipleChoice',
            question: 'How do you say "25 years old" in Chinese?',
            options: ['二十五', '二十五个', '二十五口', '二十五岁'],
            correctAnswer: '二十五岁',
            explanation: '二十五岁 (èr shí wǔ suì) uses the measure word 岁 (suì) which is specific for age.'
          },
          {
            id: 'zh-ex5-2',
            type: 'matching',
            question: 'Match the Chinese numbers with their values',
            pairs: [
              { left: '十一', right: '11' },
              { left: '二十', right: '20' },
              { left: '三十五', right: '35' },
              { left: '四十二', right: '42' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex5-3',
            type: 'translation',
            question: 'Translate to Chinese: "I am 30 years old"',
            sourceText: 'I am 30 years old',
            targetLanguage: 'zh',
            correctAnswer: '我三十岁了',
            hints: ['Use 了 at the end', '岁 is the measure word for age'],
            explanation: '我三十岁了 (wǒ sān shí suì le) is how you state your age in Chinese'
          },
          {
            id: 'zh-ex5-4',
            type: 'speaking',
            question: 'Practice asking: "How old are you?"',
            correctAnswer: '你多大了？',
            explanation: 'This is a common, direct way to ask someone\'s age in Chinese'
          },
          {
            id: 'zh-ex5-5',
            type: 'listening',
            question: 'Listen to the age and select the correct number',
            audioUrl: 'age-27.mp3',
            options: ['17岁', '27岁', '37岁', '47岁'],
            correctAnswer: '27岁',
            explanation: 'Listen for 二十七岁 (èr shí qī suì) meaning "27 years old"'
          }
        ]
      },
      {
        id: 'zh-1-6',
        title: '实用对话：初次见面 Practical Dialogue: First Meetings',
        description: 'Put everything together in a realistic first meeting scenario',
        duration: 25,
        type: 'conversation',
        completionReward: 200,
        aiIntroduction: "太棒了！Now it's time to put everything together in a realistic conversation. First meetings are crucial in Chinese culture, as they establish the foundation for your relationship. Today we'll practice a complete first meeting dialogue that incorporates all the greeting, introduction, and personal information skills you've learned!",
        keyPoints: [
          'Combining greetings, introductions, and personal information naturally',
          'Following the cultural flow of Chinese first meetings',
          'Appropriate body language and etiquette',
          'Transitioning between conversation topics smoothly',
          'Ending conversations politely'
        ],
        vocabulary: [
          { word: '初次见面', translation: 'meeting for the first time', pronunciation: 'chū cì jiàn miàn' },
          { word: '幸会', translation: 'pleased to meet you (formal)', pronunciation: 'xìng huì' },
          { word: '久仰', translation: 'I\'ve heard a lot about you (formal)', pronunciation: 'jiǔ yǎng' },
          { word: '介绍', translation: 'to introduce', pronunciation: 'jiè shào' },
          { word: '认识', translation: 'to get to know', pronunciation: 'rèn shi' },
          { word: '朋友', translation: 'friend', pronunciation: 'péng you' },
          { word: '同事', translation: 'colleague', pronunciation: 'tóng shì' },
          { word: '名片', translation: 'business card', pronunciation: 'míng piàn' },
          { word: '联系方式', translation: 'contact information', pronunciation: 'lián xì fāng shì' },
          { word: '电话号码', translation: 'phone number', pronunciation: 'diàn huà hào mǎ' },
          { word: '微信', translation: 'WeChat', pronunciation: 'wēi xìn' },
          { word: '加', translation: 'to add', pronunciation: 'jiā' }
        ],
        grammarPoints: [
          'Using 请 (qǐng) for polite requests',
          'The verb 认识 (rèn shi) for "to know someone"',
          'The structure 可以 (kě yǐ) for asking permission',
          'The particle 吧 (ba) for suggestions',
          'The adverb 也 (yě) meaning "also"'
        ],
        culturalNote: "First meetings in Chinese business contexts often involve exchanging business cards, which should be presented and received with both hands as a sign of respect. Adding someone on WeChat (China's most popular messaging app) is a common way to stay in touch after meeting. In social settings, it's common for mutual friends to introduce people rather than self-introductions.",
        dialogue: [
          { speaker: '王丽 (Wáng Lì)', text: '张明，这是我的同事大卫。他是美国人，是我们公司的新英语老师。', translation: 'Zhang Ming, this is my colleague David. He\'s American and the new English teacher at our company.' },
          { speaker: '张明 (Zhāng Míng)', text: '你好，大卫！很高兴认识你。', translation: 'Hello, David! Nice to meet you.' },
          { speaker: '大卫 (Dà wèi)', text: '你好，张明！我也很高兴认识你。', translation: 'Hello, Zhang Ming! Nice to meet you too.' },
          { speaker: '王丽 (Wáng Lì)', text: '大卫刚来中国，他的中文说得不错。', translation: 'David just came to China, and his Chinese is quite good.' },
          { speaker: '大卫 (Dà wèi)', text: '哪里哪里，我的中文还不太好。', translation: 'Not at all, my Chinese isn\'t very good yet.' },
          { speaker: '张明 (Zhāng Míng)', text: '你的中文很好！你今年多大了？', translation: 'Your Chinese is very good! How old are you this year?' },
          { speaker: '大卫 (Dà wèi)', text: '我今年二十八岁。你呢？', translation: 'I\'m 28 years old this year. How about you?' },
          { speaker: '张明 (Zhāng Míng)', text: '我三十岁。我们可以加微信吗？', translation: 'I\'m 30. Can we add each other on WeChat?' },
          { speaker: '大卫 (Dà wèi)', text: '当然可以！这是我的微信。', translation: 'Of course! Here\'s my WeChat.' }
        ],
        exercises: [
          {
            id: 'zh-ex6-1',
            type: 'ordering',
            question: 'Put these phrases in the correct order for a first meeting',
            items: ['我叫大卫', '你好', '很高兴认识你', '我是美国人'],
            correctOrder: ['你好', '我叫大卫', '我是美国人', '很高兴认识你'],
            correctAnswer: '你好 我叫大卫 我是美国人 很高兴认识你',
            explanation: 'A natural introduction follows: greeting → name → nationality → pleasantry'
          },
          {
            id: 'zh-ex6-2',
            type: 'multipleChoice',
            question: 'What is the appropriate response when someone compliments your Chinese?',
            options: ['谢谢', '不客气', '哪里哪里', '再见'],
            correctAnswer: '哪里哪里',
            explanation: '哪里哪里 (nǎ lǐ nǎ lǐ) is a humble response showing modesty when receiving compliments.'
          },
          {
            id: 'zh-ex6-3',
            type: 'translation',
            question: 'Translate to Chinese: "Can we add each other on WeChat?"',
            sourceText: 'Can we add each other on WeChat?',
            targetLanguage: 'zh',
            correctAnswer: '我们可以加微信吗？',
            hints: ['Use 可以 for "can"', '加 means "to add"'],
            explanation: '我们可以加微信吗？is a common way to exchange contact information in China'
          },
          {
            id: 'zh-ex6-4',
            type: 'speaking',
            question: 'Practice this introduction: "This is my friend Wang Li. She is a teacher."',
            correctAnswer: '这是我的朋友王丽。她是老师。',
            explanation: 'This is how you would introduce a friend to someone else'
          },
          {
            id: 'zh-ex6-5',
            type: 'writing',
            question: 'Write a complete self-introduction including your name, nationality, age, and occupation',
            correctAnswer: '你好！我叫[name]，我是[nationality]人。我今年[age]岁了。我是[occupation]。很高兴认识你！',
            explanation: 'Excellent! You\'ve included all the key elements of a proper Chinese self-introduction.'
          }
        ]
      },
      {
        id: 'zh-1-7',
        title: '中文名字 Chinese Names',
        description: 'Understand Chinese name structure and get your own Chinese name',
        duration: 15,
        type: 'lesson',
        completionReward: 120,
        aiIntroduction: "太有意思了！Chinese names are fascinating windows into culture and tradition. Today we'll explore how Chinese names work, their cultural significance, and help you understand or even create your own Chinese name. Having a Chinese name can help you connect more deeply with Chinese language and culture!",
        keyPoints: [
          'Structure and components of Chinese names',
          'Cultural significance of Chinese naming traditions',
          'Common Chinese surnames and their meanings',
          'How to choose an appropriate Chinese name',
          'Addressing people properly using their Chinese names'
        ],
        vocabulary: [
          { word: '姓', translation: 'surname/family name', pronunciation: 'xìng' },
          { word: '名字', translation: 'given name', pronunciation: 'míng zi' },
          { word: '姓名', translation: 'full name', pronunciation: 'xìng míng' },
          { word: '叫', translation: 'to be called', pronunciation: 'jiào' },
          { word: '姓氏', translation: 'surname', pronunciation: 'xìng shì' },
          { word: '取名', translation: 'to name/give a name', pronunciation: 'qǔ míng' },
          { word: '小名', translation: 'nickname', pronunciation: 'xiǎo míng' },
          { word: '英文名', translation: 'English name', pronunciation: 'yīng wén míng' },
          { word: '中文名', translation: 'Chinese name', pronunciation: 'zhōng wén míng' },
          { word: '王', translation: 'Wang (common surname)', pronunciation: 'wáng' },
          { word: '李', translation: 'Li (common surname)', pronunciation: 'lǐ' },
          { word: '张', translation: 'Zhang (common surname)', pronunciation: 'zhāng' },
          { word: '刘', translation: 'Liu (common surname)', pronunciation: 'liú' }
        ],
        grammarPoints: [
          'The verb 姓 (xìng) for expressing family name',
          'The question structure 你姓什么？(What is your surname?)',
          'The difference between 叫 (jiào) and 姓 (xìng)',
          'The structure for full name introduction: 我姓X，叫XY (My surname is X, my name is XY)'
        ],
        culturalNote: "Chinese names typically consist of a family name (surname) followed by a given name. Most Chinese surnames are one character, while given names are one or two characters. Names often carry beautiful meanings related to virtues, nature, or aspirations. Parents carefully choose characters with positive meanings and sometimes consult fortune tellers to ensure the name has a good balance of the five elements (wood, fire, earth, metal, water).",
        dialogue: [
          { speaker: '老师 (Lǎoshī)', text: '同学们好！今天我们学习中文名字。', translation: 'Hello students! Today we\'re learning about Chinese names.' },
          { speaker: '老师 (Lǎoshī)', text: '在中国，姓在前，名字在后。比如，我姓李，名字叫明，所以我叫李明。', translation: 'In China, the surname comes first, followed by the given name. For example, my surname is Li, my given name is Ming, so I\'m called Li Ming.' },
          { speaker: '学生 (Xuésheng)', text: '老师，中国最常见的姓氏是什么？', translation: 'Teacher, what are the most common surnames in China?' },
          { speaker: '老师 (Lǎoshī)', text: '最常见的是王、李、张、刘。', translation: 'The most common are Wang, Li, Zhang, and Liu.' },
          { speaker: '学生 (Xuésheng)', text: '我可以有中文名字吗？', translation: 'Can I have a Chinese name?' },
          { speaker: '老师 (Lǎoshī)', text: '当然可以！我们可以根据你的英文名字的发音或意思来取一个中文名字。', translation: 'Of course! We can choose a Chinese name based on the pronunciation or meaning of your English name.' },
          { speaker: '学生 (Xuésheng)', text: '太好了！谢谢老师！', translation: 'Great! Thank you, teacher!' }
        ],
        exercises: [
          {
            id: 'zh-ex7-1',
            type: 'multipleChoice',
            question: 'In Chinese names, which comes first?',
            options: ['Given name', 'Family name', 'Middle name', 'English name'],
            correctAnswer: 'Family name',
            explanation: 'In Chinese names, the family name (surname) always comes first, followed by the given name.'
          },
          {
            id: 'zh-ex7-2',
            type: 'matching',
            question: 'Match these common Chinese surnames with their romanization',
            pairs: [
              { left: '王', right: 'Wang' },
              { left: '李', right: 'Li' },
              { left: '张', right: 'Zhang' },
              { left: '刘', right: 'Liu' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex7-3',
            type: 'translation',
            question: 'Translate to Chinese: "My surname is Wang"',
            sourceText: 'My surname is Wang',
            targetLanguage: 'zh',
            correctAnswer: '我姓王',
            hints: ['Use 姓 for "surname is"', '王 is the surname "Wang"'],
            explanation: '我姓王 (wǒ xìng wáng) is how you state your surname in Chinese'
          },
          {
            id: 'zh-ex7-4',
            type: 'speaking',
            question: 'Practice asking: "What is your full name?"',
            correctAnswer: '你叫什么名字？',
            explanation: 'This asks for someone\'s full name in Chinese'
          },
          {
            id: 'zh-ex7-5',
            type: 'fillBlank',
            question: 'Complete: "我___李，___明，我叫李明。" (My surname is Li, given name is Ming, I\'m called Li Ming)',
            options: ['姓', '名', '叫', '是'],
            correctAnswer: ['姓', '名'],
            explanation: '我姓李，名明，我叫李明 is the formal way to introduce your full name in Chinese'
          }
        ]
      },
      {
        id: 'zh-1-8',
        title: '复习与实践 Review and Practice',
        description: 'Consolidate your learning with comprehensive review and real-life scenarios',
        duration: 30,
        type: 'practice',
        completionReward: 280,
        aiIntroduction: "恭喜你！You've learned so much about Chinese greetings and introductions! Now let's review and practice everything together in realistic scenarios. This comprehensive practice will help you build confidence and prepare you for real conversations with Chinese speakers!",
        keyPoints: [
          'Review all greeting and introduction vocabulary',
          'Practice complete conversations from greeting to farewell',
          'Apply appropriate cultural etiquette in different scenarios',
          'Build confidence in real-life Chinese interactions',
          'Combine multiple skills in integrated practice'
        ],
        vocabulary: [
          { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
          { word: '练习', translation: 'to practice', pronunciation: 'liàn xí' },
          { word: '情景', translation: 'scenario/situation', pronunciation: 'qíng jǐng' },
          { word: '对话', translation: 'dialogue/conversation', pronunciation: 'duì huà' },
          { word: '角色扮演', translation: 'role-play', pronunciation: 'jué sè bàn yǎn' },
          { word: '自我介绍', translation: 'self-introduction', pronunciation: 'zì wǒ jiè shào' },
          { word: '交流', translation: 'to communicate/exchange', pronunciation: 'jiāo liú' },
          { word: '熟悉', translation: 'familiar', pronunciation: 'shú xī' },
          { word: '提高', translation: 'to improve', pronunciation: 'tí gāo' },
          { word: '流利', translation: 'fluent', pronunciation: 'liú lì' }
        ],
        grammarPoints: [
          'Review of question formations',
          'Combining multiple sentence patterns',
          'Natural conversation flow and transitions',
          'Appropriate responses to various questions',
          'Formal vs informal language usage'
        ],
        culturalNote: "In Chinese learning philosophy, there's a concept called '温故知新' (review the old to learn the new). Regular review and practice are considered essential for language mastery. Chinese people appreciate foreigners who make an effort to speak their language, even with mistakes, so don't be afraid to practice!",
        dialogue: [
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '同学们好！今天我们来复习问候和介绍。', translation: 'Hello students! Today we\'ll review greetings and introductions.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '请两个人做角色扮演。想象你们是第一次见面。', translation: 'Please have two people do a role-play. Imagine you\'re meeting for the first time.' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '你好！我叫王明。你叫什么名字？', translation: 'Hello! My name is Wang Ming. What\'s your name?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '你好，王明！我叫李娜。很高兴认识你！', translation: 'Hello, Wang Ming! My name is Li Na. Nice to meet you!' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '我也很高兴认识你！你是哪国人？', translation: 'Nice to meet you too! What nationality are you?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '我是中国人。你呢？', translation: 'I\'m Chinese. How about you?' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '我是美国人。你多大了？', translation: 'I\'m American. How old are you?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '我二十二岁。你是学生吗？', translation: 'I\'m 22 years old. Are you a student?' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '是的，我是大学生。你呢？', translation: 'Yes, I\'m a university student. How about you?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '我也是学生。很高兴认识你！', translation: 'I\'m also a student. Nice to meet you!' }
        ],
        exercises: [
          {
            id: 'zh-ex8-1',
            type: 'ordering',
            question: 'Arrange these phrases to form a complete introduction dialogue',
            items: ['我叫王明', '你好', '我是中国人', '很高兴认识你', '再见'],
            correctOrder: ['你好', '我叫王明', '我是中国人', '很高兴认识你', '再见'],
            correctAnswer: '你好 我叫王明 我是中国人 很高兴认识你 再见',
            explanation: 'A complete dialogue follows: greeting → name → nationality → pleasantry → farewell'
          },
          {
            id: 'zh-ex8-2',
            type: 'multipleChoice',
            question: 'Which of these is NOT typically asked when first meeting someone in Chinese culture?',
            options: ['你叫什么名字？', '你是哪国人？', '你多大了？', '你的电话号码是多少？'],
            correctAnswer: '你的电话号码是多少？',
            explanation: 'While asking name, nationality, and age is common, asking for a phone number immediately would be considered too forward.'
          },
          {
            id: 'zh-ex8-3',
            type: 'translation',
            question: 'Translate this complete introduction to Chinese:',
            sourceText: 'Hello! My name is David. I\'m American and I\'m 25 years old. I\'m a student. Nice to meet you!',
            targetLanguage: 'zh',
            correctAnswer: '你好！我叫大卫。我是美国人，我二十五岁了。我是学生。很高兴认识你！',
            hints: ['Break it down into separate sentences', 'Follow the pattern from dialogues'],
            explanation: 'This is a complete self-introduction covering greeting, name, nationality, age, occupation, and pleasantry'
          },
          {
            id: 'zh-ex8-4',
            type: 'speaking',
            question: 'Practice a complete self-introduction including your name, nationality, age, and occupation',
            correctAnswer: '你好！我叫[name]。我是[nationality]人，我[age]岁了。我是[occupation]。很高兴认识你！',
            explanation: 'Excellent! You\'ve included all the key elements of a proper Chinese self-introduction.'
          },
          {
            id: 'zh-ex8-5',
            type: 'writing',
            question: 'Write a dialogue between two people meeting for the first time, including greetings, names, nationalities, ages, and farewells',
            correctAnswer: 'A: 你好！我叫王明。你叫什么名字？\nB: 你好！我叫李娜。很高兴认识你！\nA: 我也很高兴认识你！你是哪国人？\nB: 我是中国人。你呢？\nA: 我是美国人。你多大了？\nB: 我二十岁。你呢？\nA: 我二十二岁。再见！\nB: 再见！',
            explanation: 'Great job! You\'ve created a natural conversation covering all the key elements of a first meeting.'
          }
        ]
      }
    ]
  };
  
  export { chapterOne, type Chapter, type Exercise, type Lesson };
