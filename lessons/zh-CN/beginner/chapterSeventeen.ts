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
  
  const chapterSeventeen: Chapter = {
    id: 'zh-beginner-17',
    title: '约会 Dating',
    description: 'Navigate dating and social relationships in Chinese culture',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 180, // 3 hours total
    difficulty: 'A2',
    culturalTheme: 'Modern Chinese Dating and Relationship Customs',
    objectives: [
      'Master vocabulary for dating and relationships',
      'Learn to ask someone out and make plans in Chinese',
      'Understand how to accept or decline invitations politely',
      'Discuss relationship status and history appropriately',
      'Appreciate Chinese dating customs and etiquette'
    ],
    totalXP: 1200,
    lessons: [
      {
        id: 'zh-17-1',
        title: '约会词汇 Dating Vocabulary',
        description: 'Learn essential terms for dating and relationships',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！Dating and relationships are fascinating aspects of modern Chinese culture. Today we'll learn essential vocabulary for navigating romantic social situations. From asking someone out to discussing relationship status, you'll master the language needed for dating in Chinese contexts!",
        keyPoints: [
          'Essential dating and relationship terminology',
          'Relationship status vocabulary',
          'Romantic expression phrases',
          'Dating venue and activity vocabulary',
          'Understanding relationship stages in Chinese culture'
        ],
        vocabulary: [
          { word: '约会', translation: 'date (appointment)', pronunciation: 'yuē huì' },
          { word: '恋爱', translation: 'romantic relationship', pronunciation: 'liàn ài' },
          { word: '男朋友', translation: 'boyfriend', pronunciation: 'nán péng you' },
          { word: '女朋友', translation: 'girlfriend', pronunciation: 'nǚ péng you' },
          { word: '单身', translation: 'single', pronunciation: 'dān shēn' },
          { word: '结婚', translation: 'to get married', pronunciation: 'jié hūn' },
          { word: '离婚', translation: 'to divorce', pronunciation: 'lí hūn' },
          { word: '喜欢', translation: 'to like', pronunciation: 'xǐ huan' },
          { word: '爱', translation: 'to love', pronunciation: 'ài' },
          { word: '浪漫', translation: 'romantic', pronunciation: 'làng màn' },
          { word: '暗恋', translation: 'secret crush', pronunciation: 'àn liàn' },
          { word: '表白', translation: 'to confess feelings', pronunciation: 'biǎo bái' },
          { word: '追求', translation: 'to pursue/court', pronunciation: 'zhuī qiú' },
          { word: '分手', translation: 'to break up', pronunciation: 'fēn shǒu' },
          { word: '相亲', translation: 'blind date (arranged)', pronunciation: 'xiāng qīn' },
          { word: '订婚', translation: 'to get engaged', pronunciation: 'dìng hūn' },
          { word: '交往', translation: 'to date/go out with', pronunciation: 'jiāo wǎng' }
        ],
        grammarPoints: [
          'Descriptive complements (II)',
          'The structure 跟...在一起 (gēn...zài yì qǐ) for "to be together with"',
          'The structure 对...有感觉 (duì...yǒu gǎn jué) for "to have feelings for"',
          'The structure 正在 (zhèng zài) for ongoing relationships',
          'The structure 已经...了 (yǐ jīng...le) for established relationships'
        ],
        culturalNote: "Dating in China has evolved rapidly in recent years, blending traditional values with modern approaches. While arranged marriages were once common, young Chinese now typically choose their own partners, though parental approval remains important. 'Blind dates' (相亲) arranged by family or friends are still common. In traditional Chinese culture, dating is often seen as a path to marriage rather than casual fun. Public displays of affection are becoming more common in big cities but are still relatively conservative compared to Western countries. The concept of 'saving face' (面子, miàn zi) influences dating behavior, with Chinese people often being indirect about their feelings to avoid potential embarrassment.",
        dialogue: [
          { speaker: '小李 (Xiǎo Lǐ)', text: '小王，你现在有女朋友吗？', translation: 'Xiao Wang, do you have a girlfriend now?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '没有，我现在单身。你呢？', translation: 'No, I\'m single now. How about you?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我也是单身。我喜欢一个女生，但是还没有表白。', translation: 'I\'m also single. I like a girl, but I haven\'t confessed my feelings yet.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '她知道你喜欢她吗？', translation: 'Does she know you like her?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我觉得她可能知道。我们经常一起吃饭，看电影。', translation: 'I think she might know. We often eat together and watch movies.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '那你应该告诉她你的感受。你们约会多久了？', translation: 'Then you should tell her how you feel. How long have you been dating?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我们不是正式约会，只是朋友。但我们认识三个月了。', translation: 'We\'re not officially dating, just friends. But we\'ve known each other for three months.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '在中国，很多人先做朋友，然后才开始恋爱。祝你好运！', translation: 'In China, many people are friends first, then start a romantic relationship. Good luck!' }
        ],
        exercises: [
          {
            id: 'zh-ex17-1-1',
            type: 'multipleChoice',
            question: 'How do you say "I\'m single" in Chinese?',
            options: ['我没有对象', '我是单身', '我不结婚', '我没有恋爱'],
            correctAnswer: '我是单身',
            explanation: '我是单身 (wǒ shì dān shēn) is the most common way to express that you are single.'
          },
          {
            id: 'zh-ex17-1-2',
            type: 'matching',
            question: 'Match the Chinese relationship terms with their English meanings',
            pairs: [
              { left: '恋爱', right: 'romantic relationship' },
              { left: '表白', right: 'to confess feelings' },
              { left: '相亲', right: 'blind date (arranged)' },
              { left: '分手', right: 'to break up' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex17-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "We\'ve been dating for two years"',
            sourceText: 'We\'ve been dating for two years',
            targetLanguage: 'zh',
            correctAnswer: '我们交往两年了',
            hints: ['Use 交往 for "dating/going out"', '两年了 means "for two years"'],
            explanation: '我们交往两年了 uses the structure verb + time duration + 了 to express how long the relationship has lasted'
          },
          {
            id: 'zh-ex17-1-4',
            type: 'speaking',
            question: 'Practice saying: "I have a crush on her"',
            correctAnswer: '我暗恋她',
            explanation: '暗恋 (àn liàn) specifically refers to having a secret crush or unrequited feelings for someone'
          },
          {
            id: 'zh-ex17-1-5',
            type: 'fillBlank',
            question: 'Complete: "他想向她_____，但是很紧张。" (He wants to confess his feelings to her, but he\'s nervous.)',
            options: ['表白', '约会', '结婚', '分手'],
            correctAnswer: '表白',
            explanation: '表白 (biǎo bái) means "to confess one\'s feelings" or "to express romantic interest"'
          }
        ]
      },
      {
        id: 'zh-17-2',
        title: '邀约技巧 Asking Someone Out',
        description: 'Learn to ask someone out and make plans for dates',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "很好！Asking someone out is an important social skill. Today we'll learn how to invite someone on a date, suggest activities, and make plans in Chinese. You'll master the polite expressions and specific language needed to create meaningful connections!",
        keyPoints: [
          'Invitation phrases and expressions',
          'Suggesting date activities and venues',
          'Making specific plans and arrangements',
          'Expressing interest appropriately',
          'Understanding cultural expectations for invitations'
        ],
        vocabulary: [
          { word: '邀请', translation: 'to invite', pronunciation: 'yāo qǐng' },
          { word: '请', translation: 'to treat/invite', pronunciation: 'qǐng' },
          { word: '一起', translation: 'together', pronunciation: 'yì qǐ' },
          { word: '有空', translation: 'to be free/available', pronunciation: 'yǒu kòng' },
          { word: '时间', translation: 'time', pronunciation: 'shí jiān' },
          { word: '地点', translation: 'location/place', pronunciation: 'dì diǎn' },
          { word: '电影院', translation: 'movie theater', pronunciation: 'diàn yǐng yuàn' },
          { word: '咖啡厅', translation: 'café', pronunciation: 'kā fēi tīng' },
          { word: '餐厅', translation: 'restaurant', pronunciation: 'cān tīng' },
          { word: '公园', translation: 'park', pronunciation: 'gōng yuán' },
          { word: '博物馆', translation: 'museum', pronunciation: 'bó wù guǎn' },
          { word: '音乐会', translation: 'concert', pronunciation: 'yīn yuè huì' },
          { word: '方便', translation: 'convenient', pronunciation: 'fāng biàn' },
          { word: '建议', translation: 'to suggest', pronunciation: 'jiàn yì' },
          { word: '期待', translation: 'to look forward to', pronunciation: 'qī dài' }
        ],
        grammarPoints: [
          'The structure 请你 (qǐng nǐ) + verb for invitations',
          'The structure 要不要 (yào bú yào) for "would you like to"',
          'The structure 可以...吗？(kě yǐ...ma?) for asking permission or availability',
          'The structure 想 (xiǎng) + verb for expressing desire',
          'The structure 吧 (ba) for suggestions'
        ],
        culturalNote: "In Chinese dating culture, invitations are often made with specific activities in mind rather than open-ended suggestions. Group dates are common for first meetings, especially among younger people. Men traditionally take the initiative in asking women out and often pay for the date, though this is changing in modern urban areas. When inviting someone out, it's common to suggest a specific time and place rather than asking 'when are you free?' Chinese people may decline invitations out of modesty even if they're interested, so it's sometimes appropriate to ask more than once.",
        dialogue: [
          { speaker: '王明 (Wáng Míng)', text: '李娜，这个周末你有空吗？', translation: 'Li Na, are you free this weekend?' },
          { speaker: '李娜 (Lǐ Nà)', text: '周末我有空，怎么了？', translation: 'I\'m free on the weekend, what\'s up?' },
          { speaker: '王明 (Wáng Míng)', text: '我想请你看电影，最近有一部新电影很好看。', translation: 'I\'d like to invite you to see a movie. There\'s a new movie recently that\'s very good.' },
          { speaker: '李娜 (Lǐ Nà)', text: '听起来不错！是什么电影？', translation: 'Sounds good! What movie is it?' },
          { speaker: '王明 (Wáng Míng)', text: '是一部爱情片，叫《北京遇上西雅图》。', translation: 'It\'s a romance movie called "Finding Mr. Right" (Beijing Meets Seattle).' },
          { speaker: '李娜 (Lǐ Nà)', text: '好啊，我很喜欢爱情片。周六晚上怎么样？', translation: 'Great, I really like romance movies. How about Saturday evening?' },
          { speaker: '王明 (Wáng Míng)', text: '周六晚上七点可以吗？我们可以先吃晚饭，然后去看电影。', translation: 'Is 7 PM on Saturday okay? We can have dinner first, then go see the movie.' },
          { speaker: '李娜 (Lǐ Nà)', text: '好的，我们在哪里见面？', translation: 'Okay, where shall we meet?' },
          { speaker: '王明 (Wáng Míng)', text: '我们可以在中关村的那家意大利餐厅见面，怎么样？', translation: 'We can meet at that Italian restaurant in Zhongguancun, how does that sound?' },
          { speaker: '李娜 (Lǐ Nà)', text: '好的，周六见！我很期待。', translation: 'Okay, see you on Saturday! I\'m looking forward to it.' }
        ],
        exercises: [
          {
            id: 'zh-ex17-2-1',
            type: 'multipleChoice',
            question: 'How do you ask someone if they are free this weekend in Chinese?',
            options: ['这个周末你忙吗？', '这个周末你有空吗？', '你周末做什么？', '周末你去哪里？'],
            correctAnswer: '这个周末你有空吗？',
            explanation: '这个周末你有空吗？(zhè ge zhōu mò nǐ yǒu kòng ma) is the natural way to ask if someone is free on the weekend.'
          },
          {
            id: 'zh-ex17-2-2',
            type: 'matching',
            question: 'Match the Chinese date venue terms with their English meanings',
            pairs: [
              { left: '电影院', right: 'movie theater' },
              { left: '咖啡厅', right: 'café' },
              { left: '餐厅', right: 'restaurant' },
              { left: '公园', right: 'park' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex17-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "Would you like to have dinner with me tomorrow night?"',
            sourceText: 'Would you like to have dinner with me tomorrow night?',
            targetLanguage: 'zh',
            correctAnswer: '明天晚上你要不要和我一起吃晚饭？',
            hints: ['Use 要不要 for "would you like to"', '和我一起 means "with me"'],
            explanation: '明天晚上你要不要和我一起吃晚饭？ uses the structure 要不要 to make a polite invitation'
          },
          {
            id: 'zh-ex17-2-4',
            type: 'speaking',
            question: 'Practice saying: "I\'d like to invite you to a concert this weekend"',
            correctAnswer: '我想邀请你这个周末去听音乐会',
            explanation: 'This sentence uses 邀请 (yāo qǐng) for a formal invitation to a specific event'
          },
          {
            id: 'zh-ex17-2-5',
            type: 'ordering',
            question: 'Put these invitation phrases in a logical sequence',
            items: ['我们在哪里见面？', '这个周末你有空吗？', '周六晚上七点可以吗？', '我想请你看电影'],
            correctOrder: ['这个周末你有空吗？', '我想请你看电影', '周六晚上七点可以吗？', '我们在哪里见面？'],
            correctAnswer: '这个周末你有空吗？ 我想请你看电影 周六晚上七点可以吗？ 我们在哪里见面？',
            explanation: 'Logical invitation sequence: check availability → make invitation → suggest time → decide meeting place'
          }
        ]
      },
      {
        id: 'zh-17-3',
        title: '接受和拒绝邀请 Accepting and Declining Invitations',
        description: 'Learn to respond to date invitations appropriately',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！Knowing how to respond to invitations is just as important as knowing how to make them. Today we'll learn how to accept invitations graciously and decline them politely in Chinese. You'll master the art of maintaining good relationships even when you can't accept an invitation!",
        keyPoints: [
          'Accepting invitations enthusiastically',
          'Declining invitations politely',
          'Providing reasons for unavailability',
          'Suggesting alternative times or activities',
          'Understanding cultural expectations in responses'
        ],
        vocabulary: [
          { word: '接受', translation: 'to accept', pronunciation: 'jiē shòu' },
          { word: '拒绝', translation: 'to refuse/reject', pronunciation: 'jù jué' },
          { word: '当然', translation: 'of course', pronunciation: 'dāng rán' },
          { word: '没问题', translation: 'no problem', pronunciation: 'méi wèn tí' },
          { word: '很乐意', translation: 'would be happy to', pronunciation: 'hěn lè yì' },
          { word: '对不起', translation: 'sorry', pronunciation: 'duì bù qǐ' },
          { word: '恐怕', translation: 'I\'m afraid', pronunciation: 'kǒng pà' },
          { word: '不方便', translation: 'inconvenient', pronunciation: 'bù fāng biàn' },
          { word: '有事', translation: 'have something to do', pronunciation: 'yǒu shì' },
          { word: '改天', translation: 'another day', pronunciation: 'gǎi tiān' },
          { word: '下次', translation: 'next time', pronunciation: 'xià cì' },
          { word: '推迟', translation: 'to postpone', pronunciation: 'tuī chí' },
          { word: '改期', translation: 'to reschedule', pronunciation: 'gǎi qī' },
          { word: '期待', translation: 'to look forward to', pronunciation: 'qī dài' },
          { word: '遗憾', translation: 'regret', pronunciation: 'yí hàn' }
        ],
        grammarPoints: [
          'The structure 很高兴 (hěn gāo xìng) + verb phrase for expressing pleasure',
          'The structure 不好意思 (bù hǎo yì si) for polite refusals',
          'The structure 因为...所以... (yīn wèi...suǒ yǐ...) for explaining reasons',
          'The structure 要是...就好了 (yào shì...jiù hǎo le) for expressing wishes',
          'The structure 改天再 (gǎi tiān zài) + verb for suggesting postponement'
        ],
        culturalNote: "In Chinese culture, direct refusals can be seen as impolite, so people often decline invitations indirectly by giving reasons rather than simply saying 'no.' When declining an invitation, it's customary to express regret and suggest an alternative time to show you're still interested in the relationship. Chinese people may initially decline invitations out of modesty, even if they want to accept, so it's sometimes appropriate to ask more than once. When accepting an invitation, showing enthusiasm is appreciated, but overly effusive responses might be seen as insincere.",
        dialogue: [
          { speaker: '场景一：接受邀请 (Scene 1: Accepting an Invitation)', text: '', translation: '' },
          { speaker: '张明 (Zhāng Míng)', text: '李娜，周六晚上我们一起去看电影，好吗？', translation: 'Li Na, shall we go see a movie together on Saturday night?' },
          { speaker: '李娜 (Lǐ Nà)', text: '好啊，我很乐意！是什么电影？', translation: 'Sure, I\'d be happy to! What movie is it?' },
          { speaker: '张明 (Zhāng Míng)', text: '是一部新的科幻片。七点可以吗？', translation: 'It\'s a new sci-fi movie. Is 7 o\'clock okay?' },
          { speaker: '李娜 (Lǐ Nà)', text: '没问题，七点很合适。我们在哪里见面？', translation: 'No problem, 7 is perfect. Where shall we meet?' },
          { speaker: '场景二：拒绝邀请 (Scene 2: Declining an Invitation)', text: '', translation: '' },
          { speaker: '王华 (Wáng Huá)', text: '周日下午要不要一起去打篮球？', translation: 'Would you like to play basketball together on Sunday afternoon?' },
          { speaker: '张伟 (Zhāng Wěi)', text: '对不起，这个周日我恐怕不行。我答应了父母回家吃饭。', translation: 'I\'m sorry, I\'m afraid I can\'t this Sunday. I promised my parents I\'d go home for dinner.' },
          { speaker: '王华 (Wáng Huá)', text: '没关系，下次吧。', translation: 'No problem, next time then.' },
          { speaker: '张伟 (Zhāng Wěi)', text: '改天我们一定要一起打篮球。下周六你有空吗？', translation: 'We must play basketball together another day. Are you free next Saturday?' },
          { speaker: '王华 (Wáng Huá)', text: '下周六可以，我很期待！', translation: 'Next Saturday works, I\'m looking forward to it!' }
        ],
        exercises: [
          {
            id: 'zh-ex17-3-1',
            type: 'multipleChoice',
            question: 'Which phrase is most appropriate for politely declining an invitation?',
            options: ['不要', '不去', '对不起，我有事', '我不喜欢'],
            correctAnswer: '对不起，我有事',
            explanation: '对不起，我有事 (duì bù qǐ, wǒ yǒu shì) is a polite way to decline by saying you have other commitments.'
          },
          {
            id: 'zh-ex17-3-2',
            type: 'matching',
            question: 'Match the Chinese response phrases with their English meanings',
            pairs: [
              { left: '很乐意', right: 'would be happy to' },
              { left: '恐怕不行', right: 'afraid not possible' },
              { left: '改天吧', right: 'another day then' },
              { left: '我很期待', right: 'I\'m looking forward to it' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex17-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "I\'m sorry, I can\'t go this Friday because I have to work overtime"',
            sourceText: 'I\'m sorry, I can\'t go this Friday because I have to work overtime',
            targetLanguage: 'zh',
            correctAnswer: '对不起，这个星期五我不能去，因为我要加班',
            hints: ['Use 对不起 for "I\'m sorry"', '因为 means "because"', '加班 means "work overtime"'],
            explanation: '对不起，这个星期五我不能去，因为我要加班 uses the structure 因为...所以... to explain the reason for declining'
          },
          {
            id: 'zh-ex17-3-4',
            type: 'speaking',
            question: 'Practice saying: "That sounds great! What time should we meet?"',
            correctAnswer: '听起来不错！我们几点见面？',
            explanation: 'This is an enthusiastic acceptance followed by a question about timing'
          },
          {
            id: 'zh-ex17-3-5',
            type: 'writing',
            question: 'Write a message declining a dinner invitation and suggesting another time',
            correctAnswer: '对不起，我今天晚上不能去吃晚饭，因为我要照顾生病的妈妈。我们改天再约，好吗？下周二我有空。',
            explanation: 'Excellent! Your message politely declines with a reason, shows continued interest by suggesting an alternative, and offers a specific time when you\'re available.'
          }
        ]
      },
      {
        id: 'zh-17-4',
        title: '讨论关系 Discussing Relationships',
        description: 'Learn to talk about relationship status and history',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 270,
        aiIntroduction: "很棒！Discussing relationships is an important part of social interaction. Today we'll learn how to talk about your relationship status, history, and preferences in Chinese. You'll discover how to navigate these sometimes sensitive topics with cultural awareness and appropriate language!",
        keyPoints: [
          'Discussing relationship status appropriately',
          'Talking about relationship history',
          'Expressing preferences and deal-breakers',
          'Understanding relationship milestones in Chinese culture',
          'Navigating family expectations regarding relationships'
        ],
        vocabulary: [
          { word: '关系', translation: 'relationship', pronunciation: 'guān xì' },
          { word: '状态', translation: 'status', pronunciation: 'zhuàng tài' },
          { word: '认识', translation: 'to know/meet (someone)', pronunciation: 'rèn shi' },
          { word: '在一起', translation: 'to be together', pronunciation: 'zài yì qǐ' },
          { word: '分手', translation: 'to break up', pronunciation: 'fēn shǒu' },
          { word: '前男友', translation: 'ex-boyfriend', pronunciation: 'qián nán yǒu' },
          { word: '前女友', translation: 'ex-girlfriend', pronunciation: 'qián nǚ yǒu' },
          { word: '理想型', translation: 'ideal type', pronunciation: 'lǐ xiǎng xíng' },
          { word: '条件', translation: 'conditions/criteria', pronunciation: 'tiáo jiàn' },
          { word: '性格', translation: 'personality', pronunciation: 'xìng gé' },
          { word: '外表', translation: 'appearance', pronunciation: 'wài biǎo' },
          { word: '合适', translation: 'suitable', pronunciation: 'hé shì' },
          { word: '认真', translation: 'serious', pronunciation: 'rèn zhēn' },
          { word: '将来', translation: 'future', pronunciation: 'jiāng lái' },
          { word: '父母', translation: 'parents', pronunciation: 'fù mǔ' },
          { word: '介绍', translation: 'to introduce', pronunciation: 'jiè shào' }
        ],
        grammarPoints: [
          'The structure 已经...了 (yǐ jīng...le) for duration of relationships',
          'The structure 觉得 (jué de) + clause for opinions about relationships',
          'The structure 对...来说 (duì...lái shuō) for "for someone"',
          'The structure 越...越... (yuè...yuè...) for increasing qualities',
          'The structure 虽然...但是... (suī rán...dàn shì...) for contrasting relationship aspects'
        ],
        culturalNote: "In Chinese culture, relationships often progress with family in mind. Meeting a partner's parents is a significant step that indicates serious intentions. The concept of '门当户对' (mén dāng hù duì) - the idea that couples should come from similar social and economic backgrounds - still influences relationship choices. Age is an important factor, with women feeling pressure to marry before 30 (sometimes called '剩女', shèng nǚ or 'leftover women'). Chinese parents often take an active role in their children's relationship choices, and many young people consider parental approval important. In modern China, practical considerations like housing, career, and financial stability are often discussed openly when evaluating potential partners.",
        dialogue: [
          { speaker: '小李 (Xiǎo Lǐ)', text: '小王，你和你女朋友在一起多久了？', translation: 'Xiao Wang, how long have you and your girlfriend been together?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我们已经在一起两年了。我们是在大学认识的。', translation: 'We\'ve been together for two years. We met in university.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '你们关系怎么样？', translation: 'How\'s your relationship?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '很好。我们性格很合适，而且有共同的兴趣爱好。', translation: 'Very good. Our personalities are compatible, and we have common interests and hobbies.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '你们见过对方的父母吗？', translation: 'Have you met each other\'s parents?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '见过了。去年春节我去了她家，今年她来了我家。', translation: 'Yes, we have. Last Spring Festival I went to her home, and this year she came to mine.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '那很认真啊！你们有结婚的计划吗？', translation: 'That\'s serious! Do you have plans to get married?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我们打算明年订婚，后年结婚。不过，我们想先存钱买房子。', translation: 'We plan to get engaged next year and marry the year after. However, we want to save money to buy a house first.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '在中国，结婚前有房子很重要。', translation: 'In China, having a house before marriage is very important.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '是的，特别是对女方的父母来说。', translation: 'Yes, especially for the woman\'s parents.' }
        ],
        exercises: [
          {
            id: 'zh-ex17-4-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is an important consideration before marriage in China?',
            options: ['有车', '有房子', '有工作', '有钱'],
            correctAnswer: '有房子',
            explanation: 'The dialogue mentions that having a house before marriage is very important in China.'
          },
          {
            id: 'zh-ex17-4-2',
            type: 'matching',
            question: 'Match the Chinese relationship milestone terms with their English meanings',
            pairs: [
              { left: '认识', right: 'to meet/know someone' },
              { left: '在一起', right: 'to be together' },
              { left: '订婚', right: 'to get engaged' },
              { left: '结婚', right: 'to get married' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex17-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "We met three months ago and started dating last month"',
            sourceText: 'We met three months ago and started dating last month',
            targetLanguage: 'zh',
            correctAnswer: '我们三个月前认识，上个月开始交往',
            hints: ['Use 认识 for "to meet"', '交往 means "to date/go out with"'],
            explanation: '我们三个月前认识，上个月开始交往 correctly describes the timeline of a relationship'
          },
          {
            id: 'zh-ex17-4-4',
            type: 'speaking',
            question: 'Practice saying: "My ideal partner should be kind, intelligent, and have a good sense of humor"',
            correctAnswer: '我理想的伴侣应该善良、聪明，而且有幽默感',
            explanation: 'This sentence describes desired personality traits in a potential partner'
          },
          {
            id: 'zh-ex17-4-5',
            type: 'writing',
            question: 'Write a paragraph about your relationship status and what you\'re looking for in a partner',
            correctAnswer: '我现在是单身。我希望找一个性格好、有责任感的伴侣。对我来说，共同的价值观比外表更重要。我想和一个能一起成长、互相支持的人在一起。我不着急结婚，但希望有一段认真的关系。',
            explanation: 'Excellent! You\'ve described your current status, preferences, values, and expectations for a relationship.'
          }
        ]
      },
      {
        id: 'zh-17-5',
        title: '中国约会文化 Chinese Dating Culture',
        description: 'Understand Chinese dating customs and relationship expectations',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "太棒了！Chinese dating culture has unique characteristics that reflect both traditional values and modern influences. Today we'll explore the cultural aspects of dating in China, from traditional customs to contemporary trends. Understanding these cultural nuances will help you navigate relationships in Chinese contexts with sensitivity and awareness!",
        keyPoints: [
          'Traditional vs. modern dating practices in China',
          'Family involvement in relationships',
          'Gender roles and expectations in dating',
          'Important relationship milestones in Chinese culture',
          'Regional and generational differences in dating customs'
        ],
        vocabulary: [
          { word: '传统', translation: 'traditional', pronunciation: 'chuán tǒng' },
          { word: '现代', translation: 'modern', pronunciation: 'xiàn dài' },
          { word: '婚恋', translation: 'marriage and love', pronunciation: 'hūn liàn' },
          { word: '相亲角', translation: 'matchmaking corner', pronunciation: 'xiāng qīn jiǎo' },
          { word: '门当户对', translation: 'matching family backgrounds', pronunciation: 'mén dāng hù duì' },
          { word: '彩礼', translation: 'bride price', pronunciation: 'cǎi lǐ' },
          { word: '嫁妆', translation: 'dowry', pronunciation: 'jià zhuang' },
          { word: '闪婚', translation: 'flash marriage (quick)', pronunciation: 'shǎn hūn' },
          { word: '剩女', translation: 'leftover woman', pronunciation: 'shèng nǚ' },
          { word: '剩男', translation: 'leftover man', pronunciation: 'shèng nán' },
          { word: '婚恋网站', translation: 'dating website', pronunciation: 'hūn liàn wǎng zhàn' },
          { word: '约会软件', translation: 'dating app', pronunciation: 'yuē huì ruǎn jiàn' },
          { word: '家庭背景', translation: 'family background', pronunciation: 'jiā tíng bèi jǐng' },
          { word: '经济条件', translation: 'financial situation', pronunciation: 'jīng jì tiáo jiàn' },
          { word: '责任', translation: 'responsibility', pronunciation: 'zé rèn' },
          { word: '忠诚', translation: 'loyalty/faithfulness', pronunciation: 'zhōng chéng' }
        ],
        grammarPoints: [
          'The structure 对...有要求 (duì...yǒu yāo qiú) for "to have requirements for"',
          'The structure 随着...越来越... (suí zhe...yuè lái yuè...) for changing trends',
          'The structure 不仅...而且... (bù jǐn...ér qiě...) for "not only...but also..."',
          'The structure 无论...都... (wú lùn...dōu...) for "regardless of...still..."',
          'The structure 据说 (jù shuō) for "it is said that"'
        ],
        culturalNote: "Chinese dating culture represents a fascinating blend of traditional values and modern influences. Historically, marriages were arranged by parents with the help of matchmakers, focusing on family alliances rather than romantic love. Today, while young people choose their own partners, family approval remains important. 'Marriage markets' in parks where parents exchange their children's profiles are still common in major cities. Economic factors play a significant role in relationships, with men often expected to own a home before marriage. The concept of 'face' (面子, miàn zi) influences dating behavior, with public image and family reputation being important considerations. Dating apps and websites are extremely popular in modern China, with platforms like Tantan and Jiayuan having millions of users. The one-child policy created demographic imbalances that continue to affect dating dynamics, with men outnumbering women in many areas.",
        dialogue: [
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '中国的约会文化和西方有什么不同？', translation: 'How is Chinese dating culture different from Western culture?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '中国的约会文化更注重家庭的参与。很多年轻人找对象时会考虑父母的意见。', translation: 'Chinese dating culture emphasizes more family involvement. Many young people consider their parents\' opinions when finding a partner.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '我听说中国有"相亲角"，是真的吗？', translation: 'I\'ve heard that China has "matchmaking corners." Is that true?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '是的，在一些大城市的公园里，父母会带着子女的照片和个人资料去相亲角，希望找到合适的对象。', translation: 'Yes, in parks in some big cities, parents bring their children\'s photos and profiles to matchmaking corners, hoping to find suitable partners.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '现在的年轻人还这样找对象吗？', translation: 'Do young people still find partners this way now?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '大多数年轻人更喜欢自己找对象，通过朋友介绍、工作认识或者约会软件。但是相亲也很常见。', translation: 'Most young people prefer to find partners themselves, through friends\' introductions, meeting at work, or dating apps. But blind dates are also common.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '在中国，约会时谁付钱？', translation: 'In China, who pays on dates?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '传统上男生会付钱，特别是第一次约会。但是现在很多年轻人会AA制或者轮流付钱。', translation: 'Traditionally, men pay, especially on the first date. But now many young people split the bill or take turns paying.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '中国人结婚前通常约会多久？', translation: 'How long do Chinese people typically date before getting married?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '这个因人而异，但一般是一到三年。在中国，约会通常是为了结婚，不是仅仅为了玩玩。', translation: 'This varies by person, but generally one to three years. In China, dating is usually for marriage, not just for fun.' }
        ],
        exercises: [
          {
            id: 'zh-ex17-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is a "相亲角" (xiāng qīn jiǎo)?',
            options: ['约会餐厅', '婚姻登记处', '公园里父母交换子女资料的地方', '年轻人聚会的地方'],
            correctAnswer: '公园里父母交换子女资料的地方',
            explanation: 'The dialogue explains that 相亲角 (matchmaking corners) are places in parks where parents bring their children\'s information to find potential matches.'
          },
          {
            id: 'zh-ex17-5-2',
            type: 'matching',
            question: 'Match the Chinese dating culture terms with their English meanings',
            pairs: [
              { left: '门当户对', right: 'matching family backgrounds' },
              { left: '闪婚', right: 'flash marriage (quick)' },
              { left: '剩女', right: 'leftover woman' },
              { left: '彩礼', right: 'bride price' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex17-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "In China, dating is usually for marriage, not just for fun"',
            sourceText: 'In China, dating is usually for marriage, not just for fun',
            targetLanguage: 'zh',
            correctAnswer: '在中国，约会通常是为了结婚，不是仅仅为了玩玩',
            hints: ['Use 为了 for "for the purpose of"', '仅仅 means "merely/just"'],
            explanation: '在中国，约会通常是为了结婚，不是仅仅为了玩玩 expresses the serious nature of dating in Chinese culture'
          },
          {
            id: 'zh-ex17-5-4',
            type: 'speaking',
            question: 'Practice saying: "Family approval is very important in Chinese relationships"',
            correctAnswer: '在中国的恋爱关系中，家人的认可很重要',
            explanation: 'This sentence highlights the cultural importance of family approval in Chinese relationships'
          },
          {
            id: 'zh-ex17-5-5',
            type: 'writing',
            question: 'Write a paragraph comparing dating customs in China and your country',
            correctAnswer: '在中国，约会通常比较严肃，目的是找到结婚对象。家人的意见很重要，经济条件也是重要的考虑因素。而在我的国家，年轻人约会更随意，可以只是为了玩玩，不一定考虑结婚。父母的意见虽然重要，但最终决定权在年轻人手中。中国的年轻人通常会考虑对方的家庭背景、教育和工作，而我国的年轻人更注重个人兴趣和性格是否合适。',
            explanation: 'Excellent! You\'ve provided a comprehensive comparison that addresses purpose, family involvement, decision-making, and partner selection criteria.'
          }
        ]
      },
      {
        id: 'zh-17-6',
        title: '综合实践：约会场景 Comprehensive Practice: Dating Scenarios',
        description: 'Put everything together in realistic dating scenarios',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 350,
        aiIntroduction: "恭喜你！You've learned so much about dating and relationships in Chinese! Now let's put everything together in realistic scenarios. This comprehensive practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to navigate romantic social situations with confidence and cultural awareness!",
        keyPoints: [
          'Integrating dating vocabulary in context',
          'Applying grammar in complex dating scenarios',
          'Navigating various relationship situations',
          'Handling dating customs appropriately',
          'Demonstrating cultural awareness in romantic interactions'
        ],
        vocabulary: [
          { word: '实践', translation: 'practice', pronunciation: 'shí jiàn' },
          { word: '场景', translation: 'scenario', pronunciation: 'chǎng jǐng' },
          { word: '角色扮演', translation: 'role-play', pronunciation: 'jué sè bàn yǎn' },
          { word: '应用', translation: 'to apply', pronunciation: 'yìng yòng' },
          { word: '综合', translation: 'comprehensive', pronunciation: 'zōng hé' },
          { word: '自然', translation: 'natural', pronunciation: 'zì rán' },
          { word: '流利', translation: 'fluent', pronunciation: 'liú lì' },
          { word: '得体', translation: 'appropriate', pronunciation: 'dé tǐ' },
          { word: '互动', translation: 'interaction', pronunciation: 'hù dòng' },
          { word: '情景对话', translation: 'situational dialogue', pronunciation: 'qíng jǐng duì huà' }
        ],
        grammarPoints: [
          'Review of all previous grammar structures',
          'Complex sentence formation',
          'Combining multiple grammar points',
          'Practical application of learned patterns',
          'Register variation (formal vs. informal language)'
        ],
        culturalNote: "Successful dating in China requires understanding both linguistic and cultural elements. Being aware of the balance between traditional values and modern approaches helps navigate the complex dating landscape. Chinese dating culture emphasizes sincerity, respect, and consideration of future compatibility including practical matters. While younger generations in urban areas may adopt more Western dating styles, traditional values still influence relationship progression and family involvement. Understanding these nuances allows for more meaningful connections and helps avoid misunderstandings in cross-cultural dating scenarios.",
        dialogue: [
          { speaker: '场景一：第一次约会 (Scene 1: First Date)', text: '', translation: '' },
          { speaker: '王明 (Wáng Míng)', text: '你好，李娜！你等了很久吗？', translation: 'Hello, Li Na! Have you been waiting long?' },
          { speaker: '李娜 (Lǐ Nà)', text: '没有，我刚到。这家咖啡厅很不错！', translation: 'No, I just arrived. This café is very nice!' },
          { speaker: '王明 (Wáng Míng)', text: '是啊，这里的咖啡很有名。你平时喜欢喝什么咖啡？', translation: 'Yes, the coffee here is famous. What kind of coffee do you usually like to drink?' },
          { speaker: '李娜 (Lǐ Nà)', text: '我喜欢拿铁，不太喜欢太苦的咖啡。你呢？', translation: 'I like lattes, I don\'t really like coffee that\'s too bitter. How about you?' },
          { speaker: '场景二：见家长 (Scene 2: Meeting Parents)', text: '', translation: '' },
          { speaker: '张伟 (Zhāng Wěi)', text: '妈妈，这是我女朋友小红。小红，这是我妈妈。', translation: 'Mom, this is my girlfriend Xiaohong. Xiaohong, this is my mother.' },
          { speaker: '小红 (Xiǎo Hóng)', text: '阿姨好！很高兴认识您。这是我给您带的礼物。', translation: 'Hello, Auntie! Very nice to meet you. This is a gift I brought for you.' },
          { speaker: '张妈妈 (Zhāng māma)', text: '谢谢你，小红。张伟经常提起你，说你很优秀。你们在一起多久了？', translation: 'Thank you, Xiaohong. Zhang Wei often mentions you, saying you\'re very outstanding. How long have you been together?' },
          { speaker: '小红 (Xiǎo Hóng)', text: '我们在一起八个月了。我们是在朋友的生日聚会上认识的。', translation: 'We\'ve been together for eight months. We met at a friend\'s birthday party.' },
          { speaker: '场景三：讨论未来 (Scene 3: Discussing the Future)', text: '', translation: '' },
          { speaker: '李明 (Lǐ Míng)', text: '我们在一起已经两年了，你对我们的未来有什么想法？', translation: 'We\'ve been together for two years now. What are your thoughts about our future?' },
          { speaker: '王芳 (Wáng Fāng)', text: '我觉得我们可以考虑订婚了。不过，我想先完成学业。', translation: 'I think we can consider getting engaged. However, I want to finish my studies first.' },
          { speaker: '李明 (Lǐ Míng)', text: '我同意。我也想先在事业上有些成就。你觉得我们什么时候结婚比较好？', translation: 'I agree. I also want to achieve something in my career first. When do you think would be a good time for us to get married?' },
          { speaker: '王芳 (Wáng Fāng)', text: '也许两年后？到时候我们都有稳定的工作，也能存一些钱买房子。', translation: 'Maybe in two years? By then we\'ll both have stable jobs and can save some money to buy a house.' }
        ],
        exercises: [
          {
            id: 'zh-ex17-6-1',
            type: 'multipleChoice',
            question: 'In Scene 2, what did Xiaohong bring when meeting Zhang Wei\'s mother?',
            options: ['花', '蛋糕', '礼物', '照片'],
            correctAnswer: '礼物',
            explanation: 'Xiaohong says 这是我给您带的礼物 (This is a gift I brought for you), showing the cultural importance of bringing gifts when meeting a partner\'s parents.'
          },
          {
            id: 'zh-ex17-6-2',
            type: 'ordering',
            question: 'Put these relationship milestones in the typical order they occur in Chinese culture',
            items: ['结婚', '见家长', '认识', '订婚'],
            correctOrder: ['认识', '见家长', '订婚', '结婚'],
            correctAnswer: '认识 见家长 订婚 结婚',
            explanation: 'The typical progression of a relationship in Chinese culture: meeting → meeting parents → engagement → marriage'
          },
          {
            id: 'zh-ex17-6-3',
            type: 'translation',
            question: 'Translate this complex sentence to Chinese: "Although we love each other very much, we should consider practical matters like housing and finances before getting married"',
            sourceText: 'Although we love each other very much, we should consider practical matters like housing and finances before getting married',
            targetLanguage: 'zh',
            correctAnswer: '虽然我们很爱对方，但是在结婚前我们应该考虑房子和经济状况等实际问题',
            hints: ['Use 虽然...但是... for "although...but..."', '实际问题 means "practical matters"'],
            explanation: 'This sentence uses the structure 虽然...但是... to contrast love with practical considerations, reflecting Chinese cultural values in relationships'
          },
          {
            id: 'zh-ex17-6-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "My parents want me to find someone who has a good job, owns a house, and comes from a good family"',
            correctAnswer: '我父母希望我找一个有好工作、有房子，而且来自好家庭的人',
            explanation: 'This sentence reflects typical parental expectations in Chinese dating culture'
          },
          {
            id: 'zh-ex17-6-5',
            type: 'writing',
            question: 'Write a dialogue between two friends discussing a recent date, including both positive and negative aspects',
            correctAnswer: 'A: 你昨天的约会怎么样？\nB: 还不错。他很有礼貌，也很幽默。我们聊得很开心。\nA: 太好了！你觉得他怎么样？有发展的可能吗？\nB: 他人很好，但是我们的兴趣爱好不太一样。而且，他说他明年要出国工作。\nA: 那确实有点复杂。你打算再见他吗？\nB: 我想再见一次，更了解他一些再决定。约会需要时间来了解对方。',
            explanation: 'Excellent! You\'ve created a natural dialogue that discusses both positive aspects (politeness, humor) and potential challenges (different interests, future plans) in a dating context.'
          }
        ]
      }
    ]
  };
  
  export { chapterSeventeen, type Chapter, type Exercise, type Lesson };
