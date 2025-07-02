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

const chapterSeven: Chapter = {
  id: 'zh-beginner-7',
  title: '通讯与交流 Communication',
  description: 'Master essential phone conversations, messaging, and modern communication in Chinese',
  progress: 0,
  isUnlocked: false,
  estimatedTime: 210, // 3.5 hours total
  difficulty: 'A1',
  culturalTheme: 'Chinese Communication Customs and Modern Technology',
  objectives: [
    'Learn essential phone conversation vocabulary and etiquette',
    'Master making appointments and arrangements in Chinese',
    'Understand messaging and social media communication',
    'Navigate modern technology terms in Chinese',
    'Appreciate Chinese communication customs and politeness'
  ],
  totalXP: 1600,
  lessons: [
    {
      id: 'zh-7-1',
      title: '打电话 Making Phone Calls',
      description: 'Learn essential phone conversation skills and etiquette',
      duration: 25,
      type: 'lesson',
      status: 'locked',
      completionReward: 200,
      aiIntroduction: "你好！Today we'll master the art of Chinese phone conversations. In modern China, phone etiquette is very important for both personal and business relationships. You'll learn to make calls, answer politely, and navigate common phone situations with confidence!",
      keyPoints: [
        'Essential phone conversation vocabulary and phrases',
        'Proper phone etiquette in Chinese culture',
        'Making and receiving calls politely',
        'Handling common phone situations',
        'Understanding Chinese phone number system'
      ],
      vocabulary: [
        { word: '打电话', translation: 'to make a phone call', pronunciation: 'dǎ diàn huà' },
        { word: '接电话', translation: 'to answer the phone', pronunciation: 'jiē diàn huà' },
        { word: '挂电话', translation: 'to hang up', pronunciation: 'guà diàn huà' },
        { word: '电话号码', translation: 'phone number', pronunciation: 'diàn huà hào mǎ' },
        { word: '手机', translation: 'mobile phone', pronunciation: 'shǒu jī' },
        { word: '座机', translation: 'landline', pronunciation: 'zuò jī' },
        { word: '喂', translation: 'hello (phone greeting)', pronunciation: 'wéi' },
        { word: '请问', translation: 'excuse me/may I ask', pronunciation: 'qǐng wèn' },
        { word: '您好', translation: 'hello (formal)', pronunciation: 'nín hǎo' },
        { word: '打扰了', translation: 'sorry to bother you', pronunciation: 'dǎ rǎo le' },
        { word: '找', translation: 'to look for', pronunciation: 'zhǎo' },
        { word: '转接', translation: 'to transfer (a call)', pronunciation: 'zhuǎn jiē' },
        { word: '留言', translation: 'to leave a message', pronunciation: 'liú yán' },
        { word: '回电', translation: 'to call back', pronunciation: 'huí diàn' },
        { word: '占线', translation: 'line is busy', pronunciation: 'zhàn xiàn' },
        { word: '信号', translation: 'signal', pronunciation: 'xìn hào' },
        { word: '通话', translation: 'call/conversation', pronunciation: 'tōng huà' }
      ],
      grammarPoints: [
        'The verb 打 (dǎ) with objects like 电话 (diàn huà)',
        'The structure 请问 (qǐng wèn) for polite inquiries',
        'The particle 吗 (ma) for yes/no questions',
        'The structure 能...吗？(néng...ma?) for "Can you...?"',
        'The adverb 请 (qǐng) for polite requests'
      ],
      culturalNote: "Chinese phone etiquette emphasizes politeness and respect. Always begin with a greeting like '喂' (wéi) when answering, and use '请问' (qǐng wèn) when making inquiries. It's common to ask if the person is busy before starting a conversation. Chinese people often prefer voice calls over text messages for important matters, as voice communication is considered more personal and sincere. Business calls typically begin with identifying yourself and your company. In modern China, WeChat voice calls are increasingly common, sometimes replacing traditional phone calls.",
      dialogue: [
        { speaker: '王小明 (Wáng Xiǎomíng)', text: '喂，请问是李老师吗？', translation: 'Hello, may I ask if this is Teacher Li?' },
        { speaker: '李老师 (Lǐ Lǎoshī)', text: '是的，我是李老师。请问您是？', translation: 'Yes, I am Teacher Li. May I ask who\'s calling?' },
        { speaker: '王小明 (Wáng Xiǎomíng)', text: '李老师，您好！我是王小明，您的学生。', translation: 'Hello, Teacher Li! This is Wang Xiaoming, your student.' },
        { speaker: '李老师 (Lǐ Lǎoshī)', text: '小明，你好！有什么事吗？', translation: 'Hello, Xiaoming! What can I do for you?' },
        { speaker: '王小明 (Wáng Xiǎomíng)', text: '老师，我想请问您明天有空吗？我有些问题想请教您。', translation: 'Teacher, I\'d like to ask if you\'re free tomorrow? I have some questions I\'d like to ask you.' },
        { speaker: '李老师 (Lǐ Lǎoshī)', text: '明天下午三点以后我有空。你能来我办公室吗？', translation: 'I\'m free after 3 PM tomorrow. Can you come to my office?' },
        { speaker: '王小明 (Wáng Xiǎomíng)', text: '可以，谢谢老师！请问您的办公室在哪里？', translation: 'Yes, thank you, teacher! May I ask where your office is?' },
        { speaker: '李老师 (Lǐ Lǎoshī)', text: '在教学楼三楼，305室。', translation: 'On the third floor of the teaching building, room 305.' },
        { speaker: '王小明 (Wáng Xiǎomíng)', text: '好的，我明天三点半去找您。谢谢老师！', translation: 'Okay, I\'ll come find you at 3:30 tomorrow. Thank you, teacher!' },
        { speaker: '李老师 (Lǐ Lǎoshī)', text: '不客气，明天见。', translation: 'You\'re welcome. See you tomorrow.' },
        { speaker: '王小明 (Wáng Xiǎomíng)', text: '再见，老师！', translation: 'Goodbye, teacher!' }
      ],
      exercises: [
        {
          id: 'zh-ex7-1-1',
          type: 'multipleChoice',
          question: 'What is the appropriate way to answer the phone in Chinese?',
          options: ['你好', '喂', '再见', '请问'],
          correctAnswer: '喂',
          explanation: '喂 (wéi) is the standard greeting when answering the phone in Chinese.'
        },
        {
          id: 'zh-ex7-1-2',
          type: 'matching',
          question: 'Match the Chinese phone terms with their English meanings',
          pairs: [
            { left: '打电话', right: 'to make a phone call' },
            { left: '接电话', right: 'to answer the phone' },
            { left: '挂电话', right: 'to hang up' },
            { left: '留言', right: 'to leave a message' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex7-1-3',
          type: 'translation',
          question: 'Translate to Chinese: "Excuse me, may I speak to Manager Zhang?"',
          sourceText: 'Excuse me, may I speak to Manager Zhang?',
          targetLanguage: 'zh',
          correctAnswer: '请问，我能和张经理通话吗？',
          hints: ['Use 请问 for "excuse me"', '能...吗 for "may I"'],
          explanation: '请问，我能和张经理通话吗？uses polite inquiry structure and the pattern for asking permission.'
        },
        {
          id: 'zh-ex7-1-4',
          type: 'speaking',
          question: 'Practice saying: "I\'ll call you back later"',
          correctAnswer: '我待会儿给你回电话',
          explanation: 'This is a common and useful phrase during phone conversations.'
        },
        {
          id: 'zh-ex7-1-5',
          type: 'fillBlank',
          question: 'Complete: "请问，您的电话_____是多少？" (May I ask, what is your phone number?)',
          options: ['机', '号码', '卡', '簿'],
          correctAnswer: '号码',
          explanation: '电话号码 (diàn huà hào mǎ) is the correct term for "phone number" in Chinese.'
        }
      ]
    },
    {
      id: 'zh-7-2',
      title: '约会和安排 Appointments and Arrangements',
      description: 'Learn to make appointments and arrangements in Chinese',
      duration: 28,
      type: 'lesson',
      status: 'locked',
      completionReward: 230,
      aiIntroduction: "很好！Making appointments and arrangements is essential for both personal and professional life. Today we'll learn how to schedule meetings, make plans with friends, and coordinate activities in Chinese. These practical skills will help you manage your social and work life in Chinese-speaking environments!",
      keyPoints: [
        'Vocabulary for appointments and scheduling',
        'Making, changing, and canceling plans',
        'Discussing availability and time constraints',
        'Confirming arrangements and details',
        'Cultural expectations regarding punctuality and planning'
      ],
      vocabulary: [
        { word: '约会', translation: 'appointment/date', pronunciation: 'yuē huì' },
        { word: '安排', translation: 'to arrange/plan', pronunciation: 'ān pái' },
        { word: '计划', translation: 'plan', pronunciation: 'jì huà' },
        { word: '日程', translation: 'schedule', pronunciation: 'rì chéng' },
        { word: '预约', translation: 'to make an appointment', pronunciation: 'yù yuē' },
        { word: '取消', translation: 'to cancel', pronunciation: 'qǔ xiāo' },
        { word: '改期', translation: 'to reschedule', pronunciation: 'gǎi qī' },
        { word: '推迟', translation: 'to postpone', pronunciation: 'tuī chí' },
        { word: '提前', translation: 'to advance/move earlier', pronunciation: 'tí qián' },
        { word: '确认', translation: 'to confirm', pronunciation: 'què rèn' },
        { word: '有空', translation: 'to be free/available', pronunciation: 'yǒu kòng' },
        { word: '忙', translation: 'busy', pronunciation: 'máng' },
        { word: '方便', translation: 'convenient', pronunciation: 'fāng biàn' },
        { word: '准时', translation: 'on time/punctual', pronunciation: 'zhǔn shí' },
        { word: '迟到', translation: 'to be late', pronunciation: 'chí dào' },
        { word: '地点', translation: 'location/venue', pronunciation: 'dì diǎn' },
        { word: '时间', translation: 'time', pronunciation: 'shí jiān' }
      ],
      grammarPoints: [
        'The structure 可以...吗？(kě yǐ...ma?) for asking permission',
        'The structure 什么时候 (shén me shí hou) for asking about time',
        'The structure 如果...就... (rú guǒ...jiù...) for conditional statements',
        'The structure 要是...的话 (yào shì...de huà) for hypothetical situations',
        'The adverb 一定 (yī dìng) for expressing certainty'
      ],
      culturalNote: "Punctuality is highly valued in Chinese business culture, where arriving a few minutes early for appointments is considered respectful. For social gatherings, however, arriving exactly on time or a few minutes late is common. When making arrangements with Chinese colleagues or friends, it's customary to confirm the day before. Chinese people often prefer to plan meetings and social events well in advance rather than making spontaneous arrangements. When scheduling, be aware that Chinese people may be indirect when declining invitations to avoid saying 'no' directly, instead citing scheduling conflicts or other obligations.",
      dialogue: [
        { speaker: '王明 (Wáng Míng)', text: '李娜，这个周末你有空吗？', translation: 'Li Na, are you free this weekend?' },
        { speaker: '李娜 (Lǐ Nà)', text: '我周六有空，周日要去看我的父母。', translation: 'I\'m free on Saturday, but on Sunday I need to visit my parents.' },
        { speaker: '王明 (Wáng Míng)', text: '太好了！我想邀请你周六一起去看电影，可以吗？', translation: 'Great! I\'d like to invite you to see a movie together on Saturday, is that okay?' },
        { speaker: '李娜 (Lǐ Nà)', text: '可以啊，什么时候？', translation: 'Sure, what time?' },
        { speaker: '王明 (Wáng Míng)', text: '下午三点的电影怎么样？我们可以两点在咖啡馆见面，先喝点东西。', translation: 'How about a 3 PM movie? We can meet at the café at 2 PM and have something to drink first.' },
        { speaker: '李娜 (Lǐ Nà)', text: '好主意！在哪个咖啡馆？', translation: 'Good idea! Which café?' },
        { speaker: '王明 (Wáng Míng)', text: '星巴克，就在电影院旁边的那家。', translation: 'Starbucks, the one next to the movie theater.' },
        { speaker: '李娜 (Lǐ Nà)', text: '好的，我知道那里。如果有什么变化，我会提前通知你。', translation: 'Okay, I know that place. If there are any changes, I\'ll let you know in advance.' },
        { speaker: '王明 (Wáng Míng)', text: '太好了！我很期待。我会准时到的。', translation: 'Great! I\'m looking forward to it. I\'ll be on time.' },
        { speaker: '李娜 (Lǐ Nà)', text: '我也是。周六见！', translation: 'Me too. See you on Saturday!' }
      ],
      exercises: [
        {
          id: 'zh-ex7-2-1',
          type: 'multipleChoice',
          question: 'How do you ask if someone is free this weekend in Chinese?',
          options: ['这个周末你忙吗？', '这个周末你有空吗？', '你周末做什么？', '周末你去哪里？'],
          correctAnswer: '这个周末你有空吗？',
          explanation: '这个周末你有空吗？(zhè ge zhōu mò nǐ yǒu kòng ma) is the natural way to ask about someone\'s availability.'
        },
        {
          id: 'zh-ex7-2-2',
          type: 'matching',
          question: 'Match the Chinese scheduling terms with their English meanings',
          pairs: [
            { left: '预约', right: 'to make an appointment' },
            { left: '取消', right: 'to cancel' },
            { left: '推迟', right: 'to postpone' },
            { left: '准时', right: 'on time' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex7-2-3',
          type: 'translation',
          question: 'Translate to Chinese: "I need to reschedule our meeting to next Monday"',
          sourceText: 'I need to reschedule our meeting to next Monday',
          targetLanguage: 'zh',
          correctAnswer: '我需要把我们的会议改到下周一',
          hints: ['Use 改到 for "reschedule to"', '下周一 means "next Monday"'],
          explanation: '我需要把我们的会议改到下周一 correctly expresses rescheduling an appointment.'
        },
        {
          id: 'zh-ex7-2-4',
          type: 'speaking',
          question: 'Practice saying: "I\'m sorry, I\'ll be 10 minutes late"',
          correctAnswer: '对不起，我会迟到十分钟',
          explanation: 'This is a polite way to inform someone you\'ll be late for an appointment.'
        },
        {
          id: 'zh-ex7-2-5',
          type: 'writing',
          question: 'Write a message to invite a friend to have dinner next Friday evening',
          correctAnswer: '你好！下周五晚上你有空吗？我想邀请你一起吃晚饭。如果你有空，我们可以六点半在那家新开的中餐馆见面。请告诉我你是否方便。',
          explanation: 'Excellent! Your invitation includes a clear time, activity suggestion, and asks for confirmation.'
        }
      ]
    },
    {
      id: 'zh-7-3',
      title: '短信和社交媒体 Texting and Social Media',
      description: 'Master modern digital communication in Chinese',
      duration: 30,
      type: 'lesson',
      status: 'locked',
      completionReward: 250,
      aiIntroduction: "太棒了！In today's digital world, texting and social media are essential communication channels. Today we'll learn how Chinese people communicate through messaging apps and social platforms. You'll master common abbreviations, digital slang, and the etiquette of online communication in Chinese contexts!",
      keyPoints: [
        'Vocabulary for digital communication platforms',
        'Common texting phrases and abbreviations',
        'Social media terminology and expressions',
        'Digital communication etiquette in Chinese culture',
        'Comparing communication styles across platforms'
      ],
      vocabulary: [
        { word: '短信', translation: 'text message', pronunciation: 'duǎn xìn' },
        { word: '微信', translation: 'WeChat', pronunciation: 'wēi xìn' },
        { word: '朋友圈', translation: 'Moments (WeChat feature)', pronunciation: 'péng you quān' },
        { word: '社交媒体', translation: 'social media', pronunciation: 'shè jiāo méi tǐ' },
        { word: '发消息', translation: 'to send a message', pronunciation: 'fā xiāo xi' },
        { word: '聊天', translation: 'to chat', pronunciation: 'liáo tiān' },
        { word: '表情', translation: 'emoji/sticker', pronunciation: 'biǎo qíng' },
        { word: '点赞', translation: 'to like (a post)', pronunciation: 'diǎn zàn' },
        { word: '评论', translation: 'to comment', pronunciation: 'píng lùn' },
        { word: '分享', translation: 'to share', pronunciation: 'fēn xiǎng' },
        { word: '关注', translation: 'to follow', pronunciation: 'guān zhù' },
        { word: '群聊', translation: 'group chat', pronunciation: 'qún liáo' },
        { word: '语音消息', translation: 'voice message', pronunciation: 'yǔ yīn xiāo xi' },
        { word: '视频通话', translation: 'video call', pronunciation: 'shì pín tōng huà' },
        { word: '截图', translation: 'screenshot', pronunciation: 'jié tú' },
        { word: '转发', translation: 'to forward/share', pronunciation: 'zhuǎn fā' },
        { word: '红包', translation: 'red packet (digital money gift)', pronunciation: 'hóng bāo' }
      ],
      grammarPoints: [
        'Sentence-final particles like 啊 (a), 呢 (ne), 吧 (ba) in casual communication',
        'Omission of subjects in informal messages',
        'The structure 刚 (gāng) + verb for actions just completed',
        'The structure 正在 (zhèng zài) for current actions in status updates',
        'Reduplication of verbs for casual requests like 看看 (kàn kan)'
      ],
      culturalNote: "WeChat (微信) dominates Chinese digital communication as an all-in-one platform for messaging, social media, payments, and services. Voice messages are extremely popular in China, more so than in many Western countries. Chinese digital communication often includes unique expressions like '666' (meaning 'awesome') and extensive use of stickers and emojis. Digital red packets (红包) are commonly sent during holidays or as gifts. Chinese social media etiquette includes being responsive to messages (especially from superiors or elders) and maintaining appropriate formality depending on the relationship. Business communication, even on digital platforms, tends to be more formal than in Western contexts.",
      dialogue: [
        { speaker: '王明 (Wáng Míng)', text: '【微信消息】李娜，在吗？', translation: '[WeChat message] Li Na, are you there?' },
        { speaker: '李娜 (Lǐ Nà)', text: '【微信消息】在呢，怎么了？', translation: '[WeChat message] Yes, I\'m here. What\'s up?' },
        { speaker: '王明 (Wáng Míng)', text: '【微信消息】我刚看到一个很有意思的展览，发给你看看。', translation: '[WeChat message] I just saw an interesting exhibition, sending it to you to check out.' },
        { speaker: '王明 (Wáng Míng)', text: '【分享链接：当代艺术展览】', translation: '[Shares link: Contemporary Art Exhibition]' },
        { speaker: '李娜 (Lǐ Nà)', text: '【微信消息】哇，看起来很棒！什么时候结束？', translation: '[WeChat message] Wow, looks great! When does it end?' },
        { speaker: '王明 (Wáng Míng)', text: '【微信消息】下周日。要不要一起去？我们可以拍照发朋友圈 😊', translation: '[WeChat message] Next Sunday. Want to go together? We can take photos for Moments 😊' },
        { speaker: '李娜 (Lǐ Nà)', text: '【语音消息】好啊，我周六有空。我们可以约几个朋友一起去。对了，记得把地址发给我。', translation: '[Voice message] Sure, I\'m free on Saturday. We can invite a few friends to join us. Oh, remember to send me the address.' },
        { speaker: '王明 (Wáng Míng)', text: '【微信消息】好的，我建了个群，把大家都拉进来，我们一起商量时间。', translation: '[WeChat message] Okay, I\'ve created a group and added everyone. Let\'s discuss the time together.' },
        { speaker: '李娜 (Lǐ Nà)', text: '【微信消息】👍 收到！', translation: '[WeChat message] 👍 Got it!' }
      ],
      exercises: [
        {
          id: 'zh-ex7-3-1',
          type: 'multipleChoice',
          question: 'How do you ask if someone is available to chat on WeChat?',
          options: ['你好吗？', '在吗？', '听到了吗？', '看到了吗？'],
          correctAnswer: '在吗？',
          explanation: '在吗？(zài ma) is the common way to check if someone is available to chat on messaging apps.'
        },
        {
          id: 'zh-ex7-3-2',
          type: 'matching',
          question: 'Match the Chinese social media terms with their English meanings',
          pairs: [
            { left: '朋友圈', right: 'Moments (WeChat)' },
            { left: '点赞', right: 'to like' },
            { left: '评论', right: 'to comment' },
            { left: '转发', right: 'to forward/share' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex7-3-3',
          type: 'translation',
          question: 'Translate to Chinese: "I just sent you a voice message"',
          sourceText: 'I just sent you a voice message',
          targetLanguage: 'zh',
          correctAnswer: '我刚给你发了语音消息',
          hints: ['Use 刚 for "just"', '语音消息 means "voice message"'],
          explanation: '我刚给你发了语音消息 uses 刚 to indicate an action just completed and the correct term for voice message.'
        },
        {
          id: 'zh-ex7-3-4',
          type: 'fillBlank',
          question: 'Complete: "我们可以建一个_____，大家一起聊。" (We can create a group chat for everyone to talk together.)',
          options: ['朋友圈', '群聊', '短信', '评论'],
          correctAnswer: '群聊',
          explanation: '群聊 (qún liáo) means "group chat" in Chinese messaging apps.'
        },
        {
          id: 'zh-ex7-3-5',
          type: 'writing',
          question: 'Write a WeChat message inviting a friend to dinner, including time and location',
          correctAnswer: '在吗？我想邀请你明天晚上七点在海底捞吃火锅。地址我稍后发给你。你有空吗？',
          explanation: 'Good! Your message includes a greeting, invitation with specific time and place, and asks about availability.'
        }
      ]
    },
    {
      id: 'zh-7-4',
      title: '表达意见和情感 Expressing Opinions and Emotions',
      description: 'Learn to express your thoughts, feelings, and opinions in Chinese',
      duration: 32,
      type: 'lesson',
      status: 'locked',
      completionReward: 270,
      aiIntroduction: "非常好！Being able to express your thoughts and feelings is essential for meaningful communication. Today we'll learn how to share opinions, discuss preferences, and convey emotions in Chinese. These skills will help you connect more deeply with Chinese speakers and participate in substantive conversations!",
      keyPoints: [
        'Vocabulary for expressing opinions and viewpoints',
        'Emotional expression terminology',
        'Agreeing and disagreeing politely',
        'Discussing preferences and dislikes',
        'Cultural aspects of emotional expression in Chinese society'
      ],
      vocabulary: [
        { word: '认为', translation: 'to think/believe', pronunciation: 'rèn wéi' },
        { word: '觉得', translation: 'to feel/think', pronunciation: 'jué de' },
        { word: '同意', translation: 'to agree', pronunciation: 'tóng yì' },
        { word: '不同意', translation: 'to disagree', pronunciation: 'bù tóng yì' },
        { word: '喜欢', translation: 'to like', pronunciation: 'xǐ huan' },
        { word: '讨厌', translation: 'to dislike', pronunciation: 'tǎo yàn' },
        { word: '爱', translation: 'to love', pronunciation: 'ài' },
        { word: '恨', translation: 'to hate', pronunciation: 'hèn' },
        { word: '高兴', translation: 'happy', pronunciation: 'gāo xìng' },
        { word: '难过', translation: 'sad', pronunciation: 'nán guò' },
        { word: '生气', translation: 'angry', pronunciation: 'shēng qì' },
        { word: '担心', translation: 'worried', pronunciation: 'dān xīn' },
        { word: '兴奋', translation: 'excited', pronunciation: 'xīng fèn' },
        { word: '失望', translation: 'disappointed', pronunciation: 'shī wàng' },
        { word: '紧张', translation: 'nervous', pronunciation: 'jǐn zhāng' },
        { word: '放松', translation: 'relaxed', pronunciation: 'fàng sōng' },
        { word: '意见', translation: 'opinion', pronunciation: 'yì jiàn' },
        { word: '看法', translation: 'view/perspective', pronunciation: 'kàn fǎ' }
      ],
      grammarPoints: [
        'The structure 我觉得/我认为 (wǒ jué de/wǒ rèn wéi) for expressing opinions',
        'The structure 对...来说 (duì...lái shuō) meaning "for/to..."',
        'The structure 一方面...另一方面... (yī fāng miàn...lìng yī fāng miàn...) for presenting different aspects',
        'The structure 虽然...但是... (suī rán...dàn shì...) for concessive statements',
        'The structure 因为...所以... (yīn wèi...suǒ yǐ...) for cause and effect'
      ],
      culturalNote: "Chinese communication traditionally values harmony and indirect expression, especially with negative emotions or disagreements. Direct confrontation is often avoided to help others 'save face' (给面子, gěi miàn zi). While younger generations are becoming more direct, there's still an emphasis on tactful communication. Positive emotions are more freely expressed, though public displays of strong emotions (positive or negative) may be seen as lacking self-control. When disagreeing in Chinese contexts, it's common to acknowledge the other person's point first before presenting an alternative view, often using phrases like '我明白你的意思，但是...' (I understand your point, but...).",
      dialogue: [
        { speaker: '张明 (Zhāng Míng)', text: '李娜，你觉得这部电影怎么样？', translation: 'Li Na, what do you think of this movie?' },
        { speaker: '李娜 (Lǐ Nà)', text: '我认为这是今年最好的电影之一。故事很感人，演员的表演也很棒。你呢？', translation: 'I think this is one of the best movies this year. The story is touching, and the actors\' performances are great. How about you?' },
        { speaker: '张明 (Zhāng Míng)', text: '嗯，我不太同意。虽然演员演得不错，但是故事情节太慢了。', translation: 'Hmm, I don\'t quite agree. Although the actors performed well, the plot was too slow.' },
        { speaker: '李娜 (Lǐ Nà)', text: '我明白你的意思。对不同的人来说，感受确实不一样。', translation: 'I understand what you mean. For different people, the experience is indeed different.' },
        { speaker: '张明 (Zhāng Míng)', text: '没错。对了，你最近看起来很高兴，发生什么好事了吗？', translation: 'That\'s right. By the way, you look very happy recently. Did something good happen?' },
        { speaker: '李娜 (Lǐ Nà)', text: '是的！我申请的工作通过了，下个月开始。我太兴奋了！', translation: 'Yes! The job I applied for was approved. I\'ll start next month. I\'m so excited!' },
        { speaker: '张明 (Zhāng Míng)', text: '恭喜你！我为你感到高兴。不过我有点担心，因为那家公司离这里很远。', translation: 'Congratulations! I\'m happy for you. But I\'m a bit worried because that company is far from here.' },
        { speaker: '李娜 (Lǐ Nà)', text: '谢谢你的关心。一方面我也有点紧张，另一方面我对新工作很期待。', translation: 'Thank you for your concern. On one hand, I\'m also a bit nervous, but on the other hand, I\'m looking forward to the new job.' }
      ],
      exercises: [
        {
          id: 'zh-ex7-4-1',
          type: 'multipleChoice',
          question: 'Which phrase is best for politely disagreeing with someone\'s opinion?',
          options: ['你错了', '我不同意', '我明白你的意思，但是...', '这不对'],
          correctAnswer: '我明白你的意思，但是...',
          explanation: '我明白你的意思，但是... (wǒ míng bai nǐ de yì si, dàn shì...) acknowledges the other person\'s view before disagreeing, which is polite in Chinese culture.'
        },
        {
          id: 'zh-ex7-4-2',
          type: 'matching',
          question: 'Match the Chinese emotion terms with their English meanings',
          pairs: [
            { left: '高兴', right: 'happy' },
            { left: '难过', right: 'sad' },
            { left: '生气', right: 'angry' },
            { left: '担心', right: 'worried' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex7-4-3',
          type: 'translation',
          question: 'Translate to Chinese: "I think this book is interesting but difficult"',
          sourceText: 'I think this book is interesting but difficult',
          targetLanguage: 'zh',
          correctAnswer: '我觉得这本书很有意思但是很难',
          hints: ['Use 觉得 for "think"', '有意思 means "interesting"'],
          explanation: '我觉得这本书很有意思但是很难 correctly uses 觉得 to introduce an opinion and 但是 to connect contrasting ideas.'
        },
        {
          id: 'zh-ex7-4-4',
          type: 'speaking',
          question: 'Practice saying: "I\'m excited about my new job"',
          correctAnswer: '我对我的新工作很兴奋',
          explanation: 'This sentence correctly expresses excitement about a new job.'
        },
        {
          id: 'zh-ex7-4-5',
          type: 'writing',
          question: 'Write a paragraph expressing your opinion about learning Chinese, including both challenges and rewards',
          correctAnswer: '我认为学习中文既有挑战也有收获。一方面，汉字很难记，发音也不容易掌握。另一方面，会说中文可以帮助我了解中国文化，认识更多朋友。虽然学习过程有时让我感到沮丧，但是当我能用中文交流时，我感到非常高兴和自豪。',
          explanation: 'Excellent! You\'ve expressed a balanced opinion about learning Chinese, using appropriate structures for contrasting ideas and emotional expressions.'
        }
      ]
    },
    {
      id: 'zh-7-5',
      title: '现代通讯科技 Modern Communication Technology',
      description: 'Learn vocabulary for modern technology and digital communication tools',
      duration: 35,
      type: 'lesson',
      status: 'locked',
      completionReward: 300,
      aiIntroduction: "太棒了！China is at the forefront of digital technology adoption, with unique platforms and communication tools. Today we'll explore vocabulary for modern technology, apps, and digital services that are essential in contemporary Chinese society. This knowledge will help you navigate China's digital landscape with confidence!",
      keyPoints: [
        'Vocabulary for modern devices and technology',
        'Chinese digital platforms and applications',
        'Internet and social media terminology',
        'Digital payment and service vocabulary',
        'Technology trends in Chinese society'
      ],
      vocabulary: [
        { word: '智能手机', translation: 'smartphone', pronunciation: 'zhì néng shǒu jī' },
        { word: '平板电脑', translation: 'tablet computer', pronunciation: 'píng bǎn diàn nǎo' },
        { word: '笔记本电脑', translation: 'laptop', pronunciation: 'bǐ jì běn diàn nǎo' },
        { word: '应用程序', translation: 'application/app', pronunciation: 'yìng yòng chéng xù' },
        { word: '软件', translation: 'software', pronunciation: 'ruǎn jiàn' },
        { word: '下载', translation: 'to download', pronunciation: 'xià zǎi' },
        { word: '上传', translation: 'to upload', pronunciation: 'shàng chuán' },
        { word: '网络', translation: 'internet/network', pronunciation: 'wǎng luò' },
        { word: '无线网', translation: 'Wi-Fi', pronunciation: 'wú xiàn wǎng' },
        { word: '流量', translation: 'data (mobile)', pronunciation: 'liú liàng' },
        { word: '充电', translation: 'to charge (battery)', pronunciation: 'chōng diàn' },
        { word: '电子邮件', translation: 'email', pronunciation: 'diàn zǐ yóu jiàn' },
        { word: '视频会议', translation: 'video conference', pronunciation: 'shì pín huì yì' },
        { word: '二维码', translation: 'QR code', pronunciation: 'èr wéi mǎ' },
        { word: '支付宝', translation: 'Alipay', pronunciation: 'zhī fù bǎo' },
        { word: '微信支付', translation: 'WeChat Pay', pronunciation: 'wēi xìn zhī fù' },
        { word: '直播', translation: 'livestream', pronunciation: 'zhí bō' },
        { word: '网购', translation: 'online shopping', pronunciation: 'wǎng gòu' },
        { word: '外卖', translation: 'food delivery', pronunciation: 'wài mài' }
      ],
      grammarPoints: [
        'The structure 用...来... (yòng...lái...) for expressing purpose',
        'The structure 通过 (tōng guò) meaning "through/by means of"',
        'The structure 越来越... (yuè lái yuè...) for describing trends',
        'The structure 不但...而且... (bù dàn...ér qiě...) meaning "not only...but also..."',
        'The structure 对...有帮助 (duì...yǒu bāng zhù) meaning "helpful for..."'
      ],
      culturalNote: "China has developed its own digital ecosystem with platforms that often have no direct Western equivalents. WeChat is far more than a messaging app - it's an all-in-one platform for communication, payments, services, and even official documentation. Mobile payments through WeChat and Alipay have made China nearly cashless in urban areas, with even street vendors accepting digital payments via QR codes. The Chinese internet is highly mobile-centric, with many services designed primarily for smartphone use rather than desktop. Digital trends move extremely quickly in China, with new apps and platforms gaining millions of users in short periods. Understanding this digital landscape is essential for anyone living in or doing business with China.",
      dialogue: [
        { speaker: '王明 (Wáng Míng)', text: '李娜，你用什么应用程序和家人联系？', translation: 'Li Na, what apps do you use to contact your family?' },
        { speaker: '李娜 (Lǐ Nà)', text: '我主要用微信。在中国，几乎每个人都用微信。', translation: 'I mainly use WeChat. In China, almost everyone uses WeChat.' },
        { speaker: '王明 (Wáng Míng)', text: '是的，微信真方便。你用微信支付吗？', translation: 'Yes, WeChat is very convenient. Do you use WeChat Pay?' },
        { speaker: '李娜 (Lǐ Nà)', text: '当然！我不但用微信支付，而且用支付宝。现在出门都不用带钱包了。', translation: 'Of course! I not only use WeChat Pay but also Alipay. Now I don\'t need to bring a wallet when going out.' },
        { speaker: '王明 (Wáng Míng)', text: '中国的移动支付发展得真快！你经常网购吗？', translation: 'China\'s mobile payment has developed so quickly! Do you often shop online?' },
        { speaker: '李娜 (Lǐ Nà)', text: '是的，我经常在淘宝和京东买东西。我也经常用美团点外卖。', translation: 'Yes, I often buy things on Taobao and JD.com. I also frequently order food delivery through Meituan.' },
        { speaker: '王明 (Wáng Míng)', text: '我发现中国人很喜欢看直播，是吗？', translation: 'I\'ve noticed that Chinese people really like watching livestreams, is that right?' },
        { speaker: '李娜 (Lǐ Nà)', text: '对，直播现在很流行。人们通过直播学习、购物或者娱乐。', translation: 'Yes, livestreams are very popular now. People learn, shop, or entertain themselves through livestreams.' },
        { speaker: '王明 (Wáng Míng)', text: '科技真的改变了我们的生活方式。', translation: 'Technology has really changed our way of life.' },
        { speaker: '李娜 (Lǐ Nà)', text: '是啊，中国的数字化程度越来越高，生活越来越方便。', translation: 'Yes, China\'s level of digitalization is getting higher and higher, making life more and more convenient.' }
      ],
      exercises: [
        {
          id: 'zh-ex7-5-1',
          type: 'multipleChoice',
          question: 'According to the dialogue, what has made it unnecessary to carry a wallet in China?',
          options: ['信用卡', '移动支付', '现金', '银行卡'],
          correctAnswer: '移动支付',
          explanation: 'According to the dialogue, mobile payment (移动支付) has made it unnecessary to carry a wallet in China.'
        },
        {
          id: 'zh-ex7-5-2',
          type: 'matching',
          question: 'Match the Chinese technology terms with their English meanings',
          pairs: [
            { left: '智能手机', right: 'smartphone' },
            { left: '应用程序', right: 'app' },
            { left: '二维码', right: 'QR code' },
            { left: '直播', right: 'livestream' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex7-5-3',
          type: 'translation',
          question: 'Translate to Chinese: "I use WeChat to contact my Chinese friends"',
          sourceText: 'I use WeChat to contact my Chinese friends',
          targetLanguage: 'zh',
          correctAnswer: '我用微信联系我的中国朋友',
          hints: ['Use 用...联系 for "use...to contact"', '微信 is "WeChat"'],
          explanation: '我用微信联系我的中国朋友 correctly expresses using an app for communication purposes.'
        },
        {
          id: 'zh-ex7-5-4',
          type: 'fillBlank',
          question: 'Complete: "在中国，人们经常用手机_____食物。" (In China, people often use their phones to order food delivery.)',
          options: ['买', '点外卖', '做', '吃'],
          correctAnswer: '点外卖',
          explanation: '点外卖 (diǎn wài mài) means "to order food delivery" in Chinese.'
        },
        {
          id: 'zh-ex7-5-5',
          type: 'writing',
          question: 'Write a paragraph describing how you use technology to communicate with friends and family',
          correctAnswer: '我经常用不同的应用程序和朋友家人联系。我用微信和中国朋友聊天，发消息和语音。和家人，我通常用视频通话，这样可以看到他们。我也喜欢在社交媒体上分享照片，让朋友知道我的生活。科技让沟通变得更方便了。',
          explanation: 'Excellent! You\'ve described various communication technologies and how you use them with different people in your life.'
        }
      ]
    },
    {
      id: 'zh-7-6',
      title: '综合实践：沟通技巧 Comprehensive Practice: Communication Skills',
      description: 'Put everything together in realistic communication scenarios',
      duration: 40,
      type: 'practice',
      status: 'locked',
      completionReward: 350,
      aiIntroduction: "恭喜你！You've learned so much about communication in Chinese! Now let's put everything together in realistic scenarios. This comprehensive practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to communicate effectively across various channels in Chinese!",
      keyPoints: [
        'Integrating vocabulary from all previous lessons',
        'Applying grammar in complex communication scenarios',
        'Navigating multiple communication channels',
        'Adapting language for different contexts and relationships',
        'Demonstrating cultural awareness in Chinese communication'
      ],
      vocabulary: [
        { word: '沟通', translation: 'to communicate', pronunciation: 'gōu tōng' },
        { word: '交流', translation: 'to exchange/communicate', pronunciation: 'jiāo liú' },
        { word: '表达', translation: 'to express', pronunciation: 'biǎo dá' },
        { word: '理解', translation: 'to understand', pronunciation: 'lǐ jiě' },
        { word: '误会', translation: 'misunderstanding', pronunciation: 'wù huì' },
        { word: '清楚', translation: 'clear', pronunciation: 'qīng chu' },
        { word: '模糊', translation: 'vague/unclear', pronunciation: 'mó hu' },
        { word: '直接', translation: 'direct', pronunciation: 'zhí jiē' },
        { word: '委婉', translation: 'indirect/tactful', pronunciation: 'wěi wǎn' },
        { word: '正式', translation: 'formal', pronunciation: 'zhèng shì' },
        { word: '非正式', translation: 'informal', pronunciation: 'fēi zhèng shì' }
      ],
      grammarPoints: [
        'Review of all previous grammar structures',
        'Complex sentence formation',
        'Combining multiple grammar points',
        'Practical application of learned patterns',
        'Register variation (formal vs. informal language)'
      ],
      culturalNote: "Effective communication in Chinese contexts requires understanding both linguistic and cultural elements. Chinese communication often values harmony (和谐) over direct expression, especially in conflict situations. Context and relationship significantly influence communication style - what's appropriate with friends may be inappropriate in professional settings. Non-verbal communication, including facial expressions and body language, plays an important role. The concept of 'face' (面子) remains relevant in all forms of communication, with saving face (for yourself and others) being a key consideration. Modern Chinese communication blends traditional values with contemporary directness, creating a dynamic communication environment that varies by generation, region, and context.",
      dialogue: [
        { speaker: '场景一：电话通话 (Scene 1: Phone Call)', text: '', translation: '' },
        { speaker: '王明 (Wáng Míng)', text: '喂，请问是张教授吗？', translation: 'Hello, may I ask if this is Professor Zhang?' },
        { speaker: '张教授 (Zhāng jiàoshòu)', text: '是的，我是张教授。请问您是？', translation: 'Yes, this is Professor Zhang. May I ask who\'s calling?' },
        { speaker: '王明 (Wáng Míng)', text: '张教授，您好！我是王明，您的学生。我想请问您明天有空见面吗？', translation: 'Hello, Professor Zhang! This is Wang Ming, your student. I\'d like to ask if you\'re available to meet tomorrow?' },
        { speaker: '张教授 (Zhāng jiàoshòu)', text: '王明，你好！明天下午三点以后我有空。', translation: 'Hello, Wang Ming! I\'m available after 3 PM tomorrow.' },
        { speaker: '场景二：微信聊天 (Scene 2: WeChat Chat)', text: '', translation: '' },
        { speaker: '李娜 (Lǐ Nà)', text: '【微信消息】王明，在吗？我们今晚的聚会改时间了。', translation: '[WeChat message] Wang Ming, are you there? The time for our gathering tonight has changed.' },
        { speaker: '王明 (Wáng Míng)', text: '【微信消息】在呢。改到什么时候了？', translation: '[WeChat message] I\'m here. What time has it been changed to?' },
        { speaker: '李娜 (Lǐ Nà)', text: '【微信消息】改到八点了，因为张华要加班。', translation: '[WeChat message] Changed to 8 o\'clock, because Zhang Hua has to work overtime.' },
        { speaker: '王明 (Wáng Míng)', text: '【微信消息】没问题，我八点可以到。地点还是老地方吗？', translation: '[WeChat message] No problem, I can be there at 8. Is the location still the same place?' },
        { speaker: '场景三：面对面交流 (Scene 3: Face-to-face Communication)', text: '', translation: '' },
        { speaker: '王明 (Wáng Míng)', text: '李老师，我觉得这个项目的计划有些问题。', translation: 'Teacher Li, I think there are some issues with the plan for this project.' },
        { speaker: '李老师 (Lǐ lǎoshī)', text: '哦？你有什么具体的想法？', translation: 'Oh? What specific thoughts do you have?' },
        { speaker: '王明 (Wáng Míng)', text: '我认为时间安排太紧了。虽然计划很好，但是我们需要更多时间来完成。', translation: 'I think the schedule is too tight. Although the plan is good, we need more time to complete it.' },
        { speaker: '李老师 (Lǐ lǎoshī)', text: '嗯，你说得有道理。我们可以讨论一下如何调整时间表。', translation: 'Hmm, you make a good point. We can discuss how to adjust the schedule.' }
      ],
      exercises: [
        {
          id: 'zh-ex7-6-1',
          type: 'multipleChoice',
          question: 'Which communication style is more valued in traditional Chinese culture?',
          options: ['直接表达不满', '公开批评', '委婉表达意见', '大声争论'],
          correctAnswer: '委婉表达意见',
          explanation: 'Tactful expression of opinions (委婉表达意见) is more valued in traditional Chinese culture than direct criticism or confrontation.'
        },
        {
          id: 'zh-ex7-6-2',
          type: 'ordering',
          question: 'Arrange these phrases to form a polite way to express disagreement',
          items: ['但是我认为', '我明白你的意思', '我们可以考虑其他方案', '这个方法可能有些问题'],
          correctOrder: ['我明白你的意思', '但是我认为', '这个方法可能有些问题', '我们可以考虑其他方案'],
          correctAnswer: '我明白你的意思 但是我认为 这个方法可能有些问题 我们可以考虑其他方案',
          explanation: 'A polite disagreement in Chinese often follows this pattern: acknowledge → introduce disagreement → identify issue → suggest alternative'
        },
        {
          id: 'zh-ex7-6-3',
          type: 'translation',
          question: 'Translate this complex communication to Chinese: "I\'d like to schedule a meeting with you next week to discuss our project, but if you\'re busy, we can also talk by phone"',
          sourceText: 'I\'d like to schedule a meeting with you next week to discuss our project, but if you\'re busy, we can also talk by phone',
          targetLanguage: 'zh',
          correctAnswer: '我想下周和你安排一个会议讨论我们的项目，但是如果你很忙，我们也可以通过电话交流',
          hints: ['Use 安排 for "schedule"', '如果...很忙 means "if...busy"'],
          explanation: 'This sentence combines meeting scheduling with a flexible alternative option, showing consideration for the other person.'
        },
        {
          id: 'zh-ex7-6-4',
          type: 'speaking',
          question: 'Practice this complex sentence: "Although I prefer face-to-face communication, video calls are also convenient when we can\'t meet in person"',
          correctAnswer: '虽然我更喜欢面对面交流，但是当我们不能见面时，视频通话也很方便',
          explanation: 'This sentence uses the 虽然...但是... structure to compare communication preferences while acknowledging alternatives.'
        },
        {
          id: 'zh-ex7-6-5',
          type: 'writing',
          question: 'Write a paragraph describing how you communicate with different people (friends, family, teachers) using different methods',
          correctAnswer: '我用不同的方式和不同的人交流。和朋友，我主要用微信发消息和语音，语气比较轻松，也用很多表情。和家人，我喜欢视频通话，这样可以看到他们的表情。和老师交流时，我会用更正式的语言，通常通过邮件或者预约面谈。我认为根据关系和场合选择合适的交流方式很重要。',
          explanation: 'Excellent! You\'ve described different communication methods for various relationships, showing awareness of appropriate register and channel selection.'
        }
      ]
    }
  ]
};

export { chapterSeven, type Chapter, type Exercise, type Lesson };
