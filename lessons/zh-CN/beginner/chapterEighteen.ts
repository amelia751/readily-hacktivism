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
  
  const chapterEighteen: Chapter = {
    id: 'zh-beginner-18',
    title: '租房子 Renting an Apartment',
    description: 'Find housing and discuss living arrangements in Chinese',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 180, // 3 hours total
    difficulty: 'A2',
    culturalTheme: 'Chinese Housing Culture and Rental Practices',
    objectives: [
      'Master housing and apartment vocabulary',
      'Learn to describe living spaces and amenities',
      'Understand rental terms and conditions in Chinese',
      'Develop skills for negotiating rent and utilities',
      'Appreciate Chinese housing customs and preferences'
    ],
    totalXP: 1200,
    lessons: [
      {
        id: 'zh-18-1',
        title: '房屋类型和设施 Housing Types and Facilities',
        description: 'Learn vocabulary for different types of housing and amenities',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！Finding a suitable place to live is an essential life skill. Today we'll explore different types of housing in China and the vocabulary for various home facilities and amenities. You'll learn to describe living spaces and understand housing options in Chinese cities!",
        keyPoints: [
          'Types of housing in Chinese cities',
          'Room and living space vocabulary',
          'Home facilities and amenities terminology',
          'Housing location and environment descriptions',
          'Understanding Chinese housing preferences'
        ],
        vocabulary: [
          { word: '公寓', translation: 'apartment', pronunciation: 'gōng yù' },
          { word: '单元房', translation: 'unit apartment', pronunciation: 'dān yuán fáng' },
          { word: '别墅', translation: 'villa/house', pronunciation: 'bié shù' },
          { word: '合租房', translation: 'shared apartment', pronunciation: 'hé zū fáng' },
          { word: '卧室', translation: 'bedroom', pronunciation: 'wò shì' },
          { word: '客厅', translation: 'living room', pronunciation: 'kè tīng' },
          { word: '厨房', translation: 'kitchen', pronunciation: 'chú fáng' },
          { word: '卫生间', translation: 'bathroom', pronunciation: 'wèi shēng jiān' },
          { word: '阳台', translation: 'balcony', pronunciation: 'yáng tái' },
          { word: '电梯', translation: 'elevator', pronunciation: 'diàn tī' },
          { word: '空调', translation: 'air conditioner', pronunciation: 'kōng tiáo' },
          { word: '暖气', translation: 'heating', pronunciation: 'nuǎn qì' },
          { word: '冰箱', translation: 'refrigerator', pronunciation: 'bīng xiāng' },
          { word: '洗衣机', translation: 'washing machine', pronunciation: 'xǐ yī jī' },
          { word: '家具', translation: 'furniture', pronunciation: 'jiā jù' },
          { word: '装修', translation: 'decoration/renovation', pronunciation: 'zhuāng xiū' },
          { word: '新装修', translation: 'newly renovated', pronunciation: 'xīn zhuāng xiū' },
          { word: '老小区', translation: 'old residential area', pronunciation: 'lǎo xiǎo qū' },
          { word: '新小区', translation: 'new residential area', pronunciation: 'xīn xiǎo qū' }
        ],
        grammarPoints: [
          'The structure 有没有 (yǒu méi yǒu) for asking about availability',
          'Measure words for rooms and housing units',
          'The structure 带 (dài) + noun for "with/including"',
          'The structure 又...又... (yòu...yòu...) for "both...and..."',
          'The structure 离...近/远 (lí...jìn/yuǎn) for describing distance'
        ],
        culturalNote: "Housing in Chinese cities varies greatly, from traditional courtyard homes (四合院, sì hé yuàn) to ultra-modern high-rises. Most urban Chinese live in apartment buildings within residential compounds (小区, xiǎo qū) that often include security, gardens, and sometimes shops. In northern China, centralized heating (集中供暖, jí zhōng gòng nuǎn) is common in winter, while southern regions typically rely on individual heating units. Chinese apartments are often sold as empty shells (毛坯房, máo pī fáng) without any interior finishes, requiring significant renovation before moving in. Many young professionals in expensive cities like Beijing and Shanghai share apartments to reduce costs.",
        dialogue: [
          { speaker: '王先生 (Wáng xiānsheng)', text: '您好，我想了解一下你们有什么类型的房子出租？', translation: 'Hello, I\'d like to know what types of housing you have for rent?' },
          { speaker: '房产中介 (Fáng chǎn zhōng jiè)', text: '我们有公寓、单元房和合租房。您需要什么样的？', translation: 'We have apartments, unit apartments, and shared apartments. What kind do you need?' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '我想租一套两居室的公寓，最好有电梯。', translation: 'I want to rent a two-bedroom apartment, preferably with an elevator.' },
          { speaker: '房产中介 (Fáng chǎn zhōng jiè)', text: '好的。您对位置有什么要求？', translation: 'Okay. Do you have any requirements for the location?' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '最好离地铁站近一点，方便上班。', translation: 'Preferably close to a subway station for convenient commuting.' },
          { speaker: '房产中介 (Fáng chǎn zhōng jiè)', text: '我们有一套两居室的公寓，离地铁站只有五分钟步行距离。有客厅、厨房和一个卫生间。', translation: 'We have a two-bedroom apartment that\'s only a five-minute walk from the subway station. It has a living room, kitchen, and one bathroom.' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '有阳台吗？家电齐全吗？', translation: 'Is there a balcony? Are the appliances complete?' },
          { speaker: '房产中介 (Fáng chǎn zhōng jiè)', text: '有阳台，而且家电齐全，包括空调、冰箱和洗衣机。装修也很新。', translation: 'Yes, there\'s a balcony, and the appliances are complete, including air conditioning, refrigerator, and washing machine. The decoration is also very new.' },
          { speaker: '王先生 (Wáng xiānsheng)', text: '听起来不错。我什么时候可以去看房？', translation: 'Sounds good. When can I go see the apartment?' },
          { speaker: '房产中介 (Fáng chǎn zhōng jiè)', text: '明天下午方便吗？我可以带您去看。', translation: 'Is tomorrow afternoon convenient? I can take you to see it.' }
        ],
        exercises: [
          {
            id: 'zh-ex18-1-1',
            type: 'multipleChoice',
            question: 'What type of apartment is Mr. Wang looking for?',
            options: ['一居室的公寓', '两居室的公寓', '三居室的公寓', '合租房'],
            correctAnswer: '两居室的公寓',
            explanation: 'Mr. Wang says 我想租一套两居室的公寓 (I want to rent a two-bedroom apartment).'
          },
          {
            id: 'zh-ex18-1-2',
            type: 'matching',
            question: 'Match the Chinese housing terms with their English meanings',
            pairs: [
              { left: '卧室', right: 'bedroom' },
              { left: '客厅', right: 'living room' },
              { left: '阳台', right: 'balcony' },
              { left: '电梯', right: 'elevator' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex18-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "This apartment has two bedrooms, one living room, and one bathroom"',
            sourceText: 'This apartment has two bedrooms, one living room, and one bathroom',
            targetLanguage: 'zh',
            correctAnswer: '这套公寓有两个卧室，一个客厅和一个卫生间',
            hints: ['Use 套 as the measure word for apartments', '卧室 means "bedroom"'],
            explanation: '这套公寓有两个卧室，一个客厅和一个卫生间 correctly describes the layout of an apartment'
          },
          {
            id: 'zh-ex18-1-4',
            type: 'speaking',
            question: 'Practice asking: "Does the apartment have air conditioning and heating?"',
            correctAnswer: '公寓有没有空调和暖气？',
            explanation: 'This question uses 有没有 to ask about the availability of specific amenities'
          },
          {
            id: 'zh-ex18-1-5',
            type: 'fillBlank',
            question: 'Complete: "这套公寓离地铁站_____，很方便。" (This apartment is close to the subway station, very convenient.)',
            options: ['很近', '很远', '很大', '很小'],
            correctAnswer: '很近',
            explanation: '很近 (hěn jìn) means "very close" and is used to describe proximity to locations'
          }
        ]
      },
      {
        id: 'zh-18-2',
        title: '租金和合同 Rent and Contracts',
        description: 'Discuss rental terms, prices, and lease agreements',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "很好！Understanding rental terms and contracts is crucial when renting an apartment. Today we'll learn how to discuss rent, security deposits, lease duration, and other important contract details in Chinese. These practical skills will help you navigate the rental process with confidence!",
        keyPoints: [
          'Rental price and payment vocabulary',
          'Security deposit and fee terminology',
          'Lease duration and contract terms',
          'Negotiating rental conditions',
          'Understanding Chinese rental practices'
        ],
        vocabulary: [
          { word: '租金', translation: 'rent', pronunciation: 'zū jīn' },
          { word: '月租', translation: 'monthly rent', pronunciation: 'yuè zū' },
          { word: '押金', translation: 'security deposit', pronunciation: 'yā jīn' },
          { word: '合同', translation: 'contract', pronunciation: 'hé tong' },
          { word: '租期', translation: 'lease term', pronunciation: 'zū qī' },
          { word: '签合同', translation: 'to sign a contract', pronunciation: 'qiān hé tong' },
          { word: '水电费', translation: 'utilities (water & electricity)', pronunciation: 'shuǐ diàn fèi' },
          { word: '物业费', translation: 'property management fee', pronunciation: 'wù yè fèi' },
          { word: '网费', translation: 'internet fee', pronunciation: 'wǎng fèi' },
          { word: '燃气费', translation: 'gas fee', pronunciation: 'rán qì fèi' },
          { word: '包含', translation: 'to include', pronunciation: 'bāo hán' },
          { word: '不包含', translation: 'not include', pronunciation: 'bù bāo hán' },
          { word: '提前退租', translation: 'early termination', pronunciation: 'tí qián tuì zū' },
          { word: '续租', translation: 'to renew lease', pronunciation: 'xù zū' },
          { word: '涨租', translation: 'rent increase', pronunciation: 'zhǎng zū' },
          { word: '中介费', translation: 'agent fee', pronunciation: 'zhōng jiè fèi' }
        ],
        grammarPoints: [
          'The structure 每月/每年 (měi yuè/měi nián) for recurring payments',
          'The structure 一共 (yí gòng) for total amounts',
          'The structure 除了...以外 (chú le...yǐ wài) for "besides/in addition to"',
          'The structure 如果...就... (rú guǒ...jiù...) for conditional clauses in contracts',
          'The structure 必须 (bì xū) for obligations'
        ],
        culturalNote: "Rental practices in China have some unique characteristics. Rent is often paid several months in advance, with a common arrangement being 'pay three months, deposit one month' (押一付三, yā yī fù sān). Rental contracts typically run for one year, with penalties for early termination. In major cities, many landlords use real estate agents (中介, zhōng jiè), who charge a fee equivalent to one month's rent. Utilities are usually not included in the rent and are paid separately by the tenant. Rental increases upon renewal are common, especially in rapidly developing areas. Many Chinese landlords prefer not to provide official rental receipts (发票, fā piào) to avoid taxes, which can be an issue for foreigners who need documentation for visa purposes.",
        dialogue: [
          { speaker: '租客 (Zū kè)', text: '这套公寓的月租是多少？', translation: 'How much is the monthly rent for this apartment?' },
          { speaker: '房东 (Fáng dōng)', text: '月租是三千五百元。', translation: 'The monthly rent is 3,500 yuan.' },
          { speaker: '租客 (Zū kè)', text: '押金是多少？', translation: 'How much is the security deposit?' },
          { speaker: '房东 (Fáng dōng)', text: '押金是一个月的租金，也就是三千五百元。我们通常是押一付三。', translation: 'The security deposit is one month\'s rent, which is 3,500 yuan. We usually require one month\'s deposit and three months\' rent in advance.' },
          { speaker: '租客 (Zū kè)', text: '租金包含水电费和物业费吗？', translation: 'Does the rent include utilities and property management fees?' },
          { speaker: '房东 (Fáng dōng)', text: '不包含。水电费和物业费需要您自己支付。物业费是每月两百元。', translation: 'No, it doesn\'t. You need to pay utilities and property management fees yourself. The property management fee is 200 yuan per month.' },
          { speaker: '租客 (Zū kè)', text: '租期是多久？', translation: 'How long is the lease term?' },
          { speaker: '房东 (Fáng dōng)', text: '通常是一年。如果您想提前退租，需要提前一个月通知，并且可能会扣除部分押金。', translation: 'Usually one year. If you want to terminate early, you need to give one month\'s notice, and part of the deposit may be deducted.' },
          { speaker: '租客 (Zū kè)', text: '我可以看一下合同吗？', translation: 'Can I see the contract?' },
          { speaker: '房东 (Fáng dōng)', text: '当然可以。这是合同，请您仔细阅读。如果没有问题，我们可以签合同，您可以付款，然后拿钥匙。', translation: 'Of course. Here\'s the contract, please read it carefully. If there are no issues, we can sign the contract, you can make the payment, and then get the keys.' }
        ],
        exercises: [
          {
            id: 'zh-ex18-2-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what does "押一付三" mean?',
            options: ['一个月的租金和三个月的押金', '三个月的租金和一个月的押金', '一年的租金分三次付', '三年的租金一次付清'],
            correctAnswer: '一个月的押金和三个月的租金',
            explanation: 'The landlord explains that they require one month\'s deposit and three months\' rent in advance.'
          },
          {
            id: 'zh-ex18-2-2',
            type: 'matching',
            question: 'Match the Chinese rental terms with their English meanings',
            pairs: [
              { left: '租金', right: 'rent' },
              { left: '押金', right: 'security deposit' },
              { left: '合同', right: 'contract' },
              { left: '物业费', right: 'property management fee' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex18-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "The rent doesn\'t include utilities"',
            sourceText: 'The rent doesn\'t include utilities',
            targetLanguage: 'zh',
            correctAnswer: '租金不包含水电费',
            hints: ['Use 不包含 for "doesn\'t include"', '水电费 means "utilities"'],
            explanation: '租金不包含水电费 correctly states that utilities are not included in the rent'
          },
          {
            id: 'zh-ex18-2-4',
            type: 'speaking',
            question: 'Practice asking: "How much is the monthly rent and security deposit?"',
            correctAnswer: '月租和押金是多少？',
            explanation: 'This question asks about both the monthly rent and security deposit amount'
          },
          {
            id: 'zh-ex18-2-5',
            type: 'fillBlank',
            question: 'Complete: "如果您想提前退租，需要提前一个月_____。" (If you want to terminate early, you need to give one month\'s notice.)',
            options: ['付款', '通知', '搬家', '续租'],
            correctAnswer: '通知',
            explanation: '通知 (tōng zhī) means "to notify/give notice" and is the appropriate term for informing about early termination'
          }
        ]
      },
      {
        id: 'zh-18-3',
        title: '看房和选择 Viewing and Choosing Apartments',
        description: 'Learn to view apartments and make informed housing decisions',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！Viewing apartments and making informed housing decisions is a crucial step in the rental process. Today we'll learn how to schedule viewings, ask important questions during visits, and evaluate housing options in Chinese. These skills will help you find the perfect place to call home!",
        keyPoints: [
          'Scheduling and conducting apartment viewings',
          'Asking questions about property features and conditions',
          'Evaluating neighborhood and surroundings',
          'Comparing different housing options',
          'Making informed rental decisions'
        ],
        vocabulary: [
          { word: '看房', translation: 'to view an apartment', pronunciation: 'kàn fáng' },
          { word: '预约', translation: 'to make an appointment', pronunciation: 'yù yuē' },
          { word: '房源', translation: 'housing source/listing', pronunciation: 'fáng yuán' },
          { word: '实地考察', translation: 'on-site inspection', pronunciation: 'shí dì kǎo chá' },
          { word: '采光', translation: 'natural lighting', pronunciation: 'cǎi guāng' },
          { word: '通风', translation: 'ventilation', pronunciation: 'tōng fēng' },
          { word: '噪音', translation: 'noise', pronunciation: 'zào yīn' },
          { word: '安静', translation: 'quiet', pronunciation: 'ān jìng' },
          { word: '周边', translation: 'surrounding area', pronunciation: 'zhōu biān' },
          { word: '交通便利', translation: 'convenient transportation', pronunciation: 'jiāo tōng biàn lì' },
          { word: '购物方便', translation: 'convenient shopping', pronunciation: 'gòu wù fāng biàn' },
          { word: '安全', translation: 'safe', pronunciation: 'ān quán' },
          { word: '小区', translation: 'residential community', pronunciation: 'xiǎo qū' },
          { word: '楼层', translation: 'floor level', pronunciation: 'lóu céng' },
          { word: '朝向', translation: 'orientation/facing direction', pronunciation: 'cháo xiàng' },
          { word: '南北通透', translation: 'north-south facing (good ventilation)', pronunciation: 'nán běi tōng tòu' }
        ],
        grammarPoints: [
          'The structure 越...越好 (yuè...yuè hǎo) for preferences',
          'The structure 一方面...另一方面... (yī fāng miàn...lìng yī fāng miàn...) for comparing aspects',
          'The structure 虽然...但是... (suī rán...dàn shì...) for weighing pros and cons',
          'The structure 不仅...而且... (bù jǐn...ér qiě...) for listing multiple advantages',
          'The structure 对...来说 (duì...lái shuō) for expressing importance to someone'
        ],
        culturalNote: "When viewing apartments in China, several factors are particularly important to Chinese renters. Orientation is crucial, with south-facing apartments (朝南, cháo nán) being most desirable for maximum sunlight. Apartments with windows on both north and south sides (南北通透, nán běi tōng tòu) are highly valued for good ventilation and light. Many Chinese believe living on certain floor numbers brings good or bad luck - 4th floors are often avoided as the word for 'four' (四, sì) sounds similar to 'death' (死, sǐ), while 8th floors are desirable as 'eight' (八, bā) sounds like 'prosperity' (发, fā). Feng shui principles may influence housing choices, with considerations about the arrangement of doors, windows, and furniture. Chinese renters often prioritize proximity to public transportation, especially subway stations, given the traffic congestion in major cities.",
        dialogue: [
          { speaker: '租客 (Zū kè)', text: '您好，我想预约看一下您网站上的那套两居室公寓。', translation: 'Hello, I\'d like to make an appointment to view that two-bedroom apartment on your website.' },
          { speaker: '中介 (Zhōng jiè)', text: '好的，您什么时候有空？', translation: 'Okay, when are you available?' },
          { speaker: '租客 (Zū kè)', text: '明天下午三点可以吗？', translation: 'Is tomorrow at 3 PM okay?' },
          { speaker: '中介 (Zhōng jiè)', text: '没问题。我们明天在小区门口见面。', translation: 'No problem. Let\'s meet at the entrance of the residential community tomorrow.' },
          { speaker: '第二天 (The next day)', text: '', translation: '' },
          { speaker: '中介 (Zhōng jiè)', text: '这套公寓在五楼，朝南，采光很好。', translation: 'This apartment is on the fifth floor, south-facing, with good natural lighting.' },
          { speaker: '租客 (Zū kè)', text: '噪音怎么样？周围环境安静吗？', translation: 'How\'s the noise? Is the surrounding environment quiet?' },
          { speaker: '中介 (Zhōng jiè)', text: '这个小区很安静，而且安全。周边有超市、餐馆，生活很方便。', translation: 'This residential community is very quiet and safe. There are supermarkets and restaurants nearby, making daily life very convenient.' },
          { speaker: '租客 (Zū kè)', text: '厨房和卫生间的设施都正常吗？', translation: 'Are the facilities in the kitchen and bathroom all working properly?' },
          { speaker: '中介 (Zhōng jiè)', text: '是的，都很好。您可以检查一下水龙头和淋浴。', translation: 'Yes, they\'re all good. You can check the faucets and shower.' },
          { speaker: '租客 (Zū kè)', text: '这里离最近的地铁站有多远？', translation: 'How far is it from the nearest subway station?' },
          { speaker: '中介 (Zhōng jiè)', text: '步行大约十分钟。这个位置交通很便利，有三条公交线路。', translation: 'About a ten-minute walk. This location has very convenient transportation with three bus routes.' },
          { speaker: '租客 (Zū kè)', text: '我很喜欢这套公寓。采光好，位置也不错。我需要考虑一下，明天给您答复。', translation: 'I really like this apartment. The lighting is good, and the location is nice. I need to think about it and will give you an answer tomorrow.' }
        ],
        exercises: [
          {
            id: 'zh-ex18-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what floor is the apartment on?',
            options: ['三楼', '四楼', '五楼', '六楼'],
            correctAnswer: '五楼',
            explanation: 'The agent says 这套公寓在五楼 (This apartment is on the fifth floor).'
          },
          {
            id: 'zh-ex18-3-2',
            type: 'matching',
            question: 'Match the Chinese housing evaluation terms with their English meanings',
            pairs: [
              { left: '采光', right: 'natural lighting' },
              { left: '通风', right: 'ventilation' },
              { left: '噪音', right: 'noise' },
              { left: '朝向', right: 'orientation/facing direction' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex18-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "This apartment has good lighting and is close to the subway station"',
            sourceText: 'This apartment has good lighting and is close to the subway station',
            targetLanguage: 'zh',
            correctAnswer: '这套公寓采光好，离地铁站很近',
            hints: ['Use 采光好 for "good lighting"', '离...很近 means "close to"'],
            explanation: '这套公寓采光好，离地铁站很近 correctly describes two positive features of the apartment'
          },
          {
            id: 'zh-ex18-3-4',
            type: 'speaking',
            question: 'Practice asking: "Is the neighborhood safe and quiet?"',
            correctAnswer: '周围环境安全安静吗？',
            explanation: 'This question asks about two important neighborhood qualities: safety and quietness'
          },
          {
            id: 'zh-ex18-3-5',
            type: 'ordering',
            question: 'Put these apartment viewing steps in a logical sequence',
            items: ['签合同', '预约看房', '检查设施', '询问周边环境'],
            correctOrder: ['预约看房', '检查设施', '询问周边环境', '签合同'],
            correctAnswer: '预约看房 检查设施 询问周边环境 签合同',
            explanation: 'Logical apartment viewing sequence: make appointment → check facilities → ask about surroundings → sign contract'
          }
        ]
      },
      {
        id: 'zh-18-4',
        title: '与房东和室友相处 Dealing with Landlords and Roommates',
        description: 'Learn to communicate with landlords and navigate roommate relationships',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 270,
        aiIntroduction: "很棒！Maintaining good relationships with landlords and roommates is essential for a pleasant living experience. Today we'll learn how to communicate effectively with your landlord, handle maintenance issues, and navigate roommate dynamics in Chinese. These interpersonal skills will help you create a harmonious living environment!",
        keyPoints: [
          'Communicating with landlords about issues and requests',
          'Reporting maintenance problems and seeking repairs',
          'Establishing roommate agreements and boundaries',
          'Resolving conflicts and misunderstandings',
          'Understanding Chinese expectations in housing relationships'
        ],
        vocabulary: [
          { word: '房东', translation: 'landlord', pronunciation: 'fáng dōng' },
          { word: '室友', translation: 'roommate', pronunciation: 'shì yǒu' },
          { word: '合租', translation: 'to share rent/co-rent', pronunciation: 'hé zū' },
          { word: '维修', translation: 'maintenance/repair', pronunciation: 'wéi xiū' },
          { word: '报修', translation: 'to report for repair', pronunciation: 'bào xiū' },
          { word: '漏水', translation: 'water leakage', pronunciation: 'lòu shuǐ' },
          { word: '停电', translation: 'power outage', pronunciation: 'tíng diàn' },
          { word: '水管', translation: 'water pipe', pronunciation: 'shuǐ guǎn' },
          { word: '门锁', translation: 'door lock', pronunciation: 'mén suǒ' },
          { word: '规则', translation: 'rules', pronunciation: 'guī zé' },
          { word: '打扰', translation: 'to disturb', pronunciation: 'dǎ rǎo' },
          { word: '安静', translation: 'quiet', pronunciation: 'ān jìng' },
          { word: '干净', translation: 'clean', pronunciation: 'gān jìng' },
          { word: '整理', translation: 'to tidy up', pronunciation: 'zhěng lǐ' },
          { word: '分担', translation: 'to share (responsibilities)', pronunciation: 'fēn dān' },
          { word: '责任', translation: 'responsibility', pronunciation: 'zé rèn' },
          { word: '尊重', translation: 'respect', pronunciation: 'zūn zhòng' }
        ],
        grammarPoints: [
          'The structure 能不能 (néng bù néng) for making polite requests',
          'The structure 麻烦您 (má fan nín) for polite requests',
          'The structure 应该 (yīng gāi) for expressing obligations',
          'The structure 希望 (xī wàng) for expressing expectations',
          'The structure 互相 (hù xiāng) for reciprocal actions'
        ],
        culturalNote: "Landlord-tenant relationships in China often involve more personal interaction than in some Western countries. Many landlords check on their properties regularly and may have specific expectations about how their property is maintained. Chinese roommate dynamics often emphasize harmony (和谐, hé xié) and avoiding direct confrontation. Issues are sometimes addressed indirectly to preserve relationships. In shared living situations, clear communication about cleaning responsibilities, noise levels, and guest policies is important. Many Chinese rental agreements include a clause allowing the landlord to visit with advance notice. When maintenance issues arise, tenants typically contact the landlord directly rather than hiring their own repair services. Building good relationships with neighbors is also valued in Chinese apartment living, with an emphasis on keeping noise levels reasonable, especially during traditional rest hours (中午休息时间, zhōng wǔ xiū xi shí jiān) from around 12-2 PM.",
        dialogue: [
          { speaker: '场景一：与房东沟通 (Scene 1: Communicating with the Landlord)', text: '', translation: '' },
          { speaker: '租客 (Zū kè)', text: '王阿姨，您好！我是3号公寓的租客。', translation: 'Hello, Auntie Wang! I\'m the tenant from Apartment 3.' },
          { speaker: '房东 (Fáng dōng)', text: '你好！有什么事吗？', translation: 'Hello! Is there something I can help with?' },
          { speaker: '租客 (Zū kè)', text: '厨房的水龙头坏了，一直在漏水。能不能请您找人来修一下？', translation: 'The kitchen faucet is broken and leaking constantly. Could you please find someone to fix it?' },
          { speaker: '房东 (Fáng dōng)', text: '好的，我明天派维修工人去。你明天什么时候在家？', translation: 'Okay, I\'ll send a maintenance worker tomorrow. What time will you be home tomorrow?' },
          { speaker: '租客 (Zū kè)', text: '我上午九点到下午六点都在家。麻烦您了！', translation: 'I\'ll be home from 9 AM to 6 PM. Thank you for your help!' },
          { speaker: '场景二：与室友相处 (Scene 2: Getting Along with Roommates)', text: '', translation: '' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '小王，我们需要讨论一下公共区域的清洁问题。', translation: 'Xiao Wang, we need to discuss the cleaning of common areas.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '好的，你有什么想法？', translation: 'Okay, what are your thoughts?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我觉得我们应该制定一个清洁表，轮流打扫客厅和厨房。', translation: 'I think we should create a cleaning schedule and take turns cleaning the living room and kitchen.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '我同意。我们也应该商量一下关于朋友来访的规则。', translation: 'I agree. We should also discuss rules about having friends over.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '对，如果要邀请朋友来，最好提前通知对方。晚上十点以后应该保持安静。', translation: 'Right, if we want to invite friends over, it\'s best to notify each other in advance. After 10 PM, we should keep quiet.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '没问题。我希望我们能互相尊重，这样合租会更愉快。', translation: 'No problem. I hope we can respect each other, which will make our shared living more pleasant.' }
        ],
        exercises: [
          {
            id: 'zh-ex18-4-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is the problem with the apartment?',
            options: ['空调坏了', '水龙头漏水', '门锁坏了', '停电了'],
            correctAnswer: '水龙头漏水',
            explanation: 'The tenant says 厨房的水龙头坏了，一直在漏水 (The kitchen faucet is broken and leaking constantly).'
          },
          {
            id: 'zh-ex18-4-2',
            type: 'matching',
            question: 'Match the Chinese maintenance terms with their English meanings',
            pairs: [
              { left: '维修', right: 'maintenance/repair' },
              { left: '漏水', right: 'water leakage' },
              { left: '停电', right: 'power outage' },
              { left: '水管', right: 'water pipe' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex18-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "Could you please fix the air conditioner? It\'s not working"',
            sourceText: 'Could you please fix the air conditioner? It\'s not working',
            targetLanguage: 'zh',
            correctAnswer: '您能修一下空调吗？它不工作了',
            hints: ['Use 能...吗 for "could you please"', '不工作 means "not working"'],
            explanation: '您能修一下空调吗？它不工作了 is a polite way to request maintenance for a broken appliance'
          },
          {
            id: 'zh-ex18-4-4',
            type: 'speaking',
            question: 'Practice saying: "We should take turns cleaning the kitchen and bathroom"',
            correctAnswer: '我们应该轮流打扫厨房和卫生间',
            explanation: 'This sentence uses 应该 (yīng gāi) to express an obligation and 轮流 (lún liú) for "taking turns"'
          },
          {
            id: 'zh-ex18-4-5',
            type: 'writing',
            question: 'Write a message to your roommate about keeping the common areas clean',
            correctAnswer: '你好！我想和你商量一下公共区域的清洁问题。最近客厅和厨房有点乱，我们可以制定一个清洁计划吗？我建议我们轮流负责打扫，每周至少一次。这样我们的生活环境会更舒适。你觉得怎么样？',
            explanation: 'Excellent! Your message politely addresses the issue, suggests a specific solution, and asks for the roommate\'s opinion rather than making demands.'
          }
        ]
      },
      {
        id: 'zh-18-5',
        title: '搬家和安顿 Moving and Settling In',
        description: 'Learn vocabulary for moving, setting up utilities, and settling into a new home',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "太棒了！Moving into a new home involves many practical tasks. Today we'll learn how to discuss moving logistics, set up utilities, and get settled in your new place. You'll master the vocabulary needed for a smooth transition to your new Chinese home!",
        keyPoints: [
          'Moving and relocation vocabulary',
          'Setting up utilities and services',
          'Furnishing and organizing a new home',
          'Interacting with neighbors and building management',
          'Understanding Chinese moving customs and practices'
        ],
        vocabulary: [
          { word: '搬家', translation: 'to move house', pronunciation: 'bān jiā' },
          { word: '搬家公司', translation: 'moving company', pronunciation: 'bān jiā gōng sī' },
          { word: '打包', translation: 'to pack', pronunciation: 'dǎ bāo' },
          { word: '纸箱', translation: 'cardboard box', pronunciation: 'zhǐ xiāng' },
          { word: '行李', translation: 'luggage', pronunciation: 'xíng li' },
          { word: '家具', translation: 'furniture', pronunciation: 'jiā jù' },
          { word: '安装', translation: 'to install', pronunciation: 'ān zhuāng' },
          { word: '开通', translation: 'to activate/open (service)', pronunciation: 'kāi tōng' },
          { word: '水表', translation: 'water meter', pronunciation: 'shuǐ biǎo' },
          { word: '电表', translation: 'electricity meter', pronunciation: 'diàn biǎo' },
          { word: '燃气', translation: 'gas', pronunciation: 'rán qì' },
          { word: '宽带', translation: 'broadband internet', pronunciation: 'kuān dài' },
          { word: '物业管理', translation: 'property management', pronunciation: 'wù yè guǎn lǐ' },
          { word: '钥匙', translation: 'key', pronunciation: 'yào shi' },
          { word: '门禁卡', translation: 'access card', pronunciation: 'mén jìn kǎ' },
          { word: '邻居', translation: 'neighbor', pronunciation: 'lín jū' },
          { word: '收拾', translation: 'to tidy up', pronunciation: 'shōu shi' }
        ],
        grammarPoints: [
          'The structure 需要 (xū yào) for expressing necessities',
          'The structure 帮忙 (bāng máng) for asking for help',
          'The structure 先...再... (xiān...zài...) for sequential actions',
          'The structure 一...就... (yī...jiù...) for immediate consequences',
          'The structure 终于 (zhōng yú) for "finally" after effort'
        ],
        culturalNote: "Moving in China often involves specific customs and practices. Many Chinese people consult the lunar calendar to choose an auspicious moving date (吉日, jí rì), believing it brings good fortune to the new home. When moving into a new place, it's common to bring salt, rice, and sometimes coins as the first items to enter the home, symbolizing prosperity. Some people burn incense or light firecrackers to cleanse the space of negative energy. In apartment buildings, it's customary to introduce yourself to immediate neighbors and sometimes offer small gifts like fruit or snacks. Many Chinese cities require registration with the local police station (派出所, pài chū suǒ) within 24 hours of moving to a new address, especially for foreigners. Setting up utilities often requires visiting local service offices in person with your rental contract and ID.",
        dialogue: [
          { speaker: '租客 (Zū kè)', text: '我下周要搬到新公寓，需要准备什么？', translation: 'I\'m moving to a new apartment next week. What do I need to prepare?' },
          { speaker: '朋友 (Péng you)', text: '你需要提前打包行李，可以请搬家公司帮忙。', translation: 'You need to pack your belongings in advance. You can ask a moving company for help.' },
          { speaker: '租客 (Zū kè)', text: '搬进去后，我需要开通水电和网络吗？', translation: 'After moving in, do I need to activate water, electricity, and internet?' },
          { speaker: '朋友 (Péng you)', text: '是的。你需要去物业办公室登记，然后开通水电。宽带可以在网上或者营业厅办理。', translation: 'Yes. You need to register at the property management office, then activate water and electricity. Broadband can be set up online or at a service center.' },
          { speaker: '租客 (Zū kè)', text: '我应该带什么证件？', translation: 'What documents should I bring?' },
          { speaker: '朋友 (Péng you)', text: '带上你的身份证、租房合同和押金收据。', translation: 'Bring your ID, rental contract, and deposit receipt.' },
          { speaker: '租客 (Zū kè)', text: '搬家后还需要做什么？', translation: 'What else do I need to do after moving?' },
          { speaker: '朋友 (Péng you)', text: '你应该去当地派出所登记住址。外国人必须在24小时内登记。', translation: 'You should register your address at the local police station. Foreigners must register within 24 hours.' },
          { speaker: '租客 (Zū kè)', text: '我应该和邻居打招呼吗？', translation: 'Should I greet my neighbors?' },
          { speaker: '朋友 (Péng you)', text: '是的，在中国，和邻居保持好关系很重要。可以简单介绍一下自己，有时候带一些小礼物。', translation: 'Yes, in China, maintaining good relationships with neighbors is important. You can briefly introduce yourself, sometimes with small gifts.' }
        ],
        exercises: [
          {
            id: 'zh-ex18-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, where should foreigners register their new address?',
            options: ['物业办公室', '派出所', '房东那里', '社区中心'],
            correctAnswer: '派出所',
            explanation: 'The friend says 你应该去当地派出所登记住址。外国人必须在24小时内登记 (You should register your address at the local police station. Foreigners must register within 24 hours).'
          },
          {
            id: 'zh-ex18-5-2',
            type: 'matching',
            question: 'Match the Chinese moving terms with their English meanings',
            pairs: [
              { left: '搬家', right: 'to move house' },
              { left: '打包', right: 'to pack' },
              { left: '开通', right: 'to activate (service)' },
              { left: '物业管理', right: 'property management' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex18-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "I need to set up internet service in my new apartment"',
            sourceText: 'I need to set up internet service in my new apartment',
            targetLanguage: 'zh',
            correctAnswer: '我需要在新公寓开通网络服务',
            hints: ['Use 开通 for "to set up/activate"', '网络服务 means "internet service"'],
            explanation: '我需要在新公寓开通网络服务 correctly expresses the need to establish internet service in a new home'
          },
          {
            id: 'zh-ex18-5-4',
            type: 'speaking',
            question: 'Practice saying: "I\'m moving this weekend and need help carrying furniture"',
            correctAnswer: '我这个周末要搬家，需要帮忙搬家具',
            explanation: 'This sentence expresses when you\'re moving and what kind of help you need'
          },
          {
            id: 'zh-ex18-5-5',
            type: 'ordering',
            question: 'Put these moving tasks in a logical sequence',
            items: ['开通水电', '打包行李', '和邻居打招呼', '搬运家具'],
            correctOrder: ['打包行李', '搬运家具', '开通水电', '和邻居打招呼'],
            correctAnswer: '打包行李 搬运家具 开通水电 和邻居打招呼',
            explanation: 'Logical moving sequence: pack belongings → move furniture → set up utilities → greet neighbors'
          }
        ]
      },
      {
        id: 'zh-18-6',
        title: '综合实践：租房全过程 Comprehensive Practice: The Complete Rental Process',
        description: 'Put everything together in a complete apartment rental scenario',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 350,
        aiIntroduction: "恭喜你！You've learned so much about renting apartments in Chinese! Now let's put everything together in a comprehensive rental scenario. This practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to navigate the entire rental process with confidence!",
        keyPoints: [
          'Integrating housing vocabulary in context',
          'Applying grammar in complex rental scenarios',
          'Navigating the complete rental process from search to move-in',
          'Handling various housing-related situations',
          'Demonstrating cultural awareness in Chinese housing contexts'
        ],
        vocabulary: [
          { word: '实践', translation: 'practice', pronunciation: 'shí jiàn' },
          { word: '全过程', translation: 'complete process', pronunciation: 'quán guò chéng' },
          { word: '租房经验', translation: 'rental experience', pronunciation: 'zū fáng jīng yàn' },
          { word: '注意事项', translation: 'matters needing attention', pronunciation: 'zhù yì shì xiàng' },
          { word: '技巧', translation: 'skills/techniques', pronunciation: 'jì qiǎo' },
          { word: '流程', translation: 'process/procedure', pronunciation: 'liú chéng' },
          { word: '步骤', translation: 'steps', pronunciation: 'bù zhòu' },
          { word: '成功', translation: 'success', pronunciation: 'chéng gōng' },
          { word: '经历', translation: 'experience', pronunciation: 'jīng lì' },
          { word: '总结', translation: 'to summarize', pronunciation: 'zǒng jié' }
        ],
        grammarPoints: [
          'Review of all previous grammar structures',
          'Complex sentence formation',
          'Combining multiple grammar points',
          'Practical application of learned patterns',
          'Register variation (formal vs. informal language)'
        ],
        culturalNote: "The rental process in China reflects broader cultural values and social practices. Building relationships (关系, guān xi) with landlords, agents, and neighbors is often as important as the formal aspects of renting. Chinese cities have seen rapid development in recent decades, creating diverse housing options from traditional neighborhoods (老城区, lǎo chéng qū) to ultra-modern complexes. Housing choices often reflect one's social status and family situation, with location and quality being important considerations. While younger generations may prioritize convenience and modern amenities, older Chinese often emphasize traditional values like proper orientation and neighborhood reputation. Understanding these cultural dimensions helps navigate the rental market more effectively and build positive relationships in your new community.",
        dialogue: [
          { speaker: '场景一：寻找房源 (Scene 1: Finding Housing)', text: '', translation: '' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我需要在北京找一套公寓，有什么建议吗？', translation: 'I need to find an apartment in Beijing. Do you have any suggestions?' },
          { speaker: '小王 (Xiǎo Wáng)', text: '你可以在网上看房源，或者找中介。你有什么具体要求？', translation: 'You can look for listings online or find an agent. Do you have any specific requirements?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我想找一套两居室的，最好离地铁近，月租不超过五千元。', translation: 'I want to find a two-bedroom apartment, preferably close to the subway, with monthly rent not exceeding 5,000 yuan.' },
          { speaker: '小王 (Xiǎo Wáng)', text: '这个预算在北京可能只能租到郊区的房子。市中心的两居室通常要七八千。', translation: 'With this budget in Beijing, you might only be able to rent in the suburbs. Two-bedroom apartments in the city center usually cost 7,000-8,000.' },
          { speaker: '场景二：看房和谈判 (Scene 2: Viewing and Negotiating)', text: '', translation: '' },
          { speaker: '中介 (Zhōng jiè)', text: '这套公寓月租六千五，两室一厅，家具家电齐全。', translation: 'This apartment rents for 6,500 per month, has two bedrooms and one living room, and is fully furnished with appliances.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '房子不错，但是价格有点高。能便宜一点吗？', translation: 'The apartment is nice, but the price is a bit high. Can it be cheaper?' },
          { speaker: '中介 (Zhōng jiè)', text: '如果你签一年以上的合同，可以六千二。押金是两个月的租金。', translation: 'If you sign a contract for more than one year, it can be 6,200. The deposit is two months\' rent.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '水电费和物业费怎么算？', translation: 'How are utilities and property management fees calculated?' },
          { speaker: '场景三：签约和入住 (Scene 3: Signing and Moving In)', text: '', translation: '' },
          { speaker: '房东 (Fáng dōng)', text: '这是合同，请仔细看一下。有问题可以问我。', translation: 'Here\'s the contract. Please read it carefully. You can ask me if you have any questions.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '好的。我看一下...这里说如果提前退租需要付违约金？', translation: 'Okay. Let me see... It says here that if I terminate early, I need to pay a penalty?' },
          { speaker: '房东 (Fáng dōng)', text: '是的，提前退租需要支付一个月的租金作为违约金。', translation: 'Yes, early termination requires payment of one month\'s rent as a penalty.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '明白了。那我什么时候可以搬进来？', translation: 'I understand. When can I move in?' },
          { speaker: '房东 (Fáng dōng)', text: '签完合同，付完押金和第一个季度的租金后，你就可以拿钥匙搬进来了。', translation: 'After signing the contract and paying the deposit and the first quarter\'s rent, you can get the keys and move in.' }
        ],
        exercises: [
          {
            id: 'zh-ex18-6-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, what is the negotiated monthly rent for the apartment?',
            options: ['五千元', '六千元', '六千二', '六千五'],
            correctAnswer: '六千二',
            explanation: 'The agent says 如果你签一年以上的合同，可以六千二 (If you sign a contract for more than one year, it can be 6,200).'
          },
          {
            id: 'zh-ex18-6-2',
            type: 'ordering',
            question: 'Put these rental process steps in the correct sequence',
            items: ['搬进新家', '看房', '签合同', '寻找房源'],
            correctOrder: ['寻找房源', '看房', '签合同', '搬进新家'],
            correctAnswer: '寻找房源 看房 签合同 搬进新家',
            explanation: 'The correct sequence of the rental process is: find listings → view apartments → sign contract → move in'
          },
          {
            id: 'zh-ex18-6-3',
            type: 'translation',
            question: 'Translate this complex sentence to Chinese: "If you want to find a good apartment with a reasonable price, you need to compare many options and be prepared to negotiate with the landlord"',
            sourceText: 'If you want to find a good apartment with a reasonable price, you need to compare many options and be prepared to negotiate with the landlord',
            targetLanguage: 'zh',
            correctAnswer: '如果你想找一套价格合理的好公寓，你需要比较多个选择，并且准备好和房东谈判',
            hints: ['Use 如果...就... for "if...then..."', '价格合理 means "reasonable price"', '准备好 means "be prepared"'],
            explanation: 'This sentence uses the conditional structure 如果...就... (with implied 就) and combines multiple aspects of the apartment hunting process'
          },
          {
            id: 'zh-ex18-6-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "After signing the contract and paying the deposit, I can move in next Monday and will need to register my address at the local police station"',
            correctAnswer: '签完合同并付了押金后，我可以下周一搬进去，还需要去当地派出所登记住址',
            explanation: 'This sentence combines multiple steps in the moving process, including post-move requirements'
          },
          {
            id: 'zh-ex18-6-5',
            type: 'writing',
            question: 'Write a paragraph describing your ideal apartment and what factors are most important to you when renting',
            correctAnswer: '我理想的公寓是一套两居室的，有宽敞的客厅和明亮的厨房。最重要的是位置要好，最好离地铁站和超市近，这样生活会很方便。我也希望公寓有良好的安全性，比如有门禁系统和保安。房租方面，我能接受合理的价格，但希望包含基本的家具和家电。我更喜欢安静的环境，所以最好不要靠近主干道。最后，好的房东也很重要，希望能有负责任的房东，及时解决维修问题。',
            explanation: 'Excellent! You\'ve provided a comprehensive description of your ideal apartment, covering layout, location, security, rent, furnishings, environment, and landlord qualities.'
          }
        ]
      }
    ]
  };
  
  export { chapterEighteen, type Chapter, type Exercise, type Lesson };
