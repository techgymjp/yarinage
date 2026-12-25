// 20言語の文言。{n} は数字と単位に置き換わる。
export const GAME_URL = 'https://techgymjp.github.io/yarinage/';

const K = ['name', 'title', 'start', 'howto', 'back', 'loading', 'hold', 'toLine', 'over', 'foul', 'next',
  'best', 'noRecord', 'share', 'again', 'home', 'copied', 'sound', 'language', 'step1', 'step2', 'step3', 'step4', 'pc', 'shareText', 'shareFoul', 'loadError'];

const T = {
  ja: ['日本語', 'やり投げ', 'はじめる', '遊び方', 'もどる', '読み込み中…', '押し続けて走る', '線まで{n}', '線を{n}越えた', 'ファウル', '次の1投',
    '最高記録', '記録なし', 'シェア', 'もう一度', 'タイトルへ', 'コピーしました', '音', '言語',
    '画面を押し続けると走り出し、だんだん速くなる。', '離すと槍を投げて踏ん張る。体は勢いで前へ滑る。', '速いほど長く滑る。つま先が線に触れたら記録なし。', '速く、線の近くで投げるほど記録が伸びる。3投でいちばんよい記録が残る。',
    'PC：マウスのボタンかスペースキーを押し続けて、離す。', 'やり投げで{d}！ つま先は線まで{n}。', 'やり投げ、3投とも止まれず記録なし…。', '読み込めませんでした。ページを開き直してください。'],
  en: ['English', 'Javelin Throw', 'Start', 'How to play', 'Back', 'Loading…', 'Hold to run', '{n} from the line', '{n} over the line', 'Foul', 'Next throw',
    'Best throw', 'No mark', 'Share', 'Play again', 'Title screen', 'Copied', 'Sound', 'Language',
    'Hold the screen to run. You get faster and faster.', 'Let go to throw and brake. Your body keeps sliding forward.', 'The faster you run, the longer you slide. Touch the line and there is no mark.', 'Throw fast and close to the line to go farther. Your best of 3 throws counts.',
    'PC: hold the mouse button or the space bar, then let go.', 'I threw {d} in Javelin Throw! My toe stopped {n} from the line.', 'Javelin Throw: 3 throws, 3 fouls. I could not stop…', 'Could not load. Please reopen the page.'],
  es: ['Español', 'Lanzamiento de jabalina', 'Empezar', 'Cómo jugar', 'Volver', 'Cargando…', 'Mantén pulsado para correr', 'A {n} de la línea', '{n} pasada la línea', 'Nulo', 'Siguiente tiro',
    'Mejor marca', 'Sin marca', 'Compartir', 'Jugar otra vez', 'Inicio', 'Copiado', 'Sonido', 'Idioma',
    'Mantén pulsada la pantalla para correr. Irás cada vez más rápido.', 'Suelta para lanzar y frenar. El cuerpo sigue deslizándose hacia delante.', 'Cuanto más rápido corres, más te deslizas. Si tocas la línea, no hay marca.', 'Lanza rápido y cerca de la línea para llegar más lejos. Cuenta el mejor de 3 tiros.',
    'PC: mantén pulsado el botón del ratón o la barra espaciadora y suelta.', '¡{d} en lanzamiento de jabalina! Mi pie se paró a {n} de la línea.', 'Lanzamiento de jabalina: 3 tiros, 3 nulos. No pude frenar…', 'No se pudo cargar. Vuelve a abrir la página.'],
  pt: ['Português', 'Lançamento de dardo', 'Começar', 'Como jogar', 'Voltar', 'Carregando…', 'Segure para correr', 'A {n} da linha', '{n} além da linha', 'Falta', 'Próximo lançamento',
    'Melhor marca', 'Sem marca', 'Compartilhar', 'Jogar de novo', 'Início', 'Copiado', 'Som', 'Idioma',
    'Segure a tela para correr. Você fica cada vez mais rápido.', 'Solte para lançar e frear. O corpo continua deslizando para a frente.', 'Quanto mais rápido, mais você desliza. Se tocar na linha, não há marca.', 'Lance rápido e perto da linha para ir mais longe. Vale o melhor de 3 lançamentos.',
    'PC: segure o botão do mouse ou a barra de espaço e solte.', '{d} no lançamento de dardo! Meu pé parou a {n} da linha.', 'Lançamento de dardo: 3 tentativas, 3 faltas. Não consegui parar…', 'Não foi possível carregar. Abra a página novamente.'],
  de: ['Deutsch', 'Speerwurf', 'Start', 'Anleitung', 'Zurück', 'Wird geladen…', 'Halten zum Laufen', '{n} bis zur Linie', '{n} über der Linie', 'Ungültig', 'Nächster Wurf',
    'Bester Wurf', 'Keine Weite', 'Teilen', 'Noch einmal', 'Startseite', 'Kopiert', 'Ton', 'Sprache',
    'Halte den Bildschirm gedrückt, um zu laufen. Du wirst immer schneller.', 'Lass los, um zu werfen und zu bremsen. Dein Körper rutscht weiter nach vorn.', 'Je schneller du läufst, desto weiter rutschst du. Berührst du die Linie, zählt der Wurf nicht.', 'Wirf schnell und nah an der Linie, um weiter zu kommen. Der beste von 3 Würfen zählt.',
    'PC: Maustaste oder Leertaste halten und loslassen.', '{d} im Speerwurf! Mein Fuß stoppte {n} vor der Linie.', 'Speerwurf: 3 Würfe, 3-mal ungültig. Ich konnte nicht bremsen…', 'Laden fehlgeschlagen. Bitte öffne die Seite erneut.'],
  fr: ['Français', 'Lancer du javelot', 'Commencer', 'Comment jouer', 'Retour', 'Chargement…', 'Maintenez pour courir', 'À {n} de la ligne', '{n} au-delà de la ligne', 'Essai nul', 'Lancer suivant',
    'Meilleur lancer', 'Aucune marque', 'Partager', 'Rejouer', 'Accueil', 'Copié', 'Son', 'Langue',
    'Maintenez l’écran appuyé pour courir, de plus en plus vite.', 'Relâchez pour lancer et freiner. Le corps continue de glisser vers l’avant.', 'Plus vous courez vite, plus vous glissez. Si vous touchez la ligne, l’essai est nul.', 'Lancez vite et près de la ligne pour aller plus loin. Le meilleur des 3 lancers compte.',
    'PC : maintenez le bouton de la souris ou la barre d’espace, puis relâchez.', '{d} au lancer du javelot ! Mon pied s’est arrêté à {n} de la ligne.', 'Lancer du javelot : 3 essais, 3 nuls. Impossible de m’arrêter…', 'Échec du chargement. Veuillez rouvrir la page.'],
  it: ['Italiano', 'Lancio del giavellotto', 'Inizia', 'Come si gioca', 'Indietro', 'Caricamento…', 'Tieni premuto per correre', 'A {n} dalla linea', '{n} oltre la linea', 'Nullo', 'Prossimo lancio',
    'Miglior lancio', 'Nessuna misura', 'Condividi', 'Gioca ancora', 'Inizio', 'Copiato', 'Audio', 'Lingua',
    'Tieni premuto lo schermo per correre, sempre più veloce.', 'Rilascia per lanciare e frenare. Il corpo continua a scivolare in avanti.', 'Più corri veloce, più scivoli. Se tocchi la linea, il lancio è nullo.', 'Lancia veloce e vicino alla linea per arrivare più lontano. Conta il migliore di 3 lanci.',
    'PC: tieni premuto il pulsante del mouse o la barra spaziatrice, poi rilascia.', '{d} nel lancio del giavellotto! Il mio piede si è fermato a {n} dalla linea.', 'Lancio del giavellotto: 3 lanci, 3 nulli. Non sono riuscito a fermarmi…', 'Caricamento non riuscito. Riapri la pagina.'],
  ko: ['한국어', '창던지기', '시작', '게임 방법', '뒤로', '불러오는 중…', '길게 눌러 달리기', '선까지 {n}', '선을 {n} 넘음', '파울', '다음 던지기',
    '최고 기록', '기록 없음', '공유', '다시 하기', '처음 화면', '복사했습니다', '소리', '언어',
    '화면을 계속 누르면 달리기 시작하고 점점 빨라집니다.', '손을 떼면 창을 던지고 버팁니다. 몸은 앞으로 미끄러집니다.', '빠를수록 길게 미끄러집니다. 발끝이 선에 닿으면 기록이 없습니다.', '빠르게, 선 가까이에서 던질수록 멀리 날아갑니다. 3번 중 최고 기록이 남습니다.',
    'PC: 마우스 버튼이나 스페이스바를 길게 누른 뒤 떼세요.', '창던지기 {d}! 발끝이 선까지 {n} 남기고 멈췄습니다.', '창던지기 3번 모두 파울. 멈출 수가 없었습니다…', '불러오지 못했습니다. 페이지를 다시 열어 주세요.'],
  'zh-Hant': ['繁體中文', '擲標槍', '開始', '遊戲說明', '返回', '載入中…', '按住開始助跑', '離線{n}', '超線{n}', '犯規', '下一擲',
    '最佳成績', '沒有成績', '分享', '再玩一次', '回到首頁', '已複製', '聲音', '語言',
    '按住畫面就會起跑，而且越跑越快。', '放開就會擲出標槍並煞住腳步，身體會順勢向前滑。', '跑得越快，滑得越遠。腳尖碰到線就沒有成績。', '跑得快、離線近，標槍就飛得遠。三擲取最佳成績。',
    '電腦：按住滑鼠按鍵或空白鍵，再放開。', '擲標槍擲出{d}！腳尖停在離線{n}的地方。', '擲標槍三擲全部犯規，煞不住啊…', '無法載入，請重新開啟頁面。'],
  id: ['Bahasa Indonesia', 'Lempar Lembing', 'Mulai', 'Cara bermain', 'Kembali', 'Memuat…', 'Tahan untuk berlari', '{n} dari garis', '{n} melewati garis', 'Diskualifikasi', 'Lemparan berikutnya',
    'Lemparan terbaik', 'Tidak ada hasil', 'Bagikan', 'Main lagi', 'Layar awal', 'Disalin', 'Suara', 'Bahasa',
    'Tahan layar untuk berlari. Larimu makin lama makin cepat.', 'Lepaskan untuk melempar dan mengerem. Tubuhmu tetap meluncur ke depan.', 'Makin cepat lari, makin jauh meluncur. Kalau menyentuh garis, lemparan tidak dihitung.', 'Lempar dengan cepat dan dekat garis agar lebih jauh. Yang dihitung adalah lemparan terbaik dari 3.',
    'PC: tahan tombol mouse atau spasi, lalu lepaskan.', 'Lempar lembing sejauh {d}! Ujung kakiku berhenti {n} dari garis.', 'Lempar lembing: 3 lemparan, semuanya gagal. Tidak bisa berhenti…', 'Gagal memuat. Silakan buka ulang halaman ini.'],
  ru: ['Русский', 'Метание копья', 'Начать', 'Как играть', 'Назад', 'Загрузка…', 'Удерживайте, чтобы бежать', '{n} до линии', '{n} за линией', 'Заступ', 'Следующий бросок',
    'Лучший бросок', 'Нет результата', 'Поделиться', 'Сыграть ещё', 'На главную', 'Скопировано', 'Звук', 'Язык',
    'Удерживайте палец на экране, чтобы бежать всё быстрее.', 'Отпустите, чтобы бросить копьё и затормозить. Тело продолжит скользить вперёд.', 'Чем быстрее бег, тем дольше скольжение. Коснётесь линии — бросок не засчитан.', 'Бросайте на скорости и ближе к линии, чтобы копьё летело дальше. Засчитывается лучший из 3 бросков.',
    'ПК: удерживайте кнопку мыши или пробел, затем отпустите.', 'Метание копья: {d}! Носок остановился, {n} до линии.', 'Метание копья: 3 броска, 3 заступа. Не получилось затормозить…', 'Не удалось загрузить. Откройте страницу ещё раз.'],
  vi: ['Tiếng Việt', 'Ném lao', 'Bắt đầu', 'Cách chơi', 'Quay lại', 'Đang tải…', 'Nhấn giữ để chạy', 'Cách vạch {n}', 'Quá vạch {n}', 'Phạm quy', 'Lần ném tiếp',
    'Thành tích tốt nhất', 'Không có thành tích', 'Chia sẻ', 'Chơi lại', 'Màn hình chính', 'Đã sao chép', 'Âm thanh', 'Ngôn ngữ',
    'Nhấn giữ màn hình để chạy, càng lúc càng nhanh.', 'Thả tay để ném lao và hãm lại. Cơ thể vẫn trượt về phía trước.', 'Chạy càng nhanh, trượt càng xa. Chạm vạch là không có thành tích.', 'Ném khi chạy nhanh và gần vạch để lao bay xa hơn. Tính lần ném tốt nhất trong 3 lần.',
    'Máy tính: nhấn giữ nút chuột hoặc phím cách rồi thả.', 'Ném lao được {d}! Mũi chân dừng cách vạch {n}.', 'Ném lao: 3 lần đều phạm quy. Không dừng lại được…', 'Không tải được. Vui lòng mở lại trang.'],
  tr: ['Türkçe', 'Cirit Atma', 'Başla', 'Nasıl oynanır', 'Geri', 'Yükleniyor…', 'Koşmak için basılı tut', 'Çizgiye {n}', 'Çizgiyi {n} geçti', 'Faul', 'Sonraki atış',
    'En iyi atış', 'Derece yok', 'Paylaş', 'Tekrar oyna', 'Ana ekran', 'Kopyalandı', 'Ses', 'Dil',
    'Koşmak için ekrana basılı tut. Gittikçe hızlanırsın.', 'Atmak ve frenlemek için bırak. Vücudun öne doğru kaymaya devam eder.', 'Ne kadar hızlı koşarsan o kadar uzun kayarsın. Çizgiye değersen atış sayılmaz.', 'Daha uzağa atmak için hızlı koş ve çizgiye yakın at. 3 atışın en iyisi sayılır.',
    'PC: fare düğmesini veya boşluk tuşunu basılı tut, sonra bırak.', 'Cirit atmada {d}! Ayağım çizgiye {n} kala durdu.', 'Cirit atma: 3 atış, 3 faul. Duramadım…', 'Yüklenemedi. Lütfen sayfayı yeniden aç.'],
  th: ['ไทย', 'พุ่งแหลน', 'เริ่ม', 'วิธีเล่น', 'กลับ', 'กำลังโหลด…', 'กดค้างเพื่อวิ่ง', 'ห่างเส้น {n}', 'เลยเส้น {n}', 'ฟาวล์', 'พุ่งครั้งต่อไป',
    'สถิติที่ดีที่สุด', 'ไม่มีสถิติ', 'แชร์', 'เล่นอีกครั้ง', 'หน้าแรก', 'คัดลอกแล้ว', 'เสียง', 'ภาษา',
    'กดหน้าจอค้างไว้เพื่อวิ่ง แล้วจะเร็วขึ้นเรื่อย ๆ', 'ปล่อยเพื่อพุ่งแหลนและเบรก ตัวจะยังไถลไปข้างหน้า', 'ยิ่งวิ่งเร็วยิ่งไถลไกล ถ้าปลายเท้าแตะเส้นจะไม่มีสถิติ', 'พุ่งตอนวิ่งเร็วและใกล้เส้นเพื่อให้ไปไกลขึ้น นับครั้งที่ดีที่สุดจาก 3 ครั้ง',
    'คอมพิวเตอร์: กดปุ่มเมาส์หรือแป้นเว้นวรรคค้างไว้แล้วปล่อย', 'พุ่งแหลนได้ {d}! ปลายเท้าหยุดห่างเส้น {n}', 'พุ่งแหลน 3 ครั้ง ฟาวล์ทั้งหมด หยุดไม่อยู่…', 'โหลดไม่สำเร็จ กรุณาเปิดหน้านี้ใหม่'],
  ar: ['العربية', 'رمي الرمح', 'ابدأ', 'طريقة اللعب', 'رجوع', 'جارٍ التحميل…', 'اضغط مطولًا للجري', '{n} قبل الخط', '{n} بعد الخط', 'محاولة خاطئة', 'الرمية التالية',
    'أفضل رمية', 'لا توجد نتيجة', 'مشاركة', 'العب مجددًا', 'الشاشة الرئيسية', 'تم النسخ', 'الصوت', 'اللغة',
    'اضغط على الشاشة باستمرار للجري، وستزداد سرعتك تدريجيًا.', 'ارفع إصبعك لرمي الرمح والتوقف. سيستمر جسمك في الانزلاق إلى الأمام.', 'كلما زادت سرعتك طال انزلاقك. إذا لمست الخط فلا تُحتسب الرمية.', 'ارمِ بسرعة وبالقرب من الخط لتصل أبعد. تُحتسب أفضل رمية من 3.',
    'الكمبيوتر: اضغط باستمرار على زر الفأرة أو مفتاح المسافة ثم اتركه.', 'رمي الرمح: {d}! توقفت قدمي {n} قبل الخط.', 'رمي الرمح: 3 رميات كلها خاطئة. لم أستطع التوقف…', 'تعذّر التحميل. يُرجى فتح الصفحة من جديد.'],
  hi: ['हिन्दी', 'भाला फेंक', 'शुरू करें', 'कैसे खेलें', 'वापस', 'लोड हो रहा है…', 'दौड़ने के लिए दबाए रखें', 'रेखा से {n} पहले', 'रेखा से {n} आगे', 'फ़ाउल', 'अगला थ्रो',
    'सबसे अच्छा थ्रो', 'कोई रिकॉर्ड नहीं', 'शेयर करें', 'फिर से खेलें', 'मुख्य स्क्रीन', 'कॉपी हो गया', 'आवाज़', 'भाषा',
    'दौड़ने के लिए स्क्रीन दबाए रखें। रफ़्तार बढ़ती जाएगी।', 'छोड़ते ही भाला फेंका जाएगा और पैर रुकने लगेंगे। शरीर आगे फिसलता रहेगा।', 'जितनी तेज़ दौड़, उतनी लंबी फिसलन। रेखा छू ली तो थ्रो नहीं गिना जाएगा।', 'दूर फेंकने के लिए तेज़ दौड़ें और रेखा के पास से फेंकें। 3 में से सबसे अच्छा थ्रो गिना जाएगा।',
    'PC: माउस बटन या स्पेस बार दबाए रखें, फिर छोड़ें।', 'भाला फेंक में {d}! मेरा पैर रेखा से {n} पहले रुका।', 'भाला फेंक: 3 थ्रो, तीनों फ़ाउल। रुक ही नहीं पाए…', 'लोड नहीं हो सका। कृपया पेज दोबारा खोलें।'],
  bn: ['বাংলা', 'বর্শা নিক্ষেপ', 'শুরু', 'কীভাবে খেলবেন', 'ফিরে যান', 'লোড হচ্ছে…', 'দৌড়াতে চেপে ধরুন', 'দাগ থেকে {n} আগে', 'দাগ থেকে {n} পরে', 'ফাউল', 'পরের নিক্ষেপ',
    'সেরা নিক্ষেপ', 'রেকর্ড নেই', 'শেয়ার', 'আবার খেলুন', 'মূল পর্দা', 'কপি হয়েছে', 'শব্দ', 'ভাষা',
    'দৌড়াতে পর্দা চেপে ধরে রাখুন। গতি ক্রমশ বাড়বে।', 'ছেড়ে দিলে বর্শা ছোড়া হবে এবং পা থামতে শুরু করবে। শরীর সামনে পিছলে যাবে।', 'যত জোরে দৌড়াবেন, তত বেশি পিছলাবেন। দাগ ছুঁলে নিক্ষেপ গণ্য হবে না।', 'দূরে ছুড়তে জোরে দৌড়ান এবং দাগের কাছ থেকে ছুড়ুন। ৩টির মধ্যে সেরা নিক্ষেপ গণ্য হবে।',
    'পিসি: মাউসের বোতাম বা স্পেস বার চেপে ধরে ছেড়ে দিন।', 'বর্শা নিক্ষেপে {d}! আমার পা দাগ থেকে {n} আগে থেমেছে।', 'বর্শা নিক্ষেপ: ৩টিই ফাউল। থামতেই পারলাম না…', 'লোড করা যায়নি। পৃষ্ঠাটি আবার খুলুন।'],
  ur: ['اردو', 'نیزہ پھینکنا', 'شروع کریں', 'کھیلنے کا طریقہ', 'واپس', 'لوڈ ہو رہا ہے…', 'دوڑنے کے لیے دبائے رکھیں', 'لکیر سے {n} پہلے', 'لکیر سے {n} آگے', 'فاؤل', 'اگلی تھرو',
    'بہترین تھرو', 'کوئی ریکارڈ نہیں', 'شیئر کریں', 'دوبارہ کھیلیں', 'مرکزی اسکرین', 'کاپی ہو گیا', 'آواز', 'زبان',
    'دوڑنے کے لیے اسکرین دبائے رکھیں۔ رفتار بڑھتی جائے گی۔', 'چھوڑتے ہی نیزہ پھینکا جائے گا اور پاؤں رکنے لگیں گے۔ جسم آگے پھسلتا رہے گا۔', 'جتنی تیز دوڑ، اتنی لمبی پھسلن۔ لکیر کو چھو لیا تو تھرو شمار نہیں ہوگی۔', 'دور پھینکنے کے لیے تیز دوڑیں اور لکیر کے قریب سے پھینکیں۔ 3 میں سے بہترین تھرو شمار ہوگی۔',
    'کمپیوٹر: ماؤس کا بٹن یا اسپیس بار دبائے رکھیں، پھر چھوڑ دیں۔', 'نیزہ پھینکنے میں {d}! میرا پاؤں لکیر سے {n} پہلے رکا۔', 'نیزہ پھینکنا: 3 تھرو، تینوں فاؤل۔ رک ہی نہ سکے…', 'لوڈ نہیں ہو سکا۔ براہِ کرم صفحہ دوبارہ کھولیں۔'],
  sw: ['Kiswahili', 'Kurusha Mkuki', 'Anza', 'Jinsi ya kucheza', 'Rudi', 'Inapakia…', 'Shikilia ili kukimbia', '{n} kabla ya mstari', '{n} kupita mstari', 'Kosa', 'Mrusho unaofuata',
    'Mrusho bora', 'Hakuna rekodi', 'Shiriki', 'Cheza tena', 'Skrini ya kwanza', 'Imenakiliwa', 'Sauti', 'Lugha',
    'Shikilia skrini ili kukimbia. Kasi itaongezeka polepole.', 'Achia ili kurusha mkuki na kufunga breki. Mwili utaendelea kuteleza mbele.', 'Ukikimbia kwa kasi zaidi, utateleza zaidi. Ukigusa mstari, mrusho hauhesabiwi.', 'Rusha kwa kasi na karibu na mstari ili ufike mbali. Mrusho bora kati ya 3 ndio unaohesabiwa.',
    'Kompyuta: shikilia kitufe cha kipanya au upau wa nafasi, kisha achia.', 'Nimerusha mkuki {d}! Mguu wangu ulisimama {n} kabla ya mstari.', 'Kurusha mkuki: mirusho 3, yote makosa. Sikuweza kusimama…', 'Imeshindwa kupakia. Tafadhali fungua ukurasa tena.'],
  ta: ['தமிழ்', 'ஈட்டி எறிதல்', 'தொடங்கு', 'விளையாடும் முறை', 'பின்செல்', 'ஏற்றுகிறது…', 'ஓட அழுத்திப் பிடிக்கவும்', 'கோட்டிற்கு {n} முன்', 'கோட்டைத் தாண்டி {n}', 'தவறு', 'அடுத்த எறிதல்',
    'சிறந்த எறிதல்', 'பதிவு இல்லை', 'பகிர்', 'மீண்டும் விளையாடு', 'முதல் திரை', 'நகலெடுக்கப்பட்டது', 'ஒலி', 'மொழி',
    'ஓட, திரையை அழுத்திப் பிடிக்கவும். வேகம் படிப்படியாகக் கூடும்.', 'விட்டால் ஈட்டியை எறிந்து நிற்க முயல்வீர்கள். உடல் முன்னே சறுக்கும்.', 'வேகம் கூடினால் சறுக்கலும் கூடும். கோட்டைத் தொட்டால் எறிதல் கணக்கில் வராது.', 'தூரம் எறிய, வேகமாக ஓடி கோட்டின் அருகில் எறியுங்கள். 3 எறிதல்களில் சிறந்தது கணக்கிடப்படும்.',
    'கணினி: மவுஸ் பொத்தான் அல்லது ஸ்பேஸ் பாரை அழுத்திப் பிடித்து விடவும்.', 'ஈட்டி எறிதலில் {d}! என் கால் கோட்டிற்கு {n} முன் நின்றது.', 'ஈட்டி எறிதல்: 3 முறையும் தவறு. நிற்கவே முடியவில்லை…', 'ஏற்ற முடியவில்லை. பக்கத்தை மீண்டும் திறக்கவும்.']
};

export const LANGS = Object.keys(T);
export const strings = Object.fromEntries(LANGS.map(l => [l, Object.fromEntries(K.map((k, i) => [k, T[l][i]]))]));
export const isRtl = l => l === 'ar' || l === 'ur';

export function detect() {
  let saved = null;
  try { saved = localStorage.getItem('yarinage.lang'); } catch {}
  for (const w of [new URLSearchParams(location.search).get('lang'), saved, ...(navigator.languages || [navigator.language])]) {
    if (!w) continue;
    if (LANGS.includes(w)) return w;
    const b = w.toLowerCase().split('-')[0];
    if (b === 'zh') return 'zh-Hant';
    if (b === 'in') return 'id';
    if (LANGS.includes(b)) return b;
  }
  return 'en';
}

// 右から左に書く言語でも「72.35m」の並びが崩れないようにする
export const ltr = s => `\u2066${s}\u2069`;
