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
  
  const chapterThree: Chapter = {
    id: 'zh-beginner-3',
    title: '我的家庭 My Family',
    description: 'Learn to talk about family members, relationships, and family life in Chinese',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 240, // 4 hours total
    difficulty: 'A1',
    culturalTheme: 'Chinese Family Structure and Values',
    objectives: [
      'Master essential family vocabulary in Chinese',
      'Understand the complex Chinese kinship system',
      'Describe your family members and their relationships',
      'Ask about others\' families appropriately',
      'Gain insight into Chinese family values and traditions',
      'Use possessive structures to show family relationships'
    ],
    totalXP: 1600,
    lessons: [
      {
        id: 'zh-3-1',
        title: '家庭成员 Family Members',
        description: 'Learn essential Chinese vocabulary for immediate family members',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 180,
        aiIntroduction: "你好！I'm 李老师 (Teacher Li). Today we'll explore the heart of Chinese culture - the family. Family is the cornerstone of Chinese society, and understanding family terms will help you connect deeply with Chinese speakers. Let's learn the essential vocabulary for immediate family members!",
        keyPoints: [
          'Essential family member vocabulary in Chinese',
          'Understanding Chinese kinship terms and their complexity',
          'Using possessive 的 (de) to show relationships',
          'Cultural insight: Family hierarchy in Chinese culture',
          'Asking about others\' families respectfully'
        ],
        vocabulary: [
          { word: '家庭', translation: 'family', pronunciation: 'jiā tíng' },
          { word: '家人', translation: 'family members', pronunciation: 'jiā rén' },
          { word: '爸爸', translation: 'father/dad', pronunciation: 'bà ba' },
          { word: '妈妈', translation: 'mother/mom', pronunciation: 'mā ma' },
          { word: '父母', translation: 'parents', pronunciation: 'fù mǔ' },
          { word: '哥哥', translation: 'older brother', pronunciation: 'gē ge' },
          { word: '弟弟', translation: 'younger brother', pronunciation: 'dì di' },
          { word: '姐姐', translation: 'older sister', pronunciation: 'jiě jie' },
          { word: '妹妹', translation: 'younger sister', pronunciation: 'mèi mei' },
          { word: '兄弟', translation: 'brothers', pronunciation: 'xiōng dì' },
          { word: '姐妹', translation: 'sisters', pronunciation: 'jiě mèi' },
          { word: '儿子', translation: 'son', pronunciation: 'ér zi' },
          { word: '女儿', translation: 'daughter', pronunciation: 'nǚ ér' },
          { word: '孩子', translation: 'child', pronunciation: 'hái zi' },
          { word: '丈夫', translation: 'husband', pronunciation: 'zhàng fu' },
          { word: '妻子', translation: 'wife', pronunciation: 'qī zi' }
        ],
        grammarPoints: [
          'Using 的 (de) to show possession: 我的爸爸 (my father)',
          'The measure word 口 (kǒu) for counting family members',
          'The question structure 有没有 (yǒu méi yǒu) for asking if someone has siblings',
          'The verb 有 (yǒu) for expressing possession'
        ],
        culturalNote: "Chinese family structure traditionally emphasizes hierarchy based on age and generation. Respect for elders is paramount in Chinese culture. The family unit is considered the foundation of society, and family harmony is highly valued. Many Chinese families still maintain close relationships across generations, with grandparents often living with or near their children and grandchildren.",
        dialogue: [
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '王明，你家有几口人？', translation: 'Wang Ming, how many people are in your family?' },
          { speaker: '王明 (Wáng Míng)', text: '我家有五口人：爸爸、妈妈、哥哥、妹妹和我。', translation: 'There are five people in my family: father, mother, older brother, younger sister, and me.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '你爸爸妈妈做什么工作？', translation: 'What do your parents do for work?' },
          { speaker: '王明 (Wáng Míng)', text: '我爸爸是医生，妈妈是老师。', translation: 'My father is a doctor, and my mother is a teacher.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '你哥哥和妹妹呢？', translation: 'How about your older brother and younger sister?' },
          { speaker: '王明 (Wáng Míng)', text: '我哥哥在大学学习，妹妹在高中。', translation: 'My older brother studies at university, and my younger sister is in high school.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '玛丽，你家有几口人？', translation: 'Mary, how many people are in your family?' },
          { speaker: '玛丽 (Mǎ lì)', text: '我家有三口人：爸爸、妈妈和我。我没有兄弟姐妹。', translation: 'There are three people in my family: father, mother, and me. I don\'t have any siblings.' }
        ],
        exercises: [
          {
            id: 'zh-ex3-1-1',
            type: 'multipleChoice',
            question: 'How do you say "How many people are in your family?" in Chinese?',
            options: ['你家有多少人？', '你有几个家人？', '你家有几口人？', '你的家庭有多少？'],
            correctAnswer: '你家有几口人？',
            explanation: '你家有几口人？(nǐ jiā yǒu jǐ kǒu rén) uses the measure word 口 (kǒu) which is specific for counting family members.'
          },
          {
            id: 'zh-ex3-1-2',
            type: 'matching',
            question: 'Match the Chinese family terms with their English translations',
            pairs: [
              { left: '爸爸', right: 'father' },
              { left: '妈妈', right: 'mother' },
              { left: '哥哥', right: 'older brother' },
              { left: '妹妹', right: 'younger sister' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex3-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "I have one older sister and one younger brother"',
            sourceText: 'I have one older sister and one younger brother',
            targetLanguage: 'zh',
            correctAnswer: '我有一个姐姐和一个弟弟',
            hints: ['Use 有 for "have"', '一个 is "one" with measure word'],
            explanation: '我有一个姐姐和一个弟弟 follows the pattern: I + have + one + older sister + and + one + younger brother'
          },
          {
            id: 'zh-ex3-1-4',
            type: 'speaking',
            question: 'Practice saying: "My father is a doctor"',
            correctAnswer: '我爸爸是医生',
            explanation: 'Remember the tones: wǒ (third) bà ba (fourth-neutral) shì (fourth) yī shēng (first-first)'
          },
          {
            id: 'zh-ex3-1-5',
            type: 'fillBlank',
            question: 'Complete: "我家有_____口人：爸爸、妈妈和我。" (There are three people in my family: father, mother, and me)',
            options: ['二', '三', '四', '五'],
            correctAnswer: '三',
            explanation: '三 (sān) means "three" - counting father, mother, and yourself'
          }
        ]
      },
      {
        id: 'zh-3-2',
        title: '扩展家庭 Extended Family',
        description: 'Master the complex Chinese kinship system for extended family',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 220,
        aiIntroduction: "很好！Now let's expand our family vocabulary to include extended family members. Chinese has one of the world's most detailed kinship systems, with specific terms for each relative based on their relation to you. This precision reflects the importance of family connections in Chinese culture!",
        keyPoints: [
          'Vocabulary for grandparents, aunts, uncles, and cousins',
          'Understanding paternal vs maternal distinctions in Chinese kinship',
          'Age-based terminology for relatives',
          'Family tree structure in Chinese culture',
          'Addressing extended family members properly'
        ],
        vocabulary: [
          { word: '爷爷', translation: 'paternal grandfather', pronunciation: 'yé ye' },
          { word: '奶奶', translation: 'paternal grandmother', pronunciation: 'nǎi nai' },
          { word: '外公', translation: 'maternal grandfather', pronunciation: 'wài gōng' },
          { word: '外婆', translation: 'maternal grandmother', pronunciation: 'wài pó' },
          { word: '叔叔', translation: 'father\'s younger brother', pronunciation: 'shū shu' },
          { word: '伯伯', translation: 'father\'s older brother', pronunciation: 'bó bo' },
          { word: '姑姑', translation: 'father\'s sister', pronunciation: 'gū gu' },
          { word: '舅舅', translation: 'mother\'s brother', pronunciation: 'jiù jiu' },
          { word: '阿姨', translation: 'mother\'s sister', pronunciation: 'ā yí' },
          { word: '堂兄弟', translation: 'paternal male cousin', pronunciation: 'táng xiōng dì' },
          { word: '堂姐妹', translation: 'paternal female cousin', pronunciation: 'táng jiě mèi' },
          { word: '表兄弟', translation: 'maternal male cousin', pronunciation: 'biǎo xiōng dì' },
          { word: '表姐妹', translation: 'maternal female cousin', pronunciation: 'biǎo jiě mèi' },
          { word: '侄子', translation: 'brother\'s son/nephew', pronunciation: 'zhí zi' },
          { word: '侄女', translation: 'brother\'s daughter/niece', pronunciation: 'zhí nǚ' },
          { word: '外甥', translation: 'sister\'s son/nephew', pronunciation: 'wài shēng' },
          { word: '外甥女', translation: 'sister\'s daughter/niece', pronunciation: 'wài shēng nǚ' }
        ],
        grammarPoints: [
          'The prefix 外 (wài) for maternal relatives',
          'The distinction between 堂 (táng) and 表 (biǎo) cousins',
          'Age-based prefixes in sibling terms',
          'The structure for describing family relationships',
          'The use of 家 (jiā) as a possessive for family'
        ],
        culturalNote: "Chinese kinship terms are incredibly specific, distinguishing between paternal and maternal relatives, and between older and younger siblings. This precision reflects traditional Chinese family structure and the importance of knowing one's exact relationship to each family member. In practice, many younger Chinese people now use simplified terms, especially in urban areas, but understanding the traditional system provides insight into Chinese family values.",
        dialogue: [
          { speaker: '老师 (Lǎoshī)', text: '今天我们学习扩展家庭的词汇。中文的亲戚称呼很复杂。', translation: 'Today we\'ll learn vocabulary for extended family. Chinese kinship terms are very complex.' },
          { speaker: '学生 (Xuésheng)', text: '为什么中文区分爷爷和外公？', translation: 'Why does Chinese distinguish between paternal grandfather (yéye) and maternal grandfather (wàigōng)?' },
          { speaker: '老师 (Lǎoshī)', text: '因为传统中国是父系社会，家族关系很重要。', translation: 'Because traditional China was a patriarchal society, and family lineage was very important.' },
          { speaker: '学生 (Xuésheng)', text: '我的爸爸的妹妹应该叫什么？', translation: 'What should I call my father\'s younger sister?' },
          { speaker: '老师 (Lǎoshī)', text: '你爸爸的妹妹是你的姑姑。', translation: 'Your father\'s younger sister is your gūgu (aunt).' },
          { speaker: '学生 (Xuésheng)', text: '那我妈妈的哥哥呢？', translation: 'What about my mother\'s older brother?' },
          { speaker: '老师 (Lǎoshī)', text: '你妈妈的哥哥是你的舅舅。', translation: 'Your mother\'s older brother is your jiùjiu (uncle).' },
          { speaker: '学生 (Xuésheng)', text: '太复杂了！', translation: 'It\'s so complicated!' },
          { speaker: '老师 (Lǎoshī)', text: '没关系，慢慢学习。这些称呼反映了中国家庭文化。', translation: 'Don\'t worry, learn gradually. These terms reflect Chinese family culture.' }
        ],
        exercises: [
          {
            id: 'zh-ex3-2-1',
            type: 'multipleChoice',
            question: 'What is the correct term for your mother\'s father in Chinese?',
            options: ['爷爷', '外公', '伯伯', '舅舅'],
            correctAnswer: '外公',
            explanation: '外公 (wài gōng) specifically refers to your maternal grandfather (mother\'s father).'
          },
          {
            id: 'zh-ex3-2-2',
            type: 'matching',
            question: 'Match these Chinese kinship terms with their English meanings',
            pairs: [
              { left: '姑姑', right: 'father\'s sister' },
              { left: '舅舅', right: 'mother\'s brother' },
              { left: '表兄弟', right: 'maternal male cousin' },
              { left: '堂姐妹', right: 'paternal female cousin' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex3-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "My grandmother (mother\'s mother) is 80 years old"',
            sourceText: 'My grandmother (mother\'s mother) is 80 years old',
            targetLanguage: 'zh',
            correctAnswer: '我外婆八十岁了',
            hints: ['Use 外婆 for maternal grandmother', '八十 means "eighty"'],
            explanation: '我外婆八十岁了 correctly identifies the maternal grandmother using 外婆 (wài pó)'
          },
          {
            id: 'zh-ex3-2-4',
            type: 'fillBlank',
            question: 'Complete: "我爸爸的哥哥是我的_____。" (My father\'s older brother is my...)',
            options: ['叔叔', '舅舅', '伯伯', '姑父'],
            correctAnswer: '伯伯',
            explanation: '伯伯 (bó bo) is the term for father\'s older brother, while 叔叔 (shū shu) is for father\'s younger brother'
          },
          {
            id: 'zh-ex3-2-5',
            type: 'speaking',
            question: 'Practice saying: "I have two uncles and three aunts"',
            correctAnswer: '我有两个叔叔和三个阿姨',
            explanation: 'This is a simplified way to express having uncles and aunts without specifying which side of the family'
          }
        ]
      },
      {
        id: 'zh-3-3',
        title: '家庭关系 Family Relationships',
        description: 'Describe relationships between family members and family dynamics',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "太好了！Now that we know the vocabulary for family members, let's learn how to describe relationships between them. Understanding family dynamics is crucial in Chinese culture. Today we'll explore how to express family connections, describe relationships, and discuss family roles!",
        keyPoints: [
          'Describing relationships between family members',
          'Using possessive structures to show connections',
          'Discussing family roles and responsibilities',
          'Expressing family dynamics and interactions',
          'Understanding traditional vs modern Chinese family structures'
        ],
        vocabulary: [
          { word: '关系', translation: 'relationship', pronunciation: 'guān xì' },
          { word: '亲戚', translation: 'relative', pronunciation: 'qīn qi' },
          { word: '亲人', translation: 'family member', pronunciation: 'qīn rén' },
          { word: '夫妻', translation: 'husband and wife', pronunciation: 'fū qī' },
          { word: '婚姻', translation: 'marriage', pronunciation: 'hūn yīn' },
          { word: '结婚', translation: 'to get married', pronunciation: 'jié hūn' },
          { word: '离婚', translation: 'to divorce', pronunciation: 'lí hūn' },
          { word: '单亲家庭', translation: 'single-parent family', pronunciation: 'dān qīn jiā tíng' },
          { word: '关心', translation: 'to care for', pronunciation: 'guān xīn' },
          { word: '照顾', translation: 'to take care of', pronunciation: 'zhào gù' },
          { word: '孝顺', translation: 'filial piety', pronunciation: 'xiào shùn' },
          { word: '尊重', translation: 'to respect', pronunciation: 'zūn zhòng' },
          { word: '相处', translation: 'to get along with', pronunciation: 'xiāng chǔ' },
          { word: '和睦', translation: 'harmonious', pronunciation: 'hé mù' }
        ],
        grammarPoints: [
          'The possessive particle 的 (de) in family relationships',
          'The reciprocal 互相 (hù xiāng) for mutual actions',
          'The structure 跟...关系很好 (gēn...guān xì hěn hǎo) for good relationships',
          'Comparative structures with 比 (bǐ) for family comparisons',
          'The adverb 一起 (yì qǐ) for doing things together'
        ],
        culturalNote: "Chinese family relationships traditionally emphasize hierarchy, with clear roles based on age and generation. Filial piety (孝, xiào) - respect and care for one's parents and ancestors - remains a core value. While modern Chinese families are evolving, with smaller family sizes and changing dynamics, family harmony and mutual support continue to be highly valued. Many important decisions, like career choices or marriage, still involve family consultation.",
        dialogue: [
          { speaker: '王明 (Wáng Míng)', text: '你跟你爸爸关系好吗？', translation: 'Do you have a good relationship with your father?' },
          { speaker: '李娜 (Lǐ Nà)', text: '我跟爸爸关系很好。我们经常一起打篮球。你呢？', translation: 'I have a very good relationship with my father. We often play basketball together. How about you?' },
          { speaker: '王明 (Wáng Míng)', text: '我跟我妈妈比较亲近，跟爸爸不太说话。', translation: 'I\'m closer to my mother, and don\'t talk much with my father.' },
          { speaker: '李娜 (Lǐ Nà)', text: '为什么？', translation: 'Why?' },
          { speaker: '王明 (Wáng Míng)', text: '因为爸爸工作很忙，经常不在家。', translation: 'Because my father is very busy with work and often not at home.' },
          { speaker: '李娜 (Lǐ Nà)', text: '我的父母都很关心我，但是有时候管得太多了。', translation: 'My parents both care about me a lot, but sometimes they control too much.' },
          { speaker: '王明 (Wáng Míng)', text: '这是中国父母的特点！他们都希望孩子有好的未来。', translation: 'That\'s characteristic of Chinese parents! They all hope their children have a good future.' },
          { speaker: '李娜 (Lǐ Nà)', text: '对，我知道他们是爱我的。我很孝顺我的父母。', translation: 'Yes, I know they love me. I\'m very filial to my parents.' }
        ],
        exercises: [
          {
            id: 'zh-ex3-3-1',
            type: 'multipleChoice',
            question: 'How do you ask "Do you have a good relationship with your mother?" in Chinese?',
            options: ['你妈妈好吗？', '你跟妈妈关系好吗？', '你和妈妈好吗？', '你的妈妈关系好吗？'],
            correctAnswer: '你跟妈妈关系好吗？',
            explanation: '你跟妈妈关系好吗？(nǐ gēn mā ma guān xì hǎo ma) is the natural way to ask about relationship quality.'
          },
          {
            id: 'zh-ex3-3-2',
            type: 'matching',
            question: 'Match the Chinese relationship terms with their English meanings',
            pairs: [
              { left: '关系', right: 'relationship' },
              { left: '孝顺', right: 'filial piety' },
              { left: '照顾', right: 'to take care of' },
              { left: '相处', right: 'to get along with' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex3-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "My parents care about me very much"',
            sourceText: 'My parents care about me very much',
            targetLanguage: 'zh',
            correctAnswer: '我的父母很关心我',
            hints: ['Use 父母 for "parents"', '关心 means "to care about"'],
            explanation: '我的父母很关心我 expresses that your parents care deeply about you'
          },
          {
            id: 'zh-ex3-3-4',
            type: 'speaking',
            question: 'Practice saying: "I get along well with my siblings"',
            correctAnswer: '我跟兄弟姐妹相处得很好',
            explanation: 'This uses 相处得很好 (xiāng chǔ de hěn hǎo) meaning "get along very well"'
          },
          {
            id: 'zh-ex3-3-5',
            type: 'writing',
            question: 'Write about your relationship with a family member',
            correctAnswer: '我跟我妈妈关系很好。她总是支持我，我们经常一起聊天。我很爱我的妈妈。',
            explanation: 'Good! You\'ve described a positive relationship with your mother, mentioning support, communication, and love.'
          }
        ]
      },
      {
        id: 'zh-3-4',
        title: '家庭活动 Family Activities',
        description: 'Discuss common family activities and traditions in Chinese culture',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 240,
        aiIntroduction: "非常好！Family activities are an important part of Chinese culture. Today we'll learn to talk about what families do together, from daily routines to special celebrations. You'll discover traditional Chinese family activities and how they strengthen family bonds!",
        keyPoints: [
          'Vocabulary for common family activities and gatherings',
          'Discussing family traditions and celebrations',
          'Describing daily family routines and interactions',
          'Understanding the importance of meals in Chinese family life',
          'Expressing family togetherness and shared experiences'
        ],
        vocabulary: [
          { word: '团聚', translation: 'family gathering/reunion', pronunciation: 'tuán jù' },
          { word: '吃饭', translation: 'to eat/have a meal', pronunciation: 'chī fàn' },
          { word: '聊天', translation: 'to chat', pronunciation: 'liáo tiān' },
          { word: '看电视', translation: 'to watch TV', pronunciation: 'kàn diàn shì' },
          { word: '旅游', translation: 'to travel', pronunciation: 'lǚ yóu' },
          { word: '购物', translation: 'to shop', pronunciation: 'gòu wù' },
          { word: '做饭', translation: 'to cook', pronunciation: 'zuò fàn' },
          { word: '打扫', translation: 'to clean', pronunciation: 'dǎ sǎo' },
          { word: '过节', translation: 'to celebrate a festival', pronunciation: 'guò jié' },
          { word: '春节', translation: 'Spring Festival/Chinese New Year', pronunciation: 'chūn jié' },
          { word: '中秋节', translation: 'Mid-Autumn Festival', pronunciation: 'zhōng qiū jié' },
          { word: '团圆饭', translation: 'reunion dinner', pronunciation: 'tuán yuán fàn' },
          { word: '一起', translation: 'together', pronunciation: 'yì qǐ' },
          { word: '帮助', translation: 'to help', pronunciation: 'bāng zhù' },
          { word: '分享', translation: 'to share', pronunciation: 'fēn xiǎng' }
        ],
        grammarPoints: [
          'The adverb 一起 (yì qǐ) for doing things together',
          'The structure 跟...一起 (gēn...yì qǐ) for doing things with someone',
          'Time expressions with 每 (měi) for habitual activities',
          'The adverb 常常/经常 (cháng cháng/jīng cháng) for frequent actions',
          'The structure 有时候 (yǒu shí hou) for occasional activities'
        ],
        culturalNote: "Family meals are central to Chinese family life, with everyone gathering around a table to share dishes. Major festivals like Chinese New Year and Mid-Autumn Festival emphasize family reunions, with many Chinese people traveling long distances to be with family. Traditional activities like making dumplings together, playing mahjong, or simply watching the Spring Festival Gala on TV are ways families bond. Even in modern China, regular family gatherings remain important.",
        dialogue: [
          { speaker: '王奶奶 (Wáng Nǎinai)', text: '你们家平时都做什么活动？', translation: 'What activities does your family usually do?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我们家每天晚上都一起吃晚饭，周末常常一起看电影。', translation: 'Our family eats dinner together every night, and we often watch movies together on weekends.' },
          { speaker: '王奶奶 (Wáng Nǎinai)', text: '真好！你们过春节做什么？', translation: 'That\'s nice! What do you do for Chinese New Year?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '春节我们全家人一起包饺子，看春晚，还会给孩子们发红包。', translation: 'For Chinese New Year, our whole family makes dumplings together, watches the Spring Festival Gala, and gives red envelopes to the children.' },
          { speaker: '王奶奶 (Wáng Nǎinai)', text: '你们家人一起旅游吗？', translation: 'Does your family travel together?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '是的，每年暑假我们都会一起去旅游。去年我们去了北京。', translation: 'Yes, we travel together every summer vacation. Last year we went to Beijing.' },
          { speaker: '王奶奶 (Wáng Nǎinai)', text: '家人一起活动很重要，可以增进感情。', translation: 'Doing activities together as a family is very important; it can strengthen relationships.' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '对，我很珍惜和家人在一起的时间。', translation: 'Yes, I really cherish the time spent with my family.' }
        ],
        exercises: [
          {
            id: 'zh-ex3-4-1',
            type: 'multipleChoice',
            question: 'What is the Chinese term for "family reunion"?',
            options: ['家庭活动', '团聚', '一起玩', '家人时间'],
            correctAnswer: '团聚',
            explanation: '团聚 (tuán jù) specifically refers to family members coming together for a reunion.'
          },
          {
            id: 'zh-ex3-4-2',
            type: 'matching',
            question: 'Match the Chinese festival terms with their English meanings',
            pairs: [
              { left: '春节', right: 'Chinese New Year' },
              { left: '中秋节', right: 'Mid-Autumn Festival' },
              { left: '团圆饭', right: 'reunion dinner' },
              { left: '红包', right: 'red envelope' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex3-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "Our family eats dinner together every day"',
            sourceText: 'Our family eats dinner together every day',
            targetLanguage: 'zh',
            correctAnswer: '我们家每天一起吃晚饭',
            hints: ['Use 每天 for "every day"', '一起 means "together"'],
            explanation: '我们家每天一起吃晚饭 follows the pattern: our family + every day + together + eat dinner'
          },
          {
            id: 'zh-ex3-4-4',
            type: 'speaking',
            question: 'Practice saying: "During Chinese New Year, we make dumplings together"',
            correctAnswer: '春节的时候，我们一起包饺子',
            explanation: 'This uses 春节的时候 (chūn jié de shí hou) meaning "during Chinese New Year"'
          },
          {
            id: 'zh-ex3-4-5',
            type: 'writing',
            question: 'Write about a family activity you enjoy doing with your family',
            correctAnswer: '我喜欢和家人一起旅游。每年夏天，我们全家人会去不同的地方。一起旅游很有趣，也能增进家人之间的感情。',
            explanation: 'Excellent! You\'ve described a family travel tradition, when it happens, and why it\'s meaningful.'
          }
        ]
      },
      {
        id: 'zh-3-5',
        title: '家庭价值观 Family Values',
        description: 'Explore traditional Chinese family values and their modern expressions',
        duration: 35,
        type: 'lesson',
        status: 'locked',
        completionReward: 260,
        aiIntroduction: "做得好！Understanding Chinese family values will give you deeper insight into Chinese culture and society. Today we'll explore traditional values like filial piety and family harmony, and see how they're expressed in modern China. These cultural concepts will help you understand Chinese people's attitudes and behaviors!",
        keyPoints: [
          'Understanding core Chinese family values',
          'Discussing filial piety and respect for elders',
          'Exploring family harmony and collective decision-making',
          'Comparing traditional and modern family values',
          'Expressing personal values about family'
        ],
        vocabulary: [
          { word: '价值观', translation: 'values', pronunciation: 'jià zhí guān' },
          { word: '传统', translation: 'tradition/traditional', pronunciation: 'chuán tǒng' },
          { word: '现代', translation: 'modern', pronunciation: 'xiàn dài' },
          { word: '孝顺', translation: 'filial piety', pronunciation: 'xiào shùn' },
          { word: '尊老爱幼', translation: 'respect the old and care for the young', pronunciation: 'zūn lǎo ài yòu' },
          { word: '和睦', translation: 'harmonious', pronunciation: 'hé mù' },
          { word: '责任', translation: 'responsibility', pronunciation: 'zé rèn' },
          { word: '奉养', translation: 'to support (parents)', pronunciation: 'fèng yǎng' },
          { word: '听话', translation: 'obedient', pronunciation: 'tīng huà' },
          { word: '独立', translation: 'independent', pronunciation: 'dú lì' },
          { word: '教育', translation: 'education', pronunciation: 'jiào yù' },
          { word: '成功', translation: 'success', pronunciation: 'chéng gōng' },
          { word: '孝道', translation: 'filial duty', pronunciation: 'xiào dào' },
          { word: '家风', translation: 'family values/traditions', pronunciation: 'jiā fēng' },
          { word: '养儿防老', translation: 'raise children for old age security', pronunciation: 'yǎng ér fáng lǎo' }
        ],
        grammarPoints: [
          'The structure 应该 (yīng gāi) for expressing obligations',
          'The adverb 必须 (bì xū) for strong necessity',
          'The structure 虽然...但是... (suī rán...dàn shì...) for "although...but..."',
          'The adverb 越来越 (yuè lái yuè) for "more and more"',
          'The structure 对...来说 (duì...lái shuō) for "for/to someone"'
        ],
        culturalNote: "Filial piety (孝, xiào) is one of the most important traditional Chinese values, emphasizing children's respect, obedience, and care for their parents and ancestors. This concept, rooted in Confucianism, continues to influence modern Chinese society. While younger generations may express it differently, the core value of respecting and caring for parents remains strong. Family harmony (家和万事兴, jiā hé wàn shì xīng - 'when the family is harmonious, all affairs will prosper') is another central value.",
        dialogue: [
          { speaker: '王教授 (Wáng Jiàoshòu)', text: '在中国传统文化中，孝顺是最重要的价值观之一。', translation: 'In traditional Chinese culture, filial piety is one of the most important values.' },
          { speaker: '学生 (Xuésheng)', text: '孝顺是什么意思？', translation: 'What does filial piety mean?' },
          { speaker: '王教授 (Wáng Jiàoshòu)', text: '孝顺就是尊重父母，照顾他们，听他们的话。', translation: 'Filial piety means respecting parents, taking care of them, and listening to them.' },
          { speaker: '学生 (Xuésheng)', text: '现代中国年轻人还很孝顺吗？', translation: 'Are young people in modern China still filial?' },
          { speaker: '王教授 (Wáng Jiàoshòu)', text: '虽然表达方式不同了，但是孝顺的价值观还在。年轻人会给父母钱，常常打电话，节假日回家看望他们。', translation: 'Although the expression is different, the value of filial piety remains. Young people give money to their parents, call them often, and visit them during holidays.' },
          { speaker: '学生 (Xuésheng)', text: '在中国，家庭和个人，哪个更重要？', translation: 'In China, which is more important, family or individual?' },
          { speaker: '王教授 (Wáng Jiàoshòu)', text: '传统上，家庭比个人更重要。中国人常说"家和万事兴"。', translation: 'Traditionally, family is more important than the individual. Chinese people often say "When the family is harmonious, all affairs will prosper."' },
          { speaker: '学生 (Xuésheng)', text: '现在越来越多的年轻人也很注重个人发展。', translation: 'Now more and more young people also value personal development.' },
          { speaker: '王教授 (Wáng Jiàoshòu)', text: '对，这是社会变化的结果。但是家庭对中国人来说，永远是最重要的。', translation: 'Yes, this is the result of social changes. But for Chinese people, family will always be the most important.' }
        ],
        exercises: [
          {
            id: 'zh-ex3-5-1',
            type: 'multipleChoice',
            question: 'What is the Chinese term for "filial piety"?',
            options: ['家庭', '传统', '孝顺', '和睦'],
            correctAnswer: '孝顺',
            explanation: '孝顺 (xiào shùn) refers to the virtue of respect for one\'s parents, elders, and ancestors.'
          },
          {
            id: 'zh-ex3-5-2',
            type: 'matching',
            question: 'Match the Chinese value terms with their English meanings',
            pairs: [
              { left: '尊老爱幼', right: 'respect the old and care for the young' },
              { left: '家和万事兴', right: 'when the family is harmonious, all affairs prosper' },
              { left: '养儿防老', right: 'raise children for old age security' },
              { left: '家风', right: 'family values/traditions' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex3-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "Children should respect their parents"',
            sourceText: 'Children should respect their parents',
            targetLanguage: 'zh',
            correctAnswer: '孩子应该尊重父母',
            hints: ['Use 应该 for "should"', '尊重 means "respect"'],
            explanation: '孩子应该尊重父母 expresses a cultural expectation using the modal verb 应该 (yīng gāi)'
          },
          {
            id: 'zh-ex3-5-4',
            type: 'speaking',
            question: 'Practice saying: "Family harmony is very important in Chinese culture"',
            correctAnswer: '家庭和睦在中国文化中很重要',
            explanation: 'This expresses a key Chinese cultural value about family harmony'
          },
          {
            id: 'zh-ex3-5-5',
            type: 'writing',
            question: 'Write about an important family value in your culture and compare it with Chinese values',
            correctAnswer: '在我的文化中，个人独立很重要。父母鼓励孩子独立思考和生活。这和中国传统的孝顺不同，但是我们也很尊重父母。',
            explanation: 'Excellent! You\'ve identified a value from your culture and thoughtfully compared it with Chinese values.'
          }
        ]
      },
      {
        id: 'zh-3-6',
        title: '家庭故事 Family Stories',
        description: 'Share family stories and learn to talk about family history',
        duration: 30,
        type: 'story',
        status: 'locked',
        completionReward: 220,
        aiIntroduction: "太棒了！Family stories connect generations and preserve cultural heritage. Today we'll learn how to share family stories and talk about family history in Chinese. You'll discover how Chinese families pass down their stories and values through generations!",
        keyPoints: [
          'Vocabulary for talking about family history and stories',
          'Narrative structures for telling family stories',
          'Using past tense markers for historical events',
          'Understanding the importance of ancestry in Chinese culture',
          'Expressing family pride and heritage'
        ],
        vocabulary: [
          { word: '故事', translation: 'story', pronunciation: 'gù shi' },
          { word: '历史', translation: 'history', pronunciation: 'lì shǐ' },
          { word: '祖先', translation: 'ancestor', pronunciation: 'zǔ xiān' },
          { word: '祖国', translation: 'motherland', pronunciation: 'zǔ guó' },
          { word: '家族', translation: 'clan/extended family', pronunciation: 'jiā zú' },
          { word: '传统', translation: 'tradition', pronunciation: 'chuán tǒng' },
          { word: '记忆', translation: 'memory', pronunciation: 'jì yì' },
          { word: '经历', translation: 'experience', pronunciation: 'jīng lì' },
          { word: '成长', translation: 'to grow up', pronunciation: 'chéng zhǎng' },
          { word: '童年', translation: 'childhood', pronunciation: 'tóng nián' },
          { word: '老家', translation: 'hometown/ancestral home', pronunciation: 'lǎo jiā' },
          { word: '搬家', translation: 'to move house', pronunciation: 'bān jiā' },
          { word: '过去', translation: 'past', pronunciation: 'guò qù' },
          { word: '现在', translation: 'present', pronunciation: 'xiàn zài' },
          { word: '将来', translation: 'future', pronunciation: 'jiāng lái' }
        ],
        grammarPoints: [
          'The particle 了 (le) for completed actions',
          'The structure 以前 (yǐ qián) for "before/in the past"',
          'The adverb 曾经 (céng jīng) for past experiences',
          'The structure 是...的 (shì...de) for emphasizing past actions',
          'Time sequence expressions for storytelling'
        ],
        culturalNote: "Family stories and ancestral history hold special significance in Chinese culture. Many Chinese families maintain genealogy records (家谱, jiā pǔ) that trace their lineage back many generations. During festivals like Qingming (Tomb Sweeping Day), families visit ancestral graves and share stories about their forebears. Even in modern China, many people can tell you which province or village their family originally came from, maintaining a connection to their ancestral roots.",
        dialogue: [
          { speaker: '爷爷 (Yéye)', text: '小明，你知道我们家族的故事吗？', translation: 'Xiao Ming, do you know our family\'s story?' },
          { speaker: '小明 (Xiǎo Míng)', text: '不太清楚，爷爷，您能给我讲讲吗？', translation: 'Not really, Grandpa. Could you tell me about it?' },
          { speaker: '爷爷 (Yéye)', text: '我们家族原来是山东人。你的曾祖父在1940年代搬到了北京。', translation: 'Our family originally came from Shandong. Your great-grandfather moved to Beijing in the 1940s.' },
          { speaker: '小明 (Xiǎo Míng)', text: '他为什么搬到北京？', translation: 'Why did he move to Beijing?' },
          { speaker: '爷爷 (Yéye)', text: '因为战争。那时候生活很艰难，他来北京找工作。', translation: 'Because of the war. Life was very difficult then, and he came to Beijing to find work.' },
          { speaker: '小明 (Xiǎo Míng)', text: '他是做什么工作的？', translation: 'What did he do for work?' },
          { speaker: '爷爷 (Yéye)', text: '他是木匠，手艺很好。后来他在北京开了一家家具店。', translation: 'He was a carpenter with excellent skills. Later he opened a furniture store in Beijing.' },
          { speaker: '小明 (Xiǎo Míng)', text: '我们现在还有亲戚在山东吗？', translation: 'Do we still have relatives in Shandong now?' },
          { speaker: '爷爷 (Yéye)', text: '有，你的三叔一家还住在那里。明年春节我们可以一起回老家看看。', translation: 'Yes, your third uncle\'s family still lives there. Next Chinese New Year we can go back to our hometown together.' },
          { speaker: '小明 (Xiǎo Míng)', text: '太好了！我想了解更多我们家族的历史。', translation: 'Great! I want to learn more about our family\'s history.' }
        ],
        exercises: [
          {
            id: 'zh-ex3-6-1',
            type: 'multipleChoice',
            question: 'What is the Chinese term for "ancestral home" or "hometown"?',
            options: ['祖国', '家族', '老家', '家庭'],
            correctAnswer: '老家',
            explanation: '老家 (lǎo jiā) refers to one\'s ancestral hometown or place of family origin.'
          },
          {
            id: 'zh-ex3-6-2',
            type: 'matching',
            question: 'Match the Chinese time-related terms with their English meanings',
            pairs: [
              { left: '过去', right: 'past' },
              { left: '现在', right: 'present' },
              { left: '将来', right: 'future' },
              { left: '童年', right: 'childhood' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex3-6-3',
            type: 'translation',
            question: 'Translate to Chinese: "My grandfather moved to Beijing in 1980"',
            sourceText: 'My grandfather moved to Beijing in 1980',
            targetLanguage: 'zh',
            correctAnswer: '我爷爷1980年搬到了北京',
            hints: ['Use 搬到 for "moved to"', '了 indicates completed action'],
            explanation: '我爷爷1980年搬到了北京 places the time expression (1980年) before the verb phrase'
          },
          {
            id: 'zh-ex3-6-4',
            type: 'speaking',
            question: 'Practice saying: "I want to learn more about my family\'s history"',
            correctAnswer: '我想了解更多我家族的历史',
            explanation: 'This expresses interest in learning about family history'
          },
          {
            id: 'zh-ex3-6-5',
            type: 'writing',
            question: 'Write a short paragraph about a family story or tradition',
            correctAnswer: '我爷爷经常给我讲他小时候的故事。他在农村长大，生活很辛苦，但是很快乐。每年春节，我们全家人都会一起包饺子，这是我们家的传统。',
            explanation: 'Excellent! You\'ve shared a family story about your grandfather and mentioned a family tradition of making dumplings during Chinese New Year.'
          }
        ]
      },
      {
        id: 'zh-3-7',
        title: '家庭对话 Family Conversations',
        description: 'Practice realistic conversations about family in various contexts',
        duration: 40,
        type: 'conversation',
        status: 'locked',
        completionReward: 280,
        aiIntroduction: "太好了！Now let's put everything together in realistic conversations about family. Today we'll practice dialogues in different contexts - from casual chats with friends to formal family introductions. These practical scenarios will prepare you for real-life discussions about family in Chinese!",
        keyPoints: [
          'Engaging in natural conversations about family',
          'Adapting language for different social contexts',
          'Asking appropriate questions about others\' families',
          'Responding to questions about your own family',
          'Navigating potentially sensitive family topics'
        ],
        vocabulary: [
          { word: '聊天', translation: 'to chat', pronunciation: 'liáo tiān' },
          { word: '谈论', translation: 'to discuss', pronunciation: 'tán lùn' },
          { word: '介绍', translation: 'to introduce', pronunciation: 'jiè shào' },
          { word: '问候', translation: 'to send regards', pronunciation: 'wèn hòu' },
          { word: '代我问好', translation: 'give my regards', pronunciation: 'dài wǒ wèn hǎo' },
          { word: '打电话', translation: 'to make a phone call', pronunciation: 'dǎ diàn huà' },
          { word: '拜访', translation: 'to visit', pronunciation: 'bài fǎng' },
          { word: '邀请', translation: 'to invite', pronunciation: 'yāo qǐng' },
          { word: '客人', translation: 'guest', pronunciation: 'kè rén' },
          { word: '主人', translation: 'host', pronunciation: 'zhǔ rén' },
          { word: '寒暄', translation: 'to exchange pleasantries', pronunciation: 'hán xuān' },
          { word: '话题', translation: 'topic', pronunciation: 'huà tí' }
        ],
        grammarPoints: [
          'Conversation connectors and transitions',
          'Polite question formations about family',
          'Appropriate responses to personal questions',
          'The structure 请问 (qǐng wèn) for polite inquiries',
          'The structure 替/帮...问好 (tì/bāng...wèn hǎo) for sending regards'
        ],
        culturalNote: "When meeting Chinese people, family is often a safe and welcome conversation topic. However, be aware that some may be sensitive about the one-child policy's effects on their family structure. It's common for Chinese people to ask you to 'give their regards' to your family members, even if they've never met them - this shows respect for your family connections. When invited to a Chinese home, bringing a small gift and complimenting their family photos or children is appreciated.",
        dialogue: [
          { speaker: '场景一：初次见面 (Scene 1: First Meeting)', text: '', translation: '' },
          { speaker: '李明 (Lǐ Míng)', text: '你好，很高兴认识你！你是一个人来中国吗？', translation: 'Hello, nice to meet you! Did you come to China alone?' },
          { speaker: '大卫 (Dà wèi)', text: '你好！是的，我自己来的。我的家人都在美国。', translation: 'Hello! Yes, I came by myself. My family is all in the US.' },
          { speaker: '李明 (Lǐ Míng)', text: '你家有几口人？', translation: 'How many people are in your family?' },
          { speaker: '大卫 (Dà wèi)', text: '我家有四口人：爸爸、妈妈、妹妹和我。你呢？', translation: 'There are four people in my family: father, mother, younger sister, and me. How about you?' },
          { speaker: '李明 (Lǐ Míng)', text: '我是独生子女，就我和父母。你想念你的家人吗？', translation: 'I\'m an only child, just me and my parents. Do you miss your family?' },
          { speaker: '大卫 (Dà wèi)', text: '是的，有点儿。不过我们经常视频通话。', translation: 'Yes, a little bit. But we often video chat.' },
          { speaker: '场景二：家庭聚会 (Scene 2: Family Gathering)', text: '', translation: '' },
          { speaker: '王阿姨 (Wáng Āyí)', text: '这是我的侄子大卫，他是美国人，在北京大学学习中文。', translation: 'This is my nephew David. He\'s American and studies Chinese at Peking University.' },
          { speaker: '张叔叔 (Zhāng Shūshu)', text: '你好，大卫！欢迎来我们家。你在中国习惯吗？', translation: 'Hello, David! Welcome to our home. Have you gotten used to life in China?' },
          { speaker: '大卫 (Dà wèi)', text: '习惯了，谢谢。中国人很友好，让我感觉像在家一样。', translation: 'I\'ve gotten used to it, thank you. Chinese people are very friendly, making me feel at home.' },
          { speaker: '张叔叔 (Zhāng Shūshu)', text: '你父母一定很想你。他们来中国看过你吗？', translation: 'Your parents must miss you a lot. Have they visited you in China?' },
          { speaker: '大卫 (Dà wèi)', text: '还没有，但是他们计划明年春节来。', translation: 'Not yet, but they\'re planning to come next Chinese New Year.' },
          { speaker: '张叔叔 (Zhāng Shūshu)', text: '太好了！春节是中国最重要的家庭节日。', translation: 'Great! Chinese New Year is the most important family holiday in China.' }
        ],
        exercises: [
          {
            id: 'zh-ex3-7-1',
            type: 'multipleChoice',
            question: 'What is an appropriate way to ask if someone misses their family?',
            options: ['你爱你的家人吗？', '你想念你的家人吗？', '你的家人好吗？', '你喜欢你的家人吗？'],
            correctAnswer: '你想念你的家人吗？',
            explanation: '你想念你的家人吗？(nǐ xiǎng niàn nǐ de jiā rén ma) uses 想念 (xiǎng niàn) which specifically means "to miss/long for".'
          },
          {
            id: 'zh-ex3-7-2',
            type: 'matching',
            question: 'Match the Chinese social phrases with their English meanings',
            pairs: [
              { left: '代我问好', right: 'give my regards' },
              { left: '欢迎来我们家', right: 'welcome to our home' },
              { left: '初次见面', right: 'first meeting' },
              { left: '寒暄', right: 'to exchange pleasantries' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex3-7-3',
            type: 'ordering',
            question: 'Put these conversation phrases in a natural order',
            items: ['你家有几口人？', '你好，很高兴认识你！', '我家有四口人', '你是一个人来中国吗？'],
            correctOrder: ['你好，很高兴认识你！', '你是一个人来中国吗？', '你家有几口人？', '我家有四口人'],
            correctAnswer: '你好，很高兴认识你！ 你是一个人来中国吗？ 你家有几口人？ 我家有四口人',
            explanation: 'A natural conversation flow: greeting → asking about travel → asking about family size → responding about family'
          },
          {
            id: 'zh-ex3-7-4',
            type: 'translation',
            question: 'Translate to Chinese: "Please give my regards to your parents"',
            sourceText: 'Please give my regards to your parents',
            targetLanguage: 'zh',
            correctAnswer: '请代我向你父母问好',
            hints: ['Use 代我 for "on my behalf"', '问好 means "send regards"'],
            explanation: '请代我向你父母问好 is a polite way to send regards to someone\'s family members'
          },
          {
            id: 'zh-ex3-7-5',
            type: 'speaking',
            question: 'Practice this dialogue response: "I\'m an only child, just me and my parents"',
            correctAnswer: '我是独生子女，就我和父母',
            explanation: '独生子女 (dú shēng zǐ nǚ) specifically refers to an only child, common in China due to the former one-child policy'
          }
        ]
      },
      {
        id: 'zh-3-8',
        title: '综合复习：家庭 Comprehensive Review: Family',
        description: 'Review and integrate all family-related vocabulary and concepts',
        duration: 30,
        type: 'practice',
        status: 'locked',
        completionReward: 300,
        aiIntroduction: "恭喜你！You've learned so much about discussing family in Chinese! Now let's review and integrate everything from this chapter. This comprehensive practice will help you build confidence in talking about family in various contexts and prepare you for real-life conversations!",
        keyPoints: [
          'Review all family vocabulary and relationship terms',
          'Practice complete conversations about family',
          'Integrate cultural knowledge with language skills',
          'Build confidence in discussing family topics',
          'Apply grammar patterns in context'
        ],
        vocabulary: [
          { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
          { word: '掌握', translation: 'to master', pronunciation: 'zhǎng wò' },
          { word: '运用', translation: 'to apply/use', pronunciation: 'yùn yòng' },
          { word: '提高', translation: 'to improve', pronunciation: 'tí gāo' },
          { word: '流利', translation: 'fluent', pronunciation: 'liú lì' },
          { word: '自信', translation: 'confident', pronunciation: 'zì xìn' },
          { word: '交流', translation: 'to communicate', pronunciation: 'jiāo liú' },
          { word: '表达', translation: 'to express', pronunciation: 'biǎo dá' },
          { word: '理解', translation: 'to understand', pronunciation: 'lǐ jiě' },
          { word: '总结', translation: 'to summarize', pronunciation: 'zǒng jié' }
        ],
        grammarPoints: [
          'Review of possessive structures with 的 (de)',
          'Review of question formations about family',
          'Combining multiple grammar patterns',
          'Natural conversation flow and transitions',
          'Expressing complex family relationships'
        ],
        culturalNote: "Understanding Chinese family concepts gives you insight into many aspects of Chinese society and behavior. From business relationships to educational priorities, the family-centered nature of Chinese culture influences nearly everything. When speaking with Chinese people, showing interest in and respect for their family values will help you build stronger connections. Remember that while modern China is changing rapidly, family remains at the heart of Chinese identity.",
        dialogue: [
          { speaker: '老师 (Lǎoshī)', text: '今天我们来复习关于家庭的所有内容。', translation: 'Today we\'ll review everything about family.' },
          { speaker: '老师 (Lǎoshī)', text: '请大家两人一组，互相介绍自己的家庭。', translation: 'Please form pairs and introduce your families to each other.' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '你好！我想跟你聊聊我的家庭。', translation: 'Hello! I\'d like to chat with you about my family.' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '好啊！你家有几口人？', translation: 'Great! How many people are in your family?' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '我家有五口人：爸爸、妈妈、哥哥、妹妹和我。我爸爸是医生，妈妈是老师。', translation: 'There are five people in my family: father, mother, older brother, younger sister, and me. My father is a doctor, and my mother is a teacher.' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '你跟家人的关系好吗？', translation: 'Do you have a good relationship with your family?' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '我跟家人关系很好。我们经常一起吃饭，周末一起看电影。中国人很重视家庭，对吗？', translation: 'I have a very good relationship with my family. We often eat together and watch movies together on weekends. Chinese people value family a lot, right?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '对，在中国，家庭非常重要。我们有句俗话："家和万事兴"。', translation: 'Yes, in China, family is very important. We have a saying: "When the family is harmonious, all affairs will prosper."' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '你们家有什么特别的传统或者活动吗？', translation: 'Does your family have any special traditions or activities?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '春节的时候，我们全家人一起包饺子。这是中国北方的传统。', translation: 'During Chinese New Year, our whole family makes dumplings together. This is a tradition in northern China.' }
        ],
        exercises: [
          {
            id: 'zh-ex3-8-1',
            type: 'multipleChoice',
            question: 'Which of these is NOT typically included in a basic family introduction?',
            options: ['家庭成员', '家庭关系', '家庭活动', '家庭收入'],
            correctAnswer: '家庭收入',
            explanation: 'While family members, relationships, and activities are commonly discussed, family income (家庭收入) is generally considered more private and not typically included in basic introductions.'
          },
          {
            id: 'zh-ex3-8-2',
            type: 'ordering',
            question: 'Arrange these topics in the most natural order for a conversation about family',
            items: ['家庭活动', '家庭成员', '家庭关系', '家庭价值观'],
            correctOrder: ['家庭成员', '家庭关系', '家庭活动', '家庭价值观'],
            correctAnswer: '家庭成员 家庭关系 家庭活动 家庭价值观',
            explanation: 'A natural conversation flow: family members → relationships → activities → values'
          },
          {
            id: 'zh-ex3-8-3',
            type: 'translation',
            question: 'Translate this complete family introduction to Chinese:',
            sourceText: 'I have a small family with three people: my father, my mother, and me. My father is an engineer and my mother is a doctor. We have a very close relationship and often travel together during holidays.',
            targetLanguage: 'zh',
            correctAnswer: '我家是一个小家庭，有三口人：爸爸、妈妈和我。我爸爸是工程师，妈妈是医生。我们关系很亲密，假期常常一起旅游。',
            hints: ['Break it down into separate sentences', 'Use 口 as the measure word for family members'],
            explanation: 'This comprehensive introduction covers family size, members, occupations, relationships, and activities'
          },
          {
            id: 'zh-ex3-8-4',
            type: 'speaking',
            question: 'Give a complete introduction of your family, including members, relationships, and activities',
            correctAnswer: '我家有[number]口人：[list family members]。我爸爸是[occupation]，妈妈是[occupation]。我们关系很好，经常一起[family activity]。在我们家，[family value]很重要。',
            explanation: 'Excellent! You\'ve included all the key components of a comprehensive family introduction.'
          },
          {
            id: 'zh-ex3-8-5',
            type: 'writing',
            question: 'Write a paragraph comparing traditional and modern Chinese family structures',
            correctAnswer: '传统中国家庭通常是大家庭，几代人住在一起。老人很受尊重，年轻人要孝顺父母。现代中国家庭变小了，很多是核心家庭，只有父母和孩子。虽然家庭结构变了，但是家庭价值观还是很重要，孝顺和家庭和睦仍然是核心价值。',
            explanation: 'Very good! You\'ve contrasted traditional extended families with modern nuclear families while noting the continuity of core values.'
          }
        ]
      }
    ]
  };
  
  export { chapterThree, type Chapter, type Exercise, type Lesson };
