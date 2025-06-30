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
    title: '日常生活 (Daily Life)',
    description: 'Master essential phone conversations and daily communication in Chinese',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 240, // 4 hours total
    difficulty: 'A2',
    culturalTheme: 'Modern Chinese Communication and Social Interactions',
    objectives: [
      'Master phone conversation etiquette and vocabulary',
      'Learn to make appointments and arrangements in Chinese',
      'Develop skills for asking for help and favors appropriately',
      'Understand Chinese phone number systems and formats',
      'Navigate social relationships through proper communication'
    ],
    totalXP: 1800,
    lessons: [
      {
        id: 'zh-7-1',
        title: '电话用语 Phone Conversation Basics',
        description: 'Learn essential vocabulary and expressions for phone conversations',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！I'm 李老师 (Teacher Li). Today we'll learn the essential vocabulary and expressions for phone conversations in Chinese. Phone calls are a crucial part of daily communication in China, and knowing the proper etiquette will help you navigate social and professional situations with confidence. Let's master these important skills together!",
        keyPoints: [
          'Essential phone conversation vocabulary and phrases',
          'Proper phone etiquette in Chinese culture',
          'Making appointments with teachers and friends',
          'Asking for help and favors politely',
          'Understanding Chinese phone number system'
        ],
        vocabulary: [
          { word: '电话', translation: 'telephone/phone', pronunciation: 'diàn huà' },
          { word: '手机', translation: 'mobile phone/cell phone', pronunciation: 'shǒu jī' },
          { word: '打电话', translation: 'to make a phone call', pronunciation: 'dǎ diàn huà' },
          { word: '接电话', translation: 'to answer the phone', pronunciation: 'jiē diàn huà' },
          { word: '挂电话', translation: 'to hang up the phone', pronunciation: 'guà diàn huà' },
          { word: '喂', translation: 'hello (phone greeting)', pronunciation: 'wéi' },
          { word: '请问', translation: 'excuse me/may I ask', pronunciation: 'qǐng wèn' },
          { word: '是', translation: 'is/yes (confirming identity)', pronunciation: 'shì' },
          { word: '您好', translation: 'hello (formal)', pronunciation: 'nín hǎo' },
          { word: '请稍等', translation: 'please wait a moment', pronunciation: 'qǐng shāo děng' },
          { word: '听不清', translation: 'can\'t hear clearly', pronunciation: 'tīng bù qīng' },
          { word: '电话号码', translation: 'phone number', pronunciation: 'diàn huà hào mǎ' },
          { word: '通话', translation: 'call/conversation', pronunciation: 'tōng huà' },
          { word: '信号', translation: 'signal', pronunciation: 'xìn hào' },
          { word: '回电', translation: 'to call back', pronunciation: 'huí diàn' }
        ],
        grammarPoints: [
          'The verb 打 (dǎ) with objects like 电话 (diàn huà)',
          'The structure 请问 (qǐng wèn) for polite inquiries',
          'The particle 吗 (ma) for yes/no questions',
          'The structure 能...吗？(néng...ma?) for "Can you...?"',
          'The adverb 请 (qǐng) for polite requests'
        ],
        culturalNote: "Phone etiquette in China has some unique characteristics. When answering the phone, Chinese people typically say '喂' (wéi) rather than stating their name. It's considered polite to identify yourself when making a call, especially in professional contexts. Chinese phone numbers have a specific format: mobile numbers start with 1 and have 11 digits total (e.g., 139-XXXX-XXXX), while landlines include city codes (e.g., 010 for Beijing). WeChat voice calls are increasingly common and sometimes preferred over traditional phone calls.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '喂，请问是王老师吗？', translation: 'Hello, may I ask if this is Teacher Wang?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '是的，我是。请问您是？', translation: 'Yes, it is. May I ask who\'s calling?' },
          { speaker: '李明 (Lǐ Míng)', text: '王老师，您好！我是李明，您的学生。', translation: 'Hello, Teacher Wang! This is Li Ming, your student.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '李明，你好！有什么事吗？', translation: 'Hello, Li Ming! What can I do for you?' },
          { speaker: '李明 (Lǐ Míng)', text: '我想问一下，明天的考试是几点开始？', translation: 'I wanted to ask, what time does the exam start tomorrow?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '明天上午九点开始，请不要迟到。', translation: 'It starts at 9 AM tomorrow. Please don\'t be late.' },
          { speaker: '李明 (Lǐ Míng)', text: '好的，我知道了。谢谢您！', translation: 'Okay, I understand. Thank you!' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '不客气。还有其他问题吗？', translation: 'You\'re welcome. Do you have any other questions?' },
          { speaker: '李明 (Lǐ Míng)', text: '没有了，谢谢。再见！', translation: 'No more questions, thank you. Goodbye!' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '再见！', translation: 'Goodbye!' }
        ],
        exercises: [
          {
            id: 'zh-ex7-1-1',
            type: 'multipleChoice',
            question: 'What is the appropriate greeting when answering the phone in Chinese?',
            options: ['你好', '喂', '再见', '请问'],
            correctAnswer: '喂',
            explanation: '喂 (wéi) is the standard greeting when answering the phone in Chinese, similar to "hello" in English phone conversations.'
          },
          {
            id: 'zh-ex7-1-2',
            type: 'matching',
            question: 'Match the Chinese phone terms with their English translations',
            pairs: [
              { left: '打电话', right: 'to make a phone call' },
              { left: '接电话', right: 'to answer the phone' },
              { left: '挂电话', right: 'to hang up the phone' },
              { left: '回电', right: 'to call back' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex7-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "Hello, may I speak to Teacher Zhang?"',
            sourceText: 'Hello, may I speak to Teacher Zhang?',
            targetLanguage: 'zh',
            correctAnswer: '喂，请问张老师在吗？',
            hints: ['Use 喂 for phone greeting', '请问 for polite inquiry', '在 means "is present"'],
            explanation: '喂，请问张老师在吗？is a polite way to ask if someone is available to speak on the phone.'
          },
          {
            id: 'zh-ex7-1-4',
            type: 'speaking',
            question: 'Practice saying: "This is Wang Wei, I\'d like to speak with Manager Li"',
            correctAnswer: '我是王伟，我想找李经理',
            explanation: 'This is a standard way to identify yourself and ask for someone on the phone.'
          },
          {
            id: 'zh-ex7-1-5',
            type: 'listening',
            question: 'Listen to the phone conversation and identify what time the appointment is scheduled for',
            audioUrl: 'phone-appointment-time.mp3',
            options: ['上午九点', '上午十点', '下午三点', '下午五点'],
            correctAnswer: '下午三点',
            explanation: 'Listen for 下午三点 (xià wǔ sān diǎn) meaning "3 PM" in the conversation.'
          }
        ]
      },
      {
        id: 'zh-7-2',
        title: '约会安排 Making Appointments',
        description: 'Learn to schedule meetings and make arrangements by phone',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "很好！Now that you've learned basic phone conversation skills, let's focus on making appointments and arrangements. In Chinese culture, clear scheduling is important for both social and professional relationships. Today we'll learn how to propose meeting times, confirm appointments, and reschedule when necessary. These skills are essential for building and maintaining relationships in Chinese society!",
        keyPoints: [
          'Vocabulary for scheduling and appointments',
          'Proposing and confirming meeting times',
          'Polite ways to reschedule or cancel',
          'Time expressions for future arrangements',
          'Cultural expectations around punctuality and scheduling'
        ],
        vocabulary: [
          { word: '约会', translation: 'appointment/date', pronunciation: 'yuē huì' },
          { word: '安排', translation: 'to arrange/arrangement', pronunciation: 'ān pái' },
          { word: '时间', translation: 'time', pronunciation: 'shí jiān' },
          { word: '日期', translation: 'date (calendar)', pronunciation: 'rì qī' },
          { word: '几点', translation: 'what time', pronunciation: 'jǐ diǎn' },
          { word: '方便', translation: 'convenient', pronunciation: 'fāng biàn' },
          { word: '有空', translation: 'to be free/available', pronunciation: 'yǒu kòng' },
          { word: '忙', translation: 'busy', pronunciation: 'máng' },
          { word: '确定', translation: 'to confirm', pronunciation: 'què dìng' },
          { word: '改变', translation: 'to change', pronunciation: 'gǎi biàn' },
          { word: '取消', translation: 'to cancel', pronunciation: 'qǔ xiāo' },
          { word: '推迟', translation: 'to postpone', pronunciation: 'tuī chí' },
          { word: '提前', translation: 'in advance/ahead of time', pronunciation: 'tí qián' },
          { word: '准时', translation: 'on time/punctual', pronunciation: 'zhǔn shí' },
          { word: '迟到', translation: 'to be late', pronunciation: 'chí dào' }
        ],
        grammarPoints: [
          'The structure 可以...吗？(kě yǐ...ma?) for "Can we...?"',
          'The adverb 先 (xiān) meaning "first"',
          'The structure 然后 (rán hòu) meaning "then/afterwards"',
          'The conjunction 如果 (rú guǒ) for "if" statements',
          'The structure 对...来说 (duì...lái shuō) meaning "for someone"'
        ],
        culturalNote: "Punctuality is highly valued in Chinese business culture, and being late can be seen as disrespectful. It's common to arrive 5-10 minutes early for appointments. When making arrangements, Chinese people often confirm multiple times before the actual meeting, sometimes the day before and again on the day of the appointment. This is not seen as excessive but as showing sincerity and respect. In social contexts, there's more flexibility, but clear communication about timing is still appreciated.",
        dialogue: [
          { speaker: '张明 (Zhāng Míng)', text: '喂，李老师吗？', translation: 'Hello, is this Teacher Li?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '是的，我是。', translation: 'Yes, it is.' },
          { speaker: '张明 (Zhāng Míng)', text: '李老师，您好！我是张明。我想约个时间跟您讨论我的论文。', translation: 'Hello, Teacher Li! This is Zhang Ming. I\'d like to make an appointment to discuss my thesis with you.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '好的。你什么时候有空？', translation: 'Okay. When are you free?' },
          { speaker: '张明 (Zhāng Míng)', text: '我周三下午和周四上午都有空。您呢？', translation: 'I\'m free Wednesday afternoon and Thursday morning. How about you?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '周三下午我有会议。周四上午十点可以吗？', translation: 'I have a meeting Wednesday afternoon. Is Thursday at 10 AM okay?' },
          { speaker: '张明 (Zhāng Míng)', text: '周四上午十点很好。我们在您的办公室见面吗？', translation: 'Thursday at 10 AM works well. Shall we meet in your office?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '是的，我的办公室在图书馆三楼，307房间。', translation: 'Yes, my office is on the third floor of the library, room 307.' },
          { speaker: '张明 (Zhāng Míng)', text: '好的，我知道了。如果有变化，我会提前通知您。', translation: 'Okay, I understand. If there are any changes, I\'ll let you know in advance.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '好的，周四见。', translation: 'Okay, see you on Thursday.' }
        ],
        exercises: [
          {
            id: 'zh-ex7-2-1',
            type: 'multipleChoice',
            question: 'How do you ask "When are you free?" in Chinese?',
            options: ['你什么时候？', '你有空吗？', '你什么时候有空？', '你忙吗？'],
            correctAnswer: '你什么时候有空？',
            explanation: '你什么时候有空？(nǐ shén me shí hou yǒu kòng) is the natural way to ask when someone is available.'
          },
          {
            id: 'zh-ex7-2-2',
            type: 'matching',
            question: 'Match the Chinese appointment terms with their English meanings',
            pairs: [
              { left: '约会', right: 'appointment' },
              { left: '确定', right: 'to confirm' },
              { left: '取消', right: 'to cancel' },
              { left: '推迟', right: 'to postpone' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex7-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "Is Monday afternoon convenient for you?"',
            sourceText: 'Is Monday afternoon convenient for you?',
            targetLanguage: 'zh',
            correctAnswer: '星期一下午你方便吗？',
            hints: ['Use 星期一 for "Monday"', '方便 means "convenient"'],
            explanation: '星期一下午你方便吗？asks if Monday afternoon works for someone\'s schedule.'
          },
          {
            id: 'zh-ex7-2-4',
            type: 'speaking',
            question: 'Practice saying: "I need to reschedule our appointment to next week"',
            correctAnswer: '我需要把我们的约会改到下周',
            explanation: 'This sentence uses 改到 (gǎi dào) meaning "change to" for rescheduling.'
          },
          {
            id: 'zh-ex7-2-5',
            type: 'fillBlank',
            question: 'Complete: "如果我___，我会提前通知你。" (If I\'m going to be late, I\'ll notify you in advance)',
            options: ['有空', '迟到', '准时', '取消'],
            correctAnswer: '迟到',
            explanation: '迟到 (chí dào) means "to be late" and fits in this sentence about notifying someone of a delay.'
          }
        ]
      },
      {
        id: 'zh-7-3',
        title: '请求帮助 Asking for Help',
        description: 'Learn to ask for assistance and favors politely over the phone',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "做得好！Asking for help appropriately is an important social skill in any culture. In Chinese society, there are specific ways to make requests that show respect while maintaining relationships. Today we'll learn how to ask for assistance, make polite requests, and express gratitude appropriately. These skills will help you navigate both everyday situations and more complex social interactions!",
        keyPoints: [
          'Vocabulary for making requests and asking for help',
          'Polite expressions and softening phrases',
          'Appropriate ways to express urgency',
          'Showing gratitude for assistance',
          'Cultural expectations around asking for and offering help'
        ],
        vocabulary: [
          { word: '帮助', translation: 'help/assistance', pronunciation: 'bāng zhù' },
          { word: '帮忙', translation: 'to help/give assistance', pronunciation: 'bāng máng' },
          { word: '请求', translation: 'request', pronunciation: 'qǐng qiú' },
          { word: '麻烦', translation: 'to trouble/bother', pronunciation: 'má fan' },
          { word: '能不能', translation: 'can or cannot', pronunciation: 'néng bù néng' },
          { word: '可以吗', translation: 'is it okay', pronunciation: 'kě yǐ ma' },
          { word: '需要', translation: 'to need', pronunciation: 'xū yào' },
          { word: '急', translation: 'urgent', pronunciation: 'jí' },
          { word: '重要', translation: 'important', pronunciation: 'zhòng yào' },
          { word: '感谢', translation: 'to thank/appreciate', pronunciation: 'gǎn xiè' },
          { word: '不好意思', translation: 'sorry/excuse me', pronunciation: 'bù hǎo yì si' },
          { word: '愿意', translation: 'willing', pronunciation: 'yuàn yì' },
          { word: '方便的话', translation: 'if it\'s convenient', pronunciation: 'fāng biàn de huà' },
          { word: '尽快', translation: 'as soon as possible', pronunciation: 'jǐn kuài' },
          { word: '回复', translation: 'to reply', pronunciation: 'huí fù' }
        ],
        grammarPoints: [
          'The structure 能不能 (néng bù néng) for making requests',
          'The structure 可以...吗？(kě yǐ...ma?) for asking permission',
          'The adverb 请 (qǐng) for polite requests',
          'The structure 麻烦你 (má fan nǐ) as a polite way to make requests',
          'The structure 如果...就... (rú guǒ...jiù...) for conditional statements'
        ],
        culturalNote: "In Chinese culture, there's a concept called 'face' (面子, miàn zi) that influences how people ask for and offer help. When asking for assistance, it's important to acknowledge that you're causing trouble for the other person and to express gratitude appropriately. Chinese people often use indirect language when making requests to show respect and avoid imposing. Reciprocity is also important - if someone helps you, there's an expectation that you'll return the favor in the future.",
        dialogue: [
          { speaker: '小王 (Xiǎo Wáng)', text: '喂，小李吗？', translation: 'Hello, is this Xiao Li?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '是的，我是。小王？', translation: 'Yes, it is. Xiao Wang?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '对，是我。小李，不好意思，我有个忙想请你帮一下。', translation: 'Yes, it\'s me. Xiao Li, I\'m sorry, but I have a favor to ask you.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '没关系，什么事？', translation: 'No problem, what is it?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我明天有个重要的面试，但是我的车坏了。你能不能明天早上开车送我去？', translation: 'I have an important interview tomorrow, but my car broke down. Could you drive me there tomorrow morning?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '几点的面试？', translation: 'What time is the interview?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '上午十点，但是我想提前一小时到那里。', translation: 'At 10 AM, but I want to arrive an hour early.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '没问题，我可以帮你。明天早上八点半我去接你，可以吗？', translation: 'No problem, I can help you. I\'ll pick you up at 8:30 tomorrow morning, is that okay?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '太好了！非常感谢你，小李。', translation: 'Great! Thank you so much, Xiao Li.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '别客气，朋友之间应该互相帮助。', translation: 'Don\'t mention it, friends should help each other.' }
        ],
        exercises: [
          {
            id: 'zh-ex7-3-1',
            type: 'multipleChoice',
            question: 'What is a polite way to begin asking for a favor in Chinese?',
            options: ['你必须帮我', '我命令你', '不好意思，我有个忙想请你帮一下', '你应该帮我'],
            correctAnswer: '不好意思，我有个忙想请你帮一下',
            explanation: '不好意思，我有个忙想请你帮一下 (bù hǎo yì si, wǒ yǒu gè máng xiǎng qǐng nǐ bāng yí xià) is a polite way to begin asking for help.'
          },
          {
            id: 'zh-ex7-3-2',
            type: 'matching',
            question: 'Match the Chinese request phrases with their English meanings',
            pairs: [
              { left: '能不能', right: 'could you' },
              { left: '麻烦你', right: 'trouble you' },
              { left: '请帮忙', right: 'please help' },
              { left: '如果方便的话', right: 'if it\'s convenient' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex7-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "Could you help me translate this document?"',
            sourceText: 'Could you help me translate this document?',
            targetLanguage: 'zh',
            correctAnswer: '你能帮我翻译这个文件吗？',
            hints: ['Use 能 for "could"', '帮 means "help"', '翻译 means "translate"'],
            explanation: '你能帮我翻译这个文件吗？is a polite way to ask for help with translation.'
          },
          {
            id: 'zh-ex7-3-4',
            type: 'speaking',
            question: 'Practice saying: "I\'m sorry to bother you, but I need your help"',
            correctAnswer: '对不起打扰你，但是我需要你的帮助',
            explanation: 'This is a polite way to acknowledge you\'re causing trouble while asking for help.'
          },
          {
            id: 'zh-ex7-3-5',
            type: 'writing',
            question: 'Write a message asking a friend to help you move to a new apartment',
            correctAnswer: '你好！不好意思麻烦你，我下周要搬到新公寓，你能帮我搬家吗？我很感谢你的帮助。',
            explanation: 'Good! You\'ve included a polite opening, explained the situation, made a clear request, and expressed gratitude.'
          }
        ]
      },
      {
        id: 'zh-7-4',
        title: '电话号码 Phone Numbers',
        description: 'Learn to exchange and understand phone numbers in Chinese',
        duration: 20,
        type: 'lesson',
        status: 'locked',
        completionReward: 180,
        aiIntroduction: "很好！Understanding and communicating phone numbers correctly is essential for daily life in China. Today we'll learn how Chinese phone numbers are structured, how to ask for and give phone numbers, and how to handle communication challenges. This practical knowledge will help you connect with Chinese friends, colleagues, and services!",
        keyPoints: [
          'Chinese phone number structure and formats',
          'Asking for and giving phone numbers',
          'Number pronunciation in phone contexts',
          'Handling miscommunication with numbers',
          'Mobile communication apps in China'
        ],
        vocabulary: [
          { word: '电话号码', translation: 'phone number', pronunciation: 'diàn huà hào mǎ' },
          { word: '手机号', translation: 'mobile number', pronunciation: 'shǒu jī hào' },
          { word: '区号', translation: 'area code', pronunciation: 'qū hào' },
          { word: '号码', translation: 'number', pronunciation: 'hào mǎ' },
          { word: '多少', translation: 'how many/how much', pronunciation: 'duō shao' },
          { word: '重复', translation: 'to repeat', pronunciation: 'chóng fù' },
          { word: '记下', translation: 'to write down/note', pronunciation: 'jì xià' },
          { word: '输入', translation: 'to input', pronunciation: 'shū rù' },
          { word: '保存', translation: 'to save', pronunciation: 'bǎo cún' },
          { word: '通讯录', translation: 'contacts/address book', pronunciation: 'tōng xùn lù' },
          { word: '微信', translation: 'WeChat', pronunciation: 'wēi xìn' },
          { word: '联系方式', translation: 'contact information', pronunciation: 'lián xì fāng shì' },
          { word: '加', translation: 'to add', pronunciation: 'jiā' },
          { word: '拨打', translation: 'to dial', pronunciation: 'bō dǎ' },
          { word: '短信', translation: 'text message', pronunciation: 'duǎn xìn' }
        ],
        grammarPoints: [
          'Numbers in Chinese phone contexts',
          'The question structure 您的电话号码是多少？(nín de diàn huà hào mǎ shì duō shao)',
          'The verb 加 (jiā) for adding contacts',
          'The structure 请您再说一遍 (qǐng nín zài shuō yí biàn) for asking someone to repeat',
          'The structure 我没听清 (wǒ méi tīng qīng) for indicating you didn\'t hear clearly'
        ],
        culturalNote: "Chinese mobile numbers always start with 1 and have 11 digits total. Different starting digits indicate different carriers (e.g., 139 for China Mobile). When reciting phone numbers, Chinese speakers often group digits in pairs or threes for clarity. In China, WeChat has largely replaced traditional phone calls for many people, especially younger generations. Asking for someone's WeChat ID (微信号, wēi xìn hào) is now as common as asking for their phone number. Business cards (名片, míng piàn) typically include both phone numbers and WeChat contact information.",
        dialogue: [
          { speaker: '王先生 (Wáng xiānsheng)', text: '李小姐，我们交换一下联系方式吧。', translation: 'Miss Li, let\'s exchange contact information.' },
          { speaker: '李小姐 (Lǐ xiǎojie)', text: '好的。您的电话号码是多少？', translation: 'Sure. What\'s your phone number?' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '我的手机号是139-8765-4321。', translation: 'My mobile number is 139-8765-4321.' },
          { speaker: '李小姐 (Lǐ xiǎojie)', text: '请您再说一遍，我没听清。', translation: 'Could you please repeat that? I didn\'t hear clearly.' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '139-8765-4321。您记下了吗？', translation: '139-8765-4321. Did you write it down?' },
          { speaker: '李小姐 (Lǐ xiǎojie)', text: '记下了。我的号码是138-2468-1357。', translation: 'Yes, I did. My number is 138-2468-1357.' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '您用微信吗？我们可以加微信。', translation: 'Do you use WeChat? We can add each other on WeChat.' },
          { speaker: '李小姐 (Lǐ xiǎojie)', text: '用，我的微信号和手机号一样。', translation: 'Yes, my WeChat ID is the same as my phone number.' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '好的，我待会儿加您。', translation: 'Great, I\'ll add you in a moment.' }
        ],
        exercises: [
          {
            id: 'zh-ex7-4-1',
            type: 'multipleChoice',
            question: 'How do you ask "What\'s your phone number?" in Chinese?',
            options: ['你的电话是什么？', '你的电话号码是多少？', '电话号码是？', '你有电话吗？'],
            correctAnswer: '你的电话号码是多少？',
            explanation: '你的电话号码是多少？(nǐ de diàn huà hào mǎ shì duō shao) is the standard way to ask for someone\'s phone number.'
          },
          {
            id: 'zh-ex7-4-2',
            type: 'listening',
            question: 'Listen to the phone number and select the correct option',
            audioUrl: 'phone-number-136.mp3',
            options: ['136-5792-4680', '136-5729-4680', '136-5792-4860', '136-5729-4860'],
            correctAnswer: '136-5792-4680',
            explanation: 'The number is 136-5792-4680, pronounced as yī sān liù - wǔ qī jiǔ èr - sì liù bā líng.'
          },
          {
            id: 'zh-ex7-4-3',
            type: 'speaking',
            question: 'Practice saying this phone number in Chinese: 150-2468-1357',
            correctAnswer: '一五零，二四六八，一三五七',
            explanation: 'Chinese phone numbers are typically read digit by digit, often grouped in patterns of 3-4-4 digits.'
          },
          {
            id: 'zh-ex7-4-4',
            type: 'translation',
            question: 'Translate to Chinese: "Could you please repeat that? I didn\'t hear clearly."',
            sourceText: 'Could you please repeat that? I didn\'t hear clearly.',
            targetLanguage: 'zh',
            correctAnswer: '请您再说一遍，我没听清。',
            hints: ['Use 请 for "please"', '再说一遍 means "say again"'],
            explanation: '请您再说一遍，我没听清 is a polite way to ask someone to repeat information you didn\'t catch.'
          },
          {
            id: 'zh-ex7-4-5',
            type: 'fillBlank',
            question: 'Complete: "我们可以___微信。" (We can add each other on WeChat)',
            options: ['用', '打', '加', '发'],
            correctAnswer: '加',
            explanation: '加 (jiā) is the correct verb for adding contacts on social media or messaging apps.'
          }
        ]
      },
      {
        id: 'zh-7-5',
        title: '电话中的问题 Phone Problems',
        description: 'Handle common issues and challenges during phone conversations',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 220,
        aiIntroduction: "加油！Even native speakers sometimes face challenges during phone conversations. Today we'll learn how to handle common phone problems like poor connections, misunderstandings, and technical issues. These practical phrases will help you navigate difficult situations and maintain effective communication!",
        keyPoints: [
          'Vocabulary for common phone problems',
          'Phrases for handling poor connections',
          'Strategies for clarifying misunderstandings',
          'Polite ways to end problematic calls',
          'Technical terms for mobile communication'
        ],
        vocabulary: [
          { word: '听不清', translation: 'can\'t hear clearly', pronunciation: 'tīng bù qīng' },
          { word: '听不到', translation: 'can\'t hear', pronunciation: 'tīng bù dào' },
          { word: '信号不好', translation: 'poor signal', pronunciation: 'xìn hào bù hǎo' },
          { word: '断线', translation: 'disconnected/call dropped', pronunciation: 'duàn xiàn' },
          { word: '噪音', translation: 'noise', pronunciation: 'zào yīn' },
          { word: '电池', translation: 'battery', pronunciation: 'diàn chí' },
          { word: '没电了', translation: 'out of battery', pronunciation: 'méi diàn le' },
          { word: '充电', translation: 'to charge', pronunciation: 'chōng diàn' },
          { word: '重新打', translation: 'to call again', pronunciation: 'chóng xīn dǎ' },
          { word: '声音', translation: 'voice/sound', pronunciation: 'shēng yīn' },
          { word: '大声一点', translation: 'speak louder', pronunciation: 'dà shēng yì diǎn' },
          { word: '慢一点', translation: 'slower', pronunciation: 'màn yì diǎn' },
          { word: '重复', translation: 'to repeat', pronunciation: 'chóng fù' },
          { word: '清楚', translation: 'clear', pronunciation: 'qīng chǔ' },
          { word: '模糊', translation: 'unclear/fuzzy', pronunciation: 'mó hu' }
        ],
        grammarPoints: [
          'The structure 能...吗？(néng...ma?) for requests',
          'The adverb 再 (zài) for repeated actions',
          'The structure 一点儿 (yì diǎnr) for "a little bit"',
          'The structure 越来越 (yuè lái yuè) for "more and more"',
          'The structure 好像 (hǎo xiàng) for "it seems like"'
        ],
        culturalNote: "In China, mobile network coverage is extensive but can still be spotty in rural areas or inside certain buildings. When faced with connection problems, Chinese speakers typically suggest practical solutions rather than complaining. It's common to end a problematic call with a promise to switch to text messaging (WeChat) instead. If you're having trouble understanding someone on the phone due to language barriers, it's perfectly acceptable to ask them to speak more slowly or to switch to written communication.",
        dialogue: [
          { speaker: '王明 (Wáng Míng)', text: '喂，李老师吗？', translation: 'Hello, is this Teacher Li?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '喂？你是谁？我听不太清楚。', translation: 'Hello? Who is this? I can\'t hear you clearly.' },
          { speaker: '王明 (Wáng Míng)', text: '我是王明。李老师，您能听到我说话吗？', translation: 'This is Wang Ming. Teacher Li, can you hear me?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '信号不太好。你能大声一点吗？', translation: 'The signal isn\'t very good. Can you speak louder?' },
          { speaker: '王明 (Wáng Míng)', text: '现在好一点吗？我想问问下周的考试...', translation: 'Is this better? I wanted to ask about next week\'s exam...' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '喂？喂？我好像听不到你了。', translation: 'Hello? Hello? I think I can\'t hear you anymore.' },
          { speaker: '王明 (Wáng Míng)', text: '李老师？您还在吗？', translation: 'Teacher Li? Are you still there?' },
          { speaker: '(电话断线)', text: '...', translation: '(call disconnected)' },
          { speaker: '王明 (Wáng Míng)', text: '(重新拨打)', translation: '(calls again)' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '喂，王明？', translation: 'Hello, Wang Ming?' },
          { speaker: '王明 (Wáng Míng)', text: '是的，李老师。刚才断线了。我们改用微信聊天吧，可能更清楚。', translation: 'Yes, Teacher Li. The call was disconnected. Let\'s switch to WeChat, it might be clearer.' }
        ],
        exercises: [
          {
            id: 'zh-ex7-5-1',
            type: 'multipleChoice',
            question: 'What should you say when you can\'t hear someone clearly on the phone?',
            options: ['我不想听', '我听不清楚', '我不明白', '我不知道'],
            correctAnswer: '我听不清楚',
            explanation: '我听不清楚 (wǒ tīng bù qīng chǔ) is the appropriate way to say you can\'t hear clearly.'
          },
          {
            id: 'zh-ex7-5-2',
            type: 'matching',
            question: 'Match the Chinese phone problem phrases with their English meanings',
            pairs: [
              { left: '信号不好', right: 'poor signal' },
              { left: '断线', right: 'call disconnected' },
              { left: '没电了', right: 'out of battery' },
              { left: '大声一点', right: 'speak louder' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex7-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "Can you please speak more slowly?"',
            sourceText: 'Can you please speak more slowly?',
            targetLanguage: 'zh',
            correctAnswer: '你能说慢一点吗？',
            hints: ['Use 能 for "can"', '慢一点 means "slower"'],
            explanation: '你能说慢一点吗？is a polite way to ask someone to speak at a slower pace.'
          },
          {
            id: 'zh-ex7-5-4',
            type: 'speaking',
            question: 'Practice saying: "I think we got disconnected, let me call you back"',
            correctAnswer: '我想我们断线了，我再给你打电话',
            explanation: 'This is a useful phrase when a call drops unexpectedly.'
          },
          {
            id: 'zh-ex7-5-5',
            type: 'writing',
            question: 'Write a message explaining that your phone battery is low and you need to end the call',
            correctAnswer: '对不起，我的手机快没电了，我们待会儿再聊吧。',
            explanation: 'Good! You\'ve explained the situation and suggested continuing the conversation later.'
          }
        ]
      },
      {
        id: 'zh-7-6',
        title: '留言和语音信箱 Messages and Voicemail',
        description: 'Learn to leave and understand phone messages in Chinese',
        duration: 22,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "太好了！Sometimes we can't reach people directly by phone. Today we'll learn how to leave clear messages, understand voicemail, and communicate effectively when direct conversation isn't possible. These skills are essential for both personal and professional communication in Chinese!",
        keyPoints: [
          'Vocabulary for leaving and receiving messages',
          'Structuring a clear voicemail message',
          'Common abbreviations in text messages',
          'Formal vs. casual message language',
          'Cultural expectations for response times'
        ],
        vocabulary: [
          { word: '留言', translation: 'to leave a message', pronunciation: 'liú yán' },
          { word: '语音信箱', translation: 'voicemail', pronunciation: 'yǔ yīn xìn xiāng' },
          { word: '录音', translation: 'recording', pronunciation: 'lù yīn' },
          { word: '回电', translation: 'to call back', pronunciation: 'huí diàn' },
          { word: '回复', translation: 'to reply', pronunciation: 'huí fù' },
          { word: '短信', translation: 'text message', pronunciation: 'duǎn xìn' },
          { word: '语音留言', translation: 'voice message', pronunciation: 'yǔ yīn liú yán' },
          { word: '收到', translation: 'received', pronunciation: 'shōu dào' },
          { word: '转告', translation: 'to pass on (a message)', pronunciation: 'zhuǎn gào' },
          { word: '通知', translation: 'to notify', pronunciation: 'tōng zhī' },
          { word: '联系', translation: 'to contact', pronunciation: 'lián xì' },
          { word: '稍后', translation: 'later/in a while', pronunciation: 'shāo hòu' },
          { word: '尽快', translation: 'as soon as possible', pronunciation: 'jǐn kuài' },
          { word: '回来', translation: 'to come back', pronunciation: 'huí lái' },
          { word: '不在', translation: 'not present/away', pronunciation: 'bú zài' }
        ],
        grammarPoints: [
          'The structure 请...转告... (qǐng...zhuǎn gào...) for "please tell...that..."',
          'The structure 麻烦 (má fan) as a polite request marker',
          'The adverb 已经 (yǐ jīng) meaning "already"',
          'The structure 一...就... (yī...jiù...) for "as soon as...then..."',
          'The structure 希望 (xī wàng) for expressing hopes or wishes'
        ],
        culturalNote: "In modern China, traditional voicemail is less common than in Western countries. Instead, voice messages sent through WeChat or other messaging apps are the preferred alternative when calls can't be completed. These voice messages can be listened to at the recipient's convenience. Text messages are also very popular, and Chinese people have developed a rich system of abbreviations and emoji usage. Response expectations are generally quick - in business contexts, responding within a few hours is expected, while friends might expect responses within minutes for non-urgent matters.",
        dialogue: [
          { speaker: '(电话铃声)', text: '嘟...嘟...嘟...', translation: 'Ring...ring...ring...' },
          { speaker: '语音信箱 (Yǔ yīn xìn xiāng)', text: '您好，您拨打的电话暂时无人接听，请在"嘀"声后留言。', translation: 'Hello, the person you\'re calling is unavailable. Please leave a message after the beep.' },
          { speaker: '张明 (Zhāng Míng)', text: '李老师，您好！我是张明。我打电话是想问一下明天的会议是在哪个教室。请您方便的时候回电给我。我的号码是135-8899-7766。谢谢您！', translation: 'Hello, Teacher Li! This is Zhang Ming. I\'m calling to ask which classroom tomorrow\'s meeting will be in. Please call me back when it\'s convenient. My number is 135-8899-7766. Thank you!' },
          { speaker: '(稍后)', text: '...', translation: '(Later)' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '喂，是张明吗？', translation: 'Hello, is this Zhang Ming?' },
          { speaker: '张明 (Zhāng Míng)', text: '是的，李老师。您收到我的留言了吗？', translation: 'Yes, Teacher Li. Did you receive my message?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '收到了。明天的会议在305教室，下午两点开始。', translation: 'Yes, I did. Tomorrow\'s meeting is in classroom 305, starting at 2 PM.' },
          { speaker: '张明 (Zhāng Míng)', text: '好的，我知道了。谢谢您回电！', translation: 'Okay, I understand. Thank you for calling back!' }
        ],
        exercises: [
          {
            id: 'zh-ex7-6-1',
            type: 'multipleChoice',
            question: 'What is the appropriate way to ask someone to call you back in Chinese?',
            options: ['给我回电话', '请您方便的时候回电给我', '你必须回电话', '回电话给我'],
            correctAnswer: '请您方便的时候回电给我',
            explanation: '请您方便的时候回电给我 (qǐng nín fāng biàn de shí hou huí diàn gěi wǒ) is a polite way to ask for a return call.'
          },
          {
            id: 'zh-ex7-6-2',
            type: 'ordering',
            question: 'Put these elements of a good voicemail message in the correct order',
            items: ['留下联系方式', '说明来电目的', '自我介绍', '礼貌结束', '问候对方'],
            correctOrder: ['问候对方', '自我介绍', '说明来电目的', '留下联系方式', '礼貌结束'],
            correctAnswer: '问候对方 自我介绍 说明来电目的 留下联系方式 礼貌结束',
            explanation: 'A good voicemail follows this structure: greeting → self-introduction → purpose of call → contact information → polite closing'
          },
          {
            id: 'zh-ex7-6-3',
            type: 'translation',
            question: 'Translate to Chinese: "Please tell him that I called"',
            sourceText: 'Please tell him that I called',
            targetLanguage: 'zh',
            correctAnswer: '请告诉他我打电话了',
            hints: ['Use 告诉 for "tell"', '打电话 means "called"'],
            explanation: '请告诉他我打电话了 is how you would ask someone to pass on a message about your call.'
          },
          {
            id: 'zh-ex7-6-4',
            type: 'speaking',
            question: 'Practice leaving this voicemail message: "Hello, this is Wang Wei. I\'m calling about tomorrow\'s meeting. Please call me back at 139-8765-4321. Thank you!"',
            correctAnswer: '您好，我是王伟。我打电话是关于明天的会议。请回电给我，我的号码是139-8765-4321。谢谢！',
            explanation: 'This message includes all the essential elements: greeting, identification, purpose, contact information, and closing.'
          },
          {
            id: 'zh-ex7-6-5',
            type: 'listening',
            question: 'Listen to the voicemail and identify what the caller wants',
            audioUrl: 'voicemail-message.mp3',
            options: ['取消约会', '改变会议时间', '询问地址', '借书'],
            correctAnswer: '改变会议时间',
            explanation: 'The caller wants to change the meeting time (改变会议时间, gǎi biàn huì yì shí jiān).'
          }
        ]
      },
      {
        id: 'zh-7-7',
        title: '电话礼仪 Phone Etiquette',
        description: 'Master cultural expectations and proper manners for phone communication',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 220,
        aiIntroduction: "非常好！Phone etiquette varies across cultures, and understanding Chinese expectations will help you make a positive impression. Today we'll explore the unwritten rules of phone communication in China, from appropriate greeting times to conversation closings. These cultural insights will help you navigate Chinese social and professional relationships with confidence!",
        keyPoints: [
          'Cultural expectations for phone communication',
          'Appropriate calling times and frequency',
          'Formal vs. informal phone language',
          'Proper ways to end conversations',
          'Digital communication etiquette in China'
        ],
        vocabulary: [
          { word: '礼仪', translation: 'etiquette', pronunciation: 'lǐ yí' },
          { word: '尊重', translation: 'respect', pronunciation: 'zūn zhòng' },
          { word: '打扰', translation: 'to disturb/bother', pronunciation: 'dǎ rǎo' },
          { word: '合适', translation: 'appropriate/suitable', pronunciation: 'hé shì' },
          { word: '正式', translation: 'formal', pronunciation: 'zhèng shì' },
          { word: '非正式', translation: 'informal', pronunciation: 'fēi zhèng shì' },
          { word: '称呼', translation: 'form of address', pronunciation: 'chēng hu' },
          { word: '职位', translation: 'position/title', pronunciation: 'zhí wèi' },
          { word: '长辈', translation: 'elder/senior', pronunciation: 'zhǎng bèi' },
          { word: '晚辈', translation: 'younger generation', pronunciation: 'wǎn bèi' },
          { word: '简短', translation: 'brief/concise', pronunciation: 'jiǎn duǎn' },
          { word: '耐心', translation: 'patient', pronunciation: 'nài xīn' },
          { word: '打断', translation: 'to interrupt', pronunciation: 'dǎ duàn' },
          { word: '结束', translation: 'to end/conclude', pronunciation: 'jié shù' },
          { word: '告别', translation: 'to say goodbye', pronunciation: 'gào bié' }
        ],
        grammarPoints: [
          'The structure 应该 (yīng gāi) for expressing obligations',
          'The structure 最好 (zuì hǎo) for recommendations',
          'The structure 不要 (bú yào) for prohibitions',
          'The structure 即使...也... (jí shǐ...yě...) for "even if...still..."',
          'The structure 无论...都... (wú lùn...dōu...) for "no matter what...still..."'
        ],
        culturalNote: "Phone etiquette in China reflects broader cultural values of respect, hierarchy, and relationship maintenance. Calling during meal times (12-1 PM, 6-7 PM) or late at night (after 9 PM) is generally avoided unless it's urgent or pre-arranged. When calling seniors or superiors, using proper titles is essential. Business calls should be made during work hours, while personal calls to friends are more flexible. Chinese people often end calls with practical arrangements or promises to meet, reinforcing the relationship. In professional contexts, it's common to follow up important phone conversations with a text message or email summarizing key points.",
        dialogue: [
          { speaker: '王经理 (Wáng jīnglǐ)', text: '喂，您好！', translation: 'Hello!' },
          { speaker: '李先生 (Lǐ xiānsheng)', text: '王经理，您好！我是李明。很抱歉这么晚打扰您。', translation: 'Hello, Manager Wang! This is Li Ming. I\'m very sorry to disturb you so late.' },
          { speaker: '王经理 (Wáng jīnglǐ)', text: '没关系，李先生。有什么事吗？', translation: 'It\'s alright, Mr. Li. What can I do for you?' },
          { speaker: '李先生 (Lǐ xiānsheng)', text: '我想确认一下明天的会议时间。如果现在不方便，我可以明天再打电话。', translation: 'I wanted to confirm the meeting time for tomorrow. If it\'s not convenient now, I can call again tomorrow.' },
          { speaker: '王经理 (Wáng jīnglǐ)', text: '现在没问题。会议是上午十点，在公司大会议室。', translation: 'Now is fine. The meeting is at 10 AM in the company\'s main conference room.' },
          { speaker: '李先生 (Lǐ xiānsheng)', text: '好的，我明白了。非常感谢您的时间！', translation: 'Okay, I understand. Thank you very much for your time!' },
          { speaker: '王经理 (Wáng jīnglǐ)', text: '不客气。明天见。', translation: 'You\'re welcome. See you tomorrow.' },
          { speaker: '李先生 (Lǐ xiānsheng)', text: '明天见，王经理。晚安！', translation: 'See you tomorrow, Manager Wang. Good night!' }
        ],
        exercises: [
          {
            id: 'zh-ex7-7-1',
            type: 'multipleChoice',
            question: 'What should you say when calling someone late in the evening?',
            options: ['现在是晚上', '我知道很晚了', '很抱歉这么晚打扰您', '晚上好'],
            correctAnswer: '很抱歉这么晚打扰您',
            explanation: '很抱歉这么晚打扰您 (hěn bào qiàn zhè me wǎn dǎ rǎo nín) acknowledges that you\'re calling at an inconvenient time.'
          },
          {
            id: 'zh-ex7-7-2',
            type: 'matching',
            question: 'Match the Chinese etiquette terms with their English meanings',
            pairs: [
              { left: '礼仪', right: 'etiquette' },
              { left: '尊重', right: 'respect' },
              { left: '打扰', right: 'to disturb' },
              { left: '称呼', right: 'form of address' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex7-7-3',
            type: 'translation',
            question: 'Translate to Chinese: "If it\'s not convenient now, I can call back later"',
            sourceText: 'If it\'s not convenient now, I can call back later',
            targetLanguage: 'zh',
            correctAnswer: '如果现在不方便，我可以稍后再打电话',
            hints: ['Use 如果 for "if"', '方便 means "convenient"', '稍后 means "later"'],
            explanation: 'This polite phrase shows consideration for the other person\'s time and schedule.'
          },
          {
            id: 'zh-ex7-7-4',
            type: 'fillBlank',
            question: 'Complete: "打电话给长辈时，应该使用___的称呼。" (When calling elders, you should use respectful forms of address)',
            options: ['随便', '简单', '尊敬', '正式'],
            correctAnswer: '尊敬',
            explanation: '尊敬 (zūn jìng) means "respectful" and is appropriate when discussing how to address elders.'
          },
          {
            id: 'zh-ex7-7-5',
            type: 'writing',
            question: 'Write three rules for proper phone etiquette in Chinese culture',
            correctAnswer: '1. 不要在用餐时间或晚上九点后打电话。2. 打电话给长辈或上司要用尊敬的称呼。3. 通话要简短，说明来意后不要闲聊太久。',
            explanation: 'Good! You\'ve covered appropriate calling times, respectful forms of address, and keeping calls concise.'
          }
        ]
      },
      {
        id: 'zh-7-8',
        title: '复习与实践 Review and Practice',
        description: 'Consolidate your learning with comprehensive review and real-life scenarios',
        duration: 35,
        type: 'practice',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "恭喜你！You've learned so much about phone communication in Chinese! Now let's review and practice everything together in realistic scenarios. This comprehensive practice will help you integrate all your knowledge and prepare you for real-life phone conversations in Chinese!",
        keyPoints: [
          'Review all phone communication vocabulary and expressions',
          'Practice complete phone conversations from greeting to farewell',
          'Apply appropriate cultural etiquette in different scenarios',
          'Combine multiple skills in integrated practice',
          'Build confidence in real-life Chinese phone interactions'
        ],
        vocabulary: [
          { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
          { word: '练习', translation: 'to practice', pronunciation: 'liàn xí' },
          { word: '情景', translation: 'scenario/situation', pronunciation: 'qíng jǐng' },
          { word: '对话', translation: 'dialogue/conversation', pronunciation: 'duì huà' },
          { word: '角色扮演', translation: 'role-play', pronunciation: 'jué sè bàn yǎn' },
          { word: '应用', translation: 'to apply/application', pronunciation: 'yìng yòng' },
          { word: '熟练', translation: 'proficient', pronunciation: 'shú liàn' },
          { word: '提高', translation: 'to improve', pronunciation: 'tí gāo' },
          { word: '自信', translation: 'confident', pronunciation: 'zì xìn' },
          { word: '流利', translation: 'fluent', pronunciation: 'liú lì' }
        ],
        grammarPoints: [
          'Review of question formations',
          'Combining multiple sentence patterns',
          'Natural conversation flow and transitions',
          'Appropriate responses to various questions',
          'Formal vs informal language usage'
        ],
        culturalNote: "In Chinese learning philosophy, there's a concept called '温故知新' (wēn gù zhī xīn) - review the old to learn the new. Regular review and practice are considered essential for language mastery. Chinese people appreciate foreigners who make an effort to speak their language, even with mistakes, so don't be afraid to practice your phone conversation skills!",
        dialogue: [
          { speaker: '老师 (Lǎoshī)', text: '今天我们来复习电话交流的各种情景。', translation: 'Today we\'ll review various phone communication scenarios.' },
          { speaker: '老师 (Lǎoshī)', text: '请两个同学做角色扮演。想象一个人打电话约另一个人周末一起去看电影。', translation: 'Please have two students do a role-play. Imagine one person calling to invite the other to see a movie on the weekend.' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '喂，你好！请问是小李吗？', translation: 'Hello! Is this Xiao Li?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '是的，我是。请问你是？', translation: 'Yes, it is. May I ask who\'s calling?' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '我是小王。你周末有空吗？我想请你一起去看电影。', translation: 'This is Xiao Wang. Are you free this weekend? I\'d like to invite you to see a movie together.' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '周六我有事，但是周日下午有空。', translation: 'I have plans on Saturday, but I\'m free Sunday afternoon.' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '太好了！周日下午三点，在万达电影院见面，可以吗？', translation: 'Great! How about meeting at Wanda Cinema at 3 PM on Sunday, is that okay?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '可以。你的手机号是多少？以防我找不到你。', translation: 'That works. What\'s your mobile number? In case I can\'t find you.' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '我的手机号是135-8877-9900。', translation: 'My mobile number is 135-8877-9900.' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '好的，我记下了。周日见！', translation: 'Okay, I\'ve noted it down. See you Sunday!' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '周日见！再见！', translation: 'See you Sunday! Goodbye!' },
          { speaker: '老师 (Lǎoshī)', text: '很好！你们的对话很自然，包含了我们学过的许多表达方式。', translation: 'Very good! Your conversation was natural and included many expressions we\'ve learned.' }
        ],
        exercises: [
          {
            id: 'zh-ex7-8-1',
            type: 'ordering',
            question: 'Arrange these phrases to form a complete phone conversation',
            items: ['喂，你好！', '我是王明', '你周末有空吗？', '好的，周末见', '再见！'],
            correctOrder: ['喂，你好！', '我是王明', '你周末有空吗？', '好的，周末见', '再见！'],
            correctAnswer: '喂，你好！ 我是王明 你周末有空吗？ 好的，周末见 再见！',
            explanation: 'A complete phone conversation follows: greeting → self-introduction → main question/purpose → confirmation → farewell'
          },
          {
            id: 'zh-ex7-8-2',
            type: 'multipleChoice',
            question: 'Which of these is NOT typically part of a proper phone conversation in Chinese culture?',
            options: ['自我介绍', '说明来电目的', '询问对方是谁', '直接挂断电话'],
            correctAnswer: '直接挂断电话',
            explanation: '直接挂断电话 (zhí jiē guà duàn diàn huà) meaning "hanging up directly" is impolite in Chinese phone etiquette.'
          },
          {
            id: 'zh-ex7-8-3',
            type: 'translation',
            question: 'Translate this complete phone conversation to Chinese:',
            sourceText: 'A: Hello, is this Professor Zhang?\nB: Yes, speaking. Who is this?\nA: This is Li Wei, your student. I\'m calling about tomorrow\'s class.\nB: Yes, Li Wei. What can I help you with?\nA: Will we have a quiz tomorrow?\nB: No, but please bring your textbook.\nA: Thank you, Professor. Goodbye!\nB: Goodbye!',
            targetLanguage: 'zh',
            correctAnswer: 'A: 喂，请问是张教授吗？\nB: 是的，我是。请问你是谁？\nA: 我是李伟，您的学生。我打电话是关于明天的课。\nB: 是的，李伟。有什么事吗？\nA: 明天有考试吗？\nB: 没有，但是请带课本。\nA: 谢谢教授。再见！\nB: 再见！',
            hints: ['Break it down into separate lines', 'Use appropriate formal language for student-professor conversation'],
            explanation: 'This translation captures a complete phone conversation with proper greetings, introductions, purpose, and closings.'
          },
          {
            id: 'zh-ex7-8-4',
            type: 'speaking',
            question: 'Practice this complete phone conversation: Call a friend to ask if they can help you move to a new apartment this weekend',
            correctAnswer: '喂，你好！我是[your name]。你这个周末有空吗？我要搬到新公寓，需要一些帮助。如果你有空，可以来帮我吗？太感谢了！',
            explanation: 'Excellent! You\'ve included greeting, self-identification, purpose, request, and gratitude in your phone conversation.'
          },
          {
            id: 'zh-ex7-8-5',
            type: 'writing',
            question: 'Write a complete phone message to leave for your Chinese teacher explaining that you will miss tomorrow\'s class due to illness',
            correctAnswer: '张老师，您好！我是[your name]，您的学生。很抱歉打扰您。我明天不能来上课，因为我生病了。我会向同学借笔记，并完成所有作业。如果有什么重要的事情，请给我发短信。谢谢您的理解！',
            explanation: 'Very good! Your message includes greeting, self-identification, reason for calling, explanation, solution, request, and gratitude.'
          }
        ]
      }
    ]
  };
  
  export { chapterSeven, type Chapter, type Exercise, type Lesson };
