import type { CharacterDossier, RelationshipEdge } from '../types/archive';

export const CHARACTERS: CharacterDossier[] = [
  // ================= 核心原案成员（10档） =================
  {
    id: 'xuzhimo',
    fileNo: '甲字·〇〇壹',
    name: '徐志摩',
    birthDeath: '1897.01.15 — 1931.11.19',
    ageInMay1919: '22周岁',
    courtesyAndAliases: '谱名章垿 · 初字槱森 · 昵称“志摩”“志摩哥”“小摩摩”',
    stageCode: 'MC 云中鹤 / 槱森',
    roleTitle: '北京地下嘻哈领军者 · 街头诗人 · 留英/赴美说唱创作者',
    group: 'core',
    hasRevision: true,
    riskLevel: '甲等通缉',
    sealText: '通缉',
    sealStyle: 'vermilion',
    portrait: './images/portrait-xuzhimo.jpg',
    portraitAspect: 'landscape',
    portraitPosition: '50% 18%',
    oneLiner: '清瘦戴镜、穿中山装的浪漫派狂生，能用中英双语隔句四押掀翻地下城，也会在熬夜后忘穿外裤或因恐高腿软。',
    appearance: '身形清瘦，戴细金属框圆眼镜，常着剪裁合体的深色中山装，静坐时尽显文雅书生气质；一旦上台或饮酒作诗便狂放不羁。患有较重的眩晕症与恐高症，常有未戴头盔飙摩托、通宵写词熬红眼、仓促出门忘穿长裤等狼狈细节。',
    hiphopAndSkills: [
      '中英文混合说唱与自由式（Freestyle）',
      '高密度文字游戏与“隔句四押”',
      '节拍口技（Beatbox）、假声刷碟与倒带',
      '流利英语，擅长骑摩托与驾驶赛车',
      '非致命战术装备：远程电击枪、麻醉针管、催泪弹、烟雾弹、闪光弹及基础枪械'
    ],
    personality: '崇尚自由与丰盈的生命热忱，极重情义与兄弟义气；内心常在灵感焦虑、自我审视与现实低潮中反复拉扯，但坚信“生于黑暗仍追随光明”，企图以诗歌与节拍唤醒沉睡的民众。',
    keyIncidents: [
      { label: '1910 大学堂初战', detail: '年少时在京师大学堂挑战秘密潜返的梁启超，被京剧腔说唱全面压制，自此打磨韵律基本功。' },
      { label: '1917 剑桥跨年', detail: '短期赴英借读期间于黄昏校园醉酒撞倒林徽音，跨年夜在剑桥完成首场海外双语说唱演出。' },
      { label: '1918 地下城对决', detail: '与周树人（鲁迅）展开高强度Battle，遭遇对方中途掏枪，事后方知其为掩护撤离的空弹匣警报。' },
      { label: '1919 劫狱突击', detail: '闻一多被捕后，持闪光弹与远程电击枪随梅贻琦突入看守所，完成正面营救。' }
    ],
    revisionNote: {
      type: '重大纠偏',
      original: '称“亦名徐槱森”，1917年6月赴英、1918年底赴美，与胡适为同龄发小。',
      historical: '谱名章垿，“槱森”系初字；真实留学顺序为1918年8月赴美（克拉克大学）、1920年9月赴英（1921年入剑桥国王学院）；胡适长其6岁。',
      updated: '厘清谱名与初字；保留原案1917年6月7日（恰逢张勋率辫子军北上）作为“避乱短期赴英借读”，衔接1918年赴美主线，并修正与胡适的年龄辈分。'
    },
    marginNote: {
      author: '胡适',
      text: '恐高症这事儿别写太细，不然他坐飞机过海又要攥着扶手念《康桥》草稿了。'
    },
    relatedIds: ['meiyiqi', 'hushi', 'linhuiyin', 'zhoushuren', 'liangqichao', 'liyaotang', 'wenyiduo', 'luxiaoman', 'zhaoyuanren', 'meilanfang'],
    graphPos: { x: 460, y: 245 }
  },
  {
    id: 'meiyiqi',
    fileNo: '甲字·〇〇贰',
    name: '梅贻琦',
    birthDeath: '1889.12.29 — 1962',
    ageInMay1919: '29周岁',
    courtesyAndAliases: '字月涵 · 圈内尊称“前辈”“梅哥”“梅兄”',
    stageCode: '月涵 / 守夜人',
    roleTitle: '五道口地下基地总统筹 · 清华物理教员 · 实战格斗核心',
    group: 'core',
    hasRevision: true,
    riskLevel: '甲等通缉',
    sealText: '首脑',
    sealStyle: 'vermilion',
    portrait: './images/portrait-meiyiqi.jpg',
    portraitAspect: 'landscape',
    portraitPosition: '50% 18%',
    oneLiner: '长衫围巾、端茶坐镇的温润清华学者，却是地下50米避难所的定海神针——既会算弹道与声学，也能一记泰拳肘击放倒宪兵。',
    appearance: '常穿深色长衫、颈披流苏毛呢围巾、戴圆框玳瑁眼镜，举止沉稳克制、镇定自若；即便在警笛逼近的地下避难所里，也习惯端坐木桌旁慢条斯理地斟茶布阵。',
    hiphopAndSkills: [
      '地下组织统筹、人员转移与临场战术指挥',
      '稳健低沉的叙事型说唱与音乐表达（善用物理声学改造地下室混响）',
      '曾在暹罗（泰国）与巴西游历习得古泰拳、拳击与近身缠斗术',
      '精准投掷烟雾弹与断后撤离能力'
    ],
    personality: '稳重谨慎、顾全大局，极度重视保护同伴与保存火种，反对无谓的鲁莽冒险与突破道德底线的黑市交易；但在关键危机面前果断刚硬，对军阀统治与社会黑暗有清醒透彻的批判。',
    keyIncidents: [
      { label: '1916 串串香结缘', detail: '于五道口串串香小店结识徐志摩，看中其感染力，共同筹建地下避难所。' },
      { label: '1917 改建避难所', detail: '紫禁城遭空袭后，运用工程与物理知识将清末废弃地下火药库加固为50米深防空基地。' },
      { label: '1919 城墙夜涂与禁花风波', detail: '陪少年溥仪与胡适夜涂天安门红墙以疏导其苦闷，却在发现溥仪于御花园偷种罂粟后严厉训诫并连夜铲除大半。' },
      { label: '1919 五七奔走与劫狱', detail: '白天出席欧美同学会大会代表学界赴使馆交涉，夜晚统筹看守所劫狱行动、亲自投烟雾弹断后。' }
    ],
    revisionNote: {
      type: '补充深化',
      original: '仅描述为组织者，在泰国与巴西练过格斗与拳击，未交代其清华背景及对黑市毒品的态度。',
      historical: '1914年自美国伍斯特理工学院归国，1915年任教清华学校（授数学与物理）；1919年5月7日确在欧美同学会被推举为赴使馆陈述代表。',
      updated: '补入清华物理教员与工程背景（使改造50米地下基地与声学系统顺理成章），并立为团队的“道德底线守门人”，在黑市换军火与御花园禁花事件中与胡适、溥仪形成戏剧张力。'
    },
    marginNote: {
      author: '徐志摩',
      text: '千万别被梅哥喝茶时的斯文样骗了——他摘眼镜的那一秒，说明有人要躺下了。'
    },
    relatedIds: ['xuzhimo', 'puyi', 'hushi', 'liyaotang', 'caiyuanpei', 'zhuziqing', 'wenyiduo', 'zangjiang'],
    graphPos: { x: 270, y: 210 }
  },
  {
    id: 'liyaotang',
    fileNo: '甲字·〇〇叁',
    name: '李尧棠',
    originalDraftName: '原案误称“巴金”',
    birthDeath: '1904.11.25 — 2005.10.17',
    ageInMay1919: '14周岁（年内满15）',
    courtesyAndAliases: '字芾甘（取自《诗经》“蔽芾甘棠”）· 昵称“小李师傅”“阿甘”',
    stageCode: 'DJ 甘棠 / 04-WIRE',
    roleTitle: '天才少年电讯黑客 · 地下演出主持人 · 后勤与断电支援',
    group: 'core',
    hasRevision: true,
    riskLevel: '乙等监控',
    sealText: '纠偏',
    sealStyle: 'cobalt',
    oneLiner: '原案误作“巴金哥”的14岁川籍少年，平时嘻嘻哈哈骑自行车满街跑腿，一碰上电脑与警厅监控电眼就冷静得像台精密仪器。',
    appearance: '身量尚未完全长开的清秀少年，说话带点轻快四川口音，衣兜里常年塞着螺丝刀、绝缘胶布、检票印章与几卷铜丝；骑着一辆改装过的二八大杠自行车穿梭于五道口与北大红楼之间。',
    hiphopAndSkills: [
      '精通电脑、无线电台与电子监控系统入侵（可瘫痪街道及监狱大门摄像头）',
      '地下演唱会控场主持人（MC Host）与设备调试、音响排障',
      '通风报信、检票、物资搬运、送医及自行车胡同穿行接送'
    ],
    personality: '平日嘻嘻哈哈、显得有些滑稽忙乱，常因年纪最小被众人逗趣；一旦进入关键技术环节便全神贯注、毫不含糊。骨子里带着强烈的反封建理想与兄弟情谊，愿为共同梦想奔走。',
    keyIncidents: [
      { label: '1917 跨洋联络', detail: '通过地下短波电台联络身在欧洲的梁思成，安排其赴机场接应徐志摩。' },
      { label: '1918 飞踹周树人', detail: '地下城对决中见周树人突然掏枪对准徐志摩，毫不犹豫冲上去将其踹飞，闹出经典误会。' },
      { label: '1919 瘫痪警厅电眼', detail: '营救闻一多当夜，仅用四分钟便接入看守所外网、切断大门与两条主街全部监控摄像头。' }
    ],
    revisionNote: {
      type: '重大纠偏',
      original: '直称“巴金”，并称“巴金哥”“老哥”。',
      historical: '1904年11月25日生于成都，原名李尧棠，字芾甘；1921年4月方以“芾甘”发表首文，1923年离川。笔名“巴金”启用于1928年8月（《灭亡》），“巴”取自客死法国的同学巴恩波（非巴枯宁），“金”取自克鲁泡特金。',
      updated: '正式更名为“李尧棠（字芾甘）”，取消“巴金哥/老哥”称谓，改称“小李师傅 / 阿甘”，设定为早年离家北上的架空少年黑客，并在卷末留注“1928年旅法方定笔名巴金”。'
    },
    marginNote: {
      author: '周树人',
      text: '这孩子修电报的手艺极好，就是踹人之前从不先问一句。'
    },
    relatedIds: ['xuzhimo', 'meiyiqi', 'liangsicheng', 'zhoushuren', 'zhuziqing'],
    graphPos: { x: 355, y: 375 }
  },
  {
    id: 'hushi',
    fileNo: '甲字·〇〇肆',
    name: '胡适',
    birthDeath: '1891.12.17 — 1962.02.24',
    ageInMay1919: '27周岁',
    courtesyAndAliases: '原名嗣穈 · 学名洪骍 · 字适之 · 昵称“小适适”“瓷”',
    stageCode: '适之 / 涂鸦骑士',
    roleTitle: '北大新派教授 · 街头涂鸦与摩托飙车手 · 黑市联络人',
    group: 'core',
    hasRevision: true,
    riskLevel: '甲等通缉',
    sealText: '要犯',
    sealStyle: 'vermilion',
    portrait: './images/portrait-hushi.jpg',
    portraitAspect: 'portrait',
    portraitPosition: '50% 28%',
    oneLiner: '白天在北大讲台鼓吹白话文，夜里斜挎装满喷漆罐的黑帆布包、挂着黄铜风镜偷骑摩托狂飙的狂放学长。',
    appearance: '面容英俊、戴圆框眼镜，嘴角常挂着自信又带点恶作剧意味的笑；常穿粗花呢西装外套，颈间挂一副黄铜皮质摩托护目镜，斜背一只鼓鼓囊囊的黑帆布包（内装各色喷漆罐与白话诗稿）。',
    hiphopAndSkills: [
      '白话口语流说唱（主张“用活人说话的节奏押韵”，痛恨文言陈词）',
      '街头喷漆涂鸦与快速标语模板制作',
      '熟练偷骑摩托、胡同高速飙车与营救接应',
      '广通租界与地下黑市人脉，擅长搞来紧俏“狠货”与情报'
    ],
    personality: '热情奔放、重义气、行事张扬冲动，天生爱起哄与制造刺激；对徐志摩极为赏识看重，也容易因急于求成而触碰灰色手段边界，需梅贻琦随时拉住缰绳。',
    keyIncidents: [
      { label: '1912 寒夜涂鸦飙车', detail: '与徐志摩在北京街头共同喷漆、飙车甩开巡警，定下“瓷”的铁血交情。' },
      { label: '1919 接到宫中来电', detail: '意外接到溥仪从养心殿打来的恶作剧电话，反倒成了带少年废帝溜出紫禁城涂鸦的“引路人”。' },
      { label: '1919 黑市换装与避走上海', detail: '劫狱前以截获的军阀走私烟土与租界管制药剂向藏疆义勇换取军用装备（遭梅贻琦痛批），行动中骑摩托接应，事后暂赴上海避风头。' }
    ],
    revisionNote: {
      type: '重大纠偏',
      original: '定为与徐志摩同龄发小；且直接用摇头丸与海洛因向藏疆反抗军换取军火。',
      historical: '1891年生，比徐志摩大6岁；1910年赴美留学，1917年9月归国任北大教授；真实历史中于1922年5月17日接到溥仪电话并入宫会面。',
      updated: '修正为“大六岁的狂放学长兼街头搭档”；删除直接倒卖硬性毒品的设定（避免与作品“批判毒品交易”母题自相矛盾），改为利用截获的军阀烟土与租界管制药剂/无线电件作灰色筹码，并把溥仪电话事件架空提前至1919年春。'
    },
    marginNote: {
      author: '梅贻琦',
      text: '适之，下次再背着我拿那些见不得光的货去换装备，我就把你的摩托火花塞拆了。'
    },
    relatedIds: ['xuzhimo', 'meiyiqi', 'puyi', 'zhaoyuanren', 'zangjiang', 'qianxuantong', 'caiyuanpei'],
    graphPos: { x: 315, y: 110 }
  },
  {
    id: 'liangqichao',
    fileNo: '甲字·〇〇伍',
    name: '梁启超',
    birthDeath: '1873.02.23 — 1929.01.19',
    ageInMay1919: '46周岁',
    courtesyAndAliases: '字卓如 · 别号任公、饮冰室主人 · 梁思成之父',
    stageCode: '任公 / 饮冰老炮',
    roleTitle: '前辈级思想宗师 · 京剧×说唱开创者 · 越野车接应手',
    group: 'core',
    hasRevision: true,
    riskLevel: '乙等监控',
    sealText: '元老',
    sealStyle: 'brass',
    oneLiner: '穿中山装气宇轩昂登台的传奇老炮，开口便是京剧锣鼓点混搭硬核说唱，关键时刻还能踩死油门开越野车冲出封锁线。',
    appearance: '戴眼镜，身姿挺拔，穿中山装登台时气宇轩昂、声如洪钟，举手投足兼具维新元老的威严与舞台主唱的压迫感。',
    hiphopAndSkills: [
      '独创“京剧唱念×现代说唱”融合流派，气息浑厚、气势碾压',
      '擅长以凌厉词锋点拨兼敲打后辈（如徐志摩、梁思成）',
      '重型越野车驾驶与恶劣路况突围接应'
    ],
    personality: '对后辈既悉心指点勉励，又在舞台上毫不留情地以实力压制；面对统治者与军警态度强硬，歌词与行动始终贯穿着对自由、民权与理想乌托邦的执着追寻。',
    keyIncidents: [
      { label: '1910 大学堂压制战', detail: '以绝对实力击败年少的徐志摩，留下“新声须有骨”的警语。' },
      { label: '1918 纽约“飞”酒吧登台', detail: '架空绕道纽约期间身着中山装登台献唱京剧说唱，震撼海外听众。' },
      { label: '1919 越野车突围', detail: '五四劫狱行动中亲自驾驶改装越野车守候在巷口，载着脱困众人冲破警厅路障。' }
    ],
    revisionNote: {
      type: '补充深化',
      original: '直接设定1910年在京师大学堂、1918年底在纽约酒吧登台。',
      historical: '1910年梁启超仍流亡日本（1912年归国）；1918年12月28日乘“横滨丸”经印度洋赴欧洲观摩巴黎和会（未赴纽约）。',
      updated: '保留原案两场高光名场面，在档案中以“化名潜返京师”“秘密绕道北美转赴巴黎”解释其行踪，并如实标注真实史实轨迹。'
    },
    marginNote: {
      author: '梁思成',
      text: '我爸一开越野车就爱把车窗摇下来哼西皮导板，后排的人根本听不见电台指挥。'
    },
    relatedIds: ['xuzhimo', 'liangsicheng', 'meilanfang', 'caiyuanpei', 'smith', 'wenyiduo'],
    graphPos: { x: 645, y: 120 }
  },
  {
    id: 'liangsicheng',
    fileNo: '乙字·〇〇陆',
    name: '梁思成',
    birthDeath: '1901.04.20 — 1972.01.09',
    ageInMay1919: '18周岁',
    courtesyAndAliases: '梁启超之子 · 昵称“小梁”',
    stageCode: '小梁 / 营造者',
    roleTitle: '清华青年 · 空间测绘与舞台结构师 · 地下演出成员',
    group: 'core',
    hasRevision: true,
    riskLevel: '丙等存疑',
    sealText: '存查',
    sealStyle: 'cobalt',
    oneLiner: '怀抱赤子之心、以父亲为傲的18岁青年，既想用歌词与图纸筑造完美世界，又在急功近利与沉静收敛之间反复摇摆。',
    appearance: '眉目清朗、举止热忱礼貌的清华学子，随身携带绘图铅笔与三角尺，帮五道口地下城绘制了完整的通风与拱券加固草图。',
    hiphopAndSkills: [
      '结构感极强的叙事说唱，歌词多以建筑、桥梁与理想城邦为意象',
      '古建测绘与地下空间结构评估（协助梅贻琦优化五道口砖券承重与天安门撤离路线）',
      '海外接应、住宿统筹与跨国联络'
    ],
    personality: '热情乐于助人，深以父亲梁启超为傲；创作中流露出渴望打造完美世界的赤子之心，但同时带有青年人的急功近利，常在沉静收敛与锋芒张扬之间摇摆不定。',
    keyIncidents: [
      { label: '1917 机场接应', detail: '受李尧棠电报委派赴机场迎接徐志摩，并安排其入住杰弗森酒店。' },
      { label: '1919 地下城测绘与演出', detail: '参与五道口地下基地聚会与救国演唱会，并绘制本卷所附《五道口地下五十米剖面晒图》底稿。' }
    ],
    revisionNote: {
      type: '补充深化',
      original: '1917年在英国机场接机，未发挥其建筑空间天赋。',
      historical: '1901年生于东京，1912年随父母回国，1915年入清华学校（至1923年毕业），1917年时年16岁。',
      updated: '将1917年接机标注为“架空短期交流特派”；并结合其真实历史志趣，新增“地下避难所空间测绘师”职能，使人物更具辨识度。'
    },
    marginNote: {
      author: '林徽音',
      text: '小梁画的地下室剖面图比他写的歌词工整多了，连每块青砖的弧度都标得清清楚楚。'
    },
    relatedIds: ['liangqichao', 'xuzhimo', 'liyaotang', 'linhuiyin', 'meiyiqi'],
    graphPos: { x: 660, y: 245 }
  },
  {
    id: 'wenyiduo',
    fileNo: '甲字·〇〇柒',
    name: '闻一多',
    birthDeath: '1899.11.24 — 1946.07.15',
    ageInMay1919: '19周岁',
    courtesyAndAliases: '本名闻家骅 · 清华时期名闻多 · 字友三 · 绰号“友三哥”“闻兄”“臭嘴王”',
    stageCode: '臭嘴王 / 红烛',
    roleTitle: '激进革命斗士 · 硬核Diss说唱主将 · 救国演出发起人',
    group: 'core',
    hasRevision: true,
    riskLevel: '甲等通缉',
    sealText: '重犯',
    sealStyle: 'vermilion',
    portrait: './images/portrait-wenyiduo.jpg',
    portraitAspect: 'landscape',
    portraitPosition: '50% 18%',
    oneLiner: '脾气如火药桶、敢在北洋官方留言板实名开骂的“臭嘴王”，暴烈粗口背后却藏着最滚烫的赤诚与最深的时代困惑。',
    appearance: '浓眉紧锁、目光炽烈，头发略显凌乱，常穿深色高领长衫；在台上握紧话筒时情绪张力极强，浑身散发着孤注一掷的倔强气息。',
    hiphopAndSkills: [
      '高攻击性硬核Diss说唱与密集爆破音押韵（后与徐志摩共同探索“音乐美、绘画美、建筑美”格律）',
      '擅长美术海报与徽章绘制（曾为地下救国演唱会手绘主视觉）',
      '街头动员与无畏的正面舆论冲锋'
    ],
    personality: '言辞极其犀利粗暴、脾气火爆、爱“嘴臭”惹祸，行动风格激进夸张；但剥开带刺的外壳，其音乐与歌词中深藏自我告诫、迷茫困惑、对兄弟情谊的珍视以及对现实压迫的愤怒控诉。',
    keyIncidents: [
      { label: '1919 留言板怒怼诸阀', detail: '在北洋官方留言板与主页连发极端粗口贴文，追骂已故袁世凯并点名痛斥段祺瑞、冯国璋、张作霖、阎锡山，引发全城搜捕。' },
      { label: '1919 救国演唱会与被捕', detail: '组织地下救国演唱会后遭京师警察厅抓捕入狱，成为五四高潮“劫狱大营救”的核心导火索。' }
    ],
    revisionNote: {
      type: '补充深化',
      original: '称“友三哥”，未注明原名闻家骅/闻多及与徐志摩的实际年龄差。',
      historical: '1899年11月24日生，本名闻家骅，字友三，1912年考入清华时改名闻多，五四后方定名“闻一多”；实比徐志摩小2岁。',
      updated: '补全“闻家骅→闻多→闻一多”名号演变；注明“友三哥”系地下圈子按其嘴炮威望与胆色尊称（非实龄长幼），并补入其在清华善画海报的真实特长。'
    },
    marginNote: {
      author: '钱玄同',
      text: '友三骂得是痛快，就是不知道开小号！下次发帖前先找我领三个马甲。'
    },
    relatedIds: ['xuzhimo', 'meiyiqi', 'zhuziqing', 'qianxuantong', 'guhongming'],
    graphPos: { x: 455, y: 415 }
  },
  {
    id: 'zhuziqing',
    fileNo: '乙字·〇〇捌',
    name: '朱自清',
    birthDeath: '1898.11.22 — 1948.08.12',
    ageInMay1919: '20周岁',
    courtesyAndAliases: '原名自华（1917年改自清）· 字佩弦 · 号实秋',
    stageCode: '佩弦 / 暗房灯师',
    roleTitle: '核心成员 · 地下城灯光控台手 · 抒情说唱歌手',
    group: 'core',
    hasRevision: true,
    riskLevel: '甲等通缉',
    sealText: '协查',
    sealStyle: 'vermilion',
    oneLiner: '躲在五道口地下城灯光控台后操纵明暗的北大青年，把对家境困顿、父母期待与时代不安的全部挣扎都压进低沉的韵脚里。',
    appearance: '面容朴实清秀、略带忧郁与疲惫，衣着朴素整洁，常守在地下演出厅角落的黄铜调光闸刀旁，用光影为同伴的演出切分情绪。',
    hiphopAndSkills: [
      '地下演唱会灯光操控、追光调度与舞台氛围营造',
      '细腻沉郁的内省型/抒情说唱（擅长描写日常细节与精神压抑）',
      '学联联络与平民教育讲演组织'
    ],
    personality: '对动荡现状深感不安，偶有情绪失控时刻；在面对父母期待、经济拮据与现实压力时既顽固又彷徨，但从未真正向黑暗低头，总在迷惘中试图沉淀力量、坚持不放弃。',
    keyIncidents: [
      { label: '1917 改名明志', detail: '因家境困顿跳级考入北大哲学系本科，改名“自清”以自励不随流俗合污。' },
      { label: '1919 重点抓捕名单', detail: '积极参与五四游行与五道口地下城演出，负责灯光操控并登台献唱，被警厅列为重点抓捕对象之一。' }
    ],
    revisionNote: {
      type: '合史存证',
      original: '仅记“朱自清”，描绘其面对父母期待与现实压力时的顽固与彷徨。',
      historical: '1898年生，原名自华，1917年改名自清，字佩弦，号“实秋”（坊间词典常误作“秋实”）；1919年确参与五四游行及北京学联组织工作。',
      updated: '补齐原名与正确别号“实秋”，并让原案中“面对父母期待与现实压力”的性格设定与他1917年家道中落、改名自清的真实心境紧密扣合。'
    },
    marginNote: {
      author: '李尧棠',
      text: '佩弦哥打的灯光最绝——只要军警在上面走过，他一拉总闸，整间屋子比煤窑还静。'
    },
    relatedIds: ['meiyiqi', 'wenyiduo', 'liyaotang', 'xuzhimo'],
    graphPos: { x: 245, y: 365 }
  },
  {
    id: 'zhoushuren',
    fileNo: '甲字·〇〇玖',
    name: '周树人',
    originalDraftName: '1918年5月始用笔名“鲁迅”',
    birthDeath: '1881.09.25 — 1936.10.19',
    ageInMay1919: '37周岁',
    courtesyAndAliases: '原名周樟寿 · 字豫才 · 笔名鲁迅 · 自称“狂野笔神” · 调侃“键盘侠”',
    stageCode: '鲁迅 / 押韵机器',
    roleTitle: '北洋教育部佥事（双面人）· 地下城毒舌对战者',
    group: 'core',
    hasRevision: true,
    riskLevel: '丙等存疑',
    sealText: '密查',
    sealStyle: 'cobalt',
    portrait: './images/portrait-zhoushuren.jpg',
    portraitAspect: 'landscape',
    portraitPosition: '50% 18%',
    oneLiner: '白天在北洋教育部领三百大洋月俸抄古碑，夜里留着一字胡潜入地下城做“押韵机器”，一把空弹匣手枪留下全卷最大悬案。',
    appearance: '面颊清癯、目光如刀，留着短硬直立的头发与标志性一字小胡子，常穿洗得发旧的深色呢子大衣与中式立领长衫，言辞锋利得像手术刀。',
    hiphopAndSkills: [
      '冷峻辛辣的讽刺派Battle说唱，自诩“押韵的机器”，能将激烈粗粝的抨击与古雅诗书礼仪无缝切换',
      '教育部内部公文审查与情报截获能力（月俸300元，暗中资助多份地下油印刊物）',
      '深厚金石拓片、美术字体设计功底（曾设计北大校徽）'
    ],
    personality: '外冷内热、犀利好斗、极度清醒且怀疑廉价的浪漫主义；对“铁屋子”式的现实怀有深沉痛楚，既看不起军阀走狗，也爱用毒舌泼醒过于天真的年轻人。',
    keyIncidents: [
      { label: '1918.05 《狂人日记》', detail: '经钱玄同劝说，首次以笔名“鲁迅”在《新青年》发表《狂人日记》，震撼京城思想与地下圈。' },
      { label: '1918 地下城掏枪案', detail: '与徐志摩对战中途骤然掏枪对准对方喊话投降，被李尧棠一脚踹飞。实为提前得知警厅暗探将至、企图用空枪吓散人群以保全核心名单的险招。' }
    ],
    revisionNote: {
      type: '重大纠偏',
      original: '称“周树人（简称鲁迅）”，中途掏枪后仅留“是否为卧底”的模糊疑问。',
      historical: '“鲁迅”系1918年5月15日首用的笔名而非本名简称；其自1912年8月起任北洋政府教育部佥事（兼社会教育司第一科科长，1916年3月起月俸300元）。',
      updated: '严格区分1918年5月前后称谓；借其真实“北洋公务员”身份将突兀的掏枪戏重构为层次丰富的“双面无间道”。'
    },
    marginNote: {
      author: '徐志摩',
      text: '跟他Battle就像拿丝绸去擦剃须刀——赢不赢另说，反正每句话都往肉里扎。'
    },
    relatedIds: ['xuzhimo', 'liyaotang', 'qianxuantong', 'caiyuanpei', 'guhongming'],
    graphPos: { x: 565, y: 375 }
  },
  {
    id: 'linhuiyin',
    fileNo: '乙字·〇壹〇',
    name: '林徽音',
    birthDeath: '1904.06.10 — 1955.04.01',
    ageInMay1919: '14周岁（1935年改名徽因）',
    courtesyAndAliases: '本名林徽音（合乎1910年代史实）· 林长民之女',
    stageCode: '康河白鸽（旁观者）',
    roleTitle: '留英中国女学生 · 诗歌与建筑启蒙者 · 徐志摩心上人',
    group: 'core',
    hasRevision: true,
    riskLevel: '外事备案',
    sealText: '合史',
    sealStyle: 'emerald',
    portrait: './images/portrait-linhuiyin.jpg',
    portraitAspect: 'portrait',
    portraitPosition: '50% 16%',
    oneLiner: '剑桥石廊黄昏下被醉酒诗人撞倒的温婉少女，沉稳端庄、眼神清澈，既欣赏徐志摩对自由的赤诚，也始终保有冷静独立的自我。',
    appearance: '眉清目秀、文雅端庄，深色长发整齐低挽，常穿剪裁素雅的深色外套与高领衬衫，谈吐从容得体。',
    hiphopAndSkills: [
      '敏锐的英文诗歌鉴赏与韵律审美（常为徐志摩的双语歌词提出克制而精准的修改意见）',
      '建筑空间美感与绘图天赋（与梁思成在审美上形成长远呼应）',
      '冷静沉着的危机判断力，不为喧嚣狂热所裹挟'
    ],
    personality: '沉稳得体、聪慧通透，对徐志摩崇尚自由与充满活力的生命态度流露出由衷欣赏，但在情感与人生抉择上远比对方清醒克制。',
    keyIncidents: [
      { label: '1917 剑桥黄昏相识', detail: '于剑桥校园黄昏时分被摇晃饮酒作诗的徐志摩意外撞倒，此后多次在康河畔漫步交流文学与理想。' }
    ],
    revisionNote: {
      type: '合史存证',
      original: '写作“林徽音”，1917年在剑桥大学校园与徐志摩相识。',
      historical: '原案写作“林徽音”完全准确——她直至1935年初（为避免与男作家林微音混淆）才改名“林徽因”。唯真实赴欧时间为1920年4月（1917年实龄13岁）。',
      updated: '保留“林徽音”原名并作合史存证；将1917年剑桥戏份明确标注为“架空提前三年”，互动定位保持清朗克制的精神知己与青春倾慕。'
    },
    marginNote: {
      author: '陆小曼',
      text: '听说剑桥有位让徐志摩连酒瓶都吓掉的姑娘？倒真想见识见识。'
    },
    relatedIds: ['xuzhimo', 'liangsicheng', 'luxiaoman'],
    graphPos: { x: 640, y: 315 }
  },

  // ================= 新增扩充人物（6档 · 含溥仪特档） =================
  {
    id: 'puyi',
    fileNo: '宫密·〇壹壹',
    name: '爱新觉罗·溥仪',
    originalDraftName: '新增高光人物',
    birthDeath: '1906.02.07 — 1967.10.17',
    ageInMay1919: '13周岁（虚岁14）',
    courtesyAndAliases: '乳名午格 · 字曜之 · 号浩然 · 英文名 Henry（亨利）',
    stageCode: 'XUAN-T / 小皇上',
    roleTitle: '紫禁城逊帝 · 匿名午夜涂鸦客 · “御花园禁花案”当事人',
    group: 'new',
    hasRevision: false,
    riskLevel: '宫禁密档',
    sealText: '新增',
    sealStyle: 'emerald',
    portrait: './images/portrait-puyi.jpg',
    portraitAspect: 'landscape',
    portraitPosition: '50% 18%',
    oneLiner: '被困在百尺红墙里的13岁叛逆废帝——半夜偷溜出神武门和梅贻琦、胡适在天安门城墙喷涂鸦，还背着内务府在御花园偷偷种了半畦罂粟。',
    appearance: '清瘦白皙的贵族少年，在庄士敦建议下刚配了细圆框近视眼镜；平时穿织金团龙暗纹绸缎马褂，溜出宫时套一件大两号的旧学生长衫，袖口常沾着洗不掉的西洋喷漆点。',
    hiphopAndSkills: [
      '街头涂鸦签号“XUAN-T”（酷爱在红墙死角喷画歪斜皇冠与讽刺军阀的英文短句）',
      '宫廷内部地形与暗道大师（将1911年停建的延禧宫西洋“水晶宫”废墟改成秘密听歌房）',
      '养心殿私装电话恶作剧与情报传递（常半夜打给胡适、京剧名角杨小楼与东兴楼饭庄）',
      '骑自行车在紫禁城内狂飙（甚至为了畅通无阻锯掉了几道宫门门槛）'
    ],
    personality: '极度孤独、好奇心爆棚又带着被宠坏的荒诞叛逆。1917年张勋复辟遭飞机轰炸后对“做皇帝”心生厌倦与恐惧，渴望像墙外青年一样自由呼吸；虽常因不知世事轻重而闯下大祸（如偷种罂粟），却在梅贻琦与胡适面前展现出难得的少年真性情。',
    keyIncidents: [
      { label: '1917.07 紫禁城空袭', detail: '张勋复辟第七天遭南苑航校飞机投掷3枚炸弹，吓得躲进养心殿，从此彻底厌恶旧遗老的复辟把戏。' },
      { label: '1919.03 天安门红墙夜涂', detail: '借庄士敦打掩护、贿赂值夜太监溜出神武门，与梅贻琦、胡适潜至天安门城墙西侧喷涂巨幅反军阀涂鸦（落款 XUAN-T），次日令内务府与警厅手忙脚乱连夜刷灰。' },
      { label: '1919.04 御花园私植罂粟案', detail: '因北洋政府拖欠清室优待岁费、内务府又克扣零花，竟在御花园僻静废圃偷种了一小片罂粟，异想天开想卖“禁花”换钱买进口黑胶与喷漆罐。被梅贻琦撞破后严词训斥、连夜拔除大半，仅留一株压成玻璃干花标本（见证物 #01）作为警示。' },
      { label: '1919 宫禁电话专线', detail: '在五四前夕通过养心殿电话悄悄向胡适与五道口透露部分军阀进宫密谈的只言片语。' }
    ],
    revisionNote: {
      type: '全新扩充',
      original: '原案未收录。',
      historical: '1906年2月7日生；1912年2月12日退位后留居紫禁城至1924年；1917年7月7日确历南苑飞机空袭（延禧宫“水晶宫”受损）；1919年3月4日庄士敦入宫教英语、劝戴眼镜与骑车；1922年5月17日确曾从宫中致电胡适。',
      updated: '按用户构想重点打造！以真实史实（空袭、锯门槛骑车、私装电话骚扰胡适、水晶宫烂尾楼）为骨，融入“天安门夜涂”与“御花园偷种罂粟”两桩荒诞讽刺大案，与梅贻琦形成绝妙的“严师×叛逆废帝”反差。'
    },
    marginNote: {
      author: '溥仪（Henry）',
      text: '别老把那株干花挂在证物室里行不行？我说过了，那花长在御花园里挺好看的……好吧，我确实想换两张唱片。'
    },
    relatedIds: ['meiyiqi', 'hushi', 'johnston', 'guhongming', 'xuzhimo'],
    graphPos: { x: 130, y: 155 }
  },
  {
    id: 'caiyuanpei',
    fileNo: '密字·〇壹贰',
    name: '蔡元培',
    originalDraftName: '新增扩充人物',
    birthDeath: '1868.01.11 — 1940.03.05',
    ageInMay1919: '51周岁',
    courtesyAndAliases: '字鹤卿 · 字/号孑民（注意：非“子民”）',
    stageCode: '红楼老鬼 / 兼容总管',
    roleTitle: '国立北京大学校长 · 地下声浪总庇护人 · 前光复会元老',
    group: 'new',
    hasRevision: false,
    riskLevel: '乙等监控',
    sealText: '新增',
    sealStyle: 'emerald',
    oneLiner: '表面是温文尔雅、倡导“思想自由，兼容并包”的翰林校长，背地里却是早年参加光复会的硬核老革命，默许众人在北大红楼地下室藏匿母带与电台。',
    appearance: '面容慈和、戴眼镜，常穿朴素长衫或深色西装，说话轻声细语，面对警厅总监吴炳湘的威胁却寸步不让。',
    hiphopAndSkills: [
      '顶级制度庇护与危机斡旋（1919年5月全力保释32名被捕学生）',
      '早年光复会地下联络与化学常识（曾暗中指点五道口改进烟雾弹配方）',
      '将新派（胡适、钱玄同）与旧派怪杰（辜鸿铭）聚于一堂的惊人胸襟'
    ],
    personality: '宽厚温和却外圆内方，视思想自由如生命；绝不亲自上台说唱，却永远是地下青年在风声最紧时最可靠的防风墙。',
    keyIncidents: [
      { label: '1917.01 掌舵北大', detail: '到校就职后广纳新旧异才，使北大成为全北京地下声浪与白话思想的公开庇护所。' },
      { label: '1918.08 开放红楼地下层', detail: '北大红楼竣工后，默许李尧棠将半地下印刷厂与档案库作为五道口基地的备用中转站。' },
      { label: '1919.05.09 留书出走', detail: '保释学生后遭军阀各方施压，留《启事》（“我倦矣！”）辞职离京，临行前将暗网联络簿交予梅贻琦。' }
    ],
    revisionNote: {
      type: '全新扩充',
      original: '原案未收录。',
      historical: '1868年1月11日生，字鹤卿、孑民（常被误写为子民）；早年参加光复会、同盟会；1917年1月4日就职北大校长；1919年5月9日晨辞职离京。',
      updated: '补足原案“1919年5月7日—9日北京节点”的历史分量，为学生与地下组织提供合理的公开掩护者。'
    },
    marginNote: {
      author: '梅贻琦',
      text: '蔡先生走之前只留了一句话：“红楼的门锁我没换，你们自己看着办。”'
    },
    relatedIds: ['meiyiqi', 'hushi', 'zhoushuren', 'qianxuantong', 'guhongming', 'liangqichao'],
    graphPos: { x: 465, y: 75 }
  },
  {
    id: 'qianxuantong',
    fileNo: '密字·〇壹叁',
    name: '钱玄同',
    originalDraftName: '新增扩充人物',
    birthDeath: '1887 — 1939',
    ageInMay1919: '约32岁',
    courtesyAndAliases: '北大教授 · 著名马甲“王敬轩”',
    stageCode: '王敬轩 / 双簧客',
    roleTitle: '古今音韵学顾问 · 地下留言板“小号水军”鼻祖',
    group: 'new',
    hasRevision: false,
    riskLevel: '乙等监控',
    sealText: '新增',
    sealStyle: 'emerald',
    oneLiner: '既能用音韵学帮徐志摩推敲“隔句四押”，又能开小号假扮老顽固在官方留言板自导自演骂战、把军警网管耍得团团转。',
    appearance: '神采飞扬、语速极快，书包里永远装着两本册子：一本是古音韵部表，一本是记满三十多个留言板马甲密码的小账本。',
    hiphopAndSkills: [
      '声韵学与押韵架构顾问（为地下说唱提供“十三辙×注音符号”多押技术支持）',
      '信息游击与“双簧信”舆论操纵（精于自导自演引流、制造假目标分散警厅注意力）',
      '催稿与精神激励大师（成功把周树人从抄古碑里拽出来写《狂人日记》）'
    ],
    personality: '激进热烈、幽默怪诞、特立独行，对旧礼教恨之入骨，深谙“没有对手就自己造一个对手来打”的传播规律。',
    keyIncidents: [
      { label: '1918 王敬轩双簧案', detail: '化名“王敬轩”写四千余字文言信痛骂新文化，再由同伙回信万言反击，一举引爆全城舆论，堪称民国最早的“互联网双簧炒作”。' },
      { label: '1919 留言板烟幕弹', detail: '闻一多被捕前夕，连夜放出数十个假账号在官方主页刷屏对骂，试图替友三哥转移警厅追踪视线。' }
    ],
    revisionNote: {
      type: '全新扩充',
      original: '原案未收录。',
      historical: '1887—1939，北大教授、《新青年》编辑，曾与周树人等促成注音符号方案；1918年确曾化名“王敬轩”与刘半农合演“双簧信”，并催生鲁迅《狂人日记》。',
      updated: '完美衔接原案中的“微博/官方留言板”与“隔句四押”设定，让现代网感与民国史实严丝合缝。'
    },
    marginNote: {
      author: '闻一多',
      text: '钱先生教我开小号，我说老子行不更名坐不改姓——结果第二天就被条子堵门了，算他赢。'
    },
    relatedIds: ['zhoushuren', 'hushi', 'wenyiduo', 'caiyuanpei', 'xuzhimo'],
    graphPos: { x: 560, y: 170 }
  },
  {
    id: 'guhongming',
    fileNo: '密字·〇壹肆',
    name: '辜鸿铭',
    originalDraftName: '新增扩充人物',
    birthDeath: '1857.07.18 — 1928.04.30',
    ageInMay1919: '61周岁',
    courtesyAndAliases: '本名辜汤生 · 字鸿铭（以字行）· 号立诚 · 自称“东西南北人”',
    stageCode: '九语辫爷',
    roleTitle: '北大英国文学教授 · 地下城最高规格Battle铁面裁判',
    group: 'new',
    hasRevision: false,
    riskLevel: '丙等存疑',
    sealText: '新增',
    sealStyle: 'brass',
    oneLiner: '“生在南洋，学在西洋，婚在东洋，仕在北洋”——脑后拖着长辫子，却能用流利英语与拉丁语把洋人和新派青年骂得哑口无言。',
    appearance: '年逾花甲、瘦骨嶙峋，头戴瓜皮帽、脑后固执地拖着一条细长花白辫子，身穿旧式马褂，手里常拎着一杯啤酒与一卷英文诗集。',
    hiphopAndSkills: [
      '精通英、法、德、拉丁等多种语言，负责裁定地下城所有“中英文混合说唱”是否押准双语韵脚',
      '无差别嘴毒嘲讽（既骂军阀无耻、洋人虚伪，也嘲笑新青年半吊子洋文）',
      '深谙四书英译，偶尔即兴来一段莎士比亚腔调的文言怼人'
    ],
    personality: '孤傲顽固、矛盾重重的“清末怪杰”，看似守旧复古，实则鄙视一切趋炎附势的强权；在地下城中立独行，只认才华与真性情，是唯一能靠嘴皮子镇住闻一多的人。',
    keyIncidents: [
      { label: '1918 担任地下城主裁', detail: '受邀旁听徐志摩与周树人的说唱对决，掏枪事件发生时淡定喝完最后一口啤酒才慢悠悠起身。' },
      { label: '1919 教训小皇上', detail: '偶然在城墙根撞见溜出宫涂鸦的溥仪，气得直甩辫子，却终究替他向巡警打了个圆场。' }
    ],
    revisionNote: {
      type: '全新扩充',
      original: '原案未收录。',
      historical: '1857年7月18日生于槟榔屿，本名汤生，字鸿铭，任北大英国文学教授，留辫讲学，自称“一生四洋”。',
      updated: '为“中英混合说唱”与“新旧文化碰撞”增加一位极具喜剧张力与文化厚度的中立老怪杰。'
    },
    marginNote: {
      author: '周树人',
      text: '此公的辫子长在头上，却比许多剪了辫子的人更敢骂洋大人。'
    },
    relatedIds: ['caiyuanpei', 'zhoushuren', 'puyi', 'wenyiduo', 'xuzhimo'],
    graphPos: { x: 145, y: 295 }
  },
  {
    id: 'johnston',
    fileNo: '外字·〇壹伍',
    name: '庄士敦',
    originalDraftName: '新增扩充人物',
    birthDeath: '1874.10.13 — 1938.03.06',
    ageInMay1919: '44周岁',
    courtesyAndAliases: 'Reginald Fleming Johnston · 字志道',
    stageCode: '苏格兰帝师',
    roleTitle: '紫禁城外籍英文教习 · 黑胶与喷漆走私中间人',
    group: 'new',
    hasRevision: false,
    riskLevel: '外事备案',
    sealText: '新增',
    sealStyle: 'emerald',
    oneLiner: '穿着一品顶戴清朝官袍出入紫禁城的苏格兰绅士，皮箱里装的除了英语课本，还有给溥仪夹带的黑胶唱片、喷漆喷嘴与剑桥密信。',
    appearance: '高大儒雅的苏格兰中年男子，入宫授课时身着全套清式官袍马褂，反差感十足；说话温和而带英式冷幽默，随身携一只厚重旧皮箱。',
    hiphopAndSkills: [
      '借外籍教习与外交豁免便利，在紫禁城、东交民巷与英国剑桥之间传递情报与唱片',
      '教授溥仪英语、世界史、骑车与现代通讯设备使用',
      '擅长与内务府老太监周旋打太极，替溥仪遮掩夜出痕迹'
    ],
    personality: '博学风趣、同情被囚于宫墙内的少年溥仪，既试图将现代文明带进紫禁城，又对这群中国地下青年的狂野行为保持着审慎而微妙的默许。',
    keyIncidents: [
      { label: '1919.03.04 入宫任教', detail: '正式入毓庆宫教导溥仪，为其配制近视眼镜，并无意中打开了溥仪通向墙外嘻哈世界的大门。' },
      { label: '1919.04 善后禁花风波', detail: '与梅贻琦暗中达成默契，将御花园偷种罂粟之事压在宫墙之内，免得被军阀借题发挥。' }
    ],
    revisionNote: {
      type: '全新扩充',
      original: '原案未收录。',
      historical: '1874年生于爱丁堡，字志道；1919年3月4日赴紫禁城任溥仪英文教习，确曾穿清朝官袍，著有《紫禁城的黄昏》。',
      updated: '打通“紫禁城（溥仪）—北京地下圈（梅贻琦/胡适）—英国剑桥（徐志摩）”三条原本孤立的空间线索。'
    },
    marginNote: {
      author: '溥仪（Henry）',
      text: '庄师傅说我的英语发音比内务府大臣的良心强多了——就是不许我再往花盆里撒奇怪的种子。'
    },
    relatedIds: ['puyi', 'hushi', 'meiyiqi'],
    graphPos: { x: 105, y: 65 }
  },
  {
    id: 'luxiaoman',
    fileNo: '密字·〇壹陆',
    name: '陆小曼',
    originalDraftName: '新增扩充人物',
    birthDeath: '1903.11.07 — 1965.04.03',
    ageInMay1919: '15周岁',
    courtesyAndAliases: '名眉 · 别名小眉、小龙',
    stageCode: '白孔雀',
    roleTitle: '圣心学堂双语才女 · 沙龙情报暗桩 · 涂鸦模板与海报画师',
    group: 'new',
    hasRevision: false,
    riskLevel: '丙等存疑',
    sealText: '新增',
    sealStyle: 'emerald',
    oneLiner: '白天在圣心学堂与北洋高官沙龙里游刃有余、精通英法双语的名媛少女，夜晚提笔为五道口地下城绘制演出海报、涂鸦模板与假通行证。',
    appearance: '灵动明艳、气质洒脱，指尖常沾着淡淡的水墨或油彩痕迹；既有传统仕女画的细腻笔触，又爱用大胆撞色设计街头涂鸦纸模。',
    hiphopAndSkills: [
      '高超的绘画与视觉设计能力（负责五道口地下城海报、黑胶封套与天安门夜涂镂空模板）',
      '英法双语口译与上流外交沙龙情报搜集',
      '协助伪造警厅与使馆通行证件，供同伴出京避风头'
    ],
    personality: '聪慧叛逆、厌恶虚伪的官场应酬，向往炽烈自由的艺术生活；嘴上锋利不输男子（曾借“牙刷不可公用”之喻反驳辜鸿铭的“茶壶茶杯论”）。',
    keyIncidents: [
      { label: '1919.03 绘制夜涂模板', detail: '替溥仪与胡适秘密裁制了一套可快速喷涂的镂空纸板模板，使天安门夜涂在三分钟内完工。' },
      { label: '1919.05 伪造离京证件', detail: '劫狱事件后，利用父亲在官场的关系网与自身画技，帮胡适办妥南下上海的化名通行证。' }
    ],
    revisionNote: {
      type: '全新扩充',
      original: '原案未收录。',
      historical: '1903年11月7日生，名眉；1918年入北京圣心学堂并请英国女教师授英文，1920年被外交总长顾维钧聘为兼职外交翻译（史实中1924年方结识徐志摩）。',
      updated: '丰富原案偏少的女性角色阵容，补齐“地下视觉美术/假证制作/外交沙龙情报”职能，与林徽音形成动静对照。'
    },
    marginNote: {
      author: '胡适',
      text: '小曼画的那张通行证连警厅巡长都挑不出毛病，就是盖章时顺手在背面画了只白孔雀，吓我一跳。'
    },
    relatedIds: ['xuzhimo', 'hushi', 'puyi', 'linhuiyin', 'meilanfang'],
    graphPos: { x: 265, y: 45 }
  },
  {
    id: 'zhaoyuanren',
    fileNo: '密字·〇壹柒',
    name: '赵元任',
    originalDraftName: '新增扩充人物',
    birthDeath: '1892.11.03 — 1982.02.24',
    ageInMay1919: '26周岁',
    courtesyAndAliases: '早年号宣重（后废去，一说作宣仲）· Y. R. Chao',
    stageCode: '元任 / 卅三声部',
    roleTitle: '哈佛博士 · 首席编曲制作人 · 33种方言采样与声学大师',
    group: 'new',
    hasRevision: false,
    riskLevel: '外事备案',
    sealText: '新增',
    sealStyle: 'emerald',
    oneLiner: '1910年与胡适同赴康奈尔的旷世奇才，分期买二手钢琴搞编曲，能用33种汉语方言与国际音标拆解一切节拍，是五道口地下母盘的幕后制作人。',
    appearance: '面容温润幽默、常带促狭笑意，爱随身携一台便携蜡筒录音机与音叉；讲起话来能在京片子、常州话、粤语与流利英语之间瞬间切换。',
    hiphopAndSkills: [
      '精通和声学、对位法与声学物理，为徐志摩与五道口地下城远程制作留声机伴奏母盘（Beatmaker）',
      '通晓多种外语及33种汉语方言，擅长把地方俚语、五声调值（阴阳上去入）与同音字绕口令编入说唱',
      '留声机灌片与唱针调校技术（为后续“国语留声机片”与地下唱片发行奠基）'
    ],
    personality: '胡适盛赞其“留美人物第一”且“生性滑稽”——既有数学家与物理学家的严密逻辑，又极爱玩文字游戏与声音恶作剧，常以“荤油炒菜吃”教人辨五声。',
    keyIncidents: [
      { label: '1910 同船赴美', detail: '考取第二批庚款留美生（70人中名列第二），与胡适同入康奈尔大学，在宿舍用分期付款的二手钢琴写下最早的五声和弦伴奏。' },
      { label: '1918.12 波士顿授艺', detail: '在哈佛与来访的徐志摩一见如故，为其优化中英双语押韵声调与假声倒带频率，并托人将自制虫胶伴奏母盘寄回北京。' }
    ],
    revisionNote: {
      type: '全新扩充',
      original: '原案未收录。',
      historical: '1892年11月3日生于天津，1910年与胡适同入康奈尔，1918年获哈佛哲学博士并于同年12月在波士顿结识徐志摩；通33种方言，1920年代初确曾灌制《国语留声机片课本》。',
      updated: '补足地下嘻哈体系中不可或缺的“专业编曲制作人（Producer）与声音工程师”角色，与胡适、徐志摩、钱玄同形成真实历史闭环。'
    },
    marginNote: {
      author: '胡适',
      text: '别跟元任比绕口令，他光靠一个“shi”音就能写满一整页、还让你挑不出一丁点语法毛病。'
    },
    relatedIds: ['hushi', 'xuzhimo', 'qianxuantong', 'meilanfang']
  },
  {
    id: 'meilanfang',
    fileNo: '密字·〇壹捌',
    name: '梅兰芳',
    originalDraftName: '新增扩充人物',
    birthDeath: '1894.10.22 — 1961.08.08',
    ageInMay1919: '24周岁',
    courtesyAndAliases: '原名澜 · 字畹华 · 别署缀玉轩主人',
    stageCode: '畹华 / 缀玉声源',
    roleTitle: '京剧名旦 · 假声刷碟采样导师 · 吉祥园安全屋暗桩',
    group: 'new',
    hasRevision: false,
    riskLevel: '丙等存疑',
    sealText: '新增',
    sealStyle: 'emerald',
    oneLiner: '名满京华的青年京剧大师，将《天女散花》《黛玉葬花》的空灵假声唱段私刻成采样母盘借予五道口，直接启发了徐志摩的“假声刷碟”与梁启超的京剧说唱。',
    appearance: '眉目如画、谦和儒雅，卸妆后着素色长衫静坐“缀玉轩”书斋，谈吐温润如玉，却在梨园江湖与京城三教九流中拥有无可撼动的号召力。',
    hiphopAndSkills: [
      '顶级京剧青衣假声发声与气息控制（亲自点拨徐志摩的“假声刷碟”共鸣与梁启超的唱念咬字）',
      '提供私录戏曲无伴奏清唱母盘（Acapella），供五道口打碟机切片采样与倒带混音',
      '以吉祥园戏班后台与“缀玉轩”作隐蔽接应点，协助易容化妆与转移成员'
    ],
    personality: '温厚重义、气节凛然，表面周旋于戏园堂会之间，实则深恶军阀跋扈与强权欺压；对新式艺术与跨界声音实验怀有惊人的开放心胸。',
    keyIncidents: [
      { label: '1916—1917 吉祥园留声', detail: '创编《黛玉葬花》《天女散花》期间，暗中与梅贻琦、梁启超交流戏曲节奏与现代声浪结合之道。' },
      { label: '1919.04 赴日前夕赠盘', detail: '1919年4月21日率“喜群社”赴日本演出前，将三张未署名的假声清唱虫胶母盘与一箱戏班易容行头托付给五道口基地，助众人在五四劫狱夜顺利乔装脱身。' }
    ],
    revisionNote: {
      type: '全新扩充',
      original: '原案未收录。',
      historical: '1894年10月22日生于北京，原名澜，字畹华，别署缀玉轩主人；1916年演《黛玉葬花》，1917年创《天女散花》，1919年4月21日至5月27日确在赴日巡演途中。',
      updated: '精确贴合其1919年5月不在北京的真实行程（改为“赴日前赠盘与留易容箱”），同时完美解释原案中“假声刷碟”与“京剧结合说唱”两大核心声乐特色！'
    },
    marginNote: {
      author: '徐志摩',
      text: '把畹华先生那段《天女散花》的假声尾音倒带刷三遍，连地下室的灰尘都像在跳舞。'
    },
    relatedIds: ['liangqichao', 'xuzhimo', 'puyi', 'luxiaoman', 'zhaoyuanren']
  },

  // ================= 海外与前传配角及群体（4档） =================
  {
    id: 'smith',
    fileNo: '外字·〇壹玖',
    name: '史密斯',
    birthDeath: '架空人物 · 生卒未详',
    ageInMay1919: '约38岁（估算）',
    courtesyAndAliases: '纽约曼斯街37号“飞”酒吧（The Fly）老板',
    stageCode: '老史密斯',
    roleTitle: '海外据点主理人 · 地下演出经纪',
    group: 'supporting',
    hasRevision: false,
    riskLevel: '外事备案',
    sealText: '外档',
    sealStyle: 'brass',
    oneLiner: '留金色长辫与大胡子的壮硕白人老板，满嘴冷笑话，却在种族歧视盛行的纽约给了徐志摩一只麦克风和一席舞台。',
    appearance: '身材魁梧壮硕，蓄浓密金须、脑后编着金色长辫，常围着沾满啤酒沫的帆布围裙站在吧台后擦杯子。',
    hiphopAndSkills: [
      '经营曼斯街37号“飞”酒吧，熟悉纽约地下音乐与黑市演出渠道',
      '无厘头冷笑话与化解酒吧斗殴的厚实拳头'
    ],
    personality: '豁达幽默、不拘成见，爱开让人摸不着头脑的冷笑话，但对真正有才华的异乡客大方相助。',
    keyIncidents: [
      { label: '1918 录用徐志摩', detail: '收留初到纽约的徐志摩在酒吧打杂，并破例允许其与梁启超登台演出中英说唱与京剧融合曲目。' }
    ],
    revisionNote: {
      type: '补充深化',
      original: '纽约曼斯街37号“飞”酒吧老板，留金色长辫与胡子，爱开冷笑话。',
      historical: '纯架空配角；“曼斯街”为架空街道，对应纽约曼哈顿下城华埠与格林威治村交界地带。',
      updated: '完整保留原案鲜明形象，补充其作为“对抗北美种族歧视与收容异乡声浪”的避风港定位。'
    },
    marginNote: {
      author: '徐志摩',
      text: '他问我为什么酒瓶不能说唱——因为一开口就“冒泡”（pop）。我笑了三秒，然后继续擦桌子。'
    },
    relatedIds: ['xuzhimo', 'liangqichao', 'hongye']
  },
  {
    id: 'hongye',
    fileNo: '外字·〇贰〇',
    name: '洪爷',
    birthDeath: '架空人物 · 生卒未详',
    ageInMay1919: '约55岁（估算）',
    courtesyAndAliases: '道号“洪七公” · 纽约华埠中餐馆老板',
    stageCode: '洪七公',
    roleTitle: '海外洪门隐世高手 · 华埠地下庇护者',
    group: 'supporting',
    hasRevision: true,
    riskLevel: '外事备案',
    sealText: '外档',
    sealStyle: 'brass',
    oneLiner: '操着浓重方言口音普通话的纽约中餐馆掌柜，能徒手接住飞筷并留下残影，暗中掌管着北美华埠致公堂的一条隐秘退路。',
    appearance: '看似寻常沧桑的华埠餐馆老掌柜，系油渍围裙，眼神却锐利如鹰，出手快得能带出残影。',
    hiphopAndSkills: [
      '深不可测的传统武术与暗器反应（徒手接飞筷留残影）',
      '熟知纽约“昼繁夜乱”的黑白两道规矩与帮派势力分布'
    ],
    personality: '低调沉稳、仗义护短，嘴上念叨年轻人不知深浅，实则默默为流落海外的中国学子兜底。',
    keyIncidents: [
      { label: '1918 华埠指点', detail: '接住飞筷震慑全场后，向徐志摩详细交代纽约白天繁华旅游、夜晚枪支泛滥治安混乱的生存法则。' }
    ],
    revisionNote: {
      type: '补充深化',
      original: '纽约中餐馆老板，道号“洪七公”，身手敏捷、讲浓重方言普通话。',
      historical: '纯架空配角（“洪七公”为武侠梗；但晚清民国北美华埠确有洪门致公堂支援国内革命的历史传统）。',
      updated: '保留其“洪七公”道号与接飞筷名场面，为其补上“北美洪门老前辈”的合理身份底色，使之与近代华侨革命史自然衔接。'
    },
    marginNote: {
      author: '梁启超',
      text: '洪爷炒的干炒牛河不错，就是千万别在他店里动刀子——那双筷子比手枪快。'
    },
    relatedIds: ['xuzhimo', 'smith']
  },
  {
    id: 'wuzhaolin-huangxing',
    fileNo: '前字·〇贰壹',
    name: '吴兆麟 与 黄兴',
    originalDraftName: '原案并列为10.10当夜指挥',
    birthDeath: '吴 1882—1942 · 黄 1874.10.25—1916.10.31',
    ageInMay1919: '吴约37岁 · 黄已故',
    courtesyAndAliases: '吴兆麟字畏三 · 黄兴原名黄轸（附：熊秉坤）',
    stageCode: '首义双旗',
    roleTitle: '武昌首义与阳夏保卫战指挥者 · 早期革命火种',
    group: 'supporting',
    hasRevision: true,
    riskLevel: '前传归档',
    sealText: '前传',
    sealStyle: 'cobalt',
    oneLiner: '1911年武昌起义前传中的两位铁血将领：吴兆麟与熊秉坤于10月10日夜临危发难，黄兴于10月28日赶赴武汉高树“黄兴到”大旗。',
    appearance: '新军将领与同盟会元勋形象，军装革履、英气逼人。',
    hiphopAndSkills: [
      '军事起义指挥与城市巷战组织',
      '留下早期加密电台与地下军械交通网，成为五道口组织的精神前身'
    ],
    personality: '果断无畏、临危受命，于清军大肆搜捕、戒备森严的绝境中点燃推翻帝制的导火索。',
    keyIncidents: [
      { label: '1911.10.10 武昌首义', detail: '工程第八营熊秉坤率众攻占楚望台军械库，推举吴兆麟为湖北革命军临时总指挥，分三路夜攻湖广总督署。' },
      { label: '1911.10.28 黄兴抵汉', detail: '黄兴自香港取道上海赶抵武昌，11月3日任战时总司令指挥阳夏保卫战，全城高举“黄兴到”大旗振奋军心。' }
    ],
    revisionNote: {
      type: '重大纠偏',
      original: '记为1911年10月10日晚黄兴与吴兆麟共同率三千起义军在武昌发难。',
      historical: '黄兴10月10日当晚并未在武昌，系10月28日抵达；当夜现场指挥为吴兆麟、熊秉坤、蔡济民等人。另黄兴已于1916年10月31日病逝于上海。',
      updated: '明确拆分“10月10日吴兆麟/熊秉坤现场发难”与“10月28日黄兴抵汉督战”，保留原案起义气势同时消除重大史实错误。'
    },
    marginNote: {
      author: '蔡元培',
      text: '辛亥那夜的枪声，才是后来所有白话诗与地下节拍的第一声底鼓。'
    },
    relatedIds: ['caiyuanpei', 'meiyiqi']
  },
  {
    id: 'zangjiang',
    fileNo: '边字·〇贰贰',
    name: '藏疆游牧义勇',
    originalDraftName: '原案称“藏疆反抗军成员”',
    birthDeath: '架空群体 · 活跃于1910年代',
    ageInMay1919: '群体档案',
    courtesyAndAliases: '丝路走私客 · 边疆嘻哈义勇',
    stageCode: '西域声浪队',
    roleTitle: '民间地方反抗力量 · 走私军用装备供应线',
    group: 'supporting',
    hasRevision: true,
    riskLevel: '乙等监控',
    sealText: '群档',
    sealStyle: 'cobalt',
    oneLiner: '头戴白头巾、背负行囊穿梭于边疆与京师暗市的游牧义勇，自称爱好正义与嘻哈，擅长将冬不拉、呼麦与街头节拍混搭，并在劫狱前向五道口提供走私装备。',
    appearance: '头缠白色头巾或毡帽，背着厚重帆布行囊，风尘仆仆，随身既带走私军用战术器材，也藏着民族弹拨乐器与手抄歌词。',
    hiphopAndSkills: [
      '跨区域驼队与铁路暗线走私（供应烟雾弹、闪光弹、防毒面具及军用装备）',
      '融合西域弹拨节奏与高原长调的独特边疆说唱风格',
      '野外潜行、反侦察与秘密交接'
    ],
    personality: '豪爽彪悍、讲究江湖道义，憎恶军阀横征暴敛，与北京地下青年结成松散的“反压迫声浪同盟”。',
    keyIncidents: [
      { label: '1919.05 劫狱前军械交接', detail: '在五道口外围荒地向梅贻琦与胡适交付走私军用战术装备，换取胡适筹来的军阀截获物资、租界管制药剂与稀缺无线电零件（引发团队内部关于交易底线的争论）。' }
    ],
    revisionNote: {
      type: '重大纠偏',
      original: '与胡适交易，用走私军方装备直接换取摇头丸与海洛因。',
      historical: '纯架空群体。原案设定既容易形成对边疆群体的刻板印象，又与作品“爱好正义、批判毒品交易”的母题严重矛盾。',
      updated: '优化为“以截获的军阀私藏烟土、租界管制药剂与稀缺无线电零件作灰色交换”，既保留乱世黑市的冷硬与道德争议，又避免主角团沦为硬性毒品贩子。'
    },
    marginNote: {
      author: '梅贻琦',
      text: '下回再合作，只用银票和无线电电子管交易——这是死规矩。'
    },
    relatedIds: ['meiyiqi', 'hushi']
  }
];

export const RELATIONSHIP_EDGES: RelationshipEdge[] = [
  { from: 'xuzhimo', to: 'meiyiqi', type: 'ally', label: '串串香结缘 · 核心并肩' },
  { from: 'xuzhimo', to: 'hushi', type: 'ally', label: '狂放学长 · 飙车涂鸦搭档' },
  { from: 'xuzhimo', to: 'linhuiyin', type: 'bond', label: '剑桥黄昏偶遇 · 倾慕知己' },
  { from: 'xuzhimo', to: 'zhoushuren', type: 'rival', label: '地下城Battle · 掏枪悬案' },
  { from: 'xuzhimo', to: 'liangqichao', type: 'mentor', label: '大学堂交锋 · 师承点拨' },
  { from: 'xuzhimo', to: 'liyaotang', type: 'ally', label: '主唱与少年黑客' },
  { from: 'xuzhimo', to: 'wenyiduo', type: 'ally', label: '生死战友 · 劫狱营救' },
  { from: 'xuzhimo', to: 'luxiaoman', type: 'bond', label: '艺术共鸣 · 潜在羁绊' },
  { from: 'meiyiqi', to: 'puyi', type: 'mentor', label: '夜涂城墙 · 严管禁花' },
  { from: 'meiyiqi', to: 'caiyuanpei', type: 'secret', label: '红楼与五道口暗线' },
  { from: 'meiyiqi', to: 'zhuziqing', type: 'ally', label: '基地统筹与灯光手' },
  { from: 'meiyiqi', to: 'hushi', type: 'rival', label: '战友兼黑市底线之争' },
  { from: 'puyi', to: 'hushi', type: 'secret', label: '养心殿电话 · 偷溜出宫' },
  { from: 'puyi', to: 'johnston', type: 'mentor', label: '帝师与叛逆少年' },
  { from: 'puyi', to: 'guhongming', type: 'bond', label: '旧朝遗老与出格废帝' },
  { from: 'puyi', to: 'luxiaoman', type: 'secret', label: '秘密定制涂鸦纸模' },
  { from: 'liangqichao', to: 'liangsicheng', type: 'bond', label: '父子传承' },
  { from: 'liangsicheng', to: 'linhuiyin', type: 'bond', label: '建筑与审美共鸣' },
  { from: 'liangsicheng', to: 'liyaotang', type: 'ally', label: '跨洋电报联络' },
  { from: 'zhoushuren', to: 'liyaotang', type: 'rival', label: '地下城飞踹误会' },
  { from: 'zhoushuren', to: 'qianxuantong', type: 'ally', label: '催生《狂人日记》' },
  { from: 'qianxuantong', to: 'wenyiduo', type: 'ally', label: '留言板双簧与声韵顾问' },
  { from: 'caiyuanpei', to: 'qianxuantong', type: 'mentor', label: '北大新文化阵营' },
  { from: 'caiyuanpei', to: 'guhongming', type: 'mentor', label: '兼容并包 · 异才共容' },
  { from: 'wenyiduo', to: 'zhuziqing', type: 'ally', label: '救国演出同袍' },
  { from: 'zhaoyuanren', to: 'hushi', type: 'ally', label: '康奈尔同窗 · 庚款挚友' },
  { from: 'zhaoyuanren', to: 'xuzhimo', type: 'mentor', label: '波士顿授艺 · 母盘编曲' },
  { from: 'zhaoyuanren', to: 'qianxuantong', type: 'ally', label: '国语声韵与拼音同道' },
  { from: 'meilanfang', to: 'liangqichao', type: 'bond', label: '京剧唱念与说唱融合' },
  { from: 'meilanfang', to: 'xuzhimo', type: 'mentor', label: '假声刷碟采样导师' },
  { from: 'meilanfang', to: 'luxiaoman', type: 'secret', label: '缀玉轩戏装与易容暗线' }
];
