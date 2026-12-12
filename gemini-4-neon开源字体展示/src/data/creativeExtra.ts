import { FontEntry } from '../types/font';

type ExtraEntry = Omit<FontEntry, 'id' | 'index'>;

const gfCss = (family: string) =>
  `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&display=swap`;

const gfPage = (family: string) =>
  `https://fonts.google.com/specimen/${family.replace(/\s+/g, '+')}`;

function zsft(
  id: number,
  name: string,
  englishName: string,
  lang: 'zh' | 'jp',
  script: 'zh-Hans' | 'zh-Hant' | 'ja',
  category: FontEntry['category'],
  designer: string,
  license: string,
  fontFamily: string,
  fallbackStack: FontEntry['fallbackStack'],
  poemTitle: string,
  poem: string,
  note: string,
  options: { style?: string; fontWeight?: number } = {}
): ExtraEntry {
  return {
    lang,
    script,
    name,
    englishName,
    category,
    designer,
    license,
    isOpenSource: !/作者声明/.test(license),
    fontFamily,
    fontWeight: options.fontWeight ?? 400,
    fallbackStack,
    cssUrl: `https://fontsapi.zeoseven.com/${id}/${options.style ?? 'main'}/result.css`,
    downloadUrl: `https://fonts.zeoseven.com/items/${id}/`,
    downloadSource: 'ZeoSeven 字体页',
    poemTitle,
    poem,
    note,
  };
}

export const CHINESE_CREATIVE_ADDITIONS: ExtraEntry[] = [
  zsft(116, '荆南麦圆体', 'Kingnamype Maiyuan', 'zh', 'zh-Hans', '圆体', '荆南字坊', 'OFL 1.1', 'Kingnammm Maiyuan 2', 'sans-serif', '麦浪春风', '麦浪轻摇春日暖，圆字如珠落纸间。', '字面鼓圆、笔画饱满的开源中文圆体，像刚出锅的麦芽糖，甜美而醒目。'),
  zsft(121, '沐瑶随心手写体', 'Muyao Pleased', 'zh', 'zh-Hans', '书法 / 手写', '春颜秋色', '作者声明免费商用', 'MuyaoPleased', 'cursive', '随心小记', '随手写来春水句，暖风吹过旧花窗。', '设计师为女儿创作的开源手写字体，笔迹松弛自然，像日记本上的一段随笔。'),
  zsft(122, '沐瑶软笔手写体', 'Muyao Softbrush', 'zh', 'zh-Hans', '书法 / 手写', '春颜秋色', '作者声明免费商用', 'Muyao-Softbrush', 'cursive', '软笔初晴', '软笔轻描新柳岸，淡云闲过小桥东。', '沐瑶系列的软笔版本，笔触如水彩般柔软，适合温暖的短句与手账。'),
  zsft(258, '王强手写体', 'WangQiang Handwriting', 'zh', 'zh-Hans', '书法 / 手写', 'pigtruman', '作者声明免费商用', 'WQSXT-46231', 'cursive', '窗前笔迹', '一笔写山山有色，半窗听雨雨成诗。', '以钢笔日常书写为基础的开源手写体，字迹挺拔利落，富有个人笔锋。'),
  zsft(259, '庞门正道粗书体', 'PangMenZhengDao CuShu', 'zh', 'zh-Hans', '书法 / 手写', '庞门正道', '作者声明免费商用', 'PangMenZhengDao-Cu6.0', 'cursive', '浓墨登场', '浓墨重书千里志，粗锋一扫旧山河。', '庞门正道免费商用系列的毛笔粗书体，笔画厚重豪放，适合海报与国潮标题。'),
  zsft(242, '小可奶酪体', 'ZQK Cheese', 'zh', 'zh-Hans', '艺术 / 标题', '郑庆科', '作者声明免费商用', 'ZQKNLT', 'cursive', '奶酪下午', '甜香落在小碟边，午后阳光软似棉。', '软糯融化的奶酪质感创意字体，笔画黏连可爱，适合甜品与少女风设计。'),
  zsft(257, '山字瓜子体', 'Shanzi Guazi', 'zh', 'zh-Hans', '艺术 / 标题', 'frankleng', '作者声明免费商用', 'ShanziGuaziTi', 'cursive', '瓜子闲谈', '一把瓜子听蝉唱，山字斜斜入晚凉。', '歪歪扭扭如嗑瓜子般随性的手绘创意字，充满市井烟火与幽默感。'),
  zsft(279, '白路彤彤手写体', 'BaiLu TongTong', 'zh', 'zh-Hans', '书法 / 手写', '山人白路', '作者声明免费商用', 'bailutongtongshouxieti', 'cursive', '彤云手书', '彤云漫卷山前路，手书一行寄远方。', '圆润温暖的日常手写字体，笔迹连贯轻快，适合生活记录与插画配文。'),
  zsft(223, '黄凯桦律师手写体', 'HuangKaihua Lawyer Font', 'zh', 'zh-Hans', '书法 / 手写', '字体家', '作者声明免费商用', 'huangkaihuaLawyerfont', 'cursive', '卷宗旁注', '卷宗写罢夜将半，笔迹从容见本心。', '由律师手稿整理的硬笔字体，行笔稳健清楚，兼具职业书写的严谨与温度。'),
  zsft(234, '林松耄耋AI字体', 'LinSong MaoDie AI', 'zh', 'zh-Hans', '书法 / 手写', '字体家', '作者声明免费商用', 'LinSongMaoDieAIfont', 'cursive', '松墨长青', '老松有骨风中立，残墨无声纸上春。', '以老年手迹训练生成的 AI 书法字体，笔画苍劲微颤，带有岁月沉淀的质感。'),
  zsft(216, '礼品卉自由落体', 'Lilyshow Free Fall', 'zh', 'zh-Hans', '艺术 / 标题', '胡搞虾搞', '作者声明免费商用', 'lilyshow240610C', 'sans-serif', '自由降落', '花礼从天缓缓落，彩绳牵住一庭春。', '字形像礼品盒般错落下坠的创意黑体，排列时自带飘落的节奏感。'),
  zsft(221, '礼品卉自由理想体', 'Lilyshow Free Ideal', 'zh', 'zh-Hans', '艺术 / 标题', '胡搞虾搞', '作者声明免费商用', '礼品卉自由理想体', 'sans-serif', '理想花束', '理想如花开满纸，轻风吹梦上高台。', '与自由落体同源的另一版创意字体，笔画更舒展明亮，适合梦想主题排版。'),
  zsft(266, '女书凤栖', 'Nyushu FengQi', 'zh', 'zh-Hant', '艺术 / 标题', '绵云饴里', 'SIL OFL 1.1', 'Nyushu', 'cursive', '凤栖女书', '细笔斜书江上月，凤栖竹里女儿歌。', '以国家级非遗“女书”字形为灵感的开源字体，纤细斜长、如柳叶舞动。'),
  zsft(268, '女书梧桐', 'Nyushu Firmia', 'zh', 'zh-Hans', '艺术 / 标题', '绵云饴里', 'SIL OFL 1.1', 'Nyushu Firmia', 'cursive', '梧桐细字', '梧桐叶落书斜字，溪水声长送晚风。', '女书系列的另一款开源衍生，笔画更圆润连绵，适合文化与艺术视觉。'),
  zsft(298, '荆南波波黑', 'Kingnamype Bobo Hei', 'zh', 'zh-Hans', '艺术 / 标题', '荆南字坊', 'OFL 1.1', '荆南波波黑', 'sans-serif', '波波街头', '圆字鼓鼓跳街角，一杯奶茶暖黄昏。', '笔画鼓胀外凸的潮流创意黑体，字形饱满有弹性，适合街头与食品视觉。', { fontWeight: 700 }),
  zsft(111, '点点像素（圆）', 'Dotted Songti Circle', 'zh', 'zh-Hans', '像素 / 点阵', 'wixette', 'GPL-3.0', '点点像素体-圆形', 'monospace', '圆点成河', '圆点排成星与海，小屏夜里看银河。', 'GPL 开源点阵家族的圆形版，字形由圆点构成，像素之中透出柔软。'),
  zsft(112, '点点像素（菱）', 'Dotted Songti Diamond', 'zh', 'zh-Hans', '像素 / 点阵', 'wixette', 'GPL-3.0', '点点像素体-菱形', 'monospace', '菱光点点', '菱形微光织旧梦，一点一格写春秋。', 'GPL 开源点阵家族的菱形版，方格之间带着宝石切面般的闪耀。'),
  zsft(2168, '秋叶圆体 16', 'QiuYeYuanTi 16', 'zh', 'zh-Hans', '像素 / 点阵', 'yzdnn', 'SIL OFL 1.1', 'QiuYeYuanTi 16', 'sans-serif', '秋叶圆舞', '秋叶打旋转入画，圆字轻轻落掌心。', '16 像素网格上的开源圆体点阵字，兼顾像素秩序与圆润手感。'),
  zsft(2001, '正格点黑 16', 'ZhengGeDianHei 16', 'zh', 'zh-Hans', '像素 / 点阵', 'yzdnn', 'SIL OFL 1.1', 'ZhengGeDianHei 16', 'sans-serif', '正格夜屏', '正格黑点排夜色，小屏如棋落子明。', '结构方正的 16 像素开源点阵黑体，适合复古终端、像素游戏与小屏 UI。'),
  zsft(689, '长坂点宋 12', 'ChangBanDianSong 12', 'zh', 'zh-Hans', '像素 / 点阵', 'yzdnn', 'SIL OFL 1.1', 'ChangBanDianSong 12', 'serif', '长坂点宋', '长坂风起点点墨，十二方格见山河。', '仅 12 像素高度的开源点阵宋体，用极小的网格保留宋体的衬线神韵。'),
  zsft(863, '八丁饰尾体 16', 'BaDingShiWeiTi 16', 'zh', 'zh-Hans', '艺术 / 标题', 'yzdnn', 'SIL OFL 1.1', 'BaDingShiWeiTi 16', 'serif', '饰尾飞白', '尾梢一点生飞白，字里行间有戏声。', '笔画末端带夸张饰尾的开源创意点阵字，戏剧感十足、辨识度极高。'),
  zsft(916, '人偶仿宋 16', 'RenOuFangSong 16', 'zh', 'zh-Hans', '楷体 / 仿宋', 'yzdnn', 'SIL OFL 1.1', 'RenOuFangSong 16', 'serif', '人偶工坊', '人偶端坐排铅字，细线横斜似木纹。', '以人偶般纤细线条重构的开源点阵仿宋，纤巧工整，别具玩偶剧场感。'),
  zsft(958, '袖珍像素体', 'XiuZhen Pixel', 'zh', 'zh-Hans', '像素 / 点阵', 'yzdnn', 'SIL OFL 1.1', 'XiuZhenXiangSuTi', 'monospace', '袖珍宇宙', '袖中小格藏宇宙，一点微光见大千。', '极度袖珍的开源中文像素字，在极小尺寸下仍保有汉字的骨架与可读性。'),
  zsft(954, '权衡度量体', 'QuanHeng DuLiang', 'zh', 'zh-Hans', '艺术 / 标题', 'Yuchen Tian', 'MIT', 'QuanHengDuLiang', 'serif', '权衡之间', '一撇一捺皆有度，权衡之间见匠心。', '以建筑度量与几何骨架重构汉字的开源创意字体，理性精确、结构感强烈。'),
  zsft(970, '玄宗体', 'XuanZongTi', 'zh', 'zh-Hans', '艺术 / 标题', 'Yuchen Tian', 'SIL OFL 1.1', 'XuanZongTi', 'serif', '玄墨登场', '玄墨浓时山欲动，一笔落下鬼神惊。', '笔画开张、装饰繁复的开源创意字体，字形带有玄幻与神话般的戏剧张力。'),
  zsft(959, '香萃积雪宋', 'Xiangcui Jixue Song', 'zh', 'zh-Hans', '宋体 / 明体', '香萃', 'SIL OFL 1.1', 'XIANGCUIJIXUESONG', 'serif', '积雪书窗', '积雪映窗字生冷，宋骨清寒见精神。', '基于开源宋体改造的清冷雪意宋体，笔画干净克制，带有冬日书斋的气质。'),
  zsft(2404, '嗷呜碎瘾黑', 'Howl Shattered Display', 'zh', 'zh-Hans', '艺术 / 标题', '嗷呜风字', 'SIL OFL 1.1', 'Howl Shattered Display', 'sans-serif', '碎裂电波', '碎影嗷呜穿夜色，电流划破旧荧屏。', '笔画被电流般撕裂的开源展示字体，破坏感强烈，适合音乐与视觉海报。'),
  zsft(2271, '漓雨手书', 'Liyu Shoushu', 'zh', 'zh-Hant', '书法 / 手写', '墨豹堂', 'SIL OFL 1.1', 'Liyu Shoushu R', 'cursive', '漓江烟雨', '漓江烟雨书来淡，一笔青山到眼前。', '如烟雨漓江般清润的开源手写字体，笔势舒展，适合诗句与散文排版。'),
  zsft(614, '简语生活体', 'AbbrFesFont', 'zh', 'zh-Hant', '艺术 / 标题', 'justfont', 'SIL OFL 1.1', 'AbbrFesFont', 'sans-serif', '生活简语', '生活寫成三兩句，花氣隨風入小窗。', 'justfont 开源的街头标语风字体，取材日常公告字形，朴实直接、亲切耐读。'),
];

export const JAPANESE_CREATIVE_ADDITIONS: ExtraEntry[] = [
  zsft(113, '廻募（エモ）', 'Emotion Japan', 'jp', 'ja', 'Display / ディスプレイ', 'FLOP DESIGN', 'OFL 1.1', 'emotion-japan', 'sans-serif', '夜の電車', 'よるでんしゃ　まどににじむ　あかりかな', '圆润笔触与手工涂鸦感并存的日文创意展示字体，情感充沛、个性鲜明。'),
  zsft(15, 'Mitimasu 道须手写体', 'Michimaru', 'jp', 'ja', 'Handwriting / 手書き', '增田道也', 'MIT', 'Mitimasu', 'cursive', '朝の道', 'あさのみち　こもれびの先　ことりかな', '增田道也制作的开源日文手写体，笔迹自然亲切，适合绘本与手账排版。'),
  zsft(163, '源暎漫画体 LateMin', 'GenEi LateMin', 'jp', 'ja', 'Mincho / 明朝', 'おたもん', 'OFL 1.1', 'GenEi LateMin v2', 'serif', '漫画の午後', 'まんがのごご　ページめくる　かぜのおと', '面向漫画对白与标题的日文明朝风格字，笔画带手绘顿挫，叙事感十足。', { fontWeight: 500 }),
  zsft(246, '源暎漫画体 LateGo', 'GenEi LateGo', 'jp', 'ja', 'Gothic / ゴシック', 'おたもん', 'OFL 1.1', 'GenEi LateGo v2', 'sans-serif', '吹き出し', 'ふきだしに　こもるひとこと　ほほえみ', '源暎系列的日文漫画黑体，字面松弛有力，适合对白框与特效文字。', { fontWeight: 500 }),
  zsft(93, '御手制 Rwi 字体', 'Otesei Rwi Font', 'jp', 'ja', 'Handwriting / 手書き', 'Rwi (@rwiiug)', 'OFL 1.1', 'Otesei-Rwi-Font C (v3.0)', 'cursive', '手づくり', 'てづくりの　もじがならぶ　よるの机', '以真实笔迹重绘的开源日文手写字体，笔画粗细自然，充满手工制作的温度。'),
  zsft(60, '851 麻花 POP', '851 Macaron POP', 'jp', 'ja', 'Handwriting / 手書き', '8:51:22 pm', '作者声明免费商用', '851MkPOP', 'cursive', 'あめあがり', 'あめあがり　ポップな文字　にじむ空', '经典的日系 POP 手写字体，笔画像麻花般卷曲，甜美元气、辨识度极高。'),
  zsft(61, '851 手写杂书体', '851 Tegaki Zatsu', 'jp', 'ja', 'Handwriting / 手書き', '8:51:22 pm', '作者声明免费商用', '851tegakizatsu', 'cursive', '手書き日記', 'てがきの日記　にじむインク　かぜのおと', '比麻花 POP 更随性的日文杂书手写体，字迹潦草可爱，像随手涂写的生活片段。'),
  zsft(220, '鹿仲茉菜的手书', '073 TEGUSE Kanaka', 'jp', 'ja', 'Handwriting / 手書き', '073 Kanaka Font', '作者声明免费商用', '073 TEGUSE  Kanaka Font', 'cursive', '午後の窓', 'ごごのまどに　ゆれる木かげ　てがみ書く', '个人制作的日文细笔手书字体，笔画轻柔纤细，适合日记、信笺与插画配文。', { fontWeight: 500 }),
];

interface EnExtra {
  name: string;
  category: 'Serif' | 'Sans-Serif' | 'Display' | 'Monospace' | 'Script';
  designer: string;
  license: string;
  fallback: 'serif' | 'sans-serif' | 'cursive' | 'monospace';
  poemTitle: string;
  poem: string;
  note: string;
}

const RAW_EN_CREATIVE: EnExtra[] = [
  { name: 'Bungee', category: 'Display', designer: 'David Jonathan Ross', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Neon Avenue', poem: 'Neon letters stack above the rain, and Broadway hums a bright electric refrain.', note: '为城市招牌与竖排文字设计的开源展示字体，字形厚重方正、街头感十足。' },
  { name: 'Bungee Shade', category: 'Display', designer: 'David Jonathan Ross', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Shadow Marquee', poem: 'A shaded marquee doubles every glow, where evening cabs begin their velvet flow.', note: 'Bungee 家族的投影版本，字面自带立体阴影，像霓虹招牌在夜色中发光。' },
  { name: 'Monoton', category: 'Display', designer: 'Vernon Adams', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Movie Palace', poem: 'One shining line repeats the silver screen; the old marquee still keeps the night serene.', note: '以单一等宽线条构成的复古霓虹展示字体，轮廓连续发光，极具影院海报氛围。' },
  { name: 'Lobster', category: 'Display', designer: 'Impallari Type', license: 'SIL OFL 1.1', fallback: 'cursive', poemTitle: 'Beachside Diner', poem: 'Lobster boats return through amber haze; the diner sign still spells out summer days.', note: '经典的粗笔连写展示字体，曲线饱满、复古风情浓郁，适合品牌字标与标题。' },
  { name: 'Shrikhand', category: 'Display', designer: 'Jonny Pinhorn', license: 'SIL OFL 1.1', fallback: 'serif', poemTitle: 'Festival Ink', poem: 'Festival ink and sugar on the street; bold mango color makes the morning sweet.', note: '融合印度街头招牌与厚衬线的开源展示字体，字形浓烈热情、充满节庆感。' },
  { name: 'Bowlby One', category: 'Display', designer: 'Vernon Adams', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Comic Cover', poem: 'A comic cover bursts with summer sound; the hero leaps beyond the panel bound.', note: '圆润厚重的漫画封面风展示字体，字腔饱满、气场十足，适合儿童与娱乐视觉。' },
  { name: 'Lilita One', category: 'Display', designer: 'Juan Montoreano', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Ballpark Scoreboard', poem: 'The scoreboard lifts its numbers into light while popcorn scents the slow September night.', note: '紧凑厚实的运动风展示字体，笔画有力、字面高挑，适合记分牌式标题。' },
  { name: 'Codystar', category: 'Display', designer: 'Neapolitan', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Cinema Light', poem: 'A thousand bulbs outline the picture show; their little stars begin the golden glow.', note: '由小灯泡颗粒构成的复古影院展示字体，笔画闪烁如跑马灯，怀旧而梦幻。' },
  { name: 'Emilys Candy', category: 'Display', designer: 'Neapolitan', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Candy Counter', poem: 'Pink letters float above the candy case, and cherry taffy sets a sweeter pace.', note: '糖果店招牌风格的开源展示字体，笔画圆软带糖霜质感，甜美俏皮。' },
  { name: 'Freckle Face', category: 'Display', designer: 'Astigmatic', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Summer Freckles', poem: 'Sun freckles scatter over every page, like tiny stars across a summer stage.', note: '笔画带雀斑般斑点装饰的创意展示字体，像夏日晒斑一样轻松活泼。' },
  { name: 'Cabin Sketch', category: 'Display', designer: 'Impallari Type', license: 'SIL OFL 1.1', fallback: 'serif', poemTitle: 'Pencil Cabin', poem: 'A pencil cabin stands in crooked ink; its chimney dreams of winter, blue and pink.', note: '铅笔素描质感的开源展示字体，笔画交错如手绘草图，充满随性的创作气息。' },
  { name: 'Mountains of Christmas', category: 'Display', designer: 'Tart Workshop', license: 'Apache-2.0', fallback: 'serif', poemTitle: 'Christmas Ridge', poem: 'Snow gathers soft along the candlelit ridge, where bells write carols on the window ledge.', note: '童话绘本风格的节日展示字体，笔画起伏柔和，像山峦与雪花交织的插画。' },
  { name: 'Rye', category: 'Display', designer: 'Nicole Fally', license: 'SIL OFL 1.1', fallback: 'serif', poemTitle: 'Western Poster', poem: 'A western poster curls beside the door; the dusty road remembers even more.', note: '美国西部木刻招牌风格的开源展示字体，装饰性衬线粗犷、充满荒野气息。' },
  { name: 'Sancreek', category: 'Display', designer: 'Vernon Adams', license: 'SIL OFL 1.1', fallback: 'serif', poemTitle: 'Timber Town', poem: 'Timber town shadows curl through painted vines; the lantern sign in old wood letters shines.', note: '木刻花体装饰展示字体，笔画缠绕如藤蔓雕刻，复古工艺感浓厚。' },
  { name: 'Smokum', category: 'Display', designer: 'Astigmatic', license: 'Apache-2.0', fallback: 'serif', poemTitle: 'Campfire Smoke', poem: 'Campfire smoke bends letters into tune, beneath a warm and lopsided moon.', note: '西部木屋招牌风的粗衬线展示字体，字形歪斜有趣、粗犷质朴。' },
  { name: 'Ultra', category: 'Serif', designer: 'Astigmatic', license: 'Apache-2.0', fallback: 'serif', poemTitle: 'Ultra Bold', poem: 'An ultra-bold horizon fills the page; the heavy dusk becomes a golden stage.', note: '极粗的板衬线展示字体，字面厚重如巨石，适合力量感十足的标题。' },
  { name: 'Vast Shadow', category: 'Serif', designer: 'Nicole Fally', license: 'SIL OFL 1.1', fallback: 'serif', poemTitle: 'Long Shadow', poem: 'A long shadow stretches over desert stone, and evening turns the painted wall to bronze.', note: '带夸张长投影的复古展示衬线体，字形立体，仿佛沙漠黄昏中的木牌。' },
  { name: 'Bigshot One', category: 'Display', designer: 'Gesine Todt', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Studio Lot', poem: 'Studio lights rehearse the closing scene; the credits roll across the silver screen.', note: '厚重有力的好莱坞片头风展示字体，字形宽阔醒目，自带电影落幕感。' },
  { name: 'Knewave', category: 'Display', designer: 'Tyler Finck', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Skate Deck', poem: 'Skate deck graphics ride the city wall; a paint-marked summer answers every call.', note: '手绘刷漆风格的街头展示字体，笔画粗粝随性，像滑板涂鸦一样自由。' },
  { name: 'Modak', category: 'Display', designer: 'Ek Type', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Sweet Festival', poem: 'Sweet festival lights in the evening square; warm sesame songs rise into the air.', note: '印度甜点 Modak 为灵感的圆润展示字体，笔画黏连饱满、欢快甜糯。' },
  { name: 'Sonsie One', category: 'Display', designer: 'Riccardo De Franceschi', license: 'SIL OFL 1.1', fallback: 'serif', poemTitle: 'Carnival Letter', poem: 'Carnival letters bounce from tent to tent; warm sugar colors keep the evening sweet.', note: '曲线夸张的嘉年华风格展示字体，笔画起伏欢乐，充满马戏团气息。' },
  { name: 'Rubik Glitch', category: 'Display', designer: 'NaN, Luke Prowse', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Signal Noise', poem: 'Signal noise flickers through the broadcast haze; a pixel moon distorts its neon phase.', note: 'Rubik 家族的故障艺术版本，字形被信号噪点撕裂，充满数字时代的错位感。' },
  { name: 'Rubik Wet Paint', category: 'Display', designer: 'NaN, Luke Prowse', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Wet Paint', poem: 'Wet paint drips slowly from the studio sign; the sidewalk keeps each accidental line.', note: '未干油漆滴落效果的创意展示字体，笔画垂坠流动、鲜活生动。' },
  { name: 'Rubik Bubbles', category: 'Display', designer: 'NaN, Luke Prowse', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Bubble Machine', poem: 'The bubble machine spins letters into air; they drift like jellyfish beyond the stair.', note: '由泡泡气球构成的 Rubik 创意版本，字形轻盈上浮、充满童趣。' },
  { name: 'Rubik Burned', category: 'Display', designer: 'NaN, Luke Prowse', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Burned Edges', poem: 'Burned edges frame the movie poster glow; the hero rides through embers soft and slow.', note: '笔画边缘烧灼碳化的 Rubik 创意版，像被火苗舔过的海报标题。' },
  { name: 'Rubik Doodle Shadow', category: 'Display', designer: 'NaN, Luke Prowse', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Doodle Shadow', poem: 'A doodle shadow crawls across the page, where sketched-in planets slowly come of age.', note: '涂鸦线条加手绘阴影的 Rubik 创意版，像课本角落里的即兴素描。' },
  { name: 'Rubik Beastly', category: 'Display', designer: 'NaN, Luke Prowse', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Beastly Parade', poem: 'Beastly letters lumber down the lane; the crowd roars back like color after rain.', note: '笔画像野兽毛发般炸开的 Rubik 创意版，张力十足、充满奇幻怪兽气息。' },
  { name: 'Rubik Moonrocks', category: 'Display', designer: 'NaN, Luke Prowse', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Moon Rock Lab', poem: 'Moon rock samples glimmer in their jars; the lab keeps notes on all its silver stars.', note: '月岩表面质感的 Rubik 创意版，字形坑洼粗糙，像太空样本般神秘。' },
  { name: 'Rubik Distressed', category: 'Display', designer: 'NaN, Luke Prowse', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Old Sign', poem: 'An old sign flickers over empty roads; its broken letters bear the weather’s loads.', note: '风化剥落效果的 Rubik 创意版，字形斑驳残缺，像路边废弃的老招牌。' },
  { name: 'Satisfy', category: 'Script', designer: 'Sideshow', license: 'Apache-2.0', fallback: 'cursive', poemTitle: 'Handwritten Line', poem: 'A handwritten line opens summer’s door; the pool light trembles like the night before.', note: '流畅优雅的连笔手写体，笔画滑顺如行书，适合品牌字标与请柬。' },
  { name: 'Amatic SC', category: 'Script', designer: 'Vernon Adams, Ben Nathan, Thomas Jockin', license: 'SIL OFL 1.1', fallback: 'cursive', poemTitle: 'Tall Letter', poem: 'Tall letters walk like reeds along the shore; the tide keeps time behind them evermore.', note: '细长窄体的手绘展示字体，笔画如芦苇般修长，清新质朴、极适合小标题。' },
  { name: 'Permanent Marker', category: 'Script', designer: 'Font Diner', license: 'Apache-2.0', fallback: 'cursive', poemTitle: 'Marker Note', poem: 'A marker note curls softly on the glass, where morning coffee warms the winter class.', note: '马克笔书写风格的粗手写体，笔画浓郁醒目，像随手写在玻璃上的便签。' },
  { name: 'Shadows Into Light', category: 'Script', designer: 'Kimberly Geswein', license: 'SIL OFL 1.1', fallback: 'cursive', poemTitle: 'Evening Notebook', poem: 'The evening notebook fills with falling light; each penciled word becomes a paper kite.', note: '纤细的日常圆珠笔手写体，字迹清秀温柔，像黄昏笔记本上的私语。' },
  { name: 'Meow Script', category: 'Script', designer: 'Robert Leuschke', license: 'SIL OFL 1.1', fallback: 'cursive', poemTitle: 'Cat Cafe', poem: 'The cat cafe sign curls like a tail; warm milk and cinnamon drift through the pale.', note: '猫尾般卷曲的手写连笔体，笔画灵动柔软，可爱而不失优雅。' },
  { name: 'Grape Nuts', category: 'Script', designer: 'Robert Leuschke', license: 'SIL OFL 1.1', fallback: 'cursive', poemTitle: 'Grape Harvest', poem: 'Grape harvest baskets wait beside the press; the vineyard writes its sweetest autumn dress.', note: '带葡萄藤蔓趣味的手写体，笔画摇曳生姿，适合酒标与田园风设计。' },
  { name: 'Bonbon', category: 'Script', designer: 'Cyreal', license: 'SIL OFL 1.1', fallback: 'cursive', poemTitle: 'Sweet Letter', poem: 'A bonbon box holds letters tied with string; the ribbon loosens into evening’s spring.', note: '糖果般甜美的圆润手写体，笔画轻盈卷曲，充满少女心与礼物感。' },
  { name: 'Monsieur La Doulaise', category: 'Script', designer: 'Sudtipos', license: 'SIL OFL 1.1', fallback: 'cursive', poemTitle: 'Old Theatre', poem: 'The old theatre curtain lifts in gold; an ornate title tells its tale of old.', note: '华丽繁复的古典花体书法，笔画装饰细腻，宛如旧剧院的烫金请柬。' },
  { name: 'Henny Penny', category: 'Display', designer: 'Brownfox', license: 'SIL OFL 1.1', fallback: 'serif', poemTitle: 'Farmyard Rhyme', poem: 'A farmyard rhyme goes pecking through the wheat; the morning barnyard taps its tiny feet.', note: '童话绘本风格的装饰展示字体，笔画歪斜可爱，像农场故事书的插图标题。' },
  { name: 'Sedgwick Ave Display', category: 'Script', designer: 'Pedro Vergani, Kevin Burke', license: 'SIL OFL 1.1', fallback: 'cursive', poemTitle: 'Street Script', poem: 'Street script rolls out along the subway wall; the summer train keeps answering every call.', note: '涂鸦文化出身的手写展示字体，笔势奔放流畅，充满城市街头的节奏。' },
  { name: 'Mystery Quest', category: 'Display', designer: 'Sideshow', license: 'SIL OFL 1.1', fallback: 'serif', poemTitle: 'Dungeon Map', poem: 'A dungeon map unfolds across the table; the torchlight keeps its flickering fable.', note: '奇幻冒险风格的装饰展示字体，笔画带魔法书般的神秘趣味。' },
  { name: 'Barrio', category: 'Display', designer: 'Omnibus-Type', license: 'SIL OFL 1.1', fallback: 'sans-serif', poemTitle: 'Barrio Morning', poem: 'Barrio morning wakes with painted walls; the market sings where every window calls.', note: '拉美街区手绘招牌风的开源展示字体，笔画朴拙温暖、充满生活气息。' },
];

export const ENGLISH_CREATIVE_ADDITIONS: ExtraEntry[] = RAW_EN_CREATIVE.map((font) => ({
  lang: 'en',
  script: 'en',
  name: font.name,
  category: font.category,
  designer: font.designer,
  license: font.license,
  isOpenSource: !/作者声明|免费商用/.test(font.license),
  fontFamily: font.name,
  fontWeight: 400,
  fallbackStack: font.fallback,
  cssUrl: gfCss(font.name),
  downloadUrl: gfPage(font.name),
  downloadSource: 'Google Fonts',
  poem: font.poem,
  poemTitle: font.poemTitle,
  note: font.note,
}));
