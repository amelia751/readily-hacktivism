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
  title: '时间和日期 Time and Dates',
  description: 'Master telling time, discussing schedules, and understanding the Chinese calendar',
  progress: 0,
  isUnlocked: false,
  estimatedTime: 210, // 3.5 hours total
  difficulty: 'A1',
  culturalTheme: 'Chinese Concepts of Time and Scheduling',
  objectives: [
    'Learn to tell time accurately in Chinese',
    'Discuss daily schedules and appointments',
    'Understand Chinese calendar concepts and date formats',
    'Master vocabulary for days, weeks, months, and seasons',
    'Explore cultural attitudes toward time and punctuality'
  ],
  totalXP: 1600,
  lessons: [
    {
      id: 'zh-5-1',
      title: '几点了？What Time Is It?',
      description: 'Learn to tell time and ask about the current time in Chinese',
      duration: 25,
      type: 'lesson',
      status: 'locked',
      completionReward: 200,
      aiIntroduction: "你好！Time is essential in our daily lives, and today we'll master how to tell time in Chinese. You'll learn to ask and answer questions about time, understand the Chinese time system, and discuss schedules with confidence. This practical skill will be immediately useful in your Chinese conversations!",
      keyPoints: [
        'Asking and telling the current time',
        'Hour and minute expressions',
        'AM/PM concepts in Chinese',
        'Time-related question words',
        'Cultural attitudes toward punctuality'
      ],
      vocabulary: [
        { word: '时间', translation: 'time', pronunciation: 'shí jiān' },
        { word: '点', translation: 'o\'clock', pronunciation: 'diǎn' },
        { word: '分', translation: 'minute', pronunciation: 'fēn' },
        { word: '秒', translation: 'second', pronunciation: 'miǎo' },
        { word: '刻', translation: 'quarter (15 minutes)', pronunciation: 'kè' },
        { word: '半', translation: 'half', pronunciation: 'bàn' },
        { word: '几点', translation: 'what time', pronunciation: 'jǐ diǎn' },
        { word: '现在', translation: 'now', pronunciation: 'xiàn zài' },
        { word: '上午', translation: 'morning', pronunciation: 'shàng wǔ' },
        { word: '中午', translation: 'noon', pronunciation: 'zhōng wǔ' },
        { word: '下午', translation: 'afternoon', pronunciation: 'xià wǔ' },
        { word: '晚上', translation: 'evening', pronunciation: 'wǎn shang' },
        { word: '凌晨', translation: 'early morning (after midnight)', pronunciation: 'líng chén' },
        { word: '整', translation: 'exactly/sharp (time)', pronunciation: 'zhěng' },
        { word: '差', translation: 'to lack/be short of', pronunciation: 'chà' }
      ],
      grammarPoints: [
        'Time structure: number + 点 + number + 分',
        'Using 几 (jǐ) to ask "what time" - 几点？',
        'The structure 差 (chà) for expressing "to/till" a time',
        'The structure 过 (guò) for expressing "past" a time',
        'Time expressions with 了 (le) for current state'
      ],
      culturalNote: "Punctuality is highly valued in modern Chinese society, especially in business and formal settings. In casual social gatherings, however, arriving a bit late (10-15 minutes) is often acceptable. Chinese people typically use the 24-hour clock in writing but the 12-hour clock in speech, with time periods like 上午 (morning) and 下午 (afternoon) to clarify. Unlike in some Western countries, in China, the new day officially begins at midnight (0:00), not after the workday.",
      dialogue: [
        { speaker: '李明 (Lǐ Míng)', text: '请问，现在几点了？', translation: 'Excuse me, what time is it now?' },
        { speaker: '王华 (Wáng Huá)', text: '现在是三点二十分。', translation: 'It\'s 3:20 now.' },
        { speaker: '李明 (Lǐ Míng)', text: '谢谢。请问，银行几点关门？', translation: 'Thank you. When does the bank close?' },
        { speaker: '王华 (Wáng Huá)', text: '下午五点半关门。', translation: 'It closes at 5:30 PM.' },
        { speaker: '李明 (Lǐ Míng)', text: '现在离五点半还有多长时间？', translation: 'How much time is there until 5:30 now?' },
        { speaker: '王华 (Wáng Huá)', text: '还有两个小时十分钟。你赶得及。', translation: 'There\'s still 2 hours and 10 minutes. You\'ll make it in time.' },
        { speaker: '李明 (Lǐ Míng)', text: '太好了！我们晚上七点有个会议，你能来吗？', translation: 'Great! We have a meeting at 7:00 PM. Can you come?' },
        { speaker: '王华 (Wáng Huá)', text: '七点整吗？我可能会晚到十分钟。', translation: '7:00 sharp? I might be 10 minutes late.' }
      ],
      exercises: [
        {
          id: 'zh-ex5-1-1',
          type: 'multipleChoice',
          question: 'How do you say "It\'s 2:45" in Chinese?',
          options: ['两点四十五分', '三点差一刻', '两点三刻', '差三点一刻'],
          correctAnswer: '两点四十五分',
          explanation: '两点四十五分 (liǎng diǎn sì shí wǔ fēn) is the standard way to express 2:45, though 三点差一刻 (sān diǎn chà yī kè) is also acceptable.'
        },
        {
          id: 'zh-ex5-1-2',
          type: 'matching',
          question: 'Match the Chinese time periods with their English meanings',
          pairs: [
            { left: '上午', right: 'morning' },
            { left: '中午', right: 'noon' },
            { left: '下午', right: 'afternoon' },
            { left: '晚上', right: 'evening' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex5-1-3',
          type: 'translation',
          question: 'Translate to Chinese: "The meeting starts at 9:30 AM"',
          sourceText: 'The meeting starts at 9:30 AM',
          targetLanguage: 'zh',
          correctAnswer: '会议上午九点半开始',
          hints: ['Use 上午 for "AM"', '九点半 means "9:30"'],
          explanation: '会议上午九点半开始 correctly expresses when the meeting begins, using the time structure number + 点 + 半.'
        },
        {
          id: 'zh-ex5-1-4',
          type: 'speaking',
          question: 'Practice asking: "What time does the store open?"',
          correctAnswer: '商店几点开门？',
          explanation: 'This question uses 几点 (jǐ diǎn) to ask about the opening time of a store.'
        },
        {
          id: 'zh-ex5-1-5',
          type: 'listening',
          question: 'Listen to the time and select the correct option',
          audioUrl: 'time-seven-fifteen.mp3',
          options: ['7:15', '7:50', '7:05', '7:30'],
          correctAnswer: '7:15',
          explanation: 'The audio says 七点一刻 (qī diǎn yī kè) or 七点十五分 (qī diǎn shí wǔ fēn), which means 7:15.'
        }
      ]
    },
    {
      id: 'zh-5-2',
      title: '日期和星期 Dates and Days of the Week',
      description: 'Master expressing dates, days of the week, and calendar terminology',
      duration: 28,
      type: 'lesson',
      status: 'locked',
      completionReward: 220,
      aiIntroduction: "很好！Now that you can tell time, let's learn to express dates and days of the week in Chinese. This essential vocabulary will help you schedule appointments, plan activities, and discuss important events. You'll discover how the Chinese calendar system works and how to navigate it with confidence!",
      keyPoints: [
        'Expressing dates in Chinese format',
        'Days of the week vocabulary and usage',
        'Months of the year and seasons',
        'Asking about and stating dates',
        'Cultural aspects of the Chinese calendar'
      ],
      vocabulary: [
        { word: '日期', translation: 'date', pronunciation: 'rì qī' },
        { word: '年', translation: 'year', pronunciation: 'nián' },
        { word: '月', translation: 'month', pronunciation: 'yuè' },
        { word: '日', translation: 'day', pronunciation: 'rì' },
        { word: '号', translation: 'date (of month)', pronunciation: 'hào' },
        { word: '星期', translation: 'week', pronunciation: 'xīng qī' },
        { word: '星期一', translation: 'Monday', pronunciation: 'xīng qī yī' },
        { word: '星期二', translation: 'Tuesday', pronunciation: 'xīng qī èr' },
        { word: '星期三', translation: 'Wednesday', pronunciation: 'xīng qī sān' },
        { word: '星期四', translation: 'Thursday', pronunciation: 'xīng qī sì' },
        { word: '星期五', translation: 'Friday', pronunciation: 'xīng qī wǔ' },
        { word: '星期六', translation: 'Saturday', pronunciation: 'xīng qī liù' },
        { word: '星期日/星期天', translation: 'Sunday', pronunciation: 'xīng qī rì/xīng qī tiān' },
        { word: '周末', translation: 'weekend', pronunciation: 'zhōu mò' },
        { word: '工作日', translation: 'weekday', pronunciation: 'gōng zuò rì' },
        { word: '今天', translation: 'today', pronunciation: 'jīn tiān' },
        { word: '明天', translation: 'tomorrow', pronunciation: 'míng tiān' },
        { word: '后天', translation: 'day after tomorrow', pronunciation: 'hòu tiān' },
        { word: '昨天', translation: 'yesterday', pronunciation: 'zuó tiān' },
        { word: '前天', translation: 'day before yesterday', pronunciation: 'qián tiān' }
      ],
      grammarPoints: [
        'Date format: year + 年 + month + 月 + day + 日/号',
        'The structure 星期 + number for days of the week',
        'Time sequence words: 上 (shàng), 这 (zhè), 下 (xià) + time unit',
        'The question word 几 (jǐ) with dates and days',
        'The structure 每 (měi) + time unit for "every" (day, week, etc.)'
      ],
      culturalNote: "The Chinese date format follows year-month-day order (largest to smallest unit). While China officially uses the Gregorian calendar, the traditional lunar calendar is still important for festivals and cultural events. Many Chinese people are aware of their Chinese zodiac sign (生肖, shēng xiào), which is determined by their birth year in the 12-year cycle. Traditional Chinese calendars also mark auspicious and inauspicious days for various activities.",
      dialogue: [
        { speaker: '李老师 (Lǐ lǎoshī)', text: '今天是几月几号？', translation: 'What\'s the date today?' },
        { speaker: '学生 (Xuésheng)', text: '今天是五月十五号，星期三。', translation: 'Today is May 15th, Wednesday.' },
        { speaker: '李老师 (Lǐ lǎoshī)', text: '好的。下周一我们有考试，别忘了。', translation: 'Good. We have an exam next Monday, don\'t forget.' },
        { speaker: '学生 (Xuésheng)', text: '下周一是几月几号？', translation: 'What date is next Monday?' },
        { speaker: '李老师 (Lǐ lǎoshī)', text: '下周一是五月二十号。', translation: 'Next Monday is May 20th.' },
        { speaker: '学生 (Xuésheng)', text: '老师，我下周二有医生预约，可以改时间吗？', translation: 'Teacher, I have a doctor\'s appointment next Tuesday. Can I reschedule?' },
        { speaker: '李老师 (Lǐ lǎoshī)', text: '可以，我们可以安排在下周四，五月二十三号。', translation: 'Yes, we can arrange it for next Thursday, May 23rd.' },
        { speaker: '学生 (Xuésheng)', text: '谢谢老师！这个周末我会好好复习。', translation: 'Thank you, teacher! I\'ll study well this weekend.' }
      ],
      exercises: [
        {
          id: 'zh-ex5-2-1',
          type: 'multipleChoice',
          question: 'How do you say "July 8th, 2023" in Chinese?',
          options: ['二零二三年七月八号', '七月八号二零二三年', '八号七月二零二三年', '二零二三年八月七号'],
          correctAnswer: '二零二三年七月八号',
          explanation: '二零二三年七月八号 (èr líng èr sān nián qī yuè bā hào) follows the Chinese date format: year + 年 + month + 月 + day + 号.'
        },
        {
          id: 'zh-ex5-2-2',
          type: 'matching',
          question: 'Match the Chinese days of the week with their English equivalents',
          pairs: [
            { left: '星期一', right: 'Monday' },
            { left: '星期三', right: 'Wednesday' },
            { left: '星期五', right: 'Friday' },
            { left: '星期日', right: 'Sunday' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex5-2-3',
          type: 'translation',
          question: 'Translate to Chinese: "I have a meeting next Friday"',
          sourceText: 'I have a meeting next Friday',
          targetLanguage: 'zh',
          correctAnswer: '我下星期五有会议',
          hints: ['Use 下星期五 for "next Friday"', '会议 means "meeting"'],
          explanation: '我下星期五有会议 (wǒ xià xīng qī wǔ yǒu huì yì) correctly expresses a future scheduled event.'
        },
        {
          id: 'zh-ex5-2-4',
          type: 'fillBlank',
          question: 'Complete: "今天是星期三，___是星期五。" (Today is Wednesday, the day after tomorrow is Friday.)',
          options: ['明天', '后天', '昨天', '前天'],
          correctAnswer: '后天',
          explanation: '后天 (hòu tiān) means "the day after tomorrow" - if today is Wednesday, then the day after tomorrow is Friday.'
        },
        {
          id: 'zh-ex5-2-5',
          type: 'speaking',
          question: 'Practice saying today\'s date in Chinese (use May 15th, 2023 if needed)',
          correctAnswer: '今天是二零二三年五月十五号',
          explanation: 'This follows the standard Chinese date format with year + 年 + month + 月 + day + 号, preceded by 今天是 (today is).'
        }
      ]
    },
    {
      id: 'zh-5-3',
      title: '日程安排 Schedules and Appointments',
      description: 'Learn to discuss schedules, make appointments, and plan activities',
      duration: 30,
      type: 'lesson',
      status: 'locked',
      completionReward: 250,
      aiIntroduction: "太好了！Now that you can express time and dates, let's learn to discuss schedules and make appointments in Chinese. These practical skills will help you coordinate activities, plan meetings, and manage your time effectively in Chinese-speaking environments. You'll be ready for both professional and social scheduling!",
      keyPoints: [
        'Vocabulary for schedules and appointments',
        'Making, changing, and canceling appointments',
        'Discussing availability and time constraints',
        'Planning activities and events',
        'Cultural expectations regarding scheduling and punctuality'
      ],
      vocabulary: [
        { word: '日程', translation: 'schedule/agenda', pronunciation: 'rì chéng' },
        { word: '安排', translation: 'to arrange/plan', pronunciation: 'ān pái' },
        { word: '约会', translation: 'appointment/date', pronunciation: 'yuē huì' },
        { word: '预约', translation: 'to make an appointment', pronunciation: 'yù yuē' },
        { word: '会议', translation: 'meeting', pronunciation: 'huì yì' },
        { word: '有空', translation: 'to be free/available', pronunciation: 'yǒu kòng' },
        { word: '忙', translation: 'busy', pronunciation: 'máng' },
        { word: '日历', translation: 'calendar', pronunciation: 'rì lì' },
        { word: '计划', translation: 'plan', pronunciation: 'jì huà' },
        { word: '取消', translation: 'to cancel', pronunciation: 'qǔ xiāo' },
        { word: '改变', translation: 'to change', pronunciation: 'gǎi biàn' },
        { word: '推迟', translation: 'to postpone', pronunciation: 'tuī chí' },
        { word: '提前', translation: 'to advance/move earlier', pronunciation: 'tí qián' },
        { word: '准时', translation: 'on time/punctual', pronunciation: 'zhǔn shí' },
        { word: '迟到', translation: 'to be late', pronunciation: 'chí dào' }
      ],
      grammarPoints: [
        'The structure 从...到... (cóng...dào...) for time periods',
        'The structure 先...然后... (xiān...rán hòu...) for sequence of events',
        'The modal verb 能 (néng) for ability or possibility',
        'The structure 要是...就... (yào shì...jiù...) for "if...then..."',
        'The adverb 一定 (yī dìng) for certainty'
      ],
      culturalNote: "In Chinese business culture, punctuality is highly valued. Arriving a few minutes early for appointments is considered respectful. When scheduling with Chinese colleagues or friends, it's common to confirm the appointment a day before. Business meetings often begin with small talk before addressing the main agenda. In social contexts, Chinese people may ask about your schedule directly to plan activities, which isn't considered intrusive but rather showing care and interest.",
      dialogue: [
        { speaker: '王秘书 (Wáng mì shū)', text: '李经理，您下周的日程安排好了吗？', translation: 'Manager Li, is your schedule for next week arranged?' },
        { speaker: '李经理 (Lǐ jīng lǐ)', text: '还没有。下周我有什么安排？', translation: 'Not yet. What arrangements do I have next week?' },
        { speaker: '王秘书 (Wáng mì shū)', text: '周一上午九点有个部门会议，下午两点要见客户。', translation: 'Monday at 9 AM there\'s a department meeting, and at 2 PM you need to meet a client.' },
        { speaker: '李经理 (Lǐ jīng lǐ)', text: '周二呢？', translation: 'What about Tuesday?' },
        { speaker: '王秘书 (Wáng mì shū)', text: '周二上午您有空，下午三点有个视频会议。', translation: 'Tuesday morning you\'re free, and at 3 PM there\'s a video conference.' },
        { speaker: '李经理 (Lǐ jīng lǐ)', text: '好的。我想在周二上午安排一个医生预约，可以吗？', translation: 'Good. I\'d like to schedule a doctor\'s appointment for Tuesday morning, is that possible?' },
        { speaker: '王秘书 (Wáng mì shū)', text: '没问题。您想几点去医院？', translation: 'No problem. What time would you like to go to the hospital?' },
        { speaker: '李经理 (Lǐ jīng lǐ)', text: '十点半吧。对了，能把周一下午的客户会议改到周三吗？', translation: '10:30 AM would be good. By the way, can we reschedule Monday afternoon\'s client meeting to Wednesday?' },
        { speaker: '王秘书 (Wáng mì shū)', text: '我需要先确认客户是否有空。如果他们同意，我就改到周三。', translation: 'I need to confirm if the client is available. If they agree, I\'ll change it to Wednesday.' }
      ],
      exercises: [
        {
          id: 'zh-ex5-3-1',
          type: 'multipleChoice',
          question: 'How do you ask if someone is available next Saturday in Chinese?',
          options: ['下星期六你在哪里？', '下星期六你有空吗？', '下星期六你想做什么？', '下星期六你有没有计划？'],
          correctAnswer: '下星期六你有空吗？',
          explanation: '下星期六你有空吗？(xià xīng qī liù nǐ yǒu kòng ma) is the most natural way to ask about someone\'s availability.'
        },
        {
          id: 'zh-ex5-3-2',
          type: 'matching',
          question: 'Match the Chinese scheduling terms with their English meanings',
          pairs: [
            { left: '预约', right: 'to make an appointment' },
            { left: '取消', right: 'to cancel' },
            { left: '推迟', right: 'to postpone' },
            { left: '准时', right: 'on time/punctual' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex5-3-3',
          type: 'translation',
          question: 'Translate to Chinese: "I need to reschedule our meeting from Monday to Thursday"',
          sourceText: 'I need to reschedule our meeting from Monday to Thursday',
          targetLanguage: 'zh',
          correctAnswer: '我需要把我们的会议从星期一改到星期四',
          hints: ['Use 把...从...改到... for "reschedule from...to..."', '会议 means "meeting"'],
          explanation: '我需要把我们的会议从星期一改到星期四 correctly expresses rescheduling using the 把 structure.'
        },
        {
          id: 'zh-ex5-3-4',
          type: 'speaking',
          question: 'Practice saying: "I\'m busy on Friday afternoon, can we meet on Saturday morning?"',
          correctAnswer: '我星期五下午很忙，我们可以星期六上午见面吗？',
          explanation: 'This sentence expresses unavailability at one time and suggests an alternative meeting time.'
        },
        {
          id: 'zh-ex5-3-5',
          type: 'writing',
          question: 'Write a message to reschedule an appointment due to an unexpected conflict',
          correctAnswer: '对不起，我有一个突发情况，不能按原计划星期三见面了。我们可以改到星期四下午两点吗？非常抱歉带来的不便。',
          explanation: 'Excellent! Your message politely explains the need to reschedule, suggests an alternative time, and apologizes for the inconvenience.'
        }
      ]
    },
    {
      id: 'zh-5-4',
      title: '季节和天气 Seasons and Weather',
      description: 'Discuss seasons, weather patterns, and climate in Chinese',
      duration: 28,
      type: 'lesson',
      status: 'locked',
      completionReward: 230,
      aiIntroduction: "很棒！Seasons and weather affect our daily lives and activities. Today we'll learn to discuss weather conditions, seasonal changes, and climate patterns in Chinese. This practical vocabulary will help you plan activities, make small talk, and understand weather forecasts in Chinese-speaking environments!",
      keyPoints: [
        'Vocabulary for seasons and weather conditions',
        'Describing temperature and climate',
        'Discussing seasonal activities and preferences',
        'Understanding weather forecasts',
        'Regional climate differences in Chinese-speaking regions'
      ],
      vocabulary: [
        { word: '季节', translation: 'season', pronunciation: 'jì jié' },
        { word: '春天', translation: 'spring', pronunciation: 'chūn tiān' },
        { word: '夏天', translation: 'summer', pronunciation: 'xià tiān' },
        { word: '秋天', translation: 'autumn', pronunciation: 'qiū tiān' },
        { word: '冬天', translation: 'winter', pronunciation: 'dōng tiān' },
        { word: '天气', translation: 'weather', pronunciation: 'tiān qì' },
        { word: '气温', translation: 'temperature', pronunciation: 'qì wēn' },
        { word: '晴天', translation: 'sunny day', pronunciation: 'qíng tiān' },
        { word: '阴天', translation: 'cloudy day', pronunciation: 'yīn tiān' },
        { word: '下雨', translation: 'to rain', pronunciation: 'xià yǔ' },
        { word: '下雪', translation: 'to snow', pronunciation: 'xià xuě' },
        { word: '刮风', translation: 'to be windy', pronunciation: 'guā fēng' },
        { word: '热', translation: 'hot', pronunciation: 'rè' },
        { word: '冷', translation: 'cold', pronunciation: 'lěng' },
        { word: '暖和', translation: 'warm', pronunciation: 'nuǎn huo' },
        { word: '凉快', translation: 'cool', pronunciation: 'liáng kuai' },
        { word: '潮湿', translation: 'humid', pronunciation: 'cháo shī' },
        { word: '干燥', translation: 'dry', pronunciation: 'gān zào' },
        { word: '天气预报', translation: 'weather forecast', pronunciation: 'tiān qì yù bào' }
      ],
      grammarPoints: [
        'The structure 太...了 (tài...le) for emphasis',
        'Comparative sentences with 比 (bǐ)',
        'The structure 越来越... (yuè lái yuè...) for "more and more..."',
        'The particle 了 (le) for change of state',
        'The structure 因为...所以... (yīn wèi...suǒ yǐ...) for cause and effect'
      ],
      culturalNote: "Chinese culture has traditionally been closely connected to seasonal changes, with many festivals tied to seasonal transitions. The lunar calendar divides the year into 24 solar terms (二十四节气, èr shí sì jié qì) that mark subtle seasonal changes and guide agricultural activities. Chinese people often discuss weather as a form of greeting and small talk. There's also a traditional concept of balancing one's lifestyle according to seasonal changes, including dietary adjustments and activity levels.",
      dialogue: [
        { speaker: '王明 (Wáng Míng)', text: '今天天气真好，阳光明媚！', translation: 'The weather is really nice today, bright and sunny!' },
        { speaker: '李娜 (Lǐ Nà)', text: '是啊，比昨天暖和多了。你喜欢什么季节？', translation: 'Yes, it\'s much warmer than yesterday. What season do you like?' },
        { speaker: '王明 (Wáng Míng)', text: '我最喜欢春天，不冷不热，很舒服。你呢？', translation: 'I like spring the most, it\'s neither cold nor hot, very comfortable. How about you?' },
        { speaker: '李娜 (Lǐ Nà)', text: '我喜欢秋天，特别是北京的秋天，天高气爽。', translation: 'I like autumn, especially Beijing\'s autumn, with clear skies and crisp air.' },
        { speaker: '王明 (Wáng Míng)', text: '北京的冬天太冷了，而且很干燥。', translation: 'Beijing\'s winter is too cold and very dry.' },
        { speaker: '李娜 (Lǐ Nà)', text: '对，但是上海的冬天虽然不太冷，却很潮湿。', translation: 'Yes, but although Shanghai\'s winter isn\'t very cold, it\'s very humid.' },
        { speaker: '王明 (Wáng Míng)', text: '天气预报说明天会下雨，我们改天再去公园吧。', translation: 'The weather forecast says it will rain tomorrow. Let\'s go to the park another day.' },
        { speaker: '李娜 (Lǐ Nà)', text: '好的。最近天气越来越暖和了，春天真的来了。', translation: 'Okay. The weather has been getting warmer lately. Spring has really arrived.' }
      ],
      exercises: [
        {
          id: 'zh-ex5-4-1',
          type: 'multipleChoice',
          question: 'How do you say "It\'s going to rain tomorrow" in Chinese?',
          options: ['明天下雨', '明天会下雨', '明天有雨', '明天是雨天'],
          correctAnswer: '明天会下雨',
          explanation: '明天会下雨 (míng tiān huì xià yǔ) uses 会 to indicate a future prediction about the weather.'
        },
        {
          id: 'zh-ex5-4-2',
          type: 'matching',
          question: 'Match the Chinese weather terms with their English meanings',
          pairs: [
            { left: '晴天', right: 'sunny day' },
            { left: '下雪', right: 'to snow' },
            { left: '刮风', right: 'to be windy' },
            { left: '潮湿', right: 'humid' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex5-4-3',
          type: 'translation',
          question: 'Translate to Chinese: "Summer in Beijing is hotter than in Shanghai"',
          sourceText: 'Summer in Beijing is hotter than in Shanghai',
          targetLanguage: 'zh',
          correctAnswer: '北京的夏天比上海热',
          hints: ['Use 比 for comparison', '夏天 means "summer"'],
          explanation: '北京的夏天比上海热 uses the comparative structure A 比 B + adjective to compare temperatures.'
        },
        {
          id: 'zh-ex5-4-4',
          type: 'fillBlank',
          question: 'Complete: "最近天气_____暖和了。" (The weather has been getting warmer lately.)',
          options: ['非常', '很', '越来越', '太'],
          correctAnswer: '越来越',
          explanation: '越来越 (yuè lái yuè) expresses the idea of "more and more" or "increasingly" to describe a gradual change.'
        },
        {
          id: 'zh-ex5-4-5',
          type: 'speaking',
          question: 'Practice saying: "I don\'t like winter because it\'s too cold"',
          correctAnswer: '我不喜欢冬天，因为太冷了',
          explanation: 'This sentence uses 因为 (yīn wèi) to give a reason for disliking winter, and 太...了 for emphasis.'
        }
      ]
    },
    {
      id: 'zh-5-5',
      title: '生日和重要日期 Birthdays and Important Dates',
      description: 'Discuss birthdays, anniversaries, and significant calendar dates',
      duration: 32,
      type: 'lesson',
      status: 'locked',
      completionReward: 270,
      aiIntroduction: "太棒了！Birthdays and important dates are central to both personal relationships and cultural understanding. Today we'll learn to discuss birthdays, anniversaries, and significant calendar dates in Chinese. You'll discover how Chinese people celebrate special occasions and the cultural significance of various festivals and commemorations!",
      keyPoints: [
        'Discussing birthdays and age in Chinese culture',
        'Important personal dates and anniversaries',
        'Major Chinese festivals and holidays',
        'Date-related customs and traditions',
        'Expressing well-wishes for special occasions'
      ],
      vocabulary: [
        { word: '生日', translation: 'birthday', pronunciation: 'shēng rì' },
        { word: '农历', translation: 'lunar calendar', pronunciation: 'nóng lì' },
        { word: '阳历', translation: 'solar/Gregorian calendar', pronunciation: 'yáng lì' },
        { word: '新年', translation: 'new year', pronunciation: 'xīn nián' },
        { word: '春节', translation: 'Chinese New Year/Spring Festival', pronunciation: 'chūn jié' },
        { word: '中秋节', translation: 'Mid-Autumn Festival', pronunciation: 'zhōng qiū jié' },
        { word: '国庆节', translation: 'National Day', pronunciation: 'guó qìng jié' },
        { word: '纪念日', translation: 'anniversary', pronunciation: 'jì niàn rì' },
        { word: '结婚纪念日', translation: 'wedding anniversary', pronunciation: 'jié hūn jì niàn rì' },
        { word: '周年', translation: 'anniversary', pronunciation: 'zhōu nián' },
        { word: '庆祝', translation: 'to celebrate', pronunciation: 'qìng zhù' },
        { word: '祝贺', translation: 'to congratulate', pronunciation: 'zhù hè' },
        { word: '祝你生日快乐', translation: 'happy birthday to you', pronunciation: 'zhù nǐ shēng rì kuài lè' },
        { word: '送礼物', translation: 'to give gifts', pronunciation: 'sòng lǐ wù' },
        { word: '蛋糕', translation: 'cake', pronunciation: 'dàn gāo' },
        { word: '生肖', translation: 'zodiac animal', pronunciation: 'shēng xiào' }
      ],
      grammarPoints: [
        'The structure 祝 (zhù) + person + wish for expressing well-wishes',
        'Ordinal numbers with 第 (dì)',
        'The structure 是...的 (shì...de) for emphasis',
        'The particle 过 (guò) for past experience',
        'The structure 快要...了 (kuài yào...le) for "about to..."'
      ],
      culturalNote: "Chinese people traditionally celebrate birthdays according to the lunar calendar, though younger generations increasingly use the Gregorian calendar as well. The most important birthdays in Chinese culture are the 1st, 60th, and 80th, with the 60th being especially significant as it marks a complete cycle of the Chinese zodiac. For children's birthdays, red eggs and noodles (symbolizing longevity) are traditional. Many Chinese people know their zodiac animal (生肖) based on their birth year, which is believed to influence personality traits. Important dates like Chinese New Year follow the lunar calendar, resulting in changing dates on the Gregorian calendar each year.",
      dialogue: [
        { speaker: '王明 (Wáng Míng)', text: '李娜，你的生日是几月几号？', translation: 'Li Na, when is your birthday?' },
        { speaker: '李娜 (Lǐ Nà)', text: '我的生日是农历二月十五，阳历是三月二十六号。', translation: 'My birthday is the 15th day of the 2nd lunar month, which is March 26th in the Gregorian calendar.' },
        { speaker: '王明 (Wáng Míng)', text: '那快到了！你今年多大了？', translation: 'That\'s coming up soon! How old are you this year?' },
        { speaker: '李娜 (Lǐ Nà)', text: '我今年二十五岁，属兔。你呢？', translation: 'I\'m 25 this year, born in the Year of the Rabbit. How about you?' },
        { speaker: '王明 (Wáng Míng)', text: '我今年二十七岁，属龙。你打算怎么庆祝生日？', translation: 'I\'m 27 this year, born in the Year of the Dragon. How do you plan to celebrate your birthday?' },
        { speaker: '李娜 (Lǐ Nà)', text: '我想请几个朋友吃饭。对了，下周是我父母的结婚三十周年纪念日。', translation: 'I\'m thinking of inviting a few friends for dinner. By the way, next week is my parents\' 30th wedding anniversary.' },
        { speaker: '王明 (Wáng Míng)', text: '真好！你准备送他们什么礼物？', translation: 'That\'s wonderful! What gift are you planning to give them?' },
        { speaker: '李娜 (Lǐ Nà)', text: '我想送他们一套茶具，他们都喜欢喝茶。', translation: 'I\'m thinking of giving them a tea set. They both enjoy drinking tea.' }
      ],
      exercises: [
        {
          id: 'zh-ex5-5-1',
          type: 'multipleChoice',
          question: 'How do you say "Happy Birthday" in Chinese?',
          options: ['生日好', '祝贺生日', '祝你生日快乐', '生日快'],
          correctAnswer: '祝你生日快乐',
          explanation: '祝你生日快乐 (zhù nǐ shēng rì kuài lè) is the standard way to say "Happy Birthday" in Chinese.'
        },
        {
          id: 'zh-ex5-5-2',
          type: 'matching',
          question: 'Match the Chinese festival names with their English meanings',
          pairs: [
            { left: '春节', right: 'Chinese New Year' },
            { left: '中秋节', right: 'Mid-Autumn Festival' },
            { left: '国庆节', right: 'National Day' },
            { left: '元宵节', right: 'Lantern Festival' }
          ],
          correctAnswer: 'pairs'
        },
        {
          id: 'zh-ex5-5-3',
          type: 'translation',
          question: 'Translate to Chinese: "My parents\' wedding anniversary is on October 10th"',
          sourceText: 'My parents\' wedding anniversary is on October 10th',
          targetLanguage: 'zh',
          correctAnswer: '我父母的结婚纪念日是十月十号',
          hints: ['Use 结婚纪念日 for "wedding anniversary"', '十月十号 means "October 10th"'],
          explanation: '我父母的结婚纪念日是十月十号 correctly expresses the date of a wedding anniversary.'
        },
        {
          id: 'zh-ex5-5-4',
          type: 'speaking',
          question: 'Practice asking: "When is your birthday?"',
          correctAnswer: '你的生日是几月几号？',
          explanation: 'This question uses 几月几号 (jǐ yuè jǐ hào) to ask about someone\'s birthday date.'
        },
        {
          id: 'zh-ex5-5-5',
          type: 'writing',
          question: 'Write a birthday greeting to a friend, including well-wishes',
          correctAnswer: '祝你生日快乐！愿你在新的一年里健康、幸福、心想事成！',
          explanation: 'Excellent! You\'ve written a warm birthday greeting with appropriate well-wishes for health, happiness, and success.'
        }
      ]
    },
    {
      id: 'zh-5-6',
      title: '复习与实践：时间与日期 Review and Practice: Time and Dates',
      description: 'Consolidate your learning with comprehensive review and real-life scenarios',
      duration: 35,
      type: 'practice',
      status: 'locked',
      completionReward: 300,
      aiIntroduction: "恭喜你！You've learned so much about expressing time and dates in Chinese. Now let's put everything together in practical, real-life scenarios. This comprehensive practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to navigate time-related conversations with confidence!",
      keyPoints: [
        'Integrating time, date, and scheduling vocabulary',
        'Applying grammar in complex time-related conversations',
        'Planning activities across different timeframes',
        'Discussing important dates and events',
        'Navigating cultural aspects of time management'
      ],
      vocabulary: [
        { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
        { word: '实践', translation: 'practice', pronunciation: 'shí jiàn' },
        { word: '应用', translation: 'to apply', pronunciation: 'yìng yòng' },
        { word: '情景', translation: 'scenario', pronunciation: 'qíng jǐng' },
        { word: '对话', translation: 'dialogue', pronunciation: 'duì huà' },
        { word: '熟练', translation: 'proficient', pronunciation: 'shú liàn' },
        { word: '掌握', translation: 'to master', pronunciation: 'zhǎng wò' },
        { word: '灵活', translation: 'flexible', pronunciation: 'líng huó' },
        { word: '准确', translation: 'accurate', pronunciation: 'zhǔn què' },
        { word: '自然', translation: 'natural', pronunciation: 'zì rán' }
      ],
      grammarPoints: [
        'Review of time structure: number + 点 + number + 分',
        'Review of date format: year + 年 + month + 月 + day + 日/号',
        'Combining multiple time expressions in complex sentences',
        'Integrating scheduling vocabulary with time and date structures',
        'Natural conversation flow with time-related topics'
      ],
      culturalNote: "Time management in Chinese culture balances traditional concepts with modern efficiency. While punctuality is increasingly valued in professional settings, there's still an emphasis on relationship-building that sometimes takes precedence over strict scheduling. Understanding both the practical aspects of time expression and the cultural attitudes toward time will help you navigate Chinese social and professional environments successfully.",
      dialogue: [
        { speaker: '王秘书 (Wáng mì shū)', text: '张总，下周的行程安排好了。', translation: 'Director Zhang, next week\'s schedule has been arranged.' },
        { speaker: '张总 (Zhāng zǒng)', text: '好，我们来看看。下周一有什么安排？', translation: 'Good, let\'s take a look. What\'s scheduled for next Monday?' },
        { speaker: '王秘书 (Wáng mì shū)', text: '下周一，也就是五月十八号，上午九点半有个管理层会议。', translation: 'Next Monday, which is May 18th, there\'s a management meeting at 9:30 AM.' },
        { speaker: '张总 (Zhāng zǒng)', text: '会议大约需要多长时间？', translation: 'Approximately how long will the meeting take?' },
        { speaker: '王秘书 (Wáng mì shū)', text: '预计两个小时。中午您和李董事有个午餐约会。', translation: 'Estimated two hours. At noon, you have a lunch appointment with Director Li.' },
        { speaker: '张总 (Zhāng zǒng)', text: '下午呢？', translation: 'What about the afternoon?' },
        { speaker: '王秘书 (Wáng mì shū)', text: '下午三点到五点是产品开发会议。', translation: 'From 3 PM to 5 PM is the product development meeting.' },
        { speaker: '张总 (Zhāng zǒng)', text: '好的。对了，下周三是我妻子的生日，我需要提前下班。', translation: 'Good. By the way, next Wednesday is my wife\'s birthday, I need to leave work early.' },
        { speaker: '王秘书 (Wáng mì shū)', text: '没问题，我会安排的。您想几点下班？', translation: 'No problem, I\'ll arrange it. What time would you like to leave work?' },
        { speaker: '张总 (Zhāng zǒng)', text: '四点左右。我们约了六点半在凯悦酒店吃晚饭。', translation: 'Around 4 PM. We have a dinner reservation at the Hyatt Hotel at 6:30 PM.' }
      ],
      exercises: [
        {
          id: 'zh-ex5-6-1',
          type: 'multipleChoice',
          question: 'According to the dialogue, what time is the management meeting on Monday?',
          options: ['九点', '九点半', '十点', '十点半'],
          correctAnswer: '九点半',
          explanation: 'According to the dialogue, the management meeting is at 9:30 AM (九点半) on Monday.'
        },
        {
          id: 'zh-ex5-6-2',
          type: 'ordering',
          question: 'Put these events from the dialogue in chronological order',
          items: ['产品开发会议', '管理层会议', '和李董事午餐', '在凯悦酒店吃晚饭'],
          correctOrder: ['管理层会议', '和李董事午餐', '产品开发会议', '在凯悦酒店吃晚饭'],
          correctAnswer: '管理层会议 和李董事午餐 产品开发会议 在凯悦酒店吃晚饭',
          explanation: 'The correct chronological order is: management meeting → lunch with Director Li → product development meeting → dinner at Hyatt Hotel.'
        },
        {
          id: 'zh-ex5-6-3',
          type: 'translation',
          question: 'Translate this complex sentence to Chinese: "I have a meeting from 10 AM to 12 PM, then I need to pick up my child from school at 3:30 PM"',
          sourceText: 'I have a meeting from 10 AM to 12 PM, then I need to pick up my child from school at 3:30 PM',
          targetLanguage: 'zh',
          correctAnswer: '我上午十点到十二点有个会议，然后下午三点半需要去学校接我的孩子',
          hints: ['Use 从...到... for time period', '然后 means "then"'],
          explanation: 'This sentence correctly combines time expressions with the sequence structure 然后 (then).'
        },
        {
          id: 'zh-ex5-6-4',
          type: 'speaking',
          question: 'Practice saying: "My birthday is on August 15th, which is next Friday"',
          correctAnswer: '我的生日是八月十五号，也就是下星期五',
          explanation: 'This sentence combines date expression with day of the week, using 也就是 to connect them.'
        },
        {
          id: 'zh-ex5-6-5',
          type: 'writing',
          question: 'Write a paragraph describing your schedule for tomorrow, including at least 3 different time expressions',
          correctAnswer: '明天我的日程很忙。上午九点我有个重要的会议，会议大约持续两个小时。中午十二点到一点是午餐时间。下午三点半我要去医院看医生，然后五点回家。晚上七点我和朋友约好一起吃晚饭。',
          explanation: 'Excellent! You\'ve created a detailed schedule using various time expressions and appropriate vocabulary for different activities.'
        }
      ]
    }
  ]
};

export { chapterFive, type Chapter, type Exercise, type Lesson };
