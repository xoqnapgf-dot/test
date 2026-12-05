import { YULU_RAW } from "./yuluRaw";

export type PenKind = "red" | "blue" | "dual" | "ink";

export interface MaoAnnotation {
  pen: PenKind;
  penLabel: string;
  markSymbol: string;
  datePlace: string;
  text: string;
  relatedChapterId: string;
  relatedChapterLabel: string;
}

export interface YuluThemeGroup {
  id: string;
  label: string;
  shortLabel: string;
  rangeDesc: string;
  entryIds: number[];
}

export const YULU_THEMES: YuluThemeGroup[] = [
  {
    id: "manifesto",
    label: "卷一 · 破题与檄辞",
    shortLabel: "破题檄辞",
    rangeDesc: "第 1—7、99 条",
    entryIds: [1, 2, 3, 4, 5, 6, 7, 99],
  },
  {
    id: "ontology",
    label: "卷二 · 物理实在与感受质",
    shortLabel: "实在与意识",
    rangeDesc: "第 8—22、32—35 条",
    entryIds: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 32, 33, 34, 35],
  },
  {
    id: "sovereignty",
    label: "卷三 · 自我所有、契约与效用",
    shortLabel: "主权与契约",
    rangeDesc: "第 23—28、56—60、92—95 条",
    entryIds: [23, 24, 25, 26, 27, 28, 56, 57, 58, 59, 60, 92, 93, 94, 95],
  },
  {
    id: "property",
    label: "卷四 · 产权、互助与风险池",
    shortLabel: "产权与互助",
    rangeDesc: "第 36—42、51—55 条",
    entryIds: [36, 37, 38, 39, 40, 41, 42, 51, 52, 53, 54, 55],
  },
  {
    id: "law",
    label: "卷五 · 征敛、民主与法理批判",
    shortLabel: "民主与法理",
    rangeDesc: "第 43—50、70—82 条",
    entryIds: [43, 44, 45, 46, 47, 48, 49, 50, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82],
  },
  {
    id: "clergy",
    label: "卷六 · 御用文人、红色资本与言禁",
    shortLabel: "文人与言禁",
    rangeDesc: "第 61—69、88—91 条",
    entryIds: [61, 62, 63, 64, 65, 66, 67, 68, 69, 88, 89, 90, 91],
  },
  {
    id: "border",
    label: "卷七 · 边界牧场、家国与硅片资本",
    shortLabel: "边界与资本",
    rangeDesc: "第 29—31、83—87、96—98 条",
    entryIds: [29, 30, 31, 83, 84, 85, 86, 87, 96, 97, 98],
  },
];

export const MAO_ANNOTATIONS: Record<number, MaoAnnotation> = {
  1: {
    pen: "blue",
    penLabel: "蓝杠眉批",
    markSymbol: "×",
    datePlace: "一九四五年十一月十八日夜 · 延安柳树店",
    text: "开篇就是个急性子！天下哪有不挨边的绝对？吃饭还要嚼碎，走路还要踩地。形而上学，书生气十足。然其火气甚旺，姑往下看。",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  5: {
    pen: "dual",
    penLabel: "朱蓝交批",
    markSymbol: "◎／",
    datePlace: "一九四五年十一月十八日夜 · 延安柳树店",
    text: "哈哈，把马克思胡子剃下来贴自己下巴上了！造句全偷《共产党宣言》，胆大包天。又及：此处骂“家庭”是恶魔，后头第八十六条又夸“家庭”是人类唯一方舟，前头打后头的嘴巴，可见不是圣人，是个被衙门气昏了的才子。",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  7: {
    pen: "red",
    penLabel: "朱笔旁圈",
    markSymbol: "○○",
    datePlace: "一九四五年十一月十八日夜 · 延安柳树店",
    text: "我己卯年讲“造反有理”，他讲“抗法有理”。口气像个湖南骡子。只是打天下时念这一句痛快，坐了天下还敢不敢叫老百姓念这一句？存疑，自省。",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  8: {
    pen: "red",
    penLabel: "朱笔密圈",
    markSymbol: "○○○",
    datePlace: "一九四五年十一月十九日凌晨 · 延安柳树店",
    text: "彻底唯物！比教条先生背的苏联教科书干净得多。心不离脑，市不离人，踢球而后有球赛，非球赛赶着人踢球。王船山所谓“天下惟器而已矣”，此人用洋格致话讲透了。",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  13: {
    pen: "red",
    penLabel: "朱笔重圈",
    markSymbol: "◎◎",
    datePlace: "一九四五年十一月十九日 · 延安柳树店",
    text: "“墙先于砖块而存在”——妙喻！丁巳年我在长沙一师批泡尔生书，曾写“事固先有个人而后有团体，团体无意思，其有意思仍系集合个人之意思也”。廿八年打仗，几乎把这话忘干净了。砌墙本为挡风，若墙反过来吃砖，这墙迟早要塌。",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  14: {
    pen: "dual",
    penLabel: "朱蓝交批",
    markSymbol: "◎／",
    datePlace: "一九四七年十二月廿六日再阅 · 米脂杨家沟",
    text: "说阶级全系幻觉，偏了——佃户交七成租子，肚子饿得咕咕叫，几千万个肚子一起叫，就是阶级。但他说“阶级没有脑壳，替阶级拿主意的是官僚”，戳到肺管子！葭县把中农吊起来打，打人的不是“贫雇农阶级”，是二流子假借名目。成分簿不可入档传代，切记！",
    relatedChapterId: "ch2",
    relatedChapterLabel: "第二章 · 红契、白灰与马青天",
  },
  18: {
    pen: "red",
    penLabel: "朱笔连圈",
    markSymbol: "○○",
    datePlace: "一九四五年十一月十九日 · 延安柳树店",
    text: "“感受质”三字新鲜。牙痛只有自己晓得痛，旁人替不得，中央政治局作个决议也替不得。这一条是全书铁门槛，跨不过去。",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  23: {
    pen: "dual",
    penLabel: "朱蓝交批",
    markSymbol: "○／",
    datePlace: "一九四五年十一月二十日 · 延安柳树店",
    text: "读此忽忆民国八年长沙南阳街赵五贞女士，花轿里一把剃刀抹了脖子。她死时何曾有人按她的手？三面铁网逼的！此人只见刀子，不见铁网。然身子归自己管，不归族长、保长、委员长管，将来亦不归支部书记管，此理不谬。",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  25: {
    pen: "red",
    penLabel: "朱笔眉批",
    markSymbol: "◎",
    datePlace: "一九四六年一月重阅 · 延安王家坪",
    text: "把卢梭的底裤扒下来了。“没有退出机制而谈同意，是对同意的歪曲”——办变工队、合作社，第一条就要写明准许退社！不准退的，一概是抓壮丁。",
    relatedChapterId: "ch2",
    relatedChapterLabel: "第二章 · 红契、白灰与马青天",
  },
  27: {
    pen: "red",
    penLabel: "朱笔重杠",
    markSymbol: "══",
    datePlace: "一九五三年十月一日夜补批 · 北京丰泽园",
    text: "负十加六加六等于正二！计划委的算盘珠子响了一整夜，算的就是这道假算术。陈云同志是老实人，晓得那是炸药；换个不老实的来拨这把算盘，一拨就要死人。",
    relatedChapterId: "ch3",
    relatedChapterLabel: "第三章 · 两担炸药与三头狼",
  },
  28: {
    pen: "red",
    penLabel: "朱笔密圈",
    markSymbol: "◎◎",
    datePlace: "一九五三年十月二日 · 北京丰泽园",
    text: "“由谁来裁决最大多数人的最大幸福？掌握权力的人。”——诛心之论！今日拿“工业化”收农民的余粮，明日就能拿“大局”收农民的口粮、锅铁、铺盖。此口断不可开。",
    relatedChapterId: "ch3",
    relatedChapterLabel: "第三章 · 两担炸药与三头狼",
  },
  32: {
    pen: "ink",
    penLabel: "晚年墨批",
    markSymbol: "▲",
    datePlace: "一九七五年十月重展 · 北京菊香书屋",
    text: "少时喜言大本大源，壮岁喜言必然规律。活到八十二岁，眼睛花了，方知此条救我最多，亦救中国最多。天下事哪有一条笔直铁轨？留三分不知，留七分余地，后人自有后人福。",
    relatedChapterId: "ch6",
    relatedChapterLabel: "第六章 · 菊香书屋的柿子",
  },
  36: {
    pen: "dual",
    penLabel: "朱蓝交批",
    markSymbol: "◎／",
    datePlace: "一九四七年十二月 · 米脂杨家沟",
    text: "前半截胡扯——中国地主的田几家是“首次占用”开荒来的？多是官府圈赏、重利盘剥！后半截是真话：分了田若不给真地契，不准买卖典租，农民名义上翻了身，实则换了个大东家。发《永业田契》，正为此条。",
    relatedChapterId: "ch2",
    relatedChapterLabel: "第二章 · 红契、白灰与马青天",
  },
  37: {
    pen: "red",
    penLabel: "朱笔旁注",
    markSymbol: "○",
    datePlace: "一九六一年春补记 · 杭州汪庄",
    text: "奇文！“地磁轨道”是天上，“人工渔场浮标”是海里。今年舟山、温州渔民合伙围海养大黄鱼、海带，插竹标立公契，竟与此条暗合。可见老百姓比法学教授聪明。",
    relatedChapterId: "ch5",
    relatedChapterLabel: "第五章 · 沙中火、永嘉契与庐山莲子",
  },
  38: {
    pen: "red",
    penLabel: "朱笔三角",
    markSymbol: "△",
    datePlace: "一九五九年八月 · 庐山美庐",
    text: "好！他自己也承认遇上卡脖子的灭顶之灾，要搞“最彻底的、联合的防卫性暴力”！洋人手里有原子弹，悬在六万万人头顶，比霸占空气还凶。拿这一条堵那些反对搞罗布泊响雷的书生，一堵一个准。",
    relatedChapterId: "ch5",
    relatedChapterLabel: "第五章 · 沙中火、永嘉契与庐山莲子",
  },
  42: {
    pen: "blue",
    penLabel: "蓝笔长批",
    markSymbol: "××",
    datePlace: "一九六一年七月 · 南昌",
    text: "冷血阔少爷话！余江县农民肚里长血吸虫，大得像水鼓，一文钱没有，照你这“消极权利”，活该烂死在田埂上？不绑医生是对的，花公家关税贴补乡社合作医馆、赤脚郎中结伙行医，有什么罪？尽信书则不如无书！",
    relatedChapterId: "ch5",
    relatedChapterLabel: "第五章 · 沙中火、永嘉契与庐山莲子",
  },
  45: {
    pen: "blue",
    penLabel: "蓝笔狠杠",
    markSymbol: "××",
    datePlace: "一九四五年十一月二十日 · 延安柳树店（五九年庐山加朱圈）",
    text: "【蓝笔】放他娘的洋屁！东条英机打进卢沟桥，胡宗南堵在宜川，不征兵拿你的嘴皮子挡山炮？【朱笔补】仗打完了十年，彭老总说乡下后生愿进厂不愿扛枪，强拉果然生怨。改募志愿精兵，加饷银、立抚恤契，善！",
    relatedChapterId: "ch5",
    relatedChapterLabel: "第五章 · 沙中火、永嘉契与庐山莲子",
  },
  48: {
    pen: "red",
    penLabel: "朱笔三圈",
    markSymbol: "◎◎◎",
    datePlace: "一九四五年十一月二十日 · 延安柳树店",
    text: "三头狼和一只羊！今年七月黄任之在杨家岭问我“其兴也勃焉，其亡也忽焉”，我答他“民主”二字，颇自得。今夜读此，背脊发凉！光有举手投票，五十一个人照样能把四十九个人剥皮下锅，还人人觉得自己干净。民主上头，还得有几根谁也不准动的铁柱子！",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  51: {
    pen: "red",
    penLabel: "朱笔密圈",
    markSymbol: "○○○",
    datePlace: "一九四六年三月与梁漱溟谈后批 · 延安王家坪",
    text: "乡里人讲“脸面”，商人讲“字号”，此人叫“社会资本”。失信一次，十里八乡没人借他犁头，比县太爷打二十板子管用得多。",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  52: {
    pen: "red",
    penLabel: "朱笔满圈",
    markSymbol: "◎◎◎",
    datePlace: "一九五一年七月廿二日 · 北京丰泽园",
    text: "全书最能当饭吃的一条！克鲁泡特金只讲互助，没讲算账；此人把互助算成了“风险池”与“保险”。山西长治、浙江永嘉都可照此试办：自愿投谷入池，遇灾按契赔付，账目贴在祠堂墙上，来去自由。比苏联集体农庄高明十倍！",
    relatedChapterId: "ch3",
    relatedChapterLabel: "第三章 · 两担炸药与三头狼",
  },
  55: {
    pen: "red",
    penLabel: "朱笔双圈",
    markSymbol: "◎◎",
    datePlace: "一九五一年七月 · 北京丰泽园",
    text: "两句话抵一部大书！光有契约是冷衙门，光有情分是烂泥塘。可书之座右。",
    relatedChapterId: "ch3",
    relatedChapterLabel: "第三章 · 两担炸药与三头狼",
  },
  62: {
    pen: "dual",
    penLabel: "朱蓝交批",
    markSymbol: "◎×",
    datePlace: "一九五七年七月十九日雨夜 · 青岛迎宾馆",
    text: "“黑色轿车”、“智库”、“网络舆论场”——好家伙，吉姆轿车已停在长安街上了！我初读此条大快，恨不得把吃皇粮说空话的大教授揪出来晒太阳；今夜听伯达、康生撺掇，猛然惊醒：揪人又是动拳头！留此蓝叉，戒我自己莫发脾气。",
    relatedChapterId: "ch4",
    relatedChapterLabel: "第四章 · 灰皮书与断皇粮",
  },
  64: {
    pen: "red",
    penLabel: "朱笔透纸",
    markSymbol: "！！！",
    datePlace: "一九四五年十一月廿一日四更 · 延安柳树店",
    text: "起首一句学我民国十四年《中国社会各阶级的分析》！中间忽冒出“依靠特权垄断发财的红色资本家”、“体制内”、“教育人民感恩”！读至此，手冷如冰，烟卷烧指而不觉。红色而称资本家，且靠特权垄断——莫非我们打倒了孔宋，自家儿孙又成了新孔宋？！此页折角，至死勿忘！",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  65: {
    pen: "red",
    penLabel: "朱笔旁批",
    markSymbol: "○○",
    datePlace: "一九五三年十月 · 北京丰泽园",
    text: "滥发纸票子就是偷老百姓枕头底下的钱！金圆券如此，将来人民币若乱印，亦复如此。告陈云、南汉宸：发钞必锚定纱布粮银，谁写文章劝我多印票子“繁荣经济”，先把他自己的薪水换成白纸！",
    relatedChapterId: "ch3",
    relatedChapterLabel: "第三章 · 两担炸药与三头狼",
  },
  67: {
    pen: "red",
    penLabel: "朱笔重圈",
    markSymbol: "◎◎",
    datePlace: "一九四五年十一月廿一日 · 延安柳树店",
    text: "“从胜利走向胜利”、“历史虚无主义”——活脱脱是我们党报社论最爱犯的腔调！乔木看后脸红至耳根。今后《解放日报》谁敢写“从胜利走向胜利”，罚他去南泥湾挑十担粪。",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  71: {
    pen: "red",
    penLabel: "朱笔旁圈",
    markSymbol: "○○",
    datePlace: "一九四六年八月六日与斯特朗谈后记 · 延安杨家岭",
    text: "“纸老虎”三字妙绝！今日借来送给蒋委员长和原子弹，斯特朗女士大笑。但须记住，人家原话骂的是脱离人心的官法与衙门——将来我们的衙门若只靠公章吓人，也是一只纸老虎，一阵雨就淋塌了。",
    relatedChapterId: "ch1",
    relatedChapterLabel: "第一章 · 柳树店的冷汗",
  },
  77: {
    pen: "red",
    penLabel: "朱笔连圈",
    markSymbol: "○○",
    datePlace: "一九四八年二月 · 米脂杨家沟",
    text: "拿给谢老和马锡五看。陇东老百姓找马专员在树底下评理，不搬六法全书，也不搬苏联法典，靠的就是习惯、公道与契约。杀人放火归国法，田土婚债归乡评公断，省掉十万个吃干饭的刀笔吏！",
    relatedChapterId: "ch2",
    relatedChapterLabel: "第二章 · 红契、白灰与马青天",
  },
  82: {
    pen: "red",
    penLabel: "朱笔重杠",
    markSymbol: "══",
    datePlace: "一九五四年六月议宪时批 · 北京",
    text: "“法定犯”一段极精！卖两筐鸡蛋没盖章也叫犯法，挑一担盐过县界也叫犯法，那天下遍地是罪人，真强盗反倒不害臊了。部委不准自立罚则，立一条砍一条！",
    relatedChapterId: "ch4",
    relatedChapterLabel: "第四章 · 灰皮书与断皇粮",
  },
  83: {
    pen: "red",
    penLabel: "朱笔重圈",
    markSymbol: "◎◎",
    datePlace: "一九五三年十月、一九六二年五月两批",
    text: "“边界是工人的监狱”！国界一时撤不得，若在一国之内也拿户口本、粮票画一道道墙，把种田的锁在土里不准进城做工，那比封建地主还狠！宝安罗湖桥亦放开试试，人往高处走，锁不住，越锁越穷，越放越旺。",
    relatedChapterId: "ch5",
    relatedChapterLabel: "第五章 · 沙中火、永嘉契与庐山莲子",
  },
  88: {
    pen: "red",
    penLabel: "朱笔三圈",
    markSymbol: "◎◎◎",
    datePlace: "一九五七年七月二十日 · 青岛迎宾馆",
    text: "定盘星！骂娘不死人，封嘴才死国。储安平骂“党天下”，林希翎骂衙门，没动一刀一枪，抓他们干什么？一抓，我就坐实了第八十九条：“承认他的思想比我们强大，要动枪炮对付”！我不上这个当！",
    relatedChapterId: "ch4",
    relatedChapterLabel: "第四章 · 灰皮书与断皇粮",
  },
  90: {
    pen: "red",
    penLabel: "朱笔满圈",
    markSymbol: "◎◎◎",
    datePlace: "一九五六年十一月匈牙利事起后批 · 北京",
    text: "布达佩斯街头的炮声，全应在这一条上！拉科西把杂音全掐死了，看着铁桶江山，一夜之间塌成瓦砾。让人讲话，天塌不下来；不让人讲话，总有一天要塌下来。已嘱乔木照原册排印十万本，发给全国吵架去！",
    relatedChapterId: "ch4",
    relatedChapterLabel: "第四章 · 灰皮书与断皇粮",
  },
  96: {
    pen: "dual",
    penLabel: "朱蓝交批",
    markSymbol: "◎／",
    datePlace: "一九四五年十一月批、一九五八年八月补",
    text: "【蓝笔】抓到小辫子了！第十四条骂我们把阶级当活人，这里自己把“资本”吹成有意志的活菩萨，自己打自己！【朱笔】唯“从青铜到钢铁，从蒸汽到矽（硅）片”十二字奇绝！乔木查《辞海》，矽即沙石中非金属。五八年秋见林兰英、王守武拉出单晶硅棒，亮如秋水，沙子真能变黄金！",
    relatedChapterId: "ch5",
    relatedChapterLabel: "第五章 · 沙中火、永嘉契与庐山莲子",
  },
  98: {
    pen: "red",
    penLabel: "朱笔双圈",
    markSymbol: "◎◎",
    datePlace: "一九五七年八月 · 《丁酉约法》定稿夜",
    text: "骂得好！“在市场的炮火中抢山头，不在权力的餐桌下捡骨头”——有骨气！抄送荣毅仁、卢作孚、吴蕴初诸先生，并贴到各工业部大门上：国营厂子断补贴，私营厂子禁特权，骡子是马，拉出去遛！",
    relatedChapterId: "ch4",
    relatedChapterLabel: "第四章 · 灰皮书与断皇粮",
  },
  99: {
    pen: "ink",
    penLabel: "绝笔墨批",
    markSymbol: "■",
    datePlace: "一九七六年立春 · 北京菊香书屋（封底毛笔手迹）",
    text: "无名小友：与尔吵架三十年，尔赢四分，吾赢四分，余下二分留与后生。尔所恨之高墙，吾未敢砌；吾所忧之饿殍，幸未复见。吾死之后，骨灰投湘江喂鱼，不修庙，不挂像。此册交北京图书馆，任人翻骂可也。润之绝笔。",
    relatedChapterId: "ch6",
    relatedChapterLabel: "第六章 · 菊香书屋的柿子",
  },
};

export interface EnrichedYuluEntry {
  id: number;
  text: string;
  themeId: string;
  themeLabel: string;
  annotation?: MaoAnnotation;
}

const entryToTheme = new Map<number, { id: string; label: string }>();
for (const group of YULU_THEMES) {
  for (const eid of group.entryIds) {
    entryToTheme.set(eid, { id: group.id, label: group.shortLabel });
  }
}

export const YULU_ENTRIES: EnrichedYuluEntry[] = YULU_RAW.map((raw) => {
  const t = entryToTheme.get(raw.id) ?? { id: "ontology", label: "原典" };
  return {
    id: raw.id,
    text: raw.text,
    themeId: t.id,
    themeLabel: t.label,
    annotation: MAO_ANNOTATIONS[raw.id],
  };
});

export const YULU_MAP = new Map<number, EnrichedYuluEntry>(
  YULU_ENTRIES.map((e) => [e.id, e])
);
