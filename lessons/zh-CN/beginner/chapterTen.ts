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
  
  const chapterTen: Chapter = {
    id: 'zh-beginner-10',
    title: '购物 Shopping',
    description: 'Master essential shopping vocabulary and expressions for various retail experiences in China',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 210, // 3.5 hours total
    difficulty: 'A1',
    culturalTheme: 'Chinese Shopping Culture and Consumer Practices',
    objectives: [
      'Learn essential shopping vocabulary for different retail contexts',
      'Master asking about prices and making purchases',
      'Understand Chinese currency and payment systems',
      'Develop bargaining and negotiation skills',
      'Appreciate Chinese shopping etiquette and customs'
    ],
    totalXP: 1600,
    lessons: [
      {
        id: 'zh-10-1',
        title: '购物场所 Shopping Venues',
        description: 'Learn vocabulary for different types of stores and shopping locations',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！Shopping is an essential part of daily life and a wonderful way to experience Chinese culture. Today we'll explore different shopping venues in China, from traditional markets to modern malls. You'll learn vocabulary that will help you navigate various retail environments with confidence!",
        keyPoints: [
          'Types of shopping venues in China',
          'Navigating different retail environments',
          'Store sections and departments',
          'Shopping venue-specific vocabulary',
          'Cultural aspects of different shopping locations'
        ],
        vocabulary: [
          { word: '商店', translation: 'store/shop', pronunciation: 'shāng diàn' },
          { word: '超市', translation: 'supermarket', pronunciation: 'chāo shì' },
          { word: '百货商店', translation: 'department store', pronunciation: 'bǎi huò shāng diàn' },
          { word: '购物中心', translation: 'shopping mall', pronunciation: 'gòu wù zhōng xīn' },
          { word: '市场', translation: 'market', pronunciation: 'shì chǎng' },
          { word: '夜市', translation: 'night market', pronunciation: 'yè shì' },
          { word: '便利店', translation: 'convenience store', pronunciation: 'biàn lì diàn' },
          { word: '专卖店', translation: 'specialty store', pronunciation: 'zhuān mài diàn' },
          { word: '书店', translation: 'bookstore', pronunciation: 'shū diàn' },
          { word: '药店', translation: 'pharmacy', pronunciation: 'yào diàn' },
          { word: '服装店', translation: 'clothing store', pronunciation: 'fú zhuāng diàn' },
          { word: '鞋店', translation: 'shoe store', pronunciation: 'xié diàn' },
          { word: '柜台', translation: 'counter', pronunciation: 'guì tái' },
          { word: '收银台', translation: 'checkout counter', pronunciation: 'shōu yín tái' },
          { word: '入口', translation: 'entrance', pronunciation: 'rù kǒu' },
          { word: '出口', translation: 'exit', pronunciation: 'chū kǒu' },
          { word: '电梯', translation: 'elevator', pronunciation: 'diàn tī' },
          { word: '扶梯', translation: 'escalator', pronunciation: 'fú tī' }
        ],
        grammarPoints: [
          'The structure 在...买 (zài...mǎi) for "buy at/in..."',
          'The structure 有没有 (yǒu méi yǒu) for asking about availability',
          'The measure word 家 (jiā) for stores and businesses',
          'The structure 想去 (xiǎng qù) for expressing desire to go somewhere',
          'The structure 离...近/远 (lí...jìn/yuǎn) for describing distance'
        ],
        culturalNote: "Shopping venues in China range from ultra-modern luxury malls to traditional wet markets. Night markets (夜市, yè shì) are cultural institutions offering food, clothing, and entertainment until late hours. In traditional markets, bargaining is expected, while fixed prices are the norm in department stores and supermarkets. Many Chinese cities have specialized wholesale markets for specific products like electronics, clothing, or furniture. Modern Chinese shopping centers often function as social spaces where people spend entire days shopping, dining, and enjoying entertainment.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '王芳，这个周末你有什么计划？', translation: 'Wang Fang, what are your plans for this weekend?' },
          { speaker: '王芳 (Wáng Fāng)', text: '我想去购物中心买些衣服。你呢？', translation: 'I want to go to the shopping mall to buy some clothes. How about you?' },
          { speaker: '李明 (Lǐ Míng)', text: '我也想去购物。这附近有什么好的购物场所？', translation: 'I also want to go shopping. What good shopping places are there nearby?' },
          { speaker: '王芳 (Wáng Fāng)', text: '有很多选择。市中心有一家大的购物中心，里面有很多专卖店。', translation: 'There are many choices. Downtown there\'s a large shopping mall with many specialty stores.' },
          { speaker: '李明 (Lǐ Míng)', text: '那里有书店吗？我想买一本中文书。', translation: 'Is there a bookstore there? I want to buy a Chinese book.' },
          { speaker: '王芳 (Wáng Fāng)', text: '有，在三楼。如果你想买便宜的东西，可以去附近的市场。', translation: 'Yes, on the third floor. If you want to buy inexpensive things, you can go to the nearby market.' },
          { speaker: '李明 (Lǐ Míng)', text: '市场离这里远吗？', translation: 'Is the market far from here?' },
          { speaker: '王芳 (Wáng Fāng)', text: '不远，走路大约十分钟。那里的东西比购物中心便宜，但是要讲价。', translation: 'Not far, about a 10-minute walk. Things there are cheaper than at the mall, but you need to bargain.' },
          { speaker: '李明 (Lǐ Míng)', text: '听起来不错！我们一起去吧。', translation: 'Sounds good! Let\'s go together.' }
        ],
        exercises: [
          {
            id: 'zh-ex10-1-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, where can you buy inexpensive things?',
            options: ['购物中心', '书店', '市场', '专卖店'],
            correctAnswer: '市场',
            explanation: 'Wang Fang says 如果你想买便宜的东西，可以去附近的市场 (If you want to buy inexpensive things, you can go to the nearby market).'
          },
          {
            id: 'zh-ex10-1-2',
            type: 'matching',
            question: 'Match the Chinese shopping venue terms with their English meanings',
            pairs: [
              { left: '超市', right: 'supermarket' },
              { left: '购物中心', right: 'shopping mall' },
              { left: '便利店', right: 'convenience store' },
              { left: '夜市', right: 'night market' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex10-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "I want to go to the bookstore to buy a dictionary"',
            sourceText: 'I want to go to the bookstore to buy a dictionary',
            targetLanguage: 'zh',
            correctAnswer: '我想去书店买字典',
            hints: ['Use 想去 for "want to go"', '书店 means "bookstore"', '字典 means "dictionary"'],
            explanation: '我想去书店买字典 uses the structure 想去 + place + 买 + object to express going somewhere to buy something'
          },
          {
            id: 'zh-ex10-1-4',
            type: 'speaking',
            question: 'Practice asking: "Is there a pharmacy near here?"',
            correctAnswer: '这附近有药店吗？',
            explanation: 'This question asks about the existence of a pharmacy nearby using 这附近有...吗？'
          },
          {
            id: 'zh-ex10-1-5',
            type: 'fillBlank',
            question: 'Complete: "超市里的东西比市场_____，但是不能讲价。" (Things in the supermarket are more expensive than at the market, but you can\'t bargain.)',
            options: ['便宜', '贵', '好', '多'],
            correctAnswer: '贵',
            explanation: '贵 (guì) means "expensive" and is the appropriate comparison to 便宜 (cheap) at the market'
          }
        ]
      },
      {
        id: 'zh-10-2',
        title: '服装和日用品 Clothing and Daily Items',
        description: 'Learn vocabulary for clothes, accessories, and everyday products',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "很好！Shopping for clothing and daily necessities is a common activity that requires specific vocabulary. Today we'll learn terms for various clothing items, accessories, and everyday products. You'll be able to describe what you're looking for and understand product descriptions in Chinese!",
        keyPoints: [
          'Clothing and accessory vocabulary',
          'Daily necessities and household items',
          'Describing product features and qualities',
          'Size, color, and style terminology',
          'Shopping preferences and needs'
        ],
        vocabulary: [
          { word: '衣服', translation: 'clothes', pronunciation: 'yī fu' },
          { word: '裤子', translation: 'pants', pronunciation: 'kù zi' },
          { word: '衬衫', translation: 'shirt', pronunciation: 'chèn shān' },
          { word: '毛衣', translation: 'sweater', pronunciation: 'máo yī' },
          { word: '外套', translation: 'coat/jacket', pronunciation: 'wài tào' },
          { word: '裙子', translation: 'skirt', pronunciation: 'qún zi' },
          { word: '鞋子', translation: 'shoes', pronunciation: 'xié zi' },
          { word: '袜子', translation: 'socks', pronunciation: 'wà zi' },
          { word: '帽子', translation: 'hat', pronunciation: 'mào zi' },
          { word: '围巾', translation: 'scarf', pronunciation: 'wéi jīn' },
          { word: '手表', translation: 'watch', pronunciation: 'shǒu biǎo' },
          { word: '眼镜', translation: 'glasses', pronunciation: 'yǎn jìng' },
          { word: '香水', translation: 'perfume', pronunciation: 'xiāng shuǐ' },
          { word: '化妆品', translation: 'cosmetics', pronunciation: 'huà zhuāng pǐn' },
          { word: '肥皂', translation: 'soap', pronunciation: 'féi zào' },
          { word: '牙膏', translation: 'toothpaste', pronunciation: 'yá gāo' },
          { word: '洗发水', translation: 'shampoo', pronunciation: 'xǐ fà shuǐ' },
          { word: '颜色', translation: 'color', pronunciation: 'yán sè' },
          { word: '尺寸', translation: 'size', pronunciation: 'chǐ cùn' },
          { word: '款式', translation: 'style', pronunciation: 'kuǎn shì' }
        ],
        grammarPoints: [
          'Measure words for clothing items: 件 (jiàn), 条 (tiáo), 双 (shuāng), 顶 (dǐng)',
          'The structure 太...了 (tài...le) for expressing excess',
          'The structure 有点儿 (yǒu diǎnr) for "a little bit"',
          'The structure 正好 (zhèng hǎo) for "just right"',
          'The structure 适合 (shì hé) for "suitable for"'
        ],
        culturalNote: "Chinese clothing sizes differ from Western standards, with sizes often running smaller. When shopping for clothes in China, it's common to try items on before purchasing, and many stores provide fitting rooms. In traditional markets, examining products carefully is expected, as returns may not be accepted. Chinese consumers increasingly value brand names and quality, though price remains an important factor. Seasonal shopping is significant, with major sales during holidays like Chinese New Year and Singles' Day (November 11), which has become the world's largest shopping event.",
        dialogue: [
          { speaker: '顾客 (Gù kè)', text: '您好，我想买一件毛衣。', translation: 'Hello, I\'d like to buy a sweater.' },
          { speaker: '售货员 (Shòu huò yuán)', text: '好的，您喜欢什么颜色？', translation: 'Okay, what color do you like?' },
          { speaker: '顾客 (Gù kè)', text: '蓝色或者灰色。', translation: 'Blue or gray.' },
          { speaker: '售货员 (Shòu huò yuán)', text: '这边有蓝色和灰色的毛衣，您看看喜欢哪一件？', translation: 'Here are blue and gray sweaters. Which one do you like?' },
          { speaker: '顾客 (Gù kè)', text: '我喜欢这件蓝色的。请问有M号吗？', translation: 'I like this blue one. Do you have size M?' },
          { speaker: '售货员 (Shòu huò yuán)', text: '有的。您要试穿吗？试衣间在那边。', translation: 'Yes, we do. Would you like to try it on? The fitting room is over there.' },
          { speaker: '顾客 (Gù kè)', text: '好的，我试试。', translation: 'Okay, I\'ll try it on.' },
          { speaker: '(几分钟后 / A few minutes later)', text: '', translation: '' },
          { speaker: '顾客 (Gù kè)', text: '这件毛衣有点儿小，有L号吗？', translation: 'This sweater is a bit small. Do you have size L?' },
          { speaker: '售货员 (Shòu huò yuán)', text: '有的。给您L号的。', translation: 'Yes, here\'s size L for you.' },
          { speaker: '顾客 (Gù kè)', text: '这件正好。我还需要买一些日用品，洗发水和牙膏在哪里？', translation: 'This one fits perfectly. I also need to buy some daily necessities. Where are the shampoo and toothpaste?' },
          { speaker: '售货员 (Shòu huò yuán)', text: '日用品在一楼，电梯旁边。', translation: 'Daily necessities are on the first floor, next to the elevator.' }
        ],
        exercises: [
          {
            id: 'zh-ex10-2-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, why did the customer want to change the sweater?',
            options: ['颜色不好看', '太贵了', '有点儿小', '款式不喜欢'],
            correctAnswer: '有点儿小',
            explanation: 'The customer says 这件毛衣有点儿小 (This sweater is a bit small).'
          },
          {
            id: 'zh-ex10-2-2',
            type: 'matching',
            question: 'Match the Chinese clothing terms with their English meanings',
            pairs: [
              { left: '毛衣', right: 'sweater' },
              { left: '裤子', right: 'pants' },
              { left: '衬衫', right: 'shirt' },
              { left: '外套', right: 'coat/jacket' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex10-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "This shirt is too small for me"',
            sourceText: 'This shirt is too small for me',
            targetLanguage: 'zh',
            correctAnswer: '这件衬衫对我来说太小了',
            hints: ['Use 太...了 for "too..."', '对我来说 means "for me"'],
            explanation: '这件衬衫对我来说太小了 uses the structure 太...了 to express excess and 对...来说 to indicate "for me"'
          },
          {
            id: 'zh-ex10-2-4',
            type: 'speaking',
            question: 'Practice asking: "Do you have this shirt in red?"',
            correctAnswer: '这件衬衫有红色的吗？',
            explanation: 'This question asks about the availability of a specific color using 有...吗？'
          },
          {
            id: 'zh-ex10-2-5',
            type: 'fillBlank',
            question: 'Complete: "我想买一_____裤子和两_____袜子。" (I want to buy a pair of pants and two pairs of socks.)',
            options: ['件', '条', '双', '个'],
            correctAnswer: ['条', '双'],
            explanation: '条 (tiáo) is the measure word for pants, and 双 (shuāng) is the measure word for pairs of items like socks'
          }
        ]
      },
      {
        id: 'zh-10-3',
        title: '价格和支付 Prices and Payment',
        description: 'Learn to discuss prices, payment methods, and make purchases',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！Understanding prices and payment methods is essential for successful shopping experiences. Today we'll learn how to ask about prices, discuss payment options, and complete transactions in Chinese. You'll master the vocabulary needed for handling money matters with confidence!",
        keyPoints: [
          'Asking about and understanding prices',
          'Chinese currency and money terminology',
          'Different payment methods and options',
          'Completing purchase transactions',
          'Receipts and return policies'
        ],
        vocabulary: [
          { word: '价格', translation: 'price', pronunciation: 'jià gé' },
          { word: '多少钱', translation: 'how much money', pronunciation: 'duō shao qián' },
          { word: '人民币', translation: 'Chinese yuan (RMB)', pronunciation: 'rén mín bì' },
          { word: '元', translation: 'yuan (formal)', pronunciation: 'yuán' },
          { word: '块', translation: 'yuan (informal)', pronunciation: 'kuài' },
          { word: '角', translation: 'jiao (1/10 yuan)', pronunciation: 'jiǎo' },
          { word: '毛', translation: 'mao (1/10 yuan, informal)', pronunciation: 'máo' },
          { word: '分', translation: 'fen (1/100 yuan)', pronunciation: 'fēn' },
          { word: '付款', translation: 'to pay', pronunciation: 'fù kuǎn' },
          { word: '现金', translation: 'cash', pronunciation: 'xiàn jīn' },
          { word: '信用卡', translation: 'credit card', pronunciation: 'xìn yòng kǎ' },
          { word: '借记卡', translation: 'debit card', pronunciation: 'jiè jì kǎ' },
          { word: '微信支付', translation: 'WeChat Pay', pronunciation: 'wēi xìn zhī fù' },
          { word: '支付宝', translation: 'Alipay', pronunciation: 'zhī fù bǎo' },
          { word: '收据', translation: 'receipt', pronunciation: 'shōu jù' },
          { word: '找零', translation: 'change (money)', pronunciation: 'zhǎo líng' },
          { word: '退货', translation: 'to return goods', pronunciation: 'tuì huò' },
          { word: '便宜', translation: 'cheap', pronunciation: 'pián yi' },
          { word: '贵', translation: 'expensive', pronunciation: 'guì' }
        ],
        grammarPoints: [
          'The structure 多少钱 (duō shao qián) for asking prices',
          'Amounts of money',
          'The conjunction 还是 (hái shi) for "or" in questions',
          'The structure 太贵了 (tài guì le) for "too expensive"',
          'The structure 可以...吗？(kě yǐ...ma?) for asking permission'
        ],
        culturalNote: "China has rapidly transformed into a largely cashless society, with mobile payment methods like WeChat Pay and Alipay dominating transactions even in small shops and street stalls. QR code payments are ubiquitous. The official currency is Renminbi (人民币), abbreviated as RMB, with the primary unit being the yuan (元/块). In conversation, Chinese people often use 块 (kuài) instead of 元 (yuán) for yuan, and 毛 (máo) instead of 角 (jiǎo) for the smaller denomination. Prices in China can vary dramatically between regions, with major cities being significantly more expensive than rural areas.",
        dialogue: [
          { speaker: '顾客 (Gù kè)', text: '这件衬衫多少钱？', translation: 'How much is this shirt?' },
          { speaker: '售货员 (Shòu huò yuán)', text: '这件衬衫一百二十八块。', translation: 'This shirt is 128 yuan.' },
          { speaker: '顾客 (Gù kè)', text: '有点儿贵。有没有便宜一点儿的？', translation: 'It\'s a bit expensive. Do you have anything cheaper?' },
          { speaker: '售货员 (Shòu huò yuán)', text: '这件是九十九块，质量也不错。', translation: 'This one is 99 yuan, and the quality is also good.' },
          { speaker: '顾客 (Gù kè)', text: '好，我要这件。请问怎么付款？', translation: 'Good, I\'ll take this one. How do I pay?' },
          { speaker: '售货员 (Shòu huò yuán)', text: '您可以用现金、信用卡或者手机支付。', translation: 'You can use cash, credit card, or mobile payment.' },
          { speaker: '顾客 (Gù kè)', text: '我用微信支付。', translation: 'I\'ll use WeChat Pay.' },
          { speaker: '售货员 (Shòu huò yuán)', text: '好的，一共是九十九块。请扫这个二维码。', translation: 'Okay, that\'s 99 yuan in total. Please scan this QR code.' },
          { speaker: '顾客 (Gù kè)', text: '已经付款了。请问可以要收据吗？', translation: 'Payment completed. Can I have a receipt?' },
          { speaker: '售货员 (Shòu huò yuán)', text: '当然可以，给您收据。如果有问题，一周内可以退货。', translation: 'Of course, here\'s your receipt. If there\'s any problem, you can return it within a week.' }
        ],
        exercises: [
          {
            id: 'zh-ex10-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how much was the shirt that the customer bought?',
            options: ['一百二十八块', '九十九块', '一百块', '八十块'],
            correctAnswer: '九十九块',
            explanation: 'The customer bought the 99 yuan shirt after finding the first one too expensive.'
          },
          {
            id: 'zh-ex10-3-2',
            type: 'matching',
            question: 'Match the Chinese payment terms with their English meanings',
            pairs: [
              { left: '现金', right: 'cash' },
              { left: '信用卡', right: 'credit card' },
              { left: '微信支付', right: 'WeChat Pay' },
              { left: '找零', right: 'change (money)' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex10-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "This bag is too expensive for me"',
            sourceText: 'This bag is too expensive for me',
            targetLanguage: 'zh',
            correctAnswer: '这个包对我来说太贵了',
            hints: ['Use 太...了 for "too..."', '对我来说 means "for me"'],
            explanation: '这个包对我来说太贵了 uses the structure 太...了 to express excess and 对...来说 to indicate "for me"'
          },
          {
            id: 'zh-ex10-3-4',
            type: 'speaking',
            question: 'Practice asking: "Can I pay with Alipay?"',
            correctAnswer: '我可以用支付宝付款吗？',
            explanation: 'This question asks about using a specific payment method using the structure 可以...吗？'
          },
          {
            id: 'zh-ex10-3-5',
            type: 'fillBlank',
            question: 'Complete: "这条裤子_____钱？" (How much are these pants?)',
            options: ['什么', '多少', '几个', '怎么'],
            correctAnswer: '多少',
            explanation: '多少钱 (duō shao qián) is the standard way to ask about price in Chinese'
          }
        ]
      },
      {
        id: 'zh-10-4',
        title: '讲价技巧 Bargaining Skills',
        description: 'Master the art of bargaining and negotiation in Chinese markets',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 270,
        aiIntroduction: "很棒！Bargaining is an essential skill for shopping in many Chinese markets and small shops. Today we'll learn the art of negotiation in Chinese, including key phrases, strategies, and cultural expectations. You'll discover how to get better prices while respecting local customs!",
        keyPoints: [
          'Essential bargaining phrases and expressions',
          'Negotiation strategies and techniques',
          'Understanding price flexibility in different contexts',
          'Polite ways to request discounts',
          'Cultural aspects of bargaining in China'
        ],
        vocabulary: [
          { word: '讲价', translation: 'to bargain', pronunciation: 'jiǎng jià' },
          { word: '便宜一点', translation: 'a bit cheaper', pronunciation: 'pián yi yì diǎn' },
          { word: '打折', translation: 'discount', pronunciation: 'dǎ zhé' },
          { word: '优惠', translation: 'special offer', pronunciation: 'yōu huì' },
          { word: '降价', translation: 'to reduce price', pronunciation: 'jiàng jià' },
          { word: '最低价', translation: 'lowest price', pronunciation: 'zuì dī jià' },
          { word: '还价', translation: 'to counter-offer', pronunciation: 'huán jià' },
          { word: '成交', translation: 'deal/to close a deal', pronunciation: 'chéng jiāo' },
          { word: '太贵了', translation: 'too expensive', pronunciation: 'tài guì le' },
          { word: '不值得', translation: 'not worth it', pronunciation: 'bù zhí de' },
          { word: '算了', translation: 'forget it', pronunciation: 'suàn le' },
          { word: '再考虑', translation: 'to reconsider', pronunciation: 'zài kǎo lǜ' },
          { word: '可以再便宜吗', translation: 'can it be cheaper', pronunciation: 'kě yǐ zài pián yi ma' },
          { word: '最多', translation: 'at most', pronunciation: 'zuì duō' },
          { word: '质量', translation: 'quality', pronunciation: 'zhì liàng' },
          { word: '真的', translation: 'really/genuine', pronunciation: 'zhēn de' },
          { word: '假的', translation: 'fake/counterfeit', pronunciation: 'jiǎ de' }
        ],
        grammarPoints: [
          'The structure 能不能 (néng bù néng) for "can or cannot"',
          'The structure 再 (zài) + adjective + 一点 (yì diǎn) for "a bit more..."',
          'The structure 最多 (zuì duō) + amount for "at most..."',
          'The structure 如果...就... (rú guǒ...jiù...) for conditional statements',
          'The structure 太...了 (tài...le) for emphasis'
        ],
        culturalNote: "Bargaining is a cultural practice in China, particularly in markets, small shops, and tourist areas. It's often viewed as a social interaction rather than a confrontation. Starting at 30-50% of the asking price is common in markets. However, bargaining is not appropriate in department stores, supermarkets, or high-end shops with fixed prices. The concept of 'saving face' influences bargaining - maintaining a friendly, respectful tone is important. Showing interest in multiple items may help secure better deals, as vendors may offer discounts for buying more. Walking away is a powerful bargaining technique, as vendors often call customers back with better prices.",
        dialogue: [
          { speaker: '顾客 (Gù kè)', text: '这个手工艺品多少钱？', translation: 'How much is this handicraft?' },
          { speaker: '摊主 (Tān zhǔ)', text: '这个很特别，两百块。', translation: 'This is very special, 200 yuan.' },
          { speaker: '顾客 (Gù kè)', text: '太贵了！能便宜一点吗？', translation: 'Too expensive! Can it be cheaper?' },
          { speaker: '摊主 (Tān zhǔ)', text: '这个是纯手工的，质量很好。一百八十块，不能再少了。', translation: 'This is purely handmade with good quality. 180 yuan, can\'t go any lower.' },
          { speaker: '顾客 (Gù kè)', text: '一百块怎么样？', translation: 'How about 100 yuan?' },
          { speaker: '摊主 (Tān zhǔ)', text: '不行，太低了。这样吧，一百五十块。', translation: 'No, that\'s too low. How about 150 yuan?' },
          { speaker: '顾客 (Gù kè)', text: '还是太贵了。我最多出一百二十块。', translation: 'Still too expensive. I\'ll pay 120 yuan at most.' },
          { speaker: '摊主 (Tān zhǔ)', text: '一百三十块，这是最低价了。', translation: '130 yuan, this is the lowest price.' },
          { speaker: '顾客 (Gù kè)', text: '好吧，一百三十就一百三十。', translation: 'Alright, 130 it is.' },
          { speaker: '摊主 (Tān zhǔ)', text: '成交！如果你买两个，我可以给你更优惠的价格。', translation: 'Deal! If you buy two, I can give you an even better price.' },
          { speaker: '顾客 (Gù kè)', text: '两个多少钱？', translation: 'How much for two?' },
          { speaker: '摊主 (Tān zhǔ)', text: '两个两百五十块。', translation: '250 yuan for two.' },
          { speaker: '顾客 (Gù kè)', text: '好，我买两个。', translation: 'Good, I\'ll take two.' }
        ],
        exercises: [
          {
            id: 'zh-ex10-4-1',
            type: 'multipleChoice',
            question: 'What was the original price of the handicraft in the dialogue?',
            options: ['一百块', '一百三十块', '一百五十块', '两百块'],
            correctAnswer: '两百块',
            explanation: 'The vendor initially says 这个很特别，两百块 (This is very special, 200 yuan).'
          },
          {
            id: 'zh-ex10-4-2',
            type: 'matching',
            question: 'Match the Chinese bargaining terms with their English meanings',
            pairs: [
              { left: '讲价', right: 'to bargain' },
              { left: '便宜一点', right: 'a bit cheaper' },
              { left: '最低价', right: 'lowest price' },
              { left: '成交', right: 'deal' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex10-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "This is too expensive, can you make it cheaper?"',
            sourceText: 'This is too expensive, can you make it cheaper?',
            targetLanguage: 'zh',
            correctAnswer: '这个太贵了，能便宜一点吗？',
            hints: ['Use 太贵了 for "too expensive"', '能...吗 for "can you..."'],
            explanation: '这个太贵了，能便宜一点吗？ combines the expression of excess with a polite request for a lower price'
          },
          {
            id: 'zh-ex10-4-4',
            type: 'speaking',
            question: 'Practice saying: "I\'ll pay 200 yuan at most"',
            correctAnswer: '我最多出两百块',
            explanation: 'This uses 最多 (zuì duō) to indicate the maximum amount you\'re willing to pay'
          },
          {
            id: 'zh-ex10-4-5',
            type: 'ordering',
            question: 'Put these bargaining phrases in a logical sequence',
            items: ['成交！', '这个多少钱？', '太贵了！', '最多一百块'],
            correctOrder: ['这个多少钱？', '太贵了！', '最多一百块', '成交！'],
            correctAnswer: '这个多少钱？ 太贵了！ 最多一百块 成交！',
            explanation: 'Logical bargaining sequence: ask price → express it\'s too expensive → make final offer → close the deal'
          }
        ]
      },
      {
        id: 'zh-10-5',
        title: '网上购物 Online Shopping',
        description: 'Navigate Chinese e-commerce platforms and online shopping terminology',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "太棒了！China leads the world in e-commerce, with platforms like Taobao and JD.com transforming how people shop. Today we'll explore online shopping vocabulary, learn to navigate Chinese e-commerce sites, and understand digital payment systems. You'll be ready to join millions of Chinese consumers in the exciting world of online shopping!",
        keyPoints: [
          'Chinese e-commerce platforms and terminology',
          'Navigating online shopping websites and apps',
          'Understanding product listings and reviews',
          'Online payment and delivery options',
          'Customer service and return processes'
        ],
        vocabulary: [
          { word: '网上购物', translation: 'online shopping', pronunciation: 'wǎng shàng gòu wù' },
          { word: '电子商务', translation: 'e-commerce', pronunciation: 'diàn zǐ shāng wù' },
          { word: '网站', translation: 'website', pronunciation: 'wǎng zhàn' },
          { word: '应用程序', translation: 'app', pronunciation: 'yìng yòng chéng xù' },
          { word: '账户', translation: 'account', pronunciation: 'zhàng hù' },
          { word: '密码', translation: 'password', pronunciation: 'mì mǎ' },
          { word: '购物车', translation: 'shopping cart', pronunciation: 'gòu wù chē' },
          { word: '加入购物车', translation: 'add to cart', pronunciation: 'jiā rù gòu wù chē' },
          { word: '下单', translation: 'to place an order', pronunciation: 'xià dān' },
          { word: '付款', translation: 'to pay', pronunciation: 'fù kuǎn' },
          { word: '订单', translation: 'order', pronunciation: 'dìng dān' },
          { word: '配送', translation: 'delivery', pronunciation: 'pèi sòng' },
          { word: '快递', translation: 'express delivery', pronunciation: 'kuài dì' },
          { word: '评价', translation: 'review/rating', pronunciation: 'píng jià' },
          { word: '退款', translation: 'refund', pronunciation: 'tuì kuǎn' },
          { word: '客服', translation: 'customer service', pronunciation: 'kè fú' },
          { word: '优惠券', translation: 'coupon', pronunciation: 'yōu huì quàn' },
          { word: '促销', translation: 'promotion', pronunciation: 'cù xiāo' },
          { word: '包邮', translation: 'free shipping', pronunciation: 'bāo yóu' }
        ],
        grammarPoints: [
          'The structure 想要 (xiǎng yào) for expressing desire',
          'The structure 正在 (zhèng zài) for actions in progress',
          'The structure 已经 (yǐ jīng) for completed actions',
          'The structure 还没 (hái méi) for "not yet"',
          'The structure 需要 (xū yào) for expressing necessity'
        ],
        culturalNote: "China has the world's largest e-commerce market, with platforms like Taobao, JD.com, and Pinduoduo dominating. Mobile shopping is extremely popular, with most transactions occurring on smartphones. Live streaming e-commerce (直播带货, zhí bō dài huò) has exploded in popularity, where hosts demonstrate products in real-time. Chinese online shopping features incredibly fast delivery, often same-day in major cities. The shopping festival Singles' Day (双十一, shuāng shí yī) on November 11 generates more sales than Black Friday and Cyber Monday combined. Customer reviews and ratings are taken very seriously by Chinese shoppers, who often research extensively before purchasing.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '王芳，你经常网上购物吗？', translation: 'Wang Fang, do you often shop online?' },
          { speaker: '王芳 (Wáng Fāng)', text: '是的，我几乎什么都在网上买。你呢？', translation: 'Yes, I buy almost everything online. How about you?' },
          { speaker: '李明 (Lǐ Míng)', text: '我不太会用中国的购物网站。你用哪些网站或者应用？', translation: 'I\'m not very familiar with Chinese shopping websites. Which websites or apps do you use?' },
          { speaker: '王芳 (Wáng Fāng)', text: '我主要用淘宝和京东。淘宝上什么都有，京东的电子产品比较可靠。', translation: 'I mainly use Taobao and JD.com. Taobao has everything, and JD.com\'s electronic products are more reliable.' },
          { speaker: '李明 (Lǐ Míng)', text: '我想买一个新手机，怎么在京东上搜索？', translation: 'I want to buy a new phone. How do I search on JD.com?' },
          { speaker: '王芳 (Wáng Fāng)', text: '你需要先下载京东应用，然后注册账户。搜索框里输入你想要的产品就可以了。', translation: 'You need to download the JD app first, then register an account. Just type the product you want in the search box.' },
          { speaker: '李明 (Lǐ Míng)', text: '付款怎么办？我没有中国的银行卡。', translation: 'What about payment? I don\'t have a Chinese bank card.' },
          { speaker: '王芳 (Wáng Fāng)', text: '你可以用微信或支付宝支付，也可以货到付款。', translation: 'You can pay with WeChat or Alipay, or choose cash on delivery.' },
          { speaker: '李明 (Lǐ Míng)', text: '如果我不满意，可以退货吗？', translation: 'If I\'m not satisfied, can I return it?' },
          { speaker: '王芳 (Wáng Fāng)', text: '当然可以。大多数商品有七天无理由退货。你收到商品后，记得确认收货并评价。', translation: 'Of course. Most items have a seven-day no-questions-asked return policy. After receiving the item, remember to confirm receipt and leave a review.' }
        ],
        exercises: [
          {
            id: 'zh-ex10-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, which platform is more reliable for electronic products?',
            options: ['淘宝', '京东', '微信', '支付宝'],
            correctAnswer: '京东',
            explanation: 'Wang Fang says 京东的电子产品比较可靠 (JD.com\'s electronic products are more reliable).'
          },
          {
            id: 'zh-ex10-5-2',
            type: 'matching',
            question: 'Match the Chinese online shopping terms with their English meanings',
            pairs: [
              { left: '购物车', right: 'shopping cart' },
              { left: '下单', right: 'to place an order' },
              { left: '评价', right: 'review/rating' },
              { left: '退款', right: 'refund' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex10-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "I want to add this to my shopping cart"',
            sourceText: 'I want to add this to my shopping cart',
            targetLanguage: 'zh',
            correctAnswer: '我想把这个加入购物车',
            hints: ['Use 把...加入 for "add...to"', '购物车 means "shopping cart"'],
            explanation: '我想把这个加入购物车 uses the 把 structure to indicate what you want to add to your cart'
          },
          {
            id: 'zh-ex10-5-4',
            type: 'speaking',
            question: 'Practice asking: "How do I contact customer service?"',
            correctAnswer: '怎么联系客服？',
            explanation: 'This question asks how to reach customer service using a simple question structure'
          },
          {
            id: 'zh-ex10-5-5',
            type: 'fillBlank',
            question: 'Complete: "我已经_____了，现在正在等待_____。" (I\'ve already placed the order, now I\'m waiting for delivery.)',
            options: ['付款', '下单', '评价', '配送'],
            correctAnswer: ['下单', '配送'],
            explanation: '下单 (xià dān) means "to place an order" and 配送 (pèi sòng) means "delivery"'
          }
        ]
      },
      {
        id: 'zh-10-6',
        title: '综合实践：购物体验 Comprehensive Practice: Shopping Experience',
        description: 'Put everything together in realistic shopping scenarios',
        duration: 40,
        type: 'practice',
        status: 'locked',
        completionReward: 350,
        aiIntroduction: "恭喜你！You've learned so much about shopping in Chinese! Now let's put everything together in realistic scenarios. This comprehensive practice will help you integrate all the vocabulary, grammar, and cultural knowledge from this chapter. You'll be ready to navigate various shopping situations with confidence!",
        keyPoints: [
          'Integrating vocabulary from all previous lessons',
          'Applying grammar in complex shopping scenarios',
          'Navigating multiple shopping environments',
          'Handling various transaction types',
          'Demonstrating cultural awareness in shopping interactions'
        ],
        vocabulary: [
          { word: '购物体验', translation: 'shopping experience', pronunciation: 'gòu wù tǐ yàn' },
          { word: '顾客服务', translation: 'customer service', pronunciation: 'gù kè fú wù' },
          { word: '比较', translation: 'to compare', pronunciation: 'bǐ jiào' },
          { word: '选择', translation: 'to choose/choice', pronunciation: 'xuǎn zé' },
          { word: '决定', translation: 'to decide', pronunciation: 'jué dìng' },
          { word: '满意', translation: 'satisfied', pronunciation: 'mǎn yì' },
          { word: '不满意', translation: 'unsatisfied', pronunciation: 'bù mǎn yì' },
          { word: '推荐', translation: 'to recommend', pronunciation: 'tuī jiàn' },
          { word: '建议', translation: 'to suggest', pronunciation: 'jiàn yì' },
          { word: '投诉', translation: 'to complain', pronunciation: 'tóu sù' }
        ],
        grammarPoints: [
          'Review of all previous grammar structures',
          'Complex sentence formation',
          'Combining multiple grammar points',
          'Practical application of learned patterns',
          'Register variation (formal vs. informal language)'
        ],
        culturalNote: "Shopping in China involves understanding both traditional and modern practices. While bargaining is common in markets, fixed prices dominate in modern retail. Building relationships with shopkeepers (老板, lǎo bǎn) can lead to better service and occasional discounts, known as 熟客价 (shú kè jià) or 'regular customer price.' Chinese consumers increasingly value authenticity and quality, though price remains important. Shopping is often a social activity, with friends or family members providing opinions on purchases. Understanding these cultural nuances enhances the shopping experience and helps build positive interactions with vendors.",
        dialogue: [
          { speaker: '场景一：购物中心 (Scene 1: Shopping Mall)', text: '', translation: '' },
          { speaker: '李明 (Lǐ Míng)', text: '王芳，这家店的衣服质量怎么样？', translation: 'Wang Fang, how\'s the quality of clothes in this store?' },
          { speaker: '王芳 (Wáng Fāng)', text: '这家店的质量很好，但是价格也比较贵。', translation: 'The quality at this store is good, but the prices are also quite expensive.' },
          { speaker: '李明 (Lǐ Míng)', text: '我想买一件外套，你觉得哪种款式比较适合我？', translation: 'I want to buy a jacket. Which style do you think suits me better?' },
          { speaker: '王芳 (Wáng Fāng)', text: '我觉得这件蓝色的很适合你，你试试看。', translation: 'I think this blue one suits you well. Try it on.' },
          { speaker: '场景二：传统市场 (Scene 2: Traditional Market)', text: '', translation: '' },
          { speaker: '李明 (Lǐ Míng)', text: '老板，这个手工艺品多少钱？', translation: 'Boss, how much is this handicraft?' },
          { speaker: '摊主 (Tān zhǔ)', text: '三百块。', translation: '300 yuan.' },
          { speaker: '李明 (Lǐ Míng)', text: '太贵了！一百五十块怎么样？', translation: 'Too expensive! How about 150 yuan?' },
          { speaker: '摊主 (Tān zhǔ)', text: '不行，这个是纯手工的。两百五十块，不能再少了。', translation: 'No way, this is purely handmade. 250 yuan, can\'t go any lower.' },
          { speaker: '李明 (Lǐ Míng)', text: '两百块，成交？', translation: '200 yuan, deal?' },
          { speaker: '摊主 (Tān zhǔ)', text: '好吧，两百块。你是第一个客人，给你好价钱。', translation: 'Alright, 200 yuan. You\'re my first customer, so I\'ll give you a good price.' },
          { speaker: '场景三：网上购物 (Scene 3: Online Shopping)', text: '', translation: '' },
          { speaker: '王芳 (Wáng Fāng)', text: '你看，这个商品有促销，而且包邮。', translation: 'Look, this product is on sale and includes free shipping.' },
          { speaker: '李明 (Lǐ Míng)', text: '评价怎么样？好评多吗？', translation: 'How are the reviews? Are there many positive ones?' },
          { speaker: '王芳 (Wáng Fāng)', text: '好评率98%，已经有两千多人买过了。', translation: '98% positive reviews, and over 2,000 people have bought it.' },
          { speaker: '李明 (Lǐ Míng)', text: '那我也买一个。我把它加入购物车了，一会儿付款。', translation: 'Then I\'ll buy one too. I\'ve added it to my cart and will pay in a moment.' }
        ],
        exercises: [
          {
            id: 'zh-ex10-6-1',
            type: 'multipleChoice',
            question: 'In the traditional market scene, why did the vendor give a discount?',
            options: ['因为质量不好', '因为是第一个客人', '因为买了很多', '因为是熟客'],
            correctAnswer: '因为是第一个客人',
            explanation: 'The vendor says 你是第一个客人，给你好价钱 (You\'re my first customer, so I\'ll give you a good price).'
          },
          {
            id: 'zh-ex10-6-2',
            type: 'ordering',
            question: 'Put these online shopping steps in the correct sequence',
            items: ['付款', '评价', '加入购物车', '搜索商品'],
            correctOrder: ['搜索商品', '加入购物车', '付款', '评价'],
            correctAnswer: '搜索商品 加入购物车 付款 评价',
            explanation: 'Logical online shopping sequence: search for products → add to cart → pay → review'
          },
          {
            id: 'zh-ex10-6-3',
            type: 'translation',
            question: 'Translate to Chinese: "I want to buy a jacket that is both stylish and affordable"',
            sourceText: 'I want to buy a jacket that is both stylish and affordable',
            targetLanguage: 'zh',
            correctAnswer: '我想买一件既时尚又便宜的外套',
            hints: ['Use 既...又... for "both...and..."', '时尚 means "stylish"'],
            explanation: '我想买一件既时尚又便宜的外套 uses the 既...又... structure to describe something with multiple positive qualities'
          },
          {
            id: 'zh-ex10-6-4',
            type: 'speaking',
            question: 'Practice this complex sentence: "If the quality is good, I don\'t mind paying a bit more"',
            correctAnswer: '如果质量好，我不介意多付一点钱',
            explanation: 'This uses the conditional structure 如果...就... (with implied 就) to express willingness to pay more for quality'
          },
          {
            id: 'zh-ex10-6-5',
            type: 'writing',
            question: 'Write a paragraph describing your ideal shopping experience, including venue, items, and payment method',
            correctAnswer: '我理想的购物体验是这样的：首先，我喜欢在购物中心购物，因为那里的环境舒适，商品种类多。我通常会先在网上研究商品，比较价格，然后去实体店试用或试穿。对于衣服和鞋子，质量比价格更重要。我喜欢用微信支付，因为方便快捷。如果服务态度好，我会给好评并成为回头客。',
            explanation: 'Excellent! You\'ve created a comprehensive description of your ideal shopping experience, incorporating vocabulary and grammar from throughout the chapter.'
          }
        ]
      }
    ]
  };
  
  export { chapterTen, type Chapter, type Exercise, type Lesson };
