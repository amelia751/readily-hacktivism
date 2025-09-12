// Original text templates for chat demo in different instruction languages
// These are the original messages that users see before translation

export const CHAT_DEMO_ORIGINAL_TEXTS: Record<string, string[]> = {
  // English
  'en': [
    'Hello! How are you today?',
    'I am doing well, thank you!',
    'What are you learning today?',
    'I am practicing English conversation!'
  ],

  // Spanish
  'es': [
    '¡Hola! ¿Cómo estás hoy?',
    '¡Estoy bien, gracias!',
    '¿Qué estás aprendiendo hoy?',
    '¡Estoy practicando conversación en español!'
  ],

  // French
  'fr': [
    'Salut ! Comment allez-vous aujourd\'hui ?',
    'Je vais bien, merci !',
    'Qu\'apprenez-vous aujourd\'hui ?',
    'Je pratique la conversation française !'
  ],

  // German
  'de': [
    'Hallo! Wie geht es dir heute?',
    'Mir geht es gut, danke!',
    'Was lernst du heute?',
    'Ich übe deutsche Konversation!'
  ],

  // Chinese Simplified
  'zh-CN': [
    '你好！你今天怎么样？',
    '我很好，谢谢你！',
    '你今天学什么？',
    '我在练习中文对话！'
  ],

  // Chinese Traditional
  'zh-TW': [
    '你好！你今天怎麼樣？',
    '我很好，謝謝你！',
    '你今天學什麼？',
    '我在練習中文對話！'
  ],

  // Japanese
  'ja': [
    'こんにちは！今日はいかがですか？',
    '元気です、ありがとうございます！',
    '今日は何を勉強していますか？',
    '日本語の会話を練習しています！'
  ],

  // Korean
  'ko': [
    '안녕하세요! 오늘 어떠세요?',
    '저는 잘 지내고 있어요, 감사합니다!',
    '오늘 무엇을 배우고 있나요?',
    '한국어 회화를 연습하고 있어요!'
  ],

  // Arabic
  'ar': [
    'مرحبا! كيف حالك اليوم؟',
    'أنا بخير، شكرا لك!',
    'ماذا تتعلم اليوم؟',
    'أتدرب على المحادثة بالعربية!'
  ],

  // Portuguese
  'pt': [
    'Olá! Como você está hoje?',
    'Estou bem, obrigado!',
    'O que você está aprendendo hoje?',
    'Estou praticando conversação em português!'
  ],

  // Italian
  'it': [
    'Ciao! Come stai oggi?',
    'Sto bene, grazie!',
    'Cosa stai imparando oggi?',
    'Sto praticando la conversazione italiana!'
  ],

  // Russian
  'ru': [
    'Привет! Как дела сегодня?',
    'У меня всё хорошо, спасибо!',
    'Что ты изучаешь сегодня?',
    'Я практикую русский разговор!'
  ],

  // Hindi
  'hi': [
    'नमस्ते! आज आप कैसे हैं?',
    'मैं ठीक हूँ, धन्यवाद!',
    'आज आप क्या सीख रहे हैं?',
    'मैं हिंदी वार्तालाप का अभ्यास कर रहा हूँ!'
  ],

  // Dutch
  'nl': [
    'Hallo! Hoe gaat het vandaag?',
    'Het gaat goed met me, dank je!',
    'Wat leer je vandaag?',
    'Ik oefen Nederlandse gesprekken!'
  ],

  // Polish
  'pl': [
    'Cześć! Jak się dzisiaj masz?',
    'Mam się dobrze, dziękuję!',
    'Czego się dzisiaj uczysz?',
    'Ćwiczę polską konwersację!'
  ],

  // Indonesian
  'id': [
    'Halo! Apa kabar hari ini?',
    'Saya baik-baik saja, terima kasih!',
    'Apa yang kamu pelajari hari ini?',
    'Saya sedang berlatih percakapan bahasa Indonesia!'
  ],

  // Vietnamese
  'vi': [
    'Xin chào! Hôm nay bạn thế nào?',
    'Tôi khỏe, cảm ơn bạn!',
    'Hôm nay bạn đang học gì?',
    'Tôi đang luyện tập hội thoại tiếng Việt!'
  ],

  // Turkish
  'tr': [
    'Merhaba! Bugün nasılsın?',
    'İyiyim, teşekkür ederim!',
    'Bugün ne öğreniyorsun?',
    'Türkçe konuşma pratiği yapıyorum!'
  ],

  // Thai
  'th': [
    'สวัสดี! วันนี้เป็นอย่างไรบ้าง?',
    'ฉันสบายดี ขอบคุณ!',
    'วันนี้คุณเรียนอะไร?',
    'ฉันฝึกสนทนาภาษาไทย!'
  ],

  // Ukrainian
  'uk': [
    'Привіт! Як справи сьогодні?',
    'У мене все добре, дякую!',
    'Що ти вивчаєш сегодні?',
    'Я практикую українську розмову!'
  ],

  // Bengali
  'bn': [
    'হ্যালো! আজ কেমন আছেন?',
    'আমি ভালো আছি, ধন্যবাদ!',
    'আজ আপনি কী শিখছেন?',
    'আমি বাংলা কথোপকথনের অনুশীলন করছি!'
  ],

  // Gujarati
  'gu': [
    'હેલો! આજે તમે કેમ છો?',
    'હું સારો છું, આભાર!',
    'આજે તમે શું શીખી રહ્યા છો?',
    'હું ગુજરાતી વાતચીતનો અભ્યાસ કરી રહ્યો છું!'
  ],

  // Marathi
  'mr': [
    'नमस्कार! आज तुम्ही कसे आहात?',
    'मी ठीक आहे, धन्यवाद!',
    'आज तुम्ही काय शिकत आहात?',
    'मी मराठी संभाषणाचा सराव करत आहे!'
  ],

  // Tamil
  'ta': [
    'வணக்கம்! இன்று நீங்கள் எப்படி இருக்கிறீர்கள்?',
    'நான் நல்லாயிருக்கிறேன், நன்றி!',
    'இன்று நீங்கள் என்ன கற்றுக்கொண்டிருக்கிறீர்கள்?',
    'நான் தமிழ் உரையாடல் பயிற்சி செய்கிறேன்!'
  ],

  // Telugu
  'te': [
    'హలో! ఈరోజు ఎలా ఉన్నారు?',
    'నేను బాగున్నాను, ధన్యవాదాలు!',
    'ఈరోజు మీరు ఏమి నేర్చుకుంటున్నారు?',
    'నేను తెలుగు సంభాషణ అభ్యాసం చేస్తున్నాను!'
  ],

  // Kannada
  'kn': [
    'ಹಲೋ! ಇಂದು ನೀವು ಹೇಗಿದ್ದೀರಿ?',
    'ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಧನ್ಯವಾದಗಳು!',
    'ಇಂದು ನೀವು ಏನು ಕಲಿಯುತ್ತಿದ್ದೀರಿ?',
    'ನಾನು ಕನ್ನಡ ಸಂಭಾಷಣೆ ಅಭ್ಯಾಸ ಮಾಡುತ್ತಿದ್ದೇನೆ!'
  ],

  // Malayalam
  'ml': [
    'ഹലോ! ഇന്ന് നിങ്ങൾ എങ്ങനെയുണ്ട്?',
    'ഞാൻ നന്നായിരിക്കുന്നു, നന്ദി!',
    'ഇന്ന് നിങ്ങൾ എന്താണ് പഠിക്കുന്നത്?',
    'ഞാൻ മലയാളം സംഭാഷണ പരിശീലനം ചെയ്യുന്നു!'
  ],

  // Urdu
  'ur': [
    'ہیلو! آج آپ کیسے ہیں؟',
    'میں ٹھیک ہوں، شکریہ!',
    'آج آپ کیا سیکھ رہے ہیں؟',
    'میں اردو گفتگو کی مشق کر رہا ہوں!'
  ],

  // Finnish
  'fi': [
    'Hei! Miten voit tänään?',
    'Voin hyvin, kiitos!',
    'Mitä opit tänään?',
    'Harjoittelen suomalaista keskustelua!'
  ],

  // Swedish
  'sv': [
    'Hej! Hur mår du idag?',
    'Jag mår bra, tack!',
    'Vad lär du dig idag?',
    'Jag övar svensk konversation!'
  ],

  // Norwegian
  'no': [
    'Hei! Hvordan har du det i dag?',
    'Jeg har det bra, takk!',
    'Hva lærer du i dag?',
    'Jeg øver på norsk samtale!'
  ],

  // Danish
  'da': [
    'Hej! Hvordan har du det i dag?',
    'Jeg har det godt, tak!',
    'Hvad lærer du i dag?',
    'Jeg øver dansk samtale!'
  ],

  // Czech
  'cs': [
    'Ahoj! Jak se dnes máš?',
    'Mám se dobře, děkuji!',
    'Co se dnes učíš?',
    'Cvičím českou konverzaci!'
  ],

  // Slovak
  'sk': [
    'Ahoj! Ako sa dnes máš?',
    'Mám sa dobre, ďakujem!',
    'Čo sa dnes učíš?',
    'Cvičím slovenskú konverzáciu!'
  ],

  // Slovenian
  'sl': [
    'Živjo! Kako si danes?',
    'Dobro sem, hvala!',
    'Kaj se učiš danes?',
    'Vadim slovenski pogovor!'
  ],

  // Hungarian
  'hu': [
    'Szia! Hogy vagy ma?',
    'Jól vagyok, köszönöm!',
    'Mit tanulsz ma?',
    'Magyar beszélgetést gyakorlok!'
  ],

  // Romanian
  'ro': [
    'Salut! Cum ești astăzi?',
    'Sunt bine, mulțumesc!',
    'Ce înveți astăzi?',
    'Practic conversația română!'
  ],

  // Greek
  'el': [
    'Γεια σας! Πώς είστε σήμερα;',
    'Είμαι καλά, ευχαριστώ!',
    'Τι μαθαίνετε σήμερα;',
    'Εξασκώ την ελληνική συνομιλία!'
  ],

  // Hebrew
  'he': [
    'שלום! איך אתה היום?',
    'אני בסדר, תודה!',
    'מה אתה לומד היום?',
    'אני מתרגל שיחה בעברית!'
  ],

  // Estonian
  'et': [
    'Tere! Kuidas läheb täna?',
    'Mul läheb hästi, aitäh!',
    'Mida sa täna õpid?',
    'Ma harjutan eesti vestlust!'
  ],

  // Latvian
  'lv': [
    'Sveiki! Kā jums šodien klājas?',
    'Man ir labi, paldies!',
    'Ko jūs šodien mācāties?',
    'Es trenējos latviešu sarunāties!'
  ],

  // Lithuanian
  'lt': [
    'Labas! Kaip šiandien sekasi?',
    'Man gerai, ačiū!',
    'Ko šiandien mokaisi?',
    'Praktikuoju lietuvių pokalbį!'
  ],

  // Filipino
  'fil': [
    'Hello! Kumusta ka ngayon?',
    'Mabuti naman ako, salamat!',
    'Ano ang natutuhan mo ngayon?',
    'Nagpe-practice ako ng pakikipag-usap sa Filipino!'
  ],

  // Malay
  'ms': [
    'Hello! Apa khabar hari ini?',
    'Saya sihat, terima kasih!',
    'Apa yang anda belajar hari ini?',
    'Saya berlatih perbualan Melayu!'
  ],

  // Swahili
  'sw': [
    'Hujambo! Unahali gani leo?',
    'Niko vizuri, asante!',
    'Unajifunza nini leo?',
    'Ninafanya mazoezi ya mazungumzo ya Kiswahili!'
  ]
};

// Fallback to English if language not found
export const getOriginalTexts = (languageCode: string): string[] => {
  return CHAT_DEMO_ORIGINAL_TEXTS[languageCode] || CHAT_DEMO_ORIGINAL_TEXTS['en'];
};
