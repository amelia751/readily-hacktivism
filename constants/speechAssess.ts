export interface SpeechTestSentence {
  text: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  phonetic?: string; // For languages like Chinese, Korean, Hindi, Russian
  translation?: string; // English translation for non-English languages
}

export interface LanguageSpeechTest {
  code: string;
  label: string;
  sentences: SpeechTestSentence[];
  azureSupported: boolean;
}

export const SPEECH_ASSESSMENT_LANGUAGES: LanguageSpeechTest[] = [
  {
    code: 'ar',
    label: 'Arabic',
    azureSupported: true,
    sentences: [
      { text: 'مرحبا كيف حالك اليوم؟', difficulty: 'beginner', phonetic: 'Marhaban kayf halak alyawm?', translation: 'Hello, how are you today?' },
      { text: 'أنا أحب القراءة والكتابة كثيراً', difficulty: 'beginner', phonetic: 'Ana uhibb alqira\'a wal kitaba kathiran', translation: 'I love reading and writing very much' },
      { text: 'الطقس جميل والشمس مشرقة في السماء الزرقاء', difficulty: 'intermediate', phonetic: 'Altaqs jamil walshams mushriqa fi alsama\' alzarqa\'', translation: 'The weather is beautiful and the sun is shining in the blue sky' },
      { text: 'نحن نتعلم اللغة العربية بجد واجتهاد', difficulty: 'intermediate', phonetic: 'Nahnu nata\'allam allugha al\'arabiyya bijiddin waijtihad', translation: 'We are learning Arabic with dedication and effort' },
      { text: 'التكنولوجيا الحديثة تساعدنا في حياتنا اليومية', difficulty: 'intermediate', phonetic: 'Altiknulujiya alhaditha tusa\'iduna fi hayatina alyawmiyya', translation: 'Modern technology helps us in our daily lives' },
      { text: 'المعرفة والعلم هما أساس التقدم والحضارة', difficulty: 'advanced', phonetic: 'Alma\'rifa wal\'ilm huma asas altaqaddum walhazara', translation: 'Knowledge and science are the foundation of progress and civilization' },
      { text: 'يجب أن نحترم الثقافات المختلفة ونتعلم منها', difficulty: 'advanced', phonetic: 'Yajib an nahtarim althaqafat almukhtalifa wanatalam minha', translation: 'We must respect different cultures and learn from them' },
      { text: 'الفن والأدب يعبران عن روح الشعوب وتاريخها العريق', difficulty: 'advanced', phonetic: 'Alfann wal\'adab yu\'abbiran \'an ruh alshu\'ub watarikhiha al\'ariq', translation: 'Art and literature express the soul of peoples and their ancient history' }
    ]
  },
  {
    code: 'bn',
    label: 'Bengali',
    azureSupported: true,
    sentences: [
      { text: 'আমি বাংলা ভাষা শিখছি', difficulty: 'beginner', phonetic: 'Ami bangla bhasha shikhchi', translation: 'I am learning Bengali' },
      { text: 'আজ আবহাওয়া খুব সুন্দর', difficulty: 'beginner', phonetic: 'Aj abahawa khub shundor', translation: 'Today the weather is very beautiful' },
      { text: 'আমরা প্রতিদিন নতুন কিছু শিখি', difficulty: 'intermediate', phonetic: 'Amra protidin notun kichu shikhi', translation: 'We learn something new every day' },
      { text: 'বাংলাদেশের সংস্কৃতি খুবই সমৃদ্ধ', difficulty: 'intermediate', phonetic: 'Bangladesher shongshriti khuboi shomriddho', translation: 'The culture of Bangladesh is very rich' },
      { text: 'শিক্ষা মানুষের জীবনে অত্যন্ত গুরুত্বপূর্ণ', difficulty: 'intermediate', phonetic: 'Shikkha manusher jibone ottyonto gurutbopurno', translation: 'Education is extremely important in human life' },
      { text: 'প্রযুক্তি আমাদের জীবনযাত্রার মান উন্নত করেছে', difficulty: 'advanced', phonetic: 'Projukti amader jibonjatraar man unnoto koreche', translation: 'Technology has improved our standard of living' },
      { text: 'সাহিত্য ও কলা মানব সভ্যতার অমূল্য সম্পদ', difficulty: 'advanced', phonetic: 'Shahitto o kola manob shobhotar omulyo shompod', translation: 'Literature and arts are invaluable treasures of human civilization' },
      { text: 'বিশ্বায়নের যুগে আন্তর্জাতিক সহযোগিতা অপরিহার্য', difficulty: 'advanced', phonetic: 'Bishwayoner juge antarjatik sohojogita oporoharjo', translation: 'International cooperation is essential in the age of globalization' }
    ]
  },
  {
    code: 'zh-CN',
    label: 'Chinese',
    azureSupported: true,
    sentences: [
      { text: '你好，很高兴见到你', difficulty: 'beginner', phonetic: 'Nǐ hǎo, hěn gāoxìng jiàn dào nǐ', translation: 'Hello, nice to meet you' },
      { text: '今天天气很好，阳光明媚', difficulty: 'beginner', phonetic: 'Jīntiān tiānqì hěn hǎo, yángguāng míngmèi', translation: 'Today the weather is very good, sunny and bright' },
      { text: '我每天都在学习新的知识', difficulty: 'intermediate', phonetic: 'Wǒ měitiān dōu zài xuéxí xīn de zhīshi', translation: 'I learn new knowledge every day' },
      { text: '中国的历史文化源远流长', difficulty: 'intermediate', phonetic: 'Zhōngguó de lìshǐ wénhuà yuányuǎn liúcháng', translation: 'China\'s history and culture have a long and profound heritage' },
      { text: '科学技术的发展改变了我们的生活方式', difficulty: 'intermediate', phonetic: 'Kēxué jìshù de fāzhǎn gǎibiàn le wǒmen de shēnghuó fāngshì', translation: 'The development of science and technology has changed our way of life' },
      { text: '教育是促进社会进步的重要力量', difficulty: 'advanced', phonetic: 'Jiàoyù shì cùjìn shèhuì jìnbù de zhòngyào lìliang', translation: 'Education is an important force for promoting social progress' },
      { text: '文化交流有助于增进各国人民之间的友谊', difficulty: 'advanced', phonetic: 'Wénhuà jiāoliú yǒuzhù yú zēngjìn gèguó rénmín zhījiān de yǒuyì', translation: 'Cultural exchange helps enhance friendship between peoples of all countries' },
      { text: '可持续发展是人类面临的重大挑战和机遇', difficulty: 'advanced', phonetic: 'Kě chíxù fāzhǎn shì rénlèi miànlín de zhòngdà tiǎozhàn hé jīyù', translation: 'Sustainable development is a major challenge and opportunity facing humanity' }
    ]
  },
  {
    code: 'nl',
    label: 'Dutch',
    azureSupported: true,
    sentences: [
      { text: 'Hallo, hoe gaat het met je vandaag?', difficulty: 'beginner', translation: 'Hello, how are you doing today?' },
      { text: 'Ik hou van lezen en schrijven', difficulty: 'beginner', translation: 'I love reading and writing' },
      { text: 'Het weer is prachtig en de zon schijnt helder', difficulty: 'intermediate', translation: 'The weather is beautiful and the sun is shining brightly' },
      { text: 'Wij leren elke dag nieuwe dingen bij', difficulty: 'intermediate', translation: 'We learn new things every day' },
      { text: 'Technologie heeft ons dagelijks leven veranderd', difficulty: 'intermediate', translation: 'Technology has changed our daily lives' },
      { text: 'Onderwijs speelt een cruciale rol in persoonlijke ontwikkeling', difficulty: 'advanced', translation: 'Education plays a crucial role in personal development' },
      { text: 'Culturele diversiteit verrijkt onze samenleving aanzienlijk', difficulty: 'advanced', translation: 'Cultural diversity significantly enriches our society' },
      { text: 'Duurzame ontwikkeling vereist internationale samenwerking en innovatie', difficulty: 'advanced', translation: 'Sustainable development requires international cooperation and innovation' }
    ]
  },
  {
    code: 'en',
    label: 'English',
    azureSupported: true,
    sentences: [
      { text: 'My family enjoys watching movies together on Friday nights', difficulty: 'beginner', translation: 'My family enjoys watching movies together on Friday nights' },
      { text: 'She usually shops for fresh vegetables and meat at the grocery store', difficulty: 'beginner', translation: 'She usually shops for fresh vegetables and meat at the grocery store' },
      { text: 'The bright yellow sun shines warmly on the beautiful garden flowers', difficulty: 'intermediate', translation: 'The bright yellow sun shines warmly on the beautiful garden flowers' },
      { text: 'Children love to play outside when the weather is nice and clear', difficulty: 'intermediate', translation: 'Children love to play outside when the weather is nice and clear' },
      { text: 'Technology has revolutionized the way we communicate and share information', difficulty: 'intermediate', translation: 'Technology has revolutionized the way we communicate and share information' },
      { text: 'Environmental conservation requires collective action and sustainable practices', difficulty: 'advanced', translation: 'Environmental conservation requires collective action and sustainable practices' },
      { text: 'Innovation and creativity drive economic growth and social progress', difficulty: 'advanced', translation: 'Innovation and creativity drive economic growth and social progress' },
      { text: 'Globalization has created unprecedented opportunities for cultural exchange', difficulty: 'advanced', translation: 'Globalization has created unprecedented opportunities for cultural exchange' }
    ]
  },
  {
    code: 'fr',
    label: 'French',
    azureSupported: true,
    sentences: [
      { text: 'Bonjour, comment allez-vous aujourd\'hui?', difficulty: 'beginner', translation: 'Hello, how are you today?' },
      { text: 'J\'aime beaucoup lire des livres intéressants', difficulty: 'beginner', translation: 'I really enjoy reading interesting books' },
      { text: 'Le temps est magnifique et le soleil brille', difficulty: 'intermediate', translation: 'The weather is magnificent and the sun is shining' },
      { text: 'Nous apprenons quelque chose de nouveau chaque jour', difficulty: 'intermediate', translation: 'We learn something new every day' },
      { text: 'La technologie moderne facilite notre vie quotidienne', difficulty: 'intermediate', translation: 'Modern technology makes our daily life easier' },
      { text: 'L\'éducation joue un rôle fondamental dans le développement personnel', difficulty: 'advanced', translation: 'Education plays a fundamental role in personal development' },
      { text: 'La diversité culturelle enrichit considérablement notre société', difficulty: 'advanced', translation: 'Cultural diversity considerably enriches our society' },
      { text: 'Le développement durable nécessite une coopération internationale', difficulty: 'advanced', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'de',
    label: 'German',
    azureSupported: true,
    sentences: [
      { text: 'Hallo, wie geht es Ihnen heute?', difficulty: 'beginner', translation: 'Hello, how are you today?' },
      { text: 'Ich lese gerne interessante Bücher', difficulty: 'beginner', translation: 'I like to read interesting books' },
      { text: 'Das Wetter ist wunderschön und die Sonne scheint', difficulty: 'intermediate', translation: 'The weather is beautiful and the sun is shining' },
      { text: 'Wir lernen jeden Tag etwas Neues dazu', difficulty: 'intermediate', translation: 'We learn something new every day' },
      { text: 'Moderne Technologie erleichtert unser tägliches Leben', difficulty: 'intermediate', translation: 'Modern technology makes our daily life easier' },
      { text: 'Bildung spielt eine entscheidende Rolle in der persönlichen Entwicklung', difficulty: 'advanced', translation: 'Education plays a crucial role in personal development' },
      { text: 'Kulturelle Vielfalt bereichert unsere Gesellschaft erheblich', difficulty: 'advanced', translation: 'Cultural diversity significantly enriches our society' },
      { text: 'Nachhaltige Entwicklung erfordert internationale Zusammenarbeit', difficulty: 'advanced', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'gu',
    label: 'Gujarati',
    azureSupported: true,
    sentences: [
      { text: 'નમસ્તે, તમે કેમ છો?', difficulty: 'beginner', phonetic: 'Namaste, tame kem cho?', translation: 'Hello, how are you?' },
      { text: 'હું ગુજરાતી ભાષા શીખું છું', difficulty: 'beginner', phonetic: 'Hu gujarati bhasha shikhun chu', translation: 'I am learning Gujarati' },
      { text: 'આજે હવામાન ખૂબ સરસ છે', difficulty: 'intermediate', phonetic: 'Aaje havaman khub saras che', translation: 'Today the weather is very nice' },
      { text: 'અમે રોજ નવું કંઈક શીખીએ છીએ', difficulty: 'intermediate', phonetic: 'Ame roj navun kaik shikhie chie', translation: 'We learn something new every day' },
      { text: 'ટેકનોલોજીએ અમારું જીવન બદલી નાખ્યું છે', difficulty: 'intermediate', phonetic: 'Technology-e amaru jivan badli nakhyu che', translation: 'Technology has changed our lives' },
      { text: 'શિક્ષણ વ્યક્તિત્વ વિકાસમાં મહત્વપૂર્ણ ભૂમિકા ભજવે છે', difficulty: 'advanced', phonetic: 'Shikshan vyaktitva vikaasma mahattvapurn bhumika bhajave che', translation: 'Education plays an important role in personality development' },
      { text: 'સાંસ્કૃતિક વિવિધતા આપણા સમાજને સમૃદ્ધ બનાવે છે', difficulty: 'advanced', phonetic: 'Sanskrutika vaividhyateyu namma samaj-ne samruddh banave che', translation: 'Cultural diversity enriches our society' },
      { text: 'સુસ્થિર અભિવૃદ્ધિગ૆ અંતરરાષ્ટ્રીય સહયોગ અગત્ય', difficulty: 'advanced', phonetic: 'Susthira abhivruddhige antarashtriya sahayoga agatya', translation: 'International cooperation is necessary for sustainable development' }
    ]
  },
  {
    code: 'hi',
    label: 'Hindi',
    azureSupported: true,
    sentences: [
      { text: 'नमस्ते, आप कैसे हैं?', difficulty: 'beginner', phonetic: 'Namaste, aap kaise hain?', translation: 'Hello, how are you?' },
      { text: 'मैं हिंदी भाषा सीख रहा हूँ', difficulty: 'beginner', phonetic: 'Main hindi bhasha seekh raha hun', translation: 'I am learning Hindi' },
      { text: 'आज मौसम बहुत अच्छा है', difficulty: 'intermediate', phonetic: 'Aaj mausam bahut accha hai', translation: 'Today the weather is very good' },
      { text: 'हम रोज़ कुछ न कुछ नया सीखते हैं', difficulty: 'intermediate', phonetic: 'Hum roz kuch na kuch naya seekhte hain', translation: 'We learn something new every day' },
      { text: 'प्रौद्योगिकी ने हमारे जीवन को बदल दिया है', difficulty: 'intermediate', phonetic: 'Praudyogiki ne hamare jivan ko badal diya hai', translation: 'Technology has changed our lives' },
      { text: 'शिक्षा व्यक्तित्व विकास में महत्वपूर्ण भूमिका निभाती है', difficulty: 'advanced', phonetic: 'Shiksha vyaktitva vikas mein mahattvapurna bhumika nibhati hai', translation: 'Education plays an important role in personality development' },
      { text: 'सांस्कृतिक विविधता हमारे समाज को समृद्ध बनाती है', difficulty: 'advanced', phonetic: 'Sanskritik vividhata hamare samaj ko samriddh banati hai', translation: 'Cultural diversity enriches our society' },
      { text: 'सतत विकास के लिए अंतर्राष्ट्रीय सहयोग आवश्यक है', difficulty: 'advanced', phonetic: 'Satat vikas ke liye antarrashtriya sahyog aavashyak hai', translation: 'International cooperation is essential for sustainable development' }
    ]
  },
  {
    code: 'id',
    label: 'Indonesian',
    azureSupported: true,
    sentences: [
      { text: 'Halo, apa kabar hari ini?', difficulty: 'beginner', translation: 'Hello, how are you today?' },
      { text: 'Saya suka membaca buku yang menarik', difficulty: 'beginner', translation: 'I like reading interesting books' },
      { text: 'Cuaca hari ini sangat cerah dan indah', difficulty: 'intermediate', translation: 'Today\'s weather is very bright and beautiful' },
      { text: 'Kami belajar sesuatu yang baru setiap hari', difficulty: 'intermediate', translation: 'We learn something new every day' },
      { text: 'Teknologi modern memudahkan kehidupan sehari-hari', difficulty: 'intermediate', translation: 'Modern technology makes daily life easier' },
      { text: 'Pendidikan berperan penting dalam pengembangan karakter', difficulty: 'advanced', translation: 'Education plays an important role in character development' },
      { text: 'Keragaman budaya memperkaya kehidupan masyarakat kita', difficulty: 'advanced', translation: 'Cultural diversity enriches our society\'s life' },
      { text: 'Pembangunan berkelanjutan memerlukan kerjasama internasional', difficulty: 'advanced', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'it',
    label: 'Italian',
    azureSupported: true,
    sentences: [
      { text: 'Ciao, come stai oggi?', difficulty: 'beginner', translation: 'Hello, how are you today?' },
      { text: 'Mi piace leggere libri interessanti', difficulty: 'beginner', translation: 'I like reading interesting books' },
      { text: 'Il tempo è bellissimo e il sole splende', difficulty: 'intermediate', translation: 'The weather is beautiful and the sun is shining' },
      { text: 'Impariamo qualcosa di nuovo ogni giorno', difficulty: 'intermediate', translation: 'We learn something new every day' },
      { text: 'La tecnologia moderna facilita la nostra vita quotidiana', difficulty: 'intermediate', translation: 'Modern technology makes our daily life easier' },
      { text: 'L\'educazione svolge un ruolo fondamentale nello sviluppo personale', difficulty: 'advanced', translation: 'Education plays a fundamental role in personal development' },
      { text: 'La diversità culturale arricchisce notevolmente la nostra società', difficulty: 'advanced', translation: 'Cultural diversity significantly enriches our society' },
      { text: 'Lo sviluppo sostenibile richiede cooperazione internazionale', difficulty: 'advanced', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'ja',
    label: 'Japanese',
    azureSupported: true,
    sentences: [
      { text: 'こんにちは、今日は元気ですか？', difficulty: 'beginner', phonetic: 'Konnichiwa, kyou wa genki desu ka?', translation: 'Hello, are you well today?' },
      { text: '私は日本語を勉強しています', difficulty: 'beginner', phonetic: 'Watashi wa nihongo wo benkyou shite imasu', translation: 'I am studying Japanese' },
      { text: '今日はとても良い天気で暖かいです', difficulty: 'intermediate', phonetic: 'Kyou wa totemo yoi tenki de atatakai desu', translation: 'Today is very good weather and warm' },
      { text: '私たちは毎日新しいことを学んでいます', difficulty: 'intermediate', phonetic: 'Watashitachi wa mainichi atarashii koto wo manande imasu', translation: 'We are learning new things every day' },
      { text: '現代の技術は私たちの生活を便利にしています', difficulty: 'intermediate', phonetic: 'Gendai no gijutsu wa watashitachi no seikatsu wo benri ni shite imasu', translation: 'Modern technology makes our lives convenient' },
      { text: '教育は個人の成長において重要な役割を果たします', difficulty: 'advanced', phonetic: 'Kyouiku wa kojin no seichou ni oite juuyou na yakuwari wo hatashimasu', translation: 'Education plays an important role in personal growth' },
      { text: '文化の多様性は私たちの社会を豊かにします', difficulty: 'advanced', phonetic: 'Bunka no tayousei wa watashitachi no shakai wo yutaka ni shimasu', translation: 'Cultural diversity enriches our society' },
      { text: '持続可能な発展には国際協力が不可欠です', difficulty: 'advanced', phonetic: 'Jizoku kanou na hatten ni wa kokusai kyouryoku ga fukaketsu desu', translation: 'International cooperation is essential for sustainable development' }
    ]
  },
  {
    code: 'kn',
    label: 'Kannada',
    azureSupported: true,
    sentences: [
      { text: 'ನಮಸ್ಕಾರ, ನೀವು ಹೇಗಿದ್ದೀರಿ?', difficulty: 'beginner', phonetic: 'Namaskara, nivu hegiddiri?', translation: 'Hello, how are you?' },
      { text: 'ನಾನು ಕನ್ನಡ ಭಾಷೆ ಕಲಿಯುತ್ತಿದ್ದೇನೆ', difficulty: 'beginner', phonetic: 'Nanu kannada bhashe kaliyuttiddene', translation: 'I am learning Kannada' },
      { text: 'ಇಂದು ಹವಾಮಾನ ಬಹಳ ಚೆನ್ನಾಗಿದೆ', difficulty: 'intermediate', phonetic: 'Indu havamana bahala chennagide', translation: 'Today the weather is very good' },
      { text: 'ನಾವು ಪ್ರತಿದಿನ ಹೊಸದನ್ನು ಕಲಿಯುತ್ತೇವೆ', difficulty: 'intermediate', phonetic: 'Navu pratidina hosadannu kaliyutteve', translation: 'We learn something new every day' },
      { text: 'ಆಧുನಿಕ ಸಾಙ്ಕേತಿಕವಿದ്ಯ ನಮ്ಮുಟ್ಟು ಜೀವಿತಂ ಮಾಱ್ಱಿಮಱಿಚ್ಚು', difficulty: 'intermediate', phonetic: 'Adhunika sanketika vidya nammude jeevitham maattimarichchu', translation: 'Modern technology has changed our lives' },
      { text: 'ವಿದ್ಯಾಭ್ಯಾಸಂ ವ್ಯಕ್ತಿತ್ವ ವಿಕಸನತ്ತೀಲ್ಲಿ ಪ್ರಧಾನ ಪಾತ್ರ ವಹಿಸುತ್ತದೆ', difficulty: 'advanced', phonetic: 'Vidyabhyasam vyaktithva vikasanathil pradhana pank vahikkunnu', translation: 'Education plays a major role in personality development' },
      { text: 'ಸಾಂಸ್ಕಾರಿಕ ವೈವಿಧ್ಯಂ ನಮ്ಮುಟ್ಟು ಸಮೂಹತ್ತು ಸಮೃದ್ಧಗೊಳಿಸುತ್ತದೆ', difficulty: 'advanced', phonetic: 'Samskaarika vaividhyam nammude samuhathe sampannamaakkunnu', translation: 'Cultural diversity enriches our society' },
      { text: 'ಸುಸ್ಥಿರ ಅಭಿವೃದ್ಧಿಗೆ ಅಂತರರಾಷ್ಟ್ರೀಯ ಸಹಯೋಗ ಅಗತ್ಯ', difficulty: 'advanced', phonetic: 'Susthira abhivruddhige antarashtriya sahayoga agatya', translation: 'International cooperation is necessary for sustainable development' }
    ]
  },
  {
    code: 'ko',
    label: 'Korean',
    azureSupported: true,
    sentences: [
      { text: '안녕하세요, 오늘 어떻게 지내세요?', difficulty: 'beginner', phonetic: 'Annyeonghaseyo, oneul eotteoke jinaeseyo?', translation: 'Hello, how are you doing today?' },
      { text: '저는 한국어를 배우고 있습니다', difficulty: 'beginner', phonetic: 'Jeoneun hangugeoreul baeugo isseumnida', translation: 'I am learning Korean' },
      { text: '오늘 날씨가 정말 좋고 따뜻합니다', difficulty: 'intermediate', phonetic: 'Oneul nalssiga jeongmal joko ttatteuthamnida', translation: 'Today the weather is really nice and warm' },
      { text: '우리는 매일 새로운 것을 배웁니다', difficulty: 'intermediate', phonetic: 'Urineun maeil saeroun geoseul baeumnida', translation: 'We learn new things every day' },
      { text: '현대 기술은 우리의 일상생활을 편리하게 만들었습니다', difficulty: 'intermediate', phonetic: 'Hyeondae gisureun uriui ilsangsaenghwareul pyeonrihage mandeureosseumnida', translation: 'Modern technology has made our daily lives convenient' },
      { text: '교육은 개인의 성장에 중요한 역할을 합니다', difficulty: 'advanced', phonetic: 'Gyoyugeun gaeinui seongjange jungyohan yeokareul hamnida', translation: 'Education plays an important role in personal growth' },
      { text: '문화의 다양성은 우리 사회를 풍요롭게 만듭니다', difficulty: 'advanced', phonetic: 'Munhwaui dayangseoneun uri sahoereul pungyoropge mandeubnida', translation: 'Cultural diversity makes our society rich' },
      { text: '지속 가능한 발전을 위해서는 국제 협력이 필수적입니다', difficulty: 'advanced', phonetic: 'Jisok ganeunghan baljeonreul wihaeseo-neun gukje hyeobyeogi pilsujeogimnida', translation: 'International cooperation is essential for sustainable development' }
    ]
  },
  {
    code: 'ml',
    label: 'Malayalam',
    azureSupported: true,
    sentences: [
      { text: 'നമസ്കാരം, നിങ്ങൾ എങ്ങനെയുണ്ട്?', difficulty: 'beginner', phonetic: 'Namaskaram, ningal enganeyan?', translation: 'Hello, how are you?' },
      { text: 'ഞാൻ മലയാളം പഠിക്കുകയാണ്', difficulty: 'beginner', phonetic: 'Njan malayalam padikkukayaan', translation: 'I am learning Malayalam' },
      { text: 'ഇന്ന് കാലാവസ്ഥ വളരെ നല്ലതാണ്', difficulty: 'intermediate', phonetic: 'Innu kaalavasha valare nallathaann', translation: 'Today the weather is very good' },
      { text: 'ഞങ്ങൾ എല്ലാ ദിവസവും പുതിയ കാര്യങ്ങൾ പഠിക്കുന്നു', difficulty: 'intermediate', phonetic: 'Ningal ella divasavum puthiya kaaryangal padikkunnu', translation: 'We learn new things every day' },
      { text: 'ആധുനിക സാങ്കേതികവിദ്യ നമ്മുടെ ജീവിതം മാറ്റിമറിച്ചു', difficulty: 'intermediate', phonetic: 'Adhunika sanketika vidya nammude jeevitham maattimarichchu', translation: 'Modern technology has changed our lives' },
      { text: 'വിദ്യാഭ്യാസം വ്യക്തിത്വ വികസനത്തിൽ പ്രധാന പാത്ര വഹിസ്തുംദി', difficulty: 'advanced', phonetic: 'Vidyabhyasam vyaktithva vikasanathil pradhana pank vahikkunnu', translation: 'Education plays a major role in personality development' },
      { text: 'സാംസ്കാരിക വൈവിധ്യം നമ്മുടെ സമൂഹത്തെ സമ്പന്നമാക്കുന്നു', difficulty: 'advanced', phonetic: 'Samskaarika vaividhyam nammude samuhathe sampannamaakkunnu', translation: 'Cultural diversity enriches our society' },
      { text: 'സുസ്ഥിര വികസനത്തിന് അന്താരാഷ്ട്ര സഹകരണം ആവശ്യമാണ്', difficulty: 'advanced', phonetic: 'Susthira vikasanathin antaraashtra sahakaranam aavashyamaann', translation: 'International cooperation is necessary for sustainable development' }
    ]
  },
  {
    code: 'mr',
    label: 'Marathi',
    azureSupported: true,
    sentences: [
      { text: 'नमस्कार, तुम्ही कसे आहात?', difficulty: 'beginner', phonetic: 'Namaskar, tumhi kase ahat?', translation: 'Hello, how are you?' },
      { text: 'मी मराठी भाषा शिकत आहे', difficulty: 'beginner', phonetic: 'Mi marathi bhasha shikat aahe', translation: 'I am learning Marathi' },
      { text: 'आज हवामान खूप छान आहे', difficulty: 'intermediate', phonetic: 'Aaj havaman khup chhan aahe', translation: 'Today the weather is very nice' },
      { text: 'आम्ही दररोज काहीतरी नवीन शिकतो', difficulty: 'intermediate', phonetic: 'Amhi darrroj kahitari naveen shikto', translation: 'We learn something new every day' },
      { text: 'आधुनिक तंत्रज्ञानाने आमचे जीवन बदलले आहे', difficulty: 'intermediate', phonetic: 'Adhunik tantragnyanaane amche jeevan badale aahe', translation: 'Modern technology has changed our lives' },
      { text: 'शिक्षण हे व्यक्तिमत्व विकासात महत्त्वाची भूमिका बजावते', difficulty: 'advanced', phonetic: 'Shikshan he vyaktimatva vikasaat mahattvachi bhumika bajavte', translation: 'Education plays an important role in personality development' },
      { text: 'सांस्कृतिक विविधता आमच्या समाजाला समृद्ध करते', difficulty: 'advanced', phonetic: 'Sanskrutik vividhata amchya samajala samruddh karte', translation: 'Cultural diversity enriches our society' },
      { text: 'शाश्वत विकासासाठी आंतरराष्ट्रीय सहकार्य आवश्यक आहे', difficulty: 'advanced', phonetic: 'Shashvat vikasasathi antarrashtriy sahakary aavashyak aahe', translation: 'International cooperation is necessary for sustainable development' }
    ]
  },
  {
    code: 'pl',
    label: 'Polish',
    azureSupported: true,
    sentences: [
      { text: 'Cześć, jak się masz dzisiaj?', difficulty: 'beginner', translation: 'Hello, how are you today?' },
      { text: 'Lubię czytać interesujące książki', difficulty: 'beginner', translation: 'I like reading interesting books' },
      { text: 'Dzisiaj pogoda jest piękna i słoneczna', difficulty: 'intermediate', translation: 'Today the weather is beautiful and sunny' },
      { text: 'Codziennie uczymy się czegoś nowego', difficulty: 'intermediate', translation: 'We learn something new every day' },
      { text: 'Nowoczesna technologia ułatwia nasze codzienne życie', difficulty: 'intermediate', translation: 'Modern technology makes our daily life easier' },
      { text: 'Edukacja odgrywa kluczową rolę w rozwoju osobistym', difficulty: 'advanced', translation: 'Education plays a key role in personal development' },
      { text: 'Różnorodność kulturowa znacznie wzbogaca nasze społeczeństwo', difficulty: 'advanced', translation: 'Cultural diversity significantly enriches our society' },
      { text: 'Zrównoważony rozwój wymaga międzynarodowej współpracy', difficulty: 'advanced', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'pt',
    label: 'Portuguese',
    azureSupported: true,
    sentences: [
      { text: 'Olá, como você está hoje?', difficulty: 'beginner', translation: 'Hello, how are you today?' },
      { text: 'Eu gosto de ler livros interessantes', difficulty: 'beginner', translation: 'I like reading interesting books' },
      { text: 'Hoje o tempo está lindo e ensolarado', difficulty: 'intermediate', translation: 'Today the weather is beautiful and sunny' },
      { text: 'Nós aprendemos algo novo todos os dias', difficulty: 'intermediate', translation: 'We learn something new every day' },
      { text: 'A tecnologia moderna facilita nossa vida cotidiana', difficulty: 'intermediate', translation: 'Modern technology makes our daily life easier' },
      { text: 'A educação desempenha um papel fundamental no desenvolvimento pessoal', difficulty: 'advanced', translation: 'Education plays a fundamental role in personal development' },
      { text: 'A diversidade cultural enriquece significativamente nossa sociedade', difficulty: 'advanced', translation: 'Cultural diversity significantly enriches our society' },
      { text: 'O desenvolvimento sustentável requer cooperação internacional', difficulty: 'advanced', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'ru',
    label: 'Russian',
    azureSupported: true,
    sentences: [
      { text: 'Привет, как дела сегодня?', difficulty: 'beginner', phonetic: 'Privet, kak dela segodnya?', translation: 'Hello, how are things today?' },
      { text: 'Я изучаю русский язык', difficulty: 'beginner', phonetic: 'Ya izuchayu russkiy yazyk', translation: 'I am studying Russian' },
      { text: 'Сегодня очень хорошая и солнечная погода', difficulty: 'intermediate', phonetic: 'Segodnya ochen khoroshaya i solnechnaya pogoda', translation: 'Today the weather is very good and sunny' },
      { text: 'Мы каждый день изучаем что-то новое', difficulty: 'intermediate', phonetic: 'My kazhdyy den izuchaem chto-to novoye', translation: 'We learn something new every day' },
      { text: 'Современные технологии облегчают нашу повседневную жизнь', difficulty: 'intermediate', phonetic: 'Sovremennye tekhnologii oblegchayut nashu povsednevnuyu zhizn', translation: 'Modern technologies make our daily life easier' },
      { text: 'Образование играет ключевую роль в личностном развитии', difficulty: 'advanced', phonetic: 'Obrazovaniye igrayet klyuchevuyu rol v lichnostnom razvitii', translation: 'Education plays a key role in personal development' },
      { text: 'Культурное разнообразие значительно обогащает наше общество', difficulty: 'advanced', phonetic: 'Kulturnoye raznoobrazie znachitelno obogashchaet nashe obshchestvo', translation: 'Cultural diversity significantly enriches our society' },
      { text: 'Устойчивое развитие требует международного сотрудничества', difficulty: 'advanced', phonetic: 'Ustoychivoye razvitiye trebuyet mezhdunarodnogo sotrudnichestva', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'es',
    label: 'Spanish',
    azureSupported: true,
    sentences: [
      { text: 'Hola, ¿cómo estás hoy?', difficulty: 'beginner', translation: 'Hello, how are you today?' },
      { text: 'Me gusta leer libros interesantes', difficulty: 'beginner', translation: 'I like reading interesting books' },
      { text: 'Hoy el tiempo está hermoso y soleado', difficulty: 'intermediate', translation: 'Today the weather is beautiful and sunny' },
      { text: 'Aprendemos algo nuevo todos los días', difficulty: 'intermediate', translation: 'We learn something new every day' },
      { text: 'La tecnología moderna facilita nuestra vida cotidiana', difficulty: 'intermediate', translation: 'Modern technology makes our daily life easier' },
      { text: 'La educación desempeña un papel fundamental en el desarrollo personal', difficulty: 'advanced', translation: 'Education plays a fundamental role in personal development' },
      { text: 'La diversidad cultural enriquece significativamente nuestra sociedad', difficulty: 'advanced', translation: 'Cultural diversity significantly enriches our society' },
      { text: 'El desarrollo sostenible requiere cooperación internacional', difficulty: 'advanced', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'sw',
    label: 'Swahili',
    azureSupported: true,
    sentences: [
      { text: 'Hujambo, unahali gani leo?', difficulty: 'beginner', translation: 'Hello, how are you today?' },
      { text: 'Ninapenda kusoma vitabu vya kuvutia', difficulty: 'beginner', translation: 'I like reading interesting books' },
      { text: 'Leo hali ya hewa ni nzuri na ina jua', difficulty: 'intermediate', translation: 'Today the weather is good and sunny' },
      { text: 'Tunajifunza jambo jipya kila siku', difficulty: 'intermediate', translation: 'We learn something new every day' },
      { text: 'Teknolojia ya kisasa inarahisisha maisha yetu ya kila siku', difficulty: 'intermediate', translation: 'Modern technology makes our daily life easier' },
      { text: 'Elimu ina jukumu muhimu katika maendeleo ya kibinafsi', difficulty: 'advanced', translation: 'Education plays an important role in personal development' },
      { text: 'Utofauti wa kitamaduni unaitajirisha sana jamii yetu', difficulty: 'advanced', translation: 'Cultural diversity greatly enriches our society' },
      { text: 'Maendeleo endelevu yanahitaji ushirikiano wa kimataifa', difficulty: 'advanced', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'ta',
    label: 'Tamil',
    azureSupported: true,
    sentences: [
      { text: 'வணக்கம், நீங்கள் எப்படி இருக்கிறீர்கள்?', difficulty: 'beginner', phonetic: 'Vanakkam, neengal eppadi irukkireergal?', translation: 'Hello, how are you?' },
      { text: 'நான் தமிழ் மொழி கற்று கொண்டிருக்கிறேன்', difficulty: 'beginner', phonetic: 'Naan tamil mozhi katru kondirukiren', translation: 'I am learning Tamil' },
      { text: 'இன்று வானிலை மிக அழகாக இருக்கிறது', difficulty: 'intermediate', phonetic: 'Indru vaanilai miga azhagaaga irukkiradhu', translation: 'Today the weather is very beautiful' },
      { text: 'நாங்கள் தினமும் புதிய விஷயங்களைக் கற்றுக்கொள்கிறோம்', difficulty: 'intermediate', phonetic: 'Naangal dinамum pudhiya vishayangalai katrukolgiroam', translation: 'We learn new things every day' },
      { text: 'நவீன தொழில்நுட்பம் நமது அன்றாட வாழ்க்கையை எளிதாக்கியுள்ளது', difficulty: 'intermediate', phonetic: 'Navina thozhilnutpam namadhu anraada vaazhkkaiyai elithaakkiyulladhu', translation: 'Modern technology has made our daily life easier' },
      { text: 'கல்வி தனிநபர் வளர்ச்சியில் முக்கிய பங்கு வகிக்கிறது', difficulty: 'advanced', phonetic: 'Kalvi thaninabar valarchchiyil mukkiya pangu vakikkiradhu', translation: 'Education plays an important role in personal development' },
      { text: 'கலாச்சார பன்முகத்தன்மை நமது சமுதாயத்தை செழுமைப்படுத்துகிறது', difficulty: 'advanced', phonetic: 'Kalaachaara panmugathanmai namadhu samudhaayathai sezhuma ipaduthukkiradhu', translation: 'Cultural diversity enriches our society' },
      { text: 'நிலையான வளர்ச்சிக்கு சர்வதேச ஒத்துழைப்பு தேவை', difficulty: 'advanced', phonetic: 'Nilaiyaana valarchchikku sarvadesa othuzhaipu thevai', translation: 'International cooperation is needed for sustainable development' }
    ]
  },
  {
    code: 'te',
    label: 'Telugu',
    azureSupported: true,
    sentences: [
      { text: 'నమస్కారం, మీరు ఎలా ఉన్నారు?', difficulty: 'beginner', phonetic: 'Namaskaram, meeru ela unnaru?', translation: 'Hello, how are you?' },
      { text: 'నేను తెలుగు భాష నేర్చుకుంటున్నాను', difficulty: 'beginner', phonetic: 'Nenu telugu bhasha nerchukunnu', translation: 'I am learning Telugu' },
      { text: 'ఈరోజు వాతావరణం చాలా బాగుంది', difficulty: 'intermediate', phonetic: 'Eeroju vaataavravam chaala baagundhh', translation: 'Today the weather is very good' },
      { text: 'మేము ప్రతిరోజూ కొత్త విషయాలు నేర్చుకుంటున్నాము', difficulty: 'intermediate', phonetic: 'Memu pratiroju kotha vishayalu nerchukuntunaamu', translation: 'We learn new things every day' },
      { text: 'ఆధునిక సాంకേతికత మన దైనందిన జీవితాన్ని సులభతరం చేసింది', difficulty: 'intermediate', phonetic: 'Aadhunika saanketikatha mana dainandina jeevitaanni sulabhataram chesindhi', translation: 'Modern technology has made our daily life easier' },
      { text: 'వ్యక്తిత్వ అభివృద్ధిలో విద്య ముఖ్యమైన పాత్ర వహిస్తుంది', difficulty: 'advanced', phonetic: 'Vyaktithva abhivruddhilo vidya mukhyamaina paatra vahistuindhi', translation: 'Education plays an important role in personality development' },
      { text: 'సాంస്కൃతిక వైవిధ్యం మన సమాజాన్ని సమృద్ధిగా చేస్తುంది', difficulty: 'advanced', phonetic: 'Sanskrutika vaividhyam mana samaajaanni samruddhigaa chestundhi', translation: 'Cultural diversity enriches our society' },
      { text: 'స్థిరమైన అభివృద్ధికి అంతర్జాతీయ సహకారం అవసరం', difficulty: 'advanced', phonetic: 'Sthiramai abhivruddhiki antarjaateeya sahakaaram avasaram', translation: 'International cooperation is necessary for sustainable development' }
    ]
  },
  {
    code: 'th',
    label: 'Thai',
    azureSupported: true,
    sentences: [
      { text: 'สวัสดี คุณเป็นอย่างไรบ้างวันนี้?', difficulty: 'beginner', phonetic: 'Sawasdee, khun pen yaang rai baang wan nii?', translation: 'Hello, how are you today?' },
      { text: 'ฉันชอบอ่านหนังสือที่น่าสนใจ', difficulty: 'beginner', phonetic: 'Chan choop aan nang suu thii naa son jai', translation: 'I like reading interesting books' },
      { text: 'วันนี้อากาศดีมากและแสงแดดสดใส', difficulty: 'intermediate', phonetic: 'Wan nii aa gaas dii maak lae saeng daed sod sai', translation: 'Today the weather is very good and sunny' },
      { text: 'เราเรียนรู้สิ่งใหม่ ๆ ทุกวัน', difficulty: 'intermediate', phonetic: 'Rao riian ruu sing mai mai thuk wan', translation: 'We learn new things every day' },
      { text: 'เทคโนโลยีสมัยใหม่ทำให้ชีวิตประจำวันของเราง่ายขึ้น', difficulty: 'intermediate', phonetic: 'Thek noo loo jii sa mai mai tham hai chii wit pra jam wan khaawng rao ngaai kheun', translation: 'Modern technology makes our daily life easier' },
      { text: 'การศึกษามีบทบาทสำคัญในการพัฒนาบุคลิกภาพ', difficulty: 'advanced', phonetic: 'Gaan shuek saa mii bot baat sam khan nai gaan phat tha naa buk ka lik ka phaap', translation: 'Education plays an important role in personality development' },
      { text: 'ความหลากหลายทางวัฒนธรรมทำให้สังคมของเราอุดมสมบูรณ์', difficulty: 'advanced', phonetic: 'Khwaam laak laai thaang wat tha na tham tham hai sang khom khaawng rao u dom som buun', translation: 'Cultural diversity makes our society prosperous' },
      { text: 'การพัฒนาอย่างยั่งยืนต้องการความร่วมมือระหว่างประเทศ', difficulty: 'advanced', phonetic: 'Gaan phat tha naa yaang yang yuen tawng gaan khwaam ruaam muu ra waang pra thees', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'tr',
    label: 'Turkish',
    azureSupported: true,
    sentences: [
      { text: 'Merhaba, bugün nasılsınız?', difficulty: 'beginner', translation: 'Hello, how are you today?' },
      { text: 'İlginç kitaplar okumayı seviyorum', difficulty: 'beginner', translation: 'I like reading interesting books' },
      { text: 'Bugün hava çok güzel ve güneşli', difficulty: 'intermediate', translation: 'Today the weather is very beautiful and sunny' },
      { text: 'Her gün yeni bir şeyler öğreniyoruz', difficulty: 'intermediate', translation: 'We learn new things every day' },
      { text: 'Modern teknoloji günlük hayatımızı kolaylaştırıyor', difficulty: 'intermediate', translation: 'Modern technology makes our daily life easier' },
      { text: 'Eğitim kişisel gelişimde önemli bir rol oynuyor', difficulty: 'advanced', translation: 'Education plays an important role in personal development' },
      { text: 'Kültürel çeşitlilik toplumumuzu önemli ölçüde zenginleştiriyor', difficulty: 'advanced', translation: 'Cultural diversity significantly enriches our society' },
      { text: 'Sürdürülebilir kalkınma uluslararası işbirliği gerektiriyor', difficulty: 'advanced', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'uk',
    label: 'Ukrainian',
    azureSupported: true,
    sentences: [
      { text: 'Привіт, як справи сьогодні?', difficulty: 'beginner', phonetic: 'Pryvit, yak spravy soodni?', translation: 'Hello, how are things today?' },
      { text: 'Я вивчаю українську мову', difficulty: 'beginner', phonetic: 'Ya vyvchaju ukrajinsku movu', translation: 'I am studying Ukrainian' },
      { text: 'Сьогодні дуже гарна і сонячна погода', difficulty: 'intermediate', phonetic: 'Sohodni duzhe harna i sonyachna pohoda', translation: 'Today the weather is very good and sunny' },
      { text: 'Ми щодня вивчаємо щось нове', difficulty: 'intermediate', phonetic: 'My shchdnya vyvchajemo shchos nove', translation: 'We learn something new every day' },
      { text: 'Сучасні технології полегшують наше повсякденне життя', difficulty: 'intermediate', phonetic: 'Suchasni tekhnolohiji polehshujut nashe povsyakdenne zhyttya', translation: 'Modern technologies make our daily life easier' },
      { text: 'Освіта відіграє ключову роль у особистому розвитку', difficulty: 'advanced', phonetic: 'Osvita vidihraje klyuchovu rol u osobystomu rozvytku', translation: 'Education plays a key role in personal development' },
      { text: 'Культурне різноманіття значно збагачує наше суспільство', difficulty: 'advanced', phonetic: 'Kulturne riznomanittya znachno zbahachuje nashe suspilstvo', translation: 'Cultural diversity significantly enriches our society' },
      { text: 'Сталий розвиток потребує міжнародного співробітництва', difficulty: 'advanced', phonetic: 'Stalyj rozvytok potrebuje mizhnarodnogo spivrobitnytstva', translation: 'Sustainable development requires international cooperation' }
    ]
  },
  {
    code: 'ur',
    label: 'Urdu',
    azureSupported: true,
    sentences: [
      { text: 'سلام، آپ آج کیسے ہیں؟', difficulty: 'beginner', phonetic: 'Salaam, aap aaj kaise hain?', translation: 'Hello, how are you today?' },
      { text: 'میں اردو زبان سیکھ رہا ہوں', difficulty: 'beginner', phonetic: 'Main urdu zaban seekh raha hun', translation: 'I am learning Urdu' },
      { text: 'آج موسم بہت اچھا اور دھوپ والا ہے', difficulty: 'intermediate', phonetic: 'Aaj mausam bahut accha aur dhoop wala hai', translation: 'Today the weather is very good and sunny' },
      { text: 'ہم ہر روز کچھ نیا سیکھتے ہیں', difficulty: 'intermediate', phonetic: 'Hum har roz kuch naya seekhte hain', translation: 'We learn something new every day' },
      { text: 'جدید ٹیکنالوجی ہماری روزمرہ زندگی آسان بناتی ہے', difficulty: 'intermediate', phonetic: 'Jadeed technology hamari rozmarra zindagi aasan banati hai', translation: 'Modern technology makes our daily life easier' },
      { text: 'تعلیم شخصی ترقی میں اہم کردار ادا کرتی ہے', difficulty: 'advanced', phonetic: 'Taleem shakhsi taraqqi mein aham kirdar ada karti hai', translation: 'Education plays an important role in personal development' },
      { text: 'ثقافتی تنوع ہمارے معاشرے کو نمایاں طور پر بہتر بناتا ہے', difficulty: 'advanced', phonetic: 'Saqafati tanawu hamare muashre ko numazan tor par behtar banata hai', translation: 'Cultural diversity significantly improves our society' },
      { text: 'پائیدار ترقی کے لیے بین الاقوامی تعاون ضروری ہے', difficulty: 'advanced', phonetic: 'Payidar taraqqi ke liye bain ul aqwami taawun zaroori hai', translation: 'International cooperation is necessary for sustainable development' }
    ]
  },
  {
    code: 'vi',
    label: 'Vietnamese',
    azureSupported: true,
    sentences: [
      { text: 'Xin chào, hôm nay bạn khỏe không?', difficulty: 'beginner', translation: 'Hello, how are you today?' },
      { text: 'Tôi thích đọc những cuốn sách thú vị', difficulty: 'beginner', translation: 'I like reading interesting books' },
      { text: 'Hôm nay thời tiết rất đẹp và có nắng', difficulty: 'intermediate', translation: 'Today the weather is very beautiful and sunny' },
      { text: 'Chúng ta học được điều gì đó mới mỗi ngày', difficulty: 'intermediate', translation: 'We learn something new every day' },
      { text: 'Công nghệ hiện đại làm cho cuộc sống hàng ngày dễ dàng hơn', difficulty: 'intermediate', translation: 'Modern technology makes daily life easier' },
      { text: 'Giáo dục đóng vai trò quan trọng trong phát triển cá nhân', difficulty: 'advanced', translation: 'Education plays an important role in personal development' },
      { text: 'Sự đa dạng văn hóa làm phong phú đáng kể xã hội của chúng ta', difficulty: 'advanced', translation: 'Cultural diversity significantly enriches our society' },
      { text: 'Phát triển bền vững đòi hỏi sự hợp tác quốc tế', difficulty: 'advanced', translation: 'Sustainable development requires international cooperation' }
    ]
  }
];

// Azure Speech Service locale mappings
export const AZURE_LOCALE_MAPPING: Record<string, string> = {
  'ar': 'ar-SA',
  'zh-CN': 'zh-CN',
  'nl': 'nl-NL',
  'en': 'en-US',
  'fr': 'fr-FR',
  'de': 'de-DE',
  'gu': 'gu-IN',
  'hi': 'hi-IN',
  'id': 'id-ID',
  'it': 'it-IT',
  'ja': 'ja-JP',
  'kn': 'kn-IN',
  'ko': 'ko-KR',
  'ml': 'ml-IN',
  'mr': 'mr-IN',
  'pl': 'pl-PL',
  'pt': 'pt-BR',
  'ru': 'ru-RU',
  'es': 'es-ES',
  'sw': 'sw-KE',
  'ta': 'ta-IN',
  'te': 'te-IN',
  'th': 'th-TH',
  'tr': 'tr-TR',
  'uk': 'uk-UA',
  'ur': 'ur-IN',
  'vi': 'vi-VN'
}; 