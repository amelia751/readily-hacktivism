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
    name: 'Chloe',
    title: 'Chloe Goes to the Zoo',
    description: 'Chloe visits the zoo with her family',
    story: 'Today is Saturday and Chloe is excited because her family is going to the zoo. They drive to the city zoo in the morning. At the entrance, Chloe\'s father buys tickets for everyone. The first animals they see are the tall giraffes eating leaves from trees. Chloe watches them carefully and learns that giraffes have very long necks. Next, they visit the monkey house where playful monkeys swing from branch to branch. Chloe laughs when a small monkey makes funny faces at her. Then they go to see the lions resting in the shade. Chloe\'s mother explains that lions are the kings of the jungle. At the penguin exhibit, Chloe enjoys watching the black and white birds swimming gracefully in the cold water. Before leaving, they visit the gift shop where Chloe chooses a small stuffed elephant to remember their wonderful day.',
    language: 'en'
  },
  'es': {
    name: 'Carmen',
    title: 'Carmen Va al Zoológico',
    description: 'Carmen visita el zoológico con su familia',
    story: 'Hoy es sábado y Carmen está emocionada porque su familia va al zoológico. Manejan al zoológico de la ciudad por la mañana. En la entrada, el papá de Carmen compra boletos para todos. Los primeros animales que ven son las jirafas altas comiendo hojas de los árboles. Carmen las observa cuidadosamente y aprende que las jirafas tienen cuellos muy largos. Después, visitan la casa de los monos donde monos juguetones se columpian de rama en rama. Carmen se ríe cuando un mono pequeño le hace caras graciosas. Luego van a ver los leones descansando en la sombra. La mamá de Carmen explica que los leones son los reyes de la selva. En la exhibición de pingüinos, Carmen disfruta viendo las aves blancas y negras nadando graciosamente en el agua fría. Antes de irse, visitan la tienda de regalos donde Carmen elige un elefante de peluche pequeño para recordar su día maravilloso.',
    language: 'es'
  },
  'fr': {
    name: 'Éléa',
    title: 'Éléa Va au Zoo',
    description: 'Éléa visite le zoo avec sa famille',
    story: 'Aujourd\'hui c\'est samedi et Éléa est excitée parce que sa famille va au zoo. Ils conduisent au zoo de la ville le matin. À l\'entrée, le père d\'Éléa achète des billets pour tout le monde. Les premiers animaux qu\'ils voient sont les grandes girafes qui mangent des feuilles des arbres. Éléa les observe attentivement et apprend que les girafes ont des cous très longs. Ensuite, ils visitent la maison des singes où des singes espiègles se balancent de branche en branche. Éléa rit quand un petit singe lui fait des grimaces amusantes. Puis ils vont voir les lions qui se reposent à l\'ombre. La mère d\'Éléa explique que les lions sont les rois de la jungle. À l\'exposition des pingouins, Éléa aime regarder les oiseaux noirs et blancs nager gracieusement dans l\'eau froide. Avant de partir, ils visitent la boutique de souvenirs où Éléa choisit un petit éléphant en peluche pour se souvenir de leur merveilleuse journée.',
    language: 'fr'
  },
  'de': {
    name: 'Lisa',
    title: 'Lisa Geht in den Zoo',
    description: 'Lisa besucht den Zoo mit ihrer Familie',
    story: 'Heute ist Samstag und Lisa ist aufgeregt, weil ihre Familie in den Zoo geht. Sie fahren am Morgen zum Stadtzoo. Am Eingang kauft Lisas Vater Tickets für alle. Die ersten Tiere, die sie sehen, sind die hohen Giraffen, die Blätter von Bäumen fressen. Lisa beobachtet sie sorgfältig und lernt, dass Giraffen sehr lange Hälse haben. Als nächstes besuchen sie das Affenhaus, wo verspielte Affen von Ast zu Ast schwingen. Lisa lacht, als ein kleiner Affe ihr lustige Gesichter macht. Dann gehen sie zu den Löwen, die im Schatten ruhen. Lisas Mutter erklärt, dass Löwen die Könige des Dschungels sind. Bei der Pinguin-Ausstellung genießt Lisa es, die schwarz-weißen Vögel zu beobachten, die anmutig im kalten Wasser schwimmen. Bevor sie gehen, besuchen sie den Souvenirladen, wo Lisa einen kleinen Stoffelefanten auswählt, um sich an ihren wunderbaren Tag zu erinnern.',
    language: 'de'
  },
  'ja': {
    name: 'さくら',
    title: 'さくらが動物園に行く',
    description: 'さくらが家族と動物園を訪れる',
    story: '今日は土曜日で、さくらは家族と動物園に行くのでとても楽しみです。朝、市内の動物園まで車で行きます。入り口で、さくらのお父さんがみんなの分のチケットを買います。最初に見た動物は、木の葉を食べている背の高いキリンでした。さくらは注意深くキリンを観察し、キリンはとても長い首を持っていることを学びます。次に、遊び好きなサルが枝から枝へと飛び移るサル舎を訪れます。小さなサルがさくらに面白い顔をすると、さくらは笑います。それから、日陰で休んでいるライオンを見に行きます。さくらのお母さんは、ライオンはジャングルの王様だと説明します。ペンギンの展示では、さくらは冷たい水の中を優雅に泳ぐ白と黒の鳥たちを見るのを楽しみます。帰る前に、お土産屋さんを訪れ、さくらは素晴らしい一日を思い出すために小さなぬいぐるみの象を選びます。',
    language: 'ja'
  },
  'it': {
    name: 'Giulia',
    title: 'Giulia Va allo Zoo',
    description: 'Giulia visita lo zoo con la sua famiglia',
    story: 'Oggi è sabato e Giulia è emozionata perché la sua famiglia sta andando allo zoo. Guidano fino allo zoo della città al mattino. All\'ingresso, il papà di Giulia compra i biglietti per tutti. I primi animali che vedono sono le alte giraffe che mangiano foglie dagli alberi. Giulia le osserva attentamente e impara che le giraffe hanno colli molto lunghi. Poi visitano la casa delle scimmie dove scimmie giocose si dondolano da ramo a ramo. Giulia ride quando una piccola scimmia le fa smorfie divertenti. Quindi vanno a vedere i leoni che riposano all\'ombra. La mamma di Giulia spiega che i leoni sono i re della giungla. Alla mostra dei pinguini, Giulia si diverte a guardare gli uccelli bianchi e neri nuotare elegantemente nell\'acqua fredda. Prima di andarsene, visitano il negozio di souvenir dove Giulia sceglie un piccolo elefante di peluche per ricordare la loro giornata meravigliosa.',
    language: 'it'
  },
  'ko': {
    name: '지연',
    title: '지연이가 동물원에 가다',
    description: '지연이가 가족과 함께 동물원을 방문한다',
    story: '오늘은 토요일이고 지연이는 가족과 함께 동물원에 가게 되어 매우 신이 납니다. 아침에 시내 동물원까지 차를 타고 갑니다. 입구에서 지연이의 아버지가 모든 사람의 표를 삽니다. 그들이 처음 본 동물은 나무에서 잎을 먹고 있는 키 큰 기린들이었습니다. 지연이는 기린들을 주의 깊게 관찰하며 기린이 매우 긴 목을 가지고 있다는 것을 배웁니다. 다음으로, 장난기 많은 원숭이들이 가지에서 가지로 뛰어다니는 원숭이 우리를 방문합니다. 작은 원숭이가 지연이에게 재미있는 표정을 지을 때 지연이는 웃습니다. 그런 다음 그늘에서 쉬고 있는 사자들을 보러 갑니다. 지연이의 어머니는 사자가 정글의 왕이라고 설명합니다. 펭귄 전시관에서 지연이는 차가운 물에서 우아하게 헤엄치는 흰색과 검은색 새들을 보는 것을 즐깁니다. 떠나기 전에 기념품 가게를 방문하여 지연이는 멋진 하루를 기억하기 위해 작은 코끼리 인형을 선택합니다.',
    language: 'ko'
  },
  'zh-CN': {
    name: '小芳',
    title: '小芳去动物园',
    description: '小芳和家人一起参观动物园',
    story: '今天是星期六，小芳很兴奋，因为她的家人要去动物园。他们早上开车到市动物园。在入口处，小芳的爸爸给每个人买票。他们看到的第一批动物是正在吃树叶的高大长颈鹿。小芳仔细观察它们，了解到长颈鹿有非常长的脖子。接下来，他们参观猴子馆，那里顽皮的猴子在树枝间荡来荡去。当一只小猴子对小芳做鬼脸时，小芳笑了。然后他们去看在阴凉处休息的狮子。小芳的妈妈解释说狮子是丛林之王。在企鹅展览区，小芳喜欢看黑白相间的鸟儿在冷水中优雅地游泳。离开前，他们参观了礼品店，小芳选择了一只小象毛绒玩具来纪念他们美好的一天。',
    language: 'zh-CN'
  },
  'ru': {
    name: 'Анна',
    title: 'Анна Идёт в Зоопарк',
    description: 'Анна посещает зоопарк со своей семьёй',
    story: 'Сегодня суббота, и Анна в восторге, потому что её семья идёт в зоопарк. Утром они едут в городской зоопарк. У входа папа Анны покупает билеты для всех. Первые животные, которых они видят, это высокие жирафы, поедающие листья с деревьев. Анна внимательно наблюдает за ними и узнаёт, что у жирафов очень длинные шеи. Затем они посещают обезьянник, где игривые обезьяны качаются с ветки на ветку. Анна смеётся, когда маленькая обезьянка корчит ей смешные рожицы. Потом они идут смотреть на львов, отдыхающих в тени. Мама Анны объясняет, что львы - короли джунглей. У павильона с пингвинами Анна наслаждается наблюдением за чёрно-белыми птицами, грациозно плавающими в холодной воде. Перед уходом они посещают магазин сувениров, где Анна выбирает маленького плюшевого слоника, чтобы помнить их замечательный день.',
    language: 'ru'
  },
  'hi': {
    name: 'प्रिया',
    title: 'प्रिया चिड़ियाघर जाती है',
    description: 'प्रिया अपने परिवार के साथ चिड़ियाघर जाती है',
    story: 'आज शनिवार है और प्रिया बहुत उत्साहित है क्योंकि उसका परिवार चिड़ियाघर जा रहा है। वे सुबह शहर के चिड़ियाघर जाते हैं। प्रवेश द्वार पर, प्रिया के पिता सभी के लिए टिकट खरीदते हैं। पहले जानवर जो वे देखते हैं वे हैं लंबे जिराफ जो पेड़ों से पत्ते खा रहे हैं। प्रिया उन्हें ध्यान से देखती है और सीखती है कि जिराफों की गर्दन बहुत लंबी होती है। फिर वे बंदर घर जाते हैं जहाँ चंचल बंदर डाली से डाली पर झूलते हैं। प्रिया हंसती है जब एक छोटा बंदर उसे मज़ेदार चेहरे बनाता है। फिर वे छाया में आराम कर रहे शेरों को देखने जाते हैं। प्रिया की माँ बताती है कि शेर जंगल के राजा हैं। पेंगुइं प्रदर्शनी में, प्रिया काले और सफेद पक्षियों को ठंडे पानी में सुंदरता से तैरते देखकर आनंद लेती है। जाने से पहले, वे उपहार की दुकान जाते हैं जहाँ प्रिया अपने अद्भुत दिन को याद रखने के लिए एक छोटा सा हाथी का खिलौना चुनती है।',
    language: 'hi'
  },
  'pt': {
    name: 'Sofia',
    title: 'Sofia Vai ao Zoológico',
    description: 'Sofia visita o zoológico com a sua família',
    story: 'Hoje é sábado e Sofia está entusiasmada porque a sua família vai ao zoológico. De manhã, conduzem até ao zoológico da cidade. Na entrada, o pai da Sofia compra bilhetes para todos. Os primeiros animais que veem são as girafas altas a comer folhas das árvores. Sofia observa-as cuidadosamente e aprende que as girafas têm pescoços muito compridos. A seguir, visitam a casa dos macacos onde macacos brincalhões se balançam de ramo em ramo. Sofia ri quando um macaco pequeno lhe faz caretas engraçadas. Depois vão ver os leões a descansar à sombra. A mãe da Sofia explica que os leões são os reis da selva. Na exposição dos pinguins, Sofia gosta de ver as aves pretas e brancas a nadar graciosamente na água fria. Antes de ir embora, visitam a loja de lembranças onde Sofia escolhe um pequeno elefante de peluche para se lembrar do seu dia maravilhoso.',
    language: 'pt'
  },
  'nl': {
    name: 'Emma',
    title: 'Emma Gaat naar de Dierentuin',
    description: 'Emma bezoekt de dierentuin met haar familie',
    story: 'Vandaag is het zaterdag en Emma is opgewonden omdat haar familie naar de dierentuin gaat. \'s Ochtends rijden ze naar de stadsdierentuin. Bij de ingang koopt Emma\'s vader kaartjes voor iedereen. De eerste dieren die ze zien zijn de lange giraffen die bladeren van bomen eten. Emma kijkt zorgvuldig naar hen en leert dat giraffen zeer lange nekken hebben. Vervolgens bezoeken ze het apenhuis waar speelse apen van tak naar tak zwaaien. Emma lacht wanneer een kleine aap grappige gezichten naar haar maakt. Dan gaan ze naar de leeuwen die in de schaduw rusten. Emma\'s moeder legt uit dat leeuwen de koningen van de jungle zijn. Bij de pinguïntentoonstelling geniet Emma ervan om de zwart-witte vogels sierlijk in het koude water te zien zwemmen. Voordat ze weggaan, bezoeken ze de cadeauwinkel waar Emma een kleine pluchen olifant kiest om hun prachtige dag te herinneren.',
    language: 'nl'
  },
  'vi': {
    name: 'Linh',
    title: 'Linh Đi Thăm Sở Thú',
    description: 'Linh thăm sở thú cùng với gia đình',
    story: 'Hôm nay là thứ bảy và Linh rất hào hứng vì gia đình cô đi thăm sở thú. Buổi sáng, họ lái xe đến sở thú thành phố. Tại lối vào, bố của Linh mua vé cho mọi người. Những con vật đầu tiên họ thấy là những con hươu cao cổ đang ăn lá từ cây. Linh quan sát chúng cẩn thận và học được rằng hươu cao cổ có cổ rất dài. Tiếp theo, họ thăm nhà khỉ nơi những con khỉ tinh nghịch đu từ cành này sang cành khác. Linh cười khi một con khỉ nhỏ làm những biểu cảm hài hước với cô. Sau đó họ đi xem những con sư tử đang nghỉ ngơi trong bóng mát. Mẹ của Linh giải thích rằng sư tử là vua của rừng rậm. Tại khu triển lãm chim cánh cụt, Linh thích xem những chú chim đen trắng bơi lội một cách duyên dáng trong nước lạnh. Trước khi về, họ ghé thăm cửa hàng quà tặng nơi Linh chọn một con voi nhồi bông nhỏ để nhớ về ngày tuyệt vời của họ.',
    language: 'vi'
  },
  'tr': {
    name: 'Zeynep',
    title: 'Zeynep Hayvanat Bahçesine Gidiyor',
    description: 'Zeynep ailesiyle birlikte hayvanat bahçesini ziyaret ediyor',
    story: 'Bugün cumartesi ve Zeynep çok heyecanlı çünkü ailesi hayvanat bahçesine gidiyor. Sabah şehir hayvanat bahçesine araba ile gidiyorlar. Girişte, Zeynep\'in babası herkes için bilet alıyor. Gördükleri ilk hayvanlar ağaçlardan yaprak yiyen uzun zürafalar. Zeynep onları dikkatle izliyor ve zürafaların çok uzun boyunları olduğunu öğreniyor. Sonra, oyuncu maymunların daldan dala sallandığı maymun evini ziyaret ediyorlar. Küçük bir maymun ona komik suratlar yaptığında Zeynep gülüyor. Sonra gölgede dinlenen aslanları görmeye gidiyorlar. Zeynep\'in annesi aslanların ormanın kralları olduğunu açıklıyor. Penguen sergisinde Zeynep, siyah beyaz kuşların soğuk suda zarif bir şekilde yüzdüklerini izlemekten hoşlanıyor. Ayrılmadan önce, hediyelik eşya dükkanını ziyaret ediyorlar ve Zeynep harika günlerini hatırlamak için küçük bir peluş fil seçiyor.',
    language: 'tr'
  },
  'id': {
    name: 'Sari',
    title: 'Sari Pergi ke Kebun Binatang',
    description: 'Sari mengunjungi kebun binatang bersama keluarganya',
    story: 'Hari ini hari Sabtu dan Sari sangat bersemangat karena keluarganya akan pergi ke kebun binatang. Pagi hari mereka mengemudi ke kebun binatang kota. Di pintu masuk, ayah Sari membeli tiket untuk semua orang. Hewan pertama yang mereka lihat adalah jerapah tinggi yang memakan daun dari pohon. Sari mengamati mereka dengan hati-hati dan belajar bahwa jerapah memiliki leher yang sangat panjang. Selanjutnya, mereka mengunjungi rumah monyet di mana monyet-monyet yang suka bermain berayun dari dahan ke dahan. Sari tertawa ketika monyet kecil membuat ekspresi lucu padanya. Kemudian mereka pergi melihat singa-singa yang beristirahat di tempat teduh. Ibu Sari menjelaskan bahwa singa adalah raja hutan. Di pameran penguin, Sari menikmati melihat burung-burung hitam putih berenang dengan anggun di air dingin. Sebelum pulang, mereka mengunjungi toko suvenir di mana Sari memilih gajah boneka kecil untuk mengingat hari indah mereka.',
    language: 'id'
  },
  'pl': {
    name: 'Kasia',
    title: 'Kasia Idzie do Zoo',
    description: 'Kasia odwiedza zoo ze swoją rodziną',
    story: 'Dzisiaj jest sobota i Kasia jest podekscytowana, bo jej rodzina idzie do zoo. Rano jadą do miejskiego zoo. Przy wejściu tata Kasi kupuje bilety dla wszystkich. Pierwsze zwierzęta, które widzą, to wysokie żyrafy jedzące liście z drzew. Kasia obserwuje je uważnie i dowiaduje się, że żyrafy mają bardzo długie szyje. Następnie odwiedzają dom małp, gdzie figlarnie małpy huśtają się z gałęzi na gałąź. Kasia śmieje się, gdy mała małpka robi do niej śmieszne miny. Potem idą zobaczyć lwy odpoczywające w cieniu. Mama Kasi wyjaśnia, że lwy to królowie dżungli. Przy wystawie pingwinów Kasia cieszy się oglądaniem czarno-białych ptaków pływających z gracją w zimnej wodzie. Przed wyjściem odwiedzają sklep z pamiątkami, gdzie Kasia wybiera małego pluszowego słonia, żeby pamiętać o ich wspaniałym dniu.',
    language: 'pl'
  },
  'ar': {
    name: 'فاطمة',
    title: 'فاطمة تذهب إلى حديقة الحيوان',
    description: 'فاطمة تزور حديقة الحيوان مع عائلتها',
    story: 'اليوم يوم السبت وفاطمة متحمسة لأن عائلتها ذاهبة إلى حديقة الحيوان. في الصباح يقودون إلى حديقة حيوان المدينة. عند المدخل، يشتري والد فاطمة تذاكر للجميع. أول الحيوانات التي يرونها هي الزرافات الطويلة التي تأكل الأوراق من الأشجار. تراقبها فاطمة بعناية وتتعلم أن للزرافات أعناق طويلة جداً. بعد ذلك، يزورون بيت القرود حيث القرود المرحة تتأرجح من غصن إلى غصن. تضحك فاطمة عندما يقوم قرد صغير بعمل وجوه مضحكة لها. ثم يذهبون لرؤية الأسود التي تستريح في الظل. تشرح والدة فاطمة أن الأسود ملوك الغابة. في معرض البطاريق، تستمتع فاطمة بمشاهدة الطيور السوداء والبيضاء تسبح برشاقة في الماء البارد. قبل المغادرة، يزورون متجر الهدايا حيث تختار فاطمة فيلاً صغيراً محشواً لتتذكر يومهم الرائع.',
    language: 'ar'
  },
  'th': {
    name: 'นิชา',
    title: 'นิชาไปสวนสัตว์',
    description: 'นิชาไปเที่ยวสวนสัตว์กับครอบครัว',
    story: 'วันนี้เป็นวันเสาร์และนิชารู้สึกตื่นเต้นมากเพราะครอบครัวของเธอจะไปสวนสัตว์ ตอนเช้าพวกเขาขับรถไปที่สวนสัตว์ในเมือง ที่ทางเข้า พ่อของนิชาซื้อตั๋วสำหรับทุกคน สัตว์ตัวแรกที่พวกเขาเห็นคือยีราฟตัวสูงที่กำลังกินใบไม้จากต้นไม้ นิชาสังเกตพวกมันอย่างระมัดระวังและเรียนรู้ว่ายีราฟมีคอที่ยาวมาก ต่อมาพวกเขาไปเยี่ยมชมบ้านลิงที่มีลิงซุกซนแกว่งจากกิ่งหนึ่งไปยังอีกกิ่งหนึ่ง นิชาหัวเราะเมื่อลิงตัวเล็กทำหน้าตลกให้เธอดู จากนั้นพวกเขาไปดูสิงโตที่กำลังพักผ่อนในที่ร่ม แม่ของนิชาอธิบายว่าสิงโตเป็นราชาแห่งป่า ที่นิทรรศการเพนกวิน นิชาสนุกกับการดูนกสีดำและขาวว่ายน้ำอย่างสง่างามในน้ำเย็น ก่อนที่จะกลับบ้าน พวกเขาแวะไปที่ร้านของที่ระลึกที่นิชาเลือกช้างตุ๊กตาเล็กๆ เพื่อเป็นที่ระลึกถึงวันที่ยอดเยี่ยมของพวกเขา',
    language: 'th'
  },
  'sw': {
    name: 'Amina',
    title: 'Amina Anaenda Bustani ya Wanyamapori',
    description: 'Amina anatembelea bustani ya wanyamapori na familia yake',
    story: 'Leo ni Jumamosi na Amina ana furaha sana kwa sababu familia yake inaenda bustani ya wanyamapori. Asubuhi wanaendesha gari kwenda bustani ya wanyamapori ya jiji. Mlangoni, baba ya Amina ananunua tiketi kwa kila mtu. Wanyamapori wa kwanza wanaowaona ni twiga warefu wanaokula majani kutoka mitini. Amina anawaangalia kwa makini na anajifunza kuwa twiga wana shingo ndefu sana. Kisha wanatembelea nyumba ya nyani ambapo nyani wachezaji wanapepea kutoka tawi hadi tawi. Amina anacheka nyani mdogo anapomfanyia sura za kuchekesha. Kisha wanaenda kuona simba wanaostarehe kivulini. Mama ya Amina anaeleza kuwa simba ni wafalme wa msituni. Katika maonyesho ya penguin, Amina anafurahia kuona ndege weusi na weupe wakiogelea kwa utulivu katika maji baridi. Kabla ya kuondoka, wanatembelea duka la kumbukumbu ambapo Amina anachagua tembo mdogo wa kuchezea kukumbuka siku yao nzuri.',
    language: 'sw'
  },
  'bn': {
    name: 'সায়রা',
    title: 'সায়রা চিড়িয়াখানায় যায়',
    description: 'সায়রা তার পরিবারের সাথে চিড়িয়াখানা পরিদর্শন করে',
    story: 'আজ শনিবার এবং সায়রা খুব উত্তেজিত কারণ তার পরিবার চিড়িয়াখানায় যাচ্ছে। সকালে তারা শহরের চিড়িয়াখানায় গাড়ি চালিয়ে যায়। প্রবেশদ্বারে, সায়রার বাবা সবার জন্য টিকিট কেনেন। তারা প্রথম যে প্রাণীগুলি দেখে তা হল লম্বা জিরাফ যারা গাছ থেকে পাতা খাচ্ছে। সায়রা তাদের সাবধানে পর্যবেক্ষণ করে এবং শেখে যে জিরাফদের খুব দীর্ঘ গলা আছে। এরপর তারা বানরের ঘর পরিদর্শন করে যেখানে খেলুড়ে বানরেরা ডাল থেকে ডালে দোল খায়। সায়রা হাসে যখন একটি ছোট বানর তার জন্য মজার মুখ করে। তারপর তারা ছায়ায় বিশ্রাম নিচ্ছে সিংহদের দেখতে যায়। সায়রার মা ব্যাখ্যা করেন যে সিংহরা জঙ্গলের রাজা। পেঙ্গুইন প্রদর্শনীতে, সায়রা কালো এবং সাদা পাখিদের ঠান্ডা পানিতে সুন্দরভাবে সাঁতার কাটতে দেখে আনন্দ পায়। চলে যাওয়ার আগে, তারা উপহারের দোকান পরিদর্শন করে যেখানে সায়রা তাদের চমৎকার দিনটি মনে রাখার জন্য একটি ছোট স্টাফড হাতি বেছে নেয়।',
    language: 'bn'
  },
  'gu': {
    name: 'દિવ્યા',
    title: 'દિવ્યા પ્રાણી સંગ્રહાલય જાય છે',
    description: 'દિવ્યા તેના પરિવાર સાથે પ્રાણી સંગ્રહાલયની મુલાકાત લે છે',
    story: 'આજે શનિવાર છે અને દિવ્યા ખૂબ જ ઉત્સાહિત છે કારણ કે તેનો પરિવાર પ્રાણી સંગ્રહાલય જઈ રહ્યો છે. સવારે તેઓ શહેરના પ્રાણી સંગ્રહાલય તરફ ગાડી હંકારે છે. પ્રવેશદ્વાર પર, દિવ્યાના પિતા બધા માટે ટિકિટ ખરીદે છે. તેઓ જે પ્રથમ પ્રાણીઓ જુએ છે તે ઊંચા જિરાફ છે જે વૃક્ષોમાંથી પાંદડા ખાઈ રહ્યા છે. દિવ્યા તેમને કાળજીપૂર્વક નિહાળે છે અને શીખે છે કે જિરાફની ગરદન ખૂબ લાંબી હોય છે. પછી તેઓ વાંદરાઘરની મુલાકાત લે છે જ્યાં રમતિયાળ વાંદરાઓ ડાળીઓથી ડાળીઓ પર ઝૂલે છે. દિવ્યા હસે છે જ્યારે એક નાનો વાંદરો તેને મજાકિયા ચહેરા બનાવે છે. પછી તેઓ છાયામાં આરામ કરતા સિંહોને જોવા જાય છે. દિવ્યાની માતા સમજાવે છે કે સિંહ જંગલના રાજા છે. પેંગ્વિન પ્રદર્શનમાં, દિવ્યાને કાળા અને સફેદ પક્ષીઓને ઠંડા પાણીમાં ગ્રેસફુલી તરતા જોવાનો આનંદ આવે છે. જતા પહેલા, તેઓ ભેટની દુકાનની મુલાકાત લે છે જ્યાં દિવ્યા તેમના અદ્ભુત દિવસને યાદ રાખવા માટે એક નાનો સ્ટફ્ડ હાથી પસંદ કરે છે.',
    language: 'gu'
  },
  'kn': {
    name: 'ಅನ್ವಿತಾ',
    title: 'ಅನ್ವಿತಾ ಮೃಗಾಲಯಕ್ಕೆ ಹೋಗುತ್ತಾಳೆ',
    description: 'ಅನ್ವಿತಾ ತನ್ನ ಕುಟುಂಬದೊಂದಿಗೆ ಮೃಗಾಲಯಕ್ಕೆ ಭೇಟಿ ನೀಡುತ್ತಾಳೆ',
    story: 'ಇಂದು ಶನಿವಾರ ಮತ್ತು ಅನ್ವಿತಾ ತುಂಬಾ ಉತ್ಸಾಹದಲ್ಲಿದ್ದಾಳೆ ಏಕೆಂದರೆ ಅವಳ ಕುಟುಂಬ ಮೃಗಾಲಯಕ್ಕೆ ಹೋಗುತ್ತಿದೆ. ಬೆಳಿಗ್ಗೆ ಅವರು ನಗರದ ಮೃಗಾಲಯಕ್ಕೆ ಕಾರಿನಲ್ಲಿ ಹೋಗುತ್ತಾರೆ. ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿ, ಅನ್ವಿತಾಳ ತಂದೆ ಎಲ್ಲರಿಗೂ ಟಿಕೆಟ್ ಖರೀದಿಸುತ್ತಾರೆ. ಅವರು ನೋಡುವ ಮೊದಲ ಪ್ರಾಣಿಗಳು ಮರಗಳಿಂದ ಎಲೆಗಳನ್ನು ತಿನ್ನುತ್ತಿರುವ ಎತ್ತರದ ಜಿರಾಫೆಗಳು. ಅನ್ವಿತಾ ಅವುಗಳನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ಗಮನಿಸುತ್ತಾಳೆ ಮತ್ತು ಜಿರಾಫೆಗಳು ತುಂಬಾ ಉದ್ದವಾದ ಕುತ್ತಿಗೆಯನ್ನು ಹೊಂದಿವೆ ಎಂದು ಕಲಿಯುತ್ತಾಳೆ. ನಂತರ ಅವರು ಕೋತಿಮನೆಯನ್ನು ಭೇಟಿ ಮಾಡುತ್ತಾರೆ ಅಲ್ಲಿ ಚಂಚಲ ಕೋತಿಗಳು ಕೊಂಬೆಯಿಂದ ಕೊಂಬೆಗೆ ಆಟವಾಡುತ್ತಿವೆ. ಸಣ್ಣ ಕೋತಿ ಅವಳಿಗೆ ತಮಾಷೆಯ ಮುಖಗಳನ್ನು ಮಾಡಿದಾಗ ಅನ್ವಿತಾ ನಗುತ್ತಾಳೆ. ನಂತರ ಅವರು ನೆರಳಿನಲ್ಲಿ ವಿಶ್ರಮಿಸುತ್ತಿರುವ ಸಿಂಹಗಳನ್ನು ನೋಡಲು ಹೋಗುತ್ತಾರೆ. ಅನ್ವಿತಾಳ ತಾಯಿ ಸಿಂಹಗಳು ಕಾಡಿನ ರಾಜರು ಎಂದು ವಿವರಿಸುತ್ತಾರೆ. ಪೆಂಗ್ವಿನ್ ಪ್ರದರ್ಶನದಲ್ಲಿ, ಅನ್ವಿತಾ ಕಪ್ಪು ಮತ್ತು ಬಿಳಿ ಪಕ್ಷಿಗಳು ತಣ್ಣನೆಯ ನೀರಿನಲ್ಲಿ ಸೊಗಸಾಗಿ ಈಜುವುದನ್ನು ನೋಡುವುದನ್ನು ಆನಂದಿಸುತ್ತಾಳೆ. ಹೋಗುವ ಮೊದಲು, ಅವರು ಉಡುಗೊರೆ ಅಂಗಡಿಯನ್ನು ಭೇಟಿ ಮಾಡುತ್ತಾರೆ ಅಲ್ಲಿ ಅನ್ವಿತಾ ತಮ್ಮ ಅದ್ಭುತ ದಿನವನ್ನು ನೆನಪಿಟ್ಟುಕೊಳ್ಳಲು ಸಣ್ಣ ಆನೆಯ ಗೊಂಬೆಯನ್ನು ಆರಿಸುತ್ತಾಳೆ.',
    language: 'kn'
  },
  'ml': {
    name: 'അരുണ',
    title: 'അരുണ മൃഗശാലയിൽ പോകുന്നു',
    description: 'രവി ആദ്യമായി ഗിറ്റാർ വായിക്കാൻ പഠിക്കുന്നു',
    story: 'ഇന്ന്, രവി ആദ്യമായി ഒരു ഗിറ്റാർ കൈയിലെടുക്കുന്നു. ഗിറ്റാർ അവന്റെ കൈകളിൽ ഭാരമായി തോന്നുന്നു. രവി ഒരു കസേരയിൽ ഇരുന്ന് ഗിറ്റാർ തന്റെ മടിയിൽ വയ്ക്കുന്നു. അവൻ തന്ത്രികൾ നോക്കുന്നു. ആറ് തന്ത്രികളുണ്ട്. രവി ആദ്യത്തെ തന്ത്രി സ്പർശിക്കുന്നു. അത് ശബ്ദം ഉണ്ടാക്കുന്നു. അവൻ പുഞ്ചിരിക്കുന്നു. രവി ഗിറ്റാറിന്റെ കഴുത്ത് പിടിക്കാൻ ശ്രമിക്കുന്നു. അവന്റെ വിരലുകൾ ശക്തമല്ല. രവി ഒരു തന്ത്രി താഴേക്ക് അമർത്തുന്നു. അത് ബുദ്ധിമുട്ടാണ്. അവൻ ഒരു സ്വരം വായിക്കുന്നു. ശബ്ദം നല്ലതാണ്. രവി സന്തോഷവാനാണ്. അവൻ കൂടുതൽ പഠിക്കാൻ ആഗ്രഹിക്കുന്നു. രവി പത്ത് മിനിറ്റ് അഭ്യസിക്കുന്നു. അവന്റെ വിരലുകൾ അല്പം വേദനിക്കുന്നു. പക്ഷേ രവി ആവേശം അനുഭവിക്കുന്നു. നാളെ അവൻ വീണ്ടും അഭ്യസിക്കും.',
    language: 'ml'
  },
  'mr': {
    name: 'प्रिया',
    title: 'प्रिया प्राणिसंग्रहालयात जाते',
    description: 'प्रिया तिच्या कुटुंबासह प्राणिसंग्रहालयाला भेट देते',
    story: 'आज शनिवार आहे आणि प्रिया खूप उत्साहित आहे कारण तिचे कुटुंब प्राणिसंग्रहालयात जात आहे. सकाळी ते शहरातील प्राणिसंग्रहालयाकडे गाडी चालवतात. प्रवेशद्वारावर, प्रियाचे वडील सगळ्यांसाठी तिकिटे विकत घेतात. त्यांना दिसणारे पहिले प्राणी म्हणजे झाडांवरून पाने खाणारे उंच जिराफ. प्रिया त्यांना काळजीपूर्वक पाहते आणि शिकते की जिराफांची मान खूप लांब असते. मग ते माकडांच्या घराला भेट देतात जिथे खेळकर माकडे फांदीवरून फांदीवर झुलतात. प्रिया हसते जेव्हा एक लहान माकड तिला मजेशीर चेहरे बनवून दाखवतो. मग ते सावलीत आराम करणाऱ्या सिंहांना पाहायला जातात. प्रियाची आई समजावते की सिंह जंगलाचे राजे आहेत. पेंग्विन प्रदर्शनात, प्रिया काळे आणि पांढरे पक्षी थंड पाण्यात सुंदरतेने पोहताना पाहण्याचा आनंद घेते. जाण्यापूर्वी, ते भेटवस्तूंच्या दुकानाला भेट देतात जिथे प्रिया त्यांच्या आश्चर्यकारक दिवसाची आठवण ठेवण्यासाठी एक छोटे हत्तीचे खेळणे निवडते.',
    language: 'mr'
  },
  'ta': {
    name: 'கவிதா',
    title: 'கவிதா விலங்குகளின் பூங்காவுக்கு செல்கிறாள்',
    description: 'கவிதா தன் குடும்பத்துடன் விலங்குகளின் பூங்காவுக்கு செல்கிறது',
    story: 'இன்று சனிக்கிழமை மற்றும் கவிதா மிகவும் உற்சாகமாக இருக்கிறாள் ஏனென்றால் அவள் குடும்பம் விலங்குகளின் பூங்காவுக்கு செல்கிறது. காலையில் அவர்கள் நகரின் விலங்குகளின் பூங்காவுக்கு கார் ஓட்டிச் செல்கிறார்கள். நுழைவாயிலில், கவிதாவின் தந்தை அனைவருக்கும் டிக்கெட் வாங்குகிறார். அவர்கள் பார்க்கும் முதல் விலங்குகள் மரங்களிலிருந்து இலைகளை சாப்பிடும் உயரமான ஒட்டகச்சிவிங்கிகள். கவிதா அவற்றை கவனமாக கவனிக்கிறாள் மற்றும் ஒட்டகச்சிவிங்கிகள் மிக நீண்ட கழுத்தைக் கொண்டிருப்பதை கற்றுக்கொள்கிறாள். அடுத்து அவர்கள் குரங்கு வீட்டைப் பார்வையிடுகிறார்கள், அங்கு விளையாட்டுத்தனமான குரங்குகள் கிளையிலிருந்து கிளைக்கு தூக்கிப் போடுகின்றன. ஒரு சிறிய குரங்கு அவளுக்கு வேடிக்கையான முகங்களைக் காட்டும்போது கவிதா சிரிக்கிறாள். பின்னர் அவர்கள் நிழலில் ஓய்வெடுக்கும் சிங்கங்களைப் பார்க்கச் செல்கிறார்கள். கவிதாவின் தாய் சிங்கங்கள் காட்டின் அரசர்கள் என்று விளக்குகிறார். பென்குவின் கண்காட்சியில், கவிதா கருப்பு மற்றும் வெள்ளை பறவைகள் குளிர்ந்த நீரில் அழகாக நீந்துவதைப் பார்ப்பதில் மகிழ்ச்சி அடைகிறாள். செல்வதற்கு முன், அவர்கள் பரிசுக் கடையைப் பார்வையிடுகிறார்கள், அங்கு கவிதா தங்கள் அற்புதமான நாளை நினைவுகூர ஒரு சிறிய யானை பொம்மையைத் தேர்ந்தெடுக்கிறாள்.',
    language: 'ta'
  },
  'te': {
    name: 'సుమిత్రా',
    title: 'సుమిత్రా జూలోగికల్ పార్క్‌కు వెళ్తుంది',
    description: 'సుమిత్రా తన కుటుంబంతో జూలోగికల్ పార్క్‌ను సందర్శిస్తుంది',
    story: 'ఈరోజు శనివారం మరియు సుమిత్రా చాలా ఉత్సాహంగా ఉంది ఎందుకంటే ఆమె కుటుంబం జూలోగికల్ పార్క్‌కు వెళ్తోంది. ఉదయం వారు నగరంలోని జూలోగికల్ పార్క్‌కు కారు నడుపుతారు. ప్రవేశ ద్వారం వద్ద, సුమిత్రా తండ్రి అందరికీ టిక్కెట్లు కొంటాడు. వారు చూసే మొదటి జంతువులు చెట్లనుండి ఆకులు తింటున్న పొడవైన జిరాఫీలు. సుమిత్రా వాటిని జాగ్రత్తగా గమనిస్తుంది మరియు జిరాఫీలకు చాలా పొడవైన మెడ ఉందని తెలుసుకుంటుంది. తర్వాత వారు కోతుల ఇంటిని సందర్శిస్తారు, అక్కడ ఆట ప్రియమైన కోతులు కొమ్మ నుండి కొమ్మకు దూకుతున్నాయి. ఒక చిన్న కోతి ఆమెకు వేడిక్కైన ముఖాలు చేస్తున్నప్పుడు సుమిత్రా నవ్వుతుంది. ఆ తర్వాత వారు నీడలో విశ్రమిస్తున్న సింహాలను చూడటానికి వెళ్తారు. సుమిత్రా తల్లి సింహాలు అటవీ రాజులు అని వివరిస్తుంది. పెంగ్విన్ ప్రదర్శనలో, సుమిత్రా నలుపు మరియు తెలుపు పక్షులు చల్లని నీటిలో అందంగా ఈదుకోవడం చూడడంలో ఆనందిస్తుంది. వెళ్లే ముందు, వారు బహుమతుల దుకాణాన్ని సందర్శిస్తారు, అక్కడ సుమిత్రా వారి అద్భుతమైన రోజును గుర్తుంచుకోవడానికి ఒక చిన్న ఏనుగు బొమ్మను ఎంచుకుంటుంది.',
    language: 'te'
  },
  'ur': {
    name: 'فاطمہ',
    title: 'فاطمہ چڑیا گھر جاتی ہے',
    description: 'فاطمہ اپنے خاندان کے ساتھ چڑیا گھر کا دورہ کرتی ہے',
    story: 'آج ہفتہ کا دن ہے اور فاطمہ بہت پرجوش ہے کیونکہ اس کا خاندان چڑیا گھر جا رہا ہے۔ صبح میں وہ شہر کے چڑیا گھر کی طرف گاڑی چلاتے ہیں۔ داخلی دروازے پر، فاطمہ کے والد سب کے لیے ٹکٹ خریدتے ہیں۔ وہ پہلے جانور دیکھتے ہیں وہ لمبے زرافے ہیں جو درختوں سے پتے کھا رہے ہیں۔ فاطمہ انہیں احتیاط سے دیکھتی ہے اور سیکھتی ہے کہ زرافوں کی گردن بہت لمبی ہوتی ہے۔ پھر وہ بندروں کے گھر کا دورہ کرتے ہیں جہاں کھیل کود والے بندر شاخ سے شاخ پر جھولتے ہیں۔ فاطمہ ہنستی ہے جب ایک چھوٹا بندر اس کے لیے مضحکہ خیز چہرے بناتا ہے۔ پھر وہ سائے میں آرام کرنے والے شیروں کو دیکھنے جاتے ہیں۔ فاطمہ کی والدہ بتاتی ہیں کہ شیر جنگل کے بادشاہ ہیں۔ پینگوئن کی نمائش میں، فاطمہ سیاہ اور سفید پرندوں کو ٹھنڈے پانی میں خوبصورتی سے تیرتے دیکھ کر لطف اندوز ہوتی ہے۔ جانے سے پہلے، وہ تحائف کی دکان کا دورہ کرتے ہیں جہاں فاطمہ اپنے شاندار دن کو یاد رکھنے کے لیے ایک چھوٹا ہاتھی کا کھلونا منتخب کرتی ہے۔',
    language: 'ur'
  },
  'uk': {
    name: 'Катерина',
    title: 'Катерина Йде в Зоопарк',
    description: 'Катерина відвідує зоопарк зі своєю родиною',
    story: 'Сьогодні субота і Катерина дуже збуджена, тому що її родина йде в зоопарк. Вранці вони їдуть до міського зоопарку. Біля входу тато Катерини купує квитки для всіх. Перші тварини, яких вони бачать, це високі жирафи, які їдять листя з дерев. Катерина уважно спостерігає за ними і дізнається, що жирафи мають дуже довгі шиї. Потім вони відвідують мавп\'ячий будинок, де граючись мавпи гойдаються з гілки на гілку. Катерина сміється, коли маленька мавпочка робить їй кумедні гримаси. Потім вони йдуть дивитися на левів, які відпочивають у тіні. Мама Катерини пояснює, що леви - це королі джунглів. На виставці пінгвінів Катерина насолоджується спостереженням за чорно-білими пташками, які граціозно плавають у холодній воді. Перед від\'їздом вони відвідують сувенірну крамницю, де Катерина вибирає маленького плюшевого слоника, щоб пам\'ятати про їхній чудовий день.',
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
      const level = 3; // Fixed level for debugging (B1)
      const privacy = false; // Public stories

      addLog(`📖 Using hardcoded story: "${storyData.title}" by ${storyData.name}`);
      addLog(`🎯 Level: B1 (${level}), Privacy: ${privacy ? 'Private' : 'Public'}`);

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