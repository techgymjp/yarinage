// 20言語の文言。{n} は数字と単位に置き換わる。
export const GAME_URL = 'https://techgymjp.github.io/yarinage/';

const K = ['name', 'title', 'start', 'howto', 'back', 'loading', 'hold', 'toLine', 'over', 'foul', 'next',
  'best', 'noRecord', 'share', 'again', 'home', 'copied', 'sound', 'language', 'step1', 'step3', 'step4', 'shareText', 'shareFoul', 'loadError'];

const T = {
  ja: ['日本語', 'やり投げ', 'はじめる', '遊び方', 'もどる', '読み込み中…', '押し続けて走る', '線まで{n}', '線を{n}越えた', 'ファウル', '次の1投',
    '最高記録', '記録なし', 'シェア', 'もう一度', 'タイトルへ', 'コピーしました', '音', '言語',
    '画面を押し続けると走り出し、だんだん速くなる。', '速いほど長く滑る。つま先が線に触れたら記録なし。', '速く、線の近くで投げるほど記録が伸びる。3投でいちばんよい記録が残る。',
    'やり投げで{d}！ つま先は線まで{n}。', 'やり投げ、3投とも止まれず記録なし…。', '読み込めませんでした。ページを開き直してください。'],
  en: ['English', 'Javelin Throw', 'Start', 'How to play', 'Back', 'Loading…', 'Hold to run', '{n} from the line', '{n} over the line', 'Foul', 'Next throw',
    'Best throw', 'No mark', 'Share', 'Play again', 'Title screen', 'Copied', 'Sound', 'Language',
    'Hold the screen to run. You get faster and faster.', 'The faster you run, the longer you slide. Touch the line and there is no mark.', 'Throw fast and close to the line to go farther. Your best of 3 throws counts.',
    'I threw {d} in Javelin Throw! My toe stopped {n} from the line.', 'Javelin Throw: 3 throws, 3 fouls. I could not stop…', 'Could not load. Please reopen the page.'],
  es: ['Español', 'Lanzamiento de jabalina', 'Empezar', 'Cómo jugar', 'Volver', 'Cargando…', 'Mantén pulsado para correr', 'A {n} de la línea', '{n} pasada la línea', 'Nulo', 'Siguiente tiro',
    'Mejor marca', 'Sin marca', 'Compartir', 'Jugar otra vez', 'Inicio', 'Copiado', 'Sonido', 'Idioma',
    'Mantén pulsada la pantalla para correr. Irás cada vez más rápido.', 'Cuanto más rápido corres, más te deslizas. Si tocas la línea, no hay marca.', 'Lanza rápido y cerca de la línea para llegar más lejos. Cuenta el mejor de 3 tiros.',
    '¡{d} en lanzamiento de jabalina! Mi pie se paró a {n} de la línea.', 'Lanzamiento de jabalina: 3 tiros, 3 nulos. No pude frenar…', 'No se pudo cargar. Vuelve a abrir la página.'],
  pt: ['Português', 'Lançamento de dardo', 'Começar', 'Como jogar', 'Voltar', 'Carregando…', 'Segure para correr', 'A {n} da linha', '{n} além da linha', 'Falta', 'Próximo lançamento',
    'Melhor marca', 'Sem marca', 'Compartilhar', 'Jogar de novo', 'Início', 'Copiado', 'Som', 'Idioma',
    'Segure a tela para correr. Você fica cada vez mais rápido.', 'Quanto mais rápido, mais você desliza. Se tocar na linha, não há marca.', 'Lance rápido e perto da linha para ir mais longe. Vale o melhor de 3 lançamentos.',
    '{d} no lançamento de dardo! Meu pé parou a {n} da linha.', 'Lançamento de dardo: 3 tentativas, 3 faltas. Não consegui parar…', 'Não foi possível carregar. Abra a página novamente.'],
  de: ['Deutsch', 'Speerwurf', 'Start', 'Anleitung', 'Zurück', 'Wird geladen…', 'Halten zum Laufen', '{n} bis zur Linie', '{n} über der Linie', 'Ungültig', 'Nächster Wurf',
    'Bester Wurf', 'Keine Weite', 'Teilen', 'Noch einmal', 'Startseite', 'Kopiert', 'Ton', 'Sprache',
    'Halte den Bildschirm gedrückt, um zu laufen. Du wirst immer schneller.', 'Je schneller du läufst, desto weiter rutschst du. Berührst du die Linie, zählt der Wurf nicht.', 'Wirf schnell und nah an der Linie, um weiter zu kommen. Der beste von 3 Würfen zählt.',
    '{d} im Speerwurf! Mein Fuß stoppte {n} vor der Linie.', 'Speerwurf: 3 Würfe, 3-mal ungültig. Ich konnte nicht bremsen…', 'Laden fehlgeschlagen. Bitte öffne die Seite erneut.'],
  fr: ['Français', 'Lancer du javelot', 'Commencer', 'Comment jouer', 'Retour', 'Chargement…', 'Maintenez pour courir', 'À {n} de la ligne', '{n} au-delà de la ligne', 'Essai nul', 'Lancer suivant',
    'Meilleur lancer', 'Aucune marque', 'Partager', 'Rejouer', 'Accueil', 'Copié', 'Son', 'Langue',
    'Maintenez l’écran appuyé pour courir, de plus en plus vite.', 'Plus vous courez vite, plus vous glissez. Si vous touchez la ligne, l’essai est nul.', 'Lancez vite et près de la ligne pour aller plus loin. Le meilleur des 3 lancers compte.',
    '{d} au lancer du javelot ! Mon pied s’est arrêté à {n} de la ligne.', 'Lancer du javelot : 3 essais, 3 nuls. Impossible de m’arrêter…', 'Échec du chargement. Veuillez rouvrir la page.'],
  it: ['Italiano', 'Lancio del giavellotto', 'Inizia', 'Come si gioca', 'Indietro', 'Caricamento…', 'Tieni premuto per correre', 'A {n} dalla linea', '{n} oltre la linea', 'Nullo', 'Prossimo lancio',
    'Miglior lancio', 'Nessuna misura', 'Condividi', 'Gioca ancora', 'Inizio', 'Copiato', 'Audio', 'Lingua',
    'Tieni premuto lo schermo per correre, sempre più veloce.', 'Più corri veloce, più scivoli. Se tocchi la linea, il lancio è nullo.', 'Lancia veloce e vicino alla linea per arrivare più lontano. Conta il migliore di 3 lanci.',
    '{d} nel lancio del giavellotto! Il mio piede si è fermato a {n} dalla linea.', 'Lancio del giavellotto: 3 lanci, 3 nulli. Non sono riuscito a fermarmi…', 'Caricamento non riuscito. Riapri la pagina.'],
  ko: ['한국어', '창던지기', '시작', '게임 방법', '뒤로', '불러오는 중…', '길게 눌러 달리기', '선까지 {n}', '선을 {n} 넘음', '파울', '다음 던지기',
    '최고 기록', '기록 없음', '공유', '다시 하기', '처음 화면', '복사했습니다', '소리', '언어',
    '화면을 계속 누르면 달리기 시작하고 점점 빨라집니다.', '빠를수록 길게 미끄러집니다. 발끝이 선에 닿으면 기록이 없습니다.', '빠르게, 선 가까이에서 던질수록 멀리 날아갑니다. 3번 중 최고 기록이 남습니다.',
    '창던지기 {d}! 발끝이 선까지 {n} 남기고 멈췄습니다.', '창던지기 3번 모두 파울. 멈출 수가 없었습니다…', '불러오지 못했습니다. 페이지를 다시 열어 주세요.'],
  'zh-Hant': ['繁體中文', '擲標槍', '開始', '遊戲說明', '返回', '載入中…', '按住開始助跑', '離線{n}', '超線{n}', '犯規', '下一擲',
    '最佳成績', '沒有成績', '分享', '再玩一次', '回到首頁', '已複製', '聲音', '語言',
    '按住畫面就會起跑，而且越跑越快。', '跑得越快，滑得越遠。腳尖碰到線就沒有成績。', '跑得快、離線近，標槍就飛得遠。三擲取最佳成績。',
    '擲標槍擲出{d}！腳尖停在離線{n}的地方。', '擲標槍三擲全部犯規，煞不住啊…', '無法載入，請重新開啟頁面。'],
  id: ['Bahasa Indonesia', 'Lempar Lembing', 'Mulai', 'Cara bermain', 'Kembali', 'Memuat…', 'Tahan untuk berlari', '{n} dari garis', '{n} melewati garis', 'Diskualifikasi', 'Lemparan berikutnya',
    'Lemparan terbaik', 'Tidak ada hasil', 'Bagikan', 'Main lagi', 'Layar awal', 'Disalin', 'Suara', 'Bahasa',
    'Tahan layar untuk berlari. Larimu makin lama makin cepat.', 'Makin cepat lari, makin jauh meluncur. Kalau menyentuh garis, lemparan tidak dihitung.', 'Lempar dengan cepat dan dekat garis agar lebih jauh. Yang dihitung adalah lemparan terbaik dari 3.',
    'Lempar lembing sejauh {d}! Ujung kakiku berhenti {n} dari garis.', 'Lempar lembing: 3 lemparan, semuanya gagal. Tidak bisa berhenti…', 'Gagal memuat. Silakan buka ulang halaman ini.'],
  ru: ['Русский', 'Метание копья', 'Начать', 'Как играть', 'Назад', 'Загрузка…', 'Удерживайте, чтобы бежать', '{n} до линии', '{n} за линией', 'Заступ', 'Следующий бросок',
    'Лучший бросок', 'Нет результата', 'Поделиться', 'Сыграть ещё', 'На главную', 'Скопировано', 'Звук', 'Язык',
    'Удерживайте палец на экране, чтобы бежать всё быстрее.', 'Чем быстрее бег, тем дольше скольжение. Коснётесь линии — бросок не засчитан.', 'Бросайте на скорости и ближе к линии, чтобы копьё летело дальше. Засчитывается лучший из 3 бросков.',
    'Метание копья: {d}! Носок остановился, {n} до линии.', 'Метание копья: 3 броска, 3 заступа. Не получилось затормозить…', 'Не удалось загрузить. Откройте страницу ещё раз.'],
  vi: ['Tiếng Việt', 'Ném lao', 'Bắt đầu', 'Cách chơi', 'Quay lại', 'Đang tải…', 'Nhấn giữ để chạy', 'Cách vạch {n}', 'Quá vạch {n}', 'Phạm quy', 'Lần ném tiếp',
    'Thành tích tốt nhất', 'Không có thành tích', 'Chia sẻ', 'Chơi lại', 'Màn hình chính', 'Đã sao chép', 'Âm thanh', 'Ngôn ngữ',
    'Nhấn giữ màn hình để chạy, càng lúc càng nhanh.', 'Chạy càng nhanh, trượt càng xa. Chạm vạch là không có thành tích.', 'Ném khi chạy nhanh và gần vạch để lao bay xa hơn. Tính lần ném tốt nhất trong 3 lần.',
    'Ném lao được {d}! Mũi chân dừng cách vạch {n}.', 'Ném lao: 3 lần đều phạm quy. Không dừng lại được…', 'Không tải được. Vui lòng mở lại trang.'],
  tr: ['Türkçe', 'Cirit Atma', 'Başla', 'Nasıl oynanır', 'Geri', 'Yükleniyor…', 'Koşmak için basılı tut', 'Çizgiye {n}', 'Çizgiyi {n} geçti', 'Faul', 'Sonraki atış',
    'En iyi atış', 'Derece yok', 'Paylaş', 'Tekrar oyna', 'Ana ekran', 'Kopyalandı', 'Ses', 'Dil',
    'Koşmak için ekrana basılı tut. Gittikçe hızlanırsın.', 'Ne kadar hızlı koşarsan o kadar uzun kayarsın. Çizgiye değersen atış sayılmaz.', 'Daha uzağa atmak için hızlı koş ve çizgiye yakın at. 3 atışın en iyisi sayılır.',
    'Cirit atmada {d}! Ayağım çizgiye {n} kala durdu.', 'Cirit atma: 3 atış, 3 faul. Duramadım…', 'Yüklenemedi. Lütfen sayfayı yeniden aç.'],
  th: ['ไทย', 'พุ่งแหลน', 'เริ่ม', 'วิธีเล่น', 'กลับ', 'กำลังโหลด…', 'กดค้างเพื่อวิ่ง', 'ห่างเส้น {n}', 'เลยเส้น {n}', 'ฟาวล์', 'พุ่งครั้งต่อไป',
    'สถิติที่ดีที่สุด', 'ไม่มีสถิติ', 'แชร์', 'เล่นอีกครั้ง', 'หน้าแรก', 'คัดลอกแล้ว', 'เสียง', 'ภาษา',
    'กดหน้าจอค้างไว้เพื่อวิ่ง แล้วจะเร็วขึ้นเรื่อย ๆ', 'ยิ่งวิ่งเร็วยิ่งไถลไกล ถ้าปลายเท้าแตะเส้นจะไม่มีสถิติ', 'พุ่งตอนวิ่งเร็วและใกล้เส้นเพื่อให้ไปไกลขึ้น นับครั้งที่ดีที่สุดจาก 3 ครั้ง',
    'พุ่งแหลนได้ {d}! ปลายเท้าหยุดห่างเส้น {n}', 'พุ่งแหลน 3 ครั้ง ฟาวล์ทั้งหมด หยุดไม่อยู่…', 'โหลดไม่สำเร็จ กรุณาเปิดหน้านี้ใหม่'],
  ar: ['العربية', 'رمي الرمح', 'ابدأ', 'طريقة اللعب', 'رجوع', 'جارٍ التحميل…', 'اضغط مطولًا للجري', '{n} قبل الخط', '{n} بعد الخط', 'محاولة خاطئة', 'الرمية التالية',
    'أفضل رمية', 'لا توجد نتيجة', 'مشاركة', 'العب مجددًا', 'الشاشة الرئيسية', 'تم النسخ', 'الصوت', 'اللغة',
    'اضغط على الشاشة باستمرار للجري، وستزداد سرعتك تدريجيًا.', 'كلما زادت سرعتك طال انزلاقك. إذا لمست الخط فلا تُحتسب الرمية.', 'ارمِ بسرعة وبالقرب من الخط لتصل أبعد. تُحتسب أفضل رمية من 3.',
    'رمي الرمح: {d}! توقفت قدمي {n} قبل الخط.', 'رمي الرمح: 3 رميات كلها خاطئة. لم أستطع التوقف…', 'تعذّر التحميل. يُرجى فتح الصفحة من جديد.'],
  hi: ['हिन्दी', 'भाला फेंक', 'शुरू करें', 'कैसे खेलें', 'वापस', 'लोड हो रहा है…', 'दौड़ने के लिए दबाए रखें', 'रेखा से {n} पहले', 'रेखा से {n} आगे', 'फ़ाउल', 'अगला थ्रो',
    'सबसे अच्छा थ्रो', 'कोई रिकॉर्ड नहीं', 'शेयर करें', 'फिर से खेलें', 'मुख्य स्क्रीन', 'कॉपी हो गया', 'आवाज़', 'भाषा',
    'दौड़ने के लिए स्क्रीन दबाए रखें। रफ़्तार बढ़ती जाएगी।', 'जितनी तेज़ दौड़, उतनी लंबी फिसलन। रेखा छू ली तो थ्रो नहीं गिना जाएगा।', 'दूर फेंकने के लिए तेज़ दौड़ें और रेखा के पास से फेंकें। 3 में से सबसे अच्छा थ्रो गिना जाएगा।',
    'भाला फेंक में {d}! मेरा पैर रेखा से {n} पहले रुका।', 'भाला फेंक: 3 थ्रो, तीनों फ़ाउल। रुक ही नहीं पाए…', 'लोड नहीं हो सका। कृपया पेज दोबारा खोलें।'],
  bn: ['বাংলা', 'বর্শা নিক্ষেপ', 'শুরু', 'কীভাবে খেলবেন', 'ফিরে যান', 'লোড হচ্ছে…', 'দৌড়াতে চেপে ধরুন', 'দাগ থেকে {n} আগে', 'দাগ থেকে {n} পরে', 'ফাউল', 'পরের নিক্ষেপ',
    'সেরা নিক্ষেপ', 'রেকর্ড নেই', 'শেয়ার', 'আবার খেলুন', 'মূল পর্দা', 'কপি হয়েছে', 'শব্দ', 'ভাষা',
    'দৌড়াতে পর্দা চেপে ধরে রাখুন। গতি ক্রমশ বাড়বে।', 'যত জোরে দৌড়াবেন, তত বেশি পিছলাবেন। দাগ ছুঁলে নিক্ষেপ গণ্য হবে না।', 'দূরে ছুড়তে জোরে দৌড়ান এবং দাগের কাছ থেকে ছুড়ুন। ৩টির মধ্যে সেরা নিক্ষেপ গণ্য হবে।',
    'বর্শা নিক্ষেপে {d}! আমার পা দাগ থেকে {n} আগে থেমেছে।', 'বর্শা নিক্ষেপ: ৩টিই ফাউল। থামতেই পারলাম না…', 'লোড করা যায়নি। পৃষ্ঠাটি আবার খুলুন।'],
  ur: ['اردو', 'نیزہ پھینکنا', 'شروع کریں', 'کھیلنے کا طریقہ', 'واپس', 'لوڈ ہو رہا ہے…', 'دوڑنے کے لیے دبائے رکھیں', 'لکیر سے {n} پہلے', 'لکیر سے {n} آگے', 'فاؤل', 'اگلی تھرو',
    'بہترین تھرو', 'کوئی ریکارڈ نہیں', 'شیئر کریں', 'دوبارہ کھیلیں', 'مرکزی اسکرین', 'کاپی ہو گیا', 'آواز', 'زبان',
    'دوڑنے کے لیے اسکرین دبائے رکھیں۔ رفتار بڑھتی جائے گی۔', 'جتنی تیز دوڑ، اتنی لمبی پھسلن۔ لکیر کو چھو لیا تو تھرو شمار نہیں ہوگی۔', 'دور پھینکنے کے لیے تیز دوڑیں اور لکیر کے قریب سے پھینکیں۔ 3 میں سے بہترین تھرو شمار ہوگی۔',
    'نیزہ پھینکنے میں {d}! میرا پاؤں لکیر سے {n} پہلے رکا۔', 'نیزہ پھینکنا: 3 تھرو، تینوں فاؤل۔ رک ہی نہ سکے…', 'لوڈ نہیں ہو سکا۔ براہِ کرم صفحہ دوبارہ کھولیں۔'],
  sw: ['Kiswahili', 'Kurusha Mkuki', 'Anza', 'Jinsi ya kucheza', 'Rudi', 'Inapakia…', 'Shikilia ili kukimbia', '{n} kabla ya mstari', '{n} kupita mstari', 'Kosa', 'Mrusho unaofuata',
    'Mrusho bora', 'Hakuna rekodi', 'Shiriki', 'Cheza tena', 'Skrini ya kwanza', 'Imenakiliwa', 'Sauti', 'Lugha',
    'Shikilia skrini ili kukimbia. Kasi itaongezeka polepole.', 'Ukikimbia kwa kasi zaidi, utateleza zaidi. Ukigusa mstari, mrusho hauhesabiwi.', 'Rusha kwa kasi na karibu na mstari ili ufike mbali. Mrusho bora kati ya 3 ndio unaohesabiwa.',
    'Nimerusha mkuki {d}! Mguu wangu ulisimama {n} kabla ya mstari.', 'Kurusha mkuki: mirusho 3, yote makosa. Sikuweza kusimama…', 'Imeshindwa kupakia. Tafadhali fungua ukurasa tena.'],
  ta: ['தமிழ்', 'ஈட்டி எறிதல்', 'தொடங்கு', 'விளையாடும் முறை', 'பின்செல்', 'ஏற்றுகிறது…', 'ஓட அழுத்திப் பிடிக்கவும்', 'கோட்டிற்கு {n} முன்', 'கோட்டைத் தாண்டி {n}', 'தவறு', 'அடுத்த எறிதல்',
    'சிறந்த எறிதல்', 'பதிவு இல்லை', 'பகிர்', 'மீண்டும் விளையாடு', 'முதல் திரை', 'நகலெடுக்கப்பட்டது', 'ஒலி', 'மொழி',
    'ஓட, திரையை அழுத்திப் பிடிக்கவும். வேகம் படிப்படியாகக் கூடும்.', 'வேகம் கூடினால் சறுக்கலும் கூடும். கோட்டைத் தொட்டால் எறிதல் கணக்கில் வராது.', 'தூரம் எறிய, வேகமாக ஓடி கோட்டின் அருகில் எறியுங்கள். 3 எறிதல்களில் சிறந்தது கணக்கிடப்படும்.',
    'ஈட்டி எறிதலில் {d}! என் கால் கோட்டிற்கு {n} முன் நின்றது.', 'ஈட்டி எறிதல்: 3 முறையும் தவறு. நிற்கவே முடியவில்லை…', 'ஏற்ற முடியவில்லை. பக்கத்தை மீண்டும் திறக்கவும்.']
};

// 段階2で加えた文言：追い風、向かい風、腹から落ちた、角度の説明、風の説明、PCの操作、はじく合図、投げ方
const T2 = {
  ja: ['追い風', '向かい風', '腹から落ちた', 'はじく向きが角度、速さと長さが強さになる。ななめ45度にはじくと約34度で、いちばん飛ぶ。強く投げるほど止まりにくい。', '風は1投ごとに変わる。追い風なら高め、向かい風なら低めに投げる。黄色い印は、前に離した位置。', 'PC：マウスのボタンを押し続けて走り、ななめ上へはじいて離す。', 'ななめ上へはじく', '線の手前で、ななめ上へはじくと槍を投げる。体は勢いで前へ滑る。'],
  en: ['Tailwind', 'Headwind', 'Landed flat', 'Flick direction sets the angle; speed and length set the power. A 45° flick gives about 34°, the best angle. Harder throws make it harder to stop.', 'The wind changes every throw. Aim higher with a tailwind, lower into a headwind. Yellow marks show where you last let go.', 'PC: hold the mouse button to run, then flick diagonally up and let go.', 'Flick up diagonally', 'Flick diagonally upward before the line to throw. Your body keeps sliding forward.'],
  es: ['Viento a favor', 'Viento en contra', 'Cayó plana', 'La dirección marca el ángulo; la rapidez y el largo, la fuerza. A 45° sale con unos 34°, el mejor ángulo. Cuanto más fuerte lanzas, más cuesta frenar.', 'El viento cambia en cada tiro. Apunta más alto con viento a favor y más bajo con viento en contra. Las marcas amarillas indican dónde soltaste antes.', 'PC: mantén el botón del ratón para correr, desliza en diagonal hacia arriba y suelta.', 'Desliza en diagonal hacia arriba', 'Antes de la línea, desliza rápido en diagonal hacia arriba para lanzar. El cuerpo sigue deslizándose.'],
  pt: ['Vento a favor', 'Vento contra', 'Caiu deitado', 'A direção define o ângulo; a rapidez e o comprimento, a força. A 45° sai com cerca de 34°, o melhor ângulo. Quanto mais forte, mais difícil parar.', 'O vento muda a cada lançamento. Mire mais alto com vento a favor e mais baixo com vento contra. As marcas amarelas mostram onde você soltou antes.', 'PC: segure o botão do mouse para correr, deslize na diagonal para cima e solte.', 'Deslize na diagonal para cima', 'Antes da linha, deslize rápido na diagonal para cima para lançar. O corpo continua deslizando.'],
  de: ['Rückenwind', 'Gegenwind', 'Flach gelandet', 'Die Richtung bestimmt den Winkel, Tempo und Länge die Kraft. 45° gewischt ergibt etwa 34°, den besten Winkel. Je kräftiger, desto schwerer das Bremsen.', 'Der Wind ändert sich bei jedem Wurf. Bei Rückenwind höher, bei Gegenwind flacher werfen. Gelbe Marken zeigen, wo du zuletzt losgelassen hast.', 'PC: Maustaste zum Laufen halten, schräg nach oben ziehen und loslassen.', 'Schräg nach oben wischen', 'Wische vor der Linie schnell schräg nach oben, um zu werfen. Dein Körper rutscht weiter.'],
  fr: ['Vent arrière', 'Vent de face', 'Retombé à plat', 'La direction donne l’angle ; la vitesse et la longueur, la force. À 45°, le javelot part à environ 34°, l’idéal. Plus c’est fort, plus il est dur de s’arrêter.', 'Le vent change à chaque lancer. Visez plus haut avec le vent arrière, plus bas avec le vent de face. Les repères jaunes montrent où vous avez relâché.', 'PC : maintenez le bouton de la souris pour courir, balayez en diagonale vers le haut et relâchez.', 'Balayez en diagonale vers le haut', 'Avant la ligne, balayez vite en diagonale vers le haut pour lancer. Le corps continue de glisser.'],
  it: ['Vento a favore', 'Vento contrario', 'Caduto di piatto', 'La direzione dà l’angolo; velocità e lunghezza danno la forza. A 45° parte a circa 34°, l’angolo migliore. Più forte lanci, più è difficile fermarsi.', 'Il vento cambia a ogni lancio. Mira più in alto col vento a favore, più in basso col vento contrario. I segni gialli mostrano dove hai rilasciato.', 'PC: tieni premuto il pulsante del mouse per correre, scorri in diagonale verso l’alto e rilascia.', 'Scorri in diagonale verso l’alto', 'Prima della linea, scorri veloce in diagonale verso l’alto per lanciare. Il corpo continua a scivolare.'],
  ko: ['뒷바람', '맞바람', '창이 눕혀 떨어짐', '튕기는 방향이 각도, 빠르기와 길이가 힘이 됩니다. 45도로 튕기면 약 34도로 가장 멀리 날아갑니다. 세게 던질수록 멈추기 어렵습니다.', '바람은 던질 때마다 바뀝니다. 뒷바람이면 높게, 맞바람이면 낮게 던지세요. 노란 표시는 지난번에 손을 뗀 위치입니다.', 'PC: 마우스 버튼을 눌러 달리다가 대각선 위로 튕기며 떼세요.', '대각선 위로 튕기기', '선 앞에서 대각선 위로 튕기면 창을 던집니다. 몸은 앞으로 미끄러집니다.'],
  'zh-Hant': ['順風', '逆風', '槍身平落', '滑的方向決定角度，速度和長度決定力道。斜45度滑出約34度，飛得最遠。擲得越用力越難煞住。', '每一擲的風都不同。順風投高一點，逆風投低一點。黃色記號是上次放開的位置。', '電腦：按住滑鼠按鍵助跑，往斜上方一甩並放開。', '往斜上方滑', '在線前往斜上方快速一滑，就會擲出標槍，身體會順勢向前滑。'],
  id: ['Angin searah', 'Angin lawan', 'Jatuh mendatar', 'Arah usapan menentukan sudut; kecepatan dan panjangnya menentukan tenaga. Usapan 45° menghasilkan sekitar 34°, sudut terbaik. Makin kuat, makin sulit berhenti.', 'Angin berubah setiap lemparan. Bidik lebih tinggi saat angin searah, lebih rendah saat angin lawan. Tanda kuning menunjukkan tempat kamu melepas sebelumnya.', 'PC: tahan tombol mouse untuk berlari, usap miring ke atas lalu lepaskan.', 'Usap miring ke atas', 'Sebelum garis, usap cepat miring ke atas untuk melempar. Tubuhmu tetap meluncur.'],
  ru: ['Попутный ветер', 'Встречный ветер', 'Упало плашмя', 'Направление задаёт угол, скорость и длина — силу. Смахивание под 45° даёт около 34° — лучший угол. Чем сильнее бросок, тем труднее остановиться.', 'Ветер меняется каждый бросок. При попутном бросайте выше, при встречном — ниже. Жёлтые метки показывают, где вы отпустили в прошлый раз.', 'ПК: удерживайте кнопку мыши, чтобы бежать, смахните по диагонали вверх и отпустите.', 'Смахните по диагонали вверх', 'Перед линией быстро смахните по диагонали вверх, чтобы бросить. Тело продолжит скользить.'],
  vi: ['Gió xuôi', 'Gió ngược', 'Lao rơi ngang', 'Hướng vuốt quyết định góc; tốc độ và độ dài quyết định lực. Vuốt 45° cho góc khoảng 34°, bay xa nhất. Ném càng mạnh càng khó dừng.', 'Gió thay đổi mỗi lần ném. Gió xuôi thì ném cao hơn, gió ngược thì ném thấp hơn. Dấu vàng là chỗ bạn thả tay lần trước.', 'Máy tính: giữ nút chuột để chạy, vuốt chéo lên rồi thả.', 'Vuốt chéo lên', 'Trước vạch, vuốt nhanh chéo lên để ném lao. Cơ thể vẫn trượt về phía trước.'],
  tr: ['Arkadan rüzgâr', 'Karşı rüzgâr', 'Yatay düştü', 'Yön açıyı, hız ve uzunluk gücü belirler. 45° kaydırma yaklaşık 34° verir, en iyi açı budur. Ne kadar güçlü atarsan durmak o kadar zor.', 'Rüzgâr her atışta değişir. Arkadan eserse daha yüksek, karşıdan eserse daha alçak at. Sarı işaretler son bıraktığın yeri gösterir.', 'PC: koşmak için fare düğmesini basılı tut, çapraz yukarı kaydırıp bırak.', 'Çapraz yukarı kaydır', 'Çizgiden önce hızla çapraz yukarı kaydırarak at. Vücudun kaymaya devam eder.'],
  th: ['ลมส่ง', 'ลมต้าน', 'แหลนตกแบน', 'ทิศที่ปัดกำหนดมุม ความเร็วและความยาวกำหนดแรง ปัด 45° จะได้มุมราว 34° ซึ่งไปไกลที่สุด ยิ่งพุ่งแรงยิ่งหยุดยาก', 'ลมเปลี่ยนทุกครั้งที่พุ่ง ลมส่งให้พุ่งสูงขึ้น ลมต้านให้พุ่งต่ำลง เครื่องหมายสีเหลืองคือจุดที่ปล่อยครั้งก่อน', 'คอมพิวเตอร์: กดปุ่มเมาส์ค้างเพื่อวิ่ง ปัดเฉียงขึ้นแล้วปล่อย', 'ปัดเฉียงขึ้น', 'ก่อนถึงเส้น ปัดเฉียงขึ้นเร็ว ๆ เพื่อพุ่งแหลน ตัวจะยังไถลไปข้างหน้า'],
  ar: ['رياح خلفية', 'رياح أمامية', 'سقط الرمح أفقيًا', 'اتجاه السحب يحدد الزاوية، والسرعة والطول يحددان القوة. السحب بزاوية 45° يعطي نحو 34° وهي الأفضل. كلما كانت الرمية أقوى صعب التوقف.', 'تتغير الرياح في كل رمية. ارمِ أعلى مع الرياح الخلفية وأخفض مع الأمامية. العلامات الصفراء تبيّن أين رفعت إصبعك آخر مرة.', 'الكمبيوتر: اضغط زر الفأرة باستمرار للجري، ثم اسحب قطريًا إلى الأعلى واتركه.', 'اسحب بسرعة قطريًا إلى الأعلى', 'قبل الخط اسحب بسرعة قطريًا إلى الأعلى لرمي الرمح. سيستمر جسمك في الانزلاق.'],
  hi: ['पीछे से हवा', 'सामने से हवा', 'भाला सपाट गिरा', 'स्वाइप की दिशा से कोण, रफ़्तार और लंबाई से ताकत तय होती है। 45° स्वाइप से लगभग 34° मिलता है, जो सबसे अच्छा है। जितना ज़ोर, रुकना उतना मुश्किल।', 'हर थ्रो में हवा बदलती है। पीछे से हवा हो तो ऊँचा, सामने से हो तो नीचा फेंकें। पीले निशान बताते हैं कि पिछली बार कहाँ छोड़ा था।', 'PC: दौड़ने के लिए माउस बटन दबाए रखें, तिरछा ऊपर झटककर छोड़ें।', 'तिरछा ऊपर स्वाइप करें', 'रेखा से पहले तिरछा ऊपर तेज़ी से स्वाइप करें, भाला फेंका जाएगा। शरीर आगे फिसलता रहेगा।'],
  bn: ['পেছনের বাতাস', 'সামনের বাতাস', 'বর্শা কাত হয়ে পড়েছে', 'সোয়াইপের দিক কোণ ঠিক করে, গতি ও দৈর্ঘ্য জোর ঠিক করে। 45° সোয়াইপে প্রায় 34° হয়, সেটিই সেরা। যত জোরে ছুড়বেন, থামা তত কঠিন।', 'প্রতিবার বাতাস বদলায়। পেছনের বাতাসে উঁচু করে, সামনের বাতাসে নিচু করে ছুড়ুন। হলুদ চিহ্ন দেখায় আগেরবার কোথায় ছেড়েছিলেন।', 'পিসি: দৌড়াতে মাউসের বোতাম চেপে ধরুন, কোনাকুনি ওপরে টেনে ছেড়ে দিন।', 'কোনাকুনি ওপরে সোয়াইপ করুন', 'দাগের আগে দ্রুত কোনাকুনি ওপরে সোয়াইপ করলে বর্শা ছোড়া হবে। শরীর সামনে পিছলে যাবে।'],
  ur: ['پیچھے سے ہوا', 'سامنے سے ہوا', 'نیزہ چپٹا گرا', 'سوائپ کی سمت زاویہ طے کرتی ہے، رفتار اور لمبائی طاقت۔ 45° سوائپ سے تقریباً 34° ملتا ہے جو بہترین ہے۔ جتنا زور، رکنا اتنا مشکل۔', 'ہر تھرو میں ہوا بدلتی ہے۔ پیچھے سے ہوا ہو تو اونچا، سامنے سے ہو تو نیچا پھینکیں۔ پیلے نشان بتاتے ہیں کہ پچھلی بار کہاں چھوڑا تھا۔', 'کمپیوٹر: دوڑنے کے لیے ماؤس کا بٹن دبائے رکھیں، ترچھا اوپر جھٹک کر چھوڑ دیں۔', 'ترچھا اوپر سوائپ کریں', 'لکیر سے پہلے تیزی سے ترچھا اوپر سوائپ کریں تو نیزہ پھینکا جائے گا۔ جسم آگے پھسلتا رہے گا۔'],
  sw: ['Upepo wa nyuma', 'Upepo wa mbele', 'Mkuki umeanguka bapa', 'Mwelekeo huamua pembe; kasi na urefu huamua nguvu. Kutelezesha kwa 45° hutoa takriban 34°, pembe bora. Ukirusha kwa nguvu zaidi, ni vigumu zaidi kusimama.', 'Upepo hubadilika kila mrusho. Rusha juu zaidi kwa upepo wa nyuma, chini zaidi kwa upepo wa mbele. Alama za njano zinaonyesha ulipoachia mara iliyopita.', 'Kompyuta: shikilia kitufe cha kipanya kukimbia, telezesha juu kwa mshazari kisha achia.', 'Telezesha juu kwa mshazari', 'Kabla ya mstari, telezesha haraka juu kwa mshazari ili kurusha. Mwili utaendelea kuteleza.'],
  ta: ['பின் காற்று', 'எதிர் காற்று', 'ஈட்டி தட்டையாக விழுந்தது', 'ஸ்வைப் திசை கோணத்தையும், வேகமும் நீளமும் வலிமையையும் தீர்மானிக்கும். 45° ஸ்வைப் சுமார் 34° தரும், அதுவே சிறந்தது. வலுவாக எறிந்தால் நிற்பது கடினம்.', 'ஒவ்வொரு எறிதலிலும் காற்று மாறும். பின் காற்றில் உயரமாகவும், எதிர் காற்றில் தாழ்வாகவும் எறியுங்கள். மஞ்சள் குறிகள் கடந்த முறை விட்ட இடத்தைக் காட்டும்.', 'கணினி: ஓட மவுஸ் பொத்தானை அழுத்திப் பிடித்து, சாய்வாக மேலே இழுத்து விடவும்.', 'சாய்வாக மேலே ஸ்வைப் செய்யவும்', 'கோட்டிற்கு முன் வேகமாகச் சாய்வாக மேலே ஸ்வைப் செய்தால் ஈட்டி எறியப்படும். உடல் முன்னே சறுக்கும்.']
};

// 段階3で加えた文言：挑戦状、紙一重、問いかけ、送るボタン、越えた、足りない、説明
const T3 = {
  ja: ["挑戦状", "紙一重", "この記録を越えられる？", "挑戦状を送る", "挑戦成功！", "あと{n}", "線まで10cm以内で止まると、金の印「紙一重」が付く。結果画面から、つま先の写真と記録を挑戦状として友だちに送れる。"],
  en: ["Challenge", "Razor-thin!", "Can you beat this?", "Send a challenge", "You beat it!", "{n} short", "Stop within 10cm of the line to earn the gold “Razor-thin!” mark. From the results, send friends a challenge with your toe photo and mark."],
  es: ["Reto", "¡Por un pelo!", "¿Puedes superarlo?", "Enviar un reto", "¡Reto superado!", "Faltan {n}", "Detente a 10cm o menos de la línea y ganarás la marca dorada «¡Por un pelo!». Desde los resultados puedes retar a tus amigos con la foto de tu pie y tu marca."],
  pt: ["Desafio", "Por um triz!", "Consegue superar?", "Enviar desafio", "Desafio vencido!", "Faltam {n}", "Pare a até 10cm da linha para ganhar o selo dourado “Por um triz!”. Nos resultados, desafie amigos com a foto do seu pé e a sua marca."],
  fr: ["Défi", "À un cheveu !", "Peux-tu faire mieux ?", "Envoyer un défi", "Défi réussi !", "Il manque {n}", "Arrête-toi à 10cm ou moins de la ligne pour gagner la marque dorée « À un cheveu ! ». Depuis les résultats, défie tes amis avec la photo de ton pied et ta marque."],
  de: ["Herausforderung", "Haarscharf!", "Schaffst du mehr?", "Freunde herausfordern", "Geschafft!", "Es fehlen {n}", "Wer höchstens 10cm vor der Linie stoppt, bekommt das goldene Zeichen „Haarscharf!“. Im Ergebnis kannst du Freunde mit Fußfoto und Weite herausfordern."],
  it: ["Sfida", "Per un pelo!", "Sai fare di meglio?", "Invia una sfida", "Sfida vinta!", "Mancano {n}", "Fermati entro 10cm dalla linea per ottenere il segno dorato “Per un pelo!”. Dai risultati puoi sfidare gli amici con la foto del piede e la tua misura."],
  ko: ["도전장", "아슬아슬!", "이 기록을 넘을 수 있어?", "도전장 보내기", "도전 성공!", "{n} 부족", "선까지 10cm 이내에서 멈추면 금색 ‘아슬아슬!’ 표시가 붙는다. 결과 화면에서 발끝 사진과 기록을 친구에게 도전장으로 보낼 수 있다."],
  "zh-Hant": ["挑戰書", "千鈞一髮", "你能超越這個紀錄嗎？", "送出挑戰書", "挑戰成功！", "還差{n}", "在離線10cm以內停住，就能得到金色的「千鈞一髮」標記。在結果畫面，可以把腳尖照片和紀錄當成挑戰書送給朋友。"],
  id: ["Tantangan", "Nyaris!", "Bisa kalahkan ini?", "Kirim tantangan", "Tantangan menang!", "Kurang {n}", "Berhenti dalam jarak 10cm dari garis untuk mendapat tanda emas “Nyaris!”. Dari layar hasil, tantang temanmu dengan foto ujung kaki dan rekormu."],
  ru: ["Вызов", "На волоске!", "Сможешь лучше?", "Бросить вызов", "Вызов выполнен!", "Не хватило {n}", "Остановись не дальше 10cm от линии и получишь золотой знак «На волоске!». С экрана результатов можно бросить вызов друзьям: отправить фото носка и свой результат."],
  vi: ["Thách đấu", "Suýt soát!", "Bạn vượt được không?", "Gửi lời thách đấu", "Thắng thách đấu!", "Còn thiếu {n}", "Dừng cách vạch không quá 10cm để nhận dấu vàng “Suýt soát!”. Từ màn hình kết quả, hãy thách bạn bè bằng ảnh mũi chân và thành tích của bạn."],
  tr: ["Meydan okuma", "Kıl payı!", "Bunu geçebilir misin?", "Meydan oku", "Rekoru geçtin!", "{n} eksik", "Çizgiye en fazla 10cm kala dur, altın “Kıl payı!” işaretini kazan. Sonuç ekranından ayak ucu fotoğrafın ve dereceni göndererek arkadaşlarına meydan oku."],
  th: ["คำท้า", "เฉียดฉิว!", "ทำได้ไกลกว่านี้ไหม?", "ส่งคำท้า", "ชนะคำท้า!", "ขาดอีก {n}", "หยุดห่างเส้นไม่เกิน 10cm จะได้เครื่องหมายทอง “เฉียดฉิว!” จากหน้าผลลัพธ์ ส่งรูปปลายเท้าและสถิติไปท้าเพื่อนได้"],
  ar: ["تحدٍّ", "على الحافة!", "هل يمكنك تجاوز هذا؟", "أرسل تحديًا", "نجحت في التحدي!", "ينقصك {n}", "توقف على بُعد 10cm أو أقل من الخط لتحصل على العلامة الذهبية «على الحافة!». ومن شاشة النتائج يمكنك تحدي أصدقائك بصورة قدمك ورقمك."],
  hi: ["चुनौती", "बाल-बाल!", "क्या आप इसे पार कर सकते हैं?", "चुनौती भेजें", "चुनौती पूरी!", "{n} कम", "रेखा से 10cm के अंदर रुकें तो सुनहरा निशान “बाल-बाल!” मिलेगा। नतीजों से अपने पंजे की फ़ोटो और रिकॉर्ड भेजकर दोस्तों को चुनौती दें।"],
  bn: ["চ্যালেঞ্জ", "চুলচেরা!", "এটা ছাড়াতে পারবে?", "চ্যালেঞ্জ পাঠাও", "চ্যালেঞ্জ জয়!", "আর {n} বাকি", "দাগের 10cm-এর মধ্যে থামলে সোনালি চিহ্ন “চুলচেরা!” পাবে। ফলাফলের পাতা থেকে পায়ের ছবি আর রেকর্ড পাঠিয়ে বন্ধুদের চ্যালেঞ্জ করো।"],
  ur: ["چیلنج", "بال بال!", "کیا آپ اسے پار کر سکتے ہیں؟", "چیلنج بھیجیں", "چیلنج جیت لیا!", "{n} کم", "لکیر سے 10cm کے اندر رکیں تو سنہرا نشان ”بال بال!“ ملے گا۔ نتائج سے اپنے پاؤں کی تصویر اور ریکارڈ بھیج کر دوستوں کو چیلنج دیں۔"],
  sw: ["Changamoto", "Chupuchupu!", "Unaweza kuipita?", "Tuma changamoto", "Umeshinda!", "Imepungua {n}", "Simama ndani ya 10cm kabla ya mstari upate alama ya dhahabu “Chupuchupu!”. Kwenye matokeo, wape marafiki changamoto kwa picha ya mguu wako na rekodi yako."],
  ta: ["சவால்", "நூலிழை!", "இதை மிஞ்ச முடியுமா?", "சவால் அனுப்பு", "சவாலில் வெற்றி!", "{n} குறைவு", "கோட்டிலிருந்து 10cm-க்குள் நின்றால் “நூலிழை!” என்ற தங்க அடையாளம் கிடைக்கும். முடிவுத் திரையிலிருந்து கால் படத்தையும் சாதனையையும் அனுப்பி நண்பர்களுக்குச் சவால் விடுங்கள்."]
};

export const LANGS = Object.keys(T);
const K2 = ['tail', 'head', 'flat', 'stepA', 'stepW', 'pc', 'flick', 'step2'], K3 = ['challenge', 'near', 'dare', 'send', 'won', 'behind', 'stepC'];
export const strings = Object.fromEntries(LANGS.map(l => [l, Object.fromEntries([...K.map((k, i) => [k, T[l][i]]), ...K2.map((k, i) => [k, T2[l][i]]), ...K3.map((k, i) => [k, T3[l][i]])])]));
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
