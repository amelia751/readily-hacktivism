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
  
  const chapterEleven: Chapter = {
    id: 'zh-beginner-11',
    title: '交通 Transportation',
    description: 'Master essential vocabulary and expressions for navigating transportation in China',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 210, // 3.5 hours total
    difficulty: 'A2',
    culturalTheme: 'Chinese Transportation Systems and Travel Culture',
    objectives: [
      'Learn essential transportation vocabulary and terminology',
      'Master asking for and giving directions in Chinese cities',
      'Understand how to purchase tickets and plan travel',
      'Navigate Chinese transportation systems confidently',
      'Appreciate cultural aspects of travel and transportation in China'
    ],
    totalXP: 1600,
    lessons: [
      {
        id: 'zh-11-1',
        title: '交通工具 Transportation Methods',
        description: 'Learn vocabulary for different modes of transportation in China',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！China has one of the world's most extensive and diverse transportation networks. Today we'll explore the various modes of transportation available in Chinese cities and between regions. From ancient rickshaws to high-speed bullet trains, you'll learn vocabulary that will help you navigate China's fascinating transportation landscape!",
        keyPoints: [
          'Transportation vocabulary and methods',
          'Characteristics of different transport options',
          'Comparing transportation choices',
          'Common transportation terminology',
          'Cultural aspects of transportation in China'
        ],
        vocabulary: [
          { word: '交通', translation: 'transportation', pronunciation: 'jiāo tōng' },
          { word: '交通工具', translation: 'means of transportation', pronunciation: 'jiāo tōng gōng jù' },
          { word: '公共汽车', translation: 'bus', pronunciation: 'gōng gòng qì chē' },
          { word: '公交车', translation: 'public bus', pronunciation: 'gōng jiāo chē' },
          { word: '地铁', translation: 'subway/metro', pronunciation: 'dì tiě' },
          { word: '出租车', translation: 'taxi', pronunciation: 'chū zū chē' },
          { word: '火车', translation: 'train', pronunciation: 'huǒ chē' },
          { word: '高铁', translation: 'high-speed rail', pronunciation: 'gāo tiě' },
          { word: '飞机', translation: 'airplane', pronunciation: 'fēi jī' },
          { word: '自行车', translation: 'bicycle', pronunciation: 'zì xíng chē' },
          { word: '电动车', translation: 'electric bike/scooter', pronunciation: 'diàn dòng chē' },
          { word: '摩托车', translation: 'motorcycle', pronunciation: 'mó tuō chē' },
          { word: '轮渡', translation: 'ferry', pronunciation: 'lún dù' },
          { word: '步行', translation: 'to walk', pronunciation: 'bù xíng' },
          { word: '骑', translation: 'to ride (bike, horse)', pronunciation: 'qí' },
          { word: '开车', translation: 'to drive', pronunciation: 'kāi chē' },
          { word: '坐', translation: 'to take/ride (vehicle)', pronunciation: 'zuò' },
          { word: '共享单车', translation: 'bike-sharing', pronunciation: 'gòng xiǎng dān chē' },
          { word: '滴滴打车', translation: 'Didi (Chinese ride-hailing app)', pronunciation: 'dī dī dǎ chē' }
        ],
        grammarPoints: [
          'Topic-comment sentences',
          'The adverbs 多 (duō) and 少 (shǎo) and 早 (zǎo) and 晚 (wǎn)',
          'The adverb 还 (hái) meaning "still" or "also"',
          'The structure 坐/骑/开 + vehicle',
          'The structure 从...到... (cóng...dào...) for travel routes'
        ],
        culturalNote: "China's transportation landscape has transformed dramatically in recent decades. Major cities boast modern subway systems, while the country's high-speed rail network is the world's largest and fastest. Shared mobility is extremely popular, with bike-sharing programs and ride-hailing apps like Didi Chuxing used by millions daily. Despite modernization, traditional transportation methods like pedicabs still exist in some areas. Public transportation is heavily used across social classes, unlike in some Western countries where it may be associated with lower income groups. During major holidays like Chinese New Year, the mass migration of people (春运, chūn yùn) creates the world's largest annual human migration.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '王芳，你平时怎么上班？', translation: 'Wang Fang, how do you usually go to work?' },
          { speaker: '王芳 (Wáng Fāng)', text: '我通常坐地铁上班，因为又快又方便。你呢？', translation: 'I usually take the subway to work because it\'s both fast and convenient. How about you?' },
          { speaker: '李明 (Lǐ Míng)', text: '我住得比较近，所以我骑共享单车去上班。', translation: 'I live relatively close, so I ride a shared bike to work.' },
          { speaker: '王芳 (Wáng Fāng)', text: '共享单车很环保。你会开车吗？', translation: 'Bike-sharing is very environmentally friendly. Can you drive?' },
          { speaker: '李明 (Lǐ Míng)', text: '会，但是北京的交通太拥挤了，开车很累。', translation: 'Yes, but Beijing\'s traffic is too congested, driving is tiring.' },
          { speaker: '王芳 (Wáng Fāng)', text: '确实。你去过上海吗？', translation: 'Indeed. Have you been to Shanghai?' },
          { speaker: '李明 (Lǐ Míng)', text: '去过。我坐高铁去的，只用了四个半小时。', translation: 'Yes. I took the high-speed train, it only took four and a half hours.' },
          { speaker: '王芳 (Wáng Fāng)', text: '中国的高铁真的很发达。我下个月要去广州，我打算坐飞机，因为距离太远了。', translation: 'China\'s high-speed rail is really advanced. I\'m going to Guangzhou next month. I plan to fly because the distance is too far.' },
          { speaker: '李明 (Lǐ Míng)', text: '从北京到广州坐高铁要八个小时，坐飞机只要三个小时。', translation: 'From Beijing to Guangzhou by high-speed rail takes eight hours, by plane it\'s only three hours.' }
        ],
        exercises: [
          {
            id: 'zh-ex11-1-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, why does Wang Fang take the subway to work?',
            options: ['因为便宜', '因为环保', '因为又快又方便', '因为没有车'],
            correctAnswer: '因为又快又方便',
            explanation: 'Wang Fang says 我通常坐地铁上班，因为又快又方便 (I usually take the subway to work because it\'s both fast and convenient).'
          },
          {
            id: 'zh-ex11-1-2',
            type: 'matching',
            question: 'Match the Chinese transportation terms with their English meanings',
            pairs: [
              { left: '地铁', right: 'subway/metro' },
              { left: '高铁', right: 'high-speed rail' },
              { left: '共享单车', right: 'bike-sharing' },
              { left: '出租车', right: 'taxi' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex11-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "I usually take the bus to school"',
            sourceText: 'I usually take the bus to school',
            targetLanguage: 'zh',
            correctAnswer: '我通常坐公交车去学校',
            hints: ['Use 通常 for "usually"', '坐 means "to take/ride"', '公交车 means "bus"'],
            explanation: '我通常坐公交车去学校 uses the verb 坐 with the vehicle 公交车 and the destination marker 去'
          },
          {
            id: 'zh-ex11-1-4',
            type: 'speaking',
            question: 'Practice saying: "From Beijing to Shanghai by high-speed rail takes five hours"',
            correctAnswer: '从北京到上海坐高铁需要五个小时',
            explanation: 'This sentence uses the structure 从...到... to indicate the route and 坐 + vehicle to specify the mode of transportation'
          },
          {
            id: 'zh-ex11-1-5',
            type: 'fillBlank',
            question: 'Complete: "我不会_____，所以我不能_____。" (I can\'t ride a bike, so I can\'t ride to school.)',
            options: ['开车', '骑自行车', '坐地铁', '走路'],
            correctAnswer: ['骑自行车', '骑车去学校'],
            explanation: '骑自行车 (qí zì xíng chē) means "to ride a bicycle" and uses the correct verb 骑 for bicycles'
          }
        ]
      },
      {
        id: 'zh-11-2',
        title: '问路与指路 Asking for and Giving Directions',
        description: 'Learn to navigate cities by asking for and understanding directions',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "很好！Finding your way in Chinese cities can be challenging but exciting. Today we'll learn how to ask for directions, understand responses, and give clear directions to others. These essential skills will help you navigate China's bustling urban landscapes with confidence!",
        keyPoints: [
          'Asking for and giving directions',
          'Understanding spatial references in Chinese',
          'Navigating with landmarks and street names',
          'Direction and location vocabulary',
          'Reading maps and understanding signs'
        ],
        vocabulary: [
          { word: '问路', translation: 'to ask for directions', pronunciation: 'wèn lù' },
          { word: '指路', translation: 'to give directions', pronunciation: 'zhǐ lù' },
          { word: '方向', translation: 'direction', pronunciation: 'fāng xiàng' },
          { word: '地址', translation: 'address', pronunciation: 'dì zhǐ' },
          { word: '在哪儿', translation: 'where is', pronunciation: 'zài nǎr' },
          { word: '怎么走', translation: 'how to get to', pronunciation: 'zěnme zǒu' },
          { word: '往前走', translation: 'go forward', pronunciation: 'wǎng qián zǒu' },
          { word: '往后走', translation: 'go backward', pronunciation: 'wǎng hòu zǒu' },
          { word: '往左拐', translation: 'turn left', pronunciation: 'wǎng zuǒ guǎi' },
          { word: '往右拐', translation: 'turn right', pronunciation: 'wǎng yòu guǎi' },
          { word: '一直走', translation: 'go straight', pronunciation: 'yì zhí zǒu' },
          { word: '十字路口', translation: 'intersection', pronunciation: 'shí zì lù kǒu' },
          { word: '红绿灯', translation: 'traffic light', pronunciation: 'hóng lǜ dēng' },
          { word: '路口', translation: 'street corner', pronunciation: 'lù kǒu' },
          { word: '桥', translation: 'bridge', pronunciation: 'qiáo' },
          { word: '地图', translation: 'map', pronunciation: 'dì tú' },
          { word: '导航', translation: 'navigation/GPS', pronunciation: 'dǎo háng' },
          { word: '附近', translation: 'nearby', pronunciation: 'fù jìn' },
          { word: '对面', translation: 'opposite', pronunciation: 'duì miàn' },
          { word: '旁边', translation: 'next to', pronunciation: 'páng biān' }
        ],
        grammarPoints: [
          'The structure 请问 (qǐng wèn) for polite inquiries',
          'The structure 在 (zài) + location',
          'Directional complements (I)',
          'The structure 离...远/近 (lí...yuǎn/jìn) for distance',
          'The structure 先...然后... (xiān...rán hòu...) for sequential directions'
        ],
        culturalNote: "In Chinese cities, people often give directions using landmarks rather than street names. Addresses typically follow a format from largest to smallest unit: city, district, street, number. When asking for directions, it's common to approach younger people who are more likely to speak some English if needed. Chinese people are generally helpful to foreigners who are lost, sometimes even walking with you part of the way. Mobile map apps like Baidu Maps and Gaode Maps are extremely popular and useful for navigation in Chinese cities, with features tailored to local transportation systems.",
        dialogue: [
          { speaker: '游客 (Yóu kè)', text: '请问，火车站怎么走？', translation: 'Excuse me, how do I get to the train station?' },
          { speaker: '路人 (Lù rén)', text: '你走路去还是坐公交车？', translation: 'Are you going on foot or by bus?' },
          { speaker: '游客 (Yóu kè)', text: '我想走路去，远吗？', translation: 'I want to walk there. Is it far?' },
          { speaker: '路人 (Lù rén)', text: '不太远，大约二十分钟。你先往前走，到第一个十字路口往右拐。', translation: 'Not too far, about 20 minutes. First go forward, then turn right at the first intersection.' },
          { speaker: '游客 (Yóu kè)', text: '然后呢？', translation: 'And then?' },
          { speaker: '路人 (Lù rén)', text: '然后一直走，经过一个公园，再走五分钟就到火车站了。', translation: 'Then go straight, pass a park, and after another five minutes, you\'ll reach the train station.' },
          { speaker: '游客 (Yóu kè)', text: '火车站在公园的哪个方向？', translation: 'In which direction from the park is the train station?' },
          { speaker: '路人 (Lù rén)', text: '在公园的北边。火车站很大，你一定能看到。', translation: 'It\'s on the north side of the park. The train station is very big, you\'ll definitely see it.' },
          { speaker: '游客 (Yóu kè)', text: '明白了，非常感谢！', translation: 'I understand. Thank you very much!' },
          { speaker: '路人 (Lù rén)', text: '不客气。如果迷路了，可以用手机导航。', translation: 'You\'re welcome. If you get lost, you can use your phone\'s navigation.' }
        ],
        exercises: [
          {
            id: 'zh-ex11-2-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how long does it take to walk to the train station?',
            options: ['五分钟', '十分钟', '十五分钟', '二十分钟'],
            correctAnswer: '二十分钟',
            explanation: 'The person says 不太远，大约二十分钟 (Not too far, about 20 minutes).'
          },
          {
            id: 'zh-ex11-2-2',
            type: 'matching',
            question: 'Match the Chinese direction terms with their English meanings',
            pairs: [
              { left: '往前走', right: 'go forward' },
              { left: '往右拐', right: 'turn right' },
              { left: '一直走', right: 'go straight' },
              { left: '十字路口', right: 'intersection' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex11-2-3',
            type: 'ordering',
            question: 'Put these direction instructions in the correct order based on the dialogue',
            items: ['到火车站', '经过公园', '往右拐', '往前走'],
            correctOrder: ['往前走', '往右拐', '经过公园', '到火车站'],
            correctAnswer: '往前走 往右拐 经过公园 到火车站',
            explanation: 'The correct sequence of directions is: go forward → turn right → pass the park → reach the train station'
          },
          {
            id: 'zh-ex11-2-4',
            type: 'translation',
            question: 'Translate to Chinese: "Excuse me, where is the nearest subway station?"',
            sourceText: 'Excuse me, where is the nearest subway station?',
            targetLanguage: 'zh',
            correctAnswer: '请问，最近的地铁站在哪儿？',
            hints: ['Use 请问 for "excuse me"', '最近的 means "nearest"', '地铁站 means "subway station"'],
            explanation: '请问，最近的地铁站在哪儿？ uses the polite inquiry structure with 请问 and asks about location with 在哪儿'
          },
          {
            id: 'zh-ex11-2-5',
            type: 'speaking',
            question: 'Practice giving these directions: "Go straight for 100 meters, then turn left at the traffic light"',
            correctAnswer: '往前走一百米，然后在红绿灯处往左拐',
            explanation: 'This gives clear directions using distance, landmarks, and directional terms'
          }
        ]
      },
      {
        id: 'zh-11-3',
        title: '买票和行程规划 Buying Tickets and Trip Planning',
        description: 'Learn to purchase tickets and plan travel itineraries',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！Planning trips and buying tickets are essential skills for travelers in China. Today we'll learn how to purchase tickets for various transportation methods, plan itineraries, and navigate booking systems. These practical skills will help you travel independently and confidently throughout China!",
        keyPoints: [
          'Buying tickets and travel planning',
          'Understanding ticket types and classes',
          'Booking transportation in advance',
          'Reading schedules and timetables',
          'Planning efficient travel routes'
        ],
        vocabulary: [
          { word: '票', translation: 'ticket', pronunciation: 'piào' },
          { word: '单程票', translation: 'one-way ticket', pronunciation: 'dān chéng piào' },
          { word: '往返票', translation: 'round-trip ticket', pronunciation: 'wǎng fǎn piào' },
          { word: '预订', translation: 'to reserve/book', pronunciation: 'yù dìng' },
          { word: '订票', translation: 'to book tickets', pronunciation: 'dìng piào' },
          { word: '取票', translation: 'to collect tickets', pronunciation: 'qǔ piào' },
          { word: '改签', translation: 'to change reservation', pronunciation: 'gǎi qiān' },
          { word: '退票', translation: 'to refund/return tickets', pronunciation: 'tuì piào' },
          { word: '行程', translation: 'itinerary/journey', pronunciation: 'xíng chéng' },
          { word: '时刻表', translation: 'timetable/schedule', pronunciation: 'shí kè biǎo' },
          { word: '出发', translation: 'to depart', pronunciation: 'chū fā' },
          { word: '到达', translation: 'to arrive', pronunciation: 'dào dá' },
          { word: '转车', translation: 'to transfer/change vehicles', pronunciation: 'zhuǎn chē' },
          { word: '晚点', translation: 'delay', pronunciation: 'wǎn diǎn' },
          { word: '取消', translation: 'to cancel', pronunciation: 'qǔ xiāo' },
          { word: '头等舱', translation: 'first class', pronunciation: 'tóu děng cāng' },
          { word: '经济舱', translation: 'economy class', pronunciation: 'jīng jì cāng' },
          { word: '硬座', translation: 'hard seat (train)', pronunciation: 'yìng zuò' },
          { word: '软卧', translation: 'soft sleeper (train)', pronunciation: 'ruǎn wò' }
        ],
        grammarPoints: [
          'The sentence structure of 我 (wǒ) + 想 (xiǎng) + 去 (qù)',
          'The adverb 就 (jiù) meaning "then" or "right away"',
          'The adverb 才 (cái) meaning "only then" or "just"',
          'The structure 要...还是... (yào...hái shì...) for alternatives',
          'The structure 打算 (dǎ suàn) for plans'
        ],
        culturalNote: "China's transportation booking systems have become highly digitized, with most tickets purchased through mobile apps or websites. For train travel, especially during major holidays like Chinese New Year, tickets can sell out weeks in advance. Chinese train stations require security checks and ticket verification before entry, so arriving early is recommended. Train tickets typically include assigned seats, while subway and bus systems often use contactless payment cards or QR codes. For long-distance travel, China's extensive high-speed rail network is often preferred over flying for journeys under 1,000 km due to its convenience, punctuality, and city-center stations.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '我想去上海，应该怎么订票？', translation: 'I want to go to Shanghai. How should I book tickets?' },
          { speaker: '王芳 (Wáng Fāng)', text: '你想坐飞机还是坐高铁？', translation: 'Do you want to take a plane or high-speed train?' },
          { speaker: '李明 (Lǐ Míng)', text: '我觉得坐高铁比较方便，票价怎么样？', translation: 'I think taking the high-speed train is more convenient. How about the ticket price?' },
          { speaker: '王芳 (Wáng Fāng)', text: '北京到上海的高铁二等座大约五百五十块，一等座八百多。', translation: 'The second-class seat on the high-speed train from Beijing to Shanghai is about 550 yuan, first-class is over 800.' },
          { speaker: '李明 (Lǐ Míng)', text: '我打算下周三去，需要提前多久订票？', translation: 'I plan to go next Wednesday. How far in advance should I book tickets?' },
          { speaker: '王芳 (Wáng Fāng)', text: '最好提前一周订票。你可以在12306网站或者APP上预订。', translation: 'It\'s best to book a week in advance. You can book on the 12306 website or app.' },
          { speaker: '李明 (Lǐ Míng)', text: '订票需要身份证吗？', translation: 'Do I need an ID card to book tickets?' },
          { speaker: '王芳 (Wáng Fāng)', text: '是的，你需要用护照订票，取票和检票时也要出示护照。', translation: 'Yes, you need to use your passport to book tickets, and show your passport when collecting and checking tickets.' },
          { speaker: '李明 (Lǐ Míng)', text: '明白了。如果我想改签或者退票怎么办？', translation: 'I understand. What if I want to change or refund my ticket?' },
          { speaker: '王芳 (Wáng Fāng)', text: '出发前两天改签或退票是免费的，之后会收取一定的费用。', translation: 'Changing or refunding tickets is free two days before departure, after that there will be a fee.' }
        ],
        exercises: [
          {
            id: 'zh-ex11-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, approximately how much is a second-class seat on the high-speed train from Beijing to Shanghai?',
            options: ['三百五十块', '四百五十块', '五百五十块', '八百多块'],
            correctAnswer: '五百五十块',
            explanation: 'Wang Fang says 北京到上海的高铁二等座大约五百五十块 (The second-class seat on the high-speed train from Beijing to Shanghai is about 550 yuan).'
          },
          {
            id: 'zh-ex11-3-2',
            type: 'matching',
            question: 'Match the Chinese ticket terms with their English meanings',
            pairs: [
              { left: '单程票', right: 'one-way ticket' },
              { left: '往返票', right: 'round-trip ticket' },
              { left: '改签', right: 'to change reservation' },
              { left: '退票', right: 'to refund tickets' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex11-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "I want to book a train ticket to Shanghai for next Friday"',
            sourceText: 'I want to book a train ticket to Shanghai for next Friday',
            targetLanguage: 'zh',
            correctAnswer: '我想订下周五去上海的火车票',
            hints: ['Use 订 for "to book"', '下周五 means "next Friday"'],
            explanation: '我想订下周五去上海的火车票 correctly expresses your intention to book a specific ticket'
          },
          {
            id: 'zh-ex11-3-4',
            type: 'speaking',
            question: 'Practice asking: "What time does the last train to Beijing depart?"',
            correctAnswer: '去北京的末班火车几点出发？',
            explanation: 'This question asks about the departure time of the last train using 末班 (mò bān) for "last (service)" and 出发 for "depart"'
          },
          {
            id: 'zh-ex11-3-5',
            type: 'fillBlank',
            question: 'Complete: "如果你想_____票，最好提前两天。" (If you want to refund your ticket, it\'s best to do so two days in advance.)',
            options: ['订', '取', '改签', '退'],
            correctAnswer: '退',
            explanation: '退票 (tuì piào) means "to refund/return tickets" in Chinese'
          }
        ]
      },
      {
        id: 'zh-11-4',
        title: '中国交通系统 Chinese Transportation Systems',
        description: 'Understand the unique features of transportation networks in China',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 270,
        aiIntroduction: "太棒了！China has developed some of the world's most advanced transportation systems in recent decades. Today we'll explore the unique features of Chinese transportation networks, from the extensive subway systems in major cities to the world-leading high-speed rail network. You'll gain insights into how these systems work and how to use them effectively!",
        keyPoints: [
          'Chinese transportation systems',
          'Public transit networks in major cities',
          'Intercity transportation options',
          'Navigation and payment systems',
          'Recent developments and future trends'
        ],
        vocabulary: [
          { word: '交通系统', translation: 'transportation system', pronunciation: 'jiāo tōng xì tǒng' },
          { word: '公共交通', translation: 'public transportation', pronunciation: 'gōng gòng jiāo tōng' },
          { word: '地铁线路', translation: 'subway line', pronunciation: 'dì tiě xiàn lù' },
          { word: '公交线路', translation: 'bus route', pronunciation: 'gōng jiāo xiàn lù' },
          { word: '换乘', translation: 'to transfer', pronunciation: 'huàn chéng' },
          { word: '站台', translation: 'platform', pronunciation: 'zhàn tái' },
          { word: '候车室', translation: 'waiting room', pronunciation: 'hòu chē shì' },
          { word: '交通卡', translation: 'transportation card', pronunciation: 'jiāo tōng kǎ' },
          { word: '刷卡', translation: 'to swipe a card', pronunciation: 'shuā kǎ' },
          { word: '扫码', translation: 'to scan a code', pronunciation: 'sǎo mǎ' },
          { word: '铁路网', translation: 'railway network', pronunciation: 'tiě lù wǎng' },
          { word: '公路网', translation: 'highway network', pronunciation: 'gōng lù wǎng' },
          { word: '机场', translation: 'airport', pronunciation: 'jī chǎng' },
          { word: '航空公司', translation: 'airline', pronunciation: 'háng kōng gōng sī' },
          { word: '交通枢纽', translation: 'transportation hub', pronunciation: 'jiāo tōng shū niǔ' },
          { word: '拥堵', translation: 'congestion/traffic jam', pronunciation: 'yōng dǔ' },
          { word: '限行', translation: 'traffic restriction', pronunciation: 'xiàn xíng' }
        ],
        grammarPoints: [
          'The structure 不仅...而且... (bù jǐn...ér qiě...) meaning "not only...but also..."',
          'The structure 虽然...但是... (suī rán...dàn shì...) meaning "although...but..."',
          'The structure 因为...所以... (yīn wèi...suǒ yǐ...) for cause and effect',
          'The structure 越来越... (yuè lái yuè...) meaning "more and more..."',
          'The structure 对...来说 (duì...lái shuō) meaning "for..."'
        ],
        culturalNote: "China's investment in transportation infrastructure has been unprecedented in scale and speed. The Beijing subway went from 2 lines in 2000 to over 20 today, while the high-speed rail network grew from zero to 38,000 km in just 15 years. Chinese cities have pioneered integrated payment systems, with many residents using a single app or card for all transportation modes. Traffic restrictions are common in major cities, with license plate-based driving bans on certain days to reduce congestion. Public transportation etiquette includes giving seats to the elderly, pregnant women, and those with children, and maintaining orderly queues during rush hour.",
        dialogue: [
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '中国的交通系统真发达！', translation: 'China\'s transportation system is really developed!' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '是的，特别是高铁和地铁。北京地铁现在有二十多条线路，每天客流量超过一千万人次。', translation: 'Yes, especially the high-speed rail and subway. Beijing subway now has over 20 lines, with daily passenger flow exceeding 10 million.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '太惊人了！在中国怎么支付交通费用？', translation: 'That\'s amazing! How do you pay for transportation in China?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '现在大多数人用手机支付。你可以用微信或支付宝扫码乘坐公共交通。', translation: 'Now most people use mobile payment. You can use WeChat or Alipay to scan codes for public transportation.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '对游客来说方便吗？', translation: 'Is it convenient for tourists?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '你可以买交通卡，在地铁站或便利店都能买到。一张卡可以坐地铁和公交车。', translation: 'You can buy a transportation card, available at subway stations or convenience stores. One card works for both subway and buses.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '中国的交通有什么特别的规定吗？', translation: 'Are there any special regulations for transportation in China?' },
          { speaker: '中国朋友 (Zhōngguó péngyou)', text: '大城市有限行政策，每天有些车牌号的车不能上路。高峰时段地铁和公交车很拥挤，要提前规划行程。', translation: 'Big cities have traffic restriction policies where cars with certain license plates can\'t be on the road on specific days. Subways and buses are very crowded during peak hours, so plan your journey in advance.' }
        ],
        exercises: [
          {
            id: 'zh-ex11-4-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, approximately how many passengers use the Beijing subway daily?',
            options: ['一百万人次', '五百万人次', '一千万人次', '两千万人次'],
            correctAnswer: '一千万人次',
            explanation: 'The Chinese friend says 每天客流量超过一千万人次 (daily passenger flow exceeding 10 million).'
          },
          {
            id: 'zh-ex11-4-2',
            type: 'matching',
            question: 'Match the Chinese transportation system terms with their English meanings',
            pairs: [
              { left: '地铁线路', right: 'subway line' },
              { left: '交通卡', right: 'transportation card' },
              { left: '换乘', right: 'to transfer' },
              { left: '限行', right: 'traffic restriction' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex11-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "Although the subway is crowded, it is faster than taking a bus"',
            sourceText: 'Although the subway is crowded, it is faster than taking a bus',
            targetLanguage: 'zh',
            correctAnswer: '虽然地铁很拥挤，但是比坐公交车快',
            hints: ['Use 虽然...但是... for "although...but..."', '拥挤 means "crowded"'],
            explanation: '虽然地铁很拥挤，但是比坐公交车快 uses the structure 虽然...但是... to contrast two aspects of subway travel'
          },
          {
            id: 'zh-ex11-4-4',
            type: 'speaking',
            question: 'Practice saying: "China\'s high-speed rail network is becoming more and more developed"',
            correctAnswer: '中国的高铁网络越来越发达',
            explanation: 'This sentence uses the structure 越来越... to describe the increasing development of China\'s high-speed rail'
          },
          {
            id: 'zh-ex11-4-5',
            type: 'writing',
            question: 'Write a paragraph comparing transportation systems in China and your country',
            correctAnswer: '中国的交通系统非常发达，尤其是高铁和地铁。中国不仅有世界上最大的高铁网络，而且大城市的地铁系统也很完善。与我的国家相比，中国的公共交通更便宜，覆盖范围更广。在我国，人们更依赖私家车，公共交通没有中国那么方便。不过，中国大城市的交通拥堵问题也很严重。',
            explanation: 'Excellent! You\'ve provided a comprehensive comparison using various grammar structures including 不仅...而且... and comparative structures.'
          }
        ]
      },
      {
        id: 'zh-11-5',
        title: '旅行安全与礼仪 Travel Safety and Etiquette',
        description: 'Learn about safety considerations and proper behavior while traveling',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "很棒！Safety and proper etiquette are essential aspects of traveling in any country. Today we'll explore important safety considerations and cultural expectations when using transportation in China. You'll learn vocabulary for emergency situations, understand proper behavior on public transit, and discover how to travel respectfully and securely!",
        keyPoints: [
          'Travel safety and etiquette',
          'Emergency vocabulary and procedures',
          'Cultural expectations on public transportation',
          'Avoiding common travel problems',
          'Respectful interaction with transportation staff'
        ],
        vocabulary: [
          { word: '安全', translation: 'safety', pronunciation: 'ān quán' },
          { word: '礼仪', translation: 'etiquette', pronunciation: 'lǐ yí' },
          { word: '小心', translation: 'to be careful', pronunciation: 'xiǎo xīn' },
          { word: '注意', translation: 'to pay attention', pronunciation: 'zhù yì' },
          { word: '危险', translation: 'danger', pronunciation: 'wēi xiǎn' },
          { word: '紧急情况', translation: 'emergency', pronunciation: 'jǐn jí qíng kuàng' },
          { word: '报警', translation: 'to call police', pronunciation: 'bào jǐng' },
          { word: '救护车', translation: 'ambulance', pronunciation: 'jiù hù chē' },
          { word: '丢失', translation: 'to lose', pronunciation: 'diū shī' },
          { word: '偷窃', translation: 'theft', pronunciation: 'tōu qiè' },
          { word: '排队', translation: 'to queue/line up', pronunciation: 'pái duì' },
          { word: '让座', translation: 'to give up one\'s seat', pronunciation: 'ràng zuò' },
          { word: '禁止', translation: 'to prohibit', pronunciation: 'jìn zhǐ' },
          { word: '吸烟', translation: 'to smoke', pronunciation: 'xī yān' },
          { word: '禁止吸烟', translation: 'no smoking', pronunciation: 'jìn zhǐ xī yān' },
          { word: '保持安静', translation: 'keep quiet', pronunciation: 'bǎo chí ān jìng' },
          { word: '文明出行', translation: 'civilized travel', pronunciation: 'wén míng chū xíng' },
          { word: '应急出口', translation: 'emergency exit', pronunciation: 'yīng jí chū kǒu' }
        ],
        grammarPoints: [
          'The structure 应该 (yīng gāi) for "should"',
          'The structure 不应该 (bù yīng gāi) for "should not"',
          'The structure 必须 (bì xū) for "must"',
          'The structure 千万 (qiān wàn) + negative for strong prohibition',
          'The structure 如果...就... (rú guǒ...jiù...) for conditional statements'
        ],
        culturalNote: "Public transportation etiquette in China includes giving seats to the elderly, pregnant women, and those with children - a practice deeply rooted in Confucian values of respect. During rush hours in major cities, subway stations often have staff directing passenger flow and separate queuing lines for boarding. Chinese trains typically have hot water dispensers for passengers to make instant noodles or tea. On long-distance buses and trains, removing shoes is generally frowned upon. While China is relatively safe for travelers, crowded transportation hubs can attract pickpockets, so vigilance with valuables is advised. The emergency number in China is 110 for police, 120 for ambulance, and 119 for fire.",
        dialogue: [
          { speaker: '导游 (Dǎo yóu)', text: '各位游客，我来介绍一下在中国乘坐公共交通的安全和礼仪。', translation: 'Dear tourists, let me introduce some safety and etiquette tips for using public transportation in China.' },
          { speaker: '导游 (Dǎo yóu)', text: '首先，在中国乘坐地铁和公交车时，应该排队，不应该插队。', translation: 'First, when taking the subway and bus in China, you should queue up and should not cut in line.' },
          { speaker: '游客 (Yóu kè)', text: '在中国的地铁上需要特别注意什么？', translation: 'What should we pay special attention to on the subway in China?' },
          { speaker: '导游 (Dǎo yóu)', text: '地铁上禁止吸烟，要保持安静。看到老人、孕妇或带小孩的人，应该主动让座。', translation: 'Smoking is prohibited on the subway, and you should keep quiet. When you see elderly people, pregnant women, or people with children, you should voluntarily give up your seat.' },
          { speaker: '游客 (Yóu kè)', text: '如果遇到紧急情况怎么办？', translation: 'What should we do in case of an emergency?' },
          { speaker: '导游 (Dǎo yóu)', text: '如果遇到紧急情况，可以按车厢里的紧急按钮，或者拨打110报警。千万不要慌张。', translation: 'In case of an emergency, you can press the emergency button in the carriage or call 110 for police. Don\'t panic.' },
          { speaker: '游客 (Yóu kè)', text: '在中国旅行，我们的行李安全吗？', translation: 'Is our luggage safe when traveling in China?' },
          { speaker: '导游 (Dǎo yóu)', text: '中国总体上很安全，但在人多的地方，还是要看管好自己的行李，特别是护照和钱包。', translation: 'China is generally very safe, but in crowded places, you should still keep an eye on your luggage, especially your passport and wallet.' }
        ],
        exercises: [
          {
            id: 'zh-ex11-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what should you do when you see elderly people on the subway?',
            options: ['问他们需要帮助吗', '不用理会', '主动让座', '给他们让路'],
            correctAnswer: '主动让座',
            explanation: 'The guide says 看到老人、孕妇或带小孩的人，应该主动让座 (When you see elderly people, pregnant women, or people with children, you should voluntarily give up your seat).'
          },
          {
            id: 'zh-ex11-5-2',
            type: 'matching',
            question: 'Match the Chinese safety terms with their English meanings',
            pairs: [
              { left: '紧急情况', right: 'emergency' },
              { left: '报警', right: 'to call police' },
              { left: '禁止', right: 'to prohibit' },
              { left: '应急出口', right: 'emergency exit' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex11-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "You should not smoke on public transportation"',
            sourceText: 'You should not smoke on public transportation',
            targetLanguage: 'zh',
            correctAnswer: '你不应该在公共交通上吸烟',
            hints: ['Use 不应该 for "should not"', '公共交通 means "public transportation"'],
            explanation: '你不应该在公共交通上吸烟 uses the structure 不应该 to express prohibition'
          },
          {
            id: 'zh-ex11-5-4',
            type: 'speaking',
            question: 'Practice saying: "In case of emergency, please call 110"',
            correctAnswer: '如果遇到紧急情况，请拨打110',
            explanation: 'This sentence uses the conditional structure 如果...请... to give instructions for emergency situations'
          },
          {
            id: 'zh-ex11-5-5',
            type: 'fillBlank',
            question: 'Complete: "在中国乘坐公共交通时，应该_____，不应该_____。" (When taking public transportation in China, you should queue up and should not cut in line.)',
            options: ['排队', '插队', '让座', '吸烟'],
            correctAnswer: ['排队', '插队'],
            explanation: '排队 (pái duì) means "to queue up" and 插队 (chā duì) means "to cut in line"'
          }
        ]
      },
      {
        id: 'zh-11-6',
        title: '复习与实践 Review and Practice',
        description: 'Consolidate your learning with comprehensive review and real-life scenarios',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 350,
        aiIntroduction: "恭喜你！You've learned so much about transportation in Chinese! Now let's put everything together in realistic scenarios. This comprehensive practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to navigate China's transportation systems with confidence!",
        keyPoints: [
          'Integrating transportation vocabulary in context',
          'Applying grammar in complex travel scenarios',
          'Navigating multiple transportation situations',
          'Solving common travel problems',
          'Demonstrating cultural awareness in transit'
        ],
        vocabulary: [
          { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
          { word: '实践', translation: 'practice', pronunciation: 'shí jiàn' },
          { word: '应用', translation: 'to apply', pronunciation: 'yìng yòng' },
          { word: '情景', translation: 'scenario', pronunciation: 'qíng jǐng' },
          { word: '角色扮演', translation: 'role-play', pronunciation: 'jué sè bàn yǎn' },
          { word: '综合', translation: 'comprehensive', pronunciation: 'zōng hé' },
          { word: '熟练', translation: 'proficient', pronunciation: 'shú liàn' },
          { word: '解决问题', translation: 'to solve problems', pronunciation: 'jiě jué wèn tí' },
          { word: '应对', translation: 'to cope with', pronunciation: 'yìng duì' },
          { word: '自信', translation: 'confidence', pronunciation: 'zì xìn' }
        ],
        grammarPoints: [
          'Review of all previous grammar structures',
          'Complex sentence formation',
          'Combining multiple grammar points',
          'Practical application of learned patterns',
          'Register variation (formal vs. informal language)'
        ],
        culturalNote: "Navigating transportation in China requires both linguistic skills and cultural awareness. Understanding the rapid pace of Chinese cities, the importance of efficiency in public spaces, and the balance between assertiveness and courtesy is key to successful travel experiences. Chinese transportation continues to evolve rapidly, with new technologies and systems regularly being introduced. Adaptability and patience are valuable traits for travelers, as is the willingness to use mobile apps and digital tools that have become essential to the Chinese transportation experience.",
        dialogue: [
          { speaker: '场景一：地铁站 (Scene 1: Subway Station)', text: '', translation: '' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '请问，去天安门怎么走？', translation: 'Excuse me, how do I get to Tiananmen?' },
          { speaker: '工作人员 (Gōng zuò rén yuán)', text: '您可以坐1号线，在天安门东站下车。', translation: 'You can take Line 1 and get off at Tiananmen East Station.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '我需要换乘吗？', translation: 'Do I need to transfer?' },
          { speaker: '工作人员 (Gōng zuò rén yuán)', text: '从这里需要先坐4号线，然后在西单站换乘1号线。', translation: 'From here, you need to take Line 4 first, then transfer to Line 1 at Xidan Station.' },
          { speaker: '场景二：火车站 (Scene 2: Train Station)', text: '', translation: '' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '您好，我订了今天下午三点去上海的高铁票。', translation: 'Hello, I\'ve booked a high-speed train ticket to Shanghai for 3 PM today.' },
          { speaker: '售票员 (Shòu piào yuán)', text: '请出示您的护照和订单号。', translation: 'Please show your passport and order number.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '给您。请问在哪个站台上车？', translation: 'Here you are. Which platform should I board from?' },
          { speaker: '售票员 (Shòu piào yuán)', text: '您的车是G105次，在5号站台。请提前30分钟到站台候车。', translation: 'Your train is G105, at Platform 5. Please arrive at the platform 30 minutes before departure.' },
          { speaker: '场景三：出租车 (Scene 3: Taxi)', text: '', translation: '' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '师傅，请带我去北京大学。', translation: 'Driver, please take me to Peking University.' },
          { speaker: '出租车司机 (Chū zū chē sī jī)', text: '好的。您是第一次来北京吗？', translation: 'Okay. Is this your first time in Beijing?' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '是的。请问大约需要多长时间？', translation: 'Yes. Approximately how long will it take?' },
          { speaker: '出租车司机 (Chū zū chē sī jī)', text: '现在是高峰期，可能需要四十分钟。如果不堵车，三十分钟就到了。', translation: 'It\'s peak hour now, so it might take 40 minutes. If there\'s no traffic jam, we\'ll get there in 30 minutes.' }
        ],
        exercises: [
          {
            id: 'zh-ex11-6-1',
            type: 'multipleChoice',
            question: 'In Scene 1, how should the tourist get to Tiananmen?',
            options: ['直接坐1号线', '先坐4号线，然后换乘1号线', '坐出租车去', '步行去'],
            correctAnswer: '先坐4号线，然后换乘1号线',
            explanation: 'The staff says 从这里需要先坐4号线，然后在西单站换乘1号线 (From here, you need to take Line 4 first, then transfer to Line 1 at Xidan Station).'
          },
          {
            id: 'zh-ex11-6-2',
            type: 'ordering',
            question: 'Put these actions in the correct sequence for taking a high-speed train',
            items: ['上车', '取票', '到站台候车', '出示护照和订单号'],
            correctOrder: ['出示护照和订单号', '取票', '到站台候车', '上车'],
            correctAnswer: '出示护照和订单号 取票 到站台候车 上车',
            explanation: 'Logical sequence for taking a train: show passport and order number → collect ticket → wait at platform → board the train'
          },
          {
            id: 'zh-ex11-6-3',
            type: 'translation',
            question: 'Translate to Chinese: "If there\'s a traffic jam, we\'ll be late for the train"',
            sourceText: 'If there\'s a traffic jam, we\'ll be late for the train',
            targetLanguage: 'zh',
            correctAnswer: '如果堵车，我们会赶不上火车',
            hints: ['Use 如果...就... for "if...then..."', '堵车 means "traffic jam"', '赶不上 means "to miss/be late for"'],
            explanation: '如果堵车，我们会赶不上火车 uses the conditional structure to express a potential consequence of traffic'
          },
          {
            id: 'zh-ex11-6-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "Although taking a taxi is convenient, the subway is cheaper and faster during rush hour"',
            correctAnswer: '虽然坐出租车很方便，但是在高峰期地铁更便宜也更快',
            explanation: 'This uses the 虽然...但是... structure to compare transportation options during specific times'
          },
          {
            id: 'zh-ex11-6-5',
            type: 'writing',
            question: 'Write a paragraph describing how you would travel from your hotel to a famous tourist attraction in Beijing, including transportation methods and directions',
            correctAnswer: '从我的酒店去故宫，我会先步行到附近的地铁站。我需要坐2号线，在东直门站换乘1号线，然后在天安门东站下车。出站后，往西走大约五分钟就能看到故宫的入口。如果天气不好，我可能会打车去，但是在高峰期，地铁可能更快。整个行程大约需要四十分钟。',
            explanation: 'Excellent! You\'ve created a comprehensive travel plan that includes multiple transportation methods, transfers, directions, and considerations for different conditions.'
          }
        ]
      }
    ]
  };
  
  export { chapterEleven, type Chapter, type Exercise, type Lesson };
