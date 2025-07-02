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
  
  const chapterNineteen: Chapter = {
    id: 'zh-beginner-19',
    title: '体育运动 Sports',
    description: 'Discuss sports, exercise habits, and recreational activities in Chinese',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 180, // 3 hours total
    difficulty: 'A2',
    culturalTheme: 'Chinese Sports Culture and Physical Activities',
    objectives: [
      'Master sports and exercise vocabulary',
      'Learn to discuss exercise habits and preferences',
      'Understand how to compare different sports and activities',
      'Explore traditional Chinese sports alongside modern favorites',
      'Express opinions about sports events and competitions'
    ],
    totalXP: 1200,
    lessons: [
      {
        id: 'zh-19-1',
        title: '体育运动词汇 Sports Vocabulary',
        description: 'Learn essential terms for various sports and physical activities',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！Sports and physical activities are universal languages that connect people across cultures. Today we'll explore vocabulary for various sports popular in China and around the world. From basketball to tai chi, you'll learn to discuss different athletic activities in Chinese!",
        keyPoints: [
          'Vocabulary for popular sports and activities',
          'Traditional Chinese sports terminology',
          'Modern international sports in Chinese context',
          'Sports equipment and venue vocabulary',
          'Basic sports action verbs'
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
          { word: '健身', translation: 'fitness/working out', pronunciation: 'jiàn shēn' },
          { word: '太极拳', translation: 'tai chi', pronunciation: 'tài jí quán' },
          { word: '武术', translation: 'martial arts', pronunciation: 'wǔ shù' },
          { word: '瑜伽', translation: 'yoga', pronunciation: 'yú jiā' },
          { word: '滑雪', translation: 'skiing', pronunciation: 'huá xuě' },
          { word: '滑冰', translation: 'ice skating', pronunciation: 'huá bīng' },
          { word: '高尔夫', translation: 'golf', pronunciation: 'gāo ěr fū' },
          { word: '棒球', translation: 'baseball', pronunciation: 'bàng qiú' }
        ],
        grammarPoints: [
          'The verb 打 (dǎ) for ball sports: 打篮球, 打网球',
          'The verb 踢 (tī) for soccer: 踢足球',
          'The verb 打 (dǎ) for ball sports: 打篮球, 打网球',
          'The verb 踢 (tī) for soccer: 踢足球',
          'The verb 游 (yóu) for swimming: 游泳',
          'The verb 跑 (pǎo) for running: 跑步',
          'The verb 练 (liàn) for practicing: 练太极拳'
        ],
        culturalNote: "Sports hold significant cultural importance in China, blending traditional physical activities with modern international sports. Table tennis (乒乓球, pīng pāng qiú) is often considered China's national sport, with the country consistently dominating international competitions. Traditional Chinese sports like tai chi (太极拳, tài jí quán) and various martial arts (武术, wǔ shù) emphasize the harmony of mind and body, reflecting philosophical concepts like yin and yang. Basketball has become extremely popular in China, particularly after Yao Ming's NBA career, while soccer maintains a passionate following despite the national team's struggles. Morning exercises in parks, including tai chi, dancing, and walking backward (倒走, dào zǒu) for health, are common sights across Chinese cities, especially among older generations.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '同学们，今天我们来讨论体育运动。你们喜欢什么运动？', translation: 'Students, today we\'ll discuss sports. What sports do you like?' },
          { speaker: '小明 (Xiǎo Míng)', text: '我最喜欢打篮球。中国人也很喜欢篮球，对吗？', translation: 'I like playing basketball the most. Chinese people also like basketball, right?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '是的，篮球在中国非常受欢迎，特别是年轻人。', translation: 'Yes, basketball is very popular in China, especially among young people.' },
          { speaker: '小丽 (Xiǎo Lì)', text: '我喜欢打乒乓球。我听说乒乓球是中国的国球。', translation: 'I like playing table tennis. I\'ve heard that table tennis is China\'s national sport.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '没错！中国的乒乓球队在国际比赛中很强。', translation: 'That\'s right! China\'s table tennis team is very strong in international competitions.' },
          { speaker: '大卫 (Dà wèi)', text: '中国有什么传统运动吗？', translation: 'Does China have any traditional sports?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '有很多，比如太极拳、武术和龙舟。太极拳强调身心平衡，很多老年人在公园里练习。', translation: 'There are many, such as tai chi, martial arts, and dragon boat racing. Tai chi emphasizes mind-body balance, and many elderly people practice it in parks.' },
          { speaker: '小明 (Xiǎo Míng)', text: '我在公园看到过老人们早上练太极拳。看起来很放松。', translation: 'I\'ve seen elderly people practicing tai chi in the park in the morning. It looks very relaxing.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '是的，太极拳不仅是运动，也是一种文化。现在，足球、篮球和乒乓球是中国最流行的运动。', translation: 'Yes, tai chi is not only a sport but also a culture. Now, soccer, basketball, and table tennis are the most popular sports in China.' }
        ],
        exercises: [
          {
            id: 'zh-ex19-1-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, which sport is considered China\'s national sport?',
            options: ['足球', '篮球', '乒乓球', '太极拳'],
            correctAnswer: '乒乓球',
            explanation: 'Xiao Li mentions that table tennis (乒乓球) is China\'s national sport, and the teacher confirms this.'
          },
          {
            id: 'zh-ex19-1-2',
            type: 'matching',
            question: 'Match the Chinese sports terms with their English meanings',
            pairs: [
              { left: '足球', right: 'soccer' },
              { left: '篮球', right: 'basketball' },
              { left: '乒乓球', right: 'table tennis' },
              { left: '太极拳', right: 'tai chi' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex19-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "I like playing tennis and swimming"',
            sourceText: 'I like playing tennis and swimming',
            targetLanguage: 'zh',
            correctAnswer: '我喜欢打网球和游泳',
            hints: ['Use 打 for "play" with tennis', '游泳 means "to swim"'],
            explanation: '我喜欢打网球和游泳 correctly uses the verb 打 for tennis and lists two activities with 和 (and)'
          },
          {
            id: 'zh-ex19-1-4',
            type: 'speaking',
            question: 'Practice saying: "Basketball is very popular in China"',
            correctAnswer: '篮球在中国很受欢迎',
            explanation: 'This sentence uses 受欢迎 (shòu huān yíng) meaning "popular" to describe basketball\'s status in China'
          },
          {
            id: 'zh-ex19-1-5',
            type: 'fillBlank',
            question: 'Complete: "我每天早上去公园_____太极拳。" (I go to the park to practice tai chi every morning.)',
            options: ['打', '踢', '练', '做'],
            correctAnswer: '练',
            explanation: '练 (liàn) is the correct verb for practicing tai chi and other martial arts'
          }
        ]
      },
      {
        id: 'zh-19-2',
        title: '运动习惯 Exercise Habits',
        description: 'Discuss exercise routines and fitness activities',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "很好！Regular exercise is important for a healthy lifestyle. Today we'll learn how to discuss exercise habits, fitness routines, and physical activity preferences in Chinese. You'll be able to share your own exercise practices and understand others' fitness regimens!",
        keyPoints: [
          'Discussing exercise frequency and duration',
          'Describing fitness routines and habits',
          'Expressing exercise preferences and goals',
          'Talking about health benefits of different activities',
          'Understanding Chinese exercise culture and practices'
        ],
        vocabulary: [
          { word: '锻炼', translation: 'to exercise', pronunciation: 'duàn liàn' },
          { word: '健身', translation: 'fitness/working out', pronunciation: 'jiàn shēn' },
          { word: '健身房', translation: 'gym', pronunciation: 'jiàn shēn fáng' },
          { word: '习惯', translation: 'habit', pronunciation: 'xí guàn' },
          { word: '经常', translation: 'often', pronunciation: 'jīng cháng' },
          { word: '每天', translation: 'every day', pronunciation: 'měi tiān' },
          { word: '每周', translation: 'every week', pronunciation: 'měi zhōu' },
          { word: '次', translation: 'time (frequency)', pronunciation: 'cì' },
          { word: '小时', translation: 'hour', pronunciation: 'xiǎo shí' },
          { word: '分钟', translation: 'minute', pronunciation: 'fēn zhōng' },
          { word: '坚持', translation: 'to persist/stick to', pronunciation: 'jiān chí' },
          { word: '强度', translation: 'intensity', pronunciation: 'qiáng dù' },
          { word: '有氧运动', translation: 'aerobic exercise', pronunciation: 'yǒu yǎng yùn dòng' },
          { word: '力量训练', translation: 'strength training', pronunciation: 'lì liàng xùn liàn' },
          { word: '拉伸', translation: 'stretching', pronunciation: 'lā shēn' },
          { word: '健康', translation: 'health', pronunciation: 'jiàn kāng' },
          { word: '减肥', translation: 'to lose weight', pronunciation: 'jiǎn féi' },
          { word: '增肌', translation: 'to build muscle', pronunciation: 'zēng jī' }
        ],
        grammarPoints: [
          'The structure 每...都... (měi...dōu...) for "every...all..."',
          'The structure 一般 (yì bān) for describing typical routines',
          'The adverb 差不多 (chà bù duō) for "about/approximately"',
          'The structure 为了 (wèi le) for expressing purpose',
          'The structure 通过 (tōng guò) for "by means of"'
        ],
        culturalNote: "Exercise culture in China blends traditional practices with modern fitness trends. Morning group exercises in parks are a common sight, with activities ranging from tai chi to dancing to walking backward (believed to improve health). The concept of 'health preservation' (养生, yǎng shēng) influences many Chinese exercise habits, with a focus on balance and moderation rather than extreme intensity. Traditional Chinese Medicine principles often guide exercise choices, with certain activities believed to benefit specific organs or body systems. While older generations prefer gentler, traditional exercises, younger urban Chinese increasingly embrace Western-style gym workouts, running, and yoga. Government-sponsored 'radio calisthenics' (广播体操, guǎng bō tǐ cāo) remain popular in schools and some workplaces, promoting daily group exercise breaks.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '你平时锻炼吗？', translation: 'Do you exercise regularly?' },
          { speaker: '王芳 (Wáng Fāng)', text: '锻炼啊，我每周去健身房三次，每次大约一个小时。', translation: 'Exercise? I go to the gym three times a week, about one hour each time.' },
          { speaker: '李明 (Lǐ Míng)', text: '你通常做什么运动？', translation: 'What exercises do you usually do?' },
          { speaker: '王芳 (Wáng Fāng)', text: '我一般先做二十分钟有氧运动，然后做三十分钟力量训练，最后做十分钟拉伸。', translation: 'I usually do 20 minutes of aerobic exercise, then 30 minutes of strength training, and finally 10 minutes of stretching.' },
          { speaker: '李明 (Lǐ Míng)', text: '哇，你很认真啊！你为什么这么坚持锻炼？', translation: 'Wow, you\'re very dedicated! Why do you persist in exercising like this?' },
          { speaker: '王芳 (Wáng Fāng)', text: '主要是为了健康，也想保持好身材。你呢？你有什么运动习惯？', translation: 'Mainly for health, and also to maintain a good figure. How about you? What are your exercise habits?' },
          { speaker: '李明 (Lǐ Míng)', text: '我比较懒，但是我每天早上会跑步二十分钟。周末有时候打篮球。', translation: 'I\'m relatively lazy, but I run for 20 minutes every morning. Sometimes I play basketball on weekends.' },
          { speaker: '王芳 (Wáng Fāng)', text: '那也不错！坚持每天运动很重要。你知道吗，在中国，很多老人每天早上都去公园锻炼。', translation: 'That\'s not bad! Persisting in daily exercise is important. Did you know that in China, many elderly people go to parks to exercise every morning?' },
          { speaker: '李明 (Lǐ Míng)', text: '是的，我看到过。他们喜欢打太极拳，跳广场舞，看起来很有活力！', translation: 'Yes, I\'ve seen that. They like to practice tai chi and do square dancing. They look very energetic!' }
        ],
        exercises: [
          {
            id: 'zh-ex19-2-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how often does Wang Fang go to the gym?',
            options: ['每天一次', '每周一次', '每周三次', '每月三次'],
            correctAnswer: '每周三次',
            explanation: 'Wang Fang says 我每周去健身房三次 (I go to the gym three times a week).'
          },
          {
            id: 'zh-ex19-2-2',
            type: 'matching',
            question: 'Match the Chinese exercise terms with their English meanings',
            pairs: [
              { left: '有氧运动', right: 'aerobic exercise' },
              { left: '力量训练', right: 'strength training' },
              { left: '拉伸', right: 'stretching' },
              { left: '健身房', right: 'gym' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex19-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "I exercise every day for 30 minutes to stay healthy"',
            sourceText: 'I exercise every day for 30 minutes to stay healthy',
            targetLanguage: 'zh',
            correctAnswer: '我每天锻炼三十分钟为了保持健康',
            hints: ['Use 每天 for "every day"', '为了 means "in order to"'],
            explanation: '我每天锻炼三十分钟为了保持健康 uses 为了 to express the purpose of the exercise routine'
          },
          {
            id: 'zh-ex19-2-4',
            type: 'speaking',
            question: 'Practice saying: "I usually go running in the morning and do yoga in the evening"',
            correctAnswer: '我一般早上去跑步，晚上做瑜伽',
            explanation: 'This sentence describes a daily exercise routine with different activities at different times'
          },
          {
            id: 'zh-ex19-2-5',
            type: 'fillBlank',
            question: 'Complete: "我每周去健身房三_____，每_____大约一个小时。" (I go to the gym three times a week, about one hour each time.)',
            options: ['天', '次', '分钟', '小时'],
            correctAnswer: ['次', '次'],
            explanation: '次 (cì) is the measure word for frequency/times, used both for weekly frequency and for each instance'
          }
        ]
      },
      {
        id: 'zh-19-3',
        title: '比较不同运动 Comparing Different Sports',
        description: 'Learn to compare and contrast different sports and activities',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！Different sports offer different benefits and experiences. Today we'll learn how to compare various sports and physical activities in Chinese. You'll be able to discuss the advantages, challenges, and characteristics of different sports, helping you express your preferences and opinions!",
        keyPoints: [
          'Comparing different sports and their characteristics',
          'Discussing advantages and disadvantages of activities',
          'Expressing preferences with reasons',
          'Comparing difficulty levels and benefits',
          'Contrasting team sports and individual activities'
        ],
        vocabulary: [
          { word: '比较', translation: 'to compare', pronunciation: 'bǐ jiào' },
          { word: '区别', translation: 'difference', pronunciation: 'qū bié' },
          { word: '相似', translation: 'similar', pronunciation: 'xiāng sì' },
          { word: '优点', translation: 'advantage', pronunciation: 'yōu diǎn' },
          { word: '缺点', translation: 'disadvantage', pronunciation: 'quē diǎn' },
          { word: '难度', translation: 'difficulty level', pronunciation: 'nán dù' },
          { word: '简单', translation: 'simple', pronunciation: 'jiǎn dān' },
          { word: '复杂', translation: 'complex', pronunciation: 'fù zá' },
          { word: '团队运动', translation: 'team sport', pronunciation: 'tuán duì yùn dòng' },
          { word: '个人运动', translation: 'individual sport', pronunciation: 'gè rén yùn dòng' },
          { word: '室内运动', translation: 'indoor sport', pronunciation: 'shì nèi yùn dòng' },
          { word: '室外运动', translation: 'outdoor sport', pronunciation: 'shì wài yùn dòng' },
          { word: '竞技性', translation: 'competitive nature', pronunciation: 'jìng jì xìng' },
          { word: '娱乐性', translation: 'recreational nature', pronunciation: 'yú lè xìng' },
          { word: '适合', translation: 'suitable for', pronunciation: 'shì hé' },
          { word: '不适合', translation: 'not suitable for', pronunciation: 'bù shì hé' }
        ],
        grammarPoints: [
          'Comparative sentences with 比 (bǐ): A比B + adjective',
          'The structure 跟...一样 (gēn...yí yàng) for expressing similarity',
          'The structure 没有...那么... (méi yǒu...nà me...) for negative comparison',
          'The structure 最 (zuì) + adjective for superlatives',
          'The structure 虽然...但是... (suī rán...dàn shì...) for contrasting aspects'
        ],
        culturalNote: "Sports preferences in China often reflect both cultural values and practical considerations. Team sports like basketball are popular partly because they promote collective values important in Chinese society. Traditional Chinese sports emphasize harmony between mind and body, reflecting Taoist and Confucian philosophies. The government has heavily promoted certain sports (like table tennis and badminton) where Chinese athletes excel internationally, creating national pride. Urban density influences sport choices, with activities requiring minimal space (like badminton and table tennis) being more accessible than those needing large fields. Weather and air quality also affect preferences, with indoor sports being favored in many northern cities during winter or on high pollution days. While competitive sports receive significant attention, there's also a strong emphasis on exercise for health and longevity, particularly among older generations.",
        dialogue: [
          { speaker: '体育老师 (Tǐ yù lǎo shī)', text: '今天我们来讨论不同运动的特点和比较。', translation: 'Today we\'ll discuss the characteristics and comparisons of different sports.' },
          { speaker: '学生甲 (Xuésheng jiǎ)', text: '老师，您觉得篮球和足球有什么区别？', translation: 'Teacher, what do you think are the differences between basketball and soccer?' },
          { speaker: '体育老师 (Tǐ yù lǎo shī)', text: '好问题！篮球和足球都是团队运动，但是篮球比足球更强调个人技术，而足球更强调团队配合。', translation: 'Good question! Both basketball and soccer are team sports, but basketball emphasizes individual skills more than soccer, while soccer emphasizes teamwork more.' },
          { speaker: '学生乙 (Xuésheng yǐ)', text: '哪个运动更适合锻炼身体？', translation: 'Which sport is better for physical exercise?' },
          { speaker: '体育老师 (Tǐ yù lǎo shī)', text: '这取决于你的目标。游泳是全身运动，比跑步对关节的伤害小。太极拳比较温和，适合老年人。', translation: 'It depends on your goals. Swimming is a full-body exercise and causes less joint damage than running. Tai chi is gentler and suitable for elderly people.' },
          { speaker: '学生丙 (Xuésheng bǐng)', text: '在中国，最受欢迎的运动是什么？', translation: 'What is the most popular sport in China?' },
          { speaker: '体育老师 (Tǐ yù lǎo shī)', text: '从参与人数来看，可能是乒乓球和羽毛球。这两种运动不需要很大的场地，而且适合各个年龄段的人。', translation: 'In terms of participation, probably table tennis and badminton. These two sports don\'t require large spaces and are suitable for people of all ages.' },
          { speaker: '学生甲 (Xuésheng jiǎ)', text: '我觉得篮球比足球更有趣，因为进球更多，比赛节奏更快。', translation: 'I think basketball is more interesting than soccer because there are more scores and the game pace is faster.' },
          { speaker: '体育老师 (Tǐ yù lǎo shī)', text: '每个人的喜好不同。有些人喜欢高强度的运动，有些人则喜欢更放松的活动。最重要的是找到你喜欢并能坚持的运动。', translation: 'Everyone has different preferences. Some people like high-intensity sports, while others prefer more relaxing activities. The most important thing is to find a sport you enjoy and can stick with.' }
        ],
        exercises: [
          {
            id: 'zh-ex19-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, why are table tennis and badminton popular in China?',
            options: ['因为中国队在这些项目上获得很多奖牌', '因为这些运动很容易学', '因为不需要很大的场地，适合各个年龄段', '因为这些运动很便宜'],
            correctAnswer: '因为不需要很大的场地，适合各个年龄段',
            explanation: 'The teacher explains that table tennis and badminton don\'t require large spaces and are suitable for people of all ages.'
          },
          {
            id: 'zh-ex19-3-2',
            type: 'matching',
            question: 'Match the Chinese comparison terms with their English meanings',
            pairs: [
              { left: '比较', right: 'to compare' },
              { left: '区别', right: 'difference' },
              { left: '优点', right: 'advantage' },
              { left: '缺点', right: 'disadvantage' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex19-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "Swimming is better than running for people with joint problems"',
            sourceText: 'Swimming is better than running for people with joint problems',
            targetLanguage: 'zh',
            correctAnswer: '对有关节问题的人来说，游泳比跑步更好',
            hints: ['Use 对...来说 for "for..."', '比 for comparison', '关节问题 means "joint problems"'],
            explanation: '对有关节问题的人来说，游泳比跑步更好 uses the structure 对...来说 to specify who the comparison applies to'
          },
          {
            id: 'zh-ex19-3-4',
            type: 'speaking',
            question: 'Practice saying: "Basketball is a team sport, but it also requires individual skills"',
            correctAnswer: '篮球是团队运动，但也需要个人技术',
            explanation: 'This sentence contrasts the team nature of basketball with its individual skill requirements'
          },
          {
            id: 'zh-ex19-3-5',
            type: 'writing',
            question: 'Write a paragraph comparing two sports of your choice, discussing their advantages and disadvantages',
            correctAnswer: '篮球和游泳是两种很不同的运动。篮球是一项团队运动，需要与队友合作，而游泳是个人运动，更依靠自己的技术和耐力。篮球的优点是可以培养团队精神和社交能力，缺点是容易受伤，特别是对膝盖的伤害。游泳的优点是全身锻炼，对关节没有压力，缺点是需要专门的场地和设备。对我来说，篮球比游泳更有趣，因为我喜欢团队合作的感觉。',
            explanation: 'Excellent! You\'ve provided a comprehensive comparison of basketball and swimming, covering their nature, advantages, disadvantages, and your personal preference with reasons.'
          }
        ]
      },
      {
        id: 'zh-19-4',
        title: '体育比赛和赛事 Sports Competitions and Events',
        description: 'Discuss sports matches, competitions, and major sporting events',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 270,
        aiIntroduction: "很棒！Sports competitions captivate audiences worldwide. Today we'll learn how to discuss sports matches, tournaments, and major sporting events in Chinese. You'll be able to talk about teams, players, scores, and share your excitement about the world of competitive sports!",
        keyPoints: [
          'Vocabulary for sports competitions and events',
          'Discussing teams, players, and performance',
          'Describing match results and scores',
          'Expressing opinions about sports events',
          'Understanding major international and Chinese sporting competitions'
        ],
        vocabulary: [
          { word: '比赛', translation: 'match/competition', pronunciation: 'bǐ sài' },
          { word: '锦标赛', translation: 'championship/tournament', pronunciation: 'jǐn biāo sài' },
          { word: '奥运会', translation: 'Olympic Games', pronunciation: 'ào yùn huì' },
          { word: '世界杯', translation: 'World Cup', pronunciation: 'shì jiè bēi' },
          { word: '亚运会', translation: 'Asian Games', pronunciation: 'yà yùn huì' },
          { word: '队', translation: 'team', pronunciation: 'duì' },
          { word: '国家队', translation: 'national team', pronunciation: 'guó jiā duì' },
          { word: '运动员', translation: 'athlete', pronunciation: 'yùn dòng yuán' },
          { word: '教练', translation: 'coach', pronunciation: 'jiào liàn' },
          { word: '裁判', translation: 'referee/judge', pronunciation: 'cái pàn' },
          { word: '观众', translation: 'spectator/audience', pronunciation: 'guān zhòng' },
          { word: '球迷', translation: 'sports fan', pronunciation: 'qiú mí' },
          { word: '赢', translation: 'to win', pronunciation: 'yíng' },
          { word: '输', translation: 'to lose', pronunciation: 'shū' },
          { word: '平局', translation: 'tie/draw', pronunciation: 'píng jú' },
          { word: '比分', translation: 'score', pronunciation: 'bǐ fēn' },
          { word: '冠军', translation: 'champion', pronunciation: 'guàn jūn' },
          { word: '亚军', translation: 'runner-up', pronunciation: 'yà jūn' },
          { word: '季军', translation: 'third place', pronunciation: 'jì jūn' }
        ],
        grammarPoints: [
          'The structure 对 (duì) for expressing match pairings: A队对B队',
          'The structure 以...比... (yǐ...bǐ...) for expressing scores',
          'The structure 打平 (dǎ píng) for tied games',
          'The structure 获得 (huò dé) for winning titles or medals',
          'The structure 支持 (zhī chí) for supporting teams or players'
        ],
        culturalNote: "Sports competitions hold significant cultural importance in China, often serving as sources of national pride and unity. The Olympic Games are particularly meaningful, with China's debut at the 1984 Los Angeles Olympics and hosting of the 2008 Beijing Olympics being major national milestones. Table tennis and badminton competitions receive extensive media coverage due to China's international dominance in these sports. Basketball has a massive following, with the Chinese Basketball Association (CBA) and NBA games drawing large audiences. Soccer, despite the national team's limited international success, remains hugely popular, with European leagues like the English Premier League having dedicated Chinese fan bases. E-sports have emerged as a major phenomenon in China, with professional gaming competitions drawing millions of viewers. During major international competitions involving Chinese teams or athletes, public viewing areas are often set up in cities, and national pride is strongly expressed when Chinese competitors succeed.",
        dialogue: [
          { speaker: '小明 (Xiǎo Míng)', text: '你看了昨天的篮球比赛吗？中国队对美国队。', translation: 'Did you watch yesterday\'s basketball game? China versus the USA.' },
          { speaker: '小红 (Xiǎo Hóng)', text: '看了。虽然中国队输了，但是打得很好。', translation: 'Yes. Although the Chinese team lost, they played well.' },
          { speaker: '小明 (Xiǎo Míng)', text: '是啊，最后比分是多少？', translation: 'Yeah, what was the final score?' },
          { speaker: '小红 (Xiǎo Hóng)', text: '中国队以85比92输给了美国队。', translation: 'The Chinese team lost to the USA 85 to 92.' },
          { speaker: '小明 (Xiǎo Míng)', text: '你最喜欢哪个运动员？', translation: 'Who is your favorite athlete?' },
          { speaker: '小红 (Xiǎo Hóng)', text: '我最喜欢姚明。虽然他已经退役了，但他是中国篮球的骄傲。', translation: 'I like Yao Ming the most. Although he\'s retired, he\'s the pride of Chinese basketball.' },
          { speaker: '小明 (Xiǎo Míng)', text: '下个月有奥运会，你会看吗？', translation: 'The Olympics are next month. Will you watch?' },
          { speaker: '小红 (Xiǎo Hóng)', text: '当然会看！我特别想看乒乓球比赛，中国队很可能会获得金牌。', translation: 'Of course I\'ll watch! I especially want to see the table tennis competitions. The Chinese team will likely win gold medals.' },
          { speaker: '小明 (Xiǎo Míng)', text: '我也会看。我还想看游泳和田径比赛。你觉得中国队会得多少枚金牌？', translation: 'I\'ll watch too. I also want to see swimming and track and field competitions. How many gold medals do you think the Chinese team will win?' },
          { speaker: '小红 (Xiǎo Hóng)', text: '我猜大概三十枚左右。中国在乒乓球、跳水和体操项目上很强。', translation: 'I guess around 30. China is strong in table tennis, diving, and gymnastics events.' }
        ],
        exercises: [
          {
            id: 'zh-ex19-4-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what was the score of the basketball game between China and the USA?',
            options: ['中国队92，美国队85', '中国队85，美国队92', '中国队85，美国队85', '中国队92，美国队92'],
            correctAnswer: '中国队85，美国队92',
            explanation: 'Xiao Hong says 中国队以85比92输给了美国队 (The Chinese team lost to the USA 85 to 92).'
          },
          {
            id: 'zh-ex19-4-2',
            type: 'matching',
            question: 'Match the Chinese sports competition terms with their English meanings',
            pairs: [
              { left: '比赛', right: 'match/competition' },
              { left: '奥运会', right: 'Olympic Games' },
              { left: '冠军', right: 'champion' },
              { left: '比分', right: 'score' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex19-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "The Chinese team won the gold medal in table tennis"',
            sourceText: 'The Chinese team won the gold medal in table tennis',
            targetLanguage: 'zh',
            correctAnswer: '中国队在乒乓球比赛中获得了金牌',
            hints: ['Use 获得 for "to win/obtain"', '金牌 means "gold medal"'],
            explanation: '中国队在乒乓球比赛中获得了金牌 correctly describes winning a gold medal in a specific sport'
          },
          {
            id: 'zh-ex19-4-4',
            type: 'speaking',
            question: 'Practice saying: "I\'m a big fan of the national soccer team"',
            correctAnswer: '我是国家足球队的忠实球迷',
            explanation: 'This sentence uses 忠实球迷 (zhōng shí qiú mí) meaning "loyal fan" to express strong support'
          },
          {
            id: 'zh-ex19-4-5',
            type: 'fillBlank',
            question: 'Complete: "昨天的比赛是平局，比分是2_____2。" (Yesterday\'s match was a tie, with a score of 2-2.)',
            options: ['对', '比', '和', '打'],
            correctAnswer: '比',
            explanation: '比 (bǐ) is used to express scores in sports matches'
          }
        ]
      },
      {
        id: 'zh-19-5',
        title: '中国传统体育 Traditional Chinese Sports',
        description: 'Explore traditional Chinese physical activities and their cultural significance',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "太棒了！China has a rich heritage of traditional sports and physical activities that date back thousands of years. Today we'll explore these unique cultural practices, from tai chi to dragon boat racing. You'll discover how these activities reflect Chinese philosophy, history, and cultural values!",
        keyPoints: [
          'Traditional Chinese sports and their history',
          'Philosophical foundations of Chinese physical activities',
          'Cultural significance of traditional sports',
          'Modern practice of traditional activities',
          'Comparing traditional and modern sports in China'
        ],
        vocabulary: [
          { word: '传统', translation: 'traditional', pronunciation: 'chuán tǒng' },
          { word: '太极拳', translation: 'tai chi', pronunciation: 'tài jí quán' },
          { word: '武术', translation: 'martial arts', pronunciation: 'wǔ shù' },
          { word: '功夫', translation: 'kung fu', pronunciation: 'gōng fu' },
          { word: '气功', translation: 'qigong', pronunciation: 'qì gōng' },
          { word: '龙舟', translation: 'dragon boat', pronunciation: 'lóng zhōu' },
          { word: '舞狮', translation: 'lion dance', pronunciation: 'wǔ shī' },
          { word: '舞龙', translation: 'dragon dance', pronunciation: 'wǔ lóng' },
          { word: '毽子', translation: 'jianzi (shuttlecock kicking)', pronunciation: 'jiàn zi' },
          { word: '蹴鞠', translation: 'cuju (ancient football)', pronunciation: 'cù jū' },
          { word: '射箭', translation: 'archery', pronunciation: 'shè jiàn' },
          { word: '摔跤', translation: 'wrestling', pronunciation: 'shuāi jiāo' },
          { word: '健身气功', translation: 'fitness qigong', pronunciation: 'jiàn shēn qì gōng' },
          { word: '养生', translation: 'health preservation', pronunciation: 'yǎng shēng' },
          { word: '文化', translation: 'culture', pronunciation: 'wén huà' },
          { word: '哲学', translation: 'philosophy', pronunciation: 'zhé xué' },
          { word: '阴阳', translation: 'yin and yang', pronunciation: 'yīn yáng' }
        ],
        grammarPoints: [
          'The structure 不仅...而且... (bù jǐn...ér qiě...) for "not only...but also..."',
          'The structure 据说 (jù shuō) for "it is said that"',
          'The structure 自古以来 (zì gǔ yǐ lái) for "since ancient times"',
          'The structure 随着...越来越... (suí zhe...yuè lái yuè...) for changing trends',
          'The structure 被认为 (bèi rèn wéi) for "is considered to be"'
        ],
        culturalNote: "Traditional Chinese sports reflect deep philosophical principles and cultural values. Many activities like tai chi and qigong are based on Taoist concepts of balance between yin and yang, and the cultivation of qi (vital energy). These practices are seen not just as physical exercise but as ways to nurture both body and spirit. Dragon boat racing originated from commemorations of the ancient poet Qu Yuan and continues as an important cultural festival. Martial arts like kung fu developed from both practical self-defense needs and spiritual cultivation, with different styles associated with various philosophical schools, religious traditions, or regional cultures. Traditional sports often emphasize harmony with nature, internal development, and the integration of mind and body, contrasting with the more competitive focus of many modern sports. While modernization has changed some aspects of these activities, many traditional sports are being preserved and promoted as important cultural heritage, with some like tai chi being practiced worldwide.",
        dialogue: [
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '中国有哪些传统体育活动？', translation: 'What traditional sports activities does China have?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '中国的传统体育活动很多，最有代表性的是太极拳、武术、龙舟和舞狮。', translation: 'China has many traditional sports activities. The most representative ones are tai chi, martial arts, dragon boat racing, and lion dance.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '太极拳看起来动作很慢，真的是运动吗？', translation: 'Tai chi looks very slow in movement. Is it really exercise?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '太极拳虽然动作缓慢，但是需要很强的控制力和平衡感。它不仅是运动，而且是一种哲学和生活方式。', translation: 'Although tai chi movements are slow, they require strong control and balance. It\'s not only exercise but also a philosophy and way of life.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '这些传统运动有什么特点？', translation: 'What are the characteristics of these traditional sports?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '中国传统体育强调身心和谐，注重内在修养。比如，太极拳和气功都强调呼吸和意念的结合，体现了阴阳平衡的哲学思想。', translation: 'Chinese traditional sports emphasize harmony between body and mind, focusing on inner cultivation. For example, tai chi and qigong both emphasize the combination of breathing and mindfulness, reflecting the philosophical concept of yin-yang balance.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '现在的年轻人还练习这些传统运动吗？', translation: 'Do young people today still practice these traditional sports?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '随着现代生活方式的改变，年轻人练习传统运动的确减少了。但是，政府正在推广这些传统文化，很多学校也有武术课。', translation: 'With changes in modern lifestyle, fewer young people practice traditional sports. However, the government is promoting these traditional cultures, and many schools have martial arts classes.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '我很想学太极拳，在哪里可以学？', translation: 'I\'d really like to learn tai chi. Where can I learn it?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '很多公园早上都有人练太极拳，你可以去观察并加入。也有专门的太极拳学校和培训班。', translation: 'Many people practice tai chi in parks in the morning. You can go observe and join them. There are also specialized tai chi schools and training classes.' }
        ],
        exercises: [
          {
            id: 'zh-ex19-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what philosophical concept is reflected in tai chi?',
            options: ['儒家思想', '道家思想', '阴阳平衡', '佛教思想'],
            correctAnswer: '阴阳平衡',
            explanation: 'The teacher explains that tai chi reflects the philosophical concept of yin-yang balance (阴阳平衡).'
          },
          {
            id: 'zh-ex19-5-2',
            type: 'matching',
            question: 'Match the Chinese traditional sports with their English descriptions',
            pairs: [
              { left: '太极拳', right: 'tai chi' },
              { left: '龙舟', right: 'dragon boat' },
              { left: '舞狮', right: 'lion dance' },
              { left: '武术', right: 'martial arts' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex19-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "Traditional Chinese sports emphasize harmony between body and mind"',
            sourceText: 'Traditional Chinese sports emphasize harmony between body and mind',
            targetLanguage: 'zh',
            correctAnswer: '中国传统体育强调身心和谐',
            hints: ['Use 强调 for "emphasize"', '身心 means "body and mind"', '和谐 means "harmony"'],
            explanation: '中国传统体育强调身心和谐 correctly expresses the philosophical foundation of traditional Chinese sports'
          },
          {
            id: 'zh-ex19-5-4',
            type: 'speaking',
            question: 'Practice saying: "I want to learn tai chi because it\'s good for health"',
            correctAnswer: '我想学太极拳因为它对健康有好处',
            explanation: 'This sentence expresses a desire to learn tai chi with a health-related reason'
          },
          {
            id: 'zh-ex19-5-5',
            type: 'writing',
            question: 'Write a paragraph about a traditional Chinese sport that interests you and why you want to learn it',
            correctAnswer: '我对太极拳很感兴趣。太极拳不仅是一种运动，也是中国传统文化的重要组成部分。它动作缓慢优美，强调呼吸和意念的结合，可以帮助人们放松身心，增强体质。我想学太极拳是因为它适合各个年龄段的人，不需要特殊的场地和设备，而且对改善平衡感和减轻压力很有帮助。我希望通过学习太极拳，不仅能锻炼身体，也能更好地了解中国文化。',
            explanation: 'Excellent! You\'ve written a comprehensive paragraph about tai chi, covering its cultural significance, physical characteristics, accessibility, health benefits, and your personal motivation for learning it.'
          }
        ]
      },
      {
        id: 'zh-19-6',
        title: '综合实践：体育对话 Comprehensive Practice: Sports Conversations',
        description: 'Put everything together in realistic sports-related scenarios',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 350,
        aiIntroduction: "恭喜你！You've learned so much about sports and physical activities in Chinese! Now let's put everything together in realistic scenarios. This comprehensive practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to engage in natural conversations about sports in various contexts!",
        keyPoints: [
          'Integrating sports vocabulary in context',
          'Applying grammar in complex sports discussions',
          'Navigating various sports-related situations',
          'Discussing personal exercise habits and preferences',
          'Demonstrating cultural awareness in sports conversations'
        ],
        vocabulary: [
          { word: '实践', translation: 'practice', pronunciation: 'shí jiàn' },
          { word: '对话', translation: 'dialogue/conversation', pronunciation: 'duì huà' },
          { word: '场景', translation: 'scenario', pronunciation: 'chǎng jǐng' },
          { word: '交流', translation: 'communication/exchange', pronunciation: 'jiāo liú' },
          { word: '讨论', translation: 'to discuss', pronunciation: 'tǎo lùn' },
          { word: '表达', translation: 'to express', pronunciation: 'biǎo dá' },
          { word: '观点', translation: 'viewpoint/opinion', pronunciation: 'guān diǎn' },
          { word: '流利', translation: 'fluent', pronunciation: 'liú lì' },
          { word: '自然', translation: 'natural', pronunciation: 'zì rán' },
          { word: '应用', translation: 'to apply', pronunciation: 'yìng yòng' }
        ],
        grammarPoints: [
          'Review of all previous grammar structures',
          'Complex sentence formation',
          'Combining multiple grammar points',
          'Practical application of learned patterns',
          'Register variation (formal vs. informal language)'
        ],
        culturalNote: "Sports conversations in China reflect broader cultural values and social dynamics. Discussing national team performance, especially in events like the Olympics, often evokes strong patriotic sentiments. Sports talk serves as an important social bonding mechanism, particularly among men, though women's participation in sports discussions is increasing. When discussing exercise habits, Chinese people often emphasize health benefits rather than appearance goals, reflecting traditional wellness philosophies. Understanding these cultural nuances helps create more authentic and meaningful sports-related conversations in Chinese contexts.",
        dialogue: [
          { speaker: '场景一：讨论运动习惯 (Scene 1: Discussing Exercise Habits)', text: '', translation: '' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '你平时喜欢做什么运动？', translation: 'What kind of exercise do you usually like to do?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我每周去健身房三次，主要做力量训练和有氧运动。你呢？', translation: 'I go to the gym three times a week, mainly doing strength training and aerobic exercise. How about you?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我比较喜欢户外运动，经常跑步和骑自行车。我觉得在户外锻炼比在健身房更有趣。', translation: 'I prefer outdoor activities, often running and cycling. I think exercising outdoors is more interesting than in the gym.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '确实，户外运动可以呼吸新鲜空气。不过冬天太冷，我就会选择去健身房。', translation: 'Indeed, outdoor exercise allows you to breathe fresh air. But in winter when it\'s too cold, I choose to go to the gym.' },
          { speaker: '场景二：观看体育比赛 (Scene 2: Watching Sports Competitions)', text: '', translation: '' },
          { speaker: '张明 (Zhāng Míng)', text: '昨天的篮球比赛你看了吗？太精彩了！', translation: 'Did you watch the basketball game yesterday? It was so exciting!' },
          { speaker: '王芳 (Wáng Fāng)', text: '看了！最后时刻那个三分球太关键了。你支持哪个队？', translation: 'Yes! That three-pointer in the final moment was so crucial. Which team do you support?' },
          { speaker: '张明 (Zhāng Míng)', text: '我支持北京队，因为我是北京人。你呢？', translation: 'I support the Beijing team because I\'m from Beijing. How about you?' },
          { speaker: '王芳 (Wáng Fāng)', text: '我没有特别支持的队，我只是喜欢看精彩的比赛。下周的总决赛你会看吗？', translation: 'I don\'t support any particular team. I just enjoy watching exciting games. Will you watch the finals next week?' },
          { speaker: '张明 (Zhāng Míng)', text: '当然会看！我已经约了朋友一起去体育酒吧看比赛。你要一起来吗？', translation: 'Of course! I\'ve already arranged to watch the game with friends at a sports bar. Would you like to join us?' },
          { speaker: '场景三：学习太极拳 (Scene 3: Learning Tai Chi)', text: '', translation: '' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '李老师，我想学太极拳。太极拳难学吗？', translation: 'Teacher Li, I want to learn tai chi. Is tai chi difficult to learn?' },
          { speaker: '李老师 (Lǐ lǎoshī)', text: '太极拳的基本动作不难，但要掌握精髓需要长时间的练习。你为什么想学太极拳？', translation: 'The basic movements of tai chi aren\'t difficult, but mastering its essence requires long-term practice. Why do you want to learn tai chi?' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '我想了解中国文化，也想通过太极拳放松身心，改善健康。', translation: 'I want to understand Chinese culture and also relax my body and mind through tai chi to improve my health.' },
          { speaker: '李老师 (Lǐ lǎoshī)', text: '这是很好的理由。太极拳不仅是运动，也是中国哲学的体现。我们可以从最基础的太极拳二十四式开始学习。', translation: 'That\'s a good reason. Tai chi is not only exercise but also an embodiment of Chinese philosophy. We can start learning from the most basic 24-form tai chi.' }
        ],
        exercises: [
          {
            id: 'zh-ex19-6-1',
            type: 'multipleChoice',
            question: 'In Scene 1, why does Xiao Wang choose to go to the gym in winter?',
            options: ['因为户外太热', '因为健身房有更多设备', '因为冬天太冷', '因为朋友都去健身房'],
            correctAnswer: '因为冬天太冷',
            explanation: 'Xiao Wang says 不过冬天太冷，我就会选择去健身房 (But in winter when it\'s too cold, I choose to go to the gym).'
          },
          {
            id: 'zh-ex19-6-2',
            type: 'ordering',
            question: 'Put these tai chi learning steps in the correct sequence based on the dialogue',
            items: ['掌握精髓', '理解中国哲学', '学习基本动作', '从二十四式开始'],
            correctOrder: ['从二十四式开始', '学习基本动作', '理解中国哲学', '掌握精髓'],
            correctAnswer: '从二十四式开始 学习基本动作 理解中国哲学 掌握精髓',
            explanation: 'Based on the dialogue, the learning progression is: start with 24-form → learn basic movements → understand Chinese philosophy → master the essence'
          },
          {
            id: 'zh-ex19-6-3',
            type: 'translation',
            question: 'Translate this complex sentence to Chinese: "Although I enjoy watching basketball games, I prefer playing soccer because it gives me more exercise"',
            sourceText: 'Although I enjoy watching basketball games, I prefer playing soccer because it gives me more exercise',
            targetLanguage: 'zh',
            correctAnswer: '虽然我喜欢看篮球比赛，但我更喜欢踢足球，因为它能给我更多锻炼',
            hints: ['Use 虽然...但... for "although...but..."', '更喜欢 means "prefer"', '因为 means "because"'],
            explanation: 'This sentence combines the structures 虽然...但... and 因为 to express preference with reasoning'
          },
          {
            id: 'zh-ex19-6-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "I go to the gym three times a week to do strength training, and on weekends I often play basketball with friends"',
            correctAnswer: '我每周去健身房三次做力量训练，周末经常和朋友一起打篮球',
            explanation: 'This sentence describes a complete exercise routine combining gym workouts and social sports activities'
          },
          {
            id: 'zh-ex19-6-5',
            type: 'writing',
            question: 'Write a dialogue between two friends discussing their favorite sports, exercise habits, and a sports competition they recently watched',
            correctAnswer: 'A: 你最近在锻炼身体吗？\nB: 是的，我每周跑步三次，每次大约五公里。你呢？\nA: 我喜欢打羽毛球，每周末都去体育馆打两个小时。我觉得羽毛球比跑步有趣多了。\nB: 但是跑步可以在任何地方进行，很方便。对了，你看了上周的世界杯比赛吗？\nA: 看了！中国队表现得很好，虽然没有赢，但是进步很大。\nB: 是啊，我特别喜欢那个新前锋，他的技术真不错。下次比赛我们一起看吧？\nA: 好啊！我们可以约几个朋友，一起去体育酒吧看。',
            explanation: 'Excellent! You\'ve created a natural dialogue that incorporates exercise habits, sports preferences, and discussion of a sports competition, with appropriate vocabulary and grammar structures.'
          }
        ]
      }
    ]
  };
  
  export { chapterNineteen, type Chapter, type Exercise, type Lesson };
