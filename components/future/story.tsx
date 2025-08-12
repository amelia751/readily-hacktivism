import ErrorContent from '@/components/error/errorContent';
import SecondaryHeader from '@/components/secondaryHeader';
import { account, databases, getValidJwt, ID } from '@/lib/appwrite';
import { generateStoryAudio } from '@/utils/storyAudio';
import { processSentence } from '@/utils/storySentence';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';
const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_STORY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_COLLECTION_ID;
const APPWRITE_PUBLIC_ENDPOINT = 'https://nyc.cloud.appwrite.io/v1';
const APPWRITE_STORY_IMAGE_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_IMAGE_BUCKET_ID;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;

function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

function isLineBreakSentence(sentence: string) {
  return sentence.trim() === '' || /^\s*\n+\s*$/.test(sentence);
}

// --- JWT-fetch helper for Gemini endpoints ---
async function fetchWithJwt(url: string, options: any = {}) {
  let token = await getValidJwt();
  options.headers = { ...(options.headers || {}), Authorization: `Bearer ${token}` };
  let resp = await fetch(url, options);
  if (resp.status === 401) {
    // expired, refresh once
    token = await getValidJwt(true);
    options.headers.Authorization = `Bearer ${token}`;
    resp = await fetch(url, options);
  }
  return resp;
}

// Hardcoded story data for all 28 languages
const HARDCODED_STORIES = {
  'en': {
    name: 'Alex',
    title: 'Alex Learns Guitar',
    description: 'Alex learns to play guitar for the first time',
    story: 'Today, Alex picks up a guitar for the first time. The guitar feels heavy in his hands. Alex sits on a chair and puts the guitar on his lap. He looks at the strings. There are six strings. Alex touches the first string. It makes a sound. He smiles. Alex tries to hold the guitar neck. His fingers are not strong. Alex presses a string down. It is hard. He plays one note. The sound is good. Alex is happy. He wants to learn more. Alex practices for ten minutes. His fingers hurt a little. But Alex feels excited. Tomorrow he will practice again.',
    language: 'en'
  },
  'es': {
    name: 'José',
    title: 'José Aprende Guitarra',
    description: 'José aprende a tocar guitarra por primera vez',
    story: 'Hoy, José toma una guitarra por primera vez. La guitarra se siente pesada en sus manos. José se sienta en una silla y pone la guitarra en su regazo. Mira las cuerdas. Hay seis cuerdas. José toca la primera cuerda. Hace un sonido. Él sonríe. José trata de sostener el mástil de la guitarra. Sus dedos no son fuertes. José presiona una cuerda hacia abajo. Es difícil. Toca una nota. El sonido es bueno. José está feliz. Quiere aprender más. José practica por diez minutos. Sus dedos duelen un poco. Pero José se siente emocionado. Mañana practicará otra vez.',
    language: 'es'
  },
  'fr': {
    name: 'Pierre',
    title: 'Pierre Apprend la Guitare',
    description: 'Pierre apprend à jouer de la guitare pour la première fois',
    story: 'Aujourd\'hui, Pierre prend une guitare pour la première fois. La guitare semble lourde dans ses mains. Pierre s\'assoit sur une chaise et met la guitare sur ses genoux. Il regarde les cordes. Il y a six cordes. Pierre touche la première corde. Elle fait un son. Il sourit. Pierre essaie de tenir le manche de la guitare. Ses doigts ne sont pas forts. Pierre appuie sur une corde. C\'est difficile. Il joue une note. Le son est bon. Pierre est heureux. Il veut apprendre plus. Pierre pratique pendant dix minutes. Ses doigts font un peu mal. Mais Pierre se sent excité. Demain il pratiquera encore.',
    language: 'fr'
  },
  'de': {
    name: 'Hans',
    title: 'Hans Lernt Gitarre',
    description: 'Hans lernt zum ersten Mal Gitarre zu spielen',
    story: 'Heute nimmt Hans zum ersten Mal eine Gitarre in die Hand. Die Gitarre fühlt sich schwer in seinen Händen an. Hans setzt sich auf einen Stuhl und legt die Gitarre auf seinen Schoß. Er schaut auf die Saiten. Es gibt sechs Saiten. Hans berührt die erste Saite. Sie macht einen Ton. Er lächelt. Hans versucht, den Gitarrenhals zu halten. Seine Finger sind nicht stark. Hans drückt eine Saite nach unten. Es ist schwer. Er spielt eine Note. Der Ton ist gut. Hans ist glücklich. Er will mehr lernen. Hans übt zehn Minuten. Seine Finger tun ein wenig weh. Aber Hans fühlt sich aufgeregt. Morgen wird er wieder üben.',
    language: 'de'
  },
  'ja': {
    name: 'たかし',
    title: 'たかしがギターを習う',
    description: 'たかしが初めてギターを弾くことを学ぶ',
    story: '今日、たかしは初めてギターを手に取ります。ギターは手の中で重く感じます。たかしは椅子に座り、ギターを膝の上に置きます。彼は弦を見ます。六本の弦があります。たかしは最初の弦に触れます。音が出ます。彼は笑顔になります。たかしはギターのネックを持とうとします。彼の指は強くありません。たかしは弦を押さえます。難しいです。彼は一つの音を弾きます。音は良いです。たかしは嬉しいです。もっと学びたいと思います。たかしは十分間練習します。指が少し痛いです。でもたかしは興奮しています。明日また練習します。',
    language: 'ja'
  },
  'it': {
    name: 'Marco',
    title: 'Marco Impara la Chitarra',
    description: 'Marco impara a suonare la chitarra per la prima volta',
    story: 'Oggi, Marco prende una chitarra per la prima volta. La chitarra si sente pesante nelle sue mani. Marco si siede su una sedia e mette la chitarra sulle sue ginocchia. Guarda le corde. Ci sono sei corde. Marco tocca la prima corda. Fa un suono. Sorride. Marco prova a tenere il manico della chitarra. Le sue dita non sono forti. Marco preme una corda giù. È difficile. Suona una nota. Il suono è buono. Marco è felice. Vuole imparare di più. Marco pratica per dieci minuti. Le sue dita fanno un po\' male. Ma Marco si sente eccitato. Domani praticherà di nuovo.',
    language: 'it'
  },
  'ko': {
    name: '민수',
    title: '민수가 기타를 배우다',
    description: '민수가 처음으로 기타 치는 법을 배운다',
    story: '오늘, 민수는 처음으로 기타를 잡습니다. 기타가 손에서 무겁게 느껴집니다. 민수는 의자에 앉아서 기타를 무릎 위에 놓습니다. 그는 줄을 봅니다. 여섯 개의 줄이 있습니다. 민수는 첫 번째 줄을 만집니다. 소리가 납니다. 그는 웃습니다. 민수는 기타 넥을 잡으려고 합니다. 그의 손가락이 강하지 않습니다. 민수는 줄을 누릅니다. 어렵습니다. 그는 한 음을 연주합니다. 소리가 좋습니다. 민수는 행복합니다. 더 배우고 싶습니다. 민수는 십분간 연습합니다. 손가락이 조금 아픕니다. 하지만 민수는 흥분됩니다. 내일 다시 연습할 것입니다.',
    language: 'ko'
  },
  'zh-CN': {
    name: '小明',
    title: '小明学吉他',
    description: '小明第一次学习弹吉他',
    story: '今天，小明第一次拿起吉他。吉他在他手中感觉很重。小明坐在椅子上，把吉他放在膝盖上。他看着琴弦。有六根琴弦。小明碰触第一根琴弦。它发出声音。他笑了。小明试着握住吉他琴颈。他的手指不够强壮。小明按下一根琴弦。很难。他弹奏一个音符。声音很好。小明很高兴。他想学更多。小明练习了十分钟。他的手指有点疼。但小明感到兴奋。明天他会再次练习。',
    language: 'zh-CN'
  },
  'ru': {
    name: 'Дмитрий',
    title: 'Дмитрий Учится Играть на Гитаре',
    description: 'Дмитрий учится играть на гитаре в первый раз',
    story: 'Сегодня Дмитрий берёт гитару в руки в первый раз. Гитара кажется тяжёлой в его руках. Дмитрий садится на стул и кладёт гитару на колени. Он смотрит на струны. Есть шесть струн. Дмитрий касается первой струны. Она издаёт звук. Он улыбается. Дмитрий пытается держать гриф гитары. Его пальцы не сильные. Дмитрий нажимает струну вниз. Это трудно. Он играет одну ноту. Звук хороший. Дмитрий счастлив. Он хочет учиться больше. Дмитрий практикуется десять минут. Его пальцы немного болят. Но Дмитрий чувствует волнение. Завтра он будет практиковаться снова.',
    language: 'ru'
  },
  'hi': {
    name: 'राहुल',
    title: 'राहुल गिटार सीखता है',
    description: 'राहुल पहली बार गिटार बजाना सीखता है',
    story: 'आज, राहुल पहली बार गिटार उठाता है। गिटार उसके हाथों में भारी लगता है। राहुल एक कुर्सी पर बैठता है और गिटार को अपनी गोद में रखता है। वह तारों को देखता है। छह तार हैं। राहुल पहले तार को छूता है। यह आवाज करता है। वह मुस्कराता है। राहुल गिटार की गर्दन पकड़ने की कोशिश करता है। उसकी उंगलियां मजबूत नहीं हैं। राहुल एक तार को नीचे दबाता है। यह कठिन है। वह एक नोट बजाता है। आवाज अच्छी है। राहुल खुश है। वह और सीखना चाहता है। राहुल दस मिनट अभ्यास करता है। उसकी उंगलियों में थोड़ा दर्द होता है। लेकिन राहुल उत्साहित महसूस करता है। कल वह फिर अभ्यास करेगा।',
    language: 'hi'
  },
  'pt': {
    name: 'João',
    title: 'João Aprende Guitarra',
    description: 'João aprende a tocar guitarra pela primeira vez',
    story: 'Hoje, João pega numa guitarra pela primeira vez. A guitarra parece pesada nas suas mãos. João senta-se numa cadeira e põe a guitarra no seu colo. Olha para as cordas. Há seis cordas. João toca na primeira corda. Faz um som. Ele sorri. João tenta segurar o braço da guitarra. Os seus dedos não são fortes. João pressiona uma corda para baixo. É difícil. Toca uma nota. O som é bom. João está feliz. Quer aprender mais. João pratica durante dez minutos. Os seus dedos doem um pouco. Mas João sente-se entusiasmado. Amanhã praticará outra vez.',
    language: 'pt'
  },
  'nl': {
    name: 'Jan',
    title: 'Jan Leert Gitaar',
    description: 'Jan leert voor het eerst gitaar spelen',
    story: 'Vandaag pakt Jan voor het eerst een gitaar op. De gitaar voelt zwaar in zijn handen. Jan gaat op een stoel zitten en legt de gitaar op zijn schoot. Hij kijkt naar de snaren. Er zijn zes snaren. Jan raakt de eerste snaar aan. Het maakt een geluid. Hij glimlacht. Jan probeert de gitaarhals vast te houden. Zijn vingers zijn niet sterk. Jan drukt een snaar naar beneden. Het is moeilijk. Hij speelt een noot. Het geluid is goed. Jan is blij. Hij wil meer leren. Jan oefent tien minuten. Zijn vingers doen een beetje pijn. Maar Jan voelt zich opgewonden. Morgen zal hij weer oefenen.',
    language: 'nl'
  },
  'vi': {
    name: 'Nam',
    title: 'Nam Học Đàn Guitar',
    description: 'Nam học chơi đàn guitar lần đầu tiên',
    story: 'Hôm nay, Nam cầm đàn guitar lần đầu tiên. Đàn guitar cảm thấy nặng trong tay anh. Nam ngồi trên ghế và đặt đàn guitar lên đùi. Anh nhìn các dây đàn. Có sáu dây đàn. Nam chạm vào dây đầu tiên. Nó tạo ra âm thanh. Anh cười. Nam cố gắng cầm cần đàn guitar. Ngón tay anh không mạnh. Nam ấn một dây đàn xuống. Thật khó. Anh chơi một nốt nhạc. Âm thanh hay. Nam vui. Anh muốn học thêm. Nam luyện tập trong mười phút. Ngón tay anh hơi đau. Nhưng Nam cảm thấy phấn khích. Ngày mai anh sẽ luyện tập lại.',
    language: 'vi'
  },
  'tr': {
    name: 'Mehmet',
    title: 'Mehmet Gitar Öğreniyor',
    description: 'Mehmet ilk kez gitar çalmayı öğreniyor',
    story: 'Bugün, Mehmet ilk kez bir gitar alıyor eline. Gitar ellerinde ağır hissediliyor. Mehmet bir sandalyeye oturuyor ve gitarı kucağına koyuyor. Tellere bakıyor. Altı tel var. Mehmet ilk tele dokunuyor. Ses çıkarıyor. Gülümsüyor. Mehmet gitar sapını tutmaya çalışıyor. Parmakları güçlü değil. Mehmet bir teli aşağı bastırıyor. Zor. Bir nota çalıyor. Ses güzel. Mehmet mutlu. Daha çok öğrenmek istiyor. Mehmet on dakika çalışıyor. Parmakları biraz acıyor. Ama Mehmet heyecanlı hissediyor. Yarın tekrar çalışacak.',
    language: 'tr'
  },
  'id': {
    name: 'Andi',
    title: 'Andi Belajar Gitar',
    description: 'Andi belajar bermain gitar untuk pertama kali',
    story: 'Hari ini, Andi mengambil gitar untuk pertama kali. Gitar terasa berat di tangannya. Andi duduk di kursi dan meletakkan gitar di pangkuannya. Dia melihat senar-senar. Ada enam senar. Andi menyentuh senar pertama. Mengeluarkan suara. Dia tersenyum. Andi mencoba memegang leher gitar. Jari-jarinya tidak kuat. Andi menekan senar ke bawah. Sulit. Dia memainkan satu nada. Suaranya bagus. Andi senang. Dia ingin belajar lebih banyak. Andi berlatih selama sepuluh menit. Jari-jarinya sedikit sakit. Tapi Andi merasa bersemangat. Besok dia akan berlatih lagi.',
    language: 'id'
  },
  'pl': {
    name: 'Tomasz',
    title: 'Tomasz Uczy Się Gitary',
    description: 'Tomasz uczy się grać na gitarze po raz pierwszy',
    story: 'Dzisiaj Tomasz po raz pierwszy bierze gitarę do ręki. Gitara wydaje się ciężka w jego rękach. Tomasz siada na krześle i kładzie gitarę na kolanach. Patrzy na struny. Jest sześć strun. Tomasz dotyka pierwszej struny. Wydaje dźwięk. Uśmiecha się. Tomasz próbuje trzymać gryf gitary. Jego palce nie są silne. Tomasz naciska strunę w dół. To trudne. Gra jedną nutę. Dźwięk jest dobry. Tomasz jest szczęśliwy. Chce nauczyć się więcej. Tomasz ćwiczy przez dziesięć minut. Jego palce bolą trochę. Ale Tomasz czuje się podekscytowany. Jutro będzie ćwiczył znowu.',
    language: 'pl'
  },
  'ar': {
    name: 'أحمد',
    title: 'أحمد يتعلم الجيتار',
    description: 'أحمد يتعلم العزف على الجيتار لأول مرة',
    story: 'اليوم، يحمل أحمد جيتار لأول مرة. الجيتار يبدو ثقيلاً في يديه. أحمد يجلس على كرسي ويضع الجيتار على حجره. ينظر إلى الأوتار. هناك ستة أوتار. أحمد يلمس الوتر الأول. يصدر صوتاً. يبتسم. أحمد يحاول إمساك رقبة الجيتار. أصابعه ليست قوية. أحمد يضغط على وتر لأسفل. إنه صعب. يعزف نغمة واحدة. الصوت جيد. أحمد سعيد. يريد أن يتعلم المزيد. أحمد يتمرن لعشر دقائق. أصابعه تؤلم قليلاً. لكن أحمد يشعر بالإثارة. غداً سيتمرن مرة أخرى.',
    language: 'ar'
  },
  'th': {
    name: 'สมชาย',
    title: 'สมชายเรียนกีตาร์',
    description: 'สมชายเรียนเล่นกีตาร์เป็นครั้งแรก',
    story: 'วันนี้ สมชายหยิบกีตาร์เป็นครั้งแรก กีตาร์รู้สึกหนักในมือของเขา สมชายนั่งบนเก้าอี้และวางกีตาร์บนตัก เขามองไปที่สาย มีหกสาย สมชายแตะสายแรก มันทำเสียง เขายิ้ม สมชายพยายามจับคอกีตาร์ นิ้วของเขาไม่แข็งแรง สมชายกดสายลง มันยาก เขาเล่นโน้ตหนึ่ง เสียงดี สมชายมีความสุข เขาอยากเรียนรู้มากขึ้น สมชายฝึกสิบนาที นิ้วของเขาเจ็บเล็กน้อย แต่สมชายรู้สึกตื่นเต้น พรุ่งนี้เขาจะฝึกอีก',
    language: 'th'
  },
  'sw': {
    name: 'Juma',
    title: 'Juma Anajifunza Gitaa',
    description: 'Juma anajifunza kucheza gitaa kwa mara ya kwanza',
    story: 'Leo, Juma anachukua gitaa kwa mara ya kwanza. Gitaa linahisi zito mikononi mwake. Juma anakaa kwenye kiti na kuweka gitaa maguuni mwake. Anaangalia nyuzi. Kuna nyuzi sita. Juma anagusa uzi wa kwanza. Unatoa sauti. Anatabasamu. Juma anajaribu kushika shingo ya gitaa. Vidole vyake si vyenye nguvu. Juma anabonyeza uzi chini. Ni ngumu. Anacheza nota moja. Sauti ni nzuri. Juma ni mwenye furaha. Anataka kujifunza zaidi. Juma anafanya mazoezi kwa dakika kumi. Vidole vyake vinauma kidogo. Lakini Juma anahisi msisimko. Kesho atafanya mazoezi tena.',
    language: 'sw'
  },
  'bn': {
    name: 'রহিম',
    title: 'রহিম গিটার শেখে',
    description: 'রহিম প্রথমবার গিটার বাজানো শেখে',
    story: 'আজ, রহিম প্রথমবার একটি গিটার হাতে নেয়। গিটারটি তার হাতে ভারী মনে হয়। রহিম একটি চেয়ারে বসে এবং গিটারটি তার কোলে রাখে। সে তারগুলি দেখে। ছয়টি তার রয়েছে। রহিম প্রথম তারটি স্পর্শ করে। এটি একটি শব্দ করে। সে হাসে। রহিম গিটারের গলা ধরার চেষ্টা করে। তার আঙ্গুলগুলি শক্তিশালী নয়। রহিম একটি তার নিচে চাপে। এটি কঠিন। সে একটি নোট বাজায়। শব্দটি ভাল। রহিম খুশি। সে আরও শিখতে চায়। রহিম দশ মিনিট অনুশীলন করে। তার আঙ্গুলগুলি একটু ব্যথা করে। কিন্তু রহিম উত্তেজিত বোধ করে। কাল সে আবার অনুশীলন করবে।',
    language: 'bn'
  },
  'gu': {
    name: 'રાજ',
    title: 'રાજ ગિટાર શીખે છે',
    description: 'રાજ પ્રથમ વખત ગિટાર વગાડવાનું શીખે છે',
    story: 'આજે, રાજ પ્રથમ વખત ગિટાર હાથમાં લે છે. ગિટાર તેના હાથમાં ભારે લાગે છે. રાજ ખુરશી પર બેસે છે અને ગિટારને તેના ખોળામાં મૂકે છે. તે તારોને જુએ છે. છ તારો છે. રાજ પહેલા તારને સ્પર્શ કરે છે. તે અવાજ કરે છે. તે સ્મિત કરે છે. રાજ ગિટારની ગરદન પકડવાનો પ્રયાસ કરે છે. તેની આંગળીઓ મજબૂત નથી. રાજ એક તારને નીચે દબાવે છે. તે મુશ્કેલ છે. તે એક નોટ વગાડે છે. અવાજ સારો છે. રાજ ખુશ છે. તે વધુ શીખવા માંગે છે. રાજ દસ મિનિટ પ્રેક્ટિસ કરે છે. તેની આંગળીઓ થોડી દુખે છે. પણ રાજ ઉત્સાહિત લાગે છે. કાલે તે ફરીથી પ્રેક્ટિસ કરશે.',
    language: 'gu'
  },
  'kn': {
    name: 'ರಾಜ್',
    title: 'ರಾಜ್ ಗಿಟಾರ್ ಕಲಿಯುತ್ತಾನೆ',
    description: 'ರಾಜ್ ಮೊದಲ ಬಾರಿಗೆ ಗಿಟಾರ್ ವಾದನೆ ಕಲಿಯುತ್ತಾನೆ',
    story: 'ಇಂದು, ರಾಜ್ ಮೊದಲ ಬಾರಿಗೆ ಗಿಟಾರ್ ಅನ್ನು ಕೈಗೆ ತೆಗೆದುಕೊಳ್ಳುತ್ತಾನೆ. ಗಿಟಾರ್ ಅವನ ಕೈಯಲ್ಲಿ ಭಾರವಾಗಿ ಅನಿಸುತ್ತದೆ. ರಾಜ್ ಕುರ್ಚಿಯ ಮೇಲೆ ಕುಳಿತು ಗಿಟಾರ್ ಅನ್ನು ತನ್ನ ಮಡಿಲಲ್ಲಿ ಇಡುತ್ತಾನೆ. ಅವನು ತಂತಿಗಳನ್ನು ನೋಡುತ್ತಾನೆ. ಆರು ತಂತಿಗಳಿವೆ. ರಾಜ್ ಮೊದಲ ತಂತಿಯನ್ನು ಸ್ಪರ್ಶಿಸುತ್ತಾನೆ. ಅದು ಧ್ವನಿ ಮಾಡುತ್ತದೆ. ಅವನು ನಗುತ್ತಾನೆ. ರಾಜ್ ಗಿಟಾರ್ ಕುತ್ತಿಗೆಯನ್ನು ಹಿಡಿಯಲು ಪ್ರಯತ್ನಿಸುತ್ತಾನೆ. ಅವನ ಬೆರಳುಗಳು ಬಲವಾಗಿಲ್ಲ. ರಾಜ್ ತಂತಿಯನ್ನು ಕೆಳಗೆ ಒತ್ತುತ್ತಾನೆ. ಅದು ಕಷ್ಟ. ಅವನು ಒಂದು ನೋಟು ನುಡಿಸುತ್ತಾನೆ. ಧ್ವನಿ ಚೆನ್ನಾಗಿದೆ. ರಾಜ್ ಸಂತೋಷವಾಗಿದ್ದಾನೆ. ಅವನು ಹೆಚ್ಚು ಕಲಿಯಲು ಬಯಸುತ್ತಾನೆ. ರಾಜ್ ಹತ್ತು ನಿಮಿಷಗಳ ಕಾಲ ಅಭ್ಯಾಸ ಮಾಡುತ್ತಾನೆ. ಅವನ ಬೆರಳುಗಳು ಸ್ವಲ್ಪ ನೋವುತ್ತವೆ. ಆದರೆ ರಾಜ್ ಉತ್ಸಾಹದಿಂದ ಇದ್ದಾನೆ. ನಾಳೆ ಅವನು ಮತ್ತೆ ಅಭ್ಯಾಸ ಮಾಡುತ್ತಾನೆ.',
    language: 'kn'
  },
  'ml': {
    name: 'രവി',
    title: 'രവി ഗിറ്റാർ പഠിക്കുന്നു',
    description: 'രവി ആദ്യമായി ഗിറ്റാർ വായിക്കാൻ പഠിക്കുന്നു',
    story: 'ഇന്ന്, രവി ആദ്യമായി ഒരു ഗിറ്റാർ കൈയിലെടുക്കുന്നു. ഗിറ്റാർ അവന്റെ കൈകളിൽ ഭാരമായി തോന്നുന്നു. രവി ഒരു കസേരയിൽ ഇരുന്ന് ഗിറ്റാർ തന്റെ മടിയിൽ വയ്ക്കുന്നു. അവൻ തന്ത്രികൾ നോക്കുന്നു. ആറ് തന്ത്രികളുണ്ട്. രവി ആദ്യത്തെ തന്ത്രി സ്പർശിക്കുന്നു. അത് ശബ്ദം ഉണ്ടാക്കുന്നു. അവൻ പുഞ്ചിരിക്കുന്നു. രവി ഗിറ്റാറിന്റെ കഴുത്ത് പിടിക്കാൻ ശ്രമിക്കുന്നു. അവന്റെ വിരലുകൾ ശക്തമല്ല. രവി ഒരു തന്ത്രി താഴേക്ക് അമർത്തുന്നു. അത് ബുദ്ധിമുട്ടാണ്. അവൻ ഒരു സ്വരം വായിക്കുന്നു. ശബ്ദം നല്ലതാണ്. രവി സന്തോഷവാനാണ്. അവൻ കൂടുതൽ പഠിക്കാൻ ആഗ്രഹിക്കുന്നു. രവി പത്ത് മിനിറ്റ് അഭ്യസിക്കുന്നു. അവന്റെ വിരലുകൾ അല്പം വേദനിക്കുന്നു. പക്ഷേ രവി ആവേശം അനുഭവിക്കുന്നു. നാളെ അവൻ വീണ്ടും അഭ്യസിക്കും.',
    language: 'ml'
  },
  'mr': {
    name: 'अर्जुन',
    title: 'अर्जुन गिटार शिकतो',
    description: 'अर्जुन पहिल्यांदाच गिटार वाजवायला शिकतो',
    story: 'आज, अर्जुन पहिल्यांदाच गिटार हातात घेतो. गिटार त्याच्या हातात जड वाटतो. अर्जुन खुर्चीवर बसतो आणि गिटार त्याच्या मांडीवर ठेवतो. तो तारा पाहतो. सहा तार आहेत. अर्जुन पहिला तार स्पर्श करतो. त्यातून आवाज येतो. तो हसतो. अर्जुन गिटारची मान धरण्याचा प्रयत्न करतो. त्याची बोटे मजबूत नाहीत. अर्जुन एक तार खाली दाबतो. ते कठीण आहे. तो एक स्वर वाजवतो. आवाज चांगला आहे. अर्जुन आनंदी आहे. त्याला अधिक शिकायचे आहे. अर्जुन दहा मिनिटे सराव करतो. त्याच्या बोटांना थोडे दुखते. पण अर्जुनला उत्साह वाटतो. उद्या तो पुन्हा सराव करेल.',
    language: 'mr'
  },
  'ta': {
    name: 'கார்த்திக்',
    title: 'கார்த்திக் கிட்டார் கற்கிறான்',
    description: 'கார்த்திக் முதல் முறையாக கிட்டார் வாசிக்க கற்றுக்கொள்கிறான்',
    story: 'இன்று, கார்த்திக் முதல் முறையாக ஒரு கிட்டாரை கையில் எடுக்கிறான். கிட்டார் அவன் கைகளில் கனமாக உணர்கிறது. கார்த்திக் ஒரு நாற்காலியில் அமர்ந்து கிட்டாரை தன் மடியில் வைக்கிறான். அவன் நாணங்களைப் பார்க்கிறான். ஆறு நாணங்கள் உள்ளன. கார்த்திக் முதல் நாணத்தைத் தொடுகிறான். அது ஒலி எழுப்புகிறது. அவன் புன்னகைக்கிறான். கார்த்திக் கிட்டாரின் கழுத்தைப் பிடிக்க முயற்சிக்கிறான். அவன் விரல்கள் வலுவாக இல்லை. கார்த்திக் ஒரு நாணத்தை கீழே அழுத்துகிறான். அது கடினமாக உள்ளது. அவன் ஒரு ஸ்வரம் வாசிக்கிறான். ஒலி நன்றாக உள்ளது. கார்த்திக் மகிழ்ச்சியாக உள்ளான். அவன் மேலும் கற்க விரும்புகிறான். கார்த்திக் பத்து நிமிடங்கள் பயிற்சி செய்கிறான். அவன் விரல்கள் சற்று வலிக்கின்றன. ஆனால் கார்த்திக் உற்சாகமாக உணர்கிறான். நாளை அவன் மீண்டும் பயிற்சி செய்வான்.',
    language: 'ta'
  },
  'te': {
    name: 'విజయ్',
    title: 'విజయ్ గిటార్ నేర్చుకుంటున్నాడు',
    description: 'విజయ్ మొదటిసారిగా గిటార్ వాయించడం నేర్చుకుంటున్నాడు',
    story: 'ఈరోజు, విజయ్ మొదటిసారిగా గిటార్‌ను చేతిలోకి తీసుకుంటాడు. గిటార్ అతని చేతుల్లో బరువుగా అనిపిస్తుంది. విజయ్ కుర్చీపై కూర్చుని గిటార్‌ను తన ఒడిలో పెట్టుకుంటాడు. అతను తీగలను చూస్తాడు. ఆరు తీగలు ఉన్నాయి. విజయ్ మొదటి తీగను తాకుతాడు. అది శబ్దం చేస్తుంది. అతను నవ్వుతాడు. విజయ్ గిటార్ మెడను పట్టుకోవడానికి ప్రయత్నిస్తాడు. అతని వేళ్లు బలంగా లేవు. విజయ్ ఒక తీగను కిందికి నొక్కుతాడు. అది కష్టం. అతను ఒక స్వరం వాయిస్తాడు. శబ్దం బాగుంది. విజయ్ సంతోషంగా ఉన్నాడు. అతను మరింత నేర్చుకోవాలని అనుకుంటున్నాడు. విజయ్ పది నిమిషాలు అభ్యసిస్తాడు. అతని వేళ్లు కొంచెం నొప్పిస్తున్నాయి. కానీ విజయ్ ఉత్సాహంగా అనుభవిస్తున్నాడు. రేపు అతను మళ్లీ అభ్యసిస్తాడు.',
    language: 'te'
  },
  'ur': {
    name: 'احمد',
    title: 'احمد گٹار سیکھتا ہے',
    description: 'احمد پہلی بار گٹار بجانا سیکھتا ہے',
    story: 'آج، احمد پہلی بار گٹار ہاتھ میں لیتا ہے۔ گٹار اس کے ہاتھوں میں بھاری لگتا ہے۔ احمد کرسی پر بیٹھتا ہے اور گٹار کو اپنی گود میں رکھتا ہے۔ وہ تاروں کو دیکھتا ہے۔ چھ تار ہیں۔ احمد پہلا تار چھوتا ہے۔ یہ آواز کرتا ہے۔ وہ مسکراتا ہے۔ احمد گٹار کی گردن پکڑنے کی کوشش کرتا ہے۔ اس کی انگلیاں مضبوط نہیں ہیں۔ احمد ایک تار کو نیچے دباتا ہے۔ یہ مشکل ہے۔ وہ ایک نوٹ بجاتا ہے۔ آواز اچھی ہے۔ احمد خوش ہے۔ وہ مزید سیکھنا چاہتا ہے۔ احمد دس منٹ مشق کرتا ہے۔ اس کی انگلیاں تھوڑی دکھتی ہیں۔ لیکن احمد پرجوش محسوس کرتا ہے۔ کل وہ پھر مشق کرے گا۔',
    language: 'ur'
  },
  'uk': {
    name: 'Михайло',
    title: 'Михайло Вчиться Грати на Гітарі',
    description: 'Михайло вперше вчиться грати на гітарі',
    story: 'Сьогодні Михайло вперше бере гітару в руки. Гітара здається важкою в його руках. Михайло сідає на стілець і кладе гітару собі на коліна. Він дивиться на струни. Є шість струн. Михайло торкається першої струни. Вона видає звук. Він посміхається. Михайло намагається тримати гриф гітари. Його пальці не сильні. Михайло натискає струну вниз. Це важко. Він грає одну ноту. Звук хороший. Михайло щасливий. Він хоче вивчити більше. Михайло практикує десять хвилин. Його пальці трохи болять. Але Михайло відчуває захоплення. Завтра він буде практикувати знову.',
    language: 'uk'
  }
};

const DebugStory = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState('');
  const [showError, setShowError] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [currentGeneratingLanguage, setCurrentGeneratingLanguage] = useState<string | null>(null);
  const [createdStories, setCreatedStories] = useState<{[key: string]: {id: string, title: string, timestamp: string}}>({}); // Track created stories

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const user = await account.get();
        if (!cancelled && user?.$id) setUserId(user.$id);
      } catch {}
    })();
    return () => { cancelled = true; };
  }, []);

  const handleRegenerate = () => {
    setShowError(false);
    setError(null);
    setLogs([]);
    setCurrentGeneratingLanguage(null);
  };

  const clearCreatedStories = () => {
    setCreatedStories({});
  };

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
  };

  const generateStoryForLanguage = async (langCode: string) => {
    if (!HARDCODED_STORIES[langCode as keyof typeof HARDCODED_STORIES]) {
      setError(`Story not available for language: ${langCode}`);
      return;
    }

    setCurrentGeneratingLanguage(langCode);
    setLogs([]);
    setLoading(true);
    setError(null);
    
    try {
      addLog(`🚀 Starting story generation for language: ${langCode}`);
      const storyData = HARDCODED_STORIES[langCode as keyof typeof HARDCODED_STORIES];
      const level = 0; // Fixed level for debugging (A1)
      const privacy = false; // Public stories

      addLog(`📖 Using hardcoded story: "${storyData.title}" by ${storyData.name}`);
      addLog(`🎯 Level: A1 (${level}), Privacy: ${privacy ? 'Private' : 'Public'}`);

      // Split story into sentences (simple split by periods for now)
      const sentences = storyData.story.split(/\. /).map((sentence, index, array) => {
        if (index < array.length - 1) {
          return sentence + '.';
        }
        return sentence;
      }).filter(sentence => sentence.trim().length > 0);

      addLog(`✂️ Split story into ${sentences.length} sentences`);

      // Process sentences in background
      addLog(`🔄 Starting sentence processing...`);
      const sentencePromises = sentences.map((sentence: string, i: number) => {
        return processSentence({
          sentence,
          language: langCode,
        })
          .then(processed => {
            addLog(`✅ Processed sentence ${i + 1}/${sentences.length}: "${sentence.substring(0, 30)}..."`);
            return { type: 'sentence', ...processed, key: `s-${i}` };
          })
          .catch(err => {
            addLog(`❌ Failed to process sentence ${i + 1}: ${err?.message || 'Unknown error'}`);
            return { type: 'error', error: err?.message || 'Failed to process sentence', sentence, key: `e-${i}` };
          });
      });

      // Skip audio generation for B2+ levels (level 3 and above)
      const shouldGenerateAudio = level < 3;
      addLog(`🎵 Audio generation: ${shouldGenerateAudio ? 'Enabled' : 'Disabled (B2+ level)'}`);
      
      addLog(`⏳ Waiting for sentence processing and audio generation...`);
      const [results, audio] = await Promise.all([
        Promise.all(sentencePromises),
        shouldGenerateAudio ? generateStoryAudio(storyData.story, langCode).catch((err) => {
          addLog(`❌ Audio generation failed: ${err?.message || 'Unknown error'}`);
          return null;
        }) : Promise.resolve(null),
      ]);

      addLog(`✅ Sentence processing completed: ${results.length} results`);
      if (shouldGenerateAudio) {
        addLog(`🎵 Audio generation ${audio ? 'completed' : 'failed'}`);
        if (audio) {
          addLog(`🎤 Voice: ${audio.voiceName || 'Unknown'}, Audio ID: ${audio.audioID || 'None'}`);
        }
      }

      // Save story to database
      if (APPWRITE_RESOURCE_DATABASE_ID && APPWRITE_STORY_COLLECTION_ID) {
        addLog(`💾 Saving story to database...`);
        const docId = ID.unique();
        const docData: any = {
          story: storyData.story,
          sentences: sentences,
          level: level,
          premium: false, // Set premium to false
          creator: userId,
          language: langCode,
          private: false, // Set private to false
          description: storyData.description,
          name: storyData.title,
          read: 0,
        };
        
        // Set audioID based on level and audio generation result
        if (shouldGenerateAudio && audio && audio.audioID) {
          docData.audioID = audio.audioID;
        } else {
          docData.audioID = "unavailable";
        }
        
        if (audio && audio.voiceName) docData.voice = audio.voiceName;
        
        await databases.createDocument(
          APPWRITE_RESOURCE_DATABASE_ID,
          APPWRITE_STORY_COLLECTION_ID,
          docId,
          docData
        );
        
        addLog(`✅ Story saved successfully! Document ID: ${docId}`);
        addLog(`🎉 Story creation completed! Ready to create another story.`);
        
        // Add to created stories list
        setCreatedStories(prev => ({
          ...prev,
          [langCode]: {
            id: docId,
            title: storyData.title,
            timestamp: new Date().toLocaleTimeString()
          }
        }));
        
      } else {
        addLog(`❌ Database configuration missing - cannot save story`);
      }
    } catch (err: any) {
      addLog(`❌ Fatal error: ${err?.message || 'Failed to generate story'}`);
      setError(err?.message || 'Failed to generate story.');
    } finally {
      setLoading(false);
      setCurrentGeneratingLanguage(null);
    }
  };

  // Show error screen if something went wrong
  if (showError) {
    return <ErrorContent onRegenerate={handleRegenerate} />;
  }

  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/mini-stories.png')}
        label="Debug Stories"
        onBackPress={() => router.replace('/(features)/(miniStories)/miniStories')}
      />
      
      <ScrollView className="flex-1 bg-white" contentContainerStyle={{ padding: 16 }}>
        <View className="items-center mb-6">
          <Image source={require('@/assets/images/creative-writing.png')} style={{ width: 120, height: 120 }} resizeMode="contain" />
          <Text className="text-2xl font-bold text-center mt-4 mb-2">Debug Story Generator</Text>
          <Text className="text-gray-600 text-center mb-4">
            Test hardcoded cat adoption stories for all 28 languages
          </Text>
        </View>

        {error && (
          <View className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <Text className="text-red-600">{error}</Text>
          </View>
        )}

        {/* Created Stories Section */}
        {Object.keys(createdStories).length > 0 && (
          <View className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-green-800 font-semibold text-lg">✅ Created Stories</Text>
              <TouchableOpacity
                onPress={clearCreatedStories}
                className="bg-green-100 px-3 py-1 rounded-full"
              >
                <Text className="text-green-700 text-sm font-medium">Clear</Text>
              </TouchableOpacity>
            </View>
            <View className="space-y-2">
              {Object.entries(createdStories).map(([langCode, story]) => (
                <View key={langCode} className="bg-white rounded-lg p-3 border border-green-100">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className="font-medium text-gray-800">{story.title}</Text>
                      <Text className="text-sm text-gray-600 mt-1">
                        Language: {langCode.toUpperCase()} • Created: {story.timestamp}
                      </Text>
                    </View>
                    <Text className="text-green-600 text-lg">✓</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        <View className="space-y-3">
          {Object.entries(HARDCODED_STORIES).map(([langCode, storyData]) => (
            <View key={langCode} className="space-y-2">
              <TouchableOpacity
                className="bg-gray-50 border border-gray-200 rounded-lg p-4 active:bg-gray-100"
                onPress={() => generateStoryForLanguage(langCode)}
                disabled={loading && currentGeneratingLanguage === langCode}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <Text className="text-lg font-semibold text-gray-800">{storyData.title}</Text>
                    <Text className="text-sm text-gray-600 mt-1">{storyData.description}</Text>
                    <View className="flex-row items-center mt-2">
                      <Text className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {langCode.toUpperCase()}
                      </Text>
                      <Text className="text-xs text-gray-500 ml-2">
                        Character: {storyData.name}
                      </Text>
                      {loading && currentGeneratingLanguage === langCode && (
                        <Text className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded ml-2">
                          GENERATING...
                        </Text>
                      )}
                      {createdStories[langCode] && (
                        <Text className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded ml-2">
                          ✓ CREATED
                        </Text>
                      )}
                    </View>
                  </View>
                  <View className="w-8 h-8 bg-indigo-100 rounded-full items-center justify-center ml-3">
                    <Text className="text-indigo-600 font-bold">
                      {loading && currentGeneratingLanguage === langCode ? '⏳' : 
                       createdStories[langCode] ? '✓' : '▶'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
              
              {/* Show logs for the currently generating language */}
              {currentGeneratingLanguage === langCode && logs.length > 0 && (
                <View className="bg-gray-900 rounded-lg p-3 mt-2">
                  <Text className="text-xs text-green-400 font-mono mb-2">Debug Console:</Text>
                  <ScrollView 
                    className="max-h-48" 
                    showsVerticalScrollIndicator={true}
                    nestedScrollEnabled={true}
                  >
                    {logs.map((log, index) => (
                      <Text key={index} className="text-xs text-gray-300 font-mono leading-relaxed">
                        {log}
                      </Text>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
          ))}
        </View>

        <View className="mt-8 p-4 bg-blue-50 rounded-lg">
          <Text className="text-sm text-blue-800 font-medium mb-2">Debug Information:</Text>
          <Text className="text-xs text-blue-700">
            • Each story features a culturally appropriate character name{'\n'}
            • All stories use the "cat adoption" theme with local variations{'\n'}
            • Stories are hardcoded to level A2 (1) for consistent testing{'\n'}
            • Audio generation is enabled for A1, A2, and B1 levels{'\n'}
            • Each click will create a new story in the database
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default DebugStory; 