import { FontEntry, FontScript, WorldCategory } from '../types/font';

const gfCss = (family: string) =>
  `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&display=swap`;

const gfPage = (family: string) =>
  `https://fonts.google.com/specimen/${family.replace(/\s+/g, '+')}`;

interface WorldFont {
  name: string;
  script: FontScript;
  category: WorldCategory;
  designer: string;
  license?: string;
  fontFamily?: string;
  fontWeight?: number;
  fallback: FontEntry['fallbackStack'];
  poemTitle: string;
  poem: string;
  note: string;
  lineHeight?: number;
  sizeScale?: number;
}

const HAND: WorldCategory = '手写 / Handwriting';
const DISP: WorldCategory = '艺术字 / Display';
const CALLI: WorldCategory = '书法 / Calligraphy';
const DECO: WorldCategory = '装饰 / Decorative';
const TRAD: WorldCategory = '传统 / Traditional';
const PIXEL: WorldCategory = '像素 / Pixel';
const RARE: WorldCategory = '稀有文字 / Rare Script';

const RAW_WORLD: WorldFont[] = [
  // ─── 한국어 Korean ───────────────────────────────────────────────
  { name: 'Bagel Fat One', script: 'ko', category: DISP, designer: 'Kyungwon Kim, JAMO', fallback: 'sans-serif', poemTitle: '베이글', poem: '봄바람 부는 언덕 위로 글자가 노래한다', note: '贝果般鼓胀饱满的韩文标题字，笔画粗圆可爱，远看像刚出炉的甜甜圈。' },
  { name: 'Black And White Picture', script: 'ko', category: DECO, designer: 'AsiaSoft Inc.', fallback: 'sans-serif', poemTitle: '흑백사진', poem: '달빛이 흐르는 창가에서 마음을 적는다', note: '黑白照片质感的老韩文字体，笔画带旧印刷的粗糙边缘与怀旧氛围。' },
  { name: 'Cute Font', script: 'ko', category: HAND, designer: 'TypoDesign Lab. Inc', fallback: 'cursive', poemTitle: '귀여운', poem: '작은 꽃잎 위에 새벽의 이름을 쓴다', note: '纤细可爱的韩文手写体，像圆珠笔在便签上轻轻写下的短句。' },
  { name: 'Dokdo', script: 'ko', category: DISP, designer: 'FONTRIX', fallback: 'sans-serif', poemTitle: '독도', poem: '바다 끝에서 마음이 조용히 피어난다', note: '以独岛为名的粗壮韩文展示字，笔画方正有力、海风般利落。' },
  { name: 'East Sea Dokdo', script: 'ko', category: HAND, designer: 'YoonDesign Inc', fallback: 'cursive', poemTitle: '동해독도', poem: '긴 겨울을 지나 봄이 마음에 속삭인다', note: '东方海独岛系列的毛笔风韩文，笔势横扫有力，带有书法张力。' },
  { name: 'Gaegu', script: 'ko', category: HAND, designer: 'JIKJI SOFT', fallback: 'cursive', poemTitle: '개그', poem: '종이 위에 별이 남고 밤은 부드럽다', note: '大邱方言笔迹风格的韩文手写体，字迹松弛歪斜、亲切有生活感。' },
  { name: 'Gamja Flower', script: 'ko', category: HAND, designer: 'YoonDesign Inc', fallback: 'cursive', poemTitle: '감자꽃', poem: '햇살이 밝으면 글자도 같이 웃는다', note: '土豆花为名的圆润手写体，笔画短促可爱，像田间随手记下的备忘。' },
  { name: 'Hi Melody', script: 'ko', category: HAND, designer: 'YoonDesign Inc', fallback: 'cursive', poemTitle: '하이멜로디', poem: '노을이 지는 길 위로 발걸음이 이어진다', note: '旋律感的韩文手写体，笔画起伏像乐谱上的连线，轻盈流畅。' },
  { name: 'Gugi', script: 'ko', category: DISP, designer: 'TAE System & Typefaces Co.', fallback: 'sans-serif', poemTitle: '구기', poem: '바람이 불어오면 글자도 함께 움직인다', note: '具义老字体风格的重制韩文，笔画锐利粗犷，带有传统木刻气息。' },
  { name: 'Kirang Haerang', script: 'ko', category: DISP, designer: 'Woowahan Brothers', fallback: 'sans-serif', poemTitle: '키랑해랑', poem: '쓰고 지우고 다시 쓰는 마음의 자리', note: 'Woowahan 兄弟团队的开源韩文标题字，笔画跳跃活泼、富有节奏。' },
  { name: 'Moirai One', script: 'ko', category: DISP, designer: 'Jiyeon Park, JAMO', fallback: 'sans-serif', poemTitle: '모이라이', poem: '글자가 모여 이야기가 되고 밤이 깊어진다', note: '以命运三女神为名的韩文展示体，笔画纤细锋利、戏剧感强烈。' },
  { name: 'Nanum Brush Script', script: 'ko', category: CALLI, designer: 'Sandoll Communication', fallback: 'cursive', poemTitle: '나눔붓', poem: '붓끝에서 시작된 말이 멀리까지 간다', note: ' 나눔系列的毛笔韩文，笔触湿润自然、飞白生动，是韩文书信常用款。' },
  { name: 'Nanum Pen Script', script: 'ko', category: HAND, designer: 'Sandoll Communication', fallback: 'cursive', poemTitle: '나눔펜', poem: '연필로 적은 한 줄이 하루를 밝힌다', note: '铅笔笔迹的韩文手写体，线条细而略颤，最适合日记与留言。' },
  { name: 'Poor Story', script: 'ko', category: DISP, designer: 'Yoon Design', fallback: 'sans-serif', poemTitle: '푸어스토리', poem: '창밖의 빛이 종이 위로 조용히 내린다', note: 'Yoon Design 的故事感韩文标题字，笔画略歪、像漫画旁白。' },
  { name: 'Single Day', script: 'ko', category: DISP, designer: 'DXKorea Inc', fallback: 'sans-serif', poemTitle: '싱글데이', poem: '오늘 하루를 한 문장으로 남긴다', note: '以“单日”为名的韩文展示体，字面宽厚、留白干净利落。' },
  { name: 'Yeon Sung', script: 'ko', category: DISP, designer: 'Woowahan brothers', fallback: 'sans-serif', poemTitle: '연성', poem: '긴 밤을 지나 글자가 조금씩 밝아진다', note: 'Woowahan 出品的古典韩文标题字，笔画收笔带装饰，古雅端正。' },

  // ─── العربية Arabic ───────────────────────────────────────────────
  { name: 'Blaka', script: 'ar', category: DISP, designer: 'Mohamed Gaber', fallback: 'sans-serif', poemTitle: 'بلاكا', poem: 'الحرف يعرف طريقه إلى القلب', note: 'Mohamed Gaber 设计的超黑阿拉伯展示体，笔画极粗、结点饱满，冲击力强。' },
  { name: 'Blaka Hollow', script: 'ar', category: DECO, designer: 'Mohamed Gaber', fallback: 'sans-serif', poemTitle: 'بلاكا أوكار', poem: 'نكتب في الضوء، ونمحو ما لا نحتاج', note: 'Blaka 的空心版本，笔画外框粗、内部留白，形成强烈的版面对比。' },
  { name: 'Blaka Ink', script: 'ar', category: DECO, designer: 'Mohamed Gaber', fallback: 'sans-serif', poemTitle: 'بلاكا إنك', poem: 'النور يكتب، والظل يمحو، والزمن يقرأ', note: 'Blaka 的墨迹版本，笔画边缘带毛边与洇墨效果，像刚蘸饱墨的笔。' },
  { name: 'Jomhuria', script: 'ar', category: DISP, designer: 'KB Studio', fallback: 'sans-serif', poemTitle: 'جومهورية', poem: 'ذهب الصوت، وبقي الحرف على الحجر', note: '源自波斯语的巨型标题阿拉伯字体，笔画厚实厚重，专为超大字号设计。' },
  { name: 'Katibeh', script: 'ar', category: DISP, designer: 'KB Studio', fallback: 'sans-serif', poemTitle: 'كتيبة', poem: 'ما كتبته البارحة صار نافذة اليوم', note: '传统纳斯赫骨架的阿拉伯展示体，笔画饱满、字面开阔，适合标题。' },
  { name: 'Rakkas', script: 'ar', category: DISP, designer: 'Zeynep Akay', fallback: 'sans-serif', poemTitle: 'رقاص', poem: 'الكلمة طير تهبط على ماء الصفحة', note: '舞者之名的阿拉伯展示体，笔画跳跃、结点圆润，带有舞蹈节奏。' },
  { name: 'Marhey', script: 'ar', category: DISP, designer: 'Nur Syamsi, Bustanul Arifin', fallback: 'sans-serif', poemTitle: 'مرحي', poem: 'الحروف تسير نحو الصباح كأنها مطر', note: '欢快气质的阿拉伯展示体，笔画起伏活泼，适合年轻品牌与海报。' },
  { name: 'Vibes', script: 'ar', category: DECO, designer: 'AbdElmomen Kadhim (blueMix)', fallback: 'sans-serif', poemTitle: 'فايبس', poem: 'على حافة الليل تجلس الكلمات بلا خوف', note: '带有涂鸦与霓虹感的阿拉伯创意字，笔画蜿蜒、极具街头视觉。' },
  { name: 'Badeen Display', script: 'ar', category: DISP, designer: 'Hani Alasadi', fallback: 'sans-serif', poemTitle: 'بدين', poem: 'في كل سطر حديقة صغيرة تنتظر القارئ', note: '巴迪恩风格的大标题阿拉伯字，笔画厚重、曲线舒展大气。' },
  { name: 'Aref Ruqaa', script: 'ar', category: CALLI, designer: 'Abdullah Aref, Khaled Hosny, Hermann Zapf', fallback: 'serif', poemTitle: 'عارف رقعة', poem: 'الحبر جسر، والورقة أرض تنتظر', note: '复刻 Ruqaa 手书体的阿拉伯书法字，笔画斜落有力，带 Hermann Zapf 传统的严谨比例。' },
  { name: 'Reem Kufi', script: 'ar', category: DECO, designer: 'Khaled Hosny, Santiago Orozco', fallback: 'sans-serif', poemTitle: 'ريم كوفي', poem: 'الحروف تشبه الماء، تنحدر وتنقي', note: '几何库法体阿拉伯字体，笔画如直线积木般拼接，现代且极具装饰性。' },
  { name: 'Gulzar', script: 'ar', category: CALLI, designer: 'Borna Izadpanah, Fiona Ross, Alice Savoie, Simon Cozens', fallback: 'serif', poemTitle: 'گلزار', poem: 'من الورق ينبت القول، ومن القول يبقى الأثر', note: '乌尔都纳斯塔里克风格，笔画层叠斜垂如花藤，是南亚书法的当代开源演绎。' },
  { name: 'Handjet', script: 'ar', category: PIXEL, designer: 'Rosetta, David Březina', fallback: 'monospace', poemTitle: 'هاندجت', poem: 'عشرة أحرف، وعشر طرق إلى الباب', note: '可变像素元素字体，支持阿拉伯、西里尔、希腊、希伯来等多种文字，元素可自由变形。' },
  { name: 'Playpen Sans Arabic', script: 'ar', category: HAND, designer: 'TypeTogether, Azza Alameddine, Laura Meseguer, Veronika Burian, José Scaglione', fallback: 'cursive', poemTitle: 'بلايبين عربي', poem: 'لا تخف من الورقة البيضاء، فهي أرضك', note: 'Playpen 家族的阿拉伯文手写成员，以六位书写者的真实笔迹融合而成。' },

  // ─── Русский Cyrillic ─────────────────────────────────────────────
  { name: 'Ruslan Display', script: 'ru', category: DECO, designer: 'Oleg Snarsky, Denis Masharov, Vladimir Rabdu', fallback: 'serif', poemTitle: 'Руслан', poem: 'Свет пишет, тень стирает, время читает', note: '俄罗斯装饰性展示体，笔画带花饰与童话书气质，源自古俄罗斯版画传统。' },
  { name: 'Stalinist One', script: 'ru', category: DISP, designer: 'Alexey Maslov, Jovanny Lemonad', fallback: 'sans-serif', poemTitle: 'Сталинист', poem: 'Буквы идут к утру, будто первый дождь', note: '粗壮方正的苏式宣传海报风俄文字体，笔画厚重、气场强硬。' },
  { name: 'Monomakh', script: 'ru', category: TRAD, designer: 'Aleksandr Andreev, Nikita Simmons', fallback: 'serif', poemTitle: 'Мономах', poem: 'Из бумаги растёт слово, из слова остаётся след', note: '复刻古教会斯拉夫手抄本风格的俄文字，笔画带传统修饰与宗教气息。' },
  { name: 'Triodion', script: 'ru', category: TRAD, designer: 'Aleksandr Andreev', fallback: 'serif', poemTitle: 'Триодь', poem: 'На краю ночи слова сидят без страха', note: '东正教礼拜书风格的开源字体，保留古斯拉夫字形与手抄本细节。' },
  { name: 'Pochaevsk', script: 'ru', category: TRAD, designer: 'Aleksandr Andreev', fallback: 'serif', poemTitle: 'Почаевск', poem: 'Вчерашнее письмо стало окном сегодня', note: '以波恰耶夫修道院命名的古斯拉夫风格字体，笔画端正庄重。' },
  { name: 'Ponomar', script: 'ru', category: TRAD, designer: 'Aleksandr Andreev', fallback: 'serif', poemTitle: 'Пономарь', poem: 'У буквы есть свой путь к сердцу', note: '面向古斯拉夫文献数字化的开源字体，支持丰富的历史字形变体。' },
  { name: 'Shafarik', script: 'ru', category: TRAD, designer: 'Aleksandr Andreev', fallback: 'serif', poemTitle: 'Шафарик', poem: 'Слово — птица, опустившаяся на воду страницы', note: '支持西里尔与格拉哥里双字母表的学术开源字体，古典且考究。' },
  { name: 'Underdog', script: 'ru', category: DISP, designer: 'Sergey Steblina, Jovanny Lemonad', fallback: 'sans-serif', poemTitle: 'Андердог', poem: 'Не бойся белой страницы, ведь она твоя земля', note: '漫画式俄文展示体，笔画粗犷带涂鸦感，像街头海报的旁白。' },
  { name: 'Poiret One', script: 'ru', category: DECO, designer: 'Denis Masharov', fallback: 'sans-serif', poemTitle: 'Пуаре', poem: 'Буквы похожи на воду: они стекают и светятся', note: '装饰艺术风格的细线几何字体，笔画如霓虹灯管般均匀发光。' },
  { name: 'Viaoda Libre', script: 'ru', category: DECO, designer: 'Gydient, ViệtAnh Nguyễn', fallback: 'serif', poemTitle: 'Виода', poem: 'В каждой строке маленький сад ждёт читателя', note: '越南设计师打造的多文种装饰体，笔画带植物藤蔓般的缠绕趣味。' },
  { name: 'Kablammo', script: 'ru', category: DISP, designer: 'Vectro Type Foundry, Travis Kochel, Lizy Gershenzon, Daria Cohen, Ethan Cohen', fallback: 'sans-serif', poemTitle: 'Кабламмо', poem: 'Ветер расчёсывает город, звёзды возвращают слово', note: '可变爆炸效果展示体，字面随字重变化而“炸开”，充满卡通能量。' },
  { name: 'Climate Crisis', script: 'ru', category: DECO, designer: 'Daniel Coull, Eino Korkala', fallback: 'sans-serif', poemTitle: 'Климат', poem: 'Тёплый снег тает на самой длинной строке', note: '为气候议题设计的可变字体，字面随字重减少而“融化消瘦”，寓意鲜明。' },
  { name: 'Tektur', script: 'ru', category: PIXEL, designer: 'Adam Jagosz', fallback: 'sans-serif', poemTitle: 'Тектур', poem: 'Строки сходятся, как рельсы в утреннем дыме', note: '机械工业风的可变字体，笔画带螺钉与铆接细节，未来感十足。' },
  { name: 'Shantell Sans', script: 'ru', category: HAND, designer: 'Shantell Martin, Arrow Type, Anya Danilova', fallback: 'cursive', poemTitle: 'Шантелл', poem: 'Пишем на свету, стираем то, что не нужно', note: '与艺术家 Shantell Martin 合作的可变手写体，笔迹随字重生长、活泼灵动。' },
  { name: 'Press Start 2P', script: 'ru', category: PIXEL, designer: 'CodeMan38', fallback: 'monospace', poemTitle: 'Прессстарт', poem: 'Восемь бит держат целую зиму на экране', note: '致敬 1980 年代日本游戏机点阵字的像素字体，方正锐利、复古感浓烈。' },
  { name: 'Oi', script: 'ru', category: DISP, designer: 'Kostas Bartsokas', fallback: 'sans-serif', poemTitle: 'Ой', poem: 'Круглые буквы катятся по широкой улице', note: '极粗圆管的展示字体，字面像轮胎一样滚圆。单一字族同时覆盖拉丁、西里尔、希腊、阿拉伯、希伯来与泰米尔文。' },
  { name: 'Bad Script', script: 'ru', category: HAND, designer: 'Gaslight', fallback: 'cursive', poemTitle: 'Бэдскрипт', poem: 'Плохой почерк тоже помнит всё, что было', note: '以“烂字迹”自嘲的俄文手写体，笔画潦草却真实可爱。' },
  { name: 'Marck Script', script: 'ru', category: HAND, designer: 'Denis Masharov', fallback: 'cursive', poemTitle: 'Маркскрипт', poem: 'Рука ведёт строку, как лодку по реке', note: '钢笔连笔的俄文手写体，笔势流畅，适合请柬与文艺短句。' },
  { name: 'Neucha', script: 'ru', category: HAND, designer: 'Jovanny Lemonad', fallback: 'cursive', poemTitle: 'Неуча', poem: 'Дождь рисует на стекле свои короткие строки', note: '铅笔速写风格的俄文字，笔画轻盈歪斜，像课堂上随手涂写。' },
  { name: 'Pangolin', script: 'ru', category: HAND, designer: 'Kevin Burke', fallback: 'cursive', poemTitle: 'Панголин', poem: 'Тихий шрифт идёт по бумаге на цыпочках', note: '穿山甲为名的手写俄文字，笔迹圆润含蓄，带有一点害羞的弧度。' },

  // ─── Ελληνικά Greek ───────────────────────────────────────────────
  { name: 'Mynerve', script: 'el', category: HAND, designer: 'Carolina Short', fallback: 'cursive', poemTitle: 'Μίνερβ', poem: 'Η γραμμή τρέχει σαν μικρό ποτάμι', note: '神经质笔触的希腊手写体，笔画细而急促，像心电图的连线。' },
  { name: 'Mansalva', script: 'el', category: HAND, designer: 'Carolina Short', fallback: 'cursive', poemTitle: 'Μανσάλβα', poem: 'Γράφω με το φως και σβήνω ό,τι περισσεύει', note: '马克笔手绘风格的希腊字体，笔画末端带涂抹的湿润感。' },
  { name: 'Tiny5', script: 'el', category: PIXEL, designer: 'Stefan Schmidt', fallback: 'monospace', poemTitle: 'Tiny5', poem: 'Πέντε τελείες φτιάχνουν ένα γράμμα και μια νύχτα', note: '仅 5×5 像素的极简点阵字体，支持希腊、西里尔、亚美尼亚等多文种。' },
  { name: 'Arima', script: 'el', category: DISP, designer: 'Natanael Gama, Joana Correia, Rosalie Wagner', fallback: 'sans-serif', poemTitle: 'Άριμα', poem: 'Το γράμμα ξέρει τον δρόμο για την καρδιά', note: 'Natanael Gama 设计的希腊、泰米尔、马拉雅拉姆多文种家族，比例优雅。' },
  { name: 'Libertinus Serif Display', script: 'el', category: TRAD, designer: 'Philipp H. Poll', fallback: 'serif', poemTitle: 'Λιμπερτινους', poem: 'Στην άκρη της νύχτας κάθονται οι λέξεις ήρεμα', note: 'Libertinus 家族的展示衬线成员，基于 Linux Libertine 深度优化，古典优雅。' },

  // ─── עברית Hebrew ─────────────────────────────────────────────────
  { name: 'Karantina', script: 'he', category: DISP, designer: 'Rony Koch', fallback: 'sans-serif', poemTitle: 'קרנטינה', poem: 'האור כותב, הצל מוחק, והזמן קורא', note: '以色列街头招牌风的希伯来展示体，笔画粗糙厚重，海报感强烈。' },
  { name: 'Solitreo', script: 'he', category: HAND, designer: 'Nathan Gross, Bryan Kirschen', fallback: 'cursive', poemTitle: 'סוליטריאו', poem: 'יד כותבת את השורה כמו סירה על הנהר', note: '复兴濒危的 Solitreo 拉迪诺手书体，笔迹连绵流畅，是珍贵的历史文字遗产。' },
  { name: 'Gveret Levin', script: 'he', category: HAND, designer: 'AlefAlefAlef', fallback: 'cursive', poemTitle: 'גברת לוין', poem: 'על קצה הלילה יושבות המילים ללא פחד', note: '以色列人气手写体“莱文夫人”，笔迹优雅从容，像老师批注的笔迹。' },
  { name: 'Playpen Sans Hebrew', script: 'he', category: HAND, designer: 'TypeTogether, Tom Grace, Laura Meseguer, Veronika Burian, José Scaglione', fallback: 'cursive', poemTitle: 'פלייפן עברית', poem: 'מילה היא ציפור שנחה על מי הדף', note: 'Playpen 家族的希伯来成员，取自真实书写样本，松弛而有人味。' },

  // ─── हिन्दी Devanagari ────────────────────────────────────────────
  { name: 'Amita', script: 'hi', category: HAND, designer: 'Eduardo Tunni, Brian Bonislawsky', fallback: 'cursive', poemTitle: 'अमिता', poem: 'हवा शहर को सुलाती है, तारे शब्द लौटाते हैं', note: '天城文手写体，笔画带毛笔的湿润顿挫，温润而有人文气息。' },
  { name: 'Dekko', script: 'hi', category: HAND, designer: 'Sorkin Type', fallback: 'cursive', poemTitle: 'देक्को', poem: 'कागज़ से शब्द उगता है, शब्द से निशान बचता है', note: '以学生作业本笔迹为灵感的印度字体，笔画圆润扎实、极易辨认。' },
  { name: 'Kalam', script: 'hi', category: CALLI, designer: 'Indian Type Foundry', fallback: 'cursive', poemTitle: 'कलम', poem: 'रोशनी में लिखते हैं, जो ज़रूरी नहीं मिटाते हैं', note: '以“笔”为名的天城文书法字，提供三种字重，笔画干脆利落。' },
  { name: 'Playpen Sans Deva', script: 'hi', category: HAND, designer: 'TypeTogether, Pooja Saxena, Gunjan Panchal, Laura Meseguer, Veronika Burian, José Scaglione', fallback: 'cursive', poemTitle: 'प्लेपेन देव', poem: 'शब्द पानी जैसा है, बहता है और चमकता है', note: 'Playpen 家族的天城文成员，取自六位真实书写者，自然松弛。' },
  { name: 'Bakbak One', script: 'hi', category: DISP, designer: 'Saumya Kishore, Sanchit Sawaria', fallback: 'sans-serif', poemTitle: 'बकबक', poem: 'मोटी लकीर रात को भी पढ़ने देती है', note: '极粗的天城文展示体，笔画厚实如橡皮章，远距离也清晰可读。' },
  { name: 'Gajraj One', script: 'hi', category: DISP, designer: 'Saurabh Sharma', fallback: 'sans-serif', poemTitle: 'गजराज', poem: 'धीरे चलने वाला अक्षर भी दूर तक जाता है', note: '以“象王”为名的天城文展示体，笔画稳重宽阔，如大象般有分量。' },
  { name: 'Jaini', script: 'hi', category: DISP, designer: 'Ek Type', fallback: 'sans-serif', poemTitle: 'जैनी', poem: 'हर पंक्ति में एक छोटा बगीचा इंतज़ार करता है', note: '取材耆那教手抄本的当代天城文字，笔画装饰细腻、历史感浓厚。' },
  { name: 'Ranga', script: 'hi', category: DISP, designer: 'TipTopTyp', fallback: 'serif', poemTitle: 'रंगा', poem: 'रंग उतरने पर भी लकीर अपनी जगह रखती है', note: '以“色彩”为名的天城文标题字，笔画带传统雕版的方折装饰。' },
  { name: 'Yatra One', script: 'hi', category: DECO, designer: 'Catherine Leigh Schmidt', fallback: 'sans-serif', poemTitle: 'यात्रा', poem: 'यात्रा लंबी है, पर कागज़ छोटा है', note: '以“旅程”为名的天城文创意体，笔画像印度彩绘卡车上的手绘字。' },
  { name: 'Tillana', script: 'hi', category: DISP, designer: 'Indian Type Foundry', fallback: 'sans-serif', poemTitle: 'तिल्लाना', poem: 'ताल पर चलते अक्षर नाचते हुए ठहर जाते हैं', note: '以印度古典舞曲 Tillana 为名的字体，笔画随节奏起伏摆动。' },

  // ─── ไทย Thai ────────────────────────────────────────────────────
  { name: 'Charm', script: 'th', category: HAND, designer: 'Cadson Demak', fallback: 'cursive', poemTitle: 'ชาร์ม', poem: 'ลมหวนกลับมา เมืองหลับสนิท ดาวส่งคำกลับ', note: '泰国 Cadson Demak 的柔美泰文手写体，笔画优雅带书法顿挫。' },
  { name: 'Charmonman', script: 'th', category: CALLI, designer: 'Cadson Demak', fallback: 'cursive', poemTitle: 'ชามลมล', poem: 'เขียนบนแสง ลบสิ่งที่ไม่จำเป็น', note: 'Charm 的延伸书法版，笔锋修长飘逸，最适合情书与请柬。' },
  { name: 'Itim', script: 'th', category: HAND, designer: 'Cadson Demak', fallback: 'cursive', poemTitle: 'อิทธิ', poem: 'ตัวอักษรรู้จักทางไปหัวใจ', note: '马克笔手写风格的泰文字，笔画粗而温和，亲切不造作。' },
  { name: 'Mali', script: 'th', category: HAND, designer: 'Cadson Demak', fallback: 'cursive', poemTitle: 'มาลี', poem: 'คำเหมือนน้ำ ไหลลงและส่องประกาย', note: '以茉莉花为名的多字重泰文字，字形清秀、小字号也易读。' },
  { name: 'Sriracha', script: 'th', category: HAND, designer: 'Cadson Demak', fallback: 'cursive', poemTitle: 'ศรีราชา', poem: 'ริมค่ำคืน คำนั่งลงอย่างไม่กลัว', note: '以拉差为名的泰文手写体，笔画略斜、书写感自然。' },
  { name: 'Chonburi', script: 'th', category: DISP, designer: 'Cadson Demak', fallback: 'serif', poemTitle: 'ชลบุรี', poem: 'จดหมายเมื่อวานกลายเป็นหน้าต่างวันนี้', note: '融合 Didone 高反差衬线的泰文展示体，粗细对比强烈、非常吸睛。' },
  { name: 'Playpen Sans Thai', script: 'th', category: HAND, designer: 'TypeTogether, Sirin Gunkloy, Laura Meseguer, Veronika Burian, José Scaglione', fallback: 'cursive', poemTitle: 'เพลย์เพนไทย', poem: 'ทุกบรรทัดมีสวนเล็ก ๆ รอผู้อ่าน', note: 'Playpen 家族的泰文成员，以真实手写样本为本，笔画自然放松。' },
  { name: 'Srisakdi', script: 'th', category: DECO, designer: 'Cadson Demak', fallback: 'serif', poemTitle: 'ศรีสักดิ์', poem: 'อย่ากลัวกระดาษเปล่า นั่นคือแผ่นดินของเรา', note: '复刻暹罗古典雕版字形的泰文装饰体，笔画繁复、历史气息浓厚。' },

  // ─── Tiếng Việt Vietnamese ────────────────────────────────────────
  { name: 'Agbalumo', script: 'vi', category: DISP, designer: 'Raphael Alẹ́gbẹ́lẹ́yẹ̀, Sorkin Type, Eben Sorkin', fallback: 'serif', poemTitle: 'Agbalumo', poem: 'Trời đêm mở ra, từng chữ vàng rơi xuống giấy', note: '以非洲橄榄果为名的展示衬线体，字面圆润多汁。同一字族同时覆盖拉丁文、越南文与埃塞俄比亚吉兹字母表。' },
  { name: 'Agu Display', script: 'vi', category: DISP, designer: 'Seun Badejo', fallback: 'sans-serif', poemTitle: 'Agu', poem: 'Gió chải thành phố, sao đưa lời trở về', note: '西非设计团队打造的粗壮展示体，笔画如雕刻般厚实有力。' },
  { name: 'Phudu', script: 'vi', category: DISP, designer: 'Dương Trần', fallback: 'sans-serif', poemTitle: 'Phudu', poem: 'Chữ cao vút như ngọn đèn giữa phố mưa', note: '越南设计师的高挑窄体展示字，笔画修长醒目，街头海报气质。' },
  { name: 'Vina Sans', script: 'vi', category: DISP, designer: 'Nguyen Type', fallback: 'sans-serif', poemTitle: 'Vina', poem: 'Viết trong ánh sáng, xóa những điều thừa', note: '越南设计的展示无衬线体，笔画厚重微倾、极具招牌感。' },
  { name: 'Moo Lah Lah', script: 'vi', category: DECO, designer: 'Robert Leuschke', fallback: 'serif', poemTitle: 'Moo Lah Lah', poem: 'Mỗi dòng một khu vườn nhỏ đợi người đọc', note: '装饰性展示衬线体，笔画带卷草纹般的花饰，欢快而华丽。' },
  { name: 'Honk', script: 'vi', category: DISP, designer: 'Ek Type', fallback: 'sans-serif', poemTitle: 'Honk', poem: 'Tiếng còi xe bò qua trang giấy mỏng', note: '以汽车喇叭为名的可变展示体，字面像按响的喇叭一样扭曲扩张。' },
  { name: 'Nabla', script: 'vi', category: DECO, designer: 'Arthur Reinders Folmer, Just van Rossum', fallback: 'sans-serif', poemTitle: 'Nabla', poem: 'Tam giác nhỏ giữ nguyên một giấc mơ', note: '彩色可变渐变字体，字面由三角网格渐变填色，充满实验性。' },
  { name: 'Foldit', script: 'vi', category: DECO, designer: 'Sophia Tai', fallback: 'sans-serif', poemTitle: 'Foldit', poem: 'Gấp trang giấy lại, lời vẫn còn ở đó', note: '折纸风格的可变展示体，笔画像被折叠的纸条，随字重变化角度。' },
  { name: 'Bahianita', script: 'vi', category: HAND, designer: 'Omnibus-Type', fallback: 'cursive', poemTitle: 'Bahianita', poem: 'Bờ đêm ngồi xuống, lời chẳng sợ gì', note: '受巴西街头涂鸦启发的手写体，笔势奔放、节奏欢快。' },
  { name: 'Ga Maamli', script: 'vi', category: DISP, designer: 'Afotey Clement Nii Odai, Ama Diaka, David Abbey-Thompson', fallback: 'sans-serif', poemTitle: 'Ga Maamli', poem: 'Màu áo mới phai, nét chữ vẫn còn', note: '源自加纳 Ga 族口语的展示字体，笔画粗犷活泼，充满市井能量。' },
  { name: 'Red Rose', script: 'vi', category: DISP, designer: 'Jaikishan Patel', fallback: 'serif', poemTitle: 'Red Rose', poem: 'Hoa đỏ nở trên dòng chữ cuối cùng', note: '红玫瑰为名的展示衬线体，笔画纤细高挑、带一点复古浪漫。' },
  { name: 'Rowdies', script: 'vi', category: DISP, designer: 'Jaikishan Patel', fallback: 'sans-serif', poemTitle: 'Rowdies', poem: 'Chữ to bước qua con đường nhỏ', note: '粗壮顽皮的展示无衬线，笔画方正硬朗，像运动队徽的标题字。' },
  { name: 'Sansita Swashed', script: 'vi', category: DECO, designer: 'Omnibus-Type', fallback: 'sans-serif', poemTitle: 'Sansita Swashed', poem: 'Nét bút cong như con sóng nhỏ trên giấy', note: 'Sansita 的摇摆版本，笔画尾部上扬摆动，俏皮而富有弹性。' },
  { name: 'Grenze Gotisch', script: 'vi', category: DECO, designer: 'Omnibus-Type', fallback: 'serif', poemTitle: 'Grenze Gotisch', poem: 'Vòm đá cao, chữ chui vào trong bóng', note: '从哥特黑体到衬线的可变混合体，字面随字重从笔直转向圆润。' },

  // ─── தமிழ் Tamil ─────────────────────────────────────────────────
  { name: 'Kavivanar', script: 'ta', category: HAND, designer: 'Tharique Azeez', fallback: 'cursive', poemTitle: 'கவிவனார்', poem: 'காற்று வருகிறது, சொல் திரும்புகிறது', note: '以“诗人”为名的泰米尔手写体，笔画纤细流畅，是罕见的泰米尔手书开源字。' },
  { name: 'Coiny', script: 'ta', category: DISP, designer: 'Marcelo Magalhães', fallback: 'sans-serif', poemTitle: 'Coiny', poem: 'விளக்கில் எழுதுகிறேன், தேவையற்றதை அழிக்கிறேன்', note: '硬币般圆厚的展示体，笔画饱满带弹性，同时覆盖泰米尔与越南文。' },
  { name: 'Tiro Tamil', script: 'ta', category: TRAD, designer: 'Tiro Typeworks', fallback: 'serif', poemTitle: 'திரோ', poem: 'எழுத்து இதயத்தின் வழியை அறியும்', note: 'Tiro Typeworks 出品的学术级泰米尔衬线体，字形严谨、适合典籍排版。' },

  // ─── বাংলা Bengali ───────────────────────────────────────────────
  { name: 'Galada', script: 'bn', category: DISP, designer: 'Black Foundry', fallback: 'sans-serif', poemTitle: 'গলদা', poem: 'বাতাস শহরকে ঘুমায়, তারা শব্দ ফেরায়', note: '孟加拉展示体，笔画粗壮圆润，如糖浆浇灌般饱满可爱。' },
  { name: 'Atma', script: 'bn', category: DISP, designer: 'Black Foundry', fallback: 'sans-serif', poemTitle: 'আত্মা', poem: 'আলোয় লিখি, দরকার নেই যা মুছে ফেলি', note: '以“灵魂”为名的孟加拉展示体，笔画厚重带古典修饰。' },
  { name: 'Tiro Bangla', script: 'bn', category: TRAD, designer: 'Tiro Typeworks', fallback: 'serif', poemTitle: 'তিরো', poem: 'অক্ষর জানে হৃদয়ের পথ', note: '学术级孟加拉衬线体，字形端正、长文排版舒适耐读。' },

  // ─── తెలుగు Telugu ──────────────────────────────────────────────
  { name: 'Lakki Reddy', script: 'te', category: HAND, designer: 'Appaji Ambarisha Darbha', fallback: 'cursive', poemTitle: 'లక్కీ రెడ్డి', poem: 'గాలి పట్టణాన్ని నిద్రపరుస్తుంది', note: '罕见的泰卢固手写开源字体，笔迹真实自然，带个人书写温度。' },
  { name: 'Ponnala', script: 'te', category: DISP, designer: 'Appaji Ambarisha Darbha', fallback: 'sans-serif', poemTitle: 'పొన్నాల', poem: 'వెలుతురులో రాస్తాను, అవసరం లేనిది తుడుస్తాను', note: '泰卢固展示体，笔画圆润厚重、标题感强烈。' },
  { name: 'Ravi Prakash', script: 'te', category: DISP, designer: 'Appaji Ambarisha Darbha', fallback: 'sans-serif', poemTitle: 'రవిప్రకాశ్', poem: 'అక్షరానికి గుండె దారి తెలుసు', note: '以太阳光辉为名的泰卢固展示体，笔画舒展明亮。' },
  { name: 'Akaya Telivigala', script: 'te', category: DISP, designer: 'Vaishnavi Murthy, Juan Luis Blanco', fallback: 'sans-serif', poemTitle: 'అకయ', poem: 'కాగితం నుండి పదం పుడుతుంది', note: 'Akaya 多文种家族的泰卢固成员，比例现代、线条干净。' },
  { name: 'Ramaraja', script: 'te', category: TRAD, designer: 'Appaji Ambarisha Darbha', fallback: 'serif', poemTitle: 'రామరాజ', poem: 'రాత్రి అంచున పదాలు భయం లేకుండా కూర్చుంటాయి', note: '复刻传统泰卢固印刷风格的衬线体，字形古典考究。' },
  { name: 'Suranna', script: 'te', category: TRAD, designer: 'Appaji Ambarisha Darbha', fallback: 'serif', poemTitle: 'సురన్న', poem: 'పాత కథ కొత్త వీధిలో నిలిచింది', note: '传统泰卢固书版衬线体，笔画细节丰富，适合长文与诗歌排版。' },

  // ─── ಕನ್ನಡ Kannada ──────────────────────────────────────────────
  { name: 'Akaya Kanadaka', script: 'kn', category: DISP, designer: 'Vaishnavi Murthy, Juan Luis Blanco', fallback: 'sans-serif', poemTitle: 'ಅಕಯ', poem: 'ಗಾಳಿ ಪಟ್ಟಣವನ್ನು ಮಲಗಿಸುತ್ತದೆ', note: 'Akaya 家族的卡纳达成员，字形现代均衡、界面友好。' },
  { name: 'Padyakke Expanded One', script: 'kn', category: DISP, designer: 'Erin McLaughlin, Anek Dhawan', fallback: 'serif', poemTitle: 'ಪದ್ಯಕ್ಕೆ', poem: 'ಬೆಳಕಿನಲ್ಲಿ ಬರೆಯುತ್ತೇನೆ, ಬೇಕಿಲ್ಲದದ್ದನ್ನು ಅಳಿಸುತ್ತೇನೆ', note: '宽幅卡纳达展示体，字面横向展开、气势开阔。' },
  { name: 'Benne', script: 'kn', category: TRAD, designer: 'Erin McLaughlin, Anek Dhawan', fallback: 'serif', poemTitle: 'ಬೆಣ್ಣೆ', poem: 'ಅಕ್ಷರಕ್ಕೆ ಹೃದಯದ ದಾರಿ ಗೊತ್ತು', note: '以黄油为名的卡纳达衬线体，笔画温润细腻、长文阅读舒适。' },
  { name: 'Tiro Kannada', script: 'kn', category: TRAD, designer: 'Tiro Typeworks', fallback: 'serif', poemTitle: 'ತಿರೋ', poem: 'ಕಾಗದದಿಂದ ಪದ ಹುಟ್ಟುತ್ತದೆ', note: '学术级卡纳达衬线体，字形严谨，适合典籍与诗集排版。' },

  // ─── മലയാളം Malayalam ───────────────────────────────────────────
  { name: 'Chilanka', script: 'ml', category: HAND, designer: 'SMC, Santhosh Thottingal', fallback: 'cursive', poemTitle: 'ചിലങ്ക', poem: 'കാറ്റ് പട്ടണത്തെ ഉറക്കുന്നു', note: '以脚铃舞为名的马拉雅拉姆手写体，笔迹如舞步般轻盈摇曳。' },
  { name: 'Manjari', script: 'ml', category: HAND, designer: 'Santhosh Thottingal', fallback: 'cursive', poemTitle: 'മഞ്ജരി', poem: 'വെളിച്ചത്തിൽ എഴുതുന്നു, ആവശ്യമില്ലാത്തത് മായ്ക്കുന്നു', note: '以花穗为名的马拉雅拉姆字体，笔迹柔和、适合日常阅读。' },
  { name: 'Noto Serif Malayalam', script: 'ml', category: TRAD, designer: 'Google', fallback: 'serif', poemTitle: 'നോട്ടോ', poem: 'അക്ഷരത്തിന് ഹൃദയത്തിലേക്കുള്ള വഴി അറിയാം', note: '马拉雅拉姆衬线体，字形端正、覆盖广泛，适合长文排版。' },

  // ─── ગુજરાતી Gujarati ────────────────────────────────────────────
  { name: 'Mogra', script: 'gu', category: DISP, designer: 'Lipi Raval', fallback: 'sans-serif', poemTitle: 'મોગરા', poem: 'પવન શહેરને સુવાડે છે, તારા શબ્દ પરત કરે છે', note: '以茉莉为名的古吉拉特展示体，笔画圆润饱满、花香般柔和。' },
  { name: 'Farsan', script: 'gu', category: DISP, designer: 'Pooja Saxena', fallback: 'sans-serif', poemTitle: 'ફરસાણ', poem: 'પ્રકાશમાં લખીએ, જરૂર ન હોય તે ભૂંસીએ', note: '以小吃为名的古吉拉特展示体，笔画粗壮带美食海报的热闹感。' },
  { name: 'Kumar One', script: 'gu', category: DECO, designer: 'Indian Type Foundry', fallback: 'sans-serif', poemTitle: 'કુમાર', poem: 'અક્ષરને હૃદયનો રસ્તો ખબર છે', note: '极粗的古吉拉特装饰体，笔画方正厚重，像木刻招牌。' },
  { name: 'Rasa', script: 'gu', category: TRAD, designer: 'Pooja Saxena', fallback: 'serif', poemTitle: 'રસ', poem: 'કાગળમાંથી શબ્દ ઊગે, શબ્દમાંથી નિશાન રહે', note: '以“韵味”为名的古吉拉特衬线体，字形优雅、排版舒适。' },

  // ─── ਪੰਜਾਬੀ Gurmukhi ─────────────────────────────────────────────
  { name: 'Langar', script: 'pa', category: DISP, designer: 'Typeland, Alessia Mazzarella', fallback: 'sans-serif', poemTitle: 'ਲੰਗਰ', poem: 'ਹਵਾ ਸ਼ਹਿਰ ਨੂੰ ਸੌਂਦੀ ਹੈ, ਤਾਰੇ ਸ਼ਬਦ ਵਾਪਸ ਕਰਦੇ ਹਨ', note: '以“共享餐食”为名的古木基展示体，笔画粗壮厚重、温暖有力。' },
  { name: 'BhuTuka Expanded One', script: 'pa', category: DISP, designer: 'Erin McLaughlin, Anek Dhawan', fallback: 'serif', poemTitle: 'ਭੁਤੁਕਾ', poem: 'ਰੋਸ਼ਨੀ ਵਿੱਚ ਲਿਖਦੇ ਹਾਂ, ਲੋੜ ਨਹੀਂ ਉਹ ਮਿਟਾਉਂਦੇ ਹਾਂ', note: '宽幅古木基展示体，字面横向扩展、视觉开阔。' },
  { name: 'Tiro Gurmukhi', script: 'pa', category: TRAD, designer: 'Tiro Typeworks', fallback: 'serif', poemTitle: 'ਤਿਰੋ', poem: 'ਅੱਖਰ ਨੂੰ ਦਿਲ ਦਾ ਰਾਹ ਪਤਾ ਹੈ', note: '学术级古木基衬线体，字形考究，适合诗歌与典籍。' },

  // ─── ଓଡ଼ିଆ Odia ──────────────────────────────────────────────────
  { name: 'Alkatra', script: 'or', category: DISP, designer: 'Suman Bhandary', fallback: 'sans-serif', poemTitle: 'ଅଲକତ୍ରା', poem: 'ପବନ ସହରକୁ ଶୋଇଯାଏ, ତାରା ଶବ୍ଦ ଫେରାଇ ଦିଏ', note: '横跨奥里亚、孟加拉、天城文的多文种展示体，笔画粗壮有力。' },
  { name: 'Noto Serif Oriya', script: 'or', category: TRAD, designer: 'Google', fallback: 'serif', poemTitle: 'ନୋଟୋ', poem: 'ଆଲୋକରେ ଲେଖେ, ଦରକାର ନାହିଁ ତାହା ଲିଭାଇ ଦିଏ', note: '奥里亚衬线体，字形端正、覆盖完整，适合长文排版。' },

  // ─── ខ្មែរ Khmer ─────────────────────────────────────────────────
  { name: 'Angkor', script: 'km', category: DISP, designer: 'Danh Hong', fallback: 'sans-serif', poemTitle: 'អង្គរ', poem: 'ខ្យល់​បក់​ក្រុង តារា​ឲ្យ​ពាក្យ​វិល​មក', note: '以吴哥为名的高棉展示体，笔画厚重如石雕，庄严大气。' },
  { name: 'Bokor', script: 'km', category: DISP, designer: 'Danh Hong', fallback: 'serif', poemTitle: 'បូកគរ', poem: 'សរសេរ​ក្នុង​ពន្លឺ លុប​អ្វី​ដែល​មិន​ចាំបាច់', note: '以槟城山为名的高棉衬线体，笔画带传统雕版装饰，适合典籍。' },
  { name: 'Dangrek', script: 'km', category: DISP, designer: 'Danh Hong', fallback: 'sans-serif', poemTitle: 'ដង្រី', poem: 'អក្សរ​ស្គាល់​ផ្លូវ​ទៅ​បេះដូង', note: '以扁担山为名的高棉展示体，笔画粗壮醒目、标题感强。' },
  { name: 'Koulen', script: 'km', category: DISP, designer: 'Danh Hong', fallback: 'sans-serif', poemTitle: 'គូលីន', poem: 'ក្រដាស​ផ្តល់​ពាក្យ ពាក្យ​ផ្តល់​ស្នាម', note: '以荔枝山为名的高棉展示体，笔画厚实圆润、气势开阔。' },
  { name: 'Metal', script: 'km', category: DISP, designer: 'Danh Hong', fallback: 'sans-serif', poemTitle: 'មេទល', poem: 'ថ្មចាស់​នៅ​តែ​ចាំ​ពាក្យ​ថ្មី', note: '以“梅特”为名的高棉展示体，笔画方正带金属般的锐利感。' },
  { name: 'Moul', script: 'km', category: TRAD, designer: 'Danh Hong', fallback: 'serif', poemTitle: 'មូល', poem: 'រាជធានី​ដេក ផ្កាយ​ឲ្យ​ពាក្យ​មកវិញ', note: '传统高棉穆尔体，笔画带浓密装饰、是柬埔寨经典标题字。' },
  { name: 'Konkhmer Sleokchher', script: 'km', category: DECO, designer: 'Suon May Sophanith', fallback: 'sans-serif', poemTitle: 'គុនខ្មែរ', poem: 'អក្សរ​ខ្មែរ​ដើរ​តាម​ផ្លូវ​ចាស់', note: '年轻设计师打造的高棉创意展示体，笔画动感活泼、个性鲜明。' },

  // ─── አማርኛ Ethiopic ──────────────────────────────────────────────
  { name: 'Noto Serif Ethiopic', script: 'am', category: TRAD, designer: 'Google', fallback: 'serif', poemTitle: 'ኖቶ', poem: 'በብርሃን እጽፋለሁ፣ ያላስፈለገውን አጥፋለሁ', note: '埃塞俄比亚文衬线体，字形端正、覆盖整块吉兹字母表。' },

  // ─── ລາວ Lao ────────────────────────────────────────────────────
  { name: 'Noto Sans Lao Looped', script: 'lo', category: TRAD, designer: 'Google', fallback: 'sans-serif', poemTitle: 'ນອໂຕ', poem: 'ລົມພັກເມືອງ, ດາວສົ່ງຄຳກັບມາ', note: '环状笔画风格的老挝文，字母头部带圆环，是最具传统气质的老挝字形。' },
  { name: 'Noto Serif Lao', script: 'lo', category: TRAD, designer: 'Google', fallback: 'serif', poemTitle: 'ໂນໂຕ', poem: 'ຂຽນໃນແສງ, ລຶບສິ່ງທີ່ບໍ່ຈຳເປັນ', note: '老挝文衬线体，笔画带传统佛教经书排印的细节与稳重感。' },

  // ─── සිංහල Sinhala ───────────────────────────────────────────────
  { name: 'Abhaya Libre', script: 'si', category: TRAD, designer: 'Mooniak, Kosala Senechal', fallback: 'serif', poemTitle: 'අභය', poem: 'සුළඟ නගරය නිදා ගනී, තරු වචනය හරවයි', note: '复刻 1960 年代僧伽罗经典活字 Abhaya 的开源衬线体，庄重耐读。' },
  { name: 'Maname', script: 'si', category: TRAD, designer: 'Mooniak', fallback: 'serif', poemTitle: 'මනාමේ', poem: 'ආලෝකයේ ලියන්නෙමු, අවශ්‍ය නැති දේ මකන්නෙමු', note: '以经典僧伽罗戏剧《玛纳梅》命名的衬线体，字形典雅。' },
  { name: 'Stick No Bills', script: 'si', category: DISP, designer: 'Mooniak, Pooja Saxena', fallback: 'sans-serif', poemTitle: 'ස්ටික්', poem: 'අකුරට හදවතේ මාර්ගය දැනගත හැක', note: '灵感来自斯里兰卡街头“禁止张贴”告示的僧伽罗展示体，笔画方正有力。' },

  // ─── ქართული Georgian ────────────────────────────────────────────
  { name: 'Noto Serif Georgian', script: 'ka', category: TRAD, designer: 'Google', fallback: 'serif', poemTitle: 'ნოტო', poem: 'ქარი ქალაქს აძინებს, ვარსკვლავი სიტყვას აბრუნებს', note: '格鲁吉亚文衬线体，字母圆润如藤蔓卷曲，优雅而富有装饰性。' },

  // ─── հայերեն Armenian ────────────────────────────────────────────
  { name: 'Noto Serif Armenian', script: 'hy', category: TRAD, designer: 'Google', fallback: 'serif', poemTitle: 'Նոտո', poem: 'Քամին քաղաքը քնեցնում է, աստղը բառը վերադարձնում է', note: '亚美尼亚文衬线体，字形带有传统手抄本的花饰与稳重的比例。' },
  { name: 'Tiny5 Duo', script: 'hy', category: PIXEL, designer: 'Stefan Schmidt', fallback: 'monospace', poemTitle: 'Tiny5 Duo', poem: 'Լույսի մեջ գրում ենք, ավելորդը ջնջում ենք', note: '5×5 点阵的双色像素字体，支持亚美尼亚、希腊、西里尔等文种。' },

  // ─── 稀有文字 Rare scripts ────────────────────────────────────────
  { name: 'ADLaM Display', script: 'adlam', category: RARE, designer: 'Mark Jamra, Neil Patel, Andrew Footit', fallback: 'sans-serif', poemTitle: '𞤀𞤁𞤂𞤢𞤥', poem: '𞤢𞤁𞤂𞤢𞤥 𞤺𞤮𞤤𞤫', note: '样张为西非富拉语 ADLaM 文字的名称。该文字由同胞兄弟发明，2016 年加入 Unicode，此字体是其首个正式开源设计。' },
  { name: 'Explora', script: 'chr', category: RARE, designer: 'Robert Leuschke', fallback: 'cursive', poemTitle: 'ᎣᏏᏲ', poem: 'ᎣᏏᏲ ᏣᎳᎩ', note: '样张为切罗基语“你好”（Osiyo）。Explora 是 Robert Leuschke 的超细连笔手写体，同时覆盖切罗基音节文字与拉丁文。' },
  { name: 'Genos', script: 'chr', category: RARE, designer: 'Afotey Clement Nii Odai', fallback: 'sans-serif', poemTitle: 'ᏣᎳᎩ', poem: 'ᏣᎳᎩ ᎣᏏᏲ', note: '样张为切罗基语的族名。Genos 是宽幅几何展示体，同时支持切罗基音节文字与拉丁文。' },
  { name: 'Noto Sans Tifinagh', script: 'tifinagh', category: RARE, designer: 'Google', fallback: 'sans-serif', poemTitle: 'ⴰⵣⵓⵍ', poem: 'ⴰⵣⵓⵍ ⵜⴰⵎⴰⵣⵉⵖⵜ', note: '样张为柏柏尔语“你好，阿马齐格人”。提非纳文字是北非图阿雷格人的传统书写系统。' },
  { name: 'Tirra', script: 'tifinagh', category: RARE, designer: 'Typeland', fallback: 'sans-serif', poemTitle: 'ⵜⴰⵎⴰⵣⵉⵖⵜ', poem: 'ⵜⴰⵎⴰⵣⵉⵖⵜ', note: '样张为“阿马齐格语”本身的提非纳写法。Tirra 是专为提非纳文字设计的当代开源字体。' },
  { name: 'Noto Sans Canadian Aboriginal', script: 'iu', category: RARE, designer: 'Google', fallback: 'sans-serif', poemTitle: 'ᐃᓄᒃᑎᑐᑦ', poem: 'ᐃᓄᒃᑎᑐᑦ ᑎᑎᕋᖅ', note: '样张为因纽特语“因纽特文”。加拿大原住民音节文字由几何三角形组合而成，视觉上极为独特。' },
  { name: 'BJCree', script: 'iu', category: RARE, designer: 'Bill Jancewicz', fallback: 'serif', poemTitle: 'ᓀᐦᐃᔭᐍᐏᐣ', poem: 'ᓀᐦᐃᔭᐍᐏᐣ', note: '样张为克里语“ Cree 语”的音节文字写法。BJCree 是为加拿大原住民克里语设计的衬线体。' },
  { name: 'Noto Sans Syriac Eastern', script: 'syr', category: RARE, designer: 'Google', fallback: 'sans-serif', poemTitle: 'ܣܘܪܝܝܐ', poem: 'ܣܘܪܝܝܐ', note: '样张为“叙利亚人”的东方叙利亚文写法。叙利亚文字是早期基督教经典的重要书写系统。' },
  { name: 'Idiqlat', script: 'syr', category: RARE, designer: 'Beth Mardutho', fallback: 'serif', poemTitle: 'ܕܝܩܠܬ', poem: 'ܕܝܩܠܬ', note: '样张为“底格里斯河”的叙利亚文写法。Idiqlat 是 Meltho 字体计划中的叙利亚文衬线体。' },
  { name: 'Ramsina', script: 'syr', category: RARE, designer: 'Beth Mardutho', fallback: 'serif', poemTitle: 'ܪܡܣܝܢܐ', poem: 'ܪܡܣܝܢܐ', note: '样张为“亚兰高地”的叙利亚文写法。Ramsina 是 Meltho 计划的叙利亚文书法风格字体。' },
  { name: 'Noto Sans NKo Unjoined', script: 'nko', category: RARE, designer: 'Google', fallback: 'sans-serif', poemTitle: 'ߒߞߏ', poem: 'ߒߞߏ', note: '样张为 N’Ko 文字的自称。该文字由 Solomana Kante 于 1949 年为西非曼德语系创造，书写方向自右向左。' },
  { name: 'Noto Sans Tagalog', script: 'tgl', category: RARE, designer: 'Google', fallback: 'sans-serif', poemTitle: 'ᜊᜌ᜔ᜊᜌᜒᜈ᜔', poem: 'ᜊᜌ᜔ᜊᜌᜒᜈ᜔', note: '样张为菲律宾传统文字“贝贝因”（Baybayin）的自称，是前殖民时期的菲律宾书写系统。' },
  { name: 'Noto Sans Javanese', script: 'jav', category: RARE, designer: 'Google', fallback: 'sans-serif', poemTitle: 'ꦲꦏ꧀ꦱꦫ', poem: 'ꦲꦏ꧀ꦱꦫ ꦗꦮ', note: '样张为爪哇语“爪哇文字”。爪哇文笔画卷曲繁复，形似藤蔓，是东南亚最美的文字系统之一。' },
  { name: 'Noto Serif Balinese', script: 'bug', category: RARE, designer: 'Google', fallback: 'serif', poemTitle: 'ᬅᬓ᭄ᬱᬭ', poem: 'ᬅᬓ᭄ᬱᬭ ᬩᬮᬶ', note: '样张为“巴厘文字”。巴厘文源自爪哇文，笔画圆润繁密，常用于宗教经文与岛民姓名。' },
  { name: 'Noto Sans Mongolian', script: 'mong', category: RARE, designer: 'Google', fallback: 'sans-serif', poemTitle: 'ᠮᠤᠨᠭᠭᠣᠯ', poem: 'ᠮᠤᠨᠭᠭᠣᠯ ᠪᠢᠴᠢᠭ', note: '样张为“蒙古文字”。传统蒙古文是世上少数仍在使用的竖写文字，字母随书写位置变形。' },
  { name: 'Noto Sans Osage', script: 'osage', category: RARE, designer: 'Google', fallback: 'sans-serif', poemTitle: '𐓏𐒰𐓃𐓟𐒻', poem: '𐓏𐒰𐓃𐓟𐒻', note: '样张为欧塞奇族的族名。欧塞奇文字于 2006 年新造，字形由直线与斜角构成，几何感极强。' },
  { name: 'Noto Sans Vai', script: 'vai', category: RARE, designer: 'Google', fallback: 'sans-serif', poemTitle: 'ꕙꔤ', poem: 'ꕙꔤ', note: '样张为“瓦伊语”的族名。瓦伊文字于 1830 年代由 Momolu Duwalu Bukele 在利比里亚发明，是少数由个人独创并成功流传的文字。' },
  { name: 'Noto Sans Bamum', script: 'bamum', category: RARE, designer: 'Google', fallback: 'sans-serif', poemTitle: 'ꚠꚳ ꚢꚧ', poem: 'ꚠꚳ ꚢꚧ', note: '样张为巴姆穆文音节符号。该文字由喀麦隆国王 Ibrahim Njoya 于 19 世纪末逐步创制，历经多个演化阶段，最终音节化并写入 Unicode。' },
  { name: 'Noto Sans Tai Tham', script: 'tai', category: RARE, designer: 'Google', fallback: 'sans-serif', poemTitle: 'ᨴᩱ', poem: 'ᨴᩱ᩠ᨿ', note: '样张为“傣担语”。兰纳文流行于西双版纳与老挝北部，笔画圆转繁复，常用于贝叶经抄写。' },
];

export const WORLD_FONTS: FontEntry[] = RAW_WORLD.map((font, idx) => ({
  id: `world-${idx + 1}`,
  index: idx + 1,
  lang: 'world' as const,
  script: font.script,
  name: font.name,
  category: font.category,
  designer: font.designer,
  license: font.license ?? 'SIL OFL 1.1',
  isOpenSource: !/声明/.test(font.license ?? ''),
  fontFamily: font.fontFamily ?? font.name,
  fontWeight: font.fontWeight ?? 400,
  fallbackStack: font.fallback,
  cssUrl: gfCss(font.fontFamily ?? font.name),
  downloadUrl: gfPage(font.fontFamily ?? font.name),
  downloadSource: 'Google Fonts',
  poem: font.poem,
  poemTitle: font.poemTitle,
  note: font.note,
  ...(font.lineHeight ? { lineHeight: font.lineHeight } : {}),
  ...(font.sizeScale ? { sizeScale: font.sizeScale } : {}),
}));
