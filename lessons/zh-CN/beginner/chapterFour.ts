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
  
  const chapterFour: Chapter = {
    id: 'zh-beginner-4',
    title: '时间和日期 Time & Dates',
    description: 'Master telling time, discussing dates, and understanding Chinese calendar concepts',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 240, // 4 hours total
    difficulty: 'A1',
    culturalTheme: 'Chinese Time Concepts and Calendar Traditions',
    objectives: [
      'Learn to tell time in Chinese using 点 and 分',
      'Master days of the week and months of the year',
      'Understand traditional Chinese calendar concepts',
      'Make appointments and discuss schedules',
      'Explore Chinese festivals and their dates',
      'Develop cultural awareness of time concepts in Chinese society'
    ],
    totalXP: 1800,
    lessons: [
      {
        id: 'zh-4-1',
        title: '几点了？Telling Time',
        description: 'Learn to tell time and ask about the current time in Chinese',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！I'm 李老师 (Teacher Li). Today we'll learn how to tell time in Chinese. Time is essential in daily communication - whether you're making plans with friends, catching a train, or discussing your schedule. Chinese has a unique and logical system for expressing time that you'll find quite practical!",
        keyPoints: [
          'Telling time in Chinese using 点 (diǎn) and 分 (fēn)',
          'Asking and answering questions about time',
          'Understanding time expressions for morning, afternoon, and evening',
          'Using 半 (bàn) and 刻 (kè) for half and quarter hours',
          'Cultural differences in time perception and punctuality'
        ],
        vocabulary: [
          { word: '时间', translation: 'time', pronunciation: 'shí jiān' },
          { word: '点', translation: 'o\'clock', pronunciation: 'diǎn' },
          { word: '分', translation: 'minute', pronunciation: 'fēn' },
          { word: '秒', translation: 'second', pronunciation: 'miǎo' },
          { word: '半', translation: 'half', pronunciation: 'bàn' },
          { word: '刻', translation: 'quarter (15 minutes)', pronunciation: 'kè' },
          { word: '差', translation: 'to lack/before', pronunciation: 'chà' },
          { word: '整', translation: 'exactly/sharp', pronunciation: 'zhěng' },
          { word: '几点', translation: 'what time', pronunciation: 'jǐ diǎn' },
          { word: '现在', translation: 'now', pronunciation: 'xiàn zài' },
          { word: '上午', translation: 'morning', pronunciation: 'shàng wǔ' },
          { word: '中午', translation: 'noon', pronunciation: 'zhōng wǔ' },
          { word: '下午', translation: 'afternoon', pronunciation: 'xià wǔ' },
          { word: '晚上', translation: 'evening', pronunciation: 'wǎn shang' },
          { word: '凌晨', translation: 'early morning (after midnight)', pronunciation: 'líng chén' }
        ],
        grammarPoints: [
          'The structure for telling time: number + 点 + (number + 分)',
          'Using 点半 (diǎn bàn) for half past the hour',
          'The question structure 现在几点了？(xiàn zài jǐ diǎn le) for asking the current time',
          'The structure 差...分 (chà...fēn) for expressing "minutes before" an hour',
          'Time period indicators: 上午/下午/晚上 + time'
        ],
        culturalNote: "In China, the 24-hour clock is commonly used in official contexts, transportation schedules, and business settings, while the 12-hour clock with morning/afternoon/evening indicators is used in conversation. Punctuality is highly valued in modern Chinese business culture, though social gatherings may have more flexible timing expectations.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '请问，现在几点了？', translation: 'Excuse me, what time is it now?' },
          { speaker: '王红 (Wáng Hóng)', text: '现在是三点二十分。', translation: 'It\'s 3:20 now.' },
          { speaker: '李明 (Lǐ Míng)', text: '谢谢。你知道图书馆几点开门吗？', translation: 'Thank you. Do you know what time the library opens?' },
          { speaker: '王红 (Wáng Hóng)', text: '图书馆上午八点开门，晚上十点关门。', translation: 'The library opens at 8 AM and closes at 10 PM.' },
          { speaker: '李明 (Lǐ Míng)', text: '现在是下午，对吗？', translation: 'It\'s afternoon now, right?' },
          { speaker: '王红 (Wáng Hóng)', text: '是的，下午三点二十分。', translation: 'Yes, it\'s 3:20 PM.' },
          { speaker: '李明 (Lǐ Míng)', text: '我们六点半见面，好吗？', translation: 'Shall we meet at 6:30, okay?' },
          { speaker: '王红 (Wáng Hóng)', text: '好的，晚上六点半见。', translation: 'Okay, see you at 6:30 PM.' }
        ],
        exercises: [
          {
            id: 'zh-ex4-1-1',
            type: 'multipleChoice',
            question: 'How do you say "3:45" in Chinese?',
            options: ['三点四十五分', '四点差一刻', '三点三刻', '差一刻四点'],
            correctAnswer: '三点四十五分',
            explanation: '三点四十五分 (sān diǎn sì shí wǔ fēn) is the standard way to express 3:45, though 四点差一刻 is also acceptable.'
          },
          {
            id: 'zh-ex4-1-2',
            type: 'matching',
            question: 'Match the Chinese time expressions with their English meanings',
            pairs: [
              { left: '点半', right: 'half past the hour' },
              { left: '一刻', right: 'quarter (15 minutes)' },
              { left: '整', right: 'exactly/sharp' },
              { left: '差五分', right: 'five minutes before' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex4-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "It\'s 7:30 in the morning"',
            sourceText: 'It\'s 7:30 in the morning',
            targetLanguage: 'zh',
            correctAnswer: '现在是上午七点半',
            hints: ['Use 上午 for "morning"', '点半 means "half past"'],
            explanation: '现在是上午七点半 (xiàn zài shì shàng wǔ qī diǎn bàn) correctly indicates morning time with half past the hour'
          },
          {
            id: 'zh-ex4-1-4',
            type: 'speaking',
            question: 'Practice asking: "What time does the movie start?"',
            correctAnswer: '电影几点开始？',
            explanation: 'This question uses 几点 (jǐ diǎn) to ask about the starting time'
          },
          {
            id: 'zh-ex4-1-5',
            type: 'listening',
            question: 'Listen to the time and select the correct option',
            audioUrl: 'time-quarter-past-eight.mp3',
            options: ['8:15', '8:45', '7:15', '7:45'],
            correctAnswer: '8:15',
            explanation: 'The audio says 八点一刻 (bā diǎn yī kè) which means "quarter past eight" or 8:15'
          }
        ]
      },
      {
        id: 'zh-4-2',
        title: '星期和月份 Days and Months',
        description: 'Learn days of the week, months, and how to discuss schedules',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "很好！Now that you can tell time, let's learn about days of the week and months of the year in Chinese. These essential time expressions will help you discuss schedules, make plans, and talk about important dates. The Chinese system for days and months is very logical and easy to remember!",
        keyPoints: [
          'Days of the week in Chinese using 星期/周 (xīng qī/zhōu)',
          'Months of the year using 月 (yuè)',
          'Expressing dates with year, month, and day',
          'Discussing weekly schedules and routines',
          'Cultural differences in calendar usage and date formats'
        ],
        vocabulary: [
          { word: '星期', translation: 'week', pronunciation: 'xīng qī' },
          { word: '周', translation: 'week', pronunciation: 'zhōu' },
          { word: '星期一', translation: 'Monday', pronunciation: 'xīng qī yī' },
          { word: '星期二', translation: 'Tuesday', pronunciation: 'xīng qī èr' },
          { word: '星期三', translation: 'Wednesday', pronunciation: 'xīng qī sān' },
          { word: '星期四', translation: 'Thursday', pronunciation: 'xīng qī sì' },
          { word: '星期五', translation: 'Friday', pronunciation: 'xīng qī wǔ' },
          { word: '星期六', translation: 'Saturday', pronunciation: 'xīng qī liù' },
          { word: '星期日/星期天', translation: 'Sunday', pronunciation: 'xīng qī rì/xīng qī tiān' },
          { word: '月', translation: 'month', pronunciation: 'yuè' },
          { word: '一月', translation: 'January', pronunciation: 'yī yuè' },
          { word: '二月', translation: 'February', pronunciation: 'èr yuè' },
          { word: '日', translation: 'day', pronunciation: 'rì' },
          { word: '号', translation: 'date', pronunciation: 'hào' },
          { word: '年', translation: 'year', pronunciation: 'nián' }
        ],
        grammarPoints: [
          'The structure for expressing dates: year + 年 + month + 月 + day + 号/日',
          'The difference between 星期 (xīng qī) and 周 (zhōu) for "week"',
          'Using ordinal numbers with 星期/周 for days of the week',
          'The question structure 今天星期几？(jīn tiān xīng qī jǐ) for asking the day of the week',
          'Time sequence words: 上 (shàng), 这 (zhè), 下 (xià) with time units'
        ],
        culturalNote: "While China officially uses the Gregorian calendar (阳历, yáng lì) for daily life, the traditional lunar calendar (农历, nóng lì) is still used for traditional festivals and some important life events. Chinese date format typically follows year-month-day order, from largest to smallest unit, reflecting the hierarchical thinking in Chinese culture.",
        dialogue: [
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '同学们，今天是星期几？', translation: 'Students, what day is it today?' },
          { speaker: '学生们 (Xuésheng men)', text: '今天是星期三。', translation: 'Today is Wednesday.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '对，今天是2025年4月15号，星期三。', translation: 'Right, today is Wednesday, April 15, 2025.' },
          { speaker: '王明 (Wáng Míng)', text: '老师，我们星期五有考试吗？', translation: 'Teacher, do we have an exam on Friday?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '是的，星期五上午十点考试。', translation: 'Yes, the exam is at 10 AM on Friday.' },
          { speaker: '张丽 (Zhāng Lì)', text: '下个星期一是几月几号？', translation: 'What date is next Monday?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '下个星期一是4月20号。', translation: 'Next Monday is April 20th.' },
          { speaker: '张丽 (Zhāng Lì)', text: '谢谢老师。五月一号是劳动节，我们放假吗？', translation: 'Thank you, teacher. May 1st is Labor Day, do we have a holiday?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '是的，五月一号到五月三号放假三天。', translation: 'Yes, we have a three-day holiday from May 1st to May 3rd.' }
        ],
        exercises: [
          {
            id: 'zh-ex4-2-1',
            type: 'multipleChoice',
            question: 'How do you say "next Monday" in Chinese?',
            options: ['上个星期一', '这个星期一', '下个星期一', '星期一'],
            correctAnswer: '下个星期一',
            explanation: '下个星期一 (xià ge xīng qī yī) uses 下 (xià) meaning "next" with the day of the week.'
          },
          {
            id: 'zh-ex4-2-2',
            type: 'matching',
            question: 'Match the Chinese months with their English equivalents',
            pairs: [
              { left: '一月', right: 'January' },
              { left: '四月', right: 'April' },
              { left: '七月', right: 'July' },
              { left: '十月', right: 'October' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex4-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "My birthday is on August 15th"',
            sourceText: 'My birthday is on August 15th',
            targetLanguage: 'zh',
            correctAnswer: '我的生日是八月十五号',
            hints: ['Use 生日 for "birthday"', '八月 means "August"'],
            explanation: '我的生日是八月十五号 (wǒ de shēng rì shì bā yuè shí wǔ hào) follows the month-date format'
          },
          {
            id: 'zh-ex4-2-4',
            type: 'speaking',
            question: 'Practice saying today\'s date in Chinese (e.g., "Today is April 15th, 2025")',
            correctAnswer: '今天是二零二五年四月十五号',
            explanation: 'This follows the standard Chinese date format: year + month + day'
          },
          {
            id: 'zh-ex4-2-5',
            type: 'fillBlank',
            question: 'Complete: "我们_____六有课。" (We have class on Saturday)',
            options: ['星期', '月', '号', '年'],
            correctAnswer: '星期',
            explanation: '星期六 (xīng qī liù) is "Saturday" in Chinese'
          }
        ]
      },
      {
        id: 'zh-4-3',
        title: '约会和安排 Appointments and Scheduling',
        description: 'Learn to make appointments and discuss schedules in Chinese',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "太好了！Making appointments and discussing schedules is essential for social and professional life. Today we'll learn how to arrange meetings, discuss availability, and confirm plans in Chinese. These practical skills will help you coordinate with Chinese friends and colleagues effectively!",
        keyPoints: [
          'Vocabulary for making and discussing appointments',
          'Asking about and expressing availability',
          'Confirming meeting times and locations',
          'Rescheduling and canceling appointments politely',
          'Cultural expectations regarding punctuality and scheduling'
        ],
        vocabulary: [
          { word: '约会', translation: 'appointment/date', pronunciation: 'yuē huì' },
          { word: '安排', translation: 'to arrange/schedule', pronunciation: 'ān pái' },
          { word: '日程', translation: 'schedule/agenda', pronunciation: 'rì chéng' },
          { word: '有空', translation: 'to be free/available', pronunciation: 'yǒu kòng' },
          { word: '忙', translation: 'busy', pronunciation: 'máng' },
          { word: '方便', translation: 'convenient', pronunciation: 'fāng biàn' },
          { word: '确定', translation: 'to confirm', pronunciation: 'què dìng' },
          { word: '取消', translation: 'to cancel', pronunciation: 'qǔ xiāo' },
          { word: '改变', translation: 'to change', pronunciation: 'gǎi biàn' },
          { word: '推迟', translation: 'to postpone', pronunciation: 'tuī chí' },
          { word: '提前', translation: 'in advance/ahead of time', pronunciation: 'tí qián' },
          { word: '准时', translation: 'on time/punctual', pronunciation: 'zhǔn shí' },
          { word: '迟到', translation: 'to be late', pronunciation: 'chí dào' },
          { word: '见面', translation: 'to meet', pronunciation: 'jiàn miàn' },
          { word: '地点', translation: 'location/place', pronunciation: 'dì diǎn' }
        ],
        grammarPoints: [
          'The question structure 你什么时候有空？(nǐ shén me shí hou yǒu kòng) for asking about availability',
          'The structure 对...来说 (duì...lái shuō) meaning "for someone"',
          'The modal verb 能 (néng) for ability or possibility',
          'The structure 先...然后... (xiān...rán hòu...) for sequential actions',
          'The adverb 一起 (yì qǐ) meaning "together"'
        ],
        culturalNote: "In Chinese business culture, punctuality is highly valued, and it's better to arrive early than even a few minutes late. For social gatherings, there's more flexibility, but still aim to be on time. When scheduling meetings with Chinese colleagues, it's common to confirm multiple times, including the day before and the day of the meeting.",
        dialogue: [
          { speaker: '王明 (Wáng Míng)', text: '李老师，您明天有空吗？我想请教您一些问题。', translation: 'Teacher Li, are you free tomorrow? I\'d like to ask you some questions.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '明天上午我有课，下午两点以后有空。', translation: 'I have class tomorrow morning, but I\'m free after 2 PM in the afternoon.' },
          { speaker: '王明 (Wáng Míng)', text: '那明天下午三点您方便吗？', translation: 'Is 3 PM tomorrow afternoon convenient for you?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '三点可以。我们在哪里见面？', translation: '3 PM works. Where shall we meet?' },
          { speaker: '王明 (Wáng Míng)', text: '我们可以在图书馆见面吗？', translation: 'Can we meet at the library?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '好的，图书馆三楼咖啡厅，下午三点。', translation: 'Okay, third floor of the library cafe, 3 PM.' },
          { speaker: '王明 (Wáng Míng)', text: '太好了！我会准时到的。', translation: 'Great! I\'ll be there on time.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '如果有变化，请提前通知我。', translation: 'If there are any changes, please let me know in advance.' },
          { speaker: '王明 (Wáng Míng)', text: '好的，明天见！', translation: 'Okay, see you tomorrow!' }
        ],
        exercises: [
          {
            id: 'zh-ex4-3-1',
            type: 'multipleChoice',
            question: 'How do you ask if someone is free tomorrow afternoon in Chinese?',
            options: ['明天下午你忙吗？', '你明天下午有空吗？', '下午你在哪里？', '明天你来吗？'],
            correctAnswer: '你明天下午有空吗？',
            explanation: '你明天下午有空吗？(nǐ míng tiān xià wǔ yǒu kòng ma) is the natural way to ask about availability.'
          },
          {
            id: 'zh-ex4-3-2',
            type: 'matching',
            question: 'Match the Chinese scheduling terms with their English meanings',
            pairs: [
              { left: '有空', right: 'to be free/available' },
              { left: '确定', right: 'to confirm' },
              { left: '取消', right: 'to cancel' },
              { left: '推迟', right: 'to postpone' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex4-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "Let\'s meet at the coffee shop at 5:30 PM"',
            sourceText: 'Let\'s meet at the coffee shop at 5:30 PM',
            targetLanguage: 'zh',
            correctAnswer: '我们下午五点半在咖啡店见面吧',
            hints: ['Use 下午 for "PM"', '在...见面 means "meet at..."'],
            explanation: '我们下午五点半在咖啡店见面吧 follows the time + location + action pattern'
          },
          {
            id: 'zh-ex4-3-4',
            type: 'speaking',
            question: 'Practice saying: "I\'m sorry, I\'m busy on Monday. How about Tuesday?"',
            correctAnswer: '对不起，星期一我很忙。星期二怎么样？',
            explanation: 'This is a polite way to decline and suggest an alternative time'
          },
          {
            id: 'zh-ex4-3-5',
            type: 'writing',
            question: 'Write a message to reschedule an appointment',
            correctAnswer: '对不起，我明天下午有事，不能按时见面了。我们可以改到后天下午吗？',
            explanation: 'Good! This message politely explains the need to reschedule and suggests an alternative time.'
          }
        ]
      },
      {
        id: 'zh-4-4',
        title: '中国传统日历 Chinese Traditional Calendar',
        description: 'Understand the lunar calendar and traditional time concepts',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 280,
        aiIntroduction: "非常好！The traditional Chinese calendar is a fascinating window into Chinese culture and history. Today we'll explore the lunar calendar system, traditional time concepts, and important festivals based on this ancient timekeeping method. This knowledge will deepen your understanding of Chinese cultural traditions!",
        keyPoints: [
          'Understanding the Chinese lunar calendar system',
          'Traditional time units and concepts',
          'Major Chinese festivals and their dates',
          'The Chinese zodiac and its cultural significance',
          'Comparing solar and lunar calendar systems'
        ],
        vocabulary: [
          { word: '阳历', translation: 'solar calendar', pronunciation: 'yáng lì' },
          { word: '阴历/农历', translation: 'lunar calendar', pronunciation: 'yīn lì/nóng lì' },
          { word: '春节', translation: 'Spring Festival/Chinese New Year', pronunciation: 'chūn jié' },
          { word: '元宵节', translation: 'Lantern Festival', pronunciation: 'yuán xiāo jié' },
          { word: '中秋节', translation: 'Mid-Autumn Festival', pronunciation: 'zhōng qiū jié' },
          { word: '端午节', translation: 'Dragon Boat Festival', pronunciation: 'duān wǔ jié' },
          { word: '生肖', translation: 'zodiac animal', pronunciation: 'shēng xiào' },
          { word: '鼠', translation: 'rat', pronunciation: 'shǔ' },
          { word: '牛', translation: 'ox', pronunciation: 'niú' },
          { word: '虎', translation: 'tiger', pronunciation: 'hǔ' },
          { word: '兔', translation: 'rabbit', pronunciation: 'tù' },
          { word: '龙', translation: 'dragon', pronunciation: 'lóng' },
          { word: '蛇', translation: 'snake', pronunciation: 'shé' },
          { word: '马', translation: 'horse', pronunciation: 'mǎ' },
          { word: '羊', translation: 'goat', pronunciation: 'yáng' },
          { word: '猴', translation: 'monkey', pronunciation: 'hóu' },
          { word: '鸡', translation: 'rooster', pronunciation: 'jī' },
          { word: '狗', translation: 'dog', pronunciation: 'gǒu' },
          { word: '猪', translation: 'pig', pronunciation: 'zhū' }
        ],
        grammarPoints: [
          'Expressing dates according to the lunar calendar',
          'The structure 农历...月...日 (nóng lì...yuè...rì) for lunar calendar dates',
          'Using 属 (shǔ) to express zodiac sign',
          'The structure 过...节 (guò...jié) for celebrating festivals',
          'Time duration with 从...到... (cóng...dào...) meaning "from...to..."'
        ],
        culturalNote: "The Chinese lunar calendar has been in use for over 2,000 years and remains important for traditional festivals and customs. Each year is associated with one of the 12 zodiac animals, which are believed to influence a person's character and destiny. The most important festival, Chinese New Year (Spring Festival), follows the lunar calendar and typically falls between late January and mid-February in the Gregorian calendar.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '今天我们学习中国传统日历。', translation: 'Today we\'re learning about the Chinese traditional calendar.' },
          { speaker: '学生 (Xuésheng)', text: '中国人现在还用农历吗？', translation: 'Do Chinese people still use the lunar calendar now?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '是的，虽然日常生活用阳历，但是传统节日还是按照农历。', translation: 'Yes, although the solar calendar is used in daily life, traditional festivals still follow the lunar calendar.' },
          { speaker: '学生 (Xuésheng)', text: '春节是几月几号？', translation: 'What date is the Spring Festival?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '春节是农历正月初一，阳历是不固定的，通常在一月底或二月初。', translation: 'Spring Festival is the first day of the first lunar month. In the solar calendar, it\'s not fixed, usually in late January or early February.' },
          { speaker: '学生 (Xuésheng)', text: '我是2000年出生的，属什么？', translation: 'I was born in 2000, what\'s my zodiac sign?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '2000年是龙年，你属龙。', translation: '2000 was the Year of the Dragon, so you\'re a Dragon.' },
          { speaker: '学生 (Xuésheng)', text: '中国人过春节有什么习俗？', translation: 'What customs do Chinese people have for Spring Festival?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '有很多，比如贴春联、吃饺子、看春晚、发红包等等。', translation: 'There are many, such as putting up Spring Festival couplets, eating dumplings, watching the Spring Festival Gala, giving red envelopes, and so on.' }
        ],
        exercises: [
          {
            id: 'zh-ex4-4-1',
            type: 'multipleChoice',
            question: 'What is the Chinese New Year also called?',
            options: ['中秋节', '元宵节', '春节', '端午节'],
            correctAnswer: '春节',
            explanation: '春节 (chūn jié) meaning "Spring Festival" is another name for Chinese New Year.'
          },
          {
            id: 'zh-ex4-4-2',
            type: 'matching',
            question: 'Match the Chinese zodiac animals with their English names',
            pairs: [
              { left: '龙', right: 'dragon' },
              { left: '虎', right: 'tiger' },
              { left: '猴', right: 'monkey' },
              { left: '兔', right: 'rabbit' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex4-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "I was born in the Year of the Dog"',
            sourceText: 'I was born in the Year of the Dog',
            targetLanguage: 'zh',
            correctAnswer: '我属狗',
            hints: ['Use 属 for zodiac sign', '狗 means "dog"'],
            explanation: '我属狗 (wǒ shǔ gǒu) is how Chinese people typically express their zodiac sign'
          },
          {
            id: 'zh-ex4-4-4',
            type: 'fillBlank',
            question: 'Complete: "中秋节是农历_____月十五。" (The Mid-Autumn Festival is on the 15th day of the 8th lunar month)',
            options: ['六', '七', '八', '九'],
            correctAnswer: '八',
            explanation: '中秋节是农历八月十五 (zhōng qiū jié shì nóng lì bā yuè shí wǔ) is the correct date for the Mid-Autumn Festival'
          },
          {
            id: 'zh-ex4-4-5',
            type: 'writing',
            question: 'Write a sentence explaining when the Dragon Boat Festival occurs',
            correctAnswer: '端午节是农历五月初五。',
            explanation: 'Good! This says "The Dragon Boat Festival is on the 5th day of the 5th lunar month."'
          }
        ]
      },
      {
        id: 'zh-4-5',
        title: '日常作息 Daily Routines',
        description: 'Discuss daily schedules and routines using time expressions',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 240,
        aiIntroduction: "很好！Now that you understand time expressions, let's learn to describe daily routines and schedules in Chinese. This practical vocabulary will help you discuss your daily activities, compare schedules with friends, and understand typical Chinese daily rhythms!",
        keyPoints: [
          'Vocabulary for daily activities and routines',
          'Describing your daily schedule with time expressions',
          'Discussing morning, afternoon, and evening activities',
          'Comparing weekday and weekend routines',
          'Understanding typical Chinese daily schedules'
        ],
        vocabulary: [
          { word: '作息', translation: 'daily routine', pronunciation: 'zuò xī' },
          { word: '日常', translation: 'daily/everyday', pronunciation: 'rì cháng' },
          { word: '起床', translation: 'to get up/wake up', pronunciation: 'qǐ chuáng' },
          { word: '睡觉', translation: 'to sleep', pronunciation: 'shuì jiào' },
          { word: '洗澡', translation: 'to take a shower/bath', pronunciation: 'xǐ zǎo' },
          { word: '刷牙', translation: 'to brush teeth', pronunciation: 'shuā yá' },
          { word: '吃早饭', translation: 'to eat breakfast', pronunciation: 'chī zǎo fàn' },
          { word: '吃午饭', translation: 'to eat lunch', pronunciation: 'chī wǔ fàn' },
          { word: '吃晚饭', translation: 'to eat dinner', pronunciation: 'chī wǎn fàn' },
          { word: '上班', translation: 'to go to work', pronunciation: 'shàng bān' },
          { word: '下班', translation: 'to get off work', pronunciation: 'xià bān' },
          { word: '上课', translation: 'to attend class', pronunciation: 'shàng kè' },
          { word: '下课', translation: 'class is over', pronunciation: 'xià kè' },
          { word: '锻炼', translation: 'to exercise', pronunciation: 'duàn liàn' },
          { word: '休息', translation: 'to rest', pronunciation: 'xiū xi' }
        ],
        grammarPoints: [
          'Time as a topic at the beginning of sentences',
          'The adverb 通常/一般 (tōng cháng/yī bān) meaning "usually"',
          'The structure 每天/每周 (měi tiān/měi zhōu) meaning "every day/week"',
          'The adverb 先...然后... (xiān...rán hòu...) for sequential actions',
          'The structure 从...到... (cóng...dào...) for time periods'
        ],
        culturalNote: "Chinese daily routines often start early, with many people practicing morning exercises in parks. Lunch breaks are typically longer than in Western countries, and some businesses and schools still observe a midday rest period (午休, wǔ xiū). Dinner is usually eaten earlier than in Western countries, often around 6-7 PM, and family meals are an important time for connection.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '同学们，你们平时几点起床？', translation: 'Students, what time do you usually get up?' },
          { speaker: '李明 (Lǐ Míng)', text: '我通常早上六点半起床。', translation: 'I usually get up at 6:30 in the morning.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '起床后你做什么？', translation: 'What do you do after getting up?' },
          { speaker: '李明 (Lǐ Míng)', text: '我先刷牙洗脸，然后吃早饭，七点半出门上学。', translation: 'I first brush my teeth and wash my face, then eat breakfast, and leave for school at 7:30.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你几点睡觉？', translation: 'What time do you go to sleep?' },
          { speaker: '李明 (Lǐ Míng)', text: '我通常晚上十一点睡觉。', translation: 'I usually go to sleep at 11 PM.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '周末你的作息一样吗？', translation: 'Is your routine the same on weekends?' },
          { speaker: '李明 (Lǐ Míng)', text: '不一样。周末我通常睡到九点，然后和朋友一起打篮球。', translation: 'No, it\'s different. On weekends I usually sleep until 9, then play basketball with friends.' }
        ],
        exercises: [
          {
            id: 'zh-ex4-5-1',
            type: 'multipleChoice',
            question: 'How do you say "I usually get up at 7 AM" in Chinese?',
            options: ['我起床七点', '我通常七点起床', '起床我七点', '七点我起床'],
            correctAnswer: '我通常七点起床',
            explanation: '我通常七点起床 (wǒ tōng cháng qī diǎn qǐ chuáng) follows the pattern: subject + adverb + time + verb.'
          },
          {
            id: 'zh-ex4-5-2',
            type: 'matching',
            question: 'Match the Chinese daily routine terms with their English meanings',
            pairs: [
              { left: '起床', right: 'to get up' },
              { left: '吃早饭', right: 'to eat breakfast' },
              { left: '上班', right: 'to go to work' },
              { left: '睡觉', right: 'to sleep' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex4-5-3',
            type: 'ordering',
            question: 'Put these daily activities in a logical morning order',
            items: ['吃早饭', '起床', '刷牙', '上班'],
            correctOrder: ['起床', '刷牙', '吃早饭', '上班'],
            correctAnswer: '起床 刷牙 吃早饭 上班',
            explanation: 'Logical morning routine: wake up → brush teeth → eat breakfast → go to work'
          },
          {
            id: 'zh-ex4-5-4',
            type: 'translation',
            question: 'Translate to Chinese: "On weekends, I sleep until 9 AM"',
            sourceText: 'On weekends, I sleep until 9 AM',
            targetLanguage: 'zh',
            correctAnswer: '周末，我睡到九点',
            hints: ['Use 周末 for "weekends"', '睡到 means "sleep until"'],
            explanation: '周末，我睡到九点 puts the time expression at the beginning as a topic'
          },
          {
            id: 'zh-ex4-5-5',
            type: 'writing',
            question: 'Write a paragraph describing your typical daily routine',
            correctAnswer: '我每天早上七点起床，七点半吃早饭。八点半上班，中午十二点吃午饭。下午五点下班，六点回家吃晚饭。晚上我喜欢看电视或者看书，十一点睡觉。',
            explanation: 'Excellent! You\'ve described a complete daily routine with appropriate time expressions.'
          }
        ]
      },
      {
        id: 'zh-4-6',
        title: '节日和庆祝活动 Festivals and Celebrations',
        description: 'Learn about Chinese festivals and how to discuss celebrations',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "太棒了！Festivals and celebrations are windows into Chinese culture and traditions. Today we'll explore major Chinese festivals, their dates, and the customs associated with them. You'll learn to discuss celebrations and understand the rich cultural heritage behind these important occasions!",
        keyPoints: [
          'Major Chinese festivals and their significance',
          'Vocabulary for celebrations and customs',
          'Discussing festival dates and traditions',
          'Expressing holiday wishes and greetings',
          'Understanding the cultural importance of festivals in Chinese society'
        ],
        vocabulary: [
          { word: '节日', translation: 'festival/holiday', pronunciation: 'jié rì' },
          { word: '庆祝', translation: 'to celebrate', pronunciation: 'qìng zhù' },
          { word: '春节', translation: 'Spring Festival/Chinese New Year', pronunciation: 'chūn jié' },
          { word: '中秋节', translation: 'Mid-Autumn Festival', pronunciation: 'zhōng qiū jié' },
          { word: '端午节', translation: 'Dragon Boat Festival', pronunciation: 'duān wǔ jié' },
          { word: '元宵节', translation: 'Lantern Festival', pronunciation: 'yuán xiāo jié' },
          { word: '清明节', translation: 'Tomb Sweeping Day', pronunciation: 'qīng míng jié' },
          { word: '国庆节', translation: 'National Day', pronunciation: 'guó qìng jié' },
          { word: '传统', translation: 'tradition/traditional', pronunciation: 'chuán tǒng' },
          { word: '习俗', translation: 'custom', pronunciation: 'xí sú' },
          { word: '团圆', translation: 'family reunion', pronunciation: 'tuán yuán' },
          { word: '祝福', translation: 'blessing/to wish well', pronunciation: 'zhù fú' },
          { word: '红包', translation: 'red envelope (with money)', pronunciation: 'hóng bāo' },
          { word: '月饼', translation: 'mooncake', pronunciation: 'yuè bǐng' },
          { word: '粽子', translation: 'zongzi (rice dumpling)', pronunciation: 'zòng zi' }
        ],
        grammarPoints: [
          'The structure 过节 (guò jié) for celebrating festivals',
          'Using 祝 (zhù) for expressing wishes and blessings',
          'The structure 在...的时候 (zài...de shí hou) for "at the time of..."',
          'The adverb 一般 (yī bān) meaning "generally/usually"',
          'The structure 因为...所以... (yīn wèi...suǒ yǐ...) for cause and effect'
        ],
        culturalNote: "Chinese festivals are deeply rooted in history, mythology, and agricultural traditions. Family reunion is a central theme in most celebrations, with people traveling long distances to be with family, especially during Spring Festival. Each festival has specific foods, customs, and activities that have been passed down for generations. While younger urban Chinese may be less traditional in some ways, most still observe key festivals and customs.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '中国最重要的传统节日是什么？', translation: 'What is China\'s most important traditional festival?' },
          { speaker: '学生们 (Xuésheng men)', text: '春节！', translation: 'Spring Festival!' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '对，春节是中国人最重要的节日。人们怎么庆祝春节？', translation: 'Right, Spring Festival is the most important holiday for Chinese people. How do people celebrate it?' },
          { speaker: '李明 (Lǐ Míng)', text: '春节的时候，家人团聚在一起吃年夜饭，长辈给孩子红包。', translation: 'During Spring Festival, families gather together for the New Year\'s Eve dinner, and elders give red envelopes to children.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '很好！中秋节是几月几号？', translation: 'Very good! What date is the Mid-Autumn Festival?' },
          { speaker: '张丽 (Zhāng Lì)', text: '中秋节是农历八月十五。', translation: 'The Mid-Autumn Festival is on the 15th day of the 8th lunar month.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '对。中秋节人们吃什么？', translation: 'Correct. What do people eat during the Mid-Autumn Festival?' },
          { speaker: '张丽 (Zhāng Lì)', text: '吃月饼，赏月。', translation: 'They eat mooncakes and appreciate the moon.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '端午节呢？', translation: 'How about the Dragon Boat Festival?' },
          { speaker: '大卫 (Dà wèi)', text: '端午节吃粽子，看龙舟比赛。', translation: 'For the Dragon Boat Festival, people eat zongzi and watch dragon boat races.' }
        ],
        exercises: [
          {
            id: 'zh-ex4-6-1',
            type: 'multipleChoice',
            question: 'What do Chinese people typically eat during the Mid-Autumn Festival?',
            options: ['粽子', '月饼', '饺子', '汤圆'],
            correctAnswer: '月饼',
            explanation: '月饼 (yuè bǐng) or mooncakes are the traditional food for the Mid-Autumn Festival.'
          },
          {
            id: 'zh-ex4-6-2',
            type: 'matching',
            question: 'Match the Chinese festivals with their main customs',
            pairs: [
              { left: '春节', right: 'giving red envelopes' },
              { left: '中秋节', right: 'appreciating the moon' },
              { left: '端午节', right: 'dragon boat races' },
              { left: '清明节', right: 'visiting ancestors\' graves' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex4-6-3',
            type: 'translation',
            question: 'Translate to Chinese: "Happy Chinese New Year!"',
            sourceText: 'Happy Chinese New Year!',
            targetLanguage: 'zh',
            correctAnswer: '春节快乐！',
            hints: ['Use 春节 for "Chinese New Year"', '快乐 means "happy"'],
            explanation: '春节快乐！(chūn jié kuài lè) is a common festival greeting'
          },
          {
            id: 'zh-ex4-6-4',
            type: 'speaking',
            question: 'Practice saying: "During the Spring Festival, families gather together"',
            correctAnswer: '春节的时候，家人团聚在一起',
            explanation: 'This uses 的时候 (de shí hou) to indicate "during" or "at the time of"'
          },
          {
            id: 'zh-ex4-6-5',
            type: 'writing',
            question: 'Write a paragraph describing how Chinese people celebrate the Dragon Boat Festival',
            correctAnswer: '端午节是农历五月初五。人们庆祝端午节的方式有：吃粽子，看龙舟比赛，挂艾草，喝雄黄酒。这些习俗都和纪念屈原有关。',
            explanation: 'Excellent! You\'ve described the date and multiple customs associated with the Dragon Boat Festival.'
          }
        ]
      },
      {
        id: 'zh-4-7',
        title: '时间观念 Time Concepts',
        description: 'Explore cultural differences in time perception and punctuality',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 220,
        aiIntroduction: "很有意思！Beyond just telling time, every culture has unique concepts and attitudes toward time. Today we'll explore Chinese time concepts, punctuality expectations, and how time is perceived in different contexts. Understanding these cultural nuances will help you navigate social and professional situations more effectively!",
        keyPoints: [
          'Cultural attitudes toward time and punctuality in China',
          'Expressing concepts of early, on time, and late',
          'Understanding time expectations in different contexts',
          'Long-term vs. short-term time orientation in Chinese culture',
          'Generational and regional differences in time perception'
        ],
        vocabulary: [
          { word: '准时', translation: 'on time/punctual', pronunciation: 'zhǔn shí' },
          { word: '迟到', translation: 'to be late', pronunciation: 'chí dào' },
          { word: '早到', translation: 'to arrive early', pronunciation: 'zǎo dào' },
          { word: '守时', translation: 'to be punctual', pronunciation: 'shǒu shí' },
          { word: '浪费时间', translation: 'to waste time', pronunciation: 'làng fèi shí jiān' },
          { word: '珍惜时间', translation: 'to cherish time', pronunciation: 'zhēn xī shí jiān' },
          { word: '效率', translation: 'efficiency', pronunciation: 'xiào lǜ' },
          { word: '耐心', translation: 'patience', pronunciation: 'nài xīn' },
          { word: '等待', translation: 'to wait', pronunciation: 'děng dài' },
          { word: '按时', translation: 'on schedule', pronunciation: 'àn shí' },
          { word: '提前', translation: 'in advance', pronunciation: 'tí qián' },
          { word: '延迟', translation: 'delay', pronunciation: 'yán chí' },
          { word: '长期', translation: 'long-term', pronunciation: 'cháng qī' },
          { word: '短期', translation: 'short-term', pronunciation: 'duǎn qī' }
        ],
        grammarPoints: [
          'The structure 比...早/晚 (bǐ...zǎo/wǎn) for comparing timing',
          'The adverb 总是 (zǒng shì) meaning "always"',
          'The adverb 从来不 (cóng lái bù) meaning "never"',
          'The structure 越来越... (yuè lái yuè...) meaning "more and more..."',
          'The adverb 已经 (yǐ jīng) meaning "already"'
        ],
        culturalNote: "Chinese attitudes toward time combine traditional values with modern pressures. In business and education, punctuality is highly valued, reflecting Confucian principles of discipline and respect. However, social gatherings may have more flexible timing. The concept of 'Chinese time' (where events might start later than scheduled) exists in some contexts, but is increasingly less common in professional settings. China's rapid modernization has created a fast-paced society in major cities, while rural areas may maintain a more relaxed pace of life.",
        dialogue: [
          { speaker: '王教授 (Wáng Jiàoshòu)', text: '在中国的商务场合，准时非常重要。', translation: 'In Chinese business settings, being on time is very important.' },
          { speaker: '大卫 (Dà wèi)', text: '如果迟到了怎么办？', translation: 'What if you\'re late?' },
          { speaker: '王教授 (Wáng Jiàoshòu)', text: '最好提前五到十分钟到。如果会迟到，应该提前通知对方。', translation: 'It\'s best to arrive 5-10 minutes early. If you\'ll be late, you should notify the other party in advance.' },
          { speaker: '玛丽 (Mǎ lì)', text: '社交聚会也需要准时吗？', translation: 'Do social gatherings also require punctuality?' },
          { speaker: '王教授 (Wáng Jiàoshòu)', text: '社交场合相对灵活一些，但是也不要太晚。', translation: 'Social occasions are relatively more flexible, but you shouldn\'t be too late.' },
          { speaker: '大卫 (Dà wèi)', text: '中国人和美国人对时间的看法有什么不同？', translation: 'What differences are there between Chinese and American views of time?' },
          { speaker: '王教授 (Wáng Jiàoshòu)', text: '中国传统文化更注重长期规划，而美国文化可能更关注短期目标。不过现在差异越来越小了。', translation: 'Traditional Chinese culture emphasizes long-term planning more, while American culture might focus more on short-term goals. But now the differences are becoming smaller.' },
          { speaker: '玛丽 (Mǎ lì)', text: '在中国，约会时间说"八点"，我应该几点到？', translation: 'In China, if a meeting time is said to be "8 o\'clock," what time should I arrive?' },
          { speaker: '王教授 (Wáng Jiàoshòu)', text: '正式场合，七点五十到八点之间到最好。朋友聚会，八点左右到都可以。', translation: 'For formal occasions, it\'s best to arrive between 7:50 and 8:00. For gatherings with friends, arriving around 8 is fine.' }
        ],
        exercises: [
          {
            id: 'zh-ex4-7-1',
            type: 'multipleChoice',
            question: 'According to Chinese business etiquette, when should you arrive for an 8:00 meeting?',
            options: ['7:45-7:55', '8:00 exactly', '8:05-8:15', '8:30'],
            correctAnswer: '7:45-7:55',
            explanation: 'In Chinese business culture, it\'s best to arrive 5-15 minutes early for meetings.'
          },
          {
            id: 'zh-ex4-7-2',
            type: 'matching',
            question: 'Match the Chinese time concept terms with their English meanings',
            pairs: [
              { left: '准时', right: 'on time' },
              { left: '迟到', right: 'to be late' },
              { left: '提前', right: 'in advance' },
              { left: '浪费时间', right: 'to waste time' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex4-7-3',
            type: 'translation',
            question: 'Translate to Chinese: "I\'m sorry I\'m late, the traffic was bad"',
            sourceText: 'I\'m sorry I\'m late, the traffic was bad',
            targetLanguage: 'zh',
            correctAnswer: '对不起我迟到了，交通不好',
            hints: ['Use 迟到 for "to be late"', '交通 means "traffic"'],
            explanation: 'This is a common excuse for being late, expressing both apology and reason'
          },
          {
            id: 'zh-ex4-7-4',
            type: 'speaking',
            question: 'Practice saying: "I always arrive 10 minutes early for meetings"',
            correctAnswer: '我总是提前十分钟到会议',
            explanation: 'This uses 总是 (zǒng shì) meaning "always" and 提前 (tí qián) meaning "in advance"'
          },
          {
            id: 'zh-ex4-7-5',
            type: 'writing',
            question: 'Write a paragraph comparing time concepts in your culture and Chinese culture',
            correctAnswer: '在我的文化中，社交场合可以晚到15-20分钟，但在中国，最好准时或者早到。中国商务场合非常重视准时，这和我的文化很像。中国人也很注重长期规划，这点很值得学习。',
            explanation: 'Excellent! You\'ve made thoughtful comparisons between time concepts in different cultures.'
          }
        ]
      },
      {
        id: 'zh-4-8',
        title: '综合练习：时间和日期 Comprehensive Practice',
        description: 'Review and integrate all time and date concepts in practical scenarios',
        duration: 45,
        type: 'practice',
        status: 'locked',
        completionReward: 380,
        aiIntroduction: "恭喜你！You've learned so much about time, dates, and schedules in Chinese. Now let's put everything together with comprehensive practice in realistic scenarios. This integrated review will help you build confidence and fluency when discussing all aspects of time in Chinese!",
        keyPoints: [
          'Integrating time, date, and calendar vocabulary in conversations',
          'Practicing appointment making and schedule discussions',
          'Applying cultural knowledge about time concepts',
          'Building confidence in real-life time-related scenarios',
          'Reviewing and consolidating all chapter content'
        ],
        vocabulary: [
          { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
          { word: '综合', translation: 'comprehensive/integrated', pronunciation: 'zōng hé' },
          { word: '应用', translation: 'to apply/application', pronunciation: 'yìng yòng' },
          { word: '场景', translation: 'scenario/scene', pronunciation: 'chǎng jǐng' },
          { word: '熟练', translation: 'proficient', pronunciation: 'shú liàn' },
          { word: '掌握', translation: 'to master', pronunciation: 'zhǎng wò' },
          { word: '实际', translation: 'practical/actual', pronunciation: 'shí jì' },
          { word: '情况', translation: 'situation/circumstance', pronunciation: 'qíng kuàng' },
          { word: '灵活', translation: 'flexible', pronunciation: 'líng huó' },
          { word: '运用', translation: 'to use/apply', pronunciation: 'yùn yòng' }
        ],
        grammarPoints: [
          'Combining multiple time expressions in complex sentences',
          'Using appropriate connectors for time sequences',
          'Integrating cultural knowledge with language use',
          'Applying formal vs. informal language based on context',
          'Mastering question and answer patterns about time'
        ],
        culturalNote: "Being able to discuss time and schedules fluently is essential for both social and professional integration in Chinese society. While Chinese people are generally understanding of foreigners making language mistakes, time-related misunderstandings can lead to missed appointments or social awkwardness. Mastering these concepts will significantly improve your ability to function effectively in Chinese-speaking environments.",
        dialogue: [
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '今天我们来复习时间和日期的表达方式。', translation: 'Today we\'ll review ways to express time and dates.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '请看这个情景：你想约朋友周末一起吃饭。', translation: 'Look at this scenario: You want to invite a friend to have a meal together on the weekend.' },
          { speaker: '大卫 (Dà wèi)', text: '你好，王明！这个周末你有空吗？', translation: 'Hello, Wang Ming! Are you free this weekend?' },
          { speaker: '王明 (Wáng Míng)', text: '周六我要上课，但是周日有空。你想做什么？', translation: 'I have class on Saturday, but I\'m free on Sunday. What do you want to do?' },
          { speaker: '大卫 (Dà wèi)', text: '我想请你吃饭。周日中午十二点半，在学校附近的中餐馆，可以吗？', translation: 'I\'d like to treat you to a meal. Is Sunday at 12:30 PM, at the Chinese restaurant near school, okay?' },
          { speaker: '王明 (Wáng Míng)', text: '没问题！对了，下周二是端午节，你知道吗？', translation: 'No problem! By the way, next Tuesday is the Dragon Boat Festival, did you know?' },
          { speaker: '大卫 (Dà wèi)', text: '知道。端午节是农历五月初五，对吧？', translation: 'Yes, I know. The Dragon Boat Festival is the 5th day of the 5th lunar month, right?' },
          { speaker: '王明 (Wáng Míng)', text: '对！我们学校有划龙舟比赛，下午两点开始。你要一起去看吗？', translation: 'Right! Our school has dragon boat races starting at 2 PM. Do you want to go watch together?' },
          { speaker: '大卫 (Dà wèi)', text: '好啊！那我们周日吃完饭再详细安排。', translation: 'Sure! Let\'s make detailed arrangements after our meal on Sunday.' },
          { speaker: '王明 (Wáng Míng)', text: '好的，周日见！', translation: 'Okay, see you Sunday!' }
        ],
        exercises: [
          {
            id: 'zh-ex4-8-1',
            type: 'ordering',
            question: 'Arrange these phrases to form a logical conversation about scheduling a meeting',
            items: ['你下周二有空吗？', '好的，下周二下午三点见', '下午三点可以吗？', '有空，你想什么时候见面？'],
            correctOrder: ['你下周二有空吗？', '有空，你想什么时候见面？', '下午三点可以吗？', '好的，下周二下午三点见'],
            correctAnswer: '你下周二有空吗？ 有空，你想什么时候见面？ 下午三点可以吗？ 好的，下周二下午三点见',
            explanation: 'This follows a natural conversation flow: asking availability → confirming availability → suggesting time → confirming plans'
          },
          {
            id: 'zh-ex4-8-2',
            type: 'multipleChoice',
            question: 'Which expression would be most appropriate for rescheduling a business meeting?',
            options: ['我不想去了', '改时间吧', '对不起，我们需要改变会议时间，您方便吗？', '迟到没关系'],
            correctAnswer: '对不起，我们需要改变会议时间，您方便吗？',
            explanation: 'This polite expression shows respect and consideration when needing to reschedule.'
          },
          {
            id: 'zh-ex4-8-3',
            type: 'translation',
            question: 'Translate this complex time expression to Chinese:',
            sourceText: 'I usually get up at 6:30 AM on weekdays, but on weekends I sleep until 9 AM',
            targetLanguage: 'zh',
            correctAnswer: '工作日我通常早上六点半起床，但是周末我睡到九点',
            hints: ['Use 工作日 for "weekdays"', '通常 means "usually"'],
            explanation: 'This sentence correctly contrasts weekday and weekend routines with appropriate time expressions'
          },
          {
            id: 'zh-ex4-8-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "Next Monday is a holiday, so our meeting will be postponed to Wednesday at 10 AM"',
            correctAnswer: '下周一是假日，所以我们的会议将推迟到周三上午十点',
            explanation: 'This sentence combines date, time, and scheduling vocabulary with cause-effect structure'
          },
          {
            id: 'zh-ex4-8-5',
            type: 'writing',
            question: 'Write a message to a Chinese friend inviting them to celebrate the Mid-Autumn Festival with you',
            correctAnswer: '你好！下周五是中秋节，你有空吗？我想邀请你来我家一起赏月、吃月饼，晚上七点开始。希望你能来！',
            explanation: 'Excellent! Your invitation includes the festival name, date, time, activities, and a polite closing.'
          }
        ]
      }
    ]
  };
  
  export { chapterFour, type Chapter, type Exercise, type Lesson };
