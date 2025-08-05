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
    name: 'Emma',
    title: 'Emma Adopts a Cat',
    description: 'Emma adopts a cat from the local shelter',
    story: 'Today, Emma takes a quiet but meaningful step—she\'s adopting her first cat from the local shelter. The shelter is filled with many animals looking for homes. Emma walks through the rows of cages, looking at each cat carefully. A small orange tabby catches her eye. The cat purrs softly when Emma approaches. "This is the one," Emma thinks to herself. She fills out the adoption papers and pays the fee. The staff helps her prepare a carrier for the journey home. Emma names her new companion Mango because of his beautiful orange coat. As they drive home together, Emma feels excited about this new chapter in her life.',
    language: 'en'
  },
  'es': {
    name: 'Elena',
    title: 'Elena Adopta un Gato',
    description: 'Elena adopta un gato del refugio local',
    story: 'Hoy, Elena da un paso silencioso pero significativo: va a adoptar su primer gato del refugio local. El refugio está lleno de muchos animales buscando hogares. Elena camina por las filas de jaulas, mirando cada gato cuidadosamente. Un pequeño gato atigrado naranja llama su atención. El gato ronronea suavemente cuando Elena se acerca. "Este es el indicado," piensa Elena para sí misma. Llena los papeles de adopción y paga la tarifa. El personal la ayuda a preparar una transportadora para el viaje a casa. Elena nombra a su nuevo compañero Mango por su hermoso pelaje naranja. Mientras conducen juntos a casa, Elena se siente emocionada por este nuevo capítulo en su vida.',
    language: 'es'
  },
  'fr': {
    name: 'Marie',
    title: 'Marie Adopte un Chat',
    description: 'Marie adopte un chat du refuge local',
    story: 'Aujourd\'hui, Marie franchit une étape silencieuse mais significative : elle adopte son premier chat du refuge local. Le refuge est rempli de nombreux animaux cherchant des foyers. Marie marche dans les rangées de cages, regardant chaque chat attentivement. Un petit chat tigré orange attire son attention. Le chat ronronne doucement quand Marie s\'approche. "C\'est celui-ci," pense Marie en elle-même. Elle remplit les papiers d\'adoption et paie les frais. Le personnel l\'aide à préparer une cage de transport pour le voyage à la maison. Marie nomme son nouveau compagnon Mango à cause de son beau pelage orange. Alors qu\'ils rentrent ensemble à la maison, Marie se sent excitée par ce nouveau chapitre de sa vie.',
    language: 'fr'
  },
  'de': {
    name: 'Anna',
    title: 'Anna Adoptiert eine Katze',
    description: 'Anna adoptiert eine Katze aus dem örtlichen Tierheim',
    story: 'Heute macht Anna einen stillen, aber bedeutsamen Schritt: Sie adoptiert ihre erste Katze aus dem örtlichen Tierheim. Das Tierheim ist voller Tiere, die ein Zuhause suchen. Anna geht durch die Reihen von Käfigen und betrachtet jede Katze sorgfältig. Eine kleine orange getigerte Katze fällt ihr ins Auge. Die Katze schnurrt leise, als Anna sich nähert. "Das ist die Richtige," denkt Anna bei sich. Sie füllt die Adoptionspapiere aus und bezahlt die Gebühr. Das Personal hilft ihr, eine Transportbox für die Heimreise vorzubereiten. Anna nennt ihren neuen Begleiter Mango wegen seines schönen orangefarbenen Fells. Während sie zusammen nach Hause fahren, fühlt sich Anna aufgeregt über dieses neue Kapitel in ihrem Leben.',
    language: 'de'
  },
  'ja': {
    name: 'さくら',
    title: 'さくらが猫を飼う',
    description: 'さくらが地元の保護施設から猫を引き取る',
    story: '今日、さくらは静かで意味のある一歩を踏み出します。地元の保護施設から初めての猫を引き取るのです。保護施設には家を探している多くの動物がいます。さくらはケージの列を歩き、それぞれの猫を注意深く見ています。小さなオレンジ色のトラ猫が彼女の目を引きます。さくらが近づくと、その猫は静かにゴロゴロと鳴きます。「この子だ」とさくらは心の中で思います。彼女は養子縁組の書類に記入し、料金を支払います。スタッフは家への旅のためにキャリアーを準備するのを手伝ってくれます。さくらは美しいオレンジ色の毛のために、新しい仲間にマンゴーと名前を付けます。一緒に家に向かう車の中で、さくらは人生の新しい章に興奮を感じています。',
    language: 'ja'
  },
  'it': {
    name: 'Sofia',
    title: 'Sofia Adotta un Gatto',
    description: 'Sofia adotta un gatto dal rifugio locale',
    story: 'Oggi, Sofia compie un passo silenzioso ma significativo: sta adottando il suo primo gatto dal rifugio locale. Il rifugio è pieno di molti animali in cerca di casa. Sofia cammina tra le file di gabbie, osservando ogni gatto attentamente. Un piccolo gatto tigrato arancione cattura la sua attenzione. Il gatto fa le fusa dolcemente quando Sofia si avvicina. "Questo è quello giusto," pensa Sofia tra sé. Compila i documenti di adozione e paga la tariffa. Il personale la aiuta a preparare un trasportino per il viaggio a casa. Sofia chiama il suo nuovo compagno Mango per il suo bellissimo pelo arancione. Mentre guidano insieme verso casa, Sofia si sente eccitata per questo nuovo capitolo della sua vita.',
    language: 'it'
  },
  'ko': {
    name: '지은',
    title: '지은이가 고양이를 입양하다',
    description: '지은이가 지역 보호소에서 고양이를 입양하다',
    story: '오늘, 지은이는 조용하지만 의미 있는 발걸음을 내딛습니다. 지역 보호소에서 첫 번째 고양이를 입양하는 것입니다. 보호소는 집을 찾고 있는 많은 동물들로 가득합니다. 지은이는 우리들 사이를 걸으며 각각의 고양이를 주의 깊게 봅니다. 작은 주황색 줄무늬 고양이가 그녀의 눈에 들어옵니다. 지은이가 다가가자 고양이가 부드럽게 그르렁거립니다. "이 아이다"라고 지은이는 마음속으로 생각합니다. 그녀는 입양 서류를 작성하고 비용을 지불합니다. 직원들이 집으로 가는 여행을 위해 이동장을 준비하는 것을 도와줍니다. 지은이는 아름다운 주황색 털 때문에 새로운 동반자를 망고라고 이름 짓습니다. 함께 집으로 운전해 가면서 지은이는 인생의 새로운 장에 대해 흥분을 느낍니다.',
    language: 'ko'
  },
  'zh-CN': {
    name: '美美',
    title: '美美收养一只猫',
    description: '美美从当地收容所收养一只猫',
    story: '今天，美美迈出了一个安静但有意义的步伐——她要从当地收容所收养她的第一只猫。收容所里有许多寻找家庭的动物。美美走过一排排笼子，仔细看着每只猫。一只小橙色虎斑猫吸引了她的注意。当美美走近时，猫咪轻声呼噜。"就是这只了，"美美心里想。她填写收养文件并支付费用。工作人员帮她准备了一个用于回家旅程的载物箱。美美因为它美丽的橙色毛发而给她的新伙伴取名芒果。当他们一起开车回家时，美美对生活中的这个新篇章感到兴奋。',
    language: 'zh-CN'
  },
  'ru': {
    name: 'Анна',
    title: 'Анна Усыновляет Кота',
    description: 'Анна усыновляет кота из местного приюта',
    story: 'Сегодня Анна делает тихий, но значимый шаг — она усыновляет своего первого кота из местного приюта. Приют полон многих животных, ищущих дом. Анна идёт по рядам клеток, внимательно рассматривая каждого кота. Маленький рыжий полосатый кот привлекает её внимание. Кот тихо мурлычет, когда Анна подходит. "Это тот самый," думает Анна про себя. Она заполняет документы об усыновлении и платит взнос. Персонал помогает ей приготовить переноску для поездки домой. Анна называет своего нового спутника Манго из-за его прекрасной рыжей шерсти. Пока они едут домой вместе, Анна чувствует волнение о новой главе в своей жизни.',
    language: 'ru'
  },
  'hi': {
    name: 'प्रिया',
    title: 'प्रिया बिल्ली गोद लेती है',
    description: 'प्रिया स्थानीय शेल्टर से बिल्ली गोद लेती है',
    story: 'आज, प्रिया एक शांत लेकिन अर्थपूर्ण कदम उठा रही है—वह स्थानीय शेल्टर से अपनी पहली बिल्ली गोद ले रही है। शेल्टर में घर खोजने वाले कई जानवर हैं। प्रिया पिंजरों की कतारों से गुजरती है, हर बिल्ली को ध्यान से देखती है। एक छोटी नारंगी धारीदार बिल्ली उसका ध्यान आकर्षित करती है। जब प्रिया पास आती है तो बिल्ली धीरे से गुर्राती है। "यह वही है," प्रिया अपने मन में सोचती है। वह गोद लेने के कागजात भरती है और फीस देती है। स्टाफ उसे घर की यात्रा के लिए कैरियर तैयार करने में मदद करता है। प्रिया अपने नए साथी का नाम उसके सुंदर नारंगी कोट के कारण आम रखती है। जब वे एक साथ घर गाड़ी चलाते हैं, प्रिया अपने जीवन के इस नए अध्याय के बारे में उत्साहित महसूस करती है।',
    language: 'hi'
  },
  'pt': {
    name: 'Ana',
    title: 'Ana Adopta um Gato',
    description: 'Ana adopta um gato do abrigo local',
    story: 'Hoje, Ana dá um passo silencioso mas significativo—está a adoptar o seu primeiro gato do abrigo local. O abrigo está cheio de muitos animais à procura de lar. Ana caminha pelas filas de gaiolas, olhando para cada gato cuidadosamente. Um pequeno gato riscado laranja chama a sua atenção. O gato ronrona suavemente quando Ana se aproxima. "Este é o certo," pensa Ana consigo mesma. Ela preenche os papéis de adopção e paga a taxa. A equipa ajuda-a a preparar uma transportadora para a viagem para casa. Ana chama ao seu novo companheiro Manga por causa da sua bela pelagem laranja. Enquanto conduzem juntos para casa, Ana sente-se animada com este novo capítulo da sua vida.',
    language: 'pt'
  },
  'nl': {
    name: 'Emma',
    title: 'Emma Adopteert een Kat',
    description: 'Emma adopteert een kat uit het plaatselijke asiel',
    story: 'Vandaag zet Emma een stille maar betekenisvolle stap—ze adopteert haar eerste kat uit het plaatselijke asiel. Het asiel zit vol met veel dieren die een thuis zoeken. Emma loopt door de rijen kooien en kijkt elke kat aandachtig. Een kleine oranje gestreepte kat trekt haar aandacht. De kat spint zachtjes wanneer Emma nadert. "Dit is de juiste," denkt Emma bij zichzelf. Ze vult de adoptiepapieren in en betaalt de vergoeding. Het personeel helpt haar een reismand voor te bereiden voor de reis naar huis. Emma noemt haar nieuwe metgezel Mango vanwege zijn prachtige oranje vacht. Terwijl ze samen naar huis rijden, voelt Emma zich opgewonden over dit nieuwe hoofdstuk in haar leven.',
    language: 'nl'
  },
  'vi': {
    name: 'Linh',
    title: 'Linh Nhận Nuôi Một Con Mèo',
    description: 'Linh nhận nuôi một con mèo từ trại cứu hộ địa phương',
    story: 'Hôm nay, Linh thực hiện một bước đi yên lặng nhưng có ý nghĩa—cô ấy đang nhận nuôi con mèo đầu tiên từ trại cứu hộ địa phương. Trại cứu hộ có rất nhiều động vật đang tìm kiếm nhà. Linh đi qua các hàng lồng, quan sát từng con mèo một cách cẩn thận. Một con mèo vằn nhỏ màu cam thu hút sự chú ý của cô. Con mèo kêu rù rù nhẹ nhàng khi Linh tiến lại gần. "Đây là con đúng rồi," Linh nghĩ thầm. Cô điền vào giấy tờ nhận nuôi và trả phí. Nhân viên giúp cô chuẩn bị lồng vận chuyển cho chuyến đi về nhà. Linh đặt tên cho người bạn đồng hành mới của mình là Xoài vì bộ lông cam đẹp của nó. Khi họ cùng nhau lái xe về nhà, Linh cảm thấy hứng thú về chương mới này trong cuộc đời mình.',
    language: 'vi'
  },
  'tr': {
    name: 'Ayşe',
    title: 'Ayşe Bir Kedi Sahipleniyor',
    description: 'Ayşe yerel barınaktan bir kedi sahipleniyor',
    story: 'Bugün, Ayşe sessiz ama anlamlı bir adım atıyor—yerel barınaktan ilk kedisini sahipleniyor. Barınak ev arayan birçok hayvanla dolu. Ayşe kafes sıralarında yürüyor, her kediyi dikkatle inceliyor. Küçük turuncu çizgili bir kedi dikkatini çekiyor. Ayşe yaklaştığında kedi usulca mırıldanıyor. "Bu o," diye düşünüyor Ayşe kendi kendine. Sahiplenme evraklarını dolduruyor ve ücreti ödüyor. Personel eve yolculuk için taşıyıcı hazırlamasına yardım ediyor. Ayşe güzel turuncu tüyü yüzünden yeni arkadaşına Mango adını veriyor. Eve birlikte giderlerken, Ayşe hayatındaki bu yeni bölüm için heyecanlı hissediyor.',
    language: 'tr'
  },
  'id': {
    name: 'Sari',
    title: 'Sari Mengadopsi Kucing',
    description: 'Sari mengadopsi kucing dari tempat penampungan lokal',
    story: 'Hari ini, Sari mengambil langkah yang tenang namun bermakna—dia mengadopsi kucing pertamanya dari tempat penampungan lokal. Tempat penampungan dipenuhi dengan banyak hewan yang mencari rumah. Sari berjalan melalui deretan kandang, melihat setiap kucing dengan hati-hati. Seekor kucing bergaris kecil berwarna oranye menarik perhatiannya. Kucing itu mendengkur lembut ketika Sari mendekat. "Ini dia," pikir Sari dalam hati. Dia mengisi kertas adopsi dan membayar biayanya. Staf membantu dia mempersiapkan kandang angkut untuk perjalanan pulang. Sari memberi nama pendamping barunya Mangga karena bulu oranye yang indah. Saat mereka pulang bersama, Sari merasa bersemangat tentang bab baru dalam hidupnya.',
    language: 'id'
  },
  'pl': {
    name: 'Anna',
    title: 'Anna Adoptuje Kota',
    description: 'Anna adoptuje kota z lokalnego schroniska',
    story: 'Dziś Anna robi cichy, ale znaczący krok—adoptuje swojego pierwszego kota z lokalnego schroniska. Schronisko jest pełne wielu zwierząt szukających domu. Anna idzie przez rzędy klatek, przyglądając się każdemu kotu uważnie. Mały pomarańczowy pręgowany kot przyciąga jej uwagę. Kot mruczy cicho, gdy Anna się zbliża. "To ten," myśli Anna do siebie. Wypełnia dokumenty adopcyjne i płaci opłatę. Personel pomaga jej przygotować transporter na podróż do domu. Anna nazywa swojego nowego towarzysza Mango z powodu jego pięknej pomarańczowej sierści. Gdy jadą razem do domu, Anna czuje podekscytowanie tym nowym rozdziałem w swoim życiu.',
    language: 'pl'
  },
  'ar': {
    name: 'فاطمة',
    title: 'فاطمة تتبنى قطة',
    description: 'فاطمة تتبنى قطة من الملجأ المحلي',
    story: 'اليوم، تتخذ فاطمة خطوة هادئة ولكنها مهمة—إنها تتبنى قطتها الأولى من الملجأ المحلي. الملجأ مليء بالعديد من الحيوانات التي تبحث عن منازل. تسير فاطمة عبر صفوف الأقفاص، تنظر إلى كل قطة بعناية. قطة صغيرة مخططة برتقالية تلفت انتباهها. تخرخر القطة بهدوء عندما تقترب فاطمة. "هذه هي المناسبة،" تفكر فاطمة في نفسها. تملأ أوراق التبني وتدفع الرسوم. يساعدها الموظفون في تحضير حاملة للرحلة إلى المنزل. تسمي فاطمة رفيقها الجديد مانجو بسبب فراءه البرتقالي الجميل. بينما يقودان معًا إلى المنزل، تشعر فاطمة بالحماس حول هذا الفصل الجديد في حياتها.',
    language: 'ar'
  },
  'th': {
    name: 'สมใส',
    title: 'สมใสรับเลี้ยงแมว',
    description: 'สมใสรับเลี้ยงแมวจากศูนย์พักพิงในท้องถิ่น',
    story: 'วันนี้ สมใสก้าวไปข้างหน้าอย่างเงียบๆ แต่มีความหมาย—เธอกำลังรับเลี้ยงแมวตัวแรกจากศูนย์พักพิงในท้องถิ่น ศูนย์พักพิงเต็มไปด้วยสัตว์หลายตัวที่กำลังมองหาบ้าน สมใสเดินผ่านแถวของกรง มองแมวแต่ละตัวอย่างระมัดระวัง แมวลายเสือเล็กๆ สีส้มดึงดูดความสนใจของเธอ แมวร้องเกอร์เบาๆ เมื่อสมใสเข้าใกล้ "ตัวนี้แหละ" สมใสคิดในใจ เธอกรอกเอกสารรับเลี้ยงและจ่ายค่าธรรมเนียม พนักงานช่วยเธอเตรียมกรงขนส่งสำหรับการเดินทางกลับบ้าน สมใสตั้งชื่อเพื่อนใหม่ของเธอว่ามะม่วงเพราะขนสีส้มที่สวยงาม ขณะที่พวกเขาขับรถกลับบ้านด้วยกัน สมใสรู้สึกตื่นเต้นเกี่ยวกับบทใหม่ในชีวิตของเธอ',
    language: 'th'
  },
  'sw': {
    name: 'Amina',
    title: 'Amina Anakubali Paka',
    description: 'Amina anakubali paka kutoka makao ya kituo cha kijiji',
    story: 'Leo, Amina anachukua hatua ya kimya lakini yenye maana—anakubali paka wake wa kwanza kutoka kituo cha makao ya kijiji. Kituo kimejaa wanyamapori wengi wanaotafuta makao. Amina anatembea kati ya mistari ya makaburi, akiangalia kila paka kwa uangalifu. Paka mdogo mweupe na rangi ya machungwa anavutia macho yake. Paka ananung\'unika kwa upole Amina anapomsogea. "Huyu ndiye," Amina anafikiria moyoni mwake. Anajaza karatasi za ukubalifu na kulipa ada. Wafanyakazi wanamtayarishia chombo cha kusafirisha kwa safari ya kurudi nyumbani. Amina anamwita rafiki wake mpya Embe kwa sababu ya manyoya yake mazuri ya machungwa. Wanapoendesha gari pamoja kurudi nyumbani, Amina anahisi furaha kuhusu sura hii mpya katika maisha yake.',
    language: 'sw'
  },
  'bn': {
    name: 'রুমা',
    title: 'রুমা একটি বিড়াল দত্তক নেয়',
    description: 'রুমা স্থানীয় আশ্রয় থেকে একটি বিড়াল দত্তক নেয়',
    story: 'আজ, রুমা একটি নীরব কিন্তু অর্থবহ পদক্ষেপ নিচ্ছেন—তিনি স্থানীয় আশ্রয় থেকে তার প্রথম বিড়াল দত্তক নিচ্ছেন। আশ্রয়টি ঘর খোঁজা অনেক প্রাণીতে ভরা। রুমা খাঁচার সারি দিয়ে হেঁটে যান, প্রতিটি বিড়ালকে যত্নসহকারে দেখেন। একটি ছোট কমলা ডোরাকাটা বিড়াল তার দৃষ্টি আকর্ষণ করে। রুমা কাছে এলে বিড়ালটি মৃদুভাবে গুরগুর করে। "এটাই সেই বিড়াল," রুমা মনে মনে ভাবেন। তিনি দত্তকের কাগদपत्र পূরণ করেন এবং ফি পরিশোধ করেন। কর্মচারীরা তাকে বাড়ি ফেরার যাত্রাসমূহে একটি বাহক প্রস্তুত করতে সাহায্য করে। রুমা তার নতুন সঙ্গীর নাম আম রাখেন তার সুন্দর কমলা কোটের জন্য। তারা একসাথে ঘর চালিয়ে যাওয়ার সময়, রুমা তার জীবনের এই নতুন অধ্যায় নিয়ে উত্সাহিত বোধ করেন।',
    language: 'bn'
  },
  'gu': {
    name: 'રીતા',
    title: 'રીતા બિલાડી દત્તક લે છે',
    description: 'રીતા સ્થાનિક આશ્રયસ્થાનમાંથી બિલાડી દત્તક લે છે',
    story: 'આજે, રીતા એક શાંત પણ અર્થપૂર્ણ પગલું ભરી રહી છે—તે સ્થાનિક આશ્રયસ્થાનમાંથી તેની પ્રથમ બિલાડી દત્તક લઈ રહી છે। આશ્રયસ્થાન ઘર શોધતા ઘણા પ્રાણીઓથી ભરેલું છે. રીતા પિંજરાની પંક્તિઓમાંથી પસાર થાય છે, દરેક બિલાડીને કાળજીપૂર્વક જોતી. એક નાની નારંગી પટ્ટાવાળી બિલાડી તેનું ધ્યાન આકર્ષે છે. જ્યારે રીતા પાસે આવે છે ત્યારે બિલાડી નરમાશથી ગડગડાટ કરે છે. "આ જ તે છે," રીતા પોતાના મનમાં વિચારે છે. તે દત્તકના કાગળો ભરે છે અને ફી ચૂકવે છે. સ્ટાફ તેને ઘરની યાત્રા માટે કેરિયર તયાર કરવામાં મદદ કરે છે. રીતા તેના નવા સાથીને તેના સુંદર નારંગી કોટને કારણે કેરી નામ આપે છે. જ્યારે તેઓ સાથે ઘરે જાય છે, ત્યારે રીતા તેના જીવનના આ નવા અધ્યાય વિશે ઉત્સાહિત અનુભવે છે।',
    language: 'gu'
  },
  'kn': {
    name: 'ಸುನೀತಾ',
    title: 'ಸುನೀತಾ ಬೆಕ್ಕನ್ನು ದತ್ತು ಪಡೆಯುತ್ತಾಳೆ',
    description: 'ಸುನೀತಾ ಸ್ಥಳೀಯ ಆಶ್ರಯದಿಂದ ಬೆಕ್ಕನ್ನು ದತ್ತು ಪಡೆಯುತ್ತಾಳೆ',
    story: 'ಇಂದು, ಸುನೀತಾ ಮೌನವಾದ ಆದರೆ ಅರ್ಥವತ್ತಾಯತ್ತಾದ ಒಂದು ಅಡುಗು ವೇಸ್ತಾಳೆ—ಅವಳು ಸ್ಥಳೀಯ ಆಶ್ರಯದಿಂದ ತನ್ನ ಮೊದಲ ಬೆಕ್ಕನ್ನು ದತ್ತು ಪಡೆಯುತ್ತಿದ್ದಾಳೆ. ಆಶ್ರಯವು ಮನೆಗಳನ್ನು ಹುಡುಕುತ್ತಿರುವ ಅನೇಕ ಪ್ರಾಣಿಗಳಿಂದ ತುಂಬಿದೆ. ಸುನೀತಾ ಪಂಜರಗಳ ಸಾಲುಗಳ ಮೂಲಕ ನಡೆಯುತ್ತಾಳೆ, ಪ್ರತಿ ಬೆಕ್ಕನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ನೋಡುತ್ತಾಳೆ. ಒಂದು ಸಣ್ಣ ಕಿತ್ತಳೆ ಬಣ್ಣದ ಪಟ್ಟೆ ಬೆಕ್ಕು ಅವಳ ಗಮನವನ್ನು ಸೆಳೆಯುತ್ತದೆ. ಸುನೀತಾ ಹತ್ತಿರ ಬಂದಾಗ ಬೆಕ್ಕು ಮೃದುವಾಗಿ ಮುರುಗುತ್ತದೆ. "ಇದೇ ಆ ಬೆಕ್ಕು," ಸುನೀತಾ ತನ್ನ ಮನಸ್ಸಿನಲ್ಲಿ ಯೋಚಿಸುತ್ತಾಳೆ. ಅವಳು ದತ್ತು ಪತ್ರಗಳನ್ನು ಭರ್ತಿ ಮಾಡುತ್ತಾಳೆ ಮತ್ತು ಶುಲ್ಕವನ್ನು ಪಾವತಿಸುತ್ತಾಳೆ. ಸಿಬ್ಬಂದಿ ಮನೆಯ ಪ್ರಯಾಣಕ್ಕಾಗಿ ಕ್ಯಾರಿಯರ್ ತಯಾರಿಸಲು ಅವಳೆಗೆ ಸಹಾಯ ಮಾಡುತ್ತಾರೆ. ಸುನೀತಾ ತನ್ನ ಹೊಸ ಸಹಚರನಿಗೆ ಅತನಿ ಅಂದಮೆನ ನಾರಿಂಜ ರಂಗು ಕೋಟು ಕಾರಣಂಗಾಗಿ ಮಾಮಿಡಿಪಂಡು ಅನಿ ಪೇರು ಪೆಟ್ಟಿರುತ್ತಾಳೆ. ಅವರು ಒಟ್ಟಿಗೆ ಮನೆಗೆ ಓಡಿಸುತ್ತಿರುವಾಗ, ಸುನೀತಾ ತನ್ನ ಜೀವಿತತ್ತಿಲೆನ್ನ ಈ ಹೊಸ ಅಧ್ಯಾಯದ ಬಗ್ಗೆ ಉತ್ಸಾಹಭರಿತಳಾಗಿ ಭಾವಿಸುತ್ತಾಳೆ.',
    language: 'kn'
  },
  'ml': {
    name: 'രീത',
    title: 'രീത ഒരു പൂച്ചയെ ദത്തെടുക്കുന്നു',
    description: 'രീത പ്രാദേശിക അഭയകേന്ദ്രത്തിൽ നിന്ന് ഒരു പൂച്ചയെ ദത്തെടുക്കുന്നു',
    story: 'ഇന്ന്, രീത ശാന്തമായതും എന്നാൽ അർത്ഥവത്തായതുമായ ഒരു ചുവടുവെക്കുന്നു—അവൾ പ്രാദേശിക അഭയകേന്ദ്രത്തിൽ നിന്ന് തന്റെ ആദ്യത്തെ പൂച്ചയെ ദത്തെടുക്കുകയാണ്. അഭയകേന്ദ്രം വീടുകളും തേടുന്ന നിരവധി മൃഗങ്ങളാൽ നിറഞ്ഞിരിക്കുന്നു. രീത കൂടുകളുടെ നിരകളിലൂടെ നടന്ന്, ഓരോ പൂച്ചയെയും ശ്രദ്ധയോടെ നോക്കുന്നു. ഒരു ചെറിയ ഓറഞ്ച് വരയുള്ള പൂച്ച അവളുടെ ശ്രദ്ധ ആകർഷിക്കുന്നു. രീത അടുത്തുവരുമ്പോൾ പൂച്ച മൃദുവായി മുരളുകിറത്തു. "ഇതാണ് അത്," രീത മനസ്സിൽ ചിന്തിക്കുന്നു. അവൾ ദത്തെടുക്കൽ പേപ്പറുകൾ പൂരിപ്പിച്ച് ഫീസ് അടയ്ക്കുന്നു. സ്റ്റാഫ് വീട്ടിറ്റെ യാത്രയ്ക്കായി ഒരു കാരിയർ തയ്യാറാക്കാൻ അവളെ സഹായിക്കുന്നു. രീത തന്റെ പുതിയ കൂട്ടാളിക്ക് അതിന്റെ മനോഹരമായ ഓറഞ്ച് കോട്ടിന്റെ പേരിൽ മാങ്ങാ എന്ന് പേര് നൽകുന്നു. അവർ ഒരുമിച്ച് വീട്ടിറ്റെ ഡ്രൈവ് ചെയ്യുമ്പോൾ, രീത തന്റെ ജീവിതത്തിലെ ഈ പുതിയ അധ്യായത്തെക്കുറിച്ച് ആവേശം അനുഭവിക്കുന്നു.',
    language: 'ml'
  },
  'mr': {
    name: 'सुनीता',
    title: 'सुनीता मांजर दत्तक घेते',
    description: 'सुनीता स्थानिक आश्रयस्थानातून मांजर दत्तक घेते',
    story: 'आज, सुनीता एक शांत पण अर्थपूर्ण पाऊल टाकते—ती स्थानिक आश्रयस्थानातून तिची पहिली मांजर दत्तक घेत आहे. आश्रयस्थान घरे शोधणाऱ्या अनेक प्राण्यांनी भरलेले आहे. सुनीता पिंजऱ्यांच्या रांगांमधून चालत प्रत्येक मांजरीकडे काळजीपूर्वक पाहते. एक लहान नारंगी पट्टेदार मांजर तिचे लक्ष वेधते. सुनीता जवळ आल्यावर मांजर हळूवारपणे गुरगुरते. "हीच ती," सुनीता मनात विचार करते. ती दत्तक घेण्याची कागदपत्रे भरते आणि फी भरते. कर्मचारी तिला घरच्या प्रवासासाठी कॅरियर तयार करण्यास मदत करतात. सुनीता तिच्या नवीन साथीदाराला तिच्या सुंदर नारंगी कोटमुळे आंबा असे नाव देते. ते एकत्र घराकडे गाडी चालवत असताना, सुनीताला तिच्या आयुष्यातील या नवीन प्रकरणाबद्दल उत्साह वाटतो.',
    language: 'mr'
  },
  'ta': {
    name: 'அனிதா',
    title: 'அனிதா பூனையை தத்தெடுக்கிறாள்',
    description: 'அனிதா உள்ளூர் தங்குமிடத்திலிருந்து பூனையை தத்தெடுக்கிறாள்',
    story: 'இன்று, அனிதா அமைதியான ஆனால் அர்த்தமுள்ள ஒரு அடியை எடுத்து வைக்கிறாள்—அவள் உள்ளூர் தங்குமிடத்திலிருந்து தன் முதல் பூனையை தத்தெடுக்கிறாள். தங்குமிடம் வீடுகளைத் தேடும் பல விலங்குகளால் நிறைந்திருக்கிறது. அனிதா கூண்டுகளின் வரிசைகளில் நடந்து, ஒவ்வொரு பூனையையும் கவனமாகப் பார்க்கிறாள். ஒரு சிறிய ஆரஞ்சு வரிகள் உள்ள பூனை அவளது கவனத்தை ஈர்க்கிறது. அனிதா அருகில் வரும்போது பூனை மெதுவாக முரளுகிறது. "இதுதான் அது," அனிதா மனதில் நினைக்கிறாள். அவள் தத்தெடுப்பு ஆவணங்களை நிரப்பி கட்டணம் செலுத்துகிறாள். ஊழியர்கள் வீட்டிற்கான பயணத்திற்காக கேரியரை தயார் செய்ய அவளுக்கு உதவுகிறார்கள். அனிதா தன் புதிய தோழனுக்கு அதன் அழகான ஆரஞ்சு கோட்டின் காரணமாக மாம்பழம் என்று பெயர் வைக்கிறாள். அவர்கள் ஒன்றாக வீட்டிற்கு காரோட்டிச் செல்லும்போது, அனிதா தன் வாழ்க்கையின் இந்த புதிய அத்தியாயத்தைப் பற்றி உற்சாகமாக உணர்கிறாள்.',
    language: 'ta'
  },
  'te': {
    name: 'సుధా',
    title: 'సుధా పిల్లిని దత్తత తీసుకుంటుంది',
    description: 'సుధా స్థానిక ఆశ్రయం నుండి పిల్లిని దత్తత తీసుకుంటుంది',
    story: 'ఈరోజు, సుధా నిశ్శబ్దమైన కానీ అర్థవంతమైన అడుగు వేస్తుంది—ఆమె స్థానిక ఆశ్రయం నుండి తన మొదటి పిల్లిని దత్తత తీసుకుంటుంది. ఆశ్రయం ఇళ్లు వెతుకుతున్న అనేక జంతువులతో నిండి ఉంది. సుధా బోనుల వరుసల గుండా నడుస్తూ, ప్రతి పిల్లిని జాగ్రత్తగా చూస్తుంది. ఒక చిన్న నారింజ రంగు చారల పిల్లి ఆమె దృష్టిని ఆకర్షిస్తుంది. సుధా దగ్గరికి వచ్చినప్పుడు పిల్లి మృదുవుగా గుర్రుమనుతుంది. "ఇదే అది," సుధా మనస్సులో అనుకుంటుంది. ఆమె దత్తత పత్రాలను పూరించి రుసుము చెల్లిస్తుంది. సిబ್బంది ఇంటికి వెళ్లే ప్రయాణం కోసం క్యారియర్ తయారు చేయడంలో ఆమెకు సహాయం చేస్తారు. సుధా తన కొత్త సహచరుడికి అతని అందమైన నారింజ రంగు కోటు కారణంగా మామిడిపండు అని పేరు పెట్టింది. వారు కలిసి ఇంటికి డ్రైవ్ చేస్తున్నప్పుడు, సుధా తన జీవితంలోని ఈ కొత్త అధ్యాయం గురించి ఉత్సాహంగా అనుభవిస్తుంది.',
    language: 'te'
  },
  'ur': {
    name: 'عائشہ',
    title: 'عائشہ بلی گود لیتی ہے',
    description: 'عائشہ مقامی پناہ گاہ سے بلی گود لیتی ہے',
    story: 'آج، عائشہ ایک خاموش لیکن بامقصد قدم اٹھا رہی ہے—وہ مقامی پناہ گاہ سے اپنی پہلی بلی گود لے رہی ہے۔ پناہ گاہ گھر تلاش کرنے والے کئی جانوروں سے بھری ہوئی ہے۔ عائشہ پنجروں کی قطاروں سے گزرتی ہے، ہر بلی کو احتیاط سے دیکھتی ہے۔ ایک چھوٹی نارنجی دھاری دار بلی اس کی توجہ کھینچتی ہے۔ جب عائشہ قریب آتی ہے تو بلی آہستہ سے گرجتی ہے۔ "یہی وہ ہے،" عائشہ اپنے دل میں سوچتی ہے۔ وہ گود لینے کے کاغذات بھرتی ہے اور فیس ادا کرتی ہے۔ عملہ اسے گھر کے سفر کے لیے کیریئر تیار کرنے میں مدد کرتا ہے۔ عائشہ اپنے نئے ساتھی کا نام اس کے خوبصورت نارنجی کوٹ کی وجہ سے آم رکھتی ہے۔ جب وہ ایک ساتھ گھر کی طرف گاڑی چلاتے ہیں، عائشہ اپنی زندگی کے اس نئے باب کے بارے میں پرجوش محسوس کرتی ہے۔',
    language: 'ur'
  },
  'uk': {
    name: 'Оксана',
    title: 'Оксана Усиновлює Кота',
    description: 'Оксана усиновлює кота з місцевого притулку',
    story: 'Сьогодні Оксана робить тихий, але значущий крок — вона усиновлює свого першого кота з місцевого притулку. Притулок сповнений багатьма тваринами, які шукають дім. Оксана йде рядами кліток, уважно розглядаючи кожного кота. Маленький помаранчевий смугастий кіт привертає її увагу. Кіт тихо муркоче, коли Оксана підходить. "Це той самий," думає Оксана про себе. Вона заповнює документи з усиновлення і сплачує внесок. Персонал допомагає їй підготувати переноску для подорожі додому. Оксана називає свого нового супутника Манго через його гарну помаранчеву шерсть. Поки вони їдуть додому разом, Оксана відчуває хвилювання з приводу нової глави у своєму житті.',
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
      const level = 1; // Fixed level for debugging
      const privacy = true; // Private stories

      addLog(`📖 Using hardcoded story: "${storyData.title}" by ${storyData.name}`);
      addLog(`🎯 Level: A2 (${level}), Privacy: ${privacy ? 'Private' : 'Public'}`);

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
          creator: userId,
          language: langCode,
          private: privacy,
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
        addLog(`🚀 Redirecting to story page...`);
        
        // Small delay to show the final log message
        setTimeout(() => {
          router.replace(`/(features)/(miniStories)/${docId}`);
        }, 1000);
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
                    </View>
                  </View>
                  <View className="w-8 h-8 bg-indigo-100 rounded-full items-center justify-center ml-3">
                    <Text className="text-indigo-600 font-bold">
                      {loading && currentGeneratingLanguage === langCode ? '⏳' : '▶'}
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