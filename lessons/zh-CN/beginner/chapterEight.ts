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
  
  const chapterEight: Chapter = {
    id: 'zh-beginner-8',
    title: '学习中文 Studying Chinese',
    description: 'Master vocabulary and expressions related to language learning and study habits',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 180, // 3 hours total
    difficulty: 'A1',
    culturalTheme: 'Chinese Learning Methods and Educational Philosophy',
    objectives: [
      'Learn vocabulary for describing study habits and methods',
      'Express progress and difficulties in language learning',
      'Understand Chinese characters and writing system basics',
      'Discuss language learning experiences and strategies',
      'Appreciate Chinese educational culture and learning philosophy'
    ],
    totalXP: 1200,
    lessons: [
      {
        id: 'zh-8-1',
        title: '学习方法 Study Methods',
        description: 'Discuss different approaches to learning Chinese',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！I'm 李老师 (Teacher Li). Today we'll explore effective methods for learning Chinese. Every learner has their own style, and understanding different approaches can help you find what works best for you. We'll discuss vocabulary, practice techniques, and strategies that can make your Chinese learning journey more successful!",
        keyPoints: [
          'Vocabulary for describing study methods and habits',
          'Different approaches to language learning',
          'Time management and study scheduling',
          'Learning resources and tools',
          'Setting realistic goals for language learning'
        ],
        vocabulary: [
          { word: '学习方法', translation: 'study method', pronunciation: 'xué xí fāng fǎ' },
          { word: '记笔记', translation: 'to take notes', pronunciation: 'jì bǐ jì' },
          { word: '背单词', translation: 'to memorize vocabulary', pronunciation: 'bèi dān cí' },
          { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
          { word: '预习', translation: 'to preview/study in advance', pronunciation: 'yù xí' },
          { word: '理解', translation: 'to understand', pronunciation: 'lǐ jiě' },
          { word: '记住', translation: 'to remember', pronunciation: 'jì zhù' },
          { word: '忘记', translation: 'to forget', pronunciation: 'wàng jì' },
          { word: '课本', translation: 'textbook', pronunciation: 'kè běn' },
          { word: '笔记本', translation: 'notebook', pronunciation: 'bǐ jì běn' },
          { word: '字典', translation: 'dictionary', pronunciation: 'zì diǎn' },
          { word: '效率', translation: 'efficiency', pronunciation: 'xiào lǜ' },
          { word: '计划', translation: 'plan', pronunciation: 'jì huà' },
          { word: '每天', translation: 'every day', pronunciation: 'měi tiān' },
          { word: '坚持', translation: 'to persist/stick to', pronunciation: 'jiān chí' }
        ],
        grammarPoints: [
          'Descriptive complements (I)',
          'The adverbs 太 (tài) and 很 (hěn) for intensity',
          'The adverb 挺 (tǐng) for "quite/rather"',
          'The structure 越...越... (yuè...yuè...) meaning "the more...the more..."',
          'The adverb 一定 (yí dìng) meaning "certainly/definitely"'
        ],
        culturalNote: "Chinese education traditionally emphasizes memorization and repetition, reflected in the proverb '熟能生巧' (shú néng shēng qiǎo) - 'practice makes perfect.' Modern Chinese language teaching combines this with communicative approaches. Chinese students often study in groups and value diligence (勤奋, qín fèn) as a key to success rather than innate talent.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你觉得学习中文难吗？', translation: 'Do you find learning Chinese difficult?' },
          { speaker: '大卫 (Dà wèi)', text: '汉字很难记住，但是发音不太难。', translation: 'Chinese characters are hard to remember, but pronunciation isn\'t too difficult.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你用什么方法学习汉字？', translation: 'What method do you use to learn Chinese characters?' },
          { speaker: '大卫 (Dà wèi)', text: '我每天写十个生词，然后做句子。我觉得写得多记得牢。', translation: 'I write ten new words every day, then make sentences. I think the more I write, the better I remember.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你的方法很好。你多久复习一次？', translation: 'Your method is good. How often do you review?' },
          { speaker: '大卫 (Dà wèi)', text: '我每周末复习一次。我觉得复习太少了。', translation: 'I review once every weekend. I think that\'s too infrequent.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '对，学习语言需要经常复习。你可以每天复习一点儿，效率会更高。', translation: 'Right, learning a language requires frequent review. You can review a little every day, and your efficiency will be higher.' }
        ],
        exercises: [
          {
            id: 'zh-ex8-1-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what does David find difficult about Chinese?',
            options: ['发音', '语法', '汉字', '听力'],
            correctAnswer: '汉字',
            explanation: 'David says 汉字很难记住 (Chinese characters are hard to remember).'
          },
          {
            id: 'zh-ex8-1-2',
            type: 'matching',
            question: 'Match the Chinese study terms with their English meanings',
            pairs: [
              { left: '复习', right: 'to review' },
              { left: '预习', right: 'to preview' },
              { left: '记住', right: 'to remember' },
              { left: '忘记', right: 'to forget' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex8-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "I study Chinese every day"',
            sourceText: 'I study Chinese every day',
            targetLanguage: 'zh',
            correctAnswer: '我每天学习中文',
            hints: ['Use 每天 for "every day"', '学习 means "to study"'],
            explanation: '我每天学习中文 (wǒ měi tiān xué xí zhōng wén) follows the pattern: subject + time + verb + object'
          },
          {
            id: 'zh-ex8-1-4',
            type: 'speaking',
            question: 'Practice saying: "Chinese characters are very difficult"',
            correctAnswer: '汉字很难',
            explanation: 'This uses 很 (hěn) as an adverb of intensity with the adjective 难 (nán)'
          },
          {
            id: 'zh-ex8-1-5',
            type: 'fillBlank',
            question: 'Complete: "我觉得学习语言需要_____。" (I think learning a language requires persistence)',
            options: ['坚持', '计划', '效率', '方法'],
            correctAnswer: '坚持',
            explanation: '坚持 (jiān chí) means "persistence" or "to persist", which is essential for language learning'
          }
        ]
      },
      {
        id: 'zh-8-2',
        title: '汉字和拼音 Chinese Characters and Pinyin',
        description: 'Learn about the Chinese writing system and pronunciation',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "很好！Chinese characters are beautiful and meaningful, but they can be challenging for beginners. Today we'll explore the Chinese writing system, learn about character components, and understand how pinyin helps with pronunciation. This knowledge will give you a deeper appreciation of Chinese language and culture!",
        keyPoints: [
          'Understanding the Chinese writing system',
          'Basic character components and radicals',
          'Pinyin pronunciation system and tones',
          'Character stroke order and writing techniques',
          'Traditional vs. simplified characters'
        ],
        vocabulary: [
          { word: '汉字', translation: 'Chinese character', pronunciation: 'hàn zì' },
          { word: '拼音', translation: 'pinyin', pronunciation: 'pīn yīn' },
          { word: '声调', translation: 'tone', pronunciation: 'shēng diào' },
          { word: '部首', translation: 'radical', pronunciation: 'bù shǒu' },
          { word: '笔画', translation: 'stroke', pronunciation: 'bǐ huà' },
          { word: '简体字', translation: 'simplified character', pronunciation: 'jiǎn tǐ zì' },
          { word: '繁体字', translation: 'traditional character', pronunciation: 'fán tǐ zì' },
          { word: '写', translation: 'to write', pronunciation: 'xiě' },
          { word: '读', translation: 'to read', pronunciation: 'dú' },
          { word: '意思', translation: 'meaning', pronunciation: 'yì si' },
          { word: '发音', translation: 'pronunciation', pronunciation: 'fā yīn' },
          { word: '组成', translation: 'to compose/form', pronunciation: 'zǔ chéng' },
          { word: '记忆', translation: 'memory', pronunciation: 'jì yì' },
          { word: '练习', translation: 'to practice', pronunciation: 'liàn xí' }
        ],
        grammarPoints: [
          'Double objects',
          'Ordinal numbers',
          'The use of nouns and pronouns in continuous discourse',
          'The structure 又...又... (yòu...yòu...) meaning "both...and..."',
          'The adverb 一共 (yí gòng) meaning "in total/altogether"'
        ],
        culturalNote: "Chinese characters have evolved over thousands of years and are considered an art form. Calligraphy (书法, shū fǎ) is highly respected in Chinese culture. Each character tells a story through its components, and understanding these components can greatly aid memorization. While mainland China uses simplified characters, Taiwan, Hong Kong, and Macau still use traditional characters.",
        dialogue: [
          { speaker: '学生 (Xuésheng)', text: '老师，汉字太难了！有什么好方法记住汉字吗？', translation: 'Teacher, Chinese characters are too difficult! Are there any good methods to remember them?' },
          { speaker: '老师 (Lǎoshī)', text: '汉字看起来复杂，但是很多汉字有共同的部首。', translation: 'Chinese characters look complex, but many characters share common radicals.' },
          { speaker: '学生 (Xuésheng)', text: '部首是什么？', translation: 'What are radicals?' },
          { speaker: '老师 (Lǎoshī)', text: '部首是汉字的基本组成部分，比如"水"字旁的字通常和水有关系。', translation: 'Radicals are the basic components of Chinese characters. For example, characters with the "water" radical are usually related to water.' },
          { speaker: '学生 (Xuésheng)', text: '拼音对学习汉字有帮助吗？', translation: 'Is pinyin helpful for learning Chinese characters?' },
          { speaker: '老师 (Lǎoshī)', text: '当然有帮助。拼音告诉你汉字怎么读，但是记住，一个拼音可能对应很多不同的汉字。', translation: 'Of course it helps. Pinyin tells you how to pronounce the character, but remember, one pinyin can correspond to many different characters.' },
          { speaker: '学生 (Xuésheng)', text: '中文有四个声调，太难了！', translation: 'Chinese has four tones, it\'s so difficult!' },
          { speaker: '老师 (Lǎoshī)', text: '其实是五个，还有一个轻声。多练习，你会越来越好的。', translation: 'Actually there are five, including the neutral tone. With more practice, you\'ll get better and better.' }
        ],
        exercises: [
          {
            id: 'zh-ex8-2-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how many tones does Chinese have?',
            options: ['三个', '四个', '五个', '六个'],
            correctAnswer: '五个',
            explanation: 'The teacher says 其实是五个，还有一个轻声 (Actually there are five, including the neutral tone).'
          },
          {
            id: 'zh-ex8-2-2',
            type: 'matching',
            question: 'Match the Chinese writing system terms with their English meanings',
            pairs: [
              { left: '部首', right: 'radical' },
              { left: '笔画', right: 'stroke' },
              { left: '简体字', right: 'simplified character' },
              { left: '繁体字', right: 'traditional character' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex8-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "Chinese characters are both beautiful and meaningful"',
            sourceText: 'Chinese characters are both beautiful and meaningful',
            targetLanguage: 'zh',
            correctAnswer: '汉字又漂亮又有意义',
            hints: ['Use 又...又... for "both...and..."', '漂亮 means "beautiful"', '有意义 means "meaningful"'],
            explanation: '汉字又漂亮又有意义 uses the 又...又... structure to express that characters have both qualities'
          },
          {
            id: 'zh-ex8-2-4',
            type: 'speaking',
            question: 'Practice saying: "I think pinyin is very helpful"',
            correctAnswer: '我觉得拼音很有帮助',
            explanation: 'This uses 很 (hěn) as an adverb of intensity with the phrase 有帮助 (yǒu bāng zhù)'
          },
          {
            id: 'zh-ex8-2-5',
            type: 'ordering',
            question: 'Put these learning steps in a logical order',
            items: ['写汉字', '学习拼音', '认识部首', '组成句子'],
            correctOrder: ['学习拼音', '认识部首', '写汉字', '组成句子'],
            correctAnswer: '学习拼音 认识部首 写汉字 组成句子',
            explanation: 'Logical learning sequence: learn pinyin → recognize radicals → write characters → form sentences'
          }
        ]
      },
      {
        id: 'zh-8-3',
        title: '学习进度 Learning Progress',
        description: 'Discuss your Chinese learning journey and track progress',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 220,
        aiIntroduction: "加油！Tracking your progress is essential for staying motivated in language learning. Today we'll learn to describe your Chinese level, talk about improvements, and discuss challenges. You'll discover how to set goals and celebrate achievements on your language learning journey!",
        keyPoints: [
          'Vocabulary for describing language proficiency levels',
          'Expressing progress and improvement',
          'Discussing challenges and difficulties',
          'Setting language learning goals',
          'Giving and receiving feedback on language skills'
        ],
        vocabulary: [
          { word: '进步', translation: 'progress/improvement', pronunciation: 'jìn bù' },
          { word: '水平', translation: 'level/standard', pronunciation: 'shuǐ píng' },
          { word: '提高', translation: 'to improve/enhance', pronunciation: 'tí gāo' },
          { word: '进展', translation: 'progress/development', pronunciation: 'jìn zhǎn' },
          { word: '困难', translation: 'difficulty', pronunciation: 'kùn nán' },
          { word: '挑战', translation: 'challenge', pronunciation: 'tiǎo zhàn' },
          { word: '目标', translation: 'goal/target', pronunciation: 'mù biāo' },
          { word: '成就', translation: 'achievement', pronunciation: 'chéng jiù' },
          { word: '流利', translation: 'fluent', pronunciation: 'liú lì' },
          { word: '初级', translation: 'elementary level', pronunciation: 'chū jí' },
          { word: '中级', translation: 'intermediate level', pronunciation: 'zhōng jí' },
          { word: '高级', translation: 'advanced level', pronunciation: 'gāo jí' },
          { word: '考试', translation: 'exam/test', pronunciation: 'kǎo shì' },
          { word: '成绩', translation: 'score/result', pronunciation: 'chéng jì' }
        ],
        grammarPoints: [
          'The adverb 挺 (tǐng) for "quite/rather"',
          'The structure 越来越... (yuè lái yuè...) meaning "more and more..."',
          'The complement 得 (de) for degree',
          'The structure 虽然...但是... (suī rán...dàn shì...) meaning "although...but..."',
          'The adverb 已经 (yǐ jīng) meaning "already"'
        ],
        culturalNote: "Chinese language proficiency is often measured by the HSK (Hanyu Shuiping Kaoshi) test, which has six levels. Many Chinese people appreciate foreigners' efforts to learn their language and will often encourage learners with the phrase '加油' (jiā yóu), literally 'add oil', meaning 'keep going' or 'you can do it'.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '李明，你的中文进步很大！', translation: 'Li Ming, your Chinese has improved a lot!' },
          { speaker: '李明 (Lǐ Míng)', text: '谢谢老师。我觉得我的听力比以前好多了，但是说得还不够流利。', translation: 'Thank you, teacher. I feel my listening is much better than before, but my speaking isn\'t fluent enough.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你已经可以用中文交流了，这很不错。你的发音也挺准确的。', translation: 'You can already communicate in Chinese, which is very good. Your pronunciation is also quite accurate.' },
          { speaker: '李明 (Lǐ Míng)', text: '谢谢。我的目标是明年参加HSK四级考试。', translation: 'Thanks. My goal is to take the HSK level 4 exam next year.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '这是个好目标。你现在的水平是什么？', translation: 'That\'s a good goal. What\'s your current level?' },
          { speaker: '李明 (Lǐ Míng)', text: '我去年通过了HSK三级，成绩还可以。', translation: 'I passed HSK level 3 last year, with a decent score.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '很好！虽然HSK四级比三级难，但是我相信你能行。', translation: 'Great! Although HSK level 4 is harder than level 3, I believe you can do it.' }
        ],
        exercises: [
          {
            id: 'zh-ex8-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is Li Ming\'s goal?',
            options: ['学习新的语言', '提高口语', '参加HSK四级考试', '成为中文老师'],
            correctAnswer: '参加HSK四级考试',
            explanation: 'Li Ming says 我的目标是明年参加HSK四级考试 (My goal is to take the HSK level 4 exam next year).'
          },
          {
            id: 'zh-ex8-3-2',
            type: 'matching',
            question: 'Match the Chinese proficiency terms with their English meanings',
            pairs: [
              { left: '水平', right: 'level' },
              { left: '流利', right: 'fluent' },
              { left: '进步', right: 'progress' },
              { left: '成绩', right: 'score' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex8-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "My Chinese is getting better and better"',
            sourceText: 'My Chinese is getting better and better',
            targetLanguage: 'zh',
            correctAnswer: '我的中文越来越好',
            hints: ['Use 越来越 for "more and more"', '好 means "good"'],
            explanation: '我的中文越来越好 uses the 越来越... structure to express continuous improvement'
          },
          {
            id: 'zh-ex8-3-4',
            type: 'speaking',
            question: 'Practice saying: "Although Chinese is difficult, I find it very interesting"',
            correctAnswer: '虽然中文很难，但是我觉得很有意思',
            explanation: 'This uses the 虽然...但是... structure to express contrast between difficulty and interest'
          },
          {
            id: 'zh-ex8-3-5',
            type: 'fillBlank',
            question: 'Complete: "我的发音_____准确。" (My pronunciation is quite accurate)',
            options: ['很', '太', '挺', '真'],
            correctAnswer: '挺',
            explanation: '挺 (tǐng) meaning "quite/rather" is appropriate here to describe moderate accuracy'
          }
        ]
      },
      {
        id: 'zh-8-4',
        title: '语言交流 Language Exchange',
        description: 'Learn to participate in language exchange activities',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "太好了！Language exchange is one of the most effective ways to improve your Chinese. Today we'll learn how to find language partners, organize exchange sessions, and make the most of these valuable learning opportunities. You'll discover how to build meaningful connections while improving your language skills!",
        keyPoints: [
          'Vocabulary for language exchange activities',
          'Finding and approaching language partners',
          'Structuring effective exchange sessions',
          'Cultural exchange through language learning',
          'Online vs. in-person language exchange options'
        ],
        vocabulary: [
          { word: '语言交换', translation: 'language exchange', pronunciation: 'yǔ yán jiāo huàn' },
          { word: '语伴', translation: 'language partner', pronunciation: 'yǔ bàn' },
          { word: '交流', translation: 'to communicate/exchange', pronunciation: 'jiāo liú' },
          { word: '纠正', translation: 'to correct', pronunciation: 'jiū zhèng' },
          { word: '错误', translation: 'mistake/error', pronunciation: 'cuò wù' },
          { word: '母语', translation: 'native language', pronunciation: 'mǔ yǔ' },
          { word: '外语', translation: 'foreign language', pronunciation: 'wài yǔ' },
          { word: '口语', translation: 'spoken language', pronunciation: 'kǒu yǔ' },
          { word: '提问', translation: 'to ask questions', pronunciation: 'tí wèn' },
          { word: '回答', translation: 'to answer', pronunciation: 'huí dá' },
          { word: '讨论', translation: 'to discuss', pronunciation: 'tǎo lùn' },
          { word: '话题', translation: 'topic', pronunciation: 'huà tí' },
          { word: '建议', translation: 'suggestion', pronunciation: 'jiàn yì' },
          { word: '帮助', translation: 'help', pronunciation: 'bāng zhù' }
        ],
        grammarPoints: [
          'The use of nouns and pronouns in continuous discourse',
          'The structure 能不能 (néng bù néng) for "can or cannot"',
          'The structure 一边...一边... (yì biān...yì biān...) meaning "while..."',
          'The adverb 互相 (hù xiāng) meaning "mutually/each other"',
          'The structure 对...有帮助 (duì...yǒu bāng zhù) meaning "helpful for..."'
        ],
        culturalNote: "Language exchange (语言交换) has become very popular in China, especially in university cities. Chinese students are often eager to practice English or other languages with foreigners. WeChat groups and apps like HelloTalk are commonly used to find language partners. In Chinese culture, building a relationship (关系, guān xi) is important before diving deep into language practice.",
        dialogue: [
          { speaker: '马克 (Mǎ kè)', text: '李老师，我想提高我的中文口语，有什么好办法吗？', translation: 'Teacher Li, I want to improve my spoken Chinese. Do you have any good suggestions?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '你可以找一个语伴，进行语言交换。', translation: 'You can find a language partner for language exchange.' },
          { speaker: '马克 (Mǎ kè)', text: '语言交换是什么意思？', translation: 'What does language exchange mean?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '就是你教他英语，他教你中文，互相学习。', translation: 'It means you teach them English, and they teach you Chinese. You learn from each other.' },
          { speaker: '马克 (Mǎ kè)', text: '听起来很有意思！我在哪里可以找到语伴？', translation: 'That sounds interesting! Where can I find a language partner?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '学校有语言交换活动，或者你可以用手机APP，比如HelloTalk。', translation: 'The school has language exchange activities, or you can use mobile apps like HelloTalk.' },
          { speaker: '马克 (Mǎ kè)', text: '我们应该讨论什么话题？', translation: 'What topics should we discuss?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '可以从简单的话题开始，比如爱好、食物或者电影。一边聊天，一边学习。', translation: 'You can start with simple topics like hobbies, food, or movies. Chat and learn at the same time.' }
        ],
        exercises: [
          {
            id: 'zh-ex8-4-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is language exchange?',
            options: ['一种学习方法', '一本教科书', '一个互相学习的过程', '一种考试'],
            correctAnswer: '一个互相学习的过程',
            explanation: 'Language exchange is described as 互相学习 (learning from each other).'
          },
          {
            id: 'zh-ex8-4-2',
            type: 'matching',
            question: 'Match the Chinese language exchange terms with their English meanings',
            pairs: [
              { left: '语伴', right: 'language partner' },
              { left: '交流', right: 'to communicate' },
              { left: '纠正', right: 'to correct' },
              { left: '话题', right: 'topic' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex8-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "Can you correct my pronunciation?"',
            sourceText: 'Can you correct my pronunciation?',
            targetLanguage: 'zh',
            correctAnswer: '你能纠正我的发音吗？',
            hints: ['Use 能 for "can"', '纠正 means "to correct"', '发音 means "pronunciation"'],
            explanation: '你能纠正我的发音吗？uses the modal verb 能 (néng) to ask for help with pronunciation'
          },
          {
            id: 'zh-ex8-4-4',
            type: 'speaking',
            question: 'Practice saying: "I want to find a Chinese language partner"',
            correctAnswer: '我想找一个中文语伴',
            explanation: 'This expresses your desire to find a language exchange partner'
          },
          {
            id: 'zh-ex8-4-5',
            type: 'writing',
            question: 'Write a message to a potential language partner introducing yourself and suggesting a first meeting',
            correctAnswer: '你好！我叫[name]，是[nationality]人。我正在学习中文，想找一个语伴互相学习。我可以教你[your language]，你教我中文。我们可以一起喝咖啡，聊天。你有空吗？',
            explanation: 'Excellent! You\'ve introduced yourself, explained the language exchange concept, and suggested a meeting.'
          }
        ]
      },
      {
        id: 'zh-8-5',
        title: '学习资源 Learning Resources',
        description: 'Explore various tools and materials for learning Chinese',
        duration: 22,
        type: 'lesson',
        status: 'locked',
        completionReward: 180,
        aiIntroduction: "很棒！In today's digital age, there are countless resources for learning Chinese. Today we'll explore different tools, apps, books, and websites that can enhance your learning experience. You'll discover how to build a personalized learning toolkit that matches your style and goals!",
        keyPoints: [
          'Vocabulary for different learning resources',
          'Digital tools and apps for language learning',
          'Traditional learning materials and their uses',
          'Evaluating resource quality and suitability',
          'Creating a balanced learning approach'
        ],
        vocabulary: [
          { word: '学习资源', translation: 'learning resources', pronunciation: 'xué xí zī yuán' },
          { word: '教材', translation: 'teaching material', pronunciation: 'jiào cái' },
          { word: '工具', translation: 'tool', pronunciation: 'gōng jù' },
          { word: '应用程序', translation: 'app/application', pronunciation: 'yìng yòng chéng xù' },
          { word: '网站', translation: 'website', pronunciation: 'wǎng zhàn' },
          { word: '视频', translation: 'video', pronunciation: 'shì pín' },
          { word: '音频', translation: 'audio', pronunciation: 'yīn pín' },
          { word: '播客', translation: 'podcast', pronunciation: 'bō kè' },
          { word: '电子书', translation: 'e-book', pronunciation: 'diàn zǐ shū' },
          { word: '纸质书', translation: 'paper book', pronunciation: 'zhǐ zhì shū' },
          { word: '下载', translation: 'to download', pronunciation: 'xià zǎi' },
          { word: '免费', translation: 'free (no cost)', pronunciation: 'miǎn fèi' },
          { word: '付费', translation: 'paid', pronunciation: 'fù fèi' },
          { word: '推荐', translation: 'to recommend', pronunciation: 'tuī jiàn' }
        ],
        grammarPoints: [
          'The structure 对...有用 (duì...yǒu yòng) meaning "useful for..."',
          'The structure 又...又... (yòu...yòu...) meaning "both...and..."',
          'The adverb 比较 (bǐ jiào) meaning "relatively/quite"',
          'The structure 除了...以外 (chú le...yǐ wài) meaning "besides/in addition to..."',
          'The structure 不但...而且... (bú dàn...ér qiě...) meaning "not only...but also..."'
        ],
        culturalNote: "Chinese learners often use a combination of traditional and digital resources. Popular apps include Pleco (a dictionary app), HelloChinese, and Chinese-learning WeChat official accounts. Many Chinese universities offer free learning materials online, and CCTV's 'Learning Chinese' program is a valuable resource.",
        dialogue: [
          { speaker: '学生 (Xuésheng)', text: '老师，除了课本以外，您能推荐一些学习中文的资源吗？', translation: 'Teacher, besides textbooks, can you recommend some resources for learning Chinese?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '当然可以。你喜欢用什么方式学习？', translation: 'Of course. What learning methods do you prefer?' },
          { speaker: '学生 (Xuésheng)', text: '我喜欢看视频和听音频。', translation: 'I like watching videos and listening to audio.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '那我推荐"Chinese Pod"播客和B站上的中文学习视频，又有趣又实用。', translation: 'Then I recommend the "Chinese Pod" podcast and Chinese learning videos on Bilibili, they\'re both interesting and practical.' },
          { speaker: '学生 (Xuésheng)', text: '有没有好用的手机应用？', translation: 'Are there any good mobile apps?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: 'Pleco字典应用非常好用，HelloChinese对初学者也很有帮助。', translation: 'The Pleco dictionary app is very useful, and HelloChinese is also helpful for beginners.' },
          { speaker: '学生 (Xuésheng)', text: '这些都是免费的吗？', translation: 'Are these all free?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '基本功能是免费的，但有些高级功能需要付费。不过，网上也有很多完全免费的资源。', translation: 'The basic features are free, but some advanced features require payment. However, there are also many completely free resources online.' }
        ],
        exercises: [
          {
            id: 'zh-ex8-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, which app is specifically mentioned as a dictionary app?',
            options: ['HelloChinese', 'Chinese Pod', 'Pleco', 'B站'],
            correctAnswer: 'Pleco',
            explanation: 'The teacher mentions "Pleco字典应用" (Pleco dictionary app).'
          },
          {
            id: 'zh-ex8-5-2',
            type: 'matching',
            question: 'Match the Chinese resource terms with their English meanings',
            pairs: [
              { left: '视频', right: 'video' },
              { left: '音频', right: 'audio' },
              { left: '播客', right: 'podcast' },
              { left: '电子书', right: 'e-book' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex8-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "This app is very useful for learning Chinese"',
            sourceText: 'This app is very useful for learning Chinese',
            targetLanguage: 'zh',
            correctAnswer: '这个应用对学习中文很有用',
            hints: ['Use 对...有用 for "useful for"', '应用 means "app"'],
            explanation: '这个应用对学习中文很有用 uses the structure 对...有用 to express usefulness for a specific purpose'
          },
          {
            id: 'zh-ex8-5-4',
            type: 'speaking',
            question: 'Practice saying: "Can you recommend some free learning resources?"',
            correctAnswer: '你能推荐一些免费的学习资源吗？',
            explanation: 'This asks for recommendations of free resources using 推荐 (tuī jiàn) and 免费 (miǎn fèi)'
          },
          {
            id: 'zh-ex8-5-5',
            type: 'writing',
            question: 'Write a paragraph about your favorite Chinese learning resources',
            correctAnswer: '我最喜欢用的中文学习资源是Pleco字典和HelloChinese。Pleco不但有汉字解释，而且有例句。我也喜欢看B站上的中文视频，听Chinese Pod播客。这些资源又有趣又实用。',
            explanation: 'Excellent! You\'ve described multiple resources and used the grammar structures 不但...而且... and 又...又... correctly.'
          }
        ]
      },
      {
        id: 'zh-8-6',
        title: '复习与实践 Review and Practice',
        description: 'Consolidate your learning with comprehensive review and real-life scenarios',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 320,
        aiIntroduction: "恭喜你！You've learned so much about Chinese language learning in this chapter. Now let's put everything together with comprehensive practice. We'll review key vocabulary, grammar structures, and cultural insights while applying them to realistic scenarios. This will help solidify your knowledge and prepare you for real conversations about your Chinese learning journey!",
        keyPoints: [
          'Review all vocabulary related to language learning',
          'Practice using grammar points in context',
          'Simulate real-life language learning scenarios',
          'Integrate cultural knowledge into conversations',
          'Build confidence in discussing your learning experience'
        ],
        vocabulary: [
          { word: '总结', translation: 'to summarize', pronunciation: 'zǒng jié' },
          { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
          { word: '应用', translation: 'to apply', pronunciation: 'yìng yòng' },
          { word: '掌握', translation: 'to master', pronunciation: 'zhǎng wò' },
          { word: '巩固', translation: 'to consolidate', pronunciation: 'gǒng gù' },
          { word: '实践', translation: 'practice/to practice', pronunciation: 'shí jiàn' },
          { word: '情景', translation: 'scenario/situation', pronunciation: 'qíng jǐng' },
          { word: '模拟', translation: 'to simulate', pronunciation: 'mó nǐ' },
          { word: '自信', translation: 'confidence', pronunciation: 'zì xìn' },
          { word: '熟练', translation: 'proficient', pronunciation: 'shú liàn' }
        ],
        grammarPoints: [
          'Review of all grammar points from previous lessons',
          'Combining multiple grammar structures in complex sentences',
          'Practical application of descriptive complements',
          'Using adverbs of intensity appropriately',
          'Applying the double object structure in context'
        ],
        culturalNote: "In Chinese education, comprehensive review is highly valued. The concept of '温故而知新' (wén gù ér zhī xīn) - 'review the old to understand the new' - is a fundamental principle. Chinese students often create detailed study plans that include regular review sessions.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '今天我们来复习关于学习中文的所有内容。', translation: 'Today we\'ll review all the content about learning Chinese.' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '老师，我觉得汉字太难记了，有什么好方法吗？', translation: 'Teacher, I find Chinese characters too difficult to remember. Are there any good methods?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你可以把汉字分解成部首，然后编故事。比如"好"字，是"女"和"子"组成的，表示有了孩子的女人很好。', translation: 'You can break characters into radicals, then create stories. For example, the character "好" (good) is composed of "woman" and "child", suggesting that a woman with a child is good.' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '我的听力进步很大，但是说得不太流利。', translation: 'My listening has improved a lot, but my speaking isn\'t very fluent.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '说得流利需要大量练习。你可以找语伴，或者对着镜子练习。', translation: 'Speaking fluently requires a lot of practice. You can find a language partner or practice in front of a mirror.' },
          { speaker: '学生丙 (Xuésheng Bǐng)', text: '我想参加HSK考试，应该怎么准备？', translation: 'I want to take the HSK exam. How should I prepare?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '首先了解考试内容，然后有针对性地复习。网上有很多HSK模拟题，可以多练习。', translation: 'First understand the exam content, then review with a focus. There are many HSK practice questions online that you can practice with.' }
        ],
        exercises: [
          {
            id: 'zh-ex8-6-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what method does the teacher suggest for remembering characters?',
            options: ['多写多记', '使用应用程序', '分解成部首并编故事', '大声朗读'],
            correctAnswer: '分解成部首并编故事',
            explanation: 'The teacher suggests breaking characters into radicals and creating stories to remember them.'
          },
          {
            id: 'zh-ex8-6-2',
            type: 'ordering',
            question: 'Put these HSK preparation steps in a logical order',
            items: ['做模拟题', '了解考试内容', '有针对性地复习', '参加考试'],
            correctOrder: ['了解考试内容', '有针对性地复习', '做模拟题', '参加考试'],
            correctAnswer: '了解考试内容 有针对性地复习 做模拟题 参加考试',
            explanation: 'Logical exam preparation: understand content → focused review → practice tests → take exam'
          },
          {
            id: 'zh-ex8-6-3',
            type: 'translation',
            question: 'Translate to Chinese: "Although my reading has improved, my writing is still not good enough"',
            sourceText: 'Although my reading has improved, my writing is still not good enough',
            targetLanguage: 'zh',
            correctAnswer: '虽然我的阅读进步了，但是我的写作还不够好',
            hints: ['Use 虽然...但是... for "although...but..."', '阅读 means "reading"', '写作 means "writing"'],
            explanation: 'This sentence uses the 虽然...但是... structure to contrast reading improvement with writing challenges'
          },
          {
            id: 'zh-ex8-6-4',
            type: 'speaking',
            question: 'Practice describing your Chinese learning journey, including methods, progress, and goals',
            correctAnswer: '我学习中文已经一年了。我的听力和阅读比较好，但是说得不太流利。我每天用Pleco学习新词，看中文视频，还找了一个语伴。我的目标是明年能用中文交流。',
            explanation: 'Excellent! You\'ve described your learning duration, strengths and weaknesses, methods, and goals.'
          },
          {
            id: 'zh-ex8-6-5',
            type: 'writing',
            question: 'Write a paragraph about the most effective Chinese learning method you\'ve tried',
            correctAnswer: '我觉得最有效的学习方法是每天坚持学习，哪怕只有十分钟。我喜欢用语言交换，因为可以和中国人直接交流，学习真实的中文。虽然刚开始说得不流利，但是通过不断练习，我的中文越来越好了。',
            explanation: 'Very good! You\'ve described an effective method, explained why it works, and mentioned your progress using several grammar structures we\'ve learned.'
          }
        ]
      }
    ]
  };
  
  export { chapterEight, type Chapter, type Exercise, type Lesson };
