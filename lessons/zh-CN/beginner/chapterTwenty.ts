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
  
  const chapterTwenty: Chapter = {
    id: 'zh-beginner-20',
    title: '旅行计划 Travel Plans',
    description: 'Plan trips, discuss destinations, and navigate travel arrangements in Chinese',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 180, // 3 hours total
    difficulty: 'A2',
    culturalTheme: 'Chinese Travel Culture and Tourism Practices',
    objectives: [
      'Master travel planning and itinerary vocabulary',
      'Learn to describe destinations and attractions',
      'Understand how to book transportation and accommodations',
      'Discuss travel preferences and experiences',
      'Appreciate Chinese tourism customs and travel etiquette'
    ],
    totalXP: 1200,
    lessons: [
      {
        id: 'zh-20-1',
        title: '旅行目的地 Travel Destinations',
        description: 'Learn to discuss and describe various travel destinations',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！China is a vast country with incredible diversity in landscapes, cultures, and attractions. Today we'll learn how to discuss travel destinations, describe places of interest, and share travel preferences in Chinese. You'll discover vocabulary for talking about both domestic and international travel destinations!",
        keyPoints: [
          'Vocabulary for describing destinations and attractions',
          'Famous Chinese and international travel locations',
          'Discussing destination features and characteristics',
          'Expressing travel preferences and interests',
          'Understanding Chinese tourism geography'
        ],
        vocabulary: [
          { word: '目的地', translation: 'destination', pronunciation: 'mù dì dì' },
          { word: '旅游景点', translation: 'tourist attraction', pronunciation: 'lǚ yóu jǐng diǎn' },
          { word: '名胜古迹', translation: 'famous historical site', pronunciation: 'míng shèng gǔ jì' },
          { word: '自然风景', translation: 'natural scenery', pronunciation: 'zì rán fēng jǐng' },
          { word: '城市', translation: 'city', pronunciation: 'chéng shì' },
          { word: '乡村', translation: 'countryside', pronunciation: 'xiāng cūn' },
          { word: '海滩', translation: 'beach', pronunciation: 'hǎi tān' },
          { word: '山', translation: 'mountain', pronunciation: 'shān' },
          { word: '湖', translation: 'lake', pronunciation: 'hú' },
          { word: '长城', translation: 'Great Wall', pronunciation: 'cháng chéng' },
          { word: '故宫', translation: 'Forbidden City', pronunciation: 'gù gōng' },
          { word: '兵马俑', translation: 'Terracotta Army', pronunciation: 'bīng mǎ yǒng' },
          { word: '桂林山水', translation: 'Guilin landscape', pronunciation: 'guì lín shān shuǐ' },
          { word: '西湖', translation: 'West Lake', pronunciation: 'xī hú' },
          { word: '热门', translation: 'popular', pronunciation: 'rè mén' },
          { word: '著名', translation: 'famous', pronunciation: 'zhù míng' },
          { word: '值得一去', translation: 'worth visiting', pronunciation: 'zhí de yī qù' },
          { word: '风景优美', translation: 'beautiful scenery', pronunciation: 'fēng jǐng yōu měi' }
        ],
        grammarPoints: [
          'The structure 最 (zuì) + adjective for superlatives',
          'The structure 之一 (zhī yī) for "one of the..."',
          'The structure 除了...还有... (chú le...hái yǒu...) for "besides...there is also..."',
          'The structure 不但...而且... (bù dàn...ér qiě...) for "not only...but also..."',
          'The structure 据说 (jù shuō) for "it is said that..."'
        ],
        culturalNote: "Travel and tourism hold significant cultural importance in China, with a tradition dating back to ancient scholars who traveled to appreciate natural beauty and historical sites. The concept of 'famous mountains and great rivers' (名山大川, míng shān dà chuān) reflects the traditional Chinese appreciation for natural landscapes. Domestic tourism has exploded in recent decades as rising incomes allow more Chinese to travel. Chinese tourists often prefer group tours for domestic travel, though independent travel is growing among younger generations. Certain destinations hold special cultural or historical significance, such as the Five Sacred Mountains (五岳, wǔ yuè) or places associated with famous poets and historical figures. Chinese tourists typically prioritize photography, shopping, and food experiences during their travels. Major national holidays like Chinese New Year and National Day (October 1-7) see massive travel movements, with hundreds of millions of people traveling simultaneously.",
        dialogue: [
          { speaker: '王明 (Wáng Míng)', text: '你暑假有什么旅行计划吗？', translation: 'Do you have any travel plans for summer vacation?' },
          { speaker: '李娜 (Lǐ Nà)', text: '我打算去云南。那里的风景很美，气候也很舒服。', translation: 'I\'m planning to go to Yunnan. The scenery there is beautiful, and the climate is comfortable.' },
          { speaker: '王明 (Wáng Míng)', text: '云南确实是个好地方！你想去云南的哪些景点？', translation: 'Yunnan is indeed a great place! Which attractions in Yunnan do you want to visit?' },
          { speaker: '李娜 (Lǐ Nà)', text: '我想去大理、丽江和香格里拉。大理有洱海，丽江有古城，香格里拉的自然风景很壮观。', translation: 'I want to go to Dali, Lijiang, and Shangri-La. Dali has Erhai Lake, Lijiang has the Old Town, and Shangri-La has spectacular natural scenery.' },
          { speaker: '王明 (Wáng Míng)', text: '听起来很棒！你知道吗，丽江古城是世界文化遗产。', translation: 'Sounds great! Did you know that Lijiang Old Town is a World Cultural Heritage site?' },
          { speaker: '李娜 (Lǐ Nà)', text: '是的，我听说过。你去过中国哪些地方？', translation: 'Yes, I\'ve heard about that. Which places in China have you been to?' },
          { speaker: '王明 (Wáng Míng)', text: '我去过北京、西安和上海。北京的长城和故宫很壮观，西安的兵马俑也很有名。', translation: 'I\'ve been to Beijing, Xi\'an, and Shanghai. The Great Wall and Forbidden City in Beijing are magnificent, and the Terracotta Army in Xi\'an is also famous.' },
          { speaker: '李娜 (Lǐ Nà)', text: '你最喜欢哪个地方？', translation: 'Which place do you like the most?' },
          { speaker: '王明 (Wáng Míng)', text: '我最喜欢西安。那里不但有丰富的历史文化，而且美食也很棒，特别是各种面食。', translation: 'I like Xi\'an the most. It not only has rich history and culture, but also great food, especially various noodle dishes.' }
        ],
        exercises: [
          {
            id: 'zh-ex20-1-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, which place is a World Cultural Heritage site?',
            options: ['大理', '丽江古城', '香格里拉', '洱海'],
            correctAnswer: '丽江古城',
            explanation: 'Wang Ming mentions that Lijiang Old Town (丽江古城) is a World Cultural Heritage site.'
          },
          {
            id: 'zh-ex20-1-2',
            type: 'matching',
            question: 'Match the Chinese destination terms with their English meanings',
            pairs: [
              { left: '长城', right: 'Great Wall' },
              { left: '故宫', right: 'Forbidden City' },
              { left: '兵马俑', right: 'Terracotta Army' },
              { left: '西湖', right: 'West Lake' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex20-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "Beijing is one of the most famous cities in China"',
            sourceText: 'Beijing is one of the most famous cities in China',
            targetLanguage: 'zh',
            correctAnswer: '北京是中国最著名的城市之一',
            hints: ['Use 最...之一 for "one of the most..."', '著名 means "famous"'],
            explanation: '北京是中国最著名的城市之一 uses the structure 最 + adjective + 之一 to express "one of the most..."'
          },
          {
            id: 'zh-ex20-1-4',
            type: 'speaking',
            question: 'Practice saying: "I want to visit the Great Wall because it has a long history"',
            correctAnswer: '我想参观长城因为它有悠久的历史',
            explanation: 'This sentence expresses a desire to visit a specific attraction with a reason'
          },
          {
            id: 'zh-ex20-1-5',
            type: 'fillBlank',
            question: 'Complete: "西安不但有丰富的历史文化，_____美食也很棒。" (Xi\'an not only has rich history and culture, but also great food.)',
            options: ['也有', '而且', '还是', '或者'],
            correctAnswer: '而且',
            explanation: '而且 (ér qiě) is used in the structure 不但...而且... meaning "not only...but also..."'
          }
        ]
      },
      {
        id: 'zh-20-2',
        title: '交通和住宿 Transportation and Accommodation',
        description: 'Learn to book transportation and accommodations for your trip',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "很好！Planning transportation and accommodation is essential for any successful trip. Today we'll learn how to book flights, trains, and hotels in Chinese. You'll master the vocabulary and expressions needed to arrange your travel logistics with confidence!",
        keyPoints: [
          'Transportation options and booking terminology',
          'Accommodation types and reservation vocabulary',
          'Comparing travel methods and lodging choices',
          'Making reservations and handling changes',
          'Understanding Chinese travel infrastructure'
        ],
        vocabulary: [
          { word: '交通', translation: 'transportation', pronunciation: 'jiāo tōng' },
          { word: '住宿', translation: 'accommodation', pronunciation: 'zhù sù' },
          { word: '飞机', translation: 'airplane', pronunciation: 'fēi jī' },
          { word: '火车', translation: 'train', pronunciation: 'huǒ chē' },
          { word: '高铁', translation: 'high-speed rail', pronunciation: 'gāo tiě' },
          { word: '汽车', translation: 'bus/car', pronunciation: 'qì chē' },
          { word: '机票', translation: 'plane ticket', pronunciation: 'jī piào' },
          { word: '火车票', translation: 'train ticket', pronunciation: 'huǒ chē piào' },
          { word: '单程', translation: 'one-way', pronunciation: 'dān chéng' },
          { word: '往返', translation: 'round-trip', pronunciation: 'wǎng fǎn' },
          { word: '酒店', translation: 'hotel', pronunciation: 'jiǔ diàn' },
          { word: '旅馆', translation: 'inn/hostel', pronunciation: 'lǚ guǎn' },
          { word: '青年旅舍', translation: 'youth hostel', pronunciation: 'qīng nián lǚ shě' },
          { word: '民宿', translation: 'homestay/B&B', pronunciation: 'mín sù' },
          { word: '预订', translation: 'to book/reserve', pronunciation: 'yù dìng' },
          { word: '取消', translation: 'to cancel', pronunciation: 'qǔ xiāo' },
          { word: '改签', translation: 'to change reservation', pronunciation: 'gǎi qiān' },
          { word: '入住', translation: 'to check in (hotel)', pronunciation: 'rù zhù' },
          { word: '退房', translation: 'to check out (hotel)', pronunciation: 'tuì fáng' }
        ],
        grammarPoints: [
          'The structure 想 (xiǎng) + verb for expressing desire',
          'The structure 打算 (dǎ suàn) for "plan to"',
          'The structure 要...还是... (yào...hái shì...) for alternatives',
          'The structure 更 (gèng) + adjective for comparisons',
          'The structure 最好 (zuì hǎo) for recommendations'
        ],
        culturalNote: "Transportation and accommodation in China have undergone rapid modernization. China now boasts the world's largest high-speed rail network, making train travel a preferred option for many domestic travelers due to its efficiency, comfort, and punctuality. During major holidays like Chinese New Year and National Day, transportation systems become extremely crowded, with tickets selling out weeks in advance. Chinese hotels range from international luxury chains to budget options, with star ratings similar to Western systems. Many Chinese travelers prefer hotels with breakfast included and often expect amenities like slippers, toothbrushes, and hot water dispensers for tea. Online booking platforms like Ctrip (携程, xié chéng) and Fliggy (飞猪, fēi zhū) are widely used for travel arrangements. When checking into hotels in China, foreigners must present their passports for registration, as hotels are required to report foreign guests to local authorities.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '我想去西安旅游，应该怎么订机票和酒店？', translation: 'I want to travel to Xi\'an. How should I book flights and hotels?' },
          { speaker: '王芳 (Wáng Fāng)', text: '你可以在网上预订。你打算什么时候去？', translation: 'You can book online. When do you plan to go?' },
          { speaker: '李明 (Lǐ Míng)', text: '下个月十号到十五号，大约五天。', translation: 'From the 10th to the 15th of next month, about five days.' },
          { speaker: '王芳 (Wáng Fāng)', text: '你想坐飞机还是坐高铁？', translation: 'Do you want to take a plane or high-speed train?' },
          { speaker: '李明 (Lǐ Míng)', text: '我不确定。哪个更方便？', translation: 'I\'m not sure. Which is more convenient?' },
          { speaker: '王芳 (Wáng Fāng)', text: '从北京到西安，飞机大约两小时，高铁五小时左右。但是高铁更舒适，而且不容易延误。', translation: 'From Beijing to Xi\'an, a flight takes about two hours, and high-speed rail about five hours. But high-speed rail is more comfortable and less likely to be delayed.' },
          { speaker: '李明 (Lǐ Míng)', text: '那我选择高铁吧。住宿方面，你有什么建议？', translation: 'Then I\'ll choose high-speed rail. Regarding accommodation, do you have any suggestions?' },
          { speaker: '王芳 (Wáng Fāng)', text: '西安有很多选择。如果你想方便游览景点，最好住在市中心或者靠近回民街的酒店。', translation: 'Xi\'an has many options. If you want convenient access to attractions, it\'s best to stay at hotels in the city center or near the Muslim Quarter.' },
          { speaker: '李明 (Lǐ Míng)', text: '好主意！我应该提前多久预订？', translation: 'Good idea! How far in advance should I book?' },
          { speaker: '王芳 (Wáng Fāng)', text: '火车票最好提前一个月预订，特别是周末和节假日。酒店可以提前两周预订。', translation: 'It\'s best to book train tickets one month in advance, especially for weekends and holidays. Hotels can be booked two weeks in advance.' }
        ],
        exercises: [
          {
            id: 'zh-ex20-2-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how long does it take to travel from Beijing to Xi\'an by high-speed rail?',
            options: ['两小时', '三小时', '四小时', '五小时左右'],
            correctAnswer: '五小时左右',
            explanation: 'Wang Fang says 高铁五小时左右 (high-speed rail about five hours).'
          },
          {
            id: 'zh-ex20-2-2',
            type: 'matching',
            question: 'Match the Chinese transportation terms with their English meanings',
            pairs: [
              { left: '飞机', right: 'airplane' },
              { left: '高铁', right: 'high-speed rail' },
              { left: '单程', right: 'one-way' },
              { left: '往返', right: 'round-trip' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex20-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "I want to book a hotel room for three nights"',
            sourceText: 'I want to book a hotel room for three nights',
            targetLanguage: 'zh',
            correctAnswer: '我想预订酒店房间住三晚',
            hints: ['Use 预订 for "to book"', '房间 means "room"', '晚 is the measure word for nights'],
            explanation: '我想预订酒店房间住三晚 correctly expresses the desire to book accommodation for a specific duration'
          },
          {
            id: 'zh-ex20-2-4',
            type: 'speaking',
            question: 'Practice asking: "Is it better to take a plane or train to Shanghai?"',
            correctAnswer: '去上海是坐飞机好还是坐火车好？',
            explanation: 'This question uses the structure A好还是B好 to ask about the better option between two alternatives'
          },
          {
            id: 'zh-ex20-2-5',
            type: 'fillBlank',
            question: 'Complete: "如果你想方便游览景点，_____住在市中心。" (If you want convenient access to attractions, it\'s best to stay in the city center.)',
            options: ['应该', '可以', '必须', '最好'],
            correctAnswer: '最好',
            explanation: '最好 (zuì hǎo) means "it\'s best to" and is used for making recommendations'
          }
        ]
      },
      {
        id: 'zh-20-3',
        title: '旅行活动和体验 Travel Activities and Experiences',
        description: 'Discuss sightseeing, activities, and cultural experiences during travel',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！The activities and experiences we enjoy during travel create lasting memories. Today we'll learn how to discuss sightseeing, cultural experiences, and various travel activities in Chinese. You'll be able to share your travel preferences and understand recommendations for making the most of your journey!",
        keyPoints: [
          'Vocabulary for sightseeing and tourist activities',
          'Cultural and experiential travel terminology',
          'Expressing preferences for travel activities',
          'Discussing travel experiences and memories',
          'Understanding Chinese tourism activities and customs'
        ],
        vocabulary: [
          { word: '观光', translation: 'sightseeing', pronunciation: 'guān guāng' },
          { word: '游览', translation: 'to tour/visit', pronunciation: 'yóu lǎn' },
          { word: '参观', translation: 'to visit (museum, etc.)', pronunciation: 'cān guān' },
          { word: '博物馆', translation: 'museum', pronunciation: 'bó wù guǎn' },
          { word: '美术馆', translation: 'art gallery', pronunciation: 'měi shù guǎn' },
          { word: '公园', translation: 'park', pronunciation: 'gōng yuán' },
          { word: '寺庙', translation: 'temple', pronunciation: 'sì miào' },
          { word: '购物', translation: 'shopping', pronunciation: 'gòu wù' },
          { word: '品尝美食', translation: 'to taste local food', pronunciation: 'pǐn cháng měi shí' },
          { word: '拍照', translation: 'to take photos', pronunciation: 'pāi zhào' },
          { word: '纪念品', translation: 'souvenir', pronunciation: 'jì niàn pǐn' },
          { word: '导游', translation: 'tour guide', pronunciation: 'dǎo yóu' },
          { word: '自由行', translation: 'independent travel', pronunciation: 'zì yóu xíng' },
          { word: '跟团游', translation: 'group tour', pronunciation: 'gēn tuán yóu' },
          { word: '体验', translation: 'experience', pronunciation: 'tǐ yàn' },
          { word: '当地文化', translation: 'local culture', pronunciation: 'dāng dì wén huà' },
          { word: '传统', translation: 'traditional', pronunciation: 'chuán tǒng' },
          { word: '现代', translation: 'modern', pronunciation: 'xiàn dài' }
        ],
        grammarPoints: [
          'The structure 除了...以外 (chú le...yǐ wài) for "besides/in addition to"',
          'The structure 一边...一边... (yī biān...yī biān...) for simultaneous actions',
          'The structure 最好 (zuì hǎo) for recommendations',
          'The structure 建议 (jiàn yì) for suggestions',
          'The structure 值得 (zhí de) + verb for "worth doing"'
        ],
        culturalNote: "Chinese travel activities often reflect cultural values and interests that may differ from Western tourism patterns. Photography is extremely important in Chinese tourism, with specific 'photo spots' (打卡点, dǎ kǎ diǎn) marked at many attractions for visitors to document their presence. Food tourism is central to the Chinese travel experience, with many travelers planning itineraries specifically around regional cuisines and famous dishes. Shopping for local specialties and gifts for family and friends (伴手礼, bàn shǒu lǐ) is considered an essential part of travel, as bringing back gifts demonstrates thoughtfulness. Group tours remain popular, especially among older generations and for international travel, though independent travel is growing among younger Chinese travelers. Cultural and historical sites are highly valued, reflecting the importance of China's 5,000 years of history in national identity. Many Chinese tourists prefer packed itineraries covering multiple attractions in a day, often described as 'punching the clock' (打卡, dǎ kǎ) at famous sites.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '我下个月要去北京旅游，你有什么建议？', translation: 'I\'m going to travel to Beijing next month. Do you have any suggestions?' },
          { speaker: '王芳 (Wáng Fāng)', text: '北京有很多值得参观的地方。除了长城和故宫以外，我建议你也去颐和园和天坛。', translation: 'Beijing has many places worth visiting. Besides the Great Wall and the Forbidden City, I suggest you also visit the Summer Palace and the Temple of Heaven.' },
          { speaker: '李明 (Lǐ Míng)', text: '我应该参加跟团游还是自由行？', translation: 'Should I join a group tour or travel independently?' },
          { speaker: '王芳 (Wáng Fāng)', text: '如果你是第一次去北京，跟团游比较方便，导游会介绍历史和文化背景。但是自由行更灵活，可以按照自己的兴趣安排时间。', translation: 'If it\'s your first time in Beijing, a group tour is more convenient. The guide will introduce historical and cultural backgrounds. But independent travel is more flexible, allowing you to arrange time according to your interests.' },
          { speaker: '李明 (Lǐ Míng)', text: '除了参观景点，还有什么活动推荐？', translation: 'Besides visiting attractions, what other activities do you recommend?' },
          { speaker: '王芳 (Wáng Fāng)', text: '你一定要品尝北京的特色美食，比如北京烤鸭和炸酱面。还可以去798艺术区体验现代艺术，或者去胡同感受老北京的生活。', translation: 'You must taste Beijing\'s special foods, like Peking duck and zhajiang noodles. You can also experience modern art at the 798 Art District or feel the life of old Beijing in the hutongs.' },
          { speaker: '李明 (Lǐ Míng)', text: '我很喜欢拍照，有什么好的拍照地点吗？', translation: 'I really like taking photos. Are there any good photo spots?' },
          { speaker: '王芳 (Wáng Fāng)', text: '景山公园可以俯瞰故宫全景，是拍照的好地方。什刹海的夕阳也很美。', translation: 'Jingshan Park overlooks the entire Forbidden City and is a good place for photos. The sunset at Shichahai is also beautiful.' },
          { speaker: '李明 (Lǐ Míng)', text: '我应该买什么纪念品？', translation: 'What souvenirs should I buy?' },
          { speaker: '王芳 (Wáng Fāng)', text: '北京的传统工艺品很有特色，比如景泰蓝、剪纸和丝绸制品。茶叶也是不错的选择。', translation: 'Beijing\'s traditional crafts are very distinctive, such as cloisonné, paper-cutting, and silk products. Tea is also a good choice.' }
        ],
        exercises: [
          {
            id: 'zh-ex20-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, which place offers a view of the entire Forbidden City?',
            options: ['颐和园', '天坛', '景山公园', '什刹海'],
            correctAnswer: '景山公园',
            explanation: 'Wang Fang says 景山公园可以俯瞰故宫全景 (Jingshan Park overlooks the entire Forbidden City).'
          },
          {
            id: 'zh-ex20-3-2',
            type: 'matching',
            question: 'Match the Chinese travel activity terms with their English meanings',
            pairs: [
              { left: '观光', right: 'sightseeing' },
              { left: '品尝美食', right: 'to taste local food' },
              { left: '拍照', right: 'to take photos' },
              { left: '购物', right: 'shopping' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex20-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "Besides visiting museums, I also want to experience local culture"',
            sourceText: 'Besides visiting museums, I also want to experience local culture',
            targetLanguage: 'zh',
            correctAnswer: '除了参观博物馆以外，我还想体验当地文化',
            hints: ['Use 除了...以外 for "besides"', '还 means "also"', '体验 means "to experience"'],
            explanation: '除了参观博物馆以外，我还想体验当地文化 uses the structure 除了...以外 to add information beyond the main point'
          },
          {
            id: 'zh-ex20-3-4',
            type: 'speaking',
            question: 'Practice saying: "I recommend visiting the Great Wall and taking many photos"',
            correctAnswer: '我建议参观长城并拍很多照片',
            explanation: 'This sentence makes a recommendation for a specific activity at a famous attraction'
          },
          {
            id: 'zh-ex20-3-5',
            type: 'fillBlank',
            question: 'Complete: "北京有很多_____参观的地方。" (Beijing has many places worth visiting.)',
            options: ['值得', '应该', '可以', '必须'],
            correctAnswer: '值得',
            explanation: '值得 (zhí de) means "worth" and is used with verbs to express value or worthiness'
          }
        ]
      },
      {
        id: 'zh-20-4',
        title: '紧急情况和问题解决 Emergencies and Problem Solving',
        description: 'Learn to handle travel emergencies and solve common problems',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 220,
        aiIntroduction: "非常重要！While we hope for smooth travels, being prepared for emergencies and problems is crucial. Today we'll learn how to handle various travel difficulties, from lost luggage to language barriers. You'll master essential phrases for getting help and solving problems during your Chinese travels!",
        keyPoints: [
          'Emergency vocabulary and phrases for help',
          'Dealing with lost items and documentation issues',
          'Medical emergencies and health problems',
          'Communication barriers and misunderstandings',
          'Contacting authorities and emergency services in China'
        ],
        vocabulary: [
          { word: '紧急情况', translation: 'emergency', pronunciation: 'jǐn jí qíng kuàng' },
          { word: '帮助', translation: 'help', pronunciation: 'bāng zhù' },
          { word: '问题', translation: 'problem', pronunciation: 'wèn tí' },
          { word: '丢失', translation: 'to lose', pronunciation: 'diū shī' },
          { word: '被偷', translation: 'to be stolen', pronunciation: 'bèi tōu' },
          { word: '护照', translation: 'passport', pronunciation: 'hù zhào' },
          { word: '行李', translation: 'luggage', pronunciation: 'xíng li' },
          { word: '钱包', translation: 'wallet', pronunciation: 'qián bāo' },
          { word: '手机', translation: 'mobile phone', pronunciation: 'shǒu jī' },
          { word: '生病', translation: 'to be sick', pronunciation: 'shēng bìng' },
          { word: '受伤', translation: 'to be injured', pronunciation: 'shòu shāng' },
          { word: '医院', translation: 'hospital', pronunciation: 'yī yuán' },
          { word: '警察', translation: 'police', pronunciation: 'jǐng chá' },
          { word: '大使馆', translation: 'embassy', pronunciation: 'dà shǐ guǎn' },
          { word: '报告', translation: 'to report', pronunciation: 'bào gào' },
          { word: '找到', translation: 'to find', pronunciation: 'zhǎo dào' },
          { word: '联系', translation: 'to contact', pronunciation: 'lián xì' },
          { word: '解决', translation: 'to solve', pronunciation: 'jiě jué' }
        ],
        grammarPoints: [
          'The structure 怎么办 (zěn me bàn) for "what to do"',
          'The structure 请帮助我... (qǐng bāng zhù wǒ...) for requesting help',
          'The structure 出了问题 (chū le wèn tí) for "something went wrong"',
          'The structure 被 (bèi) + verb for passive voice',
          'The structure 万一 (wàn yī) for "in case of"'
        ],
        culturalNote: "Emergency services and problem-solving in China have specific cultural and practical considerations. The emergency number 110 is for police, 119 for fire, and 120 for medical emergencies. Chinese people are generally helpful to foreigners in distress, though language barriers can be challenging. Many younger Chinese speak some English, especially in tourist areas. WeChat is widely used for communication and can help with translation. When dealing with authorities, maintaining calm and showing respect is crucial. The concept of 'face' (面子, miàn zi) is important - causing someone to lose face publicly should be avoided even when frustrated. Hotels are required to help foreign guests contact their embassies if needed. Tourist police (旅游警察, lǚ yóu jǐng chá) are available in major tourist areas and often speak some English. Keep copies of important documents separate from originals, and know your embassy's location and contact information.",
        dialogue: [
          { speaker: '大卫 (Dà wèi)', text: '不好了！我的护照丢了，怎么办？', translation: 'Oh no! I lost my passport. What should I do?' },
          { speaker: '酒店前台 (Jiǔ diàn qián tái)', text: '别着急，我们来帮您解决。您还记得最后一次看到护照是什么时候吗？', translation: 'Don\'t worry, we\'ll help you solve this. Do you remember when you last saw your passport?' },
          { speaker: '大卫 (Dà wèi)', text: '昨天晚上在房间里还看到过，今天早上就找不到了。', translation: 'I saw it in my room last night, but couldn\'t find it this morning.' },
          { speaker: '酒店前台 (Jiǔ diàn qián tái)', text: '我马上让客房部帮您仔细查找。同时，您需要去警察局报告丢失护照，然后联系您的大使馆。', translation: 'I\'ll have housekeeping help you search carefully right away. Meanwhile, you need to go to the police station to report the lost passport, then contact your embassy.' },
          { speaker: '大卫 (Dà wèi)', text: '警察局在哪里？我的中文不太好，能请人陪我去吗？', translation: 'Where is the police station? My Chinese isn\'t very good. Can someone accompany me?' },
          { speaker: '酒店前台 (Jiǔ diàn qián tái)', text: '当然可以。我们有一位会说英语的工作人员可以陪您去。这里是美国大使馆的电话号码。', translation: 'Of course. We have an English-speaking staff member who can accompany you. Here\'s the phone number for the US Embassy.' },
          { speaker: '大卫 (Dà wèi)', text: '太感谢了！如果护照找不到，我还能正常回国吗？', translation: 'Thank you so much! If my passport can\'t be found, can I still return home normally?' },
          { speaker: '酒店前台 (Jiǔ diàn qián tái)', text: '可以的。大使馆会给您办理临时旅行证件。虽然麻烦一点，但不会影响您回国。', translation: 'Yes, you can. The embassy will issue you temporary travel documents. Although it\'s a bit troublesome, it won\'t affect your return home.' }
        ],
        exercises: [
          {
            id: 'zh-ex20-4-1',
            type: 'multipleChoice',
            question: 'What should David do first according to the hotel staff?',
            options: ['联系大使馆', '去警察局报告', '买新护照', '找客房部'],
            correctAnswer: '去警察局报告',
            explanation: 'The hotel staff says 您需要去警察局报告丢失护照，然后联系您的大使馆 (You need to go to the police station to report the lost passport, then contact your embassy).'
          },
          {
            id: 'zh-ex20-4-2',
            type: 'matching',
            question: 'Match the Chinese emergency terms with their English meanings',
            pairs: [
              { left: '紧急情况', right: 'emergency' },
              { left: '丢失', right: 'to lose' },
              { left: '报告', right: 'to report' },
              { left: '大使馆', right: 'embassy' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex20-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "Please help me, my luggage was stolen"',
            sourceText: 'Please help me, my luggage was stolen',
            targetLanguage: 'zh',
            correctAnswer: '请帮助我，我的行李被偷了',
            hints: ['Use 请帮助我 for "please help me"', '被偷 means "was stolen"'],
            explanation: '请帮助我，我的行李被偷了 uses the passive structure 被 + verb to express that something was done to the subject'
          },
          {
            id: 'zh-ex20-4-4',
            type: 'speaking',
            question: 'Practice asking: "What should I do if I lose my passport?"',
            correctAnswer: '如果我丢了护照，怎么办？',
            explanation: 'This question uses 如果 (if) to pose a hypothetical situation and 怎么办 to ask for advice'
          },
          {
            id: 'zh-ex20-4-5',
            type: 'fillBlank',
            question: 'Complete: "别着急，我们来_____您解决。" (Don\'t worry, we\'ll help you solve this.)',
            options: ['帮助', '联系', '找到', '报告'],
            correctAnswer: '帮助',
            explanation: '帮助 (bāng zhù) means "to help" and fits the context of offering assistance'
          }
        ]
      },
      {
        id: 'zh-20-5',
        title: '旅行回忆和分享 Travel Memories and Sharing',
        description: 'Learn to share travel experiences and create lasting memories',
        duration: 27,
        type: 'lesson',
        status: 'locked',
        completionReward: 240,
        aiIntroduction: "完美！After experiencing amazing travels, sharing those memories with others is one of life's great joys. Today we'll learn how to describe your travel experiences, share photos and stories, and talk about your favorite travel memories in Chinese. You'll master the language needed to relive and share your adventures!",
        keyPoints: [
          'Vocabulary for describing travel experiences and memories',
          'Sharing travel stories and recommendations',
          'Discussing favorite moments and highlights',
          'Social media and photo sharing terminology',
          'Reflecting on cultural learning and personal growth'
        ],
        vocabulary: [
          { word: '回忆', translation: 'memory', pronunciation: 'huí yì' },
          { word: '经历', translation: 'experience', pronunciation: 'jīng lì' },
          { word: '分享', translation: 'to share', pronunciation: 'fēn xiǎng' },
          { word: '故事', translation: 'story', pronunciation: 'gù shì' },
          { word: '照片', translation: 'photo', pronunciation: 'zhào piàn' },
          { word: '视频', translation: 'video', pronunciation: 'shì pín' },
          { word: '朋友圈', translation: 'WeChat Moments', pronunciation: 'péng yǒu quān' },
          { word: '社交媒体', translation: 'social media', pronunciation: 'shè jiāo méi tǐ' },
          { word: '难忘', translation: 'unforgettable', pronunciation: 'nán wàng' },
          { word: '印象深刻', translation: 'impressive', pronunciation: 'yìn xiàng shēn kè' },
          { word: '收获', translation: 'gain/harvest', pronunciation: 'shōu huò' },
          { word: '感受', translation: 'feeling/impression', pronunciation: 'gǎn shòu' },
          { word: '文化差异', translation: 'cultural differences', pronunciation: 'wén huà chā yì' },
          { word: '开阔眼界', translation: 'to broaden horizons', pronunciation: 'kāi kuò yǎn jiè' },
          { word: '推荐', translation: 'to recommend', pronunciation: 'tuī jiàn' },
          { word: '值得', translation: 'worth it', pronunciation: 'zhí de' },
          { word: '遗憾', translation: 'regret', pronunciation: 'yí hàn' },
          { word: '下次', translation: 'next time', pronunciation: 'xià cì' }
        ],
        grammarPoints: [
          'The structure 最...的是... (zuì...de shì...) for describing highlights',
          'The structure 让我印象最深刻的是... for "what impressed me most was..."',
          'The structure 如果有机会 (rú guǒ yǒu jī huì) for "if there\'s a chance"',
          'The structure 觉得...很... (jué de...hěn...) for expressing opinions',
          'The structure 通过 (tōng guò) + action for "through/by means of"'
        ],
        culturalNote: "Sharing travel experiences holds special significance in Chinese culture, often viewed as both personal enrichment and social bonding. Chinese travelers frequently use social media platforms like WeChat Moments, Weibo, and Little Red Book (小红书, xiǎo hóng shū) to share detailed travel logs with photos, videos, and recommendations. The concept of 'showing off' travel experiences isn't viewed negatively but rather as sharing joy and inspiring others. Food photography and documentation are particularly important, with meals often photographed before eating. Chinese travelers often collect cultural knowledge and stories to share with family and friends, viewing travel as educational. Gift-giving upon return (伴手礼, bàn shǒu lǐ) is important to show thoughtfulness. Many Chinese keep detailed travel journals or blogs, and travel experiences are often topics of conversation for years afterward. The phrase '读万卷书，行万里路' (dú wàn juǎn shū, xíng wàn lǐ lù) - 'read ten thousand books, travel ten thousand miles' - reflects the cultural value placed on travel as education and personal development.",
        dialogue: [
          { speaker: '小李 (Xiǎo Lǐ)', text: '你从日本回来了！旅行怎么样？', translation: 'You\'re back from Japan! How was the trip?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '太棒了！这次旅行让我印象最深刻的是日本人的礼貌和服务态度。', translation: 'It was amazing! What impressed me most about this trip was the politeness and service attitude of Japanese people.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '你都去了哪些地方？', translation: 'Which places did you visit?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我去了东京、京都和大阪。最喜欢的是京都的传统文化，那些古老的寺庙和花园真是美极了。', translation: 'I went to Tokyo, Kyoto, and Osaka. My favorite was Kyoto\'s traditional culture - those ancient temples and gardens were absolutely beautiful.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '你有什么特别难忘的经历吗？', translation: 'Do you have any particularly unforgettable experiences?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '有！我在京都参加了一次茶道体验，学会了很多日本传统文化。还有，我在东京迷路了，但是当地人都很热心帮助我。', translation: 'Yes! I participated in a tea ceremony experience in Kyoto and learned a lot about Japanese traditional culture. Also, I got lost in Tokyo, but the locals were all very enthusiastic in helping me.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '通过这次旅行，你有什么收获？', translation: 'What did you gain from this trip?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我觉得旅行不仅开阔了眼界，还让我更好地理解了不同的文化。我已经在朋友圈分享了很多照片和感受。', translation: 'I feel that travel not only broadened my horizons but also helped me better understand different cultures. I\'ve already shared many photos and feelings on WeChat Moments.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '你会推荐朋友去日本旅游吗？', translation: 'Would you recommend friends to travel to Japan?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '当然会！如果有机会，我下次还想去日本的其他城市。只是有点遗憾，时间太短了，没能体验更多。', translation: 'Of course! If there\'s a chance, I\'d like to visit other Japanese cities next time. I just regret that the time was too short - I couldn\'t experience more.' }
        ],
        exercises: [
          {
            id: 'zh-ex20-5-1',
            type: 'multipleChoice',
            question: 'What impressed Xiao Wang the most about Japan?',
            options: ['传统文化', '美食', '日本人的礼貌和服务态度', '现代科技'],
            correctAnswer: '日本人的礼貌和服务态度',
            explanation: 'Xiao Wang says 这次旅行让我印象最深刻的是日本人的礼貌和服务态度 (What impressed me most about this trip was the politeness and service attitude of Japanese people).'
          },
          {
            id: 'zh-ex20-5-2',
            type: 'matching',
            question: 'Match the Chinese travel memory terms with their English meanings',
            pairs: [
              { left: '难忘', right: 'unforgettable' },
              { left: '回忆', right: 'memory' },
              { left: '收获', right: 'gain/harvest' },
              { left: '开阔眼界', right: 'to broaden horizons' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex20-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "This trip gave me many unforgettable memories"',
            sourceText: 'This trip gave me many unforgettable memories',
            targetLanguage: 'zh',
            correctAnswer: '这次旅行给了我很多难忘的回忆',
            hints: ['Use 给了 for "gave"', '难忘 means "unforgettable"', '回忆 means "memories"'],
            explanation: '这次旅行给了我很多难忘的回忆 correctly expresses how travel created lasting memories'
          },
          {
            id: 'zh-ex20-5-4',
            type: 'speaking',
            question: 'Practice saying: "I want to share my travel experiences with friends"',
            correctAnswer: '我想和朋友分享我的旅行经历',
            explanation: 'This sentence expresses the desire to share personal travel experiences with others'
          },
          {
            id: 'zh-ex20-5-5',
            type: 'writing',
            question: 'Write a short paragraph describing your most memorable travel experience',
            correctAnswer: '我最难忘的旅行经历是去[地方]。那里的[特色]让我印象深刻。通过这次旅行，我不仅开阔了眼界，还[收获]。我觉得旅行很值得，希望下次还能去其他地方。',
            explanation: 'Excellent! You\'ve written about your memorable travel experience, including the destination, what impressed you, what you gained, and your future travel hopes.'
          }
        ]
      }
    ]
  };
  
  export default chapterTwenty;