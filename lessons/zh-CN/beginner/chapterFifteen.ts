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
  
  const chapterFifteen: Chapter = {
    id: 'zh-beginner-15',
    title: '问路 Asking for Directions',
    description: 'Master essential vocabulary and expressions for navigating Chinese cities and asking for directions',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 180, // 3 hours total
    difficulty: 'A1',
    culturalTheme: 'Chinese Urban Navigation and Spatial Concepts',
    objectives: [
      'Learn essential direction and location vocabulary',
      'Master asking for and giving directions politely',
      'Understand spatial references in Chinese',
      'Navigate with landmarks and street names',
      'Appreciate cultural aspects of wayfinding in China'
    ],
    totalXP: 1200,
    lessons: [
      {
        id: 'zh-15-1',
        title: '方向和位置词汇 Direction and Location Vocabulary',
        description: 'Learn essential terms for describing directions and locations',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！Finding your way in Chinese cities can be challenging but exciting. Today we'll learn essential vocabulary for directions and locations that will help you navigate with confidence. From basic directions to spatial relationships, you'll master the language needed to find your way and help others find theirs!",
        keyPoints: [
          'Basic direction terminology',
          'Location and position vocabulary',
          'Distance and proximity expressions',
          'Landmark and reference point terminology',
          'Spatial relationship vocabulary'
        ],
        vocabulary: [
          { word: '方向', translation: 'direction', pronunciation: 'fāng xiàng' },
          { word: '位置', translation: 'location/position', pronunciation: 'wèi zhì' },
          { word: '东', translation: 'east', pronunciation: 'dōng' },
          { word: '南', translation: 'south', pronunciation: 'nán' },
          { word: '西', translation: 'west', pronunciation: 'xī' },
          { word: '北', translation: 'north', pronunciation: 'běi' },
          { word: '左', translation: 'left', pronunciation: 'zuǒ' },
          { word: '右', translation: 'right', pronunciation: 'yòu' },
          { word: '前面', translation: 'in front', pronunciation: 'qián miàn' },
          { word: '后面', translation: 'behind', pronunciation: 'hòu miàn' },
          { word: '旁边', translation: 'beside/next to', pronunciation: 'páng biān' },
          { word: '对面', translation: 'opposite/across from', pronunciation: 'duì miàn' },
          { word: '里面', translation: 'inside', pronunciation: 'lǐ miàn' },
          { word: '外面', translation: 'outside', pronunciation: 'wài miàn' },
          { word: '上面', translation: 'above/on top', pronunciation: 'shàng miàn' },
          { word: '下面', translation: 'below/under', pronunciation: 'xià miàn' },
          { word: '附近', translation: 'nearby', pronunciation: 'fù jìn' },
          { word: '远', translation: 'far', pronunciation: 'yuǎn' },
          { word: '近', translation: 'near', pronunciation: 'jìn' },
          { word: '中间', translation: 'middle/center', pronunciation: 'zhōng jiān' }
        ],
        grammarPoints: [
          'The structure 在 (zài) + location',
          'The structure 离 (lí) + location + 远/近 (yuǎn/jìn) for distance',
          'The structure 从 (cóng) + location A + 到 (dào) + location B for routes',
          'Directional complements with 上 (shàng), 下 (xià), 进 (jìn), 出 (chū)',
          'The structure 往 (wǎng) + direction for movement toward'
        ],
        culturalNote: "Chinese spatial orientation traditionally emphasizes cardinal directions (north, south, east, west) more than relative directions (left, right). In ancient Chinese cities, streets were often laid out in a grid aligned with these directions. Many Chinese people have a strong sense of direction and can often tell you which way is north without hesitation. In traditional Chinese culture, certain directions were considered more auspicious than others, influencing everything from city planning to furniture arrangement. Today, while modern Chinese cities may have complex layouts, many still retain elements of this directional awareness. When giving directions in China, people often use landmarks rather than street names, as landmarks are considered more reliable reference points.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '王老师，请问图书馆在哪里？', translation: 'Teacher Wang, where is the library?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '图书馆在学校的东边，食堂的北面。', translation: 'The library is on the east side of the school, north of the cafeteria.' },
          { speaker: '李明 (Lǐ Míng)', text: '东边？我不太清楚东边是哪个方向。', translation: 'East side? I\'m not quite clear which direction is east.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你现在面对着操场，对吧？那么，你的右手边就是东边。', translation: 'You\'re facing the playground now, right? Then, your right-hand side is east.' },
          { speaker: '李明 (Lǐ Míng)', text: '明白了。图书馆离这里远吗？', translation: 'I understand. Is the library far from here?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '不远，走路大约五分钟。你沿着这条路一直往前走，在第二个路口往右拐。', translation: 'Not far, about a five-minute walk. Go straight along this road, then turn right at the second intersection.' },
          { speaker: '李明 (Lǐ Míng)', text: '图书馆在路口的哪一边？', translation: 'Which side of the intersection is the library on?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '在路口的右边，一栋红色的大楼，门口有台阶。图书馆的对面是一个小花园。', translation: 'On the right side of the intersection, a big red building with steps at the entrance. Opposite the library is a small garden.' },
          { speaker: '李明 (Lǐ Míng)', text: '太感谢了！', translation: 'Thank you so much!' }
        ],
        exercises: [
          {
            id: 'zh-ex15-1-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, where is the library located?',
            options: ['学校的西边', '学校的东边', '食堂的南面', '操场旁边'],
            correctAnswer: '学校的东边',
            explanation: 'Teacher Wang says 图书馆在学校的东边 (The library is on the east side of the school).'
          },
          {
            id: 'zh-ex15-1-2',
            type: 'matching',
            question: 'Match the Chinese direction terms with their English meanings',
            pairs: [
              { left: '东', right: 'east' },
              { left: '南', right: 'south' },
              { left: '西', right: 'west' },
              { left: '北', right: 'north' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex15-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "The restaurant is opposite the bank"',
            sourceText: 'The restaurant is opposite the bank',
            targetLanguage: 'zh',
            correctAnswer: '餐馆在银行的对面',
            hints: ['Use 在...对面 for "opposite/across from"', '餐馆 means "restaurant"', '银行 means "bank"'],
            explanation: '餐馆在银行的对面 uses the structure 在 + location + 的对面 to describe the position of the restaurant'
          },
          {
            id: 'zh-ex15-1-4',
            type: 'speaking',
            question: 'Practice saying: "The hospital is not far from here"',
            correctAnswer: '医院离这里不远',
            explanation: 'This sentence uses 离...不远 to express that something is not far from a reference point'
          },
          {
            id: 'zh-ex15-1-5',
            type: 'fillBlank',
            question: 'Complete: "图书馆在路口的_____边，一栋红色的大楼，门口有台阶。" (The library is on the right side of the intersection, a big red building with steps at the entrance.)',
            options: ['左', '右', '前', '后'],
            correctAnswer: '右',
            explanation: '右 (yòu) means "right" in Chinese'
          }
        ]
      },
      {
        id: 'zh-15-2',
        title: '问路的表达方式 Asking for Directions',
        description: 'Learn polite ways to ask for directions and understand responses',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "很好！Knowing how to ask for directions politely and understand the responses is essential for navigating in Chinese-speaking environments. Today we'll learn various ways to ask for directions, understand different types of responses, and practice the specific language patterns used in these interactions. You'll be prepared to find your way in any Chinese city!",
        keyPoints: [
          'Polite expressions for asking directions',
          'Question structures for different direction inquiries',
          'Understanding responses to direction questions',
          'Clarifying unclear directions',
          'Expressing gratitude for assistance'
        ],
        vocabulary: [
          { word: '问路', translation: 'to ask for directions', pronunciation: 'wèn lù' },
          { word: '请问', translation: 'excuse me/may I ask', pronunciation: 'qǐng wèn' },
          { word: '在哪儿', translation: 'where is', pronunciation: 'zài nǎr' },
          { word: '在哪里', translation: 'where is', pronunciation: 'zài nǎ lǐ' },
          { word: '怎么走', translation: 'how to get to', pronunciation: 'zěnme zǒu' },
          { word: '怎么去', translation: 'how to go to', pronunciation: 'zěnme qù' },
          { word: '路线', translation: 'route', pronunciation: 'lù xiàn' },
          { word: '地址', translation: 'address', pronunciation: 'dì zhǐ' },
          { word: '迷路', translation: 'to get lost', pronunciation: 'mí lù' },
          { word: '指路', translation: 'to give directions', pronunciation: 'zhǐ lù' },
          { word: '指示', translation: 'instruction/direction', pronunciation: 'zhǐ shì' },
          { word: '清楚', translation: 'clear', pronunciation: 'qīng chu' },
          { word: '明白', translation: 'to understand', pronunciation: 'míng bai' },
          { word: '重复', translation: 'to repeat', pronunciation: 'chóng fù' },
          { word: '谢谢指路', translation: 'thanks for directions', pronunciation: 'xiè xiè zhǐ lù' },
          { word: '麻烦您', translation: 'trouble you/please', pronunciation: 'má fan nín' }
        ],
        grammarPoints: [
          'The structure 请问 (qǐng wèn) for polite inquiries',
          'Question words 哪里 (nǎ lǐ) and 怎么 (zěnme) in direction questions',
          'The structure 能不能 (néng bù néng) for "could you" requests',
          'The structure 麻烦您 (má fan nín) for polite requests',
          'The structure 请再说一遍 (qǐng zài shuō yí biàn) for asking someone to repeat'
        ],
        culturalNote: "Asking for directions in China often involves more than just a simple exchange of information - it can be a brief social interaction. Chinese people are generally helpful to those who are lost, especially foreigners, and some might even walk with you part of the way to ensure you find your destination. When asking for directions in China, it's common to approach younger people who are more likely to speak some English if needed. In Chinese cities, people often give directions using landmarks rather than street names, as landmarks are considered more reliable reference points. It's also common to use hand gestures when giving directions, pointing or indicating turns with hand movements.",
        dialogue: [
          { speaker: '游客 (Yóu kè)', text: '请问，故宫怎么走？', translation: 'Excuse me, how do I get to the Forbidden City?' },
          { speaker: '路人 (Lù rén)', text: '您现在在哪里？', translation: 'Where are you now?' },
          { speaker: '游客 (Yóu kè)', text: '我在王府井大街。', translation: 'I\'m on Wangfujing Street.' },
          { speaker: '路人 (Lù rén)', text: '哦，您可以坐地铁一号线，在天安门东站下车，然后往西走就到了。', translation: 'Oh, you can take subway Line 1, get off at Tiananmen East Station, then walk west and you\'ll get there.' },
          { speaker: '游客 (Yóu kè)', text: '地铁站在哪里？离这里远吗？', translation: 'Where is the subway station? Is it far from here?' },
          { speaker: '路人 (Lù rén)', text: '不远，往南走大约300米，就能看到王府井地铁站。', translation: 'Not far, walk south about 300 meters, and you\'ll see Wangfujing subway station.' },
          { speaker: '游客 (Yóu kè)', text: '麻烦您再说一遍，我应该往哪个方向走？', translation: 'Could you please repeat that? Which direction should I walk?' },
          { speaker: '路人 (Lù rén)', text: '您看，那边是南方。沿着这条大街一直走，看到地铁标志就到了。', translation: 'Look, that way is south. Walk straight along this street, and you\'ll reach it when you see the subway sign.' },
          { speaker: '游客 (Yóu kè)', text: '明白了。请问，从天安门东站到故宫步行需要多长时间？', translation: 'I understand. How long does it take to walk from Tiananmen East Station to the Forbidden City?' },
          { speaker: '路人 (Lù rén)', text: '大约10分钟。出站后一直往西走，看到城墙和护城河就是故宫了。', translation: 'About 10 minutes. After exiting the station, walk west, and you\'ll see the Forbidden City when you reach the city wall and moat.' },
          { speaker: '游客 (Yóu kè)', text: '非常感谢您的帮助！', translation: 'Thank you very much for your help!' },
          { speaker: '路人 (Lù rén)', text: '不客气，祝您游玩愉快！', translation: 'You\'re welcome. Enjoy your visit!' }
        ],
        exercises: [
          {
            id: 'zh-ex15-2-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how should the tourist get to the Forbidden City?',
            options: ['步行', '坐公交车', '坐出租车', '坐地铁一号线'],
            correctAnswer: '坐地铁一号线',
            explanation: 'The local person says 您可以坐地铁一号线 (you can take subway Line 1).'
          },
          {
            id: 'zh-ex15-2-2',
            type: 'matching',
            question: 'Match the Chinese direction inquiry phrases with their English meanings',
            pairs: [
              { left: '请问', right: 'excuse me/may I ask' },
              { left: '在哪里', right: 'where is' },
              { left: '怎么走', right: 'how to get to' },
              { left: '离这里远吗', right: 'is it far from here' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex15-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "Excuse me, how do I get to the train station?"',
            sourceText: 'Excuse me, how do I get to the train station?',
            targetLanguage: 'zh',
            correctAnswer: '请问，去火车站怎么走？',
            hints: ['Use 请问 for "excuse me"', '怎么走 means "how to get to"'],
            explanation: '请问，去火车站怎么走？ uses the polite inquiry structure with 请问 and asks about directions with 怎么走'
          },
          {
            id: 'zh-ex15-2-4',
            type: 'speaking',
            question: 'Practice asking: "Could you please tell me where the nearest bank is?"',
            correctAnswer: '请问，最近的银行在哪里？',
            explanation: 'This question uses 请问 for politeness and asks about the location of the nearest bank'
          },
          {
            id: 'zh-ex15-2-5',
            type: 'fillBlank',
            question: 'Complete: "麻烦您_____一遍，我应该往哪个方向走？" (Could you please repeat that? Which direction should I walk?)',
            options: ['说', '再说', '告诉', '指'],
            correctAnswer: '再说',
            explanation: '再说一遍 (zài shuō yí biàn) means "say again/repeat" in Chinese'
          }
        ]
      },
      {
        id: 'zh-15-3',
        title: '指路的表达方式 Giving Directions',
        description: 'Learn how to give clear and helpful directions in Chinese',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！Being able to give clear directions is just as important as asking for them. Today we'll learn how to guide others to their destinations using precise language, landmarks, and distance indicators. You'll master the vocabulary and structures needed to help others navigate Chinese cities with confidence!",
        keyPoints: [
          'Giving clear directional instructions',
          'Using landmarks and reference points',
          'Describing routes and distances',
          'Sequential direction expressions',
          'Confirming understanding'
        ],
        vocabulary: [
          { word: '指路', translation: 'to give directions', pronunciation: 'zhǐ lù' },
          { word: '往前走', translation: 'go forward', pronunciation: 'wǎng qián zǒu' },
          { word: '往后走', translation: 'go backward', pronunciation: 'wǎng hòu zǒu' },
          { word: '往左拐', translation: 'turn left', pronunciation: 'wǎng zuǒ guǎi' },
          { word: '往右拐', translation: 'turn right', pronunciation: 'wǎng yòu guǎi' },
          { word: '一直走', translation: 'go straight', pronunciation: 'yì zhí zǒu' },
          { word: '拐弯', translation: 'to turn', pronunciation: 'guǎi wān' },
          { word: '十字路口', translation: 'intersection', pronunciation: 'shí zì lù kǒu' },
          { word: '路口', translation: 'street corner', pronunciation: 'lù kǒu' },
          { word: '红绿灯', translation: 'traffic light', pronunciation: 'hóng lǜ dēng' },
          { word: '人行横道', translation: 'pedestrian crossing', pronunciation: 'rén xíng héng dào' },
          { word: '地标', translation: 'landmark', pronunciation: 'dì biāo' },
          { word: '公里', translation: 'kilometer', pronunciation: 'gōng lǐ' },
          { word: '米', translation: 'meter', pronunciation: 'mǐ' },
          { word: '步行', translation: 'on foot/walking', pronunciation: 'bù xíng' },
          { word: '大约', translation: 'approximately', pronunciation: 'dà yuē' },
          { word: '先...然后...', translation: 'first...then...', pronunciation: 'xiān...rán hòu...' },
          { word: '经过', translation: 'to pass by', pronunciation: 'jīng guò' }
        ],
        grammarPoints: [
          'The structure 往 (wǎng) + direction + 走/拐 (zǒu/guǎi) for movement instructions',
          'The structure 先...然后... (xiān...rán hòu...) for sequential directions',
          'The structure 一直 (yì zhí) + verb for continuous action',
          'The structure 在...旁边/对面 (zài...páng biān/duì miàn) for relative positions',
          'The structure 经过 (jīng guò) + landmark for passing locations'
        ],
        culturalNote: "When giving directions in China, people often use landmarks rather than street names, as landmarks are considered more reliable reference points. Chinese cities typically have wide avenues and major roads that run north-south and east-west, influenced by traditional city planning principles. In giving directions, Chinese people may use hand gestures extensively, pointing or indicating turns with hand movements. Distance is often described in terms of time rather than actual distance, especially for walking directions. For example, '走五分钟' (walk for five minutes) might be more common than '走300米' (walk 300 meters). Many Chinese cities have undergone rapid development, so locals might give directions based on both new and old landmarks, sometimes causing confusion for visitors.",
        dialogue: [
          { speaker: '游客 (Yóu kè)', text: '请问，去北京大学怎么走？', translation: 'Excuse me, how do I get to Peking University?' },
          { speaker: '当地人 (Dāngdì rén)', text: '您现在在哪里？', translation: 'Where are you now?' },
          { speaker: '游客 (Yóu kè)', text: '我在地铁四号线海淀黄庄站。', translation: 'I\'m at Haidian Huangzhuang Station on subway Line 4.' },
          { speaker: '当地人 (Dāngdì rén)', text: '好的，从这个地铁站出来后，您先往北走，一直沿着中关村大街走。', translation: 'Okay, after exiting this subway station, first walk north, continuing along Zhongguancun Street.' },
          { speaker: '当地人 (Dāngdì rén)', text: '走大约500米，您会看到一个大的十字路口，那里有一个肯德基。', translation: 'Walk about 500 meters, and you\'ll see a large intersection with a KFC.' },
          { speaker: '当地人 (Dāngdì rén)', text: '在那个路口往右拐，然后一直走，经过一个小公园。', translation: 'Turn right at that intersection, then keep walking, passing a small park.' },
          { speaker: '游客 (Yóu kè)', text: '往右拐是往东走，对吗？', translation: 'Turning right means going east, correct?' },
          { speaker: '当地人 (Dāngdì rén)', text: '对，往东走。过了公园后，再走大约10分钟，您就会看到北京大学的东门。', translation: 'Yes, going east. After passing the park, walk for about 10 more minutes, and you\'ll see the east gate of Peking University.' },
          { speaker: '游客 (Yóu kè)', text: '我可以坐公交车去吗？', translation: 'Can I take a bus there?' },
          { speaker: '当地人 (Dāngdì rén)', text: '可以，在地铁站外有一个公交站，您可以坐307路或者386路，在北大东门站下车。', translation: 'Yes, there\'s a bus stop outside the subway station. You can take bus 307 or 386 and get off at Peking University East Gate stop.' },
          { speaker: '游客 (Yóu kè)', text: '太感谢了！', translation: 'Thank you so much!' }
        ],
        exercises: [
          {
            id: 'zh-ex15-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what landmark will the tourist see at the large intersection?',
            options: ['麦当劳', '肯德基', '星巴克', '小公园'],
            correctAnswer: '肯德基',
            explanation: 'The local person says 您会看到一个大的十字路口，那里有一个肯德基 (you\'ll see a large intersection with a KFC).'
          },
          {
            id: 'zh-ex15-3-2',
            type: 'matching',
            question: 'Match the Chinese direction instruction terms with their English meanings',
            pairs: [
              { left: '往前走', right: 'go forward' },
              { left: '往右拐', right: 'turn right' },
              { left: '一直走', right: 'go straight' },
              { left: '经过', right: 'to pass by' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex15-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "First go straight, then turn left at the traffic light"',
            sourceText: 'First go straight, then turn left at the traffic light',
            targetLanguage: 'zh',
            correctAnswer: '先一直走，然后在红绿灯处往左拐',
            hints: ['Use 先...然后... for "first...then..."', '红绿灯 means "traffic light"'],
            explanation: '先一直走，然后在红绿灯处往左拐 uses the structure 先...然后... for sequential directions'
          },
          {
            id: 'zh-ex15-3-4',
            type: 'speaking',
            question: 'Practice giving these directions: "Walk about 200 meters, and you\'ll see a bank on your right"',
            correctAnswer: '走大约两百米，你会在右边看到一家银行',
            explanation: 'This sentence gives clear directions using distance and a landmark'
          },
          {
            id: 'zh-ex15-3-5',
            type: 'ordering',
            question: 'Put these direction instructions in a logical sequence',
            items: ['到了目的地', '往右拐', '一直走', '经过一个公园'],
            correctOrder: ['一直走', '往右拐', '经过一个公园', '到了目的地'],
            correctAnswer: '一直走 往右拐 经过一个公园 到了目的地',
            explanation: 'Logical direction sequence: go straight → turn right → pass a park → arrive at destination'
          }
        ]
      },
      {
        id: 'zh-15-4',
        title: '城市地标和场所 Urban Landmarks and Places',
        description: 'Learn vocabulary for common urban locations and landmarks',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 270,
        aiIntroduction: "很棒！Cities are filled with various landmarks and locations that serve as important reference points when navigating. Today we'll learn vocabulary for common urban places and landmarks in Chinese cities. This knowledge will help you both understand directions and describe your own location when asking for help!",
        keyPoints: [
          'Common urban landmark vocabulary',
          'Public facility and service location terminology',
          'Commercial and recreational place vocabulary',
          'Transportation hub terminology',
          'Cultural and historical landmark vocabulary'
        ],
        vocabulary: [
          { word: '地标', translation: 'landmark', pronunciation: 'dì biāo' },
          { word: '建筑物', translation: 'building', pronunciation: 'jiàn zhù wù' },
          { word: '十字路口', translation: 'intersection', pronunciation: 'shí zì lù kǒu' },
          { word: '路口', translation: 'street corner', pronunciation: 'lù kǒu' },
          { word: '广场', translation: 'square/plaza', pronunciation: 'guǎng chǎng' },
          { word: '公园', translation: 'park', pronunciation: 'gōng yuán' },
          { word: '购物中心', translation: 'shopping mall', pronunciation: 'gòu wù zhōng xīn' },
          { word: '超市', translation: 'supermarket', pronunciation: 'chāo shì' },
          { word: '银行', translation: 'bank', pronunciation: 'yín háng' },
          { word: '医院', translation: 'hospital', pronunciation: 'yī yuàn' },
          { word: '学校', translation: 'school', pronunciation: 'xué xiào' },
          { word: '图书馆', translation: 'library', pronunciation: 'tú shū guǎn' },
          { word: '博物馆', translation: 'museum', pronunciation: 'bó wù guǎn' },
          { word: '地铁站', translation: 'subway station', pronunciation: 'dì tiě zhàn' },
          { word: '公交车站', translation: 'bus stop', pronunciation: 'gōng jiāo chē zhàn' },
          { word: '火车站', translation: 'train station', pronunciation: 'huǒ chē zhàn' },
          { word: '饭店', translation: 'restaurant/hotel', pronunciation: 'fàn diàn' },
          { word: '咖啡馆', translation: 'café', pronunciation: 'kā fēi guǎn' },
          { word: '邮局', translation: 'post office', pronunciation: 'yóu jú' },
          { word: '警察局', translation: 'police station', pronunciation: 'jǐng chá jú' }
        ],
        grammarPoints: [
          'The structure 附近有 (fù jìn yǒu) for "there is/are nearby"',
          'The structure 在...旁边 (zài...páng biān) for "next to"',
          'The structure 从...到... (cóng...dào...) for describing routes between landmarks',
          'The structure 离...近/远 (lí...jìn/yuǎn) for describing distance from landmarks',
          'The structure 以...为标志 (yǐ...wéi biāo zhì) for using something as a marker'
        ],
        culturalNote: "Chinese cities have undergone rapid transformation in recent decades, creating an interesting mix of ancient landmarks and ultra-modern buildings. In major cities like Beijing and Shanghai, historical sites often exist alongside futuristic skyscrapers. When navigating Chinese cities, both traditional landmarks (like temples, pagodas, and city gates) and modern ones (like shopping malls and distinctive skyscrapers) serve as important reference points. Many Chinese cities have similar street naming patterns, with major roads often named after directions or nearby cities (like North Road, West Street, or Nanjing Road). In giving directions, Chinese people may reference both the old and new names of places, as many locations have been renamed over time. Commercial landmarks like McDonald's, KFC, or major local chains are commonly used as reference points due to their visibility and ubiquity.",
        dialogue: [
          { speaker: '游客 (Yóu kè)', text: '请问，附近有什么著名的景点吗？', translation: 'Excuse me, are there any famous attractions nearby?' },
          { speaker: '当地人 (Dāngdì rén)', text: '有的，这附近有很多景点。最近的是人民广场，离这里只有两个街区。', translation: 'Yes, there are many attractions in this area. The closest is People\'s Square, only two blocks from here.' },
          { speaker: '游客 (Yóu kè)', text: '人民广场附近有什么其他地方值得参观？', translation: 'What other places worth visiting are near People\'s Square?' },
          { speaker: '当地人 (Dāngdì rén)', text: '人民广场旁边有一个很大的博物馆，广场的北面是市政府大楼。', translation: 'There\'s a large museum next to People\'s Square, and the city government building is on the north side of the square.' },
          { speaker: '游客 (Yóu kè)', text: '我还想去购物，附近有购物中心吗？', translation: 'I also want to go shopping. Is there a shopping mall nearby?' },
          { speaker: '当地人 (Dāngdì rén)', text: '有，从人民广场往东走，有一个很大的购物中心，叫东方商城。', translation: 'Yes, walking east from People\'s Square, there\'s a large shopping mall called Oriental Mall.' },
          { speaker: '游客 (Yóu kè)', text: '我肚子有点饿，哪里有好吃的餐馆？', translation: 'I\'m a bit hungry. Where are there good restaurants?' },
          { speaker: '当地人 (Dāngdì rén)', text: '购物中心里有很多餐馆，或者您可以去南京路，那里的美食街有各种各样的餐馆。', translation: 'There are many restaurants in the shopping mall, or you can go to Nanjing Road, where the food street has all kinds of restaurants.' },
          { speaker: '游客 (Yóu kè)', text: '南京路怎么走？', translation: 'How do I get to Nanjing Road?' },
          { speaker: '当地人 (Dāngdì rén)', text: '您可以从人民广场坐地铁一号线，在南京路站下车。或者步行大约15分钟，沿着那条大路一直往南走就到了。', translation: 'You can take subway Line 1 from People\'s Square and get off at Nanjing Road Station. Or walk for about 15 minutes, going south along that main road.' }
        ],
        exercises: [
          {
            id: 'zh-ex15-4-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is located next to People\'s Square?',
            options: ['购物中心', '博物馆', '美食街', '地铁站'],
            correctAnswer: '博物馆',
            explanation: 'The local person says 人民广场旁边有一个很大的博物馆 (There\'s a large museum next to People\'s Square).'
          },
          {
            id: 'zh-ex15-4-2',
            type: 'matching',
            question: 'Match the Chinese urban place terms with their English meanings',
            pairs: [
              { left: '广场', right: 'square/plaza' },
              { left: '购物中心', right: 'shopping mall' },
              { left: '博物馆', right: 'museum' },
              { left: '地铁站', right: 'subway station' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex15-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "Is there a bank near the hotel?"',
            sourceText: 'Is there a bank near the hotel?',
            targetLanguage: 'zh',
            correctAnswer: '酒店附近有银行吗？',
            hints: ['Use 附近 for "near/nearby"', '银行 means "bank"'],
            explanation: '酒店附近有银行吗？ uses the structure 附近有 to ask about the existence of something nearby'
          },
          {
            id: 'zh-ex15-4-4',
            type: 'speaking',
            question: 'Practice saying: "The museum is on the north side of the square"',
            correctAnswer: '博物馆在广场的北面',
            explanation: 'This sentence uses 在...北面 to describe the location of the museum relative to the square'
          },
          {
            id: 'zh-ex15-4-5',
            type: 'fillBlank',
            question: 'Complete: "从人民广场往_____走，有一个很大的购物中心。" (Walking east from People\'s Square, there\'s a large shopping mall.)',
            options: ['东', '南', '西', '北'],
            correctAnswer: '东',
            explanation: '东 (dōng) means "east" in Chinese'
          }
        ]
      },
      {
        id: 'zh-15-5',
        title: '使用地图和导航 Using Maps and Navigation',
        description: 'Learn to read maps and use navigation tools in Chinese',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "太棒了！In today's digital age, maps and navigation apps are essential tools for finding your way. Today we'll learn how to read maps, use navigation apps, and understand directions in Chinese. These practical skills will help you navigate Chinese cities independently, even if your speaking skills are still developing!",
        keyPoints: [
          'Map reading vocabulary and skills',
          'Digital navigation app terminology',
          'Understanding written directions',
          'Map symbols and legends in Chinese',
          'Asking for help with maps and navigation'
        ],
        vocabulary: [
          { word: '地图', translation: 'map', pronunciation: 'dì tú' },
          { word: '电子地图', translation: 'digital map', pronunciation: 'diàn zǐ dì tú' },
          { word: '导航', translation: 'navigation', pronunciation: 'dǎo háng' },
          { word: '导航软件', translation: 'navigation app', pronunciation: 'dǎo háng ruǎn jiàn' },
          { word: '定位', translation: 'to locate/positioning', pronunciation: 'dìng wèi' },
          { word: '搜索', translation: 'to search', pronunciation: 'sōu suǒ' },
          { word: '路线', translation: 'route', pronunciation: 'lù xiàn' },
          { word: '最短路线', translation: 'shortest route', pronunciation: 'zuì duǎn lù xiàn' },
          { word: '最快路线', translation: 'fastest route', pronunciation: 'zuì kuài lù xiàn' },
          { word: '公里', translation: 'kilometer', pronunciation: 'gōng lǐ' },
          { word: '米', translation: 'meter', pronunciation: 'mǐ' },
          { word: '指南针', translation: 'compass', pronunciation: 'zhǐ nán zhēn' },
          { word: '比例尺', translation: 'scale (on map)', pronunciation: 'bǐ lì chǐ' },
          { word: '图例', translation: 'legend (on map)', pronunciation: 'tú lì' },
          { word: '放大', translation: 'to zoom in', pronunciation: 'fàng dà' },
          { word: '缩小', translation: 'to zoom out', pronunciation: 'suō xiǎo' },
          { word: '目的地', translation: 'destination', pronunciation: 'mù dì dì' },
          { word: '起点', translation: 'starting point', pronunciation: 'qǐ diǎn' },
          { word: '终点', translation: 'end point', pronunciation: 'zhōng diǎn' },
          { word: '当前位置', translation: 'current location', pronunciation: 'dāng qián wèi zhì' }
        ],
        grammarPoints: [
          'The structure 怎么用 (zěnme yòng) for asking how to use something',
          'The structure 请帮我 (qǐng bāng wǒ) for asking for help',
          'The structure 按照 (àn zhào) for following instructions',
          'The structure 根据 (gēn jù) for "according to"',
          'The structure 先...再... (xiān...zài...) for sequential instructions'
        ],
        culturalNote: "Navigation in China has some unique characteristics. Chinese mapping apps like Baidu Maps and Gaode Maps (AutoNavi) dominate the market, as Google Maps has limited functionality in mainland China. These apps are highly adapted to local conditions, with features like indoor mall navigation and integration with public transportation real-time data. Chinese addresses typically follow a format from largest to smallest unit: province/city, district, street, number, building, room. When using navigation apps in China, you'll notice that voice directions are very detailed, often referencing landmarks and providing warnings about complex intersections. Many Chinese cities have undergone rapid development, so digital maps are updated frequently to reflect new roads and buildings. Paper maps are increasingly rare, with most Chinese people relying exclusively on smartphone navigation.",
        dialogue: [
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '请问，你能帮我看一下这个地图吗？我想去天坛公园。', translation: 'Excuse me, could you help me look at this map? I want to go to the Temple of Heaven Park.' },
          { speaker: '当地人 (Dāngdì rén)', text: '当然可以。您现在在这里，天坛公园在这个位置。', translation: 'Of course. You\'re here now, and the Temple of Heaven Park is at this location.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '哦，我明白了。请问，有没有好用的中文导航软件推荐？', translation: 'Oh, I understand. Is there a good Chinese navigation app you recommend?' },
          { speaker: '当地人 (Dāngdì rén)', text: '在中国，大多数人用百度地图或者高德地图。这两个都有英文界面，很方便。', translation: 'In China, most people use Baidu Maps or Gaode Maps. Both have English interfaces, very convenient.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '我已经下载了百度地图，但是不太会用。怎么搜索目的地？', translation: 'I\'ve already downloaded Baidu Maps, but I\'m not sure how to use it. How do I search for a destination?' },
          { speaker: '当地人 (Dāngdì rén)', text: '很简单，您先点击搜索框，然后输入"天坛公园"，就会出现相关结果。', translation: 'It\'s simple. First click on the search box, then type "Temple of Heaven Park", and related results will appear.' },
          { speaker: '当地人 (Dāngdì rén)', text: '选择目的地后，点击"路线"，然后选择交通方式：步行、公交、地铁或者打车。', translation: 'After selecting the destination, click "Route", then choose the transportation mode: walking, bus, subway, or taxi.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '我想坐地铁去，应该选择哪条路线？', translation: 'I want to go by subway. Which route should I choose?' },
          { speaker: '当地人 (Dāngdì rén)', text: '系统会显示几条路线，通常第一条是最快的。您可以看到每条路线需要多长时间，有几次换乘。', translation: 'The system will show several routes, usually the first one is the fastest. You can see how long each route takes and how many transfers there are.' },
          { speaker: '外国游客 (Wàiguó yóu kè)', text: '太感谢了！这对我帮助很大。', translation: 'Thank you so much! This is very helpful to me.' }
        ],
        exercises: [
          {
            id: 'zh-ex15-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, which navigation apps are commonly used in China?',
            options: ['谷歌地图和苹果地图', '百度地图和高德地图', '微信地图和支付宝地图', '腾讯地图和搜狗地图'],
            correctAnswer: '百度地图和高德地图',
            explanation: 'The local person says 在中国，大多数人用百度地图或者高德地图 (In China, most people use Baidu Maps or Gaode Maps).'
          },
          {
            id: 'zh-ex15-5-2',
            type: 'matching',
            question: 'Match the Chinese navigation terms with their English meanings',
            pairs: [
              { left: '导航', right: 'navigation' },
              { left: '路线', right: 'route' },
              { left: '目的地', right: 'destination' },
              { left: '当前位置', right: 'current location' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex15-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "Can you help me find the shortest route to the museum?"',
            sourceText: 'Can you help me find the shortest route to the museum?',
            targetLanguage: 'zh',
            correctAnswer: '你能帮我找到去博物馆的最短路线吗？',
            hints: ['Use 能帮我 for "can you help me"', '最短路线 means "shortest route"'],
            explanation: '你能帮我找到去博物馆的最短路线吗？ correctly asks for assistance finding the shortest route'
          },
          {
            id: 'zh-ex15-5-4',
            type: 'speaking',
            question: 'Practice saying: "According to the map, the restaurant is 500 meters from here"',
            correctAnswer: '根据地图，餐馆离这里五百米',
            explanation: 'This sentence uses 根据 (gēn jù) to reference the map as the source of information'
          },
          {
            id: 'zh-ex15-5-5',
            type: 'fillBlank',
            question: 'Complete: "选择目的地后，点击"_____"，然后选择交通方式。" (After selecting the destination, click "Route", then choose the transportation mode.)',
            options: ['搜索', '路线', '导航', '地图'],
            correctAnswer: '路线',
            explanation: '路线 (lù xiàn) means "route" and is the appropriate term in navigation apps'
          }
        ]
      },
      {
        id: 'zh-15-6',
        title: '复习与实践：问路情景 Review and Practice: Direction Scenarios',
        description: 'Consolidate your learning with comprehensive review and real-life scenarios',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 350,
        aiIntroduction: "恭喜你！You've learned so much about asking for and giving directions in Chinese! Now let's put everything together in realistic scenarios. This comprehensive practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to navigate Chinese cities with confidence!",
        keyPoints: [
          'Integrating direction vocabulary in context',
          'Applying grammar in complex navigation scenarios',
          'Handling various direction-related situations',
          'Solving common navigation problems',
          'Demonstrating cultural awareness in direction interactions'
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
        culturalNote: "Navigating in China requires both linguistic skills and cultural awareness. Understanding the Chinese approach to giving directions - which often emphasizes landmarks over street names and may include approximate rather than exact distances - will help you interpret the guidance you receive. Chinese cities are constantly evolving, with new buildings, roads, and subway lines appearing regularly. This rapid development means that even locals sometimes get confused in newer areas. Digital navigation tools have become essential in modern China, with most people relying on smartphone apps rather than paper maps or memorized routes. Being able to use these tools, even with limited Chinese language skills, can significantly enhance your ability to navigate independently.",
        dialogue: [
          { speaker: '场景一：问路去博物馆 (Scene 1: Asking for Directions to a Museum)', text: '', translation: '' },
          { speaker: '游客 (Yóu kè)', text: '您好！请问，上海博物馆怎么走？', translation: 'Hello! How do I get to Shanghai Museum?' },
          { speaker: '路人 (Lù rén)', text: '您现在在南京路，对吧？上海博物馆在人民广场，不太远。', translation: 'You\'re on Nanjing Road now, right? Shanghai Museum is at People\'s Square, not too far.' },
          { speaker: '游客 (Yóu kè)', text: '是的，我在南京路。我应该怎么走？', translation: 'Yes, I\'m on Nanjing Road. How should I go?' },
          { speaker: '路人 (Lù rén)', text: '您可以沿着南京路往西走，大约10分钟就到人民广场了。博物馆就在广场的南边。', translation: 'You can walk west along Nanjing Road, and you\'ll reach People\'s Square in about 10 minutes. The museum is on the south side of the square.' },
          { speaker: '场景二：地铁站寻路 (Scene 2: Finding Way in Subway Station)', text: '', translation: '' },
          { speaker: '游客 (Yóu kè)', text: '请问，2号线的站台在哪里？', translation: 'Excuse me, where is the platform for Line 2?' },
          { speaker: '工作人员 (Gōng zuò rén yuán)', text: '您现在在1号线，需要换乘。请先往上走，然后按照蓝色的2号线标志走。', translation: 'You\'re currently on Line 1 and need to transfer. Please go upstairs first, then follow the blue Line 2 signs.' },
          { speaker: '游客 (Yóu kè)', text: '我要去静安寺站，是往哪个方向？', translation: 'I want to go to Jing\'an Temple Station. Which direction should I take?' },
          { speaker: '工作人员 (Gōng zuò rén yuán)', text: '您需要乘坐2号线往浦东方向的车。站台上有指示牌，写着终点站的名字。', translation: 'You need to take Line 2 in the Pudong direction. There are signs on the platform showing the terminal station name.' },
          { speaker: '场景三：使用导航软件 (Scene 3: Using Navigation App)', text: '', translation: '' },
          { speaker: '游客 (Yóu kè)', text: '我的导航软件显示有两条路线去外滩，一条是坐地铁，一条是步行。你觉得哪条更好？', translation: 'My navigation app shows two routes to the Bund, one by subway and one on foot. Which do you think is better?' },
          { speaker: '酒店前台 (Jiǔ diàn qián tái)', text: '现在是下午，人很多，建议您坐地铁。从这里到外滩，步行至少要40分钟。', translation: 'It\'s afternoon now and there are many people. I suggest taking the subway. Walking from here to the Bund would take at least 40 minutes.' },
          { speaker: '游客 (Yóu kè)', text: '好的。导航显示我需要在南京东路站下车，然后往东走。这对吗？', translation: 'Okay. The navigation shows I need to get off at East Nanjing Road Station, then walk east. Is this correct?' },
          { speaker: '酒店前台 (Jiǔ diàn qián tái)', text: '是的，下车后往东走大约10分钟就能看到黄浦江和外滩的建筑群了。', translation: 'Yes, after getting off, walk east for about 10 minutes and you\'ll see the Huangpu River and the buildings of the Bund.' }
        ],
        exercises: [
          {
            id: 'zh-ex15-6-1',
            type: 'multipleChoice',
            question: 'In Scene 1, where is Shanghai Museum located?',
            options: ['南京路', '人民广场的南边', '人民广场的北边', '外滩'],
            correctAnswer: '人民广场的南边',
            explanation: 'The person says 博物馆就在广场的南边 (The museum is on the south side of the square).'
          },
          {
            id: 'zh-ex15-6-2',
            type: 'ordering',
            question: 'Put these subway navigation instructions in the correct sequence',
            items: ['按照蓝色的2号线标志走', '往上走', '乘坐往浦东方向的车', '看站台上的指示牌'],
            correctOrder: ['往上走', '按照蓝色的2号线标志走', '看站台上的指示牌', '乘坐往浦东方向的车'],
            correctAnswer: '往上走 按照蓝色的2号线标志走 看站台上的指示牌 乘坐往浦东方向的车',
            explanation: 'The correct sequence for subway navigation is: go upstairs → follow Line 2 signs → check platform signs → take train in the Pudong direction'
          },
          {
            id: 'zh-ex15-6-3',
            type: 'translation',
            question: 'Translate this complex direction to Chinese: "After exiting the subway station, walk north for about 200 meters, then turn right at the traffic light, and you\'ll see the museum on your left"',
            sourceText: 'After exiting the subway station, walk north for about 200 meters, then turn right at the traffic light, and you\'ll see the museum on your left',
            targetLanguage: 'zh',
            correctAnswer: '出了地铁站后，往北走大约两百米，然后在红绿灯处往右拐，你会在左边看到博物馆',
            hints: ['Use 出了...后 for "after exiting"', '往北走 means "walk north"', '红绿灯处 means "at the traffic light"'],
            explanation: 'This complex direction combines multiple location references and sequential instructions'
          },
          {
            id: 'zh-ex15-6-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "According to the navigation app, we should first take subway Line 1 to People\'s Square, then transfer to Line 2 and go three stops to reach our destination"',
            correctAnswer: '根据导航软件，我们应该先坐一号线到人民广场，然后换乘二号线再坐三站就到目的地了',
            explanation: 'This sentence combines transportation instructions with transfer information and destination details'
          },
          {
            id: 'zh-ex15-6-5',
            type: 'writing',
            question: 'Write a paragraph giving directions from your current location to a famous landmark in a Chinese city',
            correctAnswer: '从我们现在的位置去天安门广场，你可以先往南走到王府井地铁站，大约需要五分钟。然后乘坐一号线，在天安门东站下车。出站后，往西走约三百米，经过一个十字路口，你会看到天安门广场的入口。整个行程大约需要三十分钟。如果你迷路了，可以问警察或者看地图上的指示牌。',
            explanation: 'Excellent! You\'ve created comprehensive directions that include transportation methods, landmarks, distances, and time estimates.'
          }
        ]
      }
    ]
  };
  
  export { chapterFifteen, type Chapter, type Exercise, type Lesson };
