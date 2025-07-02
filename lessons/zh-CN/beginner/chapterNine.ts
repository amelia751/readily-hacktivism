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
  
  const chapterNine: Chapter = {
    id: 'zh-beginner-9',
    title: '学校生活 School Life',
    description: 'Master vocabulary and expressions related to education and school life in China',
    progress: 0,
    isUnlocked: false,
    estimatedTime: 210, // 3.5 hours total
    difficulty: 'A2',
    culturalTheme: 'Chinese Education System and Academic Culture',
    objectives: [
      'Learn essential school and classroom vocabulary',
      'Discuss academic subjects and educational activities',
      'Describe daily school routines and schedules',
      'Understand student-teacher interactions in Chinese culture',
      'Gain insights into the Chinese education system'
    ],
    totalXP: 1500,
    lessons: [
      {
        id: 'zh-9-1',
        title: '学校和教室 Schools and Classrooms',
        description: 'Learn vocabulary for school facilities and classroom settings',
        duration: 25,
        type: 'lesson',
        status: 'locked',
        completionReward: 200,
        aiIntroduction: "你好！I'm 李老师 (Teacher Li). Today we'll explore Chinese schools and classrooms. Education is highly valued in Chinese culture, and understanding school vocabulary will help you navigate academic settings and discuss educational experiences. Let's discover the world of Chinese education together!",
        keyPoints: [
          'School and classroom vocabulary',
          'School facilities and campus locations',
          'Classroom objects and equipment',
          'School personnel and roles',
          'Types of educational institutions in China'
        ],
        vocabulary: [
          { word: '学校', translation: 'school', pronunciation: 'xué xiào' },
          { word: '大学', translation: 'university', pronunciation: 'dà xué' },
          { word: '中学', translation: 'middle/high school', pronunciation: 'zhōng xué' },
          { word: '小学', translation: 'elementary school', pronunciation: 'xiǎo xué' },
          { word: '幼儿园', translation: 'kindergarten', pronunciation: 'yòu ér yuán' },
          { word: '教室', translation: 'classroom', pronunciation: 'jiào shì' },
          { word: '图书馆', translation: 'library', pronunciation: 'tú shū guǎn' },
          { word: '办公室', translation: 'office', pronunciation: 'bàn gōng shì' },
          { word: '食堂', translation: 'cafeteria', pronunciation: 'shí táng' },
          { word: '操场', translation: 'playground/sports field', pronunciation: 'cāo chǎng' },
          { word: '宿舍', translation: 'dormitory', pronunciation: 'sù shè' },
          { word: '黑板', translation: 'blackboard', pronunciation: 'hēi bǎn' },
          { word: '白板', translation: 'whiteboard', pronunciation: 'bái bǎn' },
          { word: '桌子', translation: 'desk/table', pronunciation: 'zhuō zi' },
          { word: '椅子', translation: 'chair', pronunciation: 'yǐ zi' },
          { word: '电脑', translation: 'computer', pronunciation: 'diàn nǎo' },
          { word: '投影仪', translation: 'projector', pronunciation: 'tóu yǐng yí' },
          { word: '校长', translation: 'principal/president', pronunciation: 'xiào zhǎng' },
          { word: '老师', translation: 'teacher', pronunciation: 'lǎo shī' },
          { word: '学生', translation: 'student', pronunciation: 'xué sheng' }
        ],
        grammarPoints: [
          'The position of time expressions',
          'The structure 在 (zài) + location',
          'Measure words for buildings and facilities',
          'The structure 有 (yǒu) for existence',
          'The structure 是 (shì)...的 (de) for emphasis'
        ],
        culturalNote: "Chinese schools typically have larger class sizes than Western schools, often with 40-60 students per class. Campus life is highly structured, with morning exercises (早操, zǎo cāo) being common in many schools. Most Chinese students wear uniforms through high school, and many universities have curfews for dormitory residents. The teacher-student relationship is more formal and hierarchical than in Western countries.",
        dialogue: [
          { speaker: '新学生 (Xīn xuésheng)', text: '请问，图书馆在哪里？', translation: 'Excuse me, where is the library?' },
          { speaker: '老师 (Lǎoshī)', text: '图书馆在教学楼的东边，食堂的旁边。', translation: 'The library is on the east side of the teaching building, next to the cafeteria.' },
          { speaker: '新学生 (Xīn xuésheng)', text: '谢谢老师。我还想问一下，学校有没有电脑室？', translation: 'Thank you, teacher. I also want to ask, does the school have a computer room?' },
          { speaker: '老师 (Lǎoshī)', text: '有，电脑室在图书馆的二楼。', translation: 'Yes, the computer room is on the second floor of the library.' },
          { speaker: '新学生 (Xīn xuésheng)', text: '我的宿舍是三号楼，您知道在哪里吗？', translation: 'My dormitory is Building 3. Do you know where it is?' },
          { speaker: '老师 (Lǎoshī)', text: '三号宿舍楼在学校的西边，操场的北面。', translation: 'Dormitory Building 3 is on the west side of the school, north of the sports field.' },
          { speaker: '新学生 (Xīn xuésheng)', text: '我们的教室有空调吗？', translation: 'Does our classroom have air conditioning?' },
          { speaker: '老师 (Lǎoshī)', text: '有，每个教室都有空调、电脑和投影仪。', translation: 'Yes, every classroom has air conditioning, a computer, and a projector.' }
        ],
        exercises: [
          {
            id: 'zh-ex9-1-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, where is the computer room located?',
            options: ['在图书馆的一楼', '在图书馆的二楼', '在教学楼的东边', '在食堂旁边'],
            correctAnswer: '在图书馆的二楼',
            explanation: 'The teacher says 电脑室在图书馆的二楼 (The computer room is on the second floor of the library).'
          },
          {
            id: 'zh-ex9-1-2',
            type: 'matching',
            question: 'Match the Chinese school terms with their English meanings',
            pairs: [
              { left: '教室', right: 'classroom' },
              { left: '图书馆', right: 'library' },
              { left: '食堂', right: 'cafeteria' },
              { left: '宿舍', right: 'dormitory' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex9-1-3',
            type: 'translation',
            question: 'Translate to Chinese: "The library is next to the cafeteria"',
            sourceText: 'The library is next to the cafeteria',
            targetLanguage: 'zh',
            correctAnswer: '图书馆在食堂旁边',
            hints: ['Use 在...旁边 for "next to"', '图书馆 means "library"', '食堂 means "cafeteria"'],
            explanation: '图书馆在食堂旁边 uses the structure 在 + location + 旁边 to describe the position of the library'
          },
          {
            id: 'zh-ex9-1-4',
            type: 'speaking',
            question: 'Practice asking: "Where is the teacher\'s office?"',
            correctAnswer: '老师的办公室在哪里？',
            explanation: 'This question asks about the location of the teacher\'s office using 在哪里'
          },
          {
            id: 'zh-ex9-1-5',
            type: 'fillBlank',
            question: 'Complete: "每个教室都有_____和投影仪。" (Every classroom has computers and projectors)',
            options: ['桌子', '椅子', '电脑', '黑板'],
            correctAnswer: '电脑',
            explanation: '电脑 (diàn nǎo) means "computer" in Chinese'
          }
        ]
      },
      {
        id: 'zh-9-2',
        title: '学科和课程 Subjects and Courses',
        description: 'Learn vocabulary for academic subjects and course descriptions',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 220,
        aiIntroduction: "很好！Now that we know about school facilities, let's explore academic subjects and courses. Today we'll learn vocabulary for different subjects, discuss course schedules, and express academic preferences. This will help you talk about your studies and understand course offerings in Chinese educational contexts!",
        keyPoints: [
          'Academic subjects and disciplines',
          'Course types and formats',
          'Expressing academic interests and preferences',
          'Course scheduling and registration',
          'Chinese educational curriculum structure'
        ],
        vocabulary: [
          { word: '课程', translation: 'course', pronunciation: 'kè chéng' },
          { word: '学科', translation: 'subject/discipline', pronunciation: 'xué kē' },
          { word: '数学', translation: 'mathematics', pronunciation: 'shù xué' },
          { word: '语文', translation: 'Chinese language (as a subject)', pronunciation: 'yǔ wén' },
          { word: '英语', translation: 'English', pronunciation: 'yīng yǔ' },
          { word: '历史', translation: 'history', pronunciation: 'lì shǐ' },
          { word: '地理', translation: 'geography', pronunciation: 'dì lǐ' },
          { word: '物理', translation: 'physics', pronunciation: 'wù lǐ' },
          { word: '化学', translation: 'chemistry', pronunciation: 'huà xué' },
          { word: '生物', translation: 'biology', pronunciation: 'shēng wù' },
          { word: '政治', translation: 'politics', pronunciation: 'zhèng zhì' },
          { word: '体育', translation: 'physical education', pronunciation: 'tǐ yù' },
          { word: '音乐', translation: 'music', pronunciation: 'yīn yuè' },
          { word: '美术', translation: 'art', pronunciation: 'měi shù' },
          { word: '计算机', translation: 'computer science', pronunciation: 'jì suàn jī' },
          { word: '选修课', translation: 'elective course', pronunciation: 'xuǎn xiū kè' },
          { word: '必修课', translation: 'required course', pronunciation: 'bì xiū kè' },
          { word: '课表', translation: 'class schedule', pronunciation: 'kè biǎo' }
        ],
        grammarPoints: [
          'The structure 最喜欢 (zuì xǐ huān) for expressing preferences',
          'The structure 觉得 (jué de) + adjective/statement',
          'Comparative sentences with 比 (bǐ)',
          'The structure 对...感兴趣 (duì...gǎn xìng qù) meaning "interested in..."',
          'The adverb 比较 (bǐ jiào) meaning "relatively/quite"'
        ],
        culturalNote: "The Chinese education system places strong emphasis on core subjects like mathematics, Chinese language, and English. The college entrance exam (高考, gāo kǎo) heavily influences the curriculum, especially in high schools. Chinese students typically have less freedom to choose courses than Western students until university level. Science and engineering are traditionally more valued than arts and humanities.",
        dialogue: [
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '同学们，这是新学期的课表。', translation: 'Students, this is the new semester\'s class schedule.' },
          { speaker: '小明 (Xiǎo Míng)', text: '老师，我们这学期有哪些课？', translation: 'Teacher, what courses do we have this semester?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '必修课有语文、数学、英语、物理和化学。选修课有历史、地理和计算机。', translation: 'Required courses include Chinese, math, English, physics, and chemistry. Elective courses include history, geography, and computer science.' },
          { speaker: '小红 (Xiǎo Hóng)', text: '我最喜欢数学课，觉得很有意思。', translation: 'I like math class the most, I find it very interesting.' },
          { speaker: '小明 (Xiǎo Míng)', text: '我觉得数学比英语难多了。我对计算机比较感兴趣。', translation: 'I think math is much harder than English. I\'m quite interested in computer science.' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '每个人的兴趣不同。小明，你的英语成绩很好，应该多帮助同学。', translation: 'Everyone has different interests. Xiao Ming, your English grades are very good, you should help your classmates more.' },
          { speaker: '小明 (Xiǎo Míng)', text: '好的，老师。我们什么时候开始上计算机课？', translation: 'Okay, teacher. When do we start computer science class?' },
          { speaker: '李老师 (Lǐ Lǎoshī)', text: '每周三下午第三节课。请大家看课表。', translation: 'Every Wednesday afternoon, third period. Please check the schedule.' }
        ],
        exercises: [
          {
            id: 'zh-ex9-2-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, which subject does Xiao Hong like the most?',
            options: ['英语', '数学', '计算机', '物理'],
            correctAnswer: '数学',
            explanation: 'Xiao Hong says 我最喜欢数学课 (I like math class the most).'
          },
          {
            id: 'zh-ex9-2-2',
            type: 'matching',
            question: 'Match the Chinese subject names with their English meanings',
            pairs: [
              { left: '语文', right: 'Chinese language' },
              { left: '数学', right: 'mathematics' },
              { left: '物理', right: 'physics' },
              { left: '化学', right: 'chemistry' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex9-2-3',
            type: 'translation',
            question: 'Translate to Chinese: "I think history is more interesting than geography"',
            sourceText: 'I think history is more interesting than geography',
            targetLanguage: 'zh',
            correctAnswer: '我觉得历史比地理有意思',
            hints: ['Use 觉得 for "think/feel"', '比 for comparison', '有意思 means "interesting"'],
            explanation: '我觉得历史比地理有意思 uses the comparative structure with 比 to compare two subjects'
          },
          {
            id: 'zh-ex9-2-4',
            type: 'speaking',
            question: 'Practice saying: "I\'m interested in computer science"',
            correctAnswer: '我对计算机感兴趣',
            explanation: 'This uses the structure 对...感兴趣 to express interest in a subject'
          },
          {
            id: 'zh-ex9-2-5',
            type: 'fillBlank',
            question: 'Complete: "语文和数学是_____课，历史是_____课。" (Chinese and math are required courses, history is an elective course)',
            options: ['必修', '选修', '喜欢', '重要'],
            correctAnswer: ['必修', '选修'],
            explanation: '必修课 (bì xiū kè) means "required course" and 选修课 (xuǎn xiū kè) means "elective course"'
          }
        ]
      },
      {
        id: 'zh-9-3',
        title: '日常学习生活 Daily School Routine',
        description: 'Describe typical school days and academic activities',
        duration: 30,
        type: 'lesson',
        status: 'locked',
        completionReward: 250,
        aiIntroduction: "太好了！Understanding daily school routines is essential for navigating Chinese educational environments. Today we'll learn to describe typical school days, discuss class schedules, and talk about common academic activities. You'll gain insights into the rhythm of Chinese school life and be able to share your own educational experiences!",
        keyPoints: [
          'Describing a typical school day',
          'Class schedules and time management',
          'Common academic activities and routines',
          'Homework and study habits',
          'Extracurricular activities in Chinese schools'
        ],
        vocabulary: [
          { word: '上课', translation: 'to attend class', pronunciation: 'shàng kè' },
          { word: '下课', translation: 'class is over', pronunciation: 'xià kè' },
          { word: '早自习', translation: 'morning self-study', pronunciation: 'zǎo zì xí' },
          { word: '晚自习', translation: 'evening self-study', pronunciation: 'wǎn zì xí' },
          { word: '课间休息', translation: 'break between classes', pronunciation: 'kè jiān xiū xi' },
          { word: '放学', translation: 'school\'s out', pronunciation: 'fàng xué' },
          { word: '作业', translation: 'homework', pronunciation: 'zuò yè' },
          { word: '考试', translation: 'exam/test', pronunciation: 'kǎo shì' },
          { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
          { word: '预习', translation: 'to preview', pronunciation: 'yù xí' },
          { word: '笔记', translation: 'notes', pronunciation: 'bǐ jì' },
          { word: '迟到', translation: 'to be late', pronunciation: 'chí dào' },
          { word: '请假', translation: 'to ask for leave', pronunciation: 'qǐng jià' },
          { word: '课外活动', translation: 'extracurricular activity', pronunciation: 'kè wài huó dòng' },
          { word: '社团', translation: 'club/society', pronunciation: 'shè tuán' },
          { word: '值日', translation: 'duty day', pronunciation: 'zhí rì' }
        ],
        grammarPoints: [
          'The structure 从...到... (cóng...dào...) for time periods',
          'The adverb 正在 (zhèng zài) for ongoing actions',
          'The structure 一边...一边... (yì biān...yì biān...) meaning "while..."',
          'The adverb 已经 (yǐ jīng) meaning "already"',
          'The structure 每天/每周 (měi tiān/měi zhōu) for habitual actions'
        ],
        culturalNote: "Chinese school days are typically longer than in Western countries, often starting with morning exercises around 7:30 AM and ending with evening self-study sessions until 9:00 PM, especially in high schools. Students usually stay in the same classroom while teachers rotate. Class monitors (班长, bān zhǎng) play important roles in maintaining classroom order. Cleaning duties (值日, zhí rì) are performed by students on a rotating basis.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '小李，你能介绍一下你的学校生活吗？', translation: 'Xiao Li, can you introduce your school life?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '好的。我每天早上六点半起床，七点吃早饭，七点半到学校。', translation: 'Sure. I wake up at 6:30 every morning, eat breakfast at 7:00, and arrive at school at 7:30.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你们什么时候开始上课？', translation: 'When do your classes start?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '我们八点开始上课，每节课四十五分钟，中间有十分钟休息。', translation: 'We start classes at 8:00. Each class is 45 minutes with a 10-minute break in between.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '中午你们做什么？', translation: 'What do you do at noon?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '中午十二点到一点半是午饭和午休时间。下午上三节课，四点半放学。', translation: 'From 12:00 to 1:30 PM is lunch and nap time. In the afternoon, we have three classes and finish school at 4:30.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你们有晚自习吗？', translation: 'Do you have evening self-study?' },
          { speaker: '小李 (Xiǎo Lǐ)', text: '有，晚上六点到八点是晚自习。我通常一边做作业，一边复习当天的课程。', translation: 'Yes, from 6:00 to 8:00 PM is evening self-study. I usually do homework while reviewing the day\'s lessons.' }
        ],
        exercises: [
          {
            id: 'zh-ex9-3-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how long is each class period?',
            options: ['三十分钟', '四十分钟', '四十五分钟', '五十分钟'],
            correctAnswer: '四十五分钟',
            explanation: 'Xiao Li says 每节课四十五分钟 (Each class is 45 minutes).'
          },
          {
            id: 'zh-ex9-3-2',
            type: 'matching',
            question: 'Match the Chinese school routine terms with their English meanings',
            pairs: [
              { left: '上课', right: 'attend class' },
              { left: '下课', right: 'class is over' },
              { left: '放学', right: 'school\'s out' },
              { left: '晚自习', right: 'evening self-study' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex9-3-3',
            type: 'translation',
            question: 'Translate to Chinese: "I usually do homework from 7:00 to 9:00 PM"',
            sourceText: 'I usually do homework from 7:00 to 9:00 PM',
            targetLanguage: 'zh',
            correctAnswer: '我通常从晚上七点到九点做作业',
            hints: ['Use 从...到... for time periods', '通常 means "usually"'],
            explanation: '我通常从晚上七点到九点做作业 uses the 从...到... structure to describe a time period'
          },
          {
            id: 'zh-ex9-3-4',
            type: 'speaking',
            question: 'Practice saying: "I\'m currently taking notes while listening to the teacher"',
            correctAnswer: '我正在一边听老师讲课，一边做笔记',
            explanation: 'This uses 正在 for current action and 一边...一边... to describe doing two things simultaneously'
          },
          {
            id: 'zh-ex9-3-5',
            type: 'ordering',
            question: 'Put these school day activities in chronological order',
            items: ['放学', '上课', '吃午饭', '早自习'],
            correctOrder: ['早自习', '上课', '吃午饭', '放学'],
            correctAnswer: '早自习 上课 吃午饭 放学',
            explanation: 'Logical school day sequence: morning self-study → attend class → eat lunch → school\'s out'
          }
        ]
      },
      {
        id: 'zh-9-4',
        title: '师生关系 Teacher-Student Relationships',
        description: 'Understand classroom interactions and academic etiquette',
        duration: 28,
        type: 'lesson',
        status: 'locked',
        completionReward: 230,
        aiIntroduction: "很好！Teacher-student relationships in China have unique characteristics rooted in Confucian tradition. Today we'll explore classroom interactions, academic etiquette, and the roles of teachers and students in Chinese education. You'll learn how to navigate these relationships respectfully and effectively!",
        keyPoints: [
          'Classroom etiquette and behavior expectations',
          'Addressing teachers appropriately',
          'Asking questions and participating in class',
          'Student responsibilities and roles',
          'Cultural aspects of teacher-student relationships'
        ],
        vocabulary: [
          { word: '尊重', translation: 'to respect', pronunciation: 'zūn zhòng' },
          { word: '礼貌', translation: 'politeness', pronunciation: 'lǐ mào' },
          { word: '回答', translation: 'to answer', pronunciation: 'huí dá' },
          { word: '提问', translation: 'to ask questions', pronunciation: 'tí wèn' },
          { word: '举手', translation: 'to raise hand', pronunciation: 'jǔ shǒu' },
          { word: '发言', translation: 'to speak/give comments', pronunciation: 'fā yán' },
          { word: '批评', translation: 'to criticize', pronunciation: 'pī píng' },
          { word: '表扬', translation: 'to praise', pronunciation: 'biǎo yáng' },
          { word: '班主任', translation: 'homeroom teacher', pronunciation: 'bān zhǔ rèn' },
          { word: '班长', translation: 'class monitor', pronunciation: 'bān zhǎng' },
          { word: '小组', translation: 'group', pronunciation: 'xiǎo zǔ' },
          { word: '讨论', translation: 'to discuss', pronunciation: 'tǎo lùn' },
          { word: '辅导', translation: 'to tutor', pronunciation: 'fǔ dǎo' },
          { word: '教授', translation: 'professor', pronunciation: 'jiào shòu' },
          { word: '学生会', translation: 'student union', pronunciation: 'xué shēng huì' }
        ],
        grammarPoints: [
          'The structure 应该 (yīng gāi) for "should"',
          'The structure 可以 (kě yǐ) for "can/may"',
          'The structure 必须 (bì xū) for "must"',
          'The structure 不能 (bù néng) for "cannot/must not"',
          'The structure 请问 (qǐng wèn) for polite questions'
        ],
        culturalNote: "In Chinese culture, teachers are highly respected figures, often addressed with their surname followed by 老师 (lǎo shī), like '王老师' (Teacher Wang). Students typically stand when answering questions and may bow slightly when greeting teachers. The concept of 'saving face' influences classroom dynamics, with public criticism being less common than in Western classrooms. Group harmony and collective achievement are emphasized over individual expression.",
        dialogue: [
          { speaker: '新学生 (Xīn xuésheng)', text: '请问，在中国的课堂上，学生应该注意什么？', translation: 'Excuse me, what should students pay attention to in Chinese classrooms?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '首先，学生应该尊重老师，上课不能迟到。', translation: 'First, students should respect teachers and cannot be late for class.' },
          { speaker: '新学生 (Xīn xuésheng)', text: '如果我有问题，可以直接问吗？', translation: 'If I have a question, can I ask directly?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '最好先举手，等老师请你发言。', translation: 'It\'s best to raise your hand first and wait for the teacher to call on you.' },
          { speaker: '新学生 (Xīn xuésheng)', text: '我应该怎么称呼您？', translation: 'How should I address you?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '你可以叫我王老师。在中国，我们用老师的姓加"老师"。', translation: 'You can call me Teacher Wang. In China, we use the teacher\'s surname plus "teacher".' },
          { speaker: '新学生 (Xīn xuésheng)', text: '班长是做什么的？', translation: 'What does a class monitor do?' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '班长帮助老师管理班级，组织活动，是老师和学生之间的桥梁。', translation: 'The class monitor helps teachers manage the class, organize activities, and serves as a bridge between teachers and students.' }
        ],
        exercises: [
          {
            id: 'zh-ex9-4-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how should students ask questions in a Chinese classroom?',
            options: ['直接问问题', '写下来给老师', '先举手，等老师请你发言', '下课后问'],
            correctAnswer: '先举手，等老师请你发言',
            explanation: 'The teacher says 最好先举手，等老师请你发言 (It\'s best to raise your hand first and wait for the teacher to call on you).'
          },
          {
            id: 'zh-ex9-4-2',
            type: 'matching',
            question: 'Match the Chinese classroom terms with their English meanings',
            pairs: [
              { left: '举手', right: 'to raise hand' },
              { left: '发言', right: 'to speak' },
              { left: '班主任', right: 'homeroom teacher' },
              { left: '班长', right: 'class monitor' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex9-4-3',
            type: 'translation',
            question: 'Translate to Chinese: "Students must respect teachers"',
            sourceText: 'Students must respect teachers',
            targetLanguage: 'zh',
            correctAnswer: '学生必须尊重老师',
            hints: ['Use 必须 for "must"', '尊重 means "to respect"'],
            explanation: '学生必须尊重老师 uses the modal verb 必须 (bì xū) to express obligation'
          },
          {
            id: 'zh-ex9-4-4',
            type: 'speaking',
            question: 'Practice saying: "Excuse me, Teacher Wang, may I ask a question?"',
            correctAnswer: '请问，王老师，我可以问一个问题吗？',
            explanation: 'This uses 请问 for politeness and 可以 to ask for permission'
          },
          {
            id: 'zh-ex9-4-5',
            type: 'fillBlank',
            question: 'Complete: "在中国，学生_____上课迟到。" (In China, students cannot be late for class)',
            options: ['可以', '应该', '不能', '必须'],
            correctAnswer: '不能',
            explanation: '不能 (bù néng) means "cannot/must not" and is used to express prohibition'
          }
        ]
      },
      {
        id: 'zh-9-5',
        title: '中国教育制度 Chinese Education System',
        description: 'Understand the structure and characteristics of Chinese education',
        duration: 32,
        type: 'lesson',
        status: 'locked',
        completionReward: 280,
        aiIntroduction: "非常好！The Chinese education system has unique characteristics that reflect the country's history and values. Today we'll explore the structure of Chinese education, from kindergarten through university, and discuss key features like the college entrance exam. This knowledge will help you understand the context of Chinese academic life!",
        keyPoints: [
          'Structure of the Chinese education system',
          'Key examinations and their significance',
          'Educational reforms and developments',
          'Comparing Chinese and Western education',
          'Cultural values reflected in education'
        ],
        vocabulary: [
          { word: '教育', translation: 'education', pronunciation: 'jiào yù' },
          { word: '制度', translation: 'system', pronunciation: 'zhì dù' },
          { word: '义务教育', translation: 'compulsory education', pronunciation: 'yì wù jiào yù' },
          { word: '小学', translation: 'elementary school', pronunciation: 'xiǎo xué' },
          { word: '初中', translation: 'junior high school', pronunciation: 'chū zhōng' },
          { word: '高中', translation: 'senior high school', pronunciation: 'gāo zhōng' },
          { word: '大学', translation: 'university', pronunciation: 'dà xué' },
          { word: '研究生', translation: 'graduate student', pronunciation: 'yán jiū shēng' },
          { word: '博士', translation: 'doctoral degree/PhD', pronunciation: 'bó shì' },
          { word: '高考', translation: 'college entrance examination', pronunciation: 'gāo kǎo' },
          { word: '中考', translation: 'high school entrance examination', pronunciation: 'zhōng kǎo' },
          { word: '文科', translation: 'liberal arts', pronunciation: 'wén kē' },
          { word: '理科', translation: 'science', pronunciation: 'lǐ kē' },
          { word: '公立学校', translation: 'public school', pronunciation: 'gōng lì xué xiào' },
          { word: '私立学校', translation: 'private school', pronunciation: 'sī lì xué xiào' },
          { word: '留学', translation: 'to study abroad', pronunciation: 'liú xué' }
        ],
        grammarPoints: [
          'The structure 不仅...而且... (bù jǐn...ér qiě...) meaning "not only...but also..."',
          'The structure 因为...所以... (yīn wèi...suǒ yǐ...) meaning "because...therefore..."',
          'The structure 虽然...但是... (suī rán...dàn shì...) meaning "although...but..."',
          'The structure 对...来说 (duì...lái shuō) meaning "for..."',
          'The structure 越来越... (yuè lái yuè...) meaning "more and more..."'
        ],
        culturalNote: "The Chinese education system is highly competitive, with the college entrance exam (高考, gāo kǎo) being a life-defining event for many students. Education is seen as the primary path to social mobility, reflected in the saying '万般皆下品，唯有读书高' (all occupations are inferior, only studying books is superior). Parents often make significant sacrifices for their children's education, and academic achievement is a source of family pride.",
        dialogue: [
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '中国的教育制度是怎样的？', translation: 'What is the Chinese education system like?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '中国的基础教育分为幼儿园、小学、初中和高中。小学六年，初中三年，高中三年。', translation: 'China\'s basic education is divided into kindergarten, elementary school, junior high, and senior high. Elementary school is six years, junior high is three years, and senior high is three years.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '义务教育是几年？', translation: 'How many years is compulsory education?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '九年义务教育，包括小学和初中。', translation: 'Nine years of compulsory education, including elementary and junior high school.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '高考是什么？', translation: 'What is the Gaokao?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '高考是全国统一的大学入学考试，对中国学生来说非常重要，决定他们能上什么大学。', translation: 'The Gaokao is the national unified college entrance examination. It\'s very important for Chinese students as it determines which university they can attend.' },
          { speaker: '外国学生 (Wàiguó xuésheng)', text: '中国的大学教育有什么特点？', translation: 'What are the characteristics of university education in China?' },
          { speaker: '中国老师 (Zhōngguó lǎoshī)', text: '中国的大学通常是四年制，有专科和本科。现在不仅重视学术，而且注重实践能力。', translation: 'Chinese universities are typically four-year programs, with both vocational and undergraduate degrees. Now they emphasize not only academics but also practical abilities.' }
        ],
        exercises: [
          {
            id: 'zh-ex9-5-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, how many years of compulsory education are there in China?',
            options: ['六年', '九年', '十二年', '十五年'],
            correctAnswer: '九年',
            explanation: 'The teacher says 九年义务教育，包括小学和初中 (Nine years of compulsory education, including elementary and junior high school).'
          },
          {
            id: 'zh-ex9-5-2',
            type: 'matching',
            question: 'Match the Chinese education terms with their English meanings',
            pairs: [
              { left: '高考', right: 'college entrance examination' },
              { left: '义务教育', right: 'compulsory education' },
              { left: '初中', right: 'junior high school' },
              { left: '研究生', right: 'graduate student' }
            ],
            correctAnswer: 'pairs'
          },
          {
            id: 'zh-ex9-5-3',
            type: 'translation',
            question: 'Translate to Chinese: "The Gaokao is very important for Chinese students"',
            sourceText: 'The Gaokao is very important for Chinese students',
            targetLanguage: 'zh',
            correctAnswer: '高考对中国学生来说很重要',
            hints: ['Use 对...来说 for "for..."', '重要 means "important"'],
            explanation: '高考对中国学生来说很重要 uses the structure 对...来说 to express "for Chinese students"'
          },
          {
            id: 'zh-ex9-5-4',
            type: 'speaking',
            question: 'Practice saying: "Chinese universities emphasize not only academics but also practical abilities"',
            correctAnswer: '中国大学不仅重视学术，而且注重实践能力',
            explanation: 'This uses the 不仅...而且... structure to express "not only...but also..."'
          },
          {
            id: 'zh-ex9-5-5',
            type: 'writing',
            question: 'Write a paragraph comparing education in China and your country',
            correctAnswer: '在中国，教育非常重视考试，特别是高考。学生需要学习很多科目，压力比较大。虽然中国教育很严格，但是学生的数学和科学成绩很好。在我的国家，教育比较注重创造力和批判性思维。',
            explanation: 'Excellent! You\'ve compared key aspects of education systems and used several grammar structures we\'ve learned.'
          }
        ]
      },
      {
        id: 'zh-9-6',
        title: '复习与实践 Review and Practice',
        description: 'Consolidate your learning with comprehensive review and real-life scenarios',
        duration: 35,
        type: 'practice',
        status: 'locked',
        completionReward: 320,
        aiIntroduction: "恭喜你！You've learned so much about Chinese school life in this chapter. Now let's review and practice everything together in realistic scenarios. This comprehensive practice will help you integrate all your knowledge and prepare you for real-life conversations about education in Chinese!",
        keyPoints: [
          'Review all school and education vocabulary',
          'Practice complex conversations about academic life',
          'Apply grammar points in educational contexts',
          'Role-play school scenarios and interactions',
          'Discuss educational experiences and opinions'
        ],
        vocabulary: [
          { word: '复习', translation: 'to review', pronunciation: 'fù xí' },
          { word: '实践', translation: 'practice', pronunciation: 'shí jiàn' },
          { word: '应用', translation: 'to apply', pronunciation: 'yìng yòng' },
          { word: '情景', translation: 'scenario', pronunciation: 'qíng jǐng' },
          { word: '角色扮演', translation: 'role-play', pronunciation: 'jué sè bàn yǎn' },
          { word: '总结', translation: 'to summarize', pronunciation: 'zǒng jié' },
          { word: '交流', translation: 'to communicate/exchange', pronunciation: 'jiāo liú' },
          { word: '讨论', translation: 'to discuss', pronunciation: 'tǎo lùn' },
          { word: '分享', translation: 'to share', pronunciation: 'fēn xiǎng' },
          { word: '经验', translation: 'experience', pronunciation: 'jīng yàn' }
        ],
        grammarPoints: [
          'Review of all grammar points from previous lessons',
          'Combining multiple grammar structures in complex sentences',
          'Practical application of modal verbs in academic contexts',
          'Using comparative structures to discuss educational preferences',
          'Applying time expressions to describe school schedules'
        ],
        culturalNote: "Chinese education discussions often reflect deeply held cultural values about learning, effort, and achievement. The concept of 'face' (面子, miàn zi) influences how academic performance is discussed, with success bringing honor to the family. Group activities and collaborative learning are balanced with intense individual competition, especially for university entrance.",
        dialogue: [
          { speaker: '王老师 (Wáng Lǎoshī)', text: '今天我们来复习学校生活的各个方面。', translation: 'Today we\'ll review various aspects of school life.' },
          { speaker: '学生甲 (Xuésheng Jiǎ)', text: '老师，我觉得中国学生的学习压力太大了。', translation: 'Teacher, I think Chinese students have too much academic pressure.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '是的，因为竞争激烈，所以学生必须努力学习。你们国家的学校生活是怎样的？', translation: 'Yes, because competition is fierce, students must study hard. What is school life like in your country?' },
          { speaker: '学生乙 (Xuésheng Yǐ)', text: '在我们国家，学生有更多自由时间，可以参加很多课外活动。', translation: 'In our country, students have more free time and can participate in many extracurricular activities.' },
          { speaker: '王老师 (Wáng Lǎoshī)', text: '每个国家的教育制度都有优点和缺点。现在请大家分组讨论理想的教育应该是什么样的。', translation: 'Every country\'s education system has advantages and disadvantages. Now please discuss in groups what ideal education should be like.' },
          { speaker: '学生丙 (Xuésheng Bǐng)', text: '我认为理想的教育不仅应该教知识，而且应该培养学生的创造力和批判性思维。', translation: 'I believe ideal education should not only teach knowledge but also cultivate students\' creativity and critical thinking.' },
          { speaker: '学生丁 (Xuésheng Dīng)', text: '我同意。虽然考试很重要，但是实践经验也很重要。', translation: 'I agree. Although exams are important, practical experience is also important.' }
        ],
        exercises: [
          {
            id: 'zh-ex9-6-1',
            type: 'multipleChoice',
            question: 'According to the dialogue, why do Chinese students have high academic pressure?',
            options: ['因为老师很严格', '因为竞争激烈', '因为父母的期望', '因为课程太多'],
            correctAnswer: '因为竞争激烈',
            explanation: 'The teacher says 因为竞争激烈，所以学生必须努力学习 (Because competition is fierce, students must study hard).'
          },
          {
            id: 'zh-ex9-6-2',
            type: 'ordering',
            question: 'Arrange these phrases to form a logical opinion about education',
            items: ['应该培养创造力', '理想的教育', '不仅教知识', '而且'],
            correctOrder: ['理想的教育', '不仅教知识', '而且', '应该培养创造力'],
            correctAnswer: '理想的教育 不仅教知识 而且 应该培养创造力',
            explanation: 'This forms a complete sentence using the 不仅...而且... structure: "Ideal education should not only teach knowledge but also cultivate creativity"'
          },
          {
            id: 'zh-ex9-6-3',
            type: 'translation',
            question: 'Translate to Chinese: "Although exams are important, practical experience is also necessary"',
            sourceText: 'Although exams are important, practical experience is also necessary',
            targetLanguage: 'zh',
            correctAnswer: '虽然考试很重要，但是实践经验也很必要',
            hints: ['Use 虽然...但是... for "although...but..."', '必要 means "necessary"'],
            explanation: 'This sentence uses the 虽然...但是... structure to contrast the importance of exams and practical experience'
          },
          {
            id: 'zh-ex9-6-4',
            type: 'speaking',
            question: 'Practice describing your ideal school day, including classes and activities',
            correctAnswer: '我理想的学校生活是这样的：早上有趣的课程，下午有实践活动，晚上有自由时间。老师和学生的关系很好，大家互相尊重。学校有很多课外活动，学生可以发展自己的兴趣。',
            explanation: 'Excellent! You\'ve described a complete school day with various activities and relationships.'
          },
          {
            id: 'zh-ex9-6-5',
            type: 'writing',
            question: 'Write a paragraph comparing the education system in China with that in your country',
            correctAnswer: '中国的教育制度和我国的教育制度有很大不同。在中国，学生的学习压力比较大，高考对学生的未来非常重要。中国学生很擅长数学和科学，但是可能缺乏创造力的培养。在我国，教育更注重学生的全面发展，有更多的课外活动和自由时间。虽然两种制度各有优缺点，但是都在不断改进。',
            explanation: 'Very good! You\'ve provided a comprehensive comparison using various grammar structures and vocabulary from this chapter.'
          }
        ]
      }
    ]
  };
  
  export { chapterNine, type Chapter, type Exercise, type Lesson };