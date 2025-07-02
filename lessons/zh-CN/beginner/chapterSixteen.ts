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
  
  const chapterSixteen: Chapter = {
    id: 'zh-beginner-16',
    title: '生日聚会 Birthday Party',
    description: 'Master vocabulary and expressions for celebrating birthdays and participating in social gatherings',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 180, // 3 hours total
    difficulty: 'A1',
    culturalTheme: 'Chinese Celebration Customs and Social Gatherings',
    objectives: [
      'Learn essential birthday and celebration vocabulary',
      'Master inviting friends to social events',
      'Understand gift-giving customs and etiquette',
      'Navigate party planning and organization',
      'Appreciate Chinese birthday traditions and zodiac significance'
    ],
    totalXP: 1200,
    lessons: [
      {
        id: 'zh-16-1',
        title: '生日词汇与表达 Birthday Vocabulary and Expressions',
        description: 'Learn essential terms for birthday celebrations and well-wishes',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！Birthdays are important celebrations in cultures around the world, including China. Today we'll learn essential vocabulary and expressions for birthday celebrations. From birthday wishes to party terminology, you'll master the language needed to participate in these joyful occasions!",
        keyPoints: [
          'Birthday celebration terminology',
          'Birthday wishes and congratulatory expressions',
          'Age-related vocabulary',
          'Birthday party elements',
          'Cultural aspects of birthdays in China'
        ],
        vocabulary: [
          { word: '生日', translation: 'birthday', pronunciation: 'shēng rì' },
          { word: '生日快乐', translation: 'happy birthday', pronunciation: 'shēng rì kuài lè' },
          { word: '祝', translation: 'to wish', pronunciation: 'zhù' },
          { word: '祝你', translation: 'wish you', pronunciation: 'zhù nǐ' },
          { word: '年龄', translation: 'age', pronunciation: 'nián líng' },
          { word: '岁', translation: 'years old (age)', pronunciation: 'suì' },
          { word: '蛋糕', translation: 'cake', pronunciation: 'dàn gāo' },
          { word: '生日蛋糕', translation: 'birthday cake', pronunciation: 'shēng rì dàn gāo' },
          { word: '蜡烛', translation: 'candle', pronunciation: 'là zhú' },
          { word: '吹蜡烛', translation: 'to blow out candles', pronunciation: 'chuī là zhú' },
          { word: '生日礼物', translation: 'birthday gift', pronunciation: 'shēng rì lǐ wù' },
          { word: '生日派对', translation: 'birthday party', pronunciation: 'shēng rì pài duì' },
          { word: '生日歌', translation: 'birthday song', pronunciation: 'shēng rì gē' },
          { word: '祝福', translation: 'blessing/well-wishes', pronunciation: 'zhù fú' },
          { word: '庆祝', translation: 'to celebrate', pronunciation: 'qìng zhù' },
          { word: '许愿', translation: 'to make a wish', pronunciation: 'xǔ yuàn' },
          { word: '生肖', translation: 'zodiac sign', pronunciation: 'shēng xiào' },
          { word: '农历生日', translation: 'lunar calendar birthday', pronunciation: 'nóng lì shēng rì' }
        ],
        grammarPoints: [
          'The structure 祝你 (zhù nǐ) + noun/verb phrase for well-wishes',
          'The structure 岁 (suì) for expressing age',
          'The particle 了 (le) for completed actions in celebrations',
          'The structure 希望你 (xī wàng nǐ) for expressing hopes and wishes',
          'The structure 越来越 (yuè lái yuè) in birthday wishes'
        ],
        culturalNote: "Birthday celebrations in China blend traditional customs with modern practices. Traditionally, birthdays weren't emphasized for most people, with the exception of children's first birthday and elders' significant birthdays (like 60th, 70th, etc.). The most important birthday was considered to be one's 60th, marking a complete zodiac cycle. In traditional culture, longevity noodles (长寿面, cháng shòu miàn) are served on birthdays, and their length symbolizes a long life. Modern Chinese birthday celebrations, especially for younger generations, often include Western elements like cakes with candles, birthday songs, and gift-giving. Many Chinese people celebrate both their lunar calendar birthday (农历生日, nóng lì shēng rì) and their solar calendar birthday (公历生日, gōng lì shēng rì). Red eggs (红鸡蛋, hóng jī dàn) are a traditional birthday symbol, especially for children's birthdays.",
        dialogue: [
          { speaker: '小李 (Xiǎo Lǐ)', text: '明天是小王的生日，我们应该准备什么？', translation: 'Tomorrow is Xiao Wang\'s birthday. What should we prepare?' },
          { speaker: '小张 (Xiǎo Zhāng)', text: '我们可以买个蛋糕，唱生日歌，还有准备一些小礼物。', translation: 'We can buy a cake, sing the birthday song, and prepare some small gifts.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '好主意！小王今年多大了？', translation: 'Good idea! How old is Xiao Wang this year?' },
          { speaker: '小张 (Xiǎo Zhāng)', text: '他今年二十五岁了，属鸡。', translation: 'He\'s 25 years old this year, born in the Year of the Rooster.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我们应该怎么祝福他？', translation: 'How should we wish him?' },
          { speaker: '小张 (Xiǎo Zhāng)', text: '可以说"祝你生日快乐，心想事成"。', translation: 'We can say "Happy birthday, may all your wishes come true."' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '在中国，生日有什么特别的传统吗？', translation: 'Are there any special birthday traditions in China?' },
          { speaker: '小张 (Xiǎo Zhāng)', text: '有的。中国人过生日通常吃长寿面，象征长寿。现在也流行吹蜡烛、切蛋糕，和西方差不多。', translation: 'Yes. Chinese people usually eat longevity noodles on birthdays, symbolizing long life. Nowadays, blowing out candles and cutting cake are also popular, similar to Western customs.' }
        ],
        exercises: [
          {
            id: 'zh-ex16-1-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how old is Xiao Wang?',
            options: ['二十三岁', '二十四岁', '二十五岁', '二十六岁'],
            correctAnswer: '二十五岁',
            explanation: 'Xiao Zhang says 他今年二十五岁了 (He\'s 25 years old this year).'
          },
          {
            id: 'zh-ex16-1-2',
            type: 'matching',
            question: 'Match the Chinese birthday terms with their English meanings',
            pairs: [
              { left: '生日快乐', right: 'happy birthday' },
              { left: '蛋糕', right: 'cake' },
              { left: '蜡烛', right: 'candle' },
              { left: '生肖', right: 'zodiac sign' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex16-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "Happy birthday, may all your wishes come true"',
            sourceText: 'Happy birthday, may all your wishes come true',
            targetLanguage: 'zh',
            correctAnswer: '祝你生日快乐，心想事成',
            hints: ['Use 祝你 for "wish you"', '心想事成 means "may all your wishes come true"'],
            explanation: '祝你生日快乐，心想事成 is a common birthday wish in Chinese'
          },
          {
            id: 'zh-ex16-1-4',
            type: 'speaking',
            question: 'Practice saying: "I\'m 24 years old this year, born in the Year of the Dragon"',
            correctAnswer: '我今年二十四岁，属龙',
            explanation: 'This sentence states your age and Chinese zodiac sign'
          },
          {
            id: 'zh-ex16-1-5',
            type: 'fillBlank',
            question: 'Complete: "中国人过生日通常吃_____，象征_____。" (Chinese people usually eat longevity noodles on birthdays, symbolizing long life.)',
            options: ['长寿面', '蛋糕', '长寿', '快乐'],
            correctAnswer: ['长寿面', '长寿'],
            explanation: '长寿面 (cháng shòu miàn) means "longevity noodles" and 长寿 (cháng shòu) means "long life"'
          }
        ]
      },
      {
        id: 'zh-16-2',
        title: '邀请朋友 Inviting Friends',
        description: 'Learn to invite friends to birthday celebrations and social events',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "很好！Inviting friends to celebrations is an important social skill. Today we'll learn how to extend invitations, respond to invitations, and discuss event details in Chinese. You'll master the polite expressions and specific language needed to organize social gatherings and ensure everyone has the information they need!",
        keyPoints: [
          'Invitation phrases and expressions',
          'Specifying event details (time, place, etc.)',
          'Accepting and declining invitations politely',
          'Following up on invitations',
          'Cultural aspects of Chinese social invitations'
        ],
        vocabulary: [
          { word: '邀请', translation: 'to invite', pronunciation: 'yāo qǐng' },
          { word: '请柬', translation: 'invitation card', pronunciation: 'qǐng jiǎn' },
          { word: '参加', translation: 'to attend/participate', pronunciation: 'cān jiā' },
          { word: '聚会', translation: 'gathering/party', pronunciation: 'jù huì' },
          { word: '派对', translation: 'party', pronunciation: 'pài duì' },
          { word: '时间', translation: 'time', pronunciation: 'shí jiān' },
          { word: '地点', translation: 'location/venue', pronunciation: 'dì diǎn' },
          { word: '地址', translation: 'address', pronunciation: 'dì zhǐ' },
          { word: '日期', translation: 'date', pronunciation: 'rì qī' },
          { word: '接受邀请', translation: 'to accept an invitation', pronunciation: 'jiē shòu yāo qǐng' },
          { word: '拒绝邀请', translation: 'to decline an invitation', pronunciation: 'jù jué yāo qǐng' },
          { word: '有空', translation: 'to be free/available', pronunciation: 'yǒu kòng' },
          { word: '没空', translation: 'to be busy/unavailable', pronunciation: 'méi kòng' },
          { word: '确认', translation: 'to confirm', pronunciation: 'què rèn' },
          { word: '回复', translation: 'to reply', pronunciation: 'huí fù' },
          { word: '请务必参加', translation: 'please be sure to attend', pronunciation: 'qǐng wù bì cān jiā' }
        ],
        grammarPoints: [
          'The structure 请你 (qǐng nǐ) + verb for invitations',
          'The structure 可以...吗？(kě yǐ...ma?) for asking permission or availability',
          'The structure 什么时候 (shén me shí hou) for asking about time',
          'The structure 在哪里 (zài nǎ lǐ) for asking about location',
          'The structure 如果...就... (rú guǒ...jiù...) for conditional responses to invitations'
        ],
        culturalNote: "Invitations in Chinese culture often follow certain patterns that reflect values of politeness and consideration. When inviting someone, it's common to emphasize how much you value their presence and to be somewhat insistent if they initially decline (as a polite refusal might be expected). Chinese invitations typically include specific information about time and place, and it's considered polite to confirm attendance in advance. For important events like weddings or significant birthdays, formal invitation cards are still commonly used despite the prevalence of digital communication. When declining an invitation in Chinese culture, it's customary to provide a reason rather than simply saying no, which could be perceived as rude. Group invitations are common, especially through WeChat groups, where event details can be shared and discussed collectively.",
        dialogue: [
          { speaker: '小李 (Xiǎo Lǐ)', text: '这周六是我的生日，我请你来参加我的生日聚会，好吗？', translation: 'This Saturday is my birthday. I\'d like to invite you to my birthday party, okay?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '太好了！几点开始？', translation: 'Great! What time does it start?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '晚上六点，在我家。', translation: 'At 6 PM, at my home.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我应该带什么礼物？', translation: 'What gift should I bring?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '不用带礼物，你来就是最好的礼物。', translation: 'No need to bring a gift, your presence is the best gift.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '那我带一瓶红酒吧。对了，你还邀请了谁？', translation: 'Then I\'ll bring a bottle of red wine. By the way, who else have you invited?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我邀请了小张、小陈和小林。你认识他们吗？', translation: 'I\'ve invited Xiao Zhang, Xiao Chen, and Xiao Lin. Do you know them?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我认识小张和小陈，但不认识小林。', translation: 'I know Xiao Zhang and Xiao Chen, but not Xiao Lin.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '没关系，你们可以在聚会上认识。你能确认一下是否参加吗？', translation: 'That\'s okay, you can meet at the party. Can you confirm whether you\'ll attend?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我一定参加。需要我提前去帮忙吗？', translation: 'I\'ll definitely attend. Do you need me to come early to help?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '如果你能提前半小时来帮我准备，那就太好了。', translation: 'If you could come half an hour early to help me prepare, that would be great.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '没问题，我五点半到。', translation: 'No problem, I\'ll arrive at 5:30.' }
        ],
        exercises: [
          {
            id: 'zh-ex16-2-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what time does the birthday party start?',
            options: ['五点', '五点半', '六点', '六点半'],
            correctAnswer: '六点',
            explanation: 'Xiao Li says 晚上六点 (At 6 PM).'
          },
          {
            id: 'zh-ex16-2-2',
            type: 'matching',
            question: 'Match the Chinese invitation terms with their English meanings',
            pairs: [
              { left: '邀请', right: 'to invite' },
              { left: '参加', right: 'to attend' },
              { left: '确认', right: 'to confirm' },
              { left: '地点', right: 'location/venue' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex16-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "I\'d like to invite you to my birthday party this Sunday"',
            sourceText: 'I\'d like to invite you to my birthday party this Sunday',
            targetLanguage: 'zh',
            correctAnswer: '我想邀请你参加这个星期天的生日聚会',
            hints: ['Use 邀请 for "invite"', '参加 means "attend"', '星期天 means "Sunday"'],
            explanation: '我想邀请你参加这个星期天的生日聚会 correctly expresses an invitation to a specific event'
          },
          {
            id: 'zh-ex16-2-4',
            type: 'speaking',
            question: 'Practice saying: "I\'m sorry, I can\'t attend your party because I have other plans"',
            correctAnswer: '对不起，我不能参加你的聚会，因为我有其他安排',
            explanation: 'This sentence politely declines an invitation while providing a reason'
          },
          {
            id: 'zh-ex16-2-5',
            type: 'fillBlank',
            question: 'Complete: "你能_____一下是否_____吗？" (Can you confirm whether you\'ll attend?)',
            options: ['确认', '回复', '参加', '邀请'],
            correctAnswer: ['确认', '参加'],
            explanation: '确认 (què rèn) means "confirm" and 参加 (cān jiā) means "attend"'
          }
        ]
      },
      {
        id: 'zh-16-3',
        title: '礼物和祝福 Gifts and Well-wishes',
        description: 'Learn about gift-giving customs and birthday wishes in Chinese culture',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！Gift-giving is an important aspect of celebrations in Chinese culture. Today we'll explore appropriate birthday gifts, gift-giving etiquette, and how to express meaningful well-wishes. You'll learn to navigate this important cultural practice with confidence and show your care through thoughtful gifts and words!",
        keyPoints: [
          'Gift-giving customs and etiquette',
          'Appropriate and inappropriate gifts',
          'Expressing well-wishes and congratulations',
          'Receiving gifts graciously',
          'Cultural significance of different gifts'
        ],
        vocabulary: [
          { word: '礼物', translation: 'gift', pronunciation: 'lǐ wù' },
          { word: '送礼物', translation: 'to give gifts', pronunciation: 'sòng lǐ wù' },
          { word: '收礼物', translation: 'to receive gifts', pronunciation: 'shōu lǐ wù' },
          { word: '祝福', translation: 'well-wishes/blessing', pronunciation: 'zhù fú' },
          { word: '祝贺', translation: 'to congratulate', pronunciation: 'zhù hè' },
          { word: '贺卡', translation: 'greeting card', pronunciation: 'hè kǎ' },
          { word: '包装', translation: 'wrapping/packaging', pronunciation: 'bāo zhuāng' },
          { word: '礼品', translation: 'present/gift item', pronunciation: 'lǐ pǐn' },
          { word: '红包', translation: 'red envelope (with money)', pronunciation: 'hóng bāo' },
          { word: '心意', translation: 'good intentions', pronunciation: 'xīn yì' },
          { word: '感谢', translation: 'to thank', pronunciation: 'gǎn xiè' },
          { word: '喜欢', translation: 'to like', pronunciation: 'xǐ huan' },
          { word: '合适', translation: 'suitable/appropriate', pronunciation: 'hé shì' },
          { word: '不合适', translation: 'unsuitable/inappropriate', pronunciation: 'bù hé shì' },
          { word: '价值', translation: 'value', pronunciation: 'jià zhí' },
          { word: '意义', translation: 'meaning/significance', pronunciation: 'yì yì' },
          { word: '健康', translation: 'health', pronunciation: 'jiàn kāng' },
          { word: '幸福', translation: 'happiness', pronunciation: 'xìng fú' },
          { word: '成功', translation: 'success', pronunciation: 'chéng gōng' }
        ],
        grammarPoints: [
          'The structure 祝你 (zhù nǐ) + noun for well-wishes',
          'The structure 送 (sòng) + person + gift for giving',
          'The structure 收到 (shōu dào) for receiving',
          'The structure 希望你 (xī wàng nǐ) for expressing hopes',
          'The structure 越来越 (yuè lái yuè) in well-wishes'
        ],
        culturalNote: "Gift-giving in Chinese culture follows certain customs that reflect values of respect and thoughtfulness. The presentation of gifts is almost as important as the gift itself - gifts should be nicely wrapped, preferably in red or other bright colors (avoid white, which is associated with funerals). When giving a gift, it's customary to present it with both hands as a sign of respect. Chinese recipients often decline a gift several times before accepting it (a show of modesty), and they may not open it immediately in front of the giver. Certain gifts are considered inappropriate due to cultural associations - clocks (associated with death), sharp objects (suggesting cutting off a relationship), or handkerchiefs (associated with saying goodbye or crying). Money in red envelopes (红包, hóng bāo) is a common and appreciated gift, especially for children and during celebrations. The amount often includes the number 8 (associated with prosperity) and avoids the number 4 (associated with death due to similar pronunciation).",
        dialogue: [
          { speaker: '小李 (Xiǎo Lǐ)', text: '这周六是小王的生日，我们应该送他什么礼物？', translation: 'This Saturday is Xiao Wang\'s birthday. What gift should we give him?' },
          { speaker: '小张 (Xiǎo Zhāng)', text: '我知道他喜欢读书，我们可以送他一本好书。', translation: 'I know he likes reading. We could give him a good book.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '好主意。你知道他喜欢什么类型的书吗？', translation: 'Good idea. Do you know what type of books he likes?' },
          { speaker: '小张 (Xiǎo Zhāng)', text: '他喜欢历史书和科技书。对了，送礼物有什么讲究吗？', translation: 'He likes history books and technology books. By the way, are there any customs for gift-giving?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '在中国，礼物最好用红色包装，因为红色象征好运。送礼物时要用双手。', translation: 'In China, it\'s best to wrap gifts in red, as red symbolizes good luck. Use both hands when giving gifts.' },
          { speaker: '小张 (Xiǎo Zhāng)', text: '明白了。我们还应该准备贺卡吗？', translation: 'I understand. Should we also prepare a greeting card?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '可以啊。在贺卡上，我们可以写"祝你生日快乐，心想事成"。', translation: 'Yes, we can. On the card, we can write "Happy birthday, may all your wishes come true."' },
          { speaker: '小张 (Xiǎo Zhāng)', text: '还有其他常见的生日祝福语吗？', translation: 'Are there other common birthday wishes?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '有很多，比如"祝你健康长寿，万事如意"，或者"祝你越来越年轻，越来越美丽"。', translation: 'There are many, such as "Wish you health and longevity, may everything go as you wish," or "Wish you to become younger and more beautiful."' },
          { speaker: '小张 (Xiǎo Zhāng)', text: '太好了！我们一起去买礼物和贺卡吧。', translation: 'Great! Let\'s go buy the gift and card together.' }
        ],
        exercises: [
          {
            id: 'zh-ex16-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what gift do they decide to give Xiao Wang?',
            options: ['红包', '衣服', '书', '手表'],
            correctAnswer: '书',
            explanation: 'They decide to give Xiao Wang a book because he likes reading.'
          },
          {
            id: 'zh-ex16-3-2',
            type: 'matching',
            question: 'Match the Chinese gift-giving terms with their English meanings',
            pairs: [
              { left: '礼物', right: 'gift' },
              { left: '送礼物', right: 'to give gifts' },
              { left: '包装', right: 'wrapping' },
              { left: '贺卡', right: 'greeting card' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex16-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "Happy birthday, may all your wishes come true"',
            sourceText: 'Happy birthday, may all your wishes come true',
            targetLanguage: 'zh',
            correctAnswer: '祝你生日快乐，心想事成',
            hints: ['Use 祝你 for "wish you"', '心想事成 means "may all your wishes come true"'],
            explanation: '祝你生日快乐，心想事成 is a common birthday wish in Chinese'
          },
          {
            id: 'zh-ex16-3-4',
            type: 'speaking',
            question: 'Practice saying: "I wish you health, happiness, and success"',
            correctAnswer: '祝你健康、幸福、成功',
            explanation: 'This is a common well-wish that can be used for birthdays and other celebrations'
          },
          {
            id: 'zh-ex16-3-5',
            type: 'fillBlank',
            question: 'Complete: "在中国，礼物最好用_____包装，因为_____象征好运。" (In China, it\'s best to wrap gifts in red, as red symbolizes good luck.)',
            options: ['红色', '蓝色', '红色', '黑色'],
            correctAnswer: ['红色', '红色'],
            explanation: '红色 (hóng sè) means "red" and is considered lucky in Chinese culture'
          }
        ]
      },
      {
        id: 'zh-16-4',
        title: '生日派对活动 Birthday Party Activities',
        description: 'Learn vocabulary for common birthday party activities and games',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 270,
        aiIntroduction: "很棒！Birthday parties involve various fun activities and games. Today we'll explore vocabulary for common birthday party activities, learn how to participate in these events, and understand how to describe what's happening. You'll be ready to fully engage in Chinese birthday celebrations and contribute to the festive atmosphere!",
        keyPoints: [
          'Birthday party activity vocabulary',
          'Game and entertainment terminology',
          'Participation and interaction phrases',
          'Food and drink at celebrations',
          'Party atmosphere descriptions'
        ],
        vocabulary: [
          { word: '活动', translation: 'activity', pronunciation: 'huó dòng' },
          { word: '游戏', translation: 'game', pronunciation: 'yóu xì' },
          { word: '玩游戏', translation: 'to play games', pronunciation: 'wán yóu xì' },
          { word: '唱歌', translation: 'to sing', pronunciation: 'chàng gē' },
          { word: '跳舞', translation: 'to dance', pronunciation: 'tiào wǔ' },
          { word: '拍照', translation: 'to take photos', pronunciation: 'pāi zhào' },
          { word: '合影', translation: 'group photo', pronunciation: 'hé yǐng' },
          { word: '开派对', translation: 'to have a party', pronunciation: 'kāi pài duì' },
          { word: '吃蛋糕', translation: 'to eat cake', pronunciation: 'chī dàn gāo' },
          { word: '切蛋糕', translation: 'to cut the cake', pronunciation: 'qiē dàn gāo' },
          { word: '分享', translation: 'to share', pronunciation: 'fēn xiǎng' },
          { word: '庆祝活动', translation: 'celebration activity', pronunciation: 'qìng zhù huó dòng' },
          { word: '猜谜语', translation: 'to guess riddles', pronunciation: 'cāi mí yǔ' },
          { word: '抽奖', translation: 'to draw prizes/lottery', pronunciation: 'chōu jiǎng' },
          { word: '送祝福', translation: 'to give blessings', pronunciation: 'sòng zhù fú' },
          { word: '表演', translation: 'performance', pronunciation: 'biǎo yǎn' },
          { word: '气氛', translation: 'atmosphere', pronunciation: 'qì fēn' },
          { word: '热闹', translation: 'lively/bustling', pronunciation: 'rè nao' }
        ],
        grammarPoints: [
          'The structure 一起 (yì qǐ) + verb for group activities',
          'The structure 正在 (zhèng zài) for ongoing activities',
          'The structure 玩得开心 (wán de kāi xīn) for "have fun"',
          'The structure 让我们 (ràng wǒ men) for "let\'s..."',
          'The structure 又...又... (yòu...yòu...) for describing multiple characteristics'
        ],
        culturalNote: "Birthday parties in modern China, especially among younger generations, often blend Western and Chinese elements. Traditional Chinese birthday celebrations were more family-focused, while contemporary parties might include friends and colleagues. Chinese birthday parties often emphasize food more than activities, with elaborate meals being central to the celebration. Games at Chinese parties might include traditional elements like riddles or modern party games adapted from Western culture. Karaoke (KTV) is an extremely popular birthday activity, especially for young adults. The atmosphere at Chinese celebrations tends to be lively and somewhat louder than Western parties, with multiple conversations happening simultaneously. Photo-taking is an essential part of Chinese celebrations, with group photos and individual photos with the birthday person being important mementos. Social media sharing of birthday celebrations has become increasingly important, with many young Chinese creating elaborate photo opportunities at their parties.",
        dialogue: [
          { speaker: '小王 (Xiǎo Wáng)', text: '欢迎大家来参加我的生日派对！', translation: 'Welcome everyone to my birthday party!' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '生日快乐！我们应该先做什么？', translation: 'Happy birthday! What should we do first?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '谢谢！我们先拍个合影吧，然后玩一些游戏。', translation: 'Thank you! Let\'s take a group photo first, then play some games.' },
          { speaker: '小张 (Xiǎo Zhāng)', text: '好主意！大家站在一起，我来拍照。', translation: 'Good idea! Everyone stand together, I\'ll take the photo.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '拍完照后，我们玩什么游戏？', translation: 'After taking photos, what games will we play?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我准备了几个有趣的游戏，比如猜谜语和抽奖。获胜的人有小礼物。', translation: 'I\'ve prepared several fun games, such as riddles and a prize draw. Winners will get small gifts.' },
          { speaker: '小陈 (Xiǎo Chén)', text: '太好了！什么时候切蛋糕？我已经等不及了。', translation: 'Great! When will we cut the cake? I can\'t wait.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我们先玩游戏，然后唱生日歌，最后切蛋糕。', translation: 'We\'ll play games first, then sing the birthday song, and finally cut the cake.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '这个派对真热闹，气氛很好！', translation: 'This party is really lively, the atmosphere is great!' },
          { speaker: '小王 (Xiǎo Wáng)', text: '谢谢大家来参加，有你们在，我很开心！', translation: 'Thank you all for coming. I\'m very happy with all of you here!' }
        ],
        exercises: [
          {
            id: 'zh-ex16-4-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what will they do after singing the birthday song?',
            options: ['拍照', '玩游戏', '切蛋糕', '送礼物'],
            correctAnswer: '切蛋糕',
            explanation: 'Xiao Wang says 我们先玩游戏，然后唱生日歌，最后切蛋糕 (We\'ll play games first, then sing the birthday song, and finally cut the cake).'
          },
          {
            id: 'zh-ex16-4-2',
            type: 'matching',
            question: 'Match the Chinese party activity terms with their English meanings',
            pairs: [
              { left: '拍照', right: 'to take photos' },
              { left: '玩游戏', right: 'to play games' },
              { left: '切蛋糕', right: 'to cut the cake' },
              { left: '抽奖', right: 'to draw prizes' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex16-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "Let\'s take a group photo together"',
            sourceText: 'Let\'s take a group photo together',
            targetLanguage: 'zh',
            correctAnswer: '我们一起拍个合影吧',
            hints: ['Use 一起 for "together"', '合影 means "group photo"'],
            explanation: '我们一起拍个合影吧 uses the structure 一起 + verb and adds 吧 to make a suggestion'
          },
          {
            id: 'zh-ex16-4-4',
            type: 'speaking',
            question: 'Practice saying: "This party is very lively and the atmosphere is great"',
            correctAnswer: '这个派对很热闹，气氛很好',
            explanation: 'This sentence describes the atmosphere of a party using appropriate adjectives'
          },
          {
            id: 'zh-ex16-4-5',
            type: 'ordering',
            question: 'Put these birthday party activities in the order mentioned in the dialogue',
            items: ['切蛋糕', '拍合影', '唱生日歌', '玩游戏'],
            correctOrder: ['拍合影', '玩游戏', '唱生日歌', '切蛋糕'],
            correctAnswer: '拍合影 玩游戏 唱生日歌 切蛋糕',
            explanation: 'The order mentioned in the dialogue is: take a group photo → play games → sing the birthday song → cut the cake'
          }
        ]
      },
      {
        id: 'zh-16-5',
        title: '中国生日传统 Chinese Birthday Traditions',
        description: 'Explore traditional and modern Chinese birthday customs',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "太棒了！Chinese birthday traditions blend ancient customs with modern practices. Today we'll explore the rich cultural heritage of Chinese birthday celebrations, from traditional longevity noodles to the significance of certain birthdays. You'll gain insights into how Chinese culture views aging, longevity, and the celebration of life milestones!",
        keyPoints: [
          'Traditional Chinese birthday customs',
          'Modern birthday celebration practices',
          'Significant birthdays in Chinese culture',
          'Chinese zodiac and birth year significance',
          'Regional variations in birthday traditions'
        ],
        vocabulary: [
          { word: '传统', translation: 'tradition', pronunciation: 'chuán tǒng' },
          { word: '习俗', translation: 'custom', pronunciation: 'xí sú' },
          { word: '长寿面', translation: 'longevity noodles', pronunciation: 'cháng shòu miàn' },
          { word: '寿桃', translation: 'longevity peach buns', pronunciation: 'shòu táo' },
          { word: '寿宴', translation: 'birthday banquet', pronunciation: 'shòu yàn' },
          { word: '祝寿', translation: 'to wish longevity', pronunciation: 'zhù shòu' },
          { word: '贺寿', translation: 'to congratulate on birthday', pronunciation: 'hè shòu' },
          { word: '生辰', translation: 'birth date (formal)', pronunciation: 'shēng chén' },
          { word: '华诞', translation: 'birthday (formal)', pronunciation: 'huá dàn' },
          { word: '满月', translation: 'one-month birthday', pronunciation: 'mǎn yuè' },
          { word: '百日', translation: 'hundred-day celebration', pronunciation: 'bǎi rì' },
          { word: '周岁', translation: 'first birthday', pronunciation: 'zhōu suì' },
          { word: '六十大寿', translation: '60th birthday', pronunciation: 'liù shí dà shòu' },
          { word: '生肖', translation: 'zodiac sign', pronunciation: 'shēng xiào' },
          { word: '本命年', translation: 'zodiac year of birth', pronunciation: 'běn mìng nián' },
          { word: '阴历', translation: 'lunar calendar', pronunciation: 'yīn lì' },
          { word: '阳历', translation: 'solar calendar', pronunciation: 'yáng lì' },
          { word: '红鸡蛋', translation: 'red eggs (for birthday)', pronunciation: 'hóng jī dàn' }
        ],
        grammarPoints: [
          'The structure 据说 (jù shuō) for "it is said that"',
          'The structure 表示 (biǎo shì) for "to represent/symbolize"',
          'The structure 不仅...而且... (bù jǐn...ér qiě...) for "not only...but also..."',
          'The structure 随着...越来越... (suí zhe...yuè lái yuè...) for changes over time',
          'The structure 虽然...但是... (suī rán...dàn shì...) for contrasting traditional and modern practices'
        ],
        culturalNote: "Chinese birthday traditions are deeply rooted in cultural beliefs about longevity and good fortune. The most significant traditional birthdays are the first birthday (周岁, zhōu suì), when a child's future might be predicted through a ceremony called 抓周 (zhuā zhōu), and the 60th birthday, which marks a complete cycle of the Chinese zodiac and five elements. Other important birthdays include the 70th, 80th, and 90th. Traditionally, Chinese people celebrate birthdays according to the lunar calendar, though many now observe both lunar and solar calendar birthdays. Red is the dominant color in birthday celebrations, symbolizing good luck and happiness. Longevity symbols are common in traditional celebrations, including peaches (寿桃, shòu táo), cranes, and pine trees. The character for longevity (寿, shòu) often appears in decorations. In some regions, people avoid celebrating certain birthdays that are considered inauspicious, particularly for women. Modern Chinese birthday celebrations increasingly incorporate Western elements like cakes and candles, especially among younger generations.",
        dialogue: [
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '中国人过生日有什么特别的传统吗？', translation: 'Do Chinese people have any special birthday traditions?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '有很多。传统上，中国人过生日会吃长寿面，象征长寿。', translation: 'There are many. Traditionally, Chinese people eat longevity noodles on birthdays, symbolizing long life.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '有没有特别重要的生日？', translation: 'Are there any particularly important birthdays?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '在中国，一岁、六十岁和八十岁的生日特别重要。六十岁是一个甲子，代表一个完整的生命周期。', translation: 'In China, the 1st, 60th, and 80th birthdays are especially important. The 60th birthday represents a complete life cycle.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '中国人过阴历生日还是阳历生日？', translation: 'Do Chinese people celebrate lunar calendar birthdays or solar calendar birthdays?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '传统上是过阴历生日，但现在很多人两个都过，尤其是年轻人。', translation: 'Traditionally lunar calendar birthdays, but now many people celebrate both, especially young people.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '我听说中国有"本命年"的概念，是什么意思？', translation: 'I\'ve heard about the concept of "Ben Ming Nian" in China. What does it mean?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '本命年是指与你出生年生肖相同的年份，比如你属鼠，那么每12年的鼠年就是你的本命年。据说本命年会有挑战，所以人们会穿红色衣物或红色内衣来避邪。', translation: 'Ben Ming Nian refers to the year with the same zodiac sign as your birth year. For example, if you were born in the Year of the Rat, then every Rat year (every 12 years) is your Ben Ming Nian. It\'s said that this year brings challenges, so people wear red clothes or red underwear to ward off evil.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '现代中国人的生日庆祝和西方有什么不同？', translation: 'How do modern Chinese birthday celebrations differ from Western ones?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '现在的年轻人过生日和西方很像，有蛋糕、蜡烛和派对。但是我们仍然保留一些传统，比如吃长寿面，而且家庭聚餐仍然很重要。另外，在中国，生日的人通常会请客，而不是被请客。', translation: 'Young people today celebrate birthdays similar to Westerners, with cakes, candles, and parties. But we still keep some traditions, like eating longevity noodles, and family gatherings remain important. Also, in China, the birthday person usually treats others, rather than being treated.' }
        ],
        exercises: [
          {
            id: 'zh-ex16-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, which birthdays are especially important in Chinese culture?',
            options: ['一岁、十八岁和二十一岁', '一岁、六十岁和八十岁', '十六岁、二十一岁和五十岁', '三十岁、四十岁和五十岁'],
            correctAnswer: '一岁、六十岁和八十岁',
            explanation: 'The teacher says 在中国，一岁、六十岁和八十岁的生日特别重要 (In China, the 1st, 60th, and 80th birthdays are especially important).'
          },
          {
            id: 'zh-ex16-5-2',
            type: 'matching',
            question: 'Match the Chinese traditional birthday terms with their English meanings',
            pairs: [
              { left: '长寿面', right: 'longevity noodles' },
              { left: '本命年', right: 'zodiac year of birth' },
              { left: '寿宴', right: 'birthday banquet' },
              { left: '红鸡蛋', right: 'red eggs (for birthday)' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex16-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "In China, the birthday person usually treats others, rather than being treated"',
            sourceText: 'In China, the birthday person usually treats others, rather than being treated',
            targetLanguage: 'zh',
            correctAnswer: '在中国，生日的人通常会请客，而不是被请客',
            hints: ['Use 请客 for "to treat/host"', '而不是 means "rather than"'],
            explanation: '在中国，生日的人通常会请客，而不是被请客 correctly describes this cultural difference in birthday celebrations'
          },
          {
            id: 'zh-ex16-5-4',
            type: 'speaking',
            question: 'Practice saying: "Traditionally, Chinese people celebrate lunar calendar birthdays"',
            correctAnswer: '传统上，中国人过阴历生日',
            explanation: 'This sentence uses 传统上 (chuán tǒng shàng) to indicate traditional practices'
          },
          {
            id: 'zh-ex16-5-5',
            type: 'fillBlank',
            question: 'Complete: "本命年是指与你出生年_____相同的年份，比如你属鼠，那么每12年的鼠年就是你的本命年。" (Ben Ming Nian refers to the year with the same zodiac sign as your birth year. For example, if you were born in the Year of the Rat, then every Rat year is your Ben Ming Nian.)',
            options: ['生肖', '年龄', '日期', '星座'],
            correctAnswer: '生肖',
            explanation: '生肖 (shēng xiào) means "zodiac sign" in Chinese'
          }
        ]
      },
      {
        id: 'zh-16-6',
        title: '综合实践：生日聚会 Comprehensive Practice: Birthday Party',
        description: 'Put everything together in a complete birthday celebration scenario',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 350,
        aiIntroduction: "恭喜你！You've learned so much about birthday celebrations in Chinese! Now let's put everything together in a comprehensive birthday party scenario. This practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to participate in Chinese birthday celebrations with confidence and cultural awareness!",
        keyPoints: [
          'Integrating all birthday vocabulary in context',
          'Applying grammar in complex celebration scenarios',
          'Navigating a complete birthday party experience',
          'Handling various social interactions at celebrations',
          'Demonstrating cultural awareness in Chinese birthday customs'
        ],
        vocabulary: [
          { word: '实践', translation: 'practice', pronunciation: 'shí jiàn' },
          { word: '综合', translation: 'comprehensive', pronunciation: 'zōng hé' },
          { word: '应用', translation: 'to apply', pronunciation: 'yìng yòng' },
          { word: '情景', translation: 'scenario', pronunciation: 'qíng jǐng' },
          { word: '角色扮演', translation: 'role-play', pronunciation: 'jué sè bàn yǎn' },
          { word: '互动', translation: 'interaction', pronunciation: 'hù dòng' },
          { word: '参与', translation: 'to participate', pronunciation: 'cān yù' },
          { word: '融入', translation: 'to integrate/blend in', pronunciation: 'róng rù' },
          { word: '体验', translation: 'experience', pronunciation: 'tǐ yàn' },
          { word: '记忆', translation: 'memory', pronunciation: 'jì yì' }
        ],
        grammarPoints: [
          'Review of all previous grammar structures',
          'Complex sentence formation',
          'Combining multiple grammar points',
          'Practical application of learned patterns',
          'Register variation (formal vs. informal language)'
        ],
        culturalNote: "Birthday celebrations in China reflect the blend of traditional values and modern influences that characterize contemporary Chinese society. While younger generations increasingly adopt Western-style celebrations with cakes and parties, elements of traditional Chinese birthday customs remain important across generations. Understanding both traditional and modern aspects of Chinese birthday celebrations allows for deeper cultural connections. In Chinese culture, birthdays are seen not just as personal celebrations but as opportunities to strengthen social bonds with family and friends. The way birthdays are celebrated varies significantly by age group - children's birthdays focus on fun and gifts, young adults often celebrate with friends, while older adults' birthdays emphasize family gatherings and respect. Regional variations in birthday customs exist throughout China, with northern and southern regions having different traditional foods and practices.",
        dialogue: [
          { speaker: '场景一：邀请朋友 (Scene 1: Inviting Friends)', text: '', translation: '' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '小王，这周六是我的生日，我想邀请你来我家参加我的生日聚会。', translation: 'Xiao Wang, this Saturday is my birthday. I\'d like to invite you to my home for my birthday party.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '太好了！谢谢邀请。几点开始？需要我带什么吗？', translation: 'Great! Thanks for the invitation. What time does it start? Should I bring anything?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '晚上六点开始。不用带什么，你来就好。不过如果你想带点小吃或饮料，也很欢迎。', translation: 'It starts at 6 PM. You don\'t need to bring anything, just yourself. But if you want to bring some snacks or drinks, that\'s also welcome.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '好的，我会带一瓶红酒。你今年多大了？', translation: 'Okay, I\'ll bring a bottle of red wine. How old are you this year?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我今年二十五岁了。我已经邀请了几个朋友，我们会一起吃饭，玩游戏，很开心的。', translation: 'I\'m 25 this year. I\'ve already invited several friends. We\'ll eat together, play games, and have a good time.' },
          { speaker: '场景二：生日聚会 (Scene 2: Birthday Party)', text: '', translation: '' },
          { speaker: '小王 (Xiǎo Wáng)', text: '生日快乐，小李！这是我给你的礼物。', translation: 'Happy birthday, Xiao Li! This is my gift for you.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '谢谢你！请进，其他人已经到了。', translation: 'Thank you! Please come in, the others have already arrived.' },
          { speaker: '小张 (Xiǎo Zhāng)', text: '我们先拍个合影吧，然后开始吃饭。', translation: 'Let\'s take a group photo first, then start eating.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '好主意！大家站在一起，笑一笑！', translation: 'Good idea! Everyone stand together and smile!' },
          { speaker: '场景三：切蛋糕 (Scene 3: Cutting the Cake)', text: '', translation: '' },
          { speaker: '小陈 (Xiǎo Chén)', text: '现在是切蛋糕的时间了！', translation: 'Now it\'s time to cut the cake!' },
          { speaker: '大家 (Dà jiā)', text: '祝你生日快乐，祝你生日快乐...', translation: 'Happy birthday to you, happy birthday to you...' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '谢谢大家！我要许个愿望，然后吹蜡烛。', translation: 'Thank you everyone! I\'ll make a wish, then blow out the candles.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '许什么愿望了？', translation: 'What wish did you make?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '不能说，说了就不灵了！', translation: 'I can\'t tell you, or it won\'t come true!' },
          { speaker: '小陈 (Xiǎo Chén)', text: '在中国，生日的人要先吃第一口蛋糕，然后分给大家。', translation: 'In China, the birthday person should have the first bite of cake, then share it with everyone.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '谢谢大家来参加我的生日聚会，有你们在，这是我最开心的生日！', translation: 'Thank you all for coming to my birthday party. With all of you here, this is my happiest birthday!' }
        ],
        exercises: [
          {
            id: 'zh-ex16-6-1',
            type: 'multipleChoice',
            question: 'In Scene 1, what does Xiao Wang say he will bring to the party?',
            options: ['蛋糕', '红酒', '小吃', '礼物'],
            correctAnswer: '红酒',
            explanation: 'Xiao Wang says 好的，我会带一瓶红酒 (Okay, I\'ll bring a bottle of red wine).'
          },
          {
            id: 'zh-ex16-6-2',
            type: 'ordering',
            question: 'Put these birthday party activities in the order they appear in the dialogue',
            items: ['切蛋糕', '送礼物', '拍合影', '吹蜡烛'],
            correctOrder: ['送礼物', '拍合影', '吹蜡烛', '切蛋糕'],
            correctAnswer: '送礼物 拍合影 吹蜡烛 切蛋糕',
            explanation: 'The activities occur in this order: giving gifts → taking group photos → blowing out candles → cutting the cake'
          },
          {
            id: 'zh-ex16-6-3',
            type: 'translation',
            question: 'Translate to Chinese: "Thank you all for coming to my birthday party, this is my happiest birthday!"',
            sourceText: 'Thank you all for coming to my birthday party, this is my happiest birthday!',
            targetLanguage: 'zh',
            correctAnswer: '谢谢大家来参加我的生日聚会，这是我最开心的生日！',
            hints: ['Use 谢谢大家 for "thank you all"', '最开心 means "happiest"'],
            explanation: '谢谢大家来参加我的生日聚会，这是我最开心的生日！ expresses gratitude to guests and happiness about the celebration'
          },
          {
            id: 'zh-ex16-6-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "In China, the birthday person should have the first bite of cake, then share it with everyone, which symbolizes sharing happiness"',
            correctAnswer: '在中国，生日的人应该先吃第一口蛋糕，然后分给大家，这象征着分享快乐',
            explanation: 'This sentence explains a cultural practice and its symbolic meaning'
          },
          {
            id: 'zh-ex16-6-5',
            type: 'writing',
            question: 'Write a paragraph describing a birthday celebration you attended or would like to attend in China',
            correctAnswer: '去年我参加了中国朋友的生日聚会，是一次很特别的体验。聚会在一家中式餐厅举行，我们先吃了丰盛的晚餐，包括长寿面。然后，我们一起唱了生日歌，朋友许愿并吹灭了蜡烛。大家送了很多漂亮的礼物，都用红色包装纸包着。最有趣的是，生日的人请客，而不是被请客，这和我国的习俗不同。整个晚上我们拍了很多照片，玩了有趣的游戏，气氛非常热闹。',
            explanation: 'Excellent! You\'ve created a comprehensive description of a Chinese birthday celebration that includes traditional elements, cultural observations, and personal experiences.'
          }
        ]
      }
    ]
  };
  
  export { chapterSixteen, type Chapter, type Exercise, type Lesson };
