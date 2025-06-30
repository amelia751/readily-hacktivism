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
  
  const chapterFive: Chapter = {
    id: 'zh-beginner-5',
    title: '我的爱好 My Hobbies',
    description: 'Express your interests, hobbies, and leisure activities in Chinese',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 240, // 4 hours total
    difficulty: 'A1',
    culturalTheme: 'Chinese Leisure Activities and Recreational Culture',
    objectives: [
      'Master vocabulary for common hobbies and interests',
      'Express likes and preferences using 喜欢 (xǐ huān)',
      'Discuss sports and recreational activities popular in China',
      'Learn about traditional Chinese cultural activities',
      'Ask about and respond to questions about interests politely',
      'Understand the role of hobbies in Chinese social interactions'
    ],
    totalXP: 1800,
    lessons: [
      {
        id: 'zh-5-1',
        title: '爱好词汇 Hobby Vocabulary',
        description: 'Learn essential vocabulary for common hobbies and interests',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！I'm 李老师 (Teacher Li). Today we'll explore the rich vocabulary of hobbies and interests in Chinese. Sharing interests is a wonderful way to connect with others across cultures. Whether you enjoy sports, arts, or quiet activities, you'll learn how to express your passions in Chinese!",
        keyPoints: [
          'Common hobby and interest vocabulary',
          'Categories of leisure activities',
          'Verbs associated with different hobbies',
          'Measure words for hobby-related objects',
          'Expressing frequency of activities'
        ],
        vocabulary: [
          { word: '爱好', translation: 'hobby/interest', pronunciation: 'ài hào' },
          { word: '兴趣', translation: 'interest', pronunciation: 'xìng qù' },
          { word: '运动', translation: 'sports/exercise', pronunciation: 'yùn dòng' },
          { word: '音乐', translation: 'music', pronunciation: 'yīn yuè' },
          { word: '电影', translation: 'movie', pronunciation: 'diàn yǐng' },
          { word: '读书', translation: 'reading', pronunciation: 'dú shū' },
          { word: '旅游', translation: 'traveling', pronunciation: 'lǚ yóu' },
          { word: '画画', translation: 'drawing/painting', pronunciation: 'huà huà' },
          { word: '跳舞', translation: 'dancing', pronunciation: 'tiào wǔ' },
          { word: '唱歌', translation: 'singing', pronunciation: 'chàng gē' },
          { word: '弹钢琴', translation: 'playing piano', pronunciation: 'tán gāng qín' },
          { word: '拍照', translation: 'taking photos', pronunciation: 'pāi zhào' },
          { word: '下棋', translation: 'playing chess', pronunciation: 'xià qí' },
          { word: '游泳', translation: 'swimming', pronunciation: 'yóu yǒng' },
          { word: '打篮球', translation: 'playing basketball', pronunciation: 'dǎ lán qiú' },
          { word: '踢足球', translation: 'playing soccer', pronunciation: 'tī zú qiú' },
          { word: '打网球', translation: 'playing tennis', pronunciation: 'dǎ wǎng qiú' },
          { word: '打乒乓球', translation: 'playing ping pong', pronunciation: 'dǎ pīng pāng qiú' },
          { word: '爬山', translation: 'mountain climbing', pronunciation: 'pá shān' },
          { word: '钓鱼', translation: 'fishing', pronunciation: 'diào yú' }
        ],
        grammarPoints: [
          'Verb + object combinations for hobbies (打篮球, 踢足球, etc.)',
          'Using 打/踢/弹/唱 with different activities',
          'Measure words for activities (一场比赛, 一次旅行)',
          'Time frequency expressions (每天, 每周, 有时候)',
          'The structure 除了...以外 (chú le...yǐ wài) meaning "besides...also"'
        ],
        culturalNote: "Hobbies in China often have social dimensions. Activities like square dancing (广场舞), tai chi (太极拳), and playing mahjong (麻将) are not just pastimes but opportunities for community building. Young Chinese people increasingly enjoy modern hobbies like gaming, photography, and fitness, while traditional activities like calligraphy and tea ceremonies remain culturally significant.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '同学们，今天我们学习爱好和兴趣的词汇。', translation: 'Students, today we\'ll learn vocabulary for hobbies and interests.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '李明，你有什么爱好？', translation: 'Li Ming, what hobbies do you have?' },
          { speaker: '李明 (Lǐ Míng)', text: '我喜欢运动，特别是打篮球和踢足球。', translation: 'I like sports, especially playing basketball and soccer.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '很好！张华，你呢？', translation: 'Very good! Zhang Hua, how about you?' },
          { speaker: '张华 (Zhāng Huá)', text: '我喜欢音乐，我会弹钢琴，也喜欢唱歌。', translation: 'I like music. I can play the piano, and I also like singing.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '太棒了！刘芳，你有什么爱好？', translation: 'Excellent! Liu Fang, what hobbies do you have?' },
          { speaker: '刘芳 (Liú Fāng)', text: '我喜欢读书和旅游。去年我去了北京和上海。', translation: 'I like reading and traveling. Last year I went to Beijing and Shanghai.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '大家的爱好真丰富！爱好可以帮助我们放松，也可以交到新朋友。', translation: 'Everyone has such diverse hobbies! Hobbies can help us relax and also make new friends.' }
        ],
        exercises: [
          {
            id: 'zh-ex25-1',
            type: 'multipleChoice',
            question: 'Which of the following is NOT a sport activity in Chinese?',
            options: ['打篮球', '踢足球', '弹钢琴', '游泳'],
            correctAnswer: '弹钢琴',
            explanation: '弹钢琴 (tán gāng qín) means "playing piano" which is a musical activity, not a sport.'
          },
          {
            id: 'zh-ex25-2',
            type: 'matching',
            question: 'Match the Chinese hobby terms with their English meanings',
            pairs: [
              { left: '读书', right: 'reading' },
              { left: '旅游', right: 'traveling' },
              { left: '画画', right: 'drawing/painting' },
              { left: '唱歌', right: 'singing' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex25-3',
            type: 'fillBlank',
            question: 'Complete: "我喜欢___篮球。" (I like playing basketball)',
            options: ['打', '踢', '弹', '唱'],
            correctAnswer: '打',
            explanation: '打篮球 (dǎ lán qiú) is the correct term for "playing basketball". We use 打 (dǎ) for ball sports like basketball, volleyball, and tennis.'
          },
          {
            id: 'zh-ex25-4',
            type: 'translation',
            question: 'Translate to Chinese: "My hobbies are swimming and taking photos"',
            sourceText: 'My hobbies are swimming and taking photos',
            targetLanguage: 'zh',
            correctAnswer: '我的爱好是游泳和拍照',
            hints: ['Use 爱好 for "hobbies"', '和 means "and"'],
            explanation: '我的爱好是游泳和拍照 correctly lists two hobbies connected by 和 (hé) meaning "and"'
          },
          {
            id: 'zh-ex25-5',
            type: 'speaking',
            question: 'Practice saying: "I like playing chess and reading books"',
            correctAnswer: '我喜欢下棋和读书',
            explanation: 'This sentence combines two different types of hobbies using the conjunction 和 (hé)'
          }
        ]
      },
      {
        id: 'zh-5-2',
        title: '表达喜好 Expressing Likes',
        description: 'Learn to express preferences and interests using 喜欢',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "很高兴见到你！Today we'll focus on expressing what you like and dislike in Chinese. The verb 喜欢 (xǐ huān) is essential for sharing your preferences and connecting with others through common interests. You'll learn to express different degrees of liking, from casual interest to absolute passion!",
        keyPoints: [
          'Using 喜欢 (xǐ huān) to express likes',
          'Degrees of preference (有点喜欢, 很喜欢, 特别喜欢)',
          'Expressing dislikes politely',
          'Comparing preferences using 比 (bǐ)',
          'Asking about others\' preferences'
        ],
        vocabulary: [
          { word: '喜欢', translation: 'to like', pronunciation: 'xǐ huān' },
          { word: '爱', translation: 'to love', pronunciation: 'ài' },
          { word: '不喜欢', translation: 'to dislike', pronunciation: 'bù xǐ huān' },
          { word: '讨厌', translation: 'to hate/detest', pronunciation: 'tǎo yàn' },
          { word: '有点儿喜欢', translation: 'to like a little', pronunciation: 'yǒu diǎnr xǐ huān' },
          { word: '很喜欢', translation: 'to like very much', pronunciation: 'hěn xǐ huān' },
          { word: '特别喜欢', translation: 'to especially like', pronunciation: 'tè bié xǐ huān' },
          { word: '最喜欢', translation: 'to like the most/favorite', pronunciation: 'zuì xǐ huān' },
          { word: '比较喜欢', translation: 'to prefer/like comparatively', pronunciation: 'bǐ jiào xǐ huān' },
          { word: '感兴趣', translation: 'to be interested in', pronunciation: 'gǎn xìng qù' },
          { word: '对...感兴趣', translation: 'to be interested in...', pronunciation: 'duì...gǎn xìng qù' },
          { word: '比', translation: 'compared to', pronunciation: 'bǐ' },
          { word: '更', translation: 'even more', pronunciation: 'gèng' },
          { word: '最', translation: 'most', pronunciation: 'zuì' }
        ],
        grammarPoints: [
          'The structure 喜欢 + noun/verb for expressing likes',
          'Degrees of liking using adverbs (很, 特别, 非常)',
          'The superlative structure 最喜欢 (zuì xǐ huān)',
          'The comparative structure A 比 B 更喜欢 C',
          'The structure 对...感兴趣 (duì...gǎn xìng qù) for expressing interest',
          'The negative form 不喜欢 (bù xǐ huān)'
        ],
        culturalNote: "Chinese people often express preferences modestly. Even if someone loves something, they might say they 'like it a bit' (有点儿喜欢) to avoid appearing boastful. When declining something you dislike, it's polite to use softer expressions like '不太喜欢' (don't really like) rather than stronger terms like '讨厌' (hate).",
        dialogue: [
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '同学们，你们喜欢什么运动？', translation: 'Students, what sports do you like?' },
          { speaker: '王明 (Wáng Míng)', text: '我最喜欢打篮球，也比较喜欢游泳。', translation: 'I like playing basketball the most, and I also quite like swimming.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '你喜欢踢足球吗？', translation: 'Do you like playing soccer?' },
          { speaker: '王明 (Wáng Míng)', text: '我不太喜欢踢足球，我觉得篮球比足球更有意思。', translation: 'I don\'t really like playing soccer. I think basketball is more interesting than soccer.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '张丽，你呢？你对什么运动感兴趣？', translation: 'Zhang Li, how about you? What sports are you interested in?' },
          { speaker: '张丽 (Zhāng Lì)', text: '我对跳舞很感兴趣，特别是中国传统舞蹈。', translation: 'I\'m very interested in dancing, especially traditional Chinese dance.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '太好了！中国传统舞蹈很美。', translation: 'Wonderful! Traditional Chinese dance is very beautiful.' },
          { speaker: '张丽 (Zhāng Lì)', text: '是的，我也喜欢听音乐，但是比起听音乐，我更喜欢跳舞。', translation: 'Yes, I also like listening to music, but compared to listening to music, I prefer dancing.' }
        ],
        exercises: [
          {
            id: 'zh-ex26-1',
            type: 'multipleChoice',
            question: 'How do you say "I like reading books very much" in Chinese?',
            options: ['我喜欢读书', '我很喜欢读书', '我爱读书', '我对读书感兴趣'],
            correctAnswer: '我很喜欢读书',
            explanation: '我很喜欢读书 (wǒ hěn xǐ huān dú shū) uses 很 (hěn) to emphasize the degree of liking.'
          },
          {
            id: 'zh-ex26-2',
            type: 'matching',
            question: 'Match the Chinese expressions with their English meanings',
            pairs: [
              { left: '最喜欢', right: 'like the most/favorite' },
              { left: '不太喜欢', right: 'don\'t really like' },
              { left: '对...感兴趣', right: 'to be interested in' },
              { left: '比较喜欢', right: 'prefer/like comparatively' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex26-3',
            type: 'translation',
            question: 'Translate to Chinese: "I like swimming more than running"',
            sourceText: 'I like swimming more than running',
            targetLanguage: 'zh',
            correctAnswer: '我比跑步更喜欢游泳',
            hints: ['Use 比 for comparison', '更 means "more"'],
            explanation: '我比跑步更喜欢游泳 follows the pattern: Subject + 比 + Thing B + 更 + Verb + Thing A'
          },
          {
            id: 'zh-ex26-4',
            type: 'fillBlank',
            question: 'Complete: "我___中国电影。" (I\'m interested in Chinese movies)',
            options: ['喜欢', '爱', '对...感兴趣', '最喜欢'],
            correctAnswer: '对...感兴趣',
            explanation: '我对中国电影感兴趣 (wǒ duì zhōngguó diànyǐng gǎn xìng qù) is the correct way to express interest in something.'
          },
          {
            id: 'zh-ex26-5',
            type: 'speaking',
            question: 'Practice saying: "I love Chinese food, especially dumplings"',
            correctAnswer: '我爱中国菜，特别是饺子',
            explanation: 'This sentence uses 爱 (ài) for strong preference and 特别是 (tè bié shì) to highlight a specific item'
          }
        ]
      },
      {
        id: 'zh-5-3',
        title: '体育运动 Sports Activities',
        description: 'Discuss popular sports and physical activities in Chinese culture',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "你好！Sports are universal languages that connect people across cultures. Today we'll explore popular sports in China and learn how to discuss athletic activities in Chinese. From traditional martial arts to modern team sports, you'll discover China's rich sporting culture!",
        keyPoints: [
          'Sports and recreational activities in China',
          'Vocabulary for team and individual sports',
          'Discussing sports equipment and venues',
          'Expressing skill levels in sports',
          'Understanding sports culture in China'
        ],
        vocabulary: [
          { word: '体育', translation: 'sports/physical education', pronunciation: 'tǐ yù' },
          { word: '运动', translation: 'exercise/sports', pronunciation: 'yùn dòng' },
          { word: '足球', translation: 'soccer/football', pronunciation: 'zú qiú' },
          { word: '篮球', translation: 'basketball', pronunciation: 'lán qiú' },
          { word: '排球', translation: 'volleyball', pronunciation: 'pái qiú' },
          { word: '网球', translation: 'tennis', pronunciation: 'wǎng qiú' },
          { word: '乒乓球', translation: 'ping pong/table tennis', pronunciation: 'pīng pāng qiú' },
          { word: '羽毛球', translation: 'badminton', pronunciation: 'yǔ máo qiú' },
          { word: '游泳', translation: 'swimming', pronunciation: 'yóu yǒng' },
          { word: '跑步', translation: 'running', pronunciation: 'pǎo bù' },
          { word: '太极拳', translation: 'tai chi', pronunciation: 'tài jí quán' },
          { word: '武术', translation: 'martial arts', pronunciation: 'wǔ shù' },
          { word: '健身', translation: 'fitness/working out', pronunciation: 'jiàn shēn' },
          { word: '比赛', translation: 'match/competition', pronunciation: 'bǐ sài' },
          { word: '队', translation: 'team', pronunciation: 'duì' },
          { word: '赢', translation: 'to win', pronunciation: 'yíng' },
          { word: '输', translation: 'to lose', pronunciation: 'shū' },
          { word: '锻炼', translation: 'to exercise', pronunciation: 'duàn liàn' }
        ],
        grammarPoints: [
          'The verb 打 (dǎ) for ball sports',
          'The verb 踢 (tī) for soccer',
          'The verb 打算 (dǎ suàn) for planning activities',
          'The structure 跟...一起 (gēn...yì qǐ) meaning "together with..."',
          'The adverb 经常 (jīng cháng) for frequency',
          'The structure 每...都... (měi...dōu...) meaning "every...all..."'
        ],
        culturalNote: "Table tennis (乒乓球) is considered China's national sport, with the country dominating international competitions. Basketball has become extremely popular, especially among youth. Morning exercises in parks, including tai chi and group dancing, are common sights in Chinese cities. Physical education is highly valued in Chinese schools, with daily morning exercises being mandatory for students.",
        dialogue: [
          { speaker: '小王 (Xiǎo Wáng)', text: '你喜欢什么运动？', translation: 'What sports do you like?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我最喜欢打篮球。你呢？', translation: 'I like playing basketball the most. How about you?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我喜欢踢足球和打乒乓球。你经常运动吗？', translation: 'I like playing soccer and ping pong. Do you exercise often?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '是的，我每天都锻炼。我们学校有篮球场，我经常和朋友一起打篮球。', translation: 'Yes, I exercise every day. Our school has a basketball court, and I often play basketball with friends.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '你打得好吗？', translation: 'Are you good at it?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '还可以。我在学校篮球队。明天有比赛，你要来看吗？', translation: 'Not bad. I\'m on the school basketball team. There\'s a match tomorrow, do you want to come watch?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '好啊！你们比赛几点开始？', translation: 'Sure! What time does your match start?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '下午三点。对了，你会打太极拳吗？', translation: '3 PM. By the way, do you know how to do tai chi?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '不会，但是我很想学。我爷爷每天早上都练太极拳。', translation: 'No, but I\'d like to learn. My grandfather practices tai chi every morning.' }
        ],
        exercises: [
          {
            id: 'zh-ex27-1',
            type: 'multipleChoice',
            question: 'Which verb is used with "soccer" in Chinese?',
            options: ['打', '踢', '玩', '做'],
            correctAnswer: '踢',
            explanation: '踢足球 (tī zú qiú) is the correct term for "playing soccer". We use 踢 (tī) specifically for soccer because it involves kicking.'
          },
          {
            id: 'zh-ex27-2',
            type: 'matching',
            question: 'Match the Chinese sports with their English translations',
            pairs: [
              { left: '乒乓球', right: 'ping pong/table tennis' },
              { left: '羽毛球', right: 'badminton' },
              { left: '太极拳', right: 'tai chi' },
              { left: '武术', right: 'martial arts' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex27-3',
            type: 'translation',
            question: 'Translate to Chinese: "I exercise every day"',
            sourceText: 'I exercise every day',
            targetLanguage: 'zh',
            correctAnswer: '我每天都锻炼',
            hints: ['Use 每天 for "every day"', '锻炼 means "to exercise"'],
            explanation: '我每天都锻炼 (wǒ měi tiān dōu duàn liàn) uses the 每...都... structure to express "every day"'
          },
          {
            id: 'zh-ex27-4',
            type: 'speaking',
            question: 'Practice saying: "I often play basketball with friends"',
            correctAnswer: '我经常和朋友一起打篮球',
            explanation: 'This sentence uses 经常 (jīng cháng) for frequency and 和...一起 (hé...yì qǐ) for "with"'
          },
          {
            id: 'zh-ex27-5',
            type: 'writing',
            question: 'Write a sentence about your favorite sport and how often you play it',
            correctAnswer: '我最喜欢打网球，我每周打两次网球。',
            explanation: 'Good! This says "My favorite sport is tennis, and I play tennis twice a week."'
          }
        ]
      },
      {
        id: 'zh-5-4',
        title: '中国传统爱好 Traditional Chinese Hobbies',
        description: 'Explore traditional Chinese cultural activities and arts',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 280,
        aiIntroduction: "欢迎！China's traditional arts and cultural activities have thousands of years of history. Today we'll explore fascinating traditional hobbies like calligraphy, tea ceremonies, and paper cutting. These activities offer a window into Chinese cultural values and aesthetics!",
        keyPoints: [
          'Cultural activities and traditional Chinese hobbies',
          'Vocabulary for traditional arts and crafts',
          'Historical and cultural significance of traditional pastimes',
          'Materials and tools used in Chinese arts',
          'Expressing interest in cultural activities'
        ],
        vocabulary: [
          { word: '书法', translation: 'calligraphy', pronunciation: 'shū fǎ' },
          { word: '国画', translation: 'traditional Chinese painting', pronunciation: 'guó huà' },
          { word: '茶艺', translation: 'tea ceremony', pronunciation: 'chá yì' },
          { word: '剪纸', translation: 'paper cutting', pronunciation: 'jiǎn zhǐ' },
          { word: '京剧', translation: 'Beijing opera', pronunciation: 'jīng jù' },
          { word: '围棋', translation: 'Go (board game)', pronunciation: 'wéi qí' },
          { word: '象棋', translation: 'Chinese chess', pronunciation: 'xiàng qí' },
          { word: '麻将', translation: 'mahjong', pronunciation: 'má jiàng' },
          { word: '功夫', translation: 'kung fu', pronunciation: 'gōng fu' },
          { word: '太极', translation: 'tai chi', pronunciation: 'tài jí' },
          { word: '毛笔', translation: 'writing brush', pronunciation: 'máo bǐ' },
          { word: '墨', translation: 'ink', pronunciation: 'mò' },
          { word: '宣纸', translation: 'rice paper', pronunciation: 'xuān zhǐ' },
          { word: '文化', translation: 'culture', pronunciation: 'wén huà' },
          { word: '传统', translation: 'traditional', pronunciation: 'chuán tǒng' },
          { word: '艺术', translation: 'art', pronunciation: 'yì shù' }
        ],
        grammarPoints: [
          'The structure 正在 (zhèng zài) for actions in progress',
          'The particle 过 (guò) for past experience',
          'The adverb 曾经 (céng jīng) for past experience',
          'The structure 从...开始 (cóng...kāi shǐ) meaning "starting from..."',
          'The adverb 已经 (yǐ jīng) meaning "already"'
        ],
        culturalNote: "Traditional hobbies in China are not merely pastimes but carriers of cultural heritage. Calligraphy (书法) is considered the highest art form, revealing one's character and cultivation. The 'Four Arts' (四艺) of the Chinese scholar were qin (a stringed instrument), qi (the board game Go), shu (calligraphy), and hua (painting). These were seen as essential accomplishments for the educated elite. Today, while modern hobbies are popular, many Chinese people still practice traditional arts to connect with their cultural roots.",
        dialogue: [
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '中国有哪些传统的爱好？', translation: 'What traditional hobbies are there in China?' },
          { speaker: '中国朋友 (Zhōngguó péngyǒu)', text: '中国传统爱好很多，比如书法、国画、茶艺、剪纸等等。', translation: 'There are many traditional Chinese hobbies, such as calligraphy, traditional painting, tea ceremony, paper cutting, and so on.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '你会书法吗？', translation: 'Do you know calligraphy?' },
          { speaker: '中国朋友 (Zhōngguó péngyǒu)', text: '会一点儿。我从小学三年级开始学习书法，现在每周练习一次。', translation: 'A little bit. I\'ve been learning calligraphy since third grade, and now I practice once a week.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '太有意思了！学书法需要什么工具？', translation: 'That\'s so interesting! What tools do you need to learn calligraphy?' },
          { speaker: '中国朋友 (Zhōngguó péngyǒu)', text: '需要毛笔、墨和宣纸。你想学吗？', translation: 'You need a writing brush, ink, and rice paper. Would you like to learn?' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '当然！我也对茶艺很感兴趣。你喝茶吗？', translation: 'Of course! I\'m also interested in the tea ceremony. Do you drink tea?' },
          { speaker: '中国朋友 (Zhōngguó péngyǒu)', text: '是的，我很喜欢喝茶。中国有很多种茶，绿茶、红茶、乌龙茶都很有名。', translation: 'Yes, I really enjoy drinking tea. China has many types of tea; green tea, black tea, and oolong tea are all famous.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '我曾经去过一次茶馆，体验了茶艺。真是太美了！', translation: 'I once went to a teahouse and experienced the tea ceremony. It was so beautiful!' }
        ],
        exercises: [
          {
            id: 'zh-ex28-1',
            type: 'multipleChoice',
            question: 'Which of the following is NOT a traditional Chinese board game?',
            options: ['围棋', '象棋', '麻将', '扑克牌'],
            correctAnswer: '扑克牌',
            explanation: '扑克牌 (pū kè pái) means "playing cards" which is not a traditional Chinese game, while the others are traditional Chinese games.'
          },
          {
            id: 'zh-ex28-2',
            type: 'matching',
            question: 'Match the Chinese traditional arts with their English translations',
            pairs: [
              { left: '书法', right: 'calligraphy' },
              { left: '国画', right: 'traditional Chinese painting' },
              { left: '剪纸', right: 'paper cutting' },
              { left: '茶艺', right: 'tea ceremony' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex28-3',
            type: 'translation',
            question: 'Translate to Chinese: "I\'ve been learning calligraphy for three years"',
            sourceText: 'I\'ve been learning calligraphy for three years',
            targetLanguage: 'zh',
            correctAnswer: '我学习书法已经三年了',
            hints: ['Use 已经...了 for "have been for a period of time"', '书法 means "calligraphy"'],
            explanation: '我学习书法已经三年了 expresses the duration of an ongoing activity'
          },
          {
            id: 'zh-ex28-4',
            type: 'listening',
            question: 'Listen to the description and identify which traditional hobby is being discussed',
            audioUrl: 'traditional-hobby-calligraphy.mp3',
            options: ['书法', '国画', '茶艺', '剪纸'],
            correctAnswer: '书法',
            explanation: 'The audio describes using 毛笔 (writing brush) and 墨 (ink), which are tools for 书法 (calligraphy)'
          },
          {
            id: 'zh-ex28-5',
            type: 'speaking',
            question: 'Practice saying: "I\'m interested in Chinese tea culture"',
            correctAnswer: '我对中国茶文化很感兴趣',
            explanation: 'This sentence uses the structure 对...感兴趣 (duì...gǎn xìng qù) to express interest in something'
          }
        ]
      },
      {
        id: 'zh-5-5',
        title: '询问爱好 Asking About Interests',
        description: 'Learn to ask about others\' interests and respond politely',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 220,
        aiIntroduction: "你好！Asking about others' interests is a wonderful way to start conversations and build relationships. Today we'll learn how to politely inquire about hobbies and respond to such questions in Chinese. These social skills will help you connect with Chinese speakers and make friends!",
        keyPoints: [
          'Asking about others\' interests politely',
          'Question formations for different contexts',
          'Appropriate responses to interest questions',
          'Follow-up questions to show engagement',
          'Cultural aspects of discussing hobbies in China'
        ],
        vocabulary: [
          { word: '你有什么爱好？', translation: 'What hobbies do you have?', pronunciation: 'nǐ yǒu shén me ài hào?' },
          { word: '你喜欢做什么？', translation: 'What do you like to do?', pronunciation: 'nǐ xǐ huān zuò shén me?' },
          { word: '你对什么感兴趣？', translation: 'What are you interested in?', pronunciation: 'nǐ duì shén me gǎn xìng qù?' },
          { word: '你会...吗？', translation: 'Can you...?/Do you know how to...?', pronunciation: 'nǐ huì...ma?' },
          { word: '你经常...吗？', translation: 'Do you often...?', pronunciation: 'nǐ jīng cháng...ma?' },
          { word: '为什么', translation: 'why', pronunciation: 'wèi shén me' },
          { word: '什么时候', translation: 'when', pronunciation: 'shén me shí hòu' },
          { word: '在哪里', translation: 'where', pronunciation: 'zài nǎ lǐ' },
          { word: '跟谁', translation: 'with whom', pronunciation: 'gēn shuí' },
          { word: '多久', translation: 'how long', pronunciation: 'duō jiǔ' },
          { word: '多长时间', translation: 'how much time', pronunciation: 'duō cháng shí jiān' },
          { word: '怎么样', translation: 'how is it', pronunciation: 'zěn me yàng' }
        ],
        grammarPoints: [
          'Question word order in Chinese',
          'The question particle 吗 (ma) for yes/no questions',
          'Question words: 什么, 为什么, 怎么样, etc.',
          'The structure 为什么喜欢... (wèi shén me xǐ huān) for asking reasons',
          'The structure 跟谁一起... (gēn shuí yì qǐ) for asking about companions'
        ],
        culturalNote: "In Chinese social interactions, asking about hobbies is common even in first meetings. However, Chinese people may be modest when discussing their own skills and interests. If someone compliments your hobby skills, it's customary to be humble and downplay your abilities with phrases like '哪里哪里' (nǎ lǐ nǎ lǐ) meaning 'not at all' or '还可以' (hái kě yǐ) meaning 'it's okay/passable'.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '你好，很高兴认识你！你有什么爱好？', translation: 'Hello, nice to meet you! What hobbies do you have?' },
          { speaker: '王芳 (Wáng Fāng)', text: '我喜欢画画和听音乐。你呢？', translation: 'I like drawing and listening to music. How about you?' },
          { speaker: '李明 (Lǐ Míng)', text: '我喜欢运动，特别是打篮球。你为什么喜欢画画？', translation: 'I like sports, especially playing basketball. Why do you like drawing?' },
          { speaker: '王芳 (Wáng Fāng)', text: '因为画画可以帮助我放松，表达我的想法。你经常打篮球吗？', translation: 'Because drawing helps me relax and express my thoughts. Do you play basketball often?' },
          { speaker: '李明 (Lǐ Míng)', text: '是的，我每周打三次篮球。你画画多久了？', translation: 'Yes, I play basketball three times a week. How long have you been drawing?' },
          { speaker: '王芳 (Wáng Fāng)', text: '我从十岁开始画画，已经八年了。你跟谁一起打篮球？', translation: 'I\'ve been drawing since I was ten years old, so for eight years now. Who do you play basketball with?' },
          { speaker: '李明 (Lǐ Míng)', text: '我跟大学同学一起打篮球。你对中国书法感兴趣吗？', translation: 'I play basketball with my college classmates. Are you interested in Chinese calligraphy?' },
          { speaker: '王芳 (Wáng Fāng)', text: '有点儿感兴趣，但是我没学过。听说很难。', translation: 'I\'m a bit interested, but I\'ve never learned it. I\'ve heard it\'s very difficult.' }
        ],
        exercises: [
          {
            id: 'zh-ex29-1',
            type: 'multipleChoice',
            question: 'Which is the most natural way to ask about someone\'s hobbies in Chinese?',
            options: ['你做什么？', '你有什么爱好？', '你是什么？', '你想什么？'],
            correctAnswer: '你有什么爱好？',
            explanation: '你有什么爱好？(nǐ yǒu shén me ài hào) is the most natural way to ask about someone\'s hobbies.'
          },
          {
            id: 'zh-ex29-2',
            type: 'ordering',
            question: 'Arrange these questions in order from general to specific about someone\'s hobby',
            items: ['你为什么喜欢画画？', '你有什么爱好？', '你画画多久了？', '你喜欢什么艺术？'],
            correctOrder: ['你有什么爱好？', '你喜欢什么艺术？', '你为什么喜欢画画？', '你画画多久了？'],
            correctAnswer: '你有什么爱好？ 你喜欢什么艺术？ 你为什么喜欢画画？ 你画画多久了？',
            explanation: 'The questions progress from general interests to specific details about a particular hobby'
          },
          {
            id: 'zh-ex29-3',
            type: 'translation',
            question: 'Translate to Chinese: "How long have you been playing the piano?"',
            sourceText: 'How long have you been playing the piano?',
            targetLanguage: 'zh',
            correctAnswer: '你弹钢琴多久了？',
            hints: ['Use 多久 for "how long"', '了 at the end indicates continuing action'],
            explanation: '你弹钢琴多久了？asks about the duration of an ongoing activity'
          },
          {
            id: 'zh-ex29-4',
            type: 'speaking',
            question: 'Practice asking: "Who do you usually play chess with?"',
            correctAnswer: '你通常跟谁下棋？',
            explanation: 'This question uses 跟谁 (gēn shuí) to ask about companions for an activity'
          },
          {
            id: 'zh-ex29-5',
            type: 'writing',
            question: 'Write a dialogue where you ask someone about their interest in Chinese music and their response',
            correctAnswer: 'A: 你对中国音乐感兴趣吗？\nB: 是的，我很喜欢中国传统音乐，特别是古筝。',
            explanation: 'Good! This dialogue includes a question about interest in Chinese music and a specific response mentioning traditional music and the guzheng instrument.'
          }
        ]
      },
      {
        id: 'zh-5-6',
        title: '周末活动 Weekend Activities',
        description: 'Discuss leisure activities and weekend plans',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "你好！Weekends are precious time for hobbies and relaxation. Today we'll learn to discuss weekend plans, invite friends to activities, and talk about leisure time in Chinese. You'll discover how Chinese people typically spend their weekends and the popular activities they enjoy!",
        keyPoints: [
          'Vocabulary for weekend and leisure activities',
          'Making plans and invitations for the weekend',
          'Discussing past weekend experiences',
          'Time expressions for weekends and free time',
          'Popular weekend pastimes in Chinese culture'
        ],
        vocabulary: [
          { word: '周末', translation: 'weekend', pronunciation: 'zhōu mò' },
          { word: '休息', translation: 'to rest', pronunciation: 'xiū xi' },
          { word: '放松', translation: 'to relax', pronunciation: 'fàng sōng' },
          { word: '计划', translation: 'plan', pronunciation: 'jì huà' },
          { word: '安排', translation: 'arrangement', pronunciation: 'ān pái' },
          { word: '空闲时间', translation: 'free time', pronunciation: 'kòng xián shí jiān' },
          { word: '约', translation: 'to make an appointment', pronunciation: 'yuē' },
          { word: '逛街', translation: 'to go shopping/stroll', pronunciation: 'guàng jiē' },
          { word: '看电影', translation: 'to watch a movie', pronunciation: 'kàn diàn yǐng' },
          { word: '聚会', translation: 'gathering/party', pronunciation: 'jù huì' },
          { word: '野餐', translation: 'picnic', pronunciation: 'yě cān' },
          { word: '露营', translation: 'camping', pronunciation: 'lù yíng' },
          { word: '郊游', translation: 'outing/excursion', pronunciation: 'jiāo yóu' },
          { word: '参观', translation: 'to visit (place)', pronunciation: 'cān guān' },
          { word: '博物馆', translation: 'museum', pronunciation: 'bó wù guǎn' },
          { word: '公园', translation: 'park', pronunciation: 'gōng yuán' }
        ],
        grammarPoints: [
          'The structure 打算 (dǎ suàn) for plans',
          'The structure 想 + verb for intentions',
          'The particle 吧 (ba) for suggestions',
          'The structure 要不要 (yào bú yào) for invitations',
          'The structure 一起 (yì qǐ) meaning "together"',
          'Time expressions with 上个/这个/下个 + 周末'
        ],
        culturalNote: "Chinese urban residents often have busy weekends filled with family activities, shopping, and dining out. Parks are extremely popular on weekends, with families and elderly people gathering for various activities. Many Chinese people use weekends to visit elderly family members, reflecting the importance of filial piety. Shopping malls are typically crowded on weekends, as shopping is considered both a necessity and a leisure activity.",
        dialogue: [
          { speaker: '张明 (Zhāng Míng)', text: '李华，这个周末你有什么计划？', translation: 'Li Hua, what plans do you have for this weekend?' },
          { speaker: '李华 (Lǐ Huá)', text: '我还没决定。你呢？', translation: 'I haven\'t decided yet. How about you?' },
          { speaker: '张明 (Zhāng Míng)', text: '我打算去看电影，然后逛街。你要不要一起去？', translation: 'I\'m planning to watch a movie and then go shopping. Do you want to come along?' },
          { speaker: '李华 (Lǐ Huá)', text: '好啊！什么电影？', translation: 'Sure! What movie?' },
          { speaker: '张明 (Zhāng Míng)', text: '一部新的中国电影，听说很好看。', translation: 'A new Chinese movie. I heard it\'s very good.' },
          { speaker: '李华 (Lǐ Huá)', text: '太好了！对了，王小明说这个周末有一个野餐活动，我们要不要也去？', translation: 'Great! By the way, Wang Xiaoming said there\'s a picnic this weekend. Should we go to that too?' },
          { speaker: '张明 (Zhāng Míng)', text: '野餐在哪里？', translation: 'Where is the picnic?' },
          { speaker: '李华 (Lǐ Huá)', text: '在市中心的公园。周日中午十二点。', translation: 'At the park in the city center. Sunday at 12 noon.' },
          { speaker: '张明 (Zhāng Míng)', text: '好主意！那我们周六看电影，周日去野餐，怎么样？', translation: 'Good idea! How about we watch the movie on Saturday and go to the picnic on Sunday?' },
          { speaker: '李华 (Lǐ Huá)', text: '太棒了！这个周末很充实！', translation: 'Excellent! This weekend will be very fulfilling!' }
        ],
        exercises: [
          {
            id: 'zh-ex30-1',
            type: 'multipleChoice',
            question: 'How do you ask "What are your plans for this weekend?" in Chinese?',
            options: ['这个周末你做什么？', '这个周末你有什么计划？', '周末你去哪里？', '周末你想什么？'],
            correctAnswer: '这个周末你有什么计划？',
            explanation: '这个周末你有什么计划？(zhè ge zhōu mò nǐ yǒu shén me jì huà) is the most natural way to ask about weekend plans.'
          },
          {
            id: 'zh-ex30-2',
            type: 'matching',
            question: 'Match the Chinese weekend activities with their English translations',
            pairs: [
              { left: '逛街', right: 'go shopping/stroll' },
              { left: '看电影', right: 'watch a movie' },
              { left: '野餐', right: 'picnic' },
              { left: '郊游', right: 'outing/excursion' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex30-3',
            type: 'fillBlank',
            question: 'Complete: "我们___去公园吧。" (Let\'s go to the park together)',
            options: ['一起', '一块儿', '一个', '一次'],
            correctAnswer: '一起',
            explanation: '我们一起去公园吧 (wǒ men yì qǐ qù gōng yuán ba) uses 一起 (yì qǐ) meaning "together" and 吧 (ba) for suggestion.'
          },
          {
            id: 'zh-ex30-4',
            type: 'translation',
            question: 'Translate to Chinese: "Do you want to go to the museum with me this weekend?"',
            sourceText: 'Do you want to go to the museum with me this weekend?',
            targetLanguage: 'zh',
            correctAnswer: '这个周末你想跟我一起去博物馆吗？',
            hints: ['Use 跟...一起 for "with...together"', '博物馆 means "museum"'],
            explanation: 'This invitation uses 想 (xiǎng) to express desire and 跟...一起 (gēn...yì qǐ) for "with...together"'
          },
          {
            id: 'zh-ex30-5',
            type: 'speaking',
            question: 'Practice saying: "Last weekend I went camping with friends"',
            correctAnswer: '上个周末我和朋友一起去露营了',
            explanation: 'This sentence uses 上个周末 (shàng ge zhōu mò) for "last weekend" and 了 (le) to indicate completed action'
          }
        ]
      },
      {
        id: 'zh-5-7',
        title: '网络和社交媒体 Internet and Social Media',
        description: 'Discuss online activities and social media usage in Chinese',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 240,
        aiIntroduction: "你好！In today's digital world, online activities are important hobbies for many people. Today we'll explore vocabulary for internet use, social media, and digital entertainment in Chinese. You'll learn about China's unique digital landscape and popular online platforms!",
        keyPoints: [
          'Vocabulary for internet and digital activities',
          'Chinese social media platforms and their uses',
          'Discussing online entertainment and gaming',
          'Expressing digital preferences and habits',
          'Understanding China\'s digital culture'
        ],
        vocabulary: [
          { word: '上网', translation: 'to go online', pronunciation: 'shàng wǎng' },
          { word: '网络', translation: 'internet/network', pronunciation: 'wǎng luò' },
          { word: '社交媒体', translation: 'social media', pronunciation: 'shè jiāo méi tǐ' },
          { word: '微信', translation: 'WeChat', pronunciation: 'wēi xìn' },
          { word: '微博', translation: 'Weibo', pronunciation: 'wēi bó' },
          { word: '抖音', translation: 'Douyin (TikTok)', pronunciation: 'dǒu yīn' },
          { word: '哔哩哔哩', translation: 'Bilibili', pronunciation: 'bì lī bì lī' },
          { word: '网友', translation: 'internet friend', pronunciation: 'wǎng yǒu' },
          { word: '关注', translation: 'to follow', pronunciation: 'guān zhù' },
          { word: '点赞', translation: 'to like/give a thumbs up', pronunciation: 'diǎn zàn' },
          { word: '分享', translation: 'to share', pronunciation: 'fēn xiǎng' },
          { word: '评论', translation: 'to comment', pronunciation: 'píng lùn' },
          { word: '玩游戏', translation: 'to play games', pronunciation: 'wán yóu xì' },
          { word: '看视频', translation: 'to watch videos', pronunciation: 'kàn shì pín' },
          { word: '下载', translation: 'to download', pronunciation: 'xià zǎi' },
          { word: '上传', translation: 'to upload', pronunciation: 'shàng chuán' }
        ],
        grammarPoints: [
          'The verb 用 (yòng) for using platforms/apps',
          'The structure 在...上 (zài...shàng) for actions on platforms',
          'The adverb 经常 (jīng cháng) for frequency',
          'The structure 一边...一边... (yì biān...yì biān...) for simultaneous actions',
          'The structure 越来越 (yuè lái yuè) for increasing trends'
        ],
        culturalNote: "China has its own unique digital ecosystem with platforms that parallel Western ones. WeChat is far more than a messaging app - it's an all-in-one platform for communication, payments, shopping, and services. Chinese netizens have developed their own internet slang and meme culture. The government maintains strict control over internet content, and many Western platforms (Facebook, Instagram, YouTube) are blocked, requiring VPNs for access.",
        dialogue: [
          { speaker: '小李 (Xiǎo Lǐ)', text: '你平时喜欢上网做什么？', translation: 'What do you like to do online usually?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我经常用微信和朋友聊天，也喜欢在哔哩哔哩上看视频。你呢？', translation: 'I often chat with friends on WeChat and like watching videos on Bilibili. How about you?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我喜欢玩网络游戏，也会刷抖音。你用微博吗？', translation: 'I like playing online games and browsing Douyin. Do you use Weibo?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '用，但不太经常。我主要关注一些明星和新闻。', translation: 'Yes, but not very often. I mainly follow some celebrities and news.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '你每天上网多长时间？', translation: 'How much time do you spend online every day?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '大概三四个小时吧。现在年轻人越来越喜欢上网了。', translation: 'About 3-4 hours. Young people nowadays are increasingly fond of going online.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '是啊！对了，你知道怎么用VPN吗？我想看YouTube。', translation: 'Yes! By the way, do you know how to use a VPN? I want to watch YouTube.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '知道，但是不太稳定。有时候连接不上。', translation: 'I know how, but it\'s not very stable. Sometimes it can\'t connect.' }
        ],
        exercises: [
          {
            id: 'zh-ex31-1',
            type: 'multipleChoice',
            question: 'Which of the following is China\'s equivalent to WhatsApp?',
            options: ['微博', '微信', '抖音', '哔哩哔哩'],
            correctAnswer: '微信',
            explanation: '微信 (wēi xìn) or WeChat is China\'s most popular messaging and social media app, similar to WhatsApp but with many more functions.'
          },
          {
            id: 'zh-ex31-2',
            type: 'matching',
            question: 'Match the Chinese internet terms with their English meanings',
            pairs: [
              { left: '上网', right: 'to go online' },
              { left: '点赞', right: 'to like/give thumbs up' },
              { left: '关注', right: 'to follow' },
              { left: '分享', right: 'to share' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex31-3',
            type: 'translation',
            question: 'Translate to Chinese: "I like watching videos on Bilibili"',
            sourceText: 'I like watching videos on Bilibili',
            targetLanguage: 'zh',
            correctAnswer: '我喜欢在哔哩哔哩上看视频',
            hints: ['Use 在...上 for "on (platform)"', '看视频 means "watch videos"'],
            explanation: '我喜欢在哔哩哔哩上看视频 uses the structure 在...上 (zài...shàng) to indicate actions on a platform'
          },
          {
            id: 'zh-ex31-4',
            type: 'fillBlank',
            question: 'Complete: "年轻人___越来越多地使用社交媒体。" (Young people are increasingly using social media more)',
            options: ['正在', '已经', '越来越', '经常'],
            correctAnswer: '越来越',
            explanation: '越来越 (yuè lái yuè) expresses an increasing trend or "more and more"'
          },
          {
            id: 'zh-ex31-5',
            type: 'speaking',
            question: 'Practice saying: "I chat with friends while watching videos online"',
            correctAnswer: '我一边看网上视频一边和朋友聊天',
            explanation: 'This sentence uses 一边...一边... (yì biān...yì biān...) to express doing two things simultaneously'
          }
        ]
      },
      {
        id: 'zh-5-8',
        title: '复习与实践 Review and Practice',
        description: 'Consolidate your learning with comprehensive review and real-life scenarios',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 380,
        aiIntroduction: "恭喜你！You've learned so much about hobbies and interests in Chinese! Now let's review and practice everything together in realistic scenarios. This comprehensive practice will help you integrate all your knowledge and prepare you for real conversations about interests and leisure activities!",
        keyPoints: [
          'Review vocabulary from all previous lessons',
          'Combine grammar points in complex sentences',
          'Practice real-life hobby discussions',
          'Role-play social interactions about interests',
          'Build confidence in hobby-related conversations'
        ],
        vocabulary: [
          { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
          { word: '实践', translation: 'practice', pronunciation: 'shí jiàn' },
          { word: '应用', translation: 'to apply', pronunciation: 'yìng yòng' },
          { word: '提高', translation: 'to improve', pronunciation: 'tí gāo' },
          { word: '熟练', translation: 'proficient', pronunciation: 'shú liàn' },
          { word: '交流', translation: 'to communicate/exchange', pronunciation: 'jiāo liú' },
          { word: '讨论', translation: 'to discuss', pronunciation: 'tǎo lùn' },
          { word: '表达', translation: 'to express', pronunciation: 'biǎo dá' },
          { word: '流利', translation: 'fluent', pronunciation: 'liú lì' },
          { word: '自信', translation: 'confident', pronunciation: 'zì xìn' }
        ],
        grammarPoints: [
          'Review of comparative structures with 比 (bǐ)',
          'Review of question formations',
          'Complex sentence structures',
          'Combining multiple grammar points',
          'Practical application of all learned patterns'
        ],
        culturalNote: "In Chinese culture, hobbies are often seen as more than just pastimes - they're opportunities for self-improvement and social connection. Many Chinese people pursue hobbies with dedication and discipline, taking classes and practicing regularly. Sharing hobbies is an important way to build relationships, and it's common for Chinese friends to introduce each other to new interests and activities.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '今天我们来复习关于爱好和兴趣的内容。', translation: 'Today we\'ll review content about hobbies and interests.' },
          { speaker: '学生 (Xuésheng)', text: '王老师，我觉得表达喜好最难。', translation: 'Teacher Wang, I think expressing preferences is the most difficult.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '没关系，我们多练习就会进步。来，我们做个角色扮演。', translation: 'Don\'t worry, we\'ll improve with more practice. Let\'s do a role-play.' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '你好！我叫大卫。你有什么爱好？', translation: 'Hello! My name is David. What hobbies do you have?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '你好，大卫！我喜欢画画和弹钢琴。你呢？', translation: 'Hello, David! I like drawing and playing the piano. How about you?' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '我最喜欢打篮球，也喜欢看电影。你画画多久了？', translation: 'I like playing basketball the most, and I also like watching movies. How long have you been drawing?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '我从小学开始画画，已经十年了。你经常打篮球吗？', translation: 'I\'ve been drawing since elementary school, so for ten years now. Do you play basketball often?' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '是的，我每周打三次篮球。这个周末有一场比赛，你要不要来看？', translation: 'Yes, I play basketball three times a week. There\'s a game this weekend, would you like to come watch?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '好啊！比赛结束后，我们可以一起去喝茶，我对中国茶艺很感兴趣。', translation: 'Sure! After the game, we can go drink tea together. I\'m very interested in Chinese tea ceremony.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '很好！你们的对话非常自然，包含了我们学过的很多内容。', translation: 'Very good! Your dialogue is very natural and includes much of what we\'ve learned.' }
        ],
        exercises: [
          {
            id: 'zh-ex32-1',
            type: 'multipleChoice',
            question: 'Which sentence correctly expresses a comparison between two hobbies?',
            options: ['我喜欢画画比弹钢琴', '我喜欢画画和弹钢琴比', '我比喜欢画画弹钢琴', '我比较喜欢画画而不是弹钢琴'],
            correctAnswer: '我比较喜欢画画而不是弹钢琴',
            explanation: '我比较喜欢画画而不是弹钢琴 (wǒ bǐ jiào xǐ huān huà huà ér bú shì tán gāng qín) correctly expresses preference for one hobby over another.'
          },
          {
            id: 'zh-ex32-2',
            type: 'ordering',
            question: 'Arrange these sentences to form a logical conversation about hobbies',
            items: ['我从小就开始学习书法', '你有什么爱好？', '你学习书法多久了？', '我喜欢书法和国画'],
            correctOrder: ['你有什么爱好？', '我喜欢书法和国画', '你学习书法多久了？', '我从小就开始学习书法'],
            correctAnswer: '你有什么爱好？ 我喜欢书法和国画 你学习书法多久了？ 我从小就开始学习书法',
            explanation: 'This forms a natural conversation flow: asking about hobbies → stating preferences → asking for details → providing background'
          },
          {
            id: 'zh-ex32-3',
            type: 'translation',
            question: 'Translate this complex sentence to Chinese: "I like playing basketball because it helps me stay healthy and make friends"',
            sourceText: 'I like playing basketball because it helps me stay healthy and make friends',
            targetLanguage: 'zh',
            correctAnswer: '我喜欢打篮球因为它帮助我保持健康和交朋友',
            hints: ['Use 因为 for "because"', '保持健康 means "stay healthy"'],
            explanation: 'This sentence combines expressing preference with giving reasons'
          },
          {
            id: 'zh-ex32-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "On weekends, I often go to the park to practice tai chi with my grandfather"',
            correctAnswer: '周末我经常和爷爷一起去公园练太极拳',
            explanation: 'This sentence combines weekend activities, family relationships, and traditional hobbies'
          },
          {
            id: 'zh-ex32-5',
            type: 'writing',
            question: 'Write a paragraph describing your hobbies, how long you\'ve practiced them, why you enjoy them, and who you do them with',
            correctAnswer: '我有很多爱好，最喜欢的是弹钢琴和画画。我从八岁开始学钢琴，已经十年了。我喜欢弹钢琴是因为音乐能让我放松心情。周末我经常和朋友一起去画画，我们喜欢在公园画风景。我对中国书法也很感兴趣，但是还没学过。',
            explanation: 'Excellent! Your paragraph comprehensively covers your favorite hobbies, duration of practice, reasons for enjoyment, social aspects, and interests for the future.'
          }
        ]
      }
    ]
  };
  
  export { chapterFive, type Chapter, type Exercise, type Lesson };
