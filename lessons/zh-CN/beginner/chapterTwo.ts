interface Lesson {
    id: string;
    title: string;
    description: string;
    duration: number; // in minutes
    type: 'lesson' | 'practice' | 'story' | 'conversation' | 'pronunciation';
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
    estimatedTime: number;
    difficulty: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
    culturalTheme: string;
    objectives: string[];
    totalXP: number;
  }
  
  const chapterTwo: Chapter = {
    id: 'zh-beginner-2',
    title: '我叫... Personal Introductions',
    description: 'Master the art of introducing yourself and others in Chinese',
    estimatedTime: 210, // 3.5 hours total
    difficulty: 'A1',
    culturalTheme: 'Chinese Social Etiquette and Personal Identity',
    objectives: [
      'Learn to introduce yourself using proper Chinese structures',
      'Master asking for and providing personal information',
      'Understand Chinese naming conventions and their cultural significance',
      'Develop skills for basic conversation about personal background',
      'Navigate social interactions with appropriate cultural awareness'
    ],
    totalXP: 1400,
    lessons: [
      {
        id: 'zh-2-1',
        title: '自我介绍 Self-Introduction',
        description: 'Learn the essential patterns for introducing yourself in Chinese',
        duration: 20,
        type: 'lesson',
        completionReward: 150,
        aiIntroduction: "你好！I'm 李老师 (Teacher Li). Today we'll focus on the art of self-introduction in Chinese. A proper self-introduction is your gateway to meaningful connections in Chinese culture. You'll learn exactly how to present yourself with confidence and cultural awareness!",
        keyPoints: [
          'How to state your name using 我叫 (wǒ jiào)',
          'Asking someone\'s name politely',
          'Expressing nationality and origin',
          'Basic personal information sharing',
          'Chinese naming conventions and cultural significance'
        ],
        vocabulary: [
          { word: '我', translation: 'I/me', pronunciation: 'wǒ' },
          { word: '叫', translation: 'to be called', pronunciation: 'jiào' },
          { word: '我叫', translation: 'My name is', pronunciation: 'wǒ jiào' },
          { word: '名字', translation: 'name', pronunciation: 'míng zi' },
          { word: '你叫什么名字？', translation: 'What is your name?', pronunciation: 'nǐ jiào shén me míng zi?' },
          { word: '是', translation: 'to be', pronunciation: 'shì' },
          { word: '我是', translation: 'I am', pronunciation: 'wǒ shì' },
          { word: '来自', translation: 'to come from', pronunciation: 'lái zì' },
          { word: '中国', translation: 'China', pronunciation: 'zhōng guó' },
          { word: '美国', translation: 'United States', pronunciation: 'měi guó' },
          { word: '认识', translation: 'to know (someone)', pronunciation: 'rèn shi' },
          { word: '很高兴认识你', translation: 'Nice to meet you', pronunciation: 'hěn gāo xìng rèn shi nǐ' }
        ],
        grammarPoints: [
          'The difference between 我叫 (wǒ jiào) and 我是 (wǒ shì)',
          'Question formation with 什么 (shén me)',
          'The structure 来自 (lái zì) for expressing origin',
          'The adverb 很 (hěn) with adjectives'
        ],
        culturalNote: "In Chinese culture, self-introductions typically follow a specific order: name, nationality/origin, and occupation. Chinese names place the family name first, followed by the given name, reflecting the cultural emphasis on family identity before individual identity. When introducing yourself in formal settings, it's respectful to use your full name rather than just your given name.",
        dialogue: [
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '大家好！今天我们有一位新同学。请你介绍一下自己。', translation: 'Hello everyone! Today we have a new classmate. Please introduce yourself.' },
          { speaker: '大卫 (Dà wèi)', text: '大家好！我叫大卫·史密斯。', translation: 'Hello everyone! My name is David Smith.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '你来自哪里？', translation: 'Where are you from?' },
          { speaker: '大卫 (Dà wèi)', text: '我来自美国纽约。', translation: 'I\'m from New York, USA.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '你是学生吗？', translation: 'Are you a student?' },
          { speaker: '大卫 (Dà wèi)', text: '是的，我是北京大学的留学生。我学习中文。', translation: 'Yes, I\'m an international student at Peking University. I study Chinese.' },
          { speaker: '王明 (Wáng Míng)', text: '你好，大卫！我叫王明。很高兴认识你！', translation: 'Hello, David! My name is Wang Ming. Nice to meet you!' },
          { speaker: '大卫 (Dà wèi)', text: '王明，你好！我也很高兴认识你！', translation: 'Hello, Wang Ming! Nice to meet you too!' }
        ],
        exercises: [
          {
            id: 'zh-ex2-1-1',
            type: 'multipleChoice',
            question: 'What is the correct way to say "My name is Wang Ming" in Chinese?',
            options: ['我的名字王明', '我叫王明', '我是王明的名字', '名字我叫王明'],
            correctAnswer: '我叫王明',
            explanation: '我叫王明 (wǒ jiào wáng míng) is the standard way to state your name in Chinese.'
          },
          {
            id: 'zh-ex2-1-2',
            type: 'translation',
            question: 'Translate to Chinese: "I am from Canada"',
            sourceText: 'I am from Canada',
            targetLanguage: 'zh',
            correctAnswer: '我来自加拿大',
            hints: ['Use 来自 for "from/come from"', '加拿大 is "Canada"'],
            explanation: '我来自加拿大 (wǒ lái zì jiā ná dà) expresses where you come from'
          },
          {
            id: 'zh-ex2-1-3',
            type: 'speaking',
            question: 'Practice asking: "What is your name?"',
            correctAnswer: '你叫什么名字？',
            explanation: 'Remember the tones: nǐ (third) jiào (fourth) shén me (second-neutral) míng zi (second-neutral)'
          },
          {
            id: 'zh-ex2-1-4',
            type: 'matching',
            question: 'Match the Chinese phrases with their English meanings',
            pairs: [
              { left: '我叫', right: 'My name is' },
              { left: '来自', right: 'to come from' },
              { left: '很高兴认识你', right: 'Nice to meet you' },
              { left: '你叫什么名字？', right: 'What is your name?' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex2-1-5',
            type: 'writing',
            question: 'Write a complete self-introduction in Chinese including your name, nationality, and occupation',
            correctAnswer: '大家好！我叫[name]。我来自[country]。我是[occupation]。很高兴认识大家！',
            explanation: 'Excellent! You\'ve included all the key elements of a proper Chinese self-introduction.'
          }
        ]
      },
      {
        id: 'zh-2-2',
        title: '询问他人 Asking About Others',
        description: 'Learn to ask polite questions about others\' personal information',
        duration: 25,
        type: 'lesson',
        completionReward: 180,
        aiIntroduction: "很好！Now that you can introduce yourself, let's learn how to ask others about themselves. In Chinese culture, showing interest in others is an important way to build relationships. Today we'll master the art of asking polite questions about personal information!",
        keyPoints: [
          'Forming polite questions about personal information',
          'Understanding appropriate topics for initial conversations',
          'Cultural norms around personal questions in Chinese society',
          'Question words and structures in Chinese',
          'Responding to personal questions appropriately'
        ],
        vocabulary: [
          { word: '什么', translation: 'what', pronunciation: 'shén me' },
          { word: '哪里', translation: 'where', pronunciation: 'nǎ lǐ' },
          { word: '谁', translation: 'who', pronunciation: 'shuí' },
          { word: '为什么', translation: 'why', pronunciation: 'wèi shén me' },
          { word: '怎么', translation: 'how', pronunciation: 'zěn me' },
          { word: '几', translation: 'how many (for small numbers)', pronunciation: 'jǐ' },
          { word: '多少', translation: 'how many/how much', pronunciation: 'duō shao' },
          { word: '吗', translation: 'question particle', pronunciation: 'ma' },
          { word: '呢', translation: 'question particle (and you?)', pronunciation: 'ne' },
          { word: '工作', translation: 'job/work', pronunciation: 'gōng zuò' },
          { word: '家人', translation: 'family members', pronunciation: 'jiā rén' },
          { word: '兴趣', translation: 'interest/hobby', pronunciation: 'xìng qù' },
          { word: '会', translation: 'can/able to', pronunciation: 'huì' }
        ],
        grammarPoints: [
          'Question word order in Chinese',
          'The question particle 吗 (ma) for yes/no questions',
          'The question particle 呢 (ne) for follow-up questions',
          'Using 会 (huì) to ask about abilities',
          'The structure 为什么 (wèi shén me) for asking reasons'
        ],
        culturalNote: "In Chinese culture, asking direct questions about age, marital status, and even salary is more common and acceptable than in many Western cultures. These questions aren't considered rude but rather show interest in the other person. However, topics like politics and religious beliefs are generally avoided in initial conversations.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '你好！我叫李明。你叫什么名字？', translation: 'Hello! My name is Li Ming. What\'s your name?' },
          { speaker: '安娜 (Ān nà)', text: '我叫安娜。', translation: 'My name is Anna.' },
          { speaker: '李明 (Lǐ Míng)', text: '你是哪国人？', translation: 'What country are you from?' },
          { speaker: '安娜 (Ān nà)', text: '我是加拿大人。你呢？', translation: 'I\'m Canadian. How about you?' },
          { speaker: '李明 (Lǐ Míng)', text: '我是中国人。你在中国做什么工作？', translation: 'I\'m Chinese. What do you do for work in China?' },
          { speaker: '安娜 (Ān nà)', text: '我是英语老师。你会说英语吗？', translation: 'I\'m an English teacher. Can you speak English?' },
          { speaker: '李明 (Lǐ Míng)', text: '会一点儿。你为什么来中国？', translation: 'A little bit. Why did you come to China?' },
          { speaker: '安娜 (Ān nà)', text: '因为我对中国文化很感兴趣。', translation: 'Because I\'m very interested in Chinese culture.' }
        ],
        exercises: [
          {
            id: 'zh-ex2-2-1',
            type: 'multipleChoice',
            question: 'How do you ask "What do you do for work?" in Chinese?',
            options: ['你工作什么？', '你做什么工作？', '什么是你的工作？', '工作你做什么？'],
            correctAnswer: '你做什么工作？',
            explanation: '你做什么工作？(nǐ zuò shén me gōng zuò) is the natural way to ask about someone\'s occupation.'
          },
          {
            id: 'zh-ex2-2-2',
            type: 'matching',
            question: 'Match the Chinese question words with their English meanings',
            pairs: [
              { left: '什么', right: 'what' },
              { left: '哪里', right: 'where' },
              { left: '为什么', right: 'why' },
              { left: '怎么', right: 'how' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex2-2-3',
            type: 'fillBlank',
            question: 'Complete: "你___说中文？" (Can you speak Chinese?)',
            options: ['可以', '会', '能', '要'],
            correctAnswer: '会',
            explanation: '会 (huì) is used to ask about skills or abilities like language speaking.'
          },
          {
            id: 'zh-ex2-2-4',
            type: 'translation',
            question: 'Translate to Chinese: "Why did you come to China?"',
            sourceText: 'Why did you come to China?',
            targetLanguage: 'zh',
            correctAnswer: '你为什么来中国？',
            hints: ['Use 为什么 for "why"', '来 means "to come"'],
            explanation: '你为什么来中国？asks about someone\'s reason for coming to China'
          },
          {
            id: 'zh-ex2-2-5',
            type: 'speaking',
            question: 'Practice asking: "How about you?" after someone answers a question',
            correctAnswer: '你呢？',
            explanation: '你呢？(nǐ ne) is a simple way to ask the same question back to someone'
          }
        ]
      },
      {
        id: 'zh-2-3',
        title: '职业与学习 Occupation and Studies',
        description: 'Discuss your job, studies, and professional background',
        duration: 25,
        type: 'lesson',
        completionReward: 200,
        aiIntroduction: "太好了！Occupation and education are key topics in personal introductions. Today we'll learn to talk about your job, studies, and professional background in Chinese. This vocabulary is essential for networking and building relationships in both social and professional contexts!",
        keyPoints: [
          'Vocabulary for common occupations and job titles',
          'Discussing your educational background',
          'Expressing professional skills and experience',
          'Asking about others\' work and studies',
          'Understanding Chinese attitudes toward education and careers'
        ],
        vocabulary: [
          { word: '工作', translation: 'job/work', pronunciation: 'gōng zuò' },
          { word: '职业', translation: 'occupation/profession', pronunciation: 'zhí yè' },
          { word: '学生', translation: 'student', pronunciation: 'xué sheng' },
          { word: '老师', translation: 'teacher', pronunciation: 'lǎo shī' },
          { word: '医生', translation: 'doctor', pronunciation: 'yī shēng' },
          { word: '工程师', translation: 'engineer', pronunciation: 'gōng chéng shī' },
          { word: '律师', translation: 'lawyer', pronunciation: 'lǜ shī' },
          { word: '商人', translation: 'business person', pronunciation: 'shāng rén' },
          { word: '公司', translation: 'company', pronunciation: 'gōng sī' },
          { word: '大学', translation: 'university', pronunciation: 'dà xué' },
          { word: '专业', translation: 'major/specialty', pronunciation: 'zhuān yè' },
          { word: '毕业', translation: 'to graduate', pronunciation: 'bì yè' },
          { word: '学习', translation: 'to study', pronunciation: 'xué xí' },
          { word: '工作经验', translation: 'work experience', pronunciation: 'gōng zuò jīng yàn' }
        ],
        grammarPoints: [
          'The verb 在 (zài) for location of work/study',
          'The structure 在...工作 (zài...gōng zuò) for workplace',
          'The structure 在...学习 (zài...xué xí) for place of study',
          'The particle 的 (de) for possession and description',
          'The verb 做 (zuò) for "to do/to work as"'
        ],
        culturalNote: "Education is highly valued in Chinese culture, and academic achievements are often emphasized in introductions. When discussing occupation, Chinese people may ask direct questions about your company, position, and even salary - this is generally considered showing interest rather than being intrusive. Professional titles are often used as forms of address (e.g., 'Teacher Wang' or 'Doctor Li').",
        dialogue: [
          { speaker: '王明 (Wáng Míng)', text: '你在哪里工作？', translation: 'Where do you work?' },
          { speaker: '李娜 (Lǐ Nà)', text: '我在一家科技公司工作。', translation: 'I work at a tech company.' },
          { speaker: '王明 (Wáng Míng)', text: '你是做什么的？', translation: 'What do you do?' },
          { speaker: '李娜 (Lǐ Nà)', text: '我是软件工程师。你呢？', translation: 'I\'m a software engineer. How about you?' },
          { speaker: '王明 (Wáng Míng)', text: '我还是大学生，在北京大学学习。', translation: 'I\'m still a university student, studying at Peking University.' },
          { speaker: '李娜 (Lǐ Nà)', text: '你的专业是什么？', translation: 'What\'s your major?' },
          { speaker: '王明 (Wáng Míng)', text: '我的专业是经济学。明年毕业。', translation: 'My major is economics. I\'ll graduate next year.' },
          { speaker: '李娜 (Lǐ Nà)', text: '毕业以后想做什么工作？', translation: 'What kind of job do you want after graduation?' },
          { speaker: '王明 (Wáng Míng)', text: '我想在银行工作。', translation: 'I want to work at a bank.' }
        ],
        exercises: [
          {
            id: 'zh-ex2-3-1',
            type: 'multipleChoice',
            question: 'How do you ask "What is your occupation?" in Chinese?',
            options: ['你的工作是什么？', '你是做什么的？', '你工作在哪里？', '你喜欢什么工作？'],
            correctAnswer: '你是做什么的？',
            explanation: '你是做什么的？(nǐ shì zuò shén me de) is a natural way to ask about someone\'s occupation.'
          },
          {
            id: 'zh-ex2-3-2',
            type: 'matching',
            question: 'Match the Chinese occupation terms with their English meanings',
            pairs: [
              { left: '老师', right: 'teacher' },
              { left: '医生', right: 'doctor' },
              { left: '工程师', right: 'engineer' },
              { left: '律师', right: 'lawyer' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex2-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "I study computer science at Beijing University"',
            sourceText: 'I study computer science at Beijing University',
            targetLanguage: 'zh',
            correctAnswer: '我在北京大学学习计算机科学',
            hints: ['Use 在...学习 for "study at"', '计算机科学 means "computer science"'],
            explanation: '我在北京大学学习计算机科学 follows the pattern: I + at + place + study + subject'
          },
          {
            id: 'zh-ex2-3-4',
            type: 'speaking',
            question: 'Practice saying: "I work at an international company"',
            correctAnswer: '我在一家国际公司工作',
            explanation: 'This follows the pattern: I + at + a + type + company + work'
          },
          {
            id: 'zh-ex2-3-5',
            type: 'fillBlank',
            question: 'Complete: "我的专业是_____。" (My major is Chinese language)',
            options: ['中文', '汉语', '语言学', '文学'],
            correctAnswer: '汉语',
            explanation: '汉语 (hàn yǔ) specifically refers to the Chinese language as a field of study'
          }
        ]
      },
      {
        id: 'zh-2-4',
        title: '家庭成员 Family Members',
        description: 'Introduce your family and discuss family relationships',
        duration: 30,
        type: 'lesson',
        completionReward: 220,
        aiIntroduction: "太棒了！Family is central to Chinese culture and society. Today we'll learn to talk about family members and relationships in Chinese. You'll discover the rich vocabulary for family relations and understand how family structure influences Chinese social interactions!",
        keyPoints: [
          'Vocabulary for immediate and extended family members',
          'Understanding Chinese family structure and hierarchy',
          'Discussing your family composition and relationships',
          'Using appropriate possessive structures for family relations',
          'Cultural insights into Chinese family values'
        ],
        vocabulary: [
          { word: '家', translation: 'home/family', pronunciation: 'jiā' },
          { word: '家人', translation: 'family members', pronunciation: 'jiā rén' },
          { word: '爸爸', translation: 'father/dad', pronunciation: 'bà ba' },
          { word: '妈妈', translation: 'mother/mom', pronunciation: 'mā ma' },
          { word: '哥哥', translation: 'older brother', pronunciation: 'gē ge' },
          { word: '弟弟', translation: 'younger brother', pronunciation: 'dì di' },
          { word: '姐姐', translation: 'older sister', pronunciation: 'jiě jie' },
          { word: '妹妹', translation: 'younger sister', pronunciation: 'mèi mei' },
          { word: '爷爷', translation: 'paternal grandfather', pronunciation: 'yé ye' },
          { word: '奶奶', translation: 'paternal grandmother', pronunciation: 'nǎi nai' },
          { word: '外公', translation: 'maternal grandfather', pronunciation: 'wài gōng' },
          { word: '外婆', translation: 'maternal grandmother', pronunciation: 'wài pó' },
          { word: '叔叔', translation: 'uncle (father\'s younger brother)', pronunciation: 'shū shu' },
          { word: '阿姨', translation: 'aunt (mother\'s sister)', pronunciation: 'ā yí' },
          { word: '孩子', translation: 'child', pronunciation: 'hái zi' },
          { word: '儿子', translation: 'son', pronunciation: 'ér zi' },
          { word: '女儿', translation: 'daughter', pronunciation: 'nǚ ér' }
        ],
        grammarPoints: [
          'The possessive particle 的 (de)',
          'The question structure 有没有 (yǒu méi yǒu) for "do you have or not"',
          'The measure word 口 (kǒu) for counting family members',
          'The verb 有 (yǒu) for possession',
          'Age-based hierarchy in Chinese family terms'
        ],
        culturalNote: "Chinese family terminology is very specific, with different words for relatives depending on whether they're from the mother's or father's side, and whether they're older or younger than your parent. This reflects the importance of hierarchy and lineage in traditional Chinese culture. Family is the foundation of Chinese society, and filial piety (respect for parents and ancestors) remains a core value.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '大卫，你家有几口人？', translation: 'David, how many people are in your family?' },
          { speaker: '大卫 (Dà wèi)', text: '我家有五口人：爸爸、妈妈、哥哥、妹妹和我。', translation: 'There are five people in my family: father, mother, older brother, younger sister, and me.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你爸爸妈妈做什么工作？', translation: 'What do your parents do for work?' },
          { speaker: '大卫 (Dà wèi)', text: '我爸爸是医生，妈妈是老师。', translation: 'My father is a doctor, and my mother is a teacher.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你哥哥多大了？', translation: 'How old is your older brother?' },
          { speaker: '大卫 (Dà wèi)', text: '他二十五岁，比我大三岁。', translation: 'He\'s 25, three years older than me.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你妹妹呢？', translation: 'How about your younger sister?' },
          { speaker: '大卫 (Dà wèi)', text: '她十八岁，是高中生。', translation: 'She\'s 18 and is a high school student.' }
        ],
        exercises: [
          {
            id: 'zh-ex2-4-1',
            type: 'multipleChoice',
            question: 'How do you ask "How many people are in your family?" in Chinese?',
            options: ['你家有多少人？', '你有几个家人？', '你家有几口人？', '你的家人有多少？'],
            correctAnswer: '你家有几口人？',
            explanation: '你家有几口人？(nǐ jiā yǒu jǐ kǒu rén) uses the measure word 口 (kǒu) which is specific for counting family members.'
          },
          {
            id: 'zh-ex2-4-2',
            type: 'matching',
            question: 'Match the Chinese family terms with their English meanings',
            pairs: [
              { left: '爸爸', right: 'father' },
              { left: '妈妈', right: 'mother' },
              { left: '哥哥', right: 'older brother' },
              { left: '妹妹', right: 'younger sister' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex2-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "My mother is a doctor"',
            sourceText: 'My mother is a doctor',
            targetLanguage: 'zh',
            correctAnswer: '我妈妈是医生',
            hints: ['Use 妈妈 for "mother"', '是 means "is"'],
            explanation: '我妈妈是医生 (wǒ mā ma shì yī shēng) follows the pattern: my + mother + is + doctor'
          },
          {
            id: 'zh-ex2-4-4',
            type: 'speaking',
            question: 'Practice saying: "I have one older sister and one younger brother"',
            correctAnswer: '我有一个姐姐和一个弟弟',
            explanation: 'This sentence uses 有 (yǒu) for "have" and connects family members with 和 (hé) meaning "and"'
          },
          {
            id: 'zh-ex2-4-5',
            type: 'fillBlank',
            question: 'Complete: "我爸爸的爸爸是我的_____。" (My father\'s father is my...)',
            options: ['爷爷', '外公', '叔叔', '伯伯'],
            correctAnswer: '爷爷',
            explanation: '爷爷 (yé ye) is the term for paternal grandfather (father\'s father)'
          }
        ]
      },
      {
        id: 'zh-2-5',
        title: '兴趣爱好 Hobbies and Interests',
        description: 'Discuss your hobbies, interests, and leisure activities',
        duration: 25,
        type: 'lesson',
        completionReward: 180,
        aiIntroduction: "很好！Sharing hobbies and interests is a wonderful way to connect with others. Today we'll learn to talk about what you enjoy doing in your free time. This vocabulary will help you find common ground with Chinese speakers and understand popular activities in Chinese culture!",
        keyPoints: [
          'Vocabulary for common hobbies and leisure activities',
          'Expressing likes and preferences using 喜欢 (xǐ huān)',
          'Asking others about their interests',
          'Discussing skill levels and experience',
          'Understanding popular pastimes in Chinese culture'
        ],
        vocabulary: [
          { word: '兴趣', translation: 'interest', pronunciation: 'xìng qù' },
          { word: '爱好', translation: 'hobby', pronunciation: 'ài hào' },
          { word: '喜欢', translation: 'to like', pronunciation: 'xǐ huān' },
          { word: '爱', translation: 'to love', pronunciation: 'ài' },
          { word: '运动', translation: 'sports/exercise', pronunciation: 'yùn dòng' },
          { word: '看书', translation: 'to read books', pronunciation: 'kàn shū' },
          { word: '听音乐', translation: 'to listen to music', pronunciation: 'tīng yīn yuè' },
          { word: '唱歌', translation: 'to sing', pronunciation: 'chàng gē' },
          { word: '跳舞', translation: 'to dance', pronunciation: 'tiào wǔ' },
          { word: '旅游', translation: 'to travel', pronunciation: 'lǚ yóu' },
          { word: '游泳', translation: 'to swim', pronunciation: 'yóu yǒng' },
          { word: '打篮球', translation: 'to play basketball', pronunciation: 'dǎ lán qiú' },
          { word: '踢足球', translation: 'to play soccer', pronunciation: 'tī zú qiú' },
          { word: '下棋', translation: 'to play chess', pronunciation: 'xià qí' },
          { word: '画画', translation: 'to draw/paint', pronunciation: 'huà huà' }
        ],
        grammarPoints: [
          'The verb 喜欢 (xǐ huān) with activities',
          'The structure 最喜欢 (zuì xǐ huān) for expressing favorites',
          'The adverb 也 (yě) meaning "also"',
          'The conjunction 和 (hé) meaning "and"',
          'The structure 喜欢 + verb + object'
        ],
        culturalNote: "Popular leisure activities in China include tai chi in parks (especially among older people), playing mahjong, karaoke (KTV), badminton, and basketball. Traditional arts like calligraphy, painting, and tea ceremonies are also valued. In conversations, Chinese people often express interest in others' hobbies as a way to find common ground and build relationships.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '你有什么兴趣爱好？', translation: 'What hobbies do you have?' },
          { speaker: '玛丽 (Mǎ lì)', text: '我喜欢听音乐、看书和旅游。你呢？', translation: 'I like listening to music, reading books, and traveling. How about you?' },
          { speaker: '李明 (Lǐ Míng)', text: '我最喜欢打篮球和踢足球。你喜欢运动吗？', translation: 'I like playing basketball and soccer the most. Do you like sports?' },
          { speaker: '玛丽 (Mǎ lì)', text: '我喜欢游泳，但是我不太喜欢其他运动。', translation: 'I like swimming, but I don\'t really like other sports.' },
          { speaker: '李明 (Lǐ Míng)', text: '你会弹钢琴吗？', translation: 'Can you play the piano?' },
          { speaker: '玛丽 (Mǎ lì)', text: '会一点儿。我从小学习钢琴。', translation: 'A little bit. I\'ve been learning piano since elementary school.' },
          { speaker: '李明 (Lǐ Míng)', text: '真棒！我也喜欢音乐，但是我不会弹钢琴。', translation: 'Amazing! I also like music, but I can\'t play the piano.' }
        ],
        exercises: [
          {
            id: 'zh-ex2-5-1',
            type: 'multipleChoice',
            question: 'How do you ask "What hobbies do you have?" in Chinese?',
            options: ['你喜欢什么？', '你有什么兴趣爱好？', '你做什么？', '你会什么？'],
            correctAnswer: '你有什么兴趣爱好？',
            explanation: '你有什么兴趣爱好？(nǐ yǒu shén me xìng qù ài hào) is the natural way to ask about someone\'s hobbies.'
          },
          {
            id: 'zh-ex2-5-2',
            type: 'matching',
            question: 'Match the Chinese activity phrases with their English meanings',
            pairs: [
              { left: '听音乐', right: 'listen to music' },
              { left: '打篮球', right: 'play basketball' },
              { left: '旅游', right: 'travel' },
              { left: '画画', right: 'draw/paint' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex2-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "I like reading books and watching movies"',
            sourceText: 'I like reading books and watching movies',
            targetLanguage: 'zh',
            correctAnswer: '我喜欢看书和看电影',
            hints: ['Use 喜欢 for "like"', '和 means "and"'],
            explanation: '我喜欢看书和看电影 follows the pattern: I + like + activity + and + activity'
          },
          {
            id: 'zh-ex2-5-4',
            type: 'speaking',
            question: 'Practice saying: "My favorite hobby is playing piano"',
            correctAnswer: '我最喜欢的爱好是弹钢琴',
            explanation: 'This uses 最喜欢的 (zuì xǐ huān de) meaning "favorite"'
          },
          {
            id: 'zh-ex2-5-5',
            type: 'writing',
            question: 'Write about your hobbies and ask what the other person likes to do',
            correctAnswer: '我喜欢[hobby1]和[hobby2]。你有什么兴趣爱好？',
            explanation: 'Good! You\'ve shared your interests and asked about the other person\'s hobbies.'
          }
        ]
      },
      {
        id: 'zh-2-6',
        title: '个人信息交流 Exchanging Personal Information',
        description: 'Practice exchanging contact information and personal details',
        duration: 20,
        type: 'lesson',
        completionReward: 170,
        aiIntroduction: "做得好！After introducing ourselves and discussing basic personal information, we often exchange contact details to stay in touch. Today we'll learn how to share phone numbers, social media, and other contact information in Chinese. These practical phrases will help you build your network in Chinese-speaking environments!",
        keyPoints: [
          'Vocabulary for contact information and communication methods',
          'Asking for and providing phone numbers and social media',
          'Understanding Chinese social media platforms',
          'Polite ways to request contact information',
          'Cultural norms around information sharing in China'
        ],
        vocabulary: [
          { word: '电话号码', translation: 'phone number', pronunciation: 'diàn huà hào mǎ' },
          { word: '手机', translation: 'mobile phone', pronunciation: 'shǒu jī' },
          { word: '微信', translation: 'WeChat', pronunciation: 'wēi xìn' },
          { word: '邮箱', translation: 'email', pronunciation: 'yóu xiāng' },
          { word: '地址', translation: 'address', pronunciation: 'dì zhǐ' },
          { word: '联系方式', translation: 'contact information', pronunciation: 'lián xì fāng shì' },
          { word: '加', translation: 'to add', pronunciation: 'jiā' },
          { word: '发', translation: 'to send', pronunciation: 'fā' },
          { word: '短信', translation: 'text message', pronunciation: 'duǎn xìn' },
          { word: '名片', translation: 'business card', pronunciation: 'míng piàn' },
          { word: '扫一扫', translation: 'scan (QR code)', pronunciation: 'sǎo yī sǎo' },
          { word: '二维码', translation: 'QR code', pronunciation: 'èr wéi mǎ' }
        ],
        grammarPoints: [
          'The verb 加 (jiā) for adding contacts',
          'Number pronunciation rules in phone numbers',
          'The structure 可以 (kě yǐ) for polite requests',
          'The particle 吧 (ba) for suggestions',
          'The structure 请问 (qǐng wèn) for polite questions'
        ],
        culturalNote: "WeChat (微信) is the dominant social media and messaging platform in China, used for everything from casual chats to business communications and payments. Exchanging WeChat contacts is often the preferred way to stay in touch. QR code scanning is extremely common - most Chinese people will offer to scan your WeChat QR code rather than typing in contact information manually.",
        dialogue: [
          { speaker: '李明 (Lǐ Míng)', text: '我们可以交换联系方式吗？', translation: 'Can we exchange contact information?' },
          { speaker: '安娜 (Ān nà)', text: '好啊！你用微信吗？', translation: 'Sure! Do you use WeChat?' },
          { speaker: '李明 (Lǐ Míng)', text: '用，我们加微信吧。', translation: 'Yes, let\'s add each other on WeChat.' },
          { speaker: '安娜 (Ān nà)', text: '好的，这是我的二维码。', translation: 'Okay, here\'s my QR code.' },
          { speaker: '李明 (Lǐ Míng)', text: '我扫一扫... 好了！', translation: 'Let me scan it... Done!' },
          { speaker: '安娜 (Ān nà)', text: '你的电话号码是多少？', translation: 'What\'s your phone number?' },
          { speaker: '李明 (Lǐ Míng)', text: '我的电话是135-8899-7766。', translation: 'My phone number is 135-8899-7766.' },
          { speaker: '安娜 (Ān nà)', text: '好的，我发个短信给你。', translation: 'Okay, I\'ll send you a text message.' }
        ],
        exercises: [
          {
            id: 'zh-ex2-6-1',
            type: 'multipleChoice',
            question: 'How do you ask for someone\'s phone number in Chinese?',
            options: ['你的电话是什么？', '你的电话号码是多少？', '电话号码？', '你有电话吗？'],
            correctAnswer: '你的电话号码是多少？',
            explanation: '你的电话号码是多少？(nǐ de diàn huà hào mǎ shì duō shao) is the standard way to ask for a phone number.'
          },
          {
            id: 'zh-ex2-6-2',
            type: 'matching',
            question: 'Match the Chinese contact terms with their English meanings',
            pairs: [
              { left: '微信', right: 'WeChat' },
              { left: '手机', right: 'mobile phone' },
              { left: '邮箱', right: 'email' },
              { left: '二维码', right: 'QR code' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex2-6-3',
            type: 'translation',
            question: 'Translate to Chinese: "Let\'s add each other on WeChat"',
            sourceText: 'Let\'s add each other on WeChat',
            targetLanguage: 'zh',
            correctAnswer: '我们加微信吧',
            hints: ['Use 加 for "add"', '吧 at the end for suggestion'],
            explanation: '我们加微信吧 (wǒ men jiā wēi xìn ba) is a natural way to suggest connecting on WeChat'
          },
          {
            id: 'zh-ex2-6-4',
            type: 'speaking',
            question: 'Practice saying this phone number in Chinese: 139-5678-1234',
            correctAnswer: '一三九，五六七八，一二三四',
            explanation: 'Chinese phone numbers are typically read as individual digits, grouped as shown'
          },
          {
            id: 'zh-ex2-6-5',
            type: 'listening',
            question: 'Listen to the phone number and select the correct option',
            audioUrl: 'phone-number.mp3',
            options: ['138-2567-9034', '138-2576-9034', '183-2567-9034', '183-2576-9034'],
            correctAnswer: '138-2567-9034',
            explanation: 'Listen carefully to each digit: 一三八，二五六七，九零三四'
          }
        ]
      },
      {
        id: 'zh-2-7',
        title: '中国人的社交习惯 Chinese Social Customs',
        description: 'Understand Chinese social norms and etiquette in introductions',
        duration: 25,
        type: 'lesson',
        completionReward: 200,
        aiIntroduction: "非常好！Understanding cultural context is just as important as learning vocabulary. Today we'll explore Chinese social customs and etiquette related to introductions and first meetings. These cultural insights will help you navigate social situations with confidence and avoid unintentional faux pas!",
        keyPoints: [
          'Appropriate greetings for different social contexts',
          'Body language and physical contact norms',
          'Gift-giving customs in first meetings',
          'Face concept and maintaining harmony',
          'Hierarchy and respect in Chinese social interactions'
        ],
        vocabulary: [
          { word: '礼貌', translation: 'politeness/manners', pronunciation: 'lǐ mào' },
          { word: '尊重', translation: 'respect', pronunciation: 'zūn zhòng' },
          { word: '客气', translation: 'polite/courteous', pronunciation: 'kè qi' },
          { word: '面子', translation: 'face/reputation', pronunciation: 'miàn zi' },
          { word: '关系', translation: 'relationship/connection', pronunciation: 'guān xi' },
          { word: '送礼', translation: 'to give gifts', pronunciation: 'sòng lǐ' },
          { word: '握手', translation: 'to shake hands', pronunciation: 'wò shǒu' },
          { word: '鞠躬', translation: 'to bow', pronunciation: 'jū gōng' },
          { word: '名片', translation: 'business card', pronunciation: 'míng piàn' },
          { word: '场合', translation: 'occasion/situation', pronunciation: 'chǎng hé' },
          { word: '正式', translation: 'formal', pronunciation: 'zhèng shì' },
          { word: '随便', translation: 'casual/informal', pronunciation: 'suí biàn' }
        ],
        grammarPoints: [
          'The adverb 应该 (yīng gāi) for "should"',
          'The adverb 必须 (bì xū) for "must"',
          'The structure 不能 (bù néng) for "should not"',
          'The adverb 最好 (zuì hǎo) for "had better"',
          'The structure 虽然...但是... (suī rán...dàn shì...) for "although...but..."'
        ],
        culturalNote: "The concept of 'face' (面子, miàn zi) is central to Chinese social interactions. Giving face means showing respect and helping others maintain their dignity, while losing face refers to being embarrassed or humiliated. Chinese people often prioritize group harmony over individual expression. In business settings, relationships (关系, guān xi) are built carefully over time and often involve socializing outside of work.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '今天我们学习中国人的社交习惯。', translation: 'Today we\'ll learn about Chinese social customs.' },
          { speaker: '学生 (Xuésheng)', text: '在中国，见面时应该握手吗？', translation: 'In China, should we shake hands when meeting?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '在正式场合，握手是很常见的。但是和朋友见面，通常只需要打招呼就可以了。', translation: 'In formal situations, handshakes are common. But when meeting friends, usually just a greeting is enough.' },
          { speaker: '学生 (Xuésheng)', text: '第一次见面应该带礼物吗？', translation: 'Should I bring a gift when meeting someone for the first time?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '如果去中国人家里做客，带一些水果或者小礼物是很好的。但是普通见面不需要礼物。', translation: 'If you\'re visiting a Chinese person\'s home, bringing some fruit or a small gift is good. But for ordinary meetings, gifts aren\'t necessary.' },
          { speaker: '学生 (Xuésheng)', text: '在中国，可以直接问别人的年龄吗？', translation: 'In China, can you directly ask someone\'s age?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '是的，在中国问年龄是很普通的。中国人通常不会觉得这是隐私问题。', translation: 'Yes, in China asking about age is very common. Chinese people usually don\'t consider this a privacy issue.' }
        ],
        exercises: [
          {
            id: 'zh-ex2-7-1',
            type: 'multipleChoice',
            question: 'In Chinese business settings, how should you present a business card?',
            options: ['随便给对方', '用一只手给对方', '用两只手给对方', '放在桌子上'],
            correctAnswer: '用两只手给对方',
            explanation: 'Using both hands to present a business card shows respect in Chinese business culture.'
          },
          {
            id: 'zh-ex2-7-2',
            type: 'matching',
            question: 'Match the Chinese cultural terms with their English meanings',
            pairs: [
              { left: '面子', right: 'face/reputation' },
              { left: '关系', right: 'relationship/connection' },
              { left: '礼貌', right: 'politeness' },
              { left: '尊重', right: 'respect' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex2-7-3',
            type: 'translation',
            question: 'Translate to Chinese: "In China, you should respect the elderly"',
            sourceText: 'In China, you should respect the elderly',
            targetLanguage: 'zh',
            correctAnswer: '在中国，你应该尊重老人',
            hints: ['Use 应该 for "should"', '老人 means "elderly people"'],
            explanation: '在中国，你应该尊重老人 expresses a cultural expectation in Chinese society'
          },
          {
            id: 'zh-ex2-7-4',
            type: 'fillBlank',
            question: 'Complete: "在正式场合，穿着应该很_____。" (In formal occasions, dress should be very formal)',
            options: ['随便', '正式', '舒服', '便宜'],
            correctAnswer: '正式',
            explanation: '正式 (zhèng shì) means "formal" and is appropriate for describing dress code in formal settings'
          },
          {
            id: 'zh-ex2-7-5',
            type: 'writing',
            question: 'Write about an important Chinese social custom that foreigners should know',
            correctAnswer: '在中国，人们重视面子。你不应该公开批评别人，这会让对方丢面子。',
            explanation: 'Good! You\'ve explained the concept of "face" (面子) which is very important in Chinese culture.'
          }
        ]
      },
      {
        id: 'zh-2-8',
        title: '综合练习：自我介绍 Comprehensive Practice: Self-Introduction',
        description: 'Put everything together in a complete self-introduction',
        duration: 35,
        type: 'practice',
        completionReward: 300,
        aiIntroduction: "恭喜你！You've learned all the essential components of Chinese personal introductions. Now it's time to put everything together into a complete, natural self-introduction. This comprehensive practice will help you build confidence and prepare you for real-life social interactions in Chinese!",
        keyPoints: [
          'Creating a complete and natural self-introduction',
          'Combining all vocabulary and grammar from previous lessons',
          'Adapting your introduction for different social contexts',
          'Practicing both formal and informal introduction styles',
          'Building confidence in real-life Chinese interactions'
        ],
        vocabulary: [
          { word: '自我介绍', translation: 'self-introduction', pronunciation: 'zì wǒ jiè shào' },
          { word: '详细', translation: 'detailed', pronunciation: 'xiáng xì' },
          { word: '简单', translation: 'simple', pronunciation: 'jiǎn dān' },
          { word: '清楚', translation: 'clear', pronunciation: 'qīng chǔ' },
          { word: '流利', translation: 'fluent', pronunciation: 'liú lì' },
          { word: '自信', translation: 'confident', pronunciation: 'zì xìn' },
          { word: '表达', translation: 'to express', pronunciation: 'biǎo dá' },
          { word: '准备', translation: 'to prepare', pronunciation: 'zhǔn bèi' },
          { word: '练习', translation: 'to practice', pronunciation: 'liàn xí' },
          { word: '提高', translation: 'to improve', pronunciation: 'tí gāo' }
        ],
        grammarPoints: [
          'Sentence connecting and flow',
          'Logical ordering of information',
          'Appropriate use of transition phrases',
          'Combining multiple grammar patterns',
          'Natural conversation rhythm'
        ],
        culturalNote: "A good Chinese self-introduction is typically concise but complete, covering key information while showing appropriate modesty. In professional settings, educational background is emphasized, while in social settings, shared interests might be highlighted. Chinese people appreciate foreigners who make an effort to introduce themselves in Chinese, even if there are some mistakes.",
        dialogue: [
          { speaker: '老师 (Lǎoshī)', text: '今天我们练习完整的自我介绍。请看这个例子：', translation: 'Today we\'ll practice complete self-introductions. Please look at this example:' },
          { speaker: '李明 (Lǐ Míng)', text: '大家好！我叫李明，今年二十五岁。我是中国人，来自北京。', translation: 'Hello everyone! My name is Li Ming, and I\'m 25 years old this year. I\'m Chinese, from Beijing.' },
          { speaker: '李明 (Lǐ Míng)', text: '我在一家科技公司工作，是软件工程师。我毕业于北京大学，专业是计算机科学。', translation: 'I work at a tech company as a software engineer. I graduated from Peking University, majoring in computer science.' },
          { speaker: '李明 (Lǐ Míng)', text: '我的家人有四口人：爸爸、妈妈、妹妹和我。我爸爸是医生，妈妈是老师，妹妹是大学生。', translation: 'There are four people in my family: father, mother, younger sister, and me. My father is a doctor, my mother is a teacher, and my sister is a university student.' },
          { speaker: '李明 (Lǐ Míng)', text: '我的兴趣爱好是打篮球、听音乐和旅游。我最喜欢的运动是篮球。', translation: 'My hobbies are playing basketball, listening to music, and traveling. My favorite sport is basketball.' },
          { speaker: '李明 (Lǐ Míng)', text: '很高兴认识大家！欢迎和我交朋友，这是我的微信和电话号码。', translation: 'Nice to meet everyone! Welcome to be friends with me. Here\'s my WeChat and phone number.' },
          { speaker: '老师 (Lǎoshī)', text: '这是一个很好的自我介绍。现在，请大家准备自己的自我介绍。', translation: 'This is a very good self-introduction. Now, please prepare your own self-introductions.' }
        ],
        exercises: [
          {
            id: 'zh-ex2-8-1',
            type: 'ordering',
            question: 'Put these self-introduction components in the most natural order',
            items: ['兴趣爱好', '姓名和年龄', '工作或学习', '家庭情况', '国籍和来自哪里'],
            correctOrder: ['姓名和年龄', '国籍和来自哪里', '工作或学习', '家庭情况', '兴趣爱好'],
            correctAnswer: '姓名和年龄 国籍和来自哪里 工作或学习 家庭情况 兴趣爱好',
            explanation: 'A natural self-introduction typically follows this order: name/age → origin → work/study → family → hobbies'
          },
          {
            id: 'zh-ex2-8-2',
            type: 'multipleChoice',
            question: 'Which phrase would be most appropriate to end a self-introduction?',
            options: ['再见', '不客气', '很高兴认识大家', '我没问题'],
            correctAnswer: '很高兴认识大家',
            explanation: '很高兴认识大家 (hěn gāo xìng rèn shi dà jiā) meaning "Nice to meet everyone" is a polite way to conclude.'
          },
          {
            id: 'zh-ex2-8-3',
            type: 'translation',
            question: 'Translate this introduction segment to Chinese:',
            sourceText: 'I work at an international company. I\'m a marketing manager.',
            targetLanguage: 'zh',
            correctAnswer: '我在一家国际公司工作。我是市场经理。',
            hints: ['Use 在...工作 for "work at"', '市场经理 means "marketing manager"'],
            explanation: 'This follows the pattern: I + at + a + type + company + work. I + am + job title.'
          },
          {
            id: 'zh-ex2-8-4',
            type: 'speaking',
            question: 'Practice giving a complete self-introduction including your name, age, nationality, occupation, family, and hobbies',
            correctAnswer: '大家好！我叫[name]，今年[age]岁。我是[nationality]人，来自[place]。我是[occupation]。我家有[number]口人：[family members]。我喜欢[hobbies]。很高兴认识大家！',
            explanation: 'Excellent! You\'ve included all the key components in a natural, flowing self-introduction.'
          },
          {
            id: 'zh-ex2-8-5',
            type: 'writing',
            question: 'Write a formal self-introduction for a business meeting context',
            correctAnswer: '各位好！我叫[name]，是[company]的[position]。我负责[responsibilities]。我毕业于[university]，专业是[major]。很高兴认识各位，希望我们有机会合作。',
            explanation: 'Very good! This formal introduction is appropriate for a business context, focusing on professional information.'
          }
        ]
      }
    ]
  };
  
  export { chapterTwo, type Chapter, type Exercise, type Lesson };
