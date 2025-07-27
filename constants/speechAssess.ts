export interface SpeechTestSentence {
  text: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  phonetic?: string; // Pronunciation guide for all languages
  demoAudio?: string; // Normal speed demo audio ID
  demoTurtleAudio?: string; // Slow speed demo audio ID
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
      { text: 'مرحبا كيف حالك اليوم؟', difficulty: 'beginner', phonetic: 'Marhaban kayf halak alyawm?' },
      { text: 'أنا أحب القراءة والكتابة كثيراً', difficulty: 'beginner', phonetic: 'Ana uhibb alqira\'a wal kitaba kathiran' },
      { text: 'الطقس جميل والشمس مشرقة في السماء الزرقاء', difficulty: 'intermediate', phonetic: 'Altaqs jamil walshams mushriqa fi alsama\' alzarqa\'' },
      { text: 'نحن نتعلم اللغة العربية بجد واجتهاد', difficulty: 'intermediate', phonetic: 'Nahnu nata\'allam allugha al\'arabiyya bijiddin waijtihad' },
      { text: 'التكنولوجيا الحديثة تساعدنا في حياتنا اليومية', difficulty: 'intermediate', phonetic: 'Altiknulujiya alhaditha tusa\'iduna fi hayatina alyawmiyya' },
      { text: 'المعرفة والعلم هما أساس التقدم والحضارة', difficulty: 'advanced', phonetic: 'Alma\'rifa wal\'ilm huma asas altaqaddum walhazara' },
      { text: 'يجب أن نحترم الثقافات المختلفة ونتعلم منها', difficulty: 'advanced', phonetic: 'Yajib an nahtarim althaqafat almukhtalifa wanatalam minha' },
      { text: 'الفن والأدب يعبران عن روح الشعوب وتاريخها العريق', difficulty: 'advanced', phonetic: 'Alfann wal\'adab yu\'abbiran \'an ruh alshu\'ub watarikhiha al\'ariq' },
      { text: 'السلام والأمان أهم ما يحتاجه الإنسان', difficulty: 'intermediate', phonetic: 'Alsalam wal\'aman ahamm ma yahtajuhu al\'insan' },
      { text: 'الصداقة الحقيقية كنز لا يقدر بثمن', difficulty: 'advanced', phonetic: 'Alsadaqa alhaqiqiyya kanz la yuqaddar bithamn' }
    ]
  },
  {
    code: 'bn',
    label: 'Bengali',
    azureSupported: true,
    sentences: [
      { text: 'আমি বাংলা ভাষা শিখছি', difficulty: 'beginner', phonetic: 'Ami bangla bhasha shikhchi'},
      { text: 'আজ আবহাওয়া খুব সুন্দর', difficulty: 'beginner', phonetic: 'Aj abahawa khub shundor'},
      { text: 'আমরা প্রতিদিন নতুন কিছু শিখি', difficulty: 'intermediate', phonetic: 'Amra protidin notun kichu shikhi'},
      { text: 'বাংলাদেশের সংস্কৃতি খুবই সমৃদ্ধ', difficulty: 'intermediate', phonetic: 'Bangladesher shongshriti khuboi shomriddho'},
      { text: 'শিক্ষা মানুষের জীবনে অত্যন্ত গুরুত্বপূর্ণ', difficulty: 'intermediate', phonetic: 'Shikkha manusher jibone ottyonto gurutbopurno'},
      { text: 'প্রযুক্তি আমাদের জীবনযাত্রার মান উন্নত করেছে', difficulty: 'advanced', phonetic: 'Projukti amader jibonjatraar man unnoto koreche'},
      { text: 'সাহিত্য ও কলা মানব সভ্যতার অমূল্য সম্পদ', difficulty: 'advanced', phonetic: 'Shahitto o kola manob shobhotar omulyo shompod'},
      { text: 'বিশ্বায়নের যুগে আন্তর্জাতিক সহযোগিতা অপরিহার্য', difficulty: 'advanced', phonetic: 'Bishwayoner juge antarjatik sohojogita oporoharjo'},
      { text: 'পরিবার হলো আমাদের প্রথম শিক্ষালয়', difficulty: 'intermediate', phonetic: 'Poribar holo amader prothom shikkhaloy'},
      { text: 'ভালোবাসা এবং সহানুভূতি মানবতার মূল ভিত্তি', difficulty: 'advanced', phonetic: 'Bhalobasha ebong shohanubhuti manobatar mul bhitti'}
    ]
  },
  {
    code: 'zh-CN',
    label: 'Chinese',
    azureSupported: true,
    sentences: [
      { text: '你好，很高兴见到你', difficulty: 'beginner', phonetic: 'Nǐ hǎo, hěn gāoxìng jiàn dào nǐ'},
      { text: '今天天气很好，阳光明媚', difficulty: 'beginner', phonetic: 'Jīntiān tiānqì hěn hǎo, yángguāng míngmèi'},
      { text: '我每天都在学习新的知识', difficulty: 'intermediate', phonetic: 'Wǒ měitiān dōu zài xuéxí xīn de zhīshi'},
      { text: '中国的历史文化源远流长', difficulty: 'intermediate', phonetic: 'Zhōngguó de lìshǐ wénhuà yuányuǎn liúcháng'},
      { text: '科学技术的发展改变了我们的生活方式', difficulty: 'intermediate', phonetic: 'Kēxué jìshù de fāzhǎn gǎibiàn le wǒmen de shēnghuó fāngshì'},
      { text: '教育是促进社会进步的重要力量', difficulty: 'advanced', phonetic: 'Jiàoyù shì cùjìn shèhuì jìnbù de zhòngyào lìliang'},
      { text: '文化交流有助于增进各国人民之间的友谊', difficulty: 'advanced', phonetic: 'Wénhuà jiāoliú yǒuzhù yú zēngjìn gèguó rénmín zhījiān de yǒuyì'},
      { text: '可持续发展是人类面临的重大挑战和机遇', difficulty: 'advanced', phonetic: 'Kě chíxù fāzhǎn shì rénlèi miànlín de zhòngdà tiǎozhàn hé jīyù'},
      { text: '家庭是社会的基本单位', difficulty: 'intermediate', phonetic: 'Jiātíng shì shèhuì de jīběn dānwèi'},
      { text: '诚实守信是做人的基本原则', difficulty: 'advanced', phonetic: 'Chéngshí shǒuxìn shì zuòrén de jīběn yuánzé'}
    ]
  },
  {
    code: 'nl',
    label: 'Dutch',
    azureSupported: true,
    sentences: [
      { text: 'Hallo, hoe gaat het met je vandaag?', difficulty: 'beginner', phonetic: 'HAH-loh, hoo khaht het met yə vahn-DAHKH?' },
      { text: 'Ik hou van lezen en schrijven', difficulty: 'beginner', phonetic: 'ik HOW vahn LEH-zən ən SKHRIGH-vən' },
      { text: 'Het weer is prachtig en de zon schijnt helder', difficulty: 'intermediate', phonetic: 'het vayr is PRAHKH-təkh ən də zon skhaght HEL-dər' },
      { text: 'Wij leren elke dag nieuwe dingen bij', difficulty: 'intermediate', phonetic: 'vigh LEH-rən EL-kə dahkh NEE-wə DING-ən bigh' },
      { text: 'Technologie heeft ons dagelijks leven veranderd', difficulty: 'intermediate', phonetic: 'tekh-noh-loh-KHEE hayft ons DAH-khə-ləks LEH-vən vər-AHN-dərt' },
      { text: 'Onderwijs speelt een cruciale rol in persoonlijke ontwikkeling', difficulty: 'advanced', phonetic: 'ON-dər-vights spaylt ayn kru-see-AH-lə rol in per-SOHN-lə-kə ont-VIK-ə-ling' },
      { text: 'Culturele diversiteit verrijkt onze samenleving aanzienlijk', difficulty: 'advanced', phonetic: 'kul-tu-REH-lə dee-ver-see-TIGHT vər-RIGHKT ON-zə SAH-mən-leh-ving AHN-seen-lək' },
      { text: 'Duurzame ontwikkeling vereist internationale samenwerking en innovatie', difficulty: 'advanced', phonetic: 'DUHR-sah-mə ont-VIK-ə-ling vər-AYST in-tər-nah-see-oh-NAH-lə SAH-mən-ver-king ən in-noh-VAH-tsee' },
      { text: 'Familie is het fundament van onze samenleving', difficulty: 'intermediate', phonetic: 'fah-MEE-lee is het fun-dah-MENT vahn ON-zə SAH-mən-leh-ving' },
      { text: 'Eerlijkheid en respect zijn belangrijke waarden', difficulty: 'advanced', phonetic: 'AYR-lək-hayt ən res-PEKT zayn bə-LAHNG-ree-kə VAH-dən' }
    ]
  },
  {
    code: 'en',
    label: 'English',
    azureSupported: true,
    sentences: [
      { text: 'My family enjoys watching movies together on Friday nights', difficulty: 'beginner', phonetic: 'maɪ ˈfæməli ɪnˈdʒɔɪz ˈwɑːtʃɪŋ ˈmuːviz təˈɡɛðər ɑːn ˈfraɪdeɪ naɪts' },
      { text: 'She usually shops for fresh vegetables and meat at the grocery store', difficulty: 'beginner', phonetic: 'ʃi ˈjuːʒuəli ʃɑːps fɔːr frɛʃ ˈvɛdʒtəbəlz ænd miːt æt ðə ˈɡroʊsəri stɔːr' },
      { text: 'The bright yellow sun shines warmly on the beautiful garden flowers', difficulty: 'intermediate', phonetic: 'ðə braɪt ˈjɛloʊ sʌn ʃaɪnz ˈwɔːrmli ɑːn ðə ˈbjuːtəfəl ˈɡɑːrdən ˈflaʊərz' },
      { text: 'Children love to play outside when the weather is nice and clear', difficulty: 'intermediate', phonetic: 'ˈtʃɪldrən lʌv tu pleɪ ˈaʊtsaɪd wɛn ðə ˈwɛðər ɪz naɪs ænd klɪr' },
      { text: 'Technology has revolutionized the way we communicate and share information', difficulty: 'intermediate', phonetic: 'tɛkˈnɑːlədʒi hæz ˌrɛvəˈluːʃəˌnaɪzd ðə weɪ wi kəˈmjuːnəˌkeɪt ænd ʃɛr ˌɪnfərˈmeɪʃən' },
      { text: 'Environmental conservation requires collective action and sustainable practices', difficulty: 'advanced', phonetic: 'ɪnˌvaɪrənˈmɛntəl ˌkɑːnsərˈveɪʃən rɪˈkwaɪərz kəˈlɛktɪv ˈækʃən ænd səˈsteɪnəbəl ˈpræktəsəz' },
      { text: 'Innovation and creativity drive economic growth and social progress', difficulty: 'advanced', phonetic: 'ˌɪnəˈveɪʃən ænd ˌkrieɪˈtɪvəti draɪv ˌiːkəˈnɑːmɪk ɡroʊθ ænd ˈsoʊʃəl ˈprɑːɡrəs' },
      { text: 'Globalization has created unprecedented opportunities for cultural exchange', difficulty: 'advanced', phonetic: 'ˌɡloʊbələˈzeɪʃən hæz kriˈeɪtəd ʌnˈprɛsəˌdɛntəd ˌɑːpərˈtuːnətiz fɔːr ˈkʌltʃərəl ɪksˈtʃeɪndʒ' },
      { text: 'Honesty and integrity form the foundation of trust in relationships', difficulty: 'intermediate', phonetic: 'ˈɑːnəsti ænd ɪnˈtɛɡrəti fɔːrm ðə faʊnˈdeɪʃən ʌv trʌst ɪn rɪˈleɪʃənˌʃɪps' },
      { text: 'Critical thinking skills enable us to analyze complex problems effectively', difficulty: 'advanced', phonetic: 'ˈkrɪtɪkəl ˈθɪŋkɪŋ skɪlz ɪˈneɪbəl ʌs tu ˈænəˌlaɪz ˈkɑːmplɛks ˈprɑːbləmz ɪˈfɛktɪvli' }
    ]
  },
  {
    code: 'fr',
    label: 'French',
    azureSupported: true,
    sentences: [
      { text: 'Bonjour, comment allez-vous aujourd\'hui?', difficulty: 'beginner', phonetic: 'bon-ZHOOR, ko-mahn tah-lay VOO oh-zhoor-DWEE' },
      { text: 'J\'aime beaucoup lire des livres intéressants', difficulty: 'beginner', phonetic: 'zhem boh-KOO leer day LEE-vruh an-tay-ray-SAHN' },
      { text: 'Le temps est magnifique et le soleil brille', difficulty: 'intermediate', phonetic: 'luh tahn ay mahn-nee-FEEK ay luh so-LAY BREE-yuh' },
      { text: 'Nous apprenons quelque chose de nouveau chaque jour', difficulty: 'intermediate', phonetic: 'noo zah-pruh-NOHN kel-kuh SHOHZ duh noo-VOH shahk ZHOOR' },
      { text: 'La technologie moderne facilite notre vie quotidienne', difficulty: 'intermediate', phonetic: 'lah tek-no-lo-ZHEE mo-DEHRN fah-see-LEET noh-truh vee ko-tee-dee-EHN' },
      { text: 'L\'éducation joue un rôle fondamental dans le développement personnel', difficulty: 'advanced', phonetic: 'lay-du-kah-see-OHN zhoo uhn rohl fohn-dah-mahn-TAHL dahn luh day-vlo-pmahn per-so-NEHL' },
      { text: 'La diversité culturelle enrichit considérablement notre société', difficulty: 'advanced', phonetic: 'lah dee-vehr-see-TAY kul-tu-REHL ahn-ree-SHEE kon-see-day-rah-bluh-MAHN noh-truh so-see-ay-TAY' },
      { text: 'Le développement durable nécessite une coopération internationale', difficulty: 'advanced', phonetic: 'luh day-vlo-pmahn du-RAHBL nay-say-SEET un ko-o-pay-rah-see-OHN an-tehr-nah-see-o-NAHL' },
      { text: 'La famille représente le pilier de notre société', difficulty: 'intermediate', phonetic: 'lah fah-MEEL ruh-pray-ZAHN luh pee-lee-YAY duh noh-truh so-see-ay-TAY' },
      { text: 'L\'honnêteté et le respect sont des valeurs essentielles', difficulty: 'advanced', phonetic: 'lo-net-TAY ay luh reh-SPEH sohn day va-LUHR eh-sahn-see-EHL' }
    ]
  },
  {
    code: 'de',
    label: 'German',
    azureSupported: true,
    sentences: [
      { text: 'Hallo, wie geht es Ihnen heute?', difficulty: 'beginner', phonetic: 'HAH-loh, vee gayt es EE-nen HOY-tə?'},
      { text: 'Ich lese gerne interessante Bücher', difficulty: 'beginner', phonetic: 'ikh LEH-zə GEHR-nə in-tə-rə-SAHN-tə BÜ-khər'},
      { text: 'Das Wetter ist wunderschön und die Sonne scheint', difficulty: 'intermediate', phonetic: 'das VET-ər ist VUN-dər-shøn unt dee ZO-nə shaynt'},
      { text: 'Wir lernen jeden Tag etwas Neues dazu', difficulty: 'intermediate', phonetic: 'veer LEHR-nən YEH-dən tahk ET-vas NOY-əs dah-TSOO'},
      { text: 'Moderne Technologie erleichtert unser tägliches Leben', difficulty: 'intermediate', phonetic: 'mo-DEHR-nə tekh-no-lo-GEE ər-LAYKH-tət UN-zər TAHK-li-khəs LEH-bən'},
      { text: 'Bildung spielt eine entscheidende Rolle in der persönlichen Entwicklung', difficulty: 'advanced', phonetic: 'BIL-dung shpeelt AY-nə ent-SHAY-dən-də RO-lə in dər pər-ZØHN-li-khən ent-VIK-lung'},
      { text: 'Kulturelle Vielfalt bereichert unsere Gesellschaft erheblich', difficulty: 'advanced', phonetic: 'kul-tu-REL-ə FEEL-falt bə-RAY-khərt UN-zə-rə gə-ZEL-shaft ər-HEP-likh'},
      { text: 'Nachhaltige Entwicklung erfordert internationale Zusammenarbeit', difficulty: 'advanced', phonetic: 'NAHKH-hal-ti-gə ent-VIK-lung ər-FOR-dərt in-tər-nah-tsio-NAH-lə TSOO-za-mən-ar-bayt'},
      { text: 'Familie ist das Fundament unserer Gesellschaft', difficulty: 'intermediate', phonetic: 'fah-MEE-lee ist das fun-dah-MENT UN-zə-rər gə-ZEL-shaft'},
      { text: 'Ehrlichkeit und Respekt sind wichtige Tugenden', difficulty: 'advanced', phonetic: 'EHR-likh-kayt unt res-PEKT zint VIKH-ti-gə TU-gən-dən'}
    ]
  },
  {
    code: 'gu',
    label: 'Gujarati',
    azureSupported: true,
    sentences: [
      { text: 'નમસ્તે, તમે કેમ છો?', difficulty: 'beginner', phonetic: 'Namaste, tame kem cho?'},
      { text: 'હું ગુજરાતી ભાષા શીખું છું', difficulty: 'beginner', phonetic: 'Hu gujarati bhasha shikhun chu'},
      { text: 'આજે હવામાન ખૂબ સરસ છે', difficulty: 'intermediate', phonetic: 'Aaje havaman khub saras che'},
      { text: 'અમે રોજ નવું કંઈક શીખીએ છીએ', difficulty: 'intermediate', phonetic: 'Ame roj navun kaik shikhie chie'},
      { text: 'ટેકનોલોજીએ અમારું જીવન બદલી નાખ્યું છે', difficulty: 'intermediate', phonetic: 'Technology-e amaru jivan badli nakhyu che'},
      { text: 'શિક્ષણ વ્યક્તિત્વ વિકાસમાં મહત્વપૂર્ણ ભૂમિકા ભજવે છે', difficulty: 'advanced', phonetic: 'Shikshan vyaktitva vikaasma mahattvapurn bhumika bhajave che'},
      { text: 'સાંસ્કૃતિક વિવિધતા આપણા સમાજને સમૃદ્ધ બનાવે છે', difficulty: 'advanced', phonetic: 'Sanskrutika vaividhyateyu namma samaj-ne samruddh banave che'},
      { text: 'સુસ્થિર અભિવૃદ્ધિગ૆ અંતરરાષ્ટ્રીય સહયોગ અગત્ય', difficulty: 'advanced', phonetic: 'Susthira abhivruddhige antarashtriya sahayoga agatya'}
    ]
  },
  {
    code: 'hi',
    label: 'Hindi',
    azureSupported: true,
    sentences: [
      { text: 'नमस्ते, आप कैसे हैं?', difficulty: 'beginner', phonetic: 'Namaste, aap kaise hain?'},
      { text: 'मैं हिंदी भाषा सीख रहा हूँ', difficulty: 'beginner', phonetic: 'Main hindi bhasha seekh raha hun'},
      { text: 'आज मौसम बहुत अच्छा है', difficulty: 'intermediate', phonetic: 'Aaj mausam bahut accha hai'},
      { text: 'हम रोज़ कुछ न कुछ नया सीखते हैं', difficulty: 'intermediate', phonetic: 'Hum roz kuch na kuch naya seekhte hain'},
      { text: 'प्रौद्योगिकी ने हमारे जीवन को बदल दिया है', difficulty: 'intermediate', phonetic: 'Praudyogiki ne hamare jivan ko badal diya hai'},
      { text: 'शिक्षा व्यक्तित्व विकास में महत्वपूर्ण भूमिका निभाती है', difficulty: 'advanced', phonetic: 'Shiksha vyaktitva vikas mein mahattvapurna bhumika nibhati hai'},
      { text: 'सांस्कृतिक विविधता हमारे समाज को समृद्ध बनाती है', difficulty: 'advanced', phonetic: 'Sanskritik vividhata hamare samaj ko samriddh banati hai'},
      { text: 'सतत विकास के लिए अंतर्राष्ट्रीय सहयोग आवश्यक है', difficulty: 'advanced', phonetic: 'Satat vikas ke liye antarrashtriya sahyog aavashyak hai'},
      { text: 'परिवार हमारी शक्ति और खुशी का स्रोत है', difficulty: 'intermediate', phonetic: 'Parivar hamari shakti aur khushi ka srot hai'},
      { text: 'ईमानदारी और सत्यता जीवन के मूल्यवान गुण हैं', difficulty: 'advanced', phonetic: 'Imandari aur satyata jivan ke mulyavan gun hain'}
    ]
  },
  {
    code: 'id',
    label: 'Indonesian',
    azureSupported: true,
    sentences: [
      { text: 'Halo, apa kabar hari ini?', difficulty: 'beginner', phonetic: 'HAH-lo, AH-pa KAH-bar HAH-ree EE-nee?'},
      { text: 'Saya suka membaca buku yang menarik', difficulty: 'beginner', phonetic: 'SAH-ya SOO-ka mem-BAH-cha BOO-koo yang me-nah-REEK'},
      { text: 'Cuaca hari ini sangat cerah dan indah', difficulty: 'intermediate', phonetic: 'choo-AH-cha HAH-ree EE-nee SANG-at che-RAH dan IN-dah'},
      { text: 'Kami belajar sesuatu yang baru setiap hari', difficulty: 'intermediate', phonetic: 'KAH-mee be-lah-JAR se-soo-AH-too yang BAH-roo se-tee-YAP HAH-ree'},
      { text: 'Teknologi modern memudahkan kehidupan sehari-hari', difficulty: 'intermediate', phonetic: 'tek-no-lo-GEE mo-DERN me-mu-DAH-kan ke-hee-DU-pan se-hah-ree HAH-ree'},
      { text: 'Pendidikan berperan penting dalam pengembangan karakter', difficulty: 'advanced', phonetic: 'pen-dee-dee-KAN ber-pe-RAN pen-TING dah-LAM peng-em-BANG-an ka-rak-TER'},
      { text: 'Keragaman budaya memperkaya kehidupan masyarakat kita', difficulty: 'advanced', phonetic: 'ke-ra-ga-MAN bu-da-YA mem-per-ka-YA ke-hee-DU-pan ma-sya-ra-KAT kee-TA'},
      { text: 'Pembangunan berkelanjutan memerlukan kerjasama internasional', difficulty: 'advanced', phonetic: 'pem-ba-gu-NAN ber-ke-lan-JU-tan me-mer-LU-kan ker-ja-sa-MA in-ter-na-sio-NAL'},
      { text: 'Keluarga adalah fondasi terpenting dalam hidup kita', difficulty: 'intermediate', phonetic: 'ke-LU-ar-ga a-da-LAH fon-DA-si ter-pen-TING da-LAM hee-DUP kee-TA'},
      { text: 'Kejujuran dan integritas adalah nilai-nilai yang mulia', difficulty: 'advanced', phonetic: 'ke-ju-JU-ran dan in-te-gri-TAS a-da-LAH ni-LAI ni-LAI yang mu-LEE-a'}
    ]
  },
  {
    code: 'it',
    label: 'Italian',
    azureSupported: true,
    sentences: [
      { text: 'Ciao, come stai oggi?', difficulty: 'beginner', phonetic: 'CHAH-oh, KO-meh STAH-ee OH-jee?'},
      { text: 'Mi piace leggere libri interessanti', difficulty: 'beginner', phonetic: 'mee pee-YAH-cheh LEH-jeh-reh LEE-bree in-teh-reh-SAHN-tee'},
      { text: 'Il tempo è bellissimo e il sole splende', difficulty: 'intermediate', phonetic: 'eel TEM-po eh beh-LEES-see-mo eh eel SO-leh SPLEN-deh'},
      { text: 'Impariamo qualcosa di nuovo ogni giorno', difficulty: 'intermediate', phonetic: 'im-pa-ree-YAH-mo kwal-KO-sa dee noo-O-vo OH-nyee jor-NO'},
      { text: 'La tecnologia moderna facilita la nostra vita quotidiana', difficulty: 'intermediate', phonetic: 'lah tek-no-lo-JEE-ah mo-DEHR-nah fah-CHEE-lee-tah lah NO-strah VEE-tah kwo-tee-dee-YAH-nah'},
      { text: 'L\'educazione svolge un ruolo fondamentale nello sviluppo personale', difficulty: 'advanced', phonetic: 'leh-du-kah-tsee-YO-neh SVOL-jeh oon roo-O-lo fon-da-men-TAH-leh NEL-lo svee-LUP-po per-so-NAH-leh'},
      { text: 'La diversità culturale arricchisce notevolmente la nostra società', difficulty: 'advanced', phonetic: 'lah dee-ver-see-TAH kul-tu-RAH-leh ar-REEK-kee-sheh no-teh-vol-MEN-teh lah NO-strah so-cheh-TAH'},
      { text: 'Lo sviluppo sostenibile richiede cooperazione internazionale', difficulty: 'advanced', phonetic: 'lo svee-LUP-po so-steh-NEE-bee-leh ree-kee-EH-deh ko-o-peh-rah-tsee-YO-neh in-ter-nah-tsio-NAH-leh'}
    ]
  },
  {
    code: 'ja',
    label: 'Japanese',
    azureSupported: true,
    sentences: [
      { text: 'こんにちは、今日は元気ですか？', difficulty: 'beginner', phonetic: 'Konnichiwa, kyou wa genki desu ka?'},
      { text: '私は日本語を勉強しています', difficulty: 'beginner', phonetic: 'Watashi wa nihongo wo benkyou shite imasu'},
      { text: '今日はとても良い天気で暖かいです', difficulty: 'intermediate', phonetic: 'Kyou wa totemo yoi tenki de atatakai desu'},
      { text: '私たちは毎日新しいことを学んでいます', difficulty: 'intermediate', phonetic: 'Watashitachi wa mainichi atarashii koto wo manande imasu'},
      { text: '現代の技術は私たちの生活を便利にしています', difficulty: 'intermediate', phonetic: 'Gendai no gijutsu wa watashitachi no seikatsu wo benri ni shite imasu'},
      { text: '教育は個人の成長において重要な役割を果たします', difficulty: 'advanced', phonetic: 'Kyouiku wa kojin no seichou ni oite juuyou na yakuwari wo hatashimasu'},
      { text: '文化の多様性は私たちの社会を豊かにします', difficulty: 'advanced', phonetic: 'Bunka no tayousei wa watashitachi no shakai wo yutaka ni shimasu'},
      { text: '持続可能な発展には国際協力が不可欠です', difficulty: 'advanced', phonetic: 'Jizoku kanou na hatten ni wa kokusai kyouryoku ga fukaketsu desu'}
    ]
  },
  {
    code: 'kn',
    label: 'Kannada',
    azureSupported: true,
    sentences: [
      { text: 'ನಮಸ್ಕಾರ, ನೀವು ಹೇಗಿದ್ದೀರಿ?', difficulty: 'beginner', phonetic: 'Namaskara, nivu hegiddiri?'},
      { text: 'ನಾನು ಕನ್ನಡ ಭಾಷೆ ಕಲಿಯುತ್ತಿದ್ದೇನೆ', difficulty: 'beginner', phonetic: 'Nanu kannada bhashe kaliyuttiddene'},
      { text: 'ಇಂದು ಹವಾಮಾನ ಬಹಳ ಚೆನ್ನಾಗಿದೆ', difficulty: 'intermediate', phonetic: 'Indu havamana bahala chennagide'},
      { text: 'ನಾವು ಪ್ರತಿದಿನ ಹೊಸದನ್ನು ಕಲಿಯುತ್ತೇವೆ', difficulty: 'intermediate', phonetic: 'Navu pratidina hosadannu kaliyutteve'},
      { text: 'ಆಧುನಿಕ ತಂತ್ರಜ್ಞಾನ ನಮ್ಮ ದೈನಂದಿನ ಜೀವನವನ್ನು ಬದಲಾಯಿಸಿದೆ', difficulty: 'intermediate', phonetic: 'Adhunika tantrajnana namma dainandina jeevavannu badalayiside'},
      { text: 'ಶಿಕ್ಷಣವು ವ್ಯಕ್ತಿತ್ವ ವಿಕಾಸದಲ್ಲಿ ಪ್ರಮುಖ ಪಾತ್ರ ವಹಿಸುತ್ತದೆ', difficulty: 'advanced', phonetic: 'Shikshanavu vyaktitva vikasadalli pramukha patra vahisuttade'},
      { text: 'ಸಾಂಸ್ಕೃತಿಕ ವೈವಿಧ್ಯತೆ ನಮ್ಮ ಸಮಾಜವನ್ನು ಸಮೃದ್ಧಗೊಳಿಸುತ್ತದೆ', difficulty: 'advanced', phonetic: 'Sanskrutika vaividhyate namma samajavannu samruddhagolisuttade'},
      { text: 'ಸುಸ್ಥಿರ ಅಭಿವೃದ್ಧಿಗೆ ಅಂತರರಾಷ್ಟ್ರೀಯ ಸಹಯೋಗ ಅಗತ್ಯ', difficulty: 'advanced', phonetic: 'Susthira abhivruddhige antarashtriya sahayoga agatya'},
      { text: 'ಕುಟುಂಬವು ನಮ್ಮ ಶಕ್ತಿ ಮತ್ತು ಸಂತೋಷದ ಮೂಲವಾಗಿದೆ', difficulty: 'intermediate', phonetic: 'Kutumbavu namma shakti mattu santoshada moolavagide'},
      { text: 'ಪ್ರಾಮಾಣಿಕತೆ ಮತ್ತು ಸತ್ಯತೆ ಜೀವನದ ಅಮೂಲ್ಯ ಗುಣಗಳು', difficulty: 'advanced', phonetic: 'Pramanikate mattu satyate jeevanad amoolya gunagalu'}
    ]
  },
  {
    code: 'ko',
    label: 'Korean',
    azureSupported: true,
    sentences: [
      { text: '안녕하세요, 오늘 어떻게 지내세요?', difficulty: 'beginner', phonetic: 'Annyeonghaseyo, oneul eotteoke jinaeseyo?'},
      { text: '저는 한국어를 배우고 있습니다', difficulty: 'beginner', phonetic: 'Jeoneun hangugeoreul baeugo isseumnida'},
      { text: '오늘 날씨가 정말 좋고 따뜻합니다', difficulty: 'intermediate', phonetic: 'Oneul nalssiga jeongmal joko ttatteuthamnida'},
      { text: '우리는 매일 새로운 것을 배웁니다', difficulty: 'intermediate', phonetic: 'Urineun maeil saeroun geoseul baeumnida'},
      { text: '현대 기술은 우리의 일상생활을 편리하게 만들었습니다', difficulty: 'intermediate', phonetic: 'Hyeondae gisureun uriui ilsangsaenghwareul pyeonrihage mandeureosseumnida'},
      { text: '교육은 개인의 성장에 중요한 역할을 합니다', difficulty: 'advanced', phonetic: 'Gyoyugeun gaeinui seongjange jungyohan yeokareul hamnida'},
      { text: '문화의 다양성은 우리 사회를 풍요롭게 만듭니다', difficulty: 'advanced', phonetic: 'Munhwaui dayangseoneun uri sahoereul pungyoropge mandeubnida'},
      { text: '지속 가능한 발전을 위해서는 국제 협력이 필수적입니다', difficulty: 'advanced', phonetic: 'Jisok ganeunghan baljeonreul wihaeseo-neun gukje hyeobyeogi pilsujeogimnida'}
    ]
  },
  {
    code: 'ml',
    label: 'Malayalam',
    azureSupported: true,
    sentences: [
      { text: 'നമസ്കാരം, നിങ്ങൾ എങ്ങനെയുണ്ട്?', difficulty: 'beginner', phonetic: 'Namaskaram, ningal enganeyan?'},
      { text: 'ഞാൻ മലയാളം പഠിക്കുകയാണ്', difficulty: 'beginner', phonetic: 'Njan malayalam padikkukayaan'},
      { text: 'ഇന്ന് കാലാവസ്ഥ വളരെ നല്ലതാണ്', difficulty: 'intermediate', phonetic: 'Innu kaalavasha valare nallathaann'},
      { text: 'ഞങ്ങൾ എല്ലാ ദിവസവും പുതിയ കാര്യങ്ങൾ പഠിക്കുന്നു', difficulty: 'intermediate', phonetic: 'Ningal ella divasavum puthiya kaaryangal padikkunnu'},
      { text: 'ആധുനിക സാങ്കേതികവിദ്യ നമ്മുടെ ജീവിതം മാറ്റിമറിച്ചു', difficulty: 'intermediate', phonetic: 'Adhunika sanketika vidya nammude jeevitham maattimarichchu'},
      { text: 'വിദ്യാഭ്യാസം വ്യക്തിത്വ വികസനത്തിൽ പ്രധാന പാത്ര വഹിസ്തുംദി', difficulty: 'advanced', phonetic: 'Vidyabhyasam vyaktithva vikasanathil pradhana pank vahikkunnu'},
      { text: 'സാംസ്കാരിക വൈവിധ്യം നമ്മുടെ സമൂഹത്തെ സമ്പന്നമാക്കുന്നു', difficulty: 'advanced', phonetic: 'Samskaarika vaividhyam nammude samuhathe sampannamaakkunnu'},
      { text: 'സുസ്ഥിര വികസനത്തിന് അന്താരാഷ്ട്ര സഹകരണം ആവശ്യമാണ്', difficulty: 'advanced', phonetic: 'Susthira vikasanathin antaraashtra sahakaranam aavashyamaann'}
    ]
  },
  {
    code: 'mr',
    label: 'Marathi',
    azureSupported: true,
    sentences: [
      { text: 'नमस्कार, तुम्ही कसे आहात?', difficulty: 'beginner', phonetic: 'Namaskar, tumhi kase ahat?'},
      { text: 'मी मराठी भाषा शिकत आहे', difficulty: 'beginner', phonetic: 'Mi marathi bhasha shikat aahe'},
      { text: 'आज हवामान खूप छान आहे', difficulty: 'intermediate', phonetic: 'Aaj havaman khup chhan aahe'},
      { text: 'आम्ही दररोज काहीतरी नवीन शिकतो', difficulty: 'intermediate', phonetic: 'Amhi darrroj kahitari naveen shikto'},
      { text: 'आधुनिक तंत्रज्ञानाने आमचे जीवन बदलले आहे', difficulty: 'intermediate', phonetic: 'Adhunik tantragnyanaane amche jeevan badale aahe'},
      { text: 'शिक्षण हे व्यक्तिमत्व विकासात महत्त्वाची भूमिका बजावते', difficulty: 'advanced', phonetic: 'Shikshan he vyaktimatva vikasaat mahattvachi bhumika bajavte'},
      { text: 'सांस्कृतिक विविधता आमच्या समाजाला समृद्ध करते', difficulty: 'advanced', phonetic: 'Sanskrutik vividhata amchya samajala samruddh karte'},
      { text: 'शाश्वत विकासासाठी आंतरराष्ट्रीय सहकार्य आवश्यक आहे', difficulty: 'advanced', phonetic: 'Shashvat vikasasathi antarrashtriy sahakary aavashyak aahe'}
    ]
  },
  {
    code: 'pl',
    label: 'Polish',
    azureSupported: true,
    sentences: [
      { text: 'Cześć, jak się masz dzisiaj?', difficulty: 'beginner', phonetic: 'cheshch, yahk sheh mahsh jee-SHIGH?'},
      { text: 'Lubię czytać interesujące książki', difficulty: 'beginner', phonetic: 'LOO-byeh CHIH-tahch in-teh-reh-soo-YOWN-tseh kshyOWN-shkee'},
      { text: 'Dzisiaj pogoda jest piękna i słoneczna', difficulty: 'intermediate', phonetic: 'jee-SHIGH po-GO-dah yest pyen-KNAH ee swo-NECH-nah'},
      { text: 'Codziennie uczymy się czegoś nowego', difficulty: 'intermediate', phonetic: 'tso-JYEN-nyeh oo-CHIH-mih sheh CHEH-gosh no-VEH-go'},
      { text: 'Nowoczesna technologia ułatwia nasze codzienne życie', difficulty: 'intermediate', phonetic: 'no-vo-CHES-nah tekh-no-LO-gyah oo-WAHT-vyah NAH-sheh tso-JYEN-neh ZHIH-cheh'},
      { text: 'Edukacja odgrywa kluczową rolę w rozwoju osobistym', difficulty: 'advanced', phonetic: 'eh-doo-KAHT-syah od-GRIH-vah kloo-CHO-vown RO-leh v roz-VO-yoo o-so-BEES-tihm'},
      { text: 'Różnorodność kulturowa znacznie wzbogaca nasze społeczeństwo', difficulty: 'advanced', phonetic: 'roozh-no-ROD-noshch kool-too-RO-vah ZNACH-nyeh vz-bo-GAH-tsah NAH-sheh spo-WECH-en-stvo'},
      { text: 'Zrównoważony rozwój wymaga międzynarodowej współpracy', difficulty: 'advanced', phonetic: 'zroon-no-vah-ZHO-nih ROZ-vooy vih-MAH-gah myen-jih-nah-ro-DO-vey vspoo-WPRAh-tsih'}
    ]
  },
  {
    code: 'pt',
    label: 'Portuguese',
    azureSupported: true,
    sentences: [
      { text: 'Olá, como você está hoje?', difficulty: 'beginner', phonetic: 'o-LAH, KO-mo vo-SEH es-TAH o-ZHEH?'},
      { text: 'Eu gosto de ler livros interessantes', difficulty: 'beginner', phonetic: 'eh-OO GOS-to jee lehr LEE-vros in-te-re-SAHN-tes'},
      { text: 'Hoje o tempo está lindo e ensolarado', difficulty: 'intermediate', phonetic: 'O-zheh oo TEM-po es-TAH LIN-do ee en-so-la-RAH-do'},
      { text: 'Nós aprendemos algo novo todos os dias', difficulty: 'intermediate', phonetic: 'nohs a-pren-DEH-mos AL-go NO-vo TO-dos os JEE-as'},
      { text: 'A tecnologia moderna facilita nossa vida cotidiana', difficulty: 'intermediate', phonetic: 'ah tek-no-lo-ZHEE-a mo-DEHR-na fa-si-LEE-ta NO-sa VEE-da ko-ti-jee-AH-na'},
      { text: 'A educação desempenha um papel fundamental no desenvolvimento pessoal', difficulty: 'advanced', phonetic: 'ah e-du-ka-SOWN de-sem-PEH-nya oom pa-PEHL fun-da-men-TAHL no de-zen-vol-vi-MEN-to pe-so-AHL'},
      { text: 'A diversidade cultural enriquece significativamente nossa sociedade', difficulty: 'advanced', phonetic: 'ah di-ver-si-DAH-jee kul-tu-RAHL en-ri-KEH-se sig-ni-fi-ka-ti-va-MEN-te NO-sa so-si-e-DAH-jee'},
      { text: 'O desenvolvimento sustentável requer cooperação internacional', difficulty: 'advanced', phonetic: 'oo de-zen-vol-vi-MEN-to sus-ten-TAH-vel re-KEHR ko-o-pe-ra-SOWN in-ter-na-si-o-NAHL'}
    ]
  },
  {
    code: 'ru',
    label: 'Russian',
    azureSupported: true,
    sentences: [
      { text: 'Привет, как дела сегодня?', difficulty: 'beginner', phonetic: 'Privet, kak dela segodnya?'},
      { text: 'Я изучаю русский язык', difficulty: 'beginner', phonetic: 'Ya izuchayu russkiy yazyk'},
      { text: 'Сегодня очень хорошая и солнечная погода', difficulty: 'intermediate', phonetic: 'Segodnya ochen khoroshaya i solnechnaya pogoda'},
      { text: 'Мы каждый день изучаем что-то новое', difficulty: 'intermediate', phonetic: 'My kazhdyy den izuchaem chto-to novoye'},
      { text: 'Современные технологии облегчают нашу повседневную жизнь', difficulty: 'intermediate', phonetic: 'Sovremennye tekhnologii oblegchayut nashu povsednevnuyu zhizn'},
      { text: 'Образование играет ключевую роль в личностном развитии', difficulty: 'advanced', phonetic: 'Obrazovaniye igrayet klyuchevuyu rol v lichnostnom razvitii'},
      { text: 'Культурное разнообразие значительно обогащает наше общество', difficulty: 'advanced', phonetic: 'Kulturnoye raznoobrazie znachitelno obogashchaet nashe obshchestvo'},
      { text: 'Устойчивое развитие требует международного сотрудничества', difficulty: 'advanced', phonetic: 'Ustoychivoye razvitiye trebuyet mezhdunarodnogo sotrudnichestva'}
    ]
  },
  {
    code: 'es',
    label: 'Spanish',
    azureSupported: true,
    sentences: [
      { text: 'Hola, ¿cómo estás hoy?', difficulty: 'beginner', phonetic: 'O-la, KO-mo es-TAHS oy?'},
      { text: 'Me gusta leer libros interesantes', difficulty: 'beginner', phonetic: 'meh GOOS-ta leh-EHR LEE-bros in-te-re-SAHN-tes'},
      { text: 'Hoy el tiempo está hermoso y soleado', difficulty: 'intermediate', phonetic: 'oy el tee-YEM-po es-TAH er-MO-so ee so-leh-AH-do'},
      { text: 'Aprendemos algo nuevo todos los días', difficulty: 'intermediate', phonetic: 'a-pren-DEH-mos AL-go noo-EH-vo TO-dos los DEE-as'},
      { text: 'La tecnología moderna facilita nuestra vida cotidiana', difficulty: 'intermediate', phonetic: 'la tek-no-lo-KHEE-a mo-DEHR-na fa-si-LEE-ta noo-ES-tra VEE-da ko-ti-dee-AH-na'},
      { text: 'La educación desempeña un papel fundamental en el desarrollo personal', difficulty: 'advanced', phonetic: 'la e-du-ka-see-ON de-sem-PEH-nya oon pa-PEHL fun-da-men-TAHL en el de-sa-RRO-lyo per-so-NAHL'},
      { text: 'La diversidad cultural enriquece significativamente nuestra sociedad', difficulty: 'advanced', phonetic: 'la di-ver-si-DAHD kul-tu-RAHL en-ri-KEH-se sig-ni-fi-ka-ti-va-MEN-te noo-ES-tra so-si-e-DAHD'},
      { text: 'El desarrollo sostenible requiere cooperación internacional', difficulty: 'advanced', phonetic: 'el de-sa-RRO-lyo sos-te-NEE-ble re-kee-EH-re ko-o-pe-ra-see-ON in-ter-na-si-o-NAHL'}
    ]
  },
  {
    code: 'sw',
    label: 'Swahili',
    azureSupported: true,
    sentences: [
      { text: 'Hujambo, unahali gani leo?', difficulty: 'beginner', phonetic: 'hoo-JAHM-bo, oo-na-HAH-lee GAH-nee LEH-o?'},
      { text: 'Ninapenda kusoma vitabu vya kuvutia', difficulty: 'beginner', phonetic: 'nee-na-PEN-da koo-SO-ma vee-TAH-boo vya koo-voo-TEE-a'},
      { text: 'Leo hali ya hewa ni nzuri na ina jua', difficulty: 'intermediate', phonetic: 'LEH-o HAH-lee ya HEH-wa nee n-ZOO-ree na EE-na JOO-a'},
      { text: 'Tunajifunza jambo jipya kila siku', difficulty: 'intermediate', phonetic: 'too-na-jee-FOON-za JAHM-bo JEEP-ya KEE-la SEE-koo'},
      { text: 'Teknolojia ya kisasa inarahisisha maisha yetu ya kila siku', difficulty: 'intermediate', phonetic: 'tek-no-LO-jee-a ya kee-SAH-sa ee-na-ra-hee-SEE-sha mah-EE-sha YEH-too ya KEE-la SEE-koo'},
      { text: 'Elimu ina jukumu muhimu katika maendeleo ya kibinafsi', difficulty: 'advanced', phonetic: 'eh-LEE-moo EE-na joo-KOO-moo moo-HEE-moo ka-TEE-ka ma-en-DEH-le-o ya kee-bee-NAHF-see'},
      { text: 'Utofauti wa kitamaduni unaitajirisha sana jamii yetu', difficulty: 'advanced', phonetic: 'oo-to-FAH-oo-tee wa kee-ta-ma-DOO-nee oo-na-ee-ta-jee-REE-sha SAH-na ja-MEE-ee YEH-too'},
      { text: 'Maendeleo endelevu yanahitaji ushirikiano wa kimataifa', difficulty: 'advanced', phonetic: 'ma-en-DEH-le-o en-de-LEH-voo ya-na-hee-TAH-jee oo-shee-ree-kee-AH-no wa kee-ma-ta-EE-fa'}
    ]
  },
  {
    code: 'ta',
    label: 'Tamil',
    azureSupported: true,
    sentences: [
      { text: 'வணக்கம், நீங்கள் எப்படி இருக்கிறீர்கள்?', difficulty: 'beginner', phonetic: 'Vanakkam, neengal eppadi irukkireergal?'},
      { text: 'நான் தமிழ் மொழி கற்று கொண்டிருக்கிறேன்', difficulty: 'beginner', phonetic: 'Naan tamil mozhi katru kondirukiren'},
      { text: 'இன்று வானிலை மிக அழகாக இருக்கிறது', difficulty: 'intermediate', phonetic: 'Indru vaanilai miga azhagaaga irukkiradhu'},
      { text: 'நாங்கள் தினமும் புதிய விஷயங்களைக் கற்றுக்கொள்கிறோம்', difficulty: 'intermediate', phonetic: 'Naangal dinамum pudhiya vishayangalai katrukolgiroam'},
      { text: 'நவீன தொழில்நுட்பம் நமது அன்றாட வாழ்க்கையை எளிதாக்கியுள்ளது', difficulty: 'intermediate', phonetic: 'Navina thozhilnutpam namadhu anraada vaazhkkaiyai elithaakkiyulladhu'},
      { text: 'கல்வி தனிநபர் வளர்ச்சியில் முக்கிய பங்கு வகிக்கிறது', difficulty: 'advanced', phonetic: 'Kalvi thaninabar valarchchiyil mukkiya pangu vakikkiradhu'},
      { text: 'கலாச்சார பன்முகத்தன்மை நமது சமுதாயத்தை செழுமைப்படுத்துகிறது', difficulty: 'advanced', phonetic: 'Kalaachaara panmugathanmai namadhu samudhaayathai sezhuma ipaduthukkiradhu'},
      { text: 'நிலையான வளர்ச்சிக்கு சர்வதேச ஒத்துழைப்பு தேவை', difficulty: 'advanced', phonetic: 'Nilaiyaana valarchchikku sarvadesa othuzhaipu thevai'}
    ]
  },
  {
    code: 'te',
    label: 'Telugu',
    azureSupported: true,
    sentences: [
      { text: 'నమస్కారం, మీరు ఎలా ఉన్నారు?', difficulty: 'beginner', phonetic: 'Namaskaram, meeru ela unnaru?'},
      { text: 'నేను తెలుగు భాష నేర్చుకుంటున్నాను', difficulty: 'beginner', phonetic: 'Nenu telugu bhasha nerchukunnu'},
      { text: 'ఈరోజు వాతావరణం చాలా బాగుంది', difficulty: 'intermediate', phonetic: 'Eeroju vaataavravam chaala baagundhh'},
      { text: 'మేము ప్రతిరోజూ కొత్త విషయాలు నేర్చుకుంటున్నాము', difficulty: 'intermediate', phonetic: 'Memu pratiroju kotha vishayalu nerchukuntunaamu'},
      { text: 'ఆధునిక సాంకേతికత మన దైనందిన జీవితాన్ని సులభతరం చేసింది', difficulty: 'intermediate', phonetic: 'Aadhunika saanketikatha mana dainandina jeevitaanni sulabhataram chesindhi'},
      { text: 'వ్యక്తిత్వ అభివృద్ధిలో విద്య ముఖ్యమైన పాత్ర వహిస్తుంది', difficulty: 'advanced', phonetic: 'Vyaktithva abhivruddhilo vidya mukhyamaina paatra vahistuindhi'},
      { text: 'సాంస്కൃతిక వైవిధ్యం మన సమాజాన్ని సమృద్ధిగా చేస్తುంది', difficulty: 'advanced', phonetic: 'Sanskrutika vaividhyam mana samaajaanni samruddhigaa chestundhi'},
      { text: 'స్థిరమైన అభివృద్ధికి అంతర్జాతీయ సహకారం అవసరం', difficulty: 'advanced', phonetic: 'Sthiramai abhivruddhiki antarjaateeya sahakaaram avasaram'}
    ]
  },
  {
    code: 'th',
    label: 'Thai',
    azureSupported: true,
    sentences: [
      { text: 'สวัสดี คุณเป็นอย่างไรบ้างวันนี้?', difficulty: 'beginner', phonetic: 'Sawasdee, khun pen yaang rai baang wan nii?'},
      { text: 'ฉันชอบอ่านหนังสือที่น่าสนใจ', difficulty: 'beginner', phonetic: 'Chan choop aan nang suu thii naa son jai'},
      { text: 'วันนี้อากาศดีมากและแสงแดดสดใส', difficulty: 'intermediate', phonetic: 'Wan nii aa gaas dii maak lae saeng daed sod sai'},
      { text: 'เราเรียนรู้สิ่งใหม่ ๆ ทุกวัน', difficulty: 'intermediate', phonetic: 'Rao riian ruu sing mai mai thuk wan'},
      { text: 'เทคโนโลยีสมัยใหม่ทำให้ชีวิตประจำวันของเราง่ายขึ้น', difficulty: 'intermediate', phonetic: 'Thek noo loo jii sa mai mai tham hai chii wit pra jam wan khaawng rao ngaai kheun'},
      { text: 'การศึกษามีบทบาทสำคัญในการพัฒนาบุคลิกภาพ', difficulty: 'advanced', phonetic: 'Gaan shuek saa mii bot baat sam khan nai gaan phat tha naa buk ka lik ka phaap'},
      { text: 'ความหลากหลายทางวัฒนธรรมทำให้สังคมของเราอุดมสมบูรณ์', difficulty: 'advanced', phonetic: 'Khwaam laak laai thaang wat tha na tham tham hai sang khom khaawng rao u dom som buun'},
      { text: 'การพัฒนาอย่างยั่งยืนต้องการความร่วมมือระหว่างประเทศ', difficulty: 'advanced', phonetic: 'Gaan phat tha naa yaang yang yuen tawng gaan khwaam ruaam muu ra waang pra thees'}
    ]
  },
  {
    code: 'tr',
    label: 'Turkish',
    azureSupported: true,
    sentences: [
      { text: 'Merhaba, bugün nasılsınız?', difficulty: 'beginner', phonetic: 'mer-ha-BAH, boo-GUHN na-suhl-suh-nuhz?'},
      { text: 'İlginç kitaplar okumayı seviyorum', difficulty: 'beginner', phonetic: 'eel-GEENCH kee-tap-LAR o-koo-ma-yuh se-vee-yo-ROOM'},
      { text: 'Bugün hava çok güzel ve güneşli', difficulty: 'intermediate', phonetic: 'boo-GUHN ha-VAH chok gue-ZEL veh gue-nesh-LEE'},
      { text: 'Her gün yeni bir şeyler öğreniyoruz', difficulty: 'intermediate', phonetic: 'her GUHN ye-NEE beer shey-LER oeh-re-nee-yo-ROOZ'},
      { text: 'Modern teknoloji günlük hayatımızı kolaylaştırıyor', difficulty: 'intermediate', phonetic: 'mo-DERN tek-no-lo-JEE guhn-LUEK ha-ya-tuh-muh-zuh ko-lay-lash-tuh-ruh-YOR'},
      { text: 'Eğitim kişisel gelişimde önemli bir rol oynuyor', difficulty: 'advanced', phonetic: 'eh-ee-TEEM kee-shee-SEL ge-lee-sheem-DEH oe-nem-LEE beer rol oy-noo-YOR'},
      { text: 'Kültürel çeşitlilik toplumumuzu önemli ölçüde zenginleştiriyor', difficulty: 'advanced', phonetic: 'kuhl-tue-REL che-sheet-lee-LEEK top-loo-moo-moo-zoo oe-nem-LEE oel-chue-DEH zen-geen-lesh-tee-ree-YOR'},
      { text: 'Sürdürülebilir kalkınma uluslararası işbirliği gerektiriyor', difficulty: 'advanced', phonetic: 'suhr-due-rue-le-bee-LEER kal-kuhn-MAH oo-loos-la-ra-ruh-suh eesh-beer-lee-EE ge-rek-tee-ree-YOR'}
    ]
  },
  {
    code: 'uk',
    label: 'Ukrainian',
    azureSupported: true,
    sentences: [
      { text: 'Привіт, як справи сьогодні?', difficulty: 'beginner', phonetic: 'Pryvit, yak spravy soodni?'},
      { text: 'Я вивчаю українську мову', difficulty: 'beginner', phonetic: 'Ya vyvchaju ukrajinsku movu'},
      { text: 'Сьогодні дуже гарна і сонячна погода', difficulty: 'intermediate', phonetic: 'Sohodni duzhe harna i sonyachna pohoda'},
      { text: 'Ми щодня вивчаємо щось нове', difficulty: 'intermediate', phonetic: 'My shchdnya vyvchajemo shchos nove'},
      { text: 'Сучасні технології полегшують наше повсякденне життя', difficulty: 'intermediate', phonetic: 'Suchasni tekhnolohiji polehshujut nashe povsyakdenne zhyttya'},
      { text: 'Освіта відіграє ключову роль у особистому розвитку', difficulty: 'advanced', phonetic: 'Osvita vidihraje klyuchovu rol u osobystomu rozvytku'},
      { text: 'Культурне різноманіття значно збагачує наше суспільство', difficulty: 'advanced', phonetic: 'Kulturne riznomanittya znachno zbahachuje nashe suspilstvo'},
      { text: 'Сталий розвиток потребує міжнародного співробітництва', difficulty: 'advanced', phonetic: 'Stalyj rozvytok potrebuje mizhnarodnogo spivrobitnytstva'}
    ]
  },
  {
    code: 'ur',
    label: 'Urdu',
    azureSupported: true,
    sentences: [
      { text: 'سلام، آپ آج کیسے ہیں؟', difficulty: 'beginner', phonetic: 'Salaam, aap aaj kaise hain?'},
      { text: 'میں اردو زبان سیکھ رہا ہوں', difficulty: 'beginner', phonetic: 'Main urdu zaban seekh raha hun'},
      { text: 'آج موسم بہت اچھا اور دھوپ والا ہے', difficulty: 'intermediate', phonetic: 'Aaj mausam bahut accha aur dhoop wala hai'},
      { text: 'ہم ہر روز کچھ نیا سیکھتے ہیں', difficulty: 'intermediate', phonetic: 'Hum har roz kuch naya seekhte hain'},
      { text: 'جدید ٹیکنالوجی ہماری روزمرہ زندگی آسان بناتی ہے', difficulty: 'intermediate', phonetic: 'Jadeed technology hamari rozmarra zindagi aasan banati hai'},
      { text: 'تعلیم شخصی ترقی میں اہم کردار ادا کرتی ہے', difficulty: 'advanced', phonetic: 'Taleem shakhsi taraqqi mein aham kirdar ada karti hai'},
      { text: 'ثقافتی تنوع ہمارے معاشرے کو نمایاں طور پر بہتر بناتا ہے', difficulty: 'advanced', phonetic: 'Saqafati tanawu hamare muashre ko numazan tor par behtar banata hai'},
      { text: 'پائیدار ترقی کے لیے بین الاقوامی تعاون ضروری ہے', difficulty: 'advanced', phonetic: 'Payidar taraqqi ke liye bain ul aqwami taawun zaroori hai'}
    ]
  },
  {
    code: 'vi',
    label: 'Vietnamese',
    azureSupported: true,
    sentences: [
      { text: 'Xin chào, hôm nay bạn khỏe không?', difficulty: 'beginner', phonetic: 'seen CHOW, hohm NYE bahn KWEH kohng?'},
      { text: 'Tôi thích đọc những cuốn sách thú vị', difficulty: 'beginner', phonetic: 'TOY teek dohk nyuhng koo-OHN shahk TOO vee'},
      { text: 'Hôm nay thời tiết rất đẹp và có nắng', difficulty: 'intermediate', phonetic: 'hohm NYE thoy tee-UHT raht dehp vah koh nahng'},
      { text: 'Chúng ta học được điều gì đó mới mỗi ngày', difficulty: 'intermediate', phonetic: 'choong TAH hohk doo-uhk dee-OH zee doh MOY moy NYE'},
      { text: 'Công nghệ hiện đại làm cho cuộc sống hàng ngày dễ dàng hơn', difficulty: 'intermediate', phonetic: 'kohng NGHEH hee-UHN dye lahm gor koo-OHK sohng hahng NYE zeh zahng huhn'},
      { text: 'Giáo dục đóng vai trò quan trọng trong phát triển cá nhân', difficulty: 'advanced', phonetic: 'zhow zook dohng VYE choh kwahn chohng chohng faht chee-UHN kah nyahn'},
      { text: 'Sự đa dạng văn hóa làm phong phú đáng kể xã hội của chúng ta', difficulty: 'advanced', phonetic: 'suh dah zahng vahn hwah lahm fohng FOO dahng KEH sah hoy koo-ah choong TAH'},
      { text: 'Phát triển bền vững đòi hỏi sự hợp tác quốc tế', difficulty: 'advanced', phonetic: 'faht chee-UHN behn vuhng doy hoy suh huhp tahk kwohk teh'}
    ]
  }
];

// Azure Speech Service locale mappings
export const AZURE_LOCALE_MAPPING: Record<string, string> = {
  'ar': 'ar-SA',
  'bn': 'bn-IN',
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