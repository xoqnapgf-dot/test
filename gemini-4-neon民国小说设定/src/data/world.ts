import type {
  BunkerLevel,
  RegionStage,
  FactionProfile,
  SocialIssue,
  EvidenceItem,
  LyricSample,
  SecretHook,
  BulletinRecord,
  RescueStep
} from '../types/archive';

export const BUNKER_LEVELS: BunkerLevel[] = [
  {
    depth: '±0m',
    code: 'L0 · 地面伪装层',
    name: '京张铁路五道口 · 北边水果店与电话亭',
    subtitle: '日常市井掩护 + 垂直升降入口',
    origin: '毗邻1909年通车的京张铁路道口与五道庙旧址，火车轰鸣天然掩盖地下低音震动。',
    facilities: ['北边水果店（明面哨卡与暗号对答）', '铸铁老式电话亭（内藏垂直升降轿厢）', '伪装煤堆与废井排风口', '李尧棠架设的街道反监控干扰天线'],
    securityNote: '需拨入当日四位暗码（常随历史节点轮换，如 1919 / 1010）并由水果店暗哨松开机械插销，电话亭地板方可下沉。',
    marginNote: '水果店老板的梨子其实挺甜，就是问“有没有去年的酸梨”时记得压低声音。——阿甘'
  },
  {
    depth: '-15m',
    code: 'L1 · 机关与屏蔽层',
    name: '多重密码闸门与电讯中枢',
    subtitle: '防搜捕缓冲区 + 断电控摄机房',
    origin: '1917年7月紫禁城遭空袭后，由梅贻琦与梁思成增筑钢筋混凝土防爆夹层与铜网屏蔽室。',
    facilities: ['三道机关密码验证铁门', '铜丝法拉第电磁屏蔽室（防无人机侦测）', '李尧棠的电脑、无线电台与监控黑入终端', '紧急断电总闸与自毁烟幕喷口'],
    securityNote: '一旦地面警笛触发，本层可于10秒内切断全区对外信号，并模拟“废弃空井”热成像与回声。',
    marginNote: '全北京最贵的几根进口电子管全在这儿，谁敢把二锅头放我键盘旁边我就踹谁！——李尧棠'
  },
  {
    depth: '-32m',
    code: 'L2 · 起居与议事层',
    name: '清末砖券旧库 · 临时避难所',
    subtitle: '生活保障 + 梅贻琦茶桌指挥室',
    origin: '原为清末废弃地下火药库兼皇家冰窖（修正原案“清朝防空洞”），青砖拱券厚达两米，冬暖夏凉。',
    facilities: ['成排铁皮储物柜（存放长衫、喷漆罐、非致命装备）', '折叠行军床与急救药箱', '老榆木方桌与青花瓷茶具（梅贻琦坐镇议事处）', '通往清华园与荷清路方向的备用爬梯'],
    securityNote: '墙面经防潮石灰粉刷，严禁存放硬性违禁毒品；所有战术行动与人员转移均在此桌拍板。',
    marginNote: '每次吵架吵到掀桌子，梅哥就慢悠悠倒一杯茉莉花茶，大家莫名其妙就坐下了。——佩弦'
  },
  {
    depth: '-50m',
    code: 'L3 · 地下城主厅',
    name: '五道口地下城 · Livehouse 演出厅',
    subtitle: '光滑白墙隔音厅 + 声浪心脏',
    origin: '距地面约五十米的深层岩土大厅，经梅贻琦声学测算打磨出光滑白墙，兼顾吸音隔绝与舞台混响。',
    facilities: ['双唱盘打碟机、百代改装留声机与混音台', '黄铜履带话筒、木箱大功率音响与成箱黑胶/光盘', '笔记本电脑编曲位与母带刻录机', '朱自清操控的黄铜调光闸刀与爱迪生追光灯阵'],
    securityNote: '五十米覆土加双层隔音门，即使厅内百人合唱《救国》与硬核说唱，地面亦仅能察觉如远处火车般的微弱震动。',
    marginNote: '在地下五十米开唱的妙处是：头顶全是军阀的铁靴，但脚下的节拍只属于我们。——志摩'
  }
];

export const REGION_STAGES: RegionStage[] = [
  {
    id: 'beijing',
    code: 'STAGE 01 · 京师',
    name: '北京（原案作北平）及其周边',
    enSubtitle: 'PEKING & SURROUNDINGS · 1910–1919',
    summary: '全剧最核心的权力与声浪风暴眼：红墙内的逊清小朝廷、沙滩的北大红楼、西郊的五道口地下城与南郊的航空港，构成四层交错的立体舞台。',
    atmosphere: '白日是长衫人力车与警厅电眼交织的压抑古都，入夜则是摩托轰鸣、喷漆弥漫与地下低音震颤的暗潮之城。',
    spots: [
      {
        name: '五道口（水果店 · 串串香店 · 地下城）',
        tag: '原案据点',
        description: '核心大本营。北边水果店掩护电话亭升降口，串串香店为梅贻琦与徐志摩初遇之地，地下五十米为秘密避难所与Livehouse。',
        auditNote: '“五道口”名称存两说：通说源于1909年通车的京张铁路第五个道口；另有学者据1915年《京师四郊地图》考证源于“五道庙”。'
      },
      {
        name: '京师大学堂 → 北京大学与红楼',
        tag: '勘误并置',
        description: '1910年徐志摩与梁启超初战之地；1918年红楼落成后，蔡元培默许将半地下印刷厂与档案库作为地下组织的备用母带库与传单印制点。',
        auditNote: '史实：1912年5月15日京师大学堂改称北京大学；北大红楼1916年10月动工、1918年8月竣工，确设半地下一层印刷厂与档案库。'
      },
      {
        name: '紫禁城（延禧宫“水晶宫” · 御花园秘圃）',
        tag: '新增秘境',
        description: '溥仪的“豪华牢笼”。1911年停建的西洋式“水晶宫”废墟被他改作秘密听歌房；御花园僻静花房则是“私植罂粟案”发生地，养心殿装有直通墙外的电话。',
        auditNote: '史实：1917年7月7日南苑航校飞机空袭紫禁城，确曾炸损延禧宫“水晶宫”北部。偷种罂粟为新增架空讽刺情节。'
      },
      {
        name: '天安门广场与西侧红墙',
        tag: '原案据点',
        description: '既是1919年5月4日青年示威游行的公开广场，也是1919年春溥仪偷偷跟随梅贻琦、胡适午夜喷涂反军阀涂鸦的禁忌画布。',
        auditNote: '新增“天安门夜涂案”使广场从单一历史背景转化为连接宫禁与街头的戏剧枢纽。'
      },
      {
        name: '荷清路 · 清华东路 · 南苑—大兴航空港',
        tag: '勘误并置',
        description: '荷清路与清华东路是胡适、徐志摩午夜飙车与甩开巡警的常跑路段；京南航空港则是跨洋赴英/赴美的起降门户。',
        auditNote: '史实纠偏：1910年8月北京建成南苑机场；“大兴国际机场”与荷清路/清华东路属现代地名，本案以“南苑—大兴并置”呈现错时美学。'
      },
      {
        name: '吉祥园戏院后台与“缀玉轩”书斋',
        tag: '新增秘境',
        description: '京剧名旦梅兰芳的演艺据点与私宅书斋。表面人声鼎沸、名流云集，暗中提供戏曲假声清唱母盘录制与劫狱行动的易容行头。',
        auditNote: '史实：1916年1月梅兰芳确在北京吉祥园首演《黛玉葬花》，其书斋名“缀玉轩”；1919年4—5月赴日巡演前夕留盘为架空衔接。'
      }
    ]
  },
  {
    id: 'cambridge',
    code: 'STAGE 02 · 英伦',
    name: '英国 · 剑桥大学与伦敦',
    enSubtitle: 'CAMBRIDGE & LONDON · 1917',
    summary: '雾气、石廊与自由诗意的海外中转站。徐志摩在此完成从“北京街头狂生”向“中英双语格律说唱者”的蜕变，并邂逅林徽音。',
    atmosphere: '黄昏康河柔光与哥特式学院回廊下，古典英诗韵律与地下跨年派对的鼓点意外共振。',
    spots: [
      {
        name: '剑桥大学校园与康河石廊',
        tag: '原案据点',
        description: '徐志摩借读、创作、与林徽音黄昏相撞并多次漫步交流之地，亦是1917年12月31日跨年演出的主舞台。',
        auditNote: '史实：徐志摩实于1921年入剑桥大学国王学院任特别生，本案保留原案1917年节点并标为“避乱短期借读”。'
      },
      {
        name: '杰弗森五星级酒店',
        tag: '原案据点',
        description: '梁思成受李尧棠电报委派为徐志摩安排的奢华下榻处，与五道口地下室形成鲜明反差，亦暗藏庄士敦的英伦黑胶采购渠道。',
        auditNote: '架空酒店设定，折射徐志摩家世殷实（海宁硖石商贾背景）与地下街头身份之间的张力。'
      }
    ]
  },
  {
    id: 'newyork',
    code: 'STAGE 03 · 北美',
    name: '美国 · 纽约与波士顿',
    enSubtitle: 'NEW YORK & BOSTON · 1918',
    summary: '白昼是摩天楼与繁华旅游胜地，入夜却枪支泛滥、帮派横行、种族歧视刺骨。这里是异乡声浪与江湖义气碰撞的硬核熔炉。',
    atmosphere: '霓虹、爵士、中餐馆油烟与暗巷警笛交织，最直观地呈现作品对“枪支泛滥、种族歧视与贫富悬殊”的现实批判。',
    spots: [
      {
        name: '纽约曼斯街37号 · “飞”酒吧（The Fly）',
        tag: '原案据点',
        description: '金辫壮汉史密斯经营的地下酒吧。徐志摩在此打杂并获准登台说唱，梁启超亦曾身着中山装在此献演“京剧×说唱”。',
        auditNote: '“曼斯街37号”为架空地址，风格定位参考曼哈顿下城移民聚居区与地下爵士酒馆。'
      },
      {
        name: '华埠洪爷中餐馆（致公堂暗桩）',
        tag: '勘误并置',
        description: '道号“洪七公”的洪爷所开餐馆，既是徐志摩了解纽约昼夜治安差异的落脚点，也是海外洪门庇护中国留学生的秘密安全屋。',
        auditNote: '补充北美华侨洪门致公堂背景，使洪爷的绝世身手与信息网络更具历史合理性。'
      },
      {
        name: '波士顿（含麻省伍斯特支线）',
        tag: '勘误并置',
        description: '徐志摩赴美深造期间往返的学术与演出支线，串联早期留美中国学子（如曾就读伍斯特理工的梅贻琦旧友网）。',
        auditNote: '史实：1918年8月徐志摩入麻省伍斯特克拉克大学，1918年12月确曾赴波士顿游历哈佛；梅贻琦1914年亦毕业于伍斯特理工学院。'
      }
    ]
  },
  {
    id: 'domestic',
    code: 'STAGE 04 · 暗线',
    name: '国内其他地域与外事危机',
    enSubtitle: 'WUCHANG · SHANGHAI · QINGDAO · SILK ROAD',
    summary: '围绕北京主舞台展开的四条外围脉络：前传革命火种、南方避难港、外交风暴源与西域军械走廊。',
    atmosphere: '从长江畔的起义硝烟到上海租界的十里洋场，再到远方巴黎和会的屈辱电文，共同推高1919年5月的火山喷发。',
    spots: [
      {
        name: '湖北 · 武昌',
        tag: '原案据点',
        description: '1911年10月10日辛亥首义爆发地，吴兆麟与熊秉坤发难、黄兴10月28日抵汉督战，为全卷奠定“以行动破旧局”的序幕。',
        auditNote: '已修正首义当夜指挥权与黄兴抵达日期。'
      },
      {
        name: '上海（租界避风港）',
        tag: '原案据点',
        description: '五四劫狱与风声紧绷时，胡适等成员南下暂避风头、印制地下唱片与转运海外邮件的缓冲地带。',
        auditNote: '符合民初北洋军警难以直接越界执法、革命党人与文人常赴沪避险的真实历史生态。'
      },
      {
        name: '山东青岛与巴黎和约（外事背景）',
        tag: '原案据点',
        description: '1919年巴黎和会拒绝中国收回青岛与山东权益的正当要求，直接引爆五四运动与五道口救国演唱会。',
        auditNote: '史实：1919年4月30日巴黎和会拒绝中国正当要求，梁启超当时正以民间观察家身份在欧观摩。'
      },
      {
        name: '西域与高原走私走廊（藏疆暗线）',
        tag: '新增秘境',
        description: '藏疆游牧义勇与北京地下圈交换走私战术装备、民族音乐采样与无线电零件的远程秘密通道。',
        auditNote: '纯架空补完，呼应原案“藏疆反抗军”设定并优化交易内容。'
      }
    ]
  }
];

export const FACTION_PROFILES: FactionProfile[] = [
  {
    id: 'duan',
    code: '阀-01',
    name: '段祺瑞（字芝泉）',
    clique: '皖系军阀首领 · “北洋之虎”',
    lifespan: '1865.03.06 — 1936.11.02',
    status1919: '在京实权',
    activeStart: 1912,
    activeEnd: 1919,
    threatScore: 95,
    roleInWorld: '1916—1920年北洋政府实际掌权者。1917年7月曾派南苑飞机轰炸紫禁城平定张勋复辟；1919年为封锁言论、压制五四学潮与地下声浪的头号幕后强权。',
    auditNote: '史实已核：1919年5月实龄54岁，正是北京政局核心掌控者。'
  },
  {
    id: 'wu',
    code: '警-02',
    name: '吴炳湘（字镜潭）与“条子”',
    clique: '京师警察厅总监 · 秘密侦探处',
    lifespan: '1874 — 1930',
    status1919: '直接执法',
    activeStart: 1913,
    activeEnd: 1919,
    threatScore: 90,
    roleInWorld: '本案卷名义上的建档机构负责人，统率北京军警与“条子”。直接执行搜查、监控、封锁留言板与抓捕闻一多等任务，配备警笛、枪械、无人机与美制催泪弹。',
    auditNote: '新增史实反派：1913年10月起任京师警察厅总监至1920年7月，补足原案“军警/条子”缺乏具体头目的短板。'
  },
  {
    id: 'zhang',
    code: '阀-03',
    name: '张作霖（字雨亭）',
    clique: '奉系军阀首领 · “东北王”',
    lifespan: '1875.03.19 — 1928.06.04',
    status1919: '关外强权',
    activeStart: 1911,
    activeEnd: 1919,
    threatScore: 78,
    roleInWorld: '出身草莽、盘踞关外的强悍军阀，在京城设有暗桩与军火触角，与皖系暗中角力，亦是闻一多在官方留言板点名痛骂的重点目标之一。',
    auditNote: '史实已核：1919年5月实龄44岁，1928年6月4日于皇姑屯被炸身亡。'
  },
  {
    id: 'feng',
    code: '阀-04',
    name: '冯国璋（字华符）',
    clique: '直系军阀首领 · 前代理大总统',
    lifespan: '1859.01.07 — 1919.12.28',
    status1919: '退居将逝',
    activeStart: 1911,
    activeEnd: 1919,
    threatScore: 62,
    roleInWorld: '曾于1917—1918年任代理大总统，与段祺瑞明争暗斗；1919年虽已卸任退居、年迈病重，其直系旧部仍在华北与京津保有强大渗透力。',
    auditNote: '史实已核：1918年10月10日任期届满，1919年12月28日病逝于北京。'
  },
  {
    id: 'yan',
    code: '阀-05',
    name: '阎锡山（字百川）',
    clique: '晋系军阀首领 · 山西督军',
    lifespan: '1883.10.08 — 1960.05.23',
    status1919: '偏安晋地',
    activeStart: 1911,
    activeEnd: 1919,
    threatScore: 54,
    roleInWorld: '自1911年起稳坐山西、号称“模范督军”的精明投机者，严密把控晋地交通与西域走私关卡，在留言板骂战中被闻一多一并划入北洋旧秩序清单。',
    auditNote: '史实已核：1919年5月实龄35岁，在各系军阀中以长期保境自治著称。'
  },
  {
    id: 'yuan',
    code: '故-06',
    name: '袁世凯（字慰亭）',
    clique: '北洋集团缔造者 · 洪宪废帝',
    lifespan: '1859.09.16 — 1916.06.06',
    status1919: '已故遗影',
    activeStart: 1911,
    activeEnd: 1916,
    threatScore: 28,
    roleInWorld: '1912—1916年前期最高独裁者，建立起京师秘密侦探与言论钳制机器。1916年6月病逝后虽不再在世，但其留下的监控体制与北洋派系仍是笼罩1919年的巨大幽灵。',
    auditNote: '重大勘误：原案未区分其1916年6月6日已去世，现修正为“前期统治者 / 1919年追讨旧账对象”。'
  }
];

export const SOCIAL_ISSUES: SocialIssue[] = [
  { code: '病灶 01', title: '腐败与滥权', manifestation: '军阀买官鬻爵、克扣清室岁费与教育经费，内务府监守自盗。', counterplay: '以硬核反腐说唱与油印传单公开账目。' },
  { code: '病灶 02', title: '言论封锁与暴力执法', manifestation: '警厅监控官方留言板，动辄以警笛、枪械与美制催泪弹围捕学生文人。', counterplay: '钱玄同“双簧小号”分流 + 李尧棠断电控摄。' },
  { code: '病灶 03', title: '种族歧视与租界特权', manifestation: '纽约夜间排华偏见与国内列强外交凌辱（巴黎和会青岛危机）内外呼应。', counterplay: '中英双语说唱正面回击与五四街头集会。' },
  { code: '病灶 04', title: '枪支泛滥与军火黑市', manifestation: '军阀混战致流散枪械遍地，纽约夜晚亦枪声不断，百姓朝不保夕。', counterplay: '主角团严守“优先非致命装备”准则。' },
  { code: '病灶 05', title: '烟毒遗祸与违禁交易', manifestation: '晚清鸦片余毒未清，军阀暗中纵容烟土走私（连少年溥仪都曾荒诞模仿偷种罂粟）。', counterplay: '梅贻琦确立底线，铲除禁花并严控黑市交易。' },
  { code: '病灶 06', title: '贫富悬殊与阶层割裂', manifestation: '拉菲红酒、五星酒店与胡同二锅头、朱自清困顿家境形成刺眼对照。', counterplay: '以地下演出与平民讲演打破精英书斋壁垒。' },
  { code: '病灶 07', title: '封建残余与帝制幽灵', manifestation: '1915洪宪称帝、1917张勋复辟与紫禁城内廷礼教层层束缚人性。', counterplay: '溥仪锯门槛、涂红墙与周树人《狂人日记》呐喊。' },
  { code: '病灶 08', title: '应试教育与思想僵化', manifestation: '死记硬背与八股遗风压抑青年创造力，将书生训成温顺工具。', counterplay: '蔡元培“兼容并包”与自由式说唱（Freestyle）解放表达。' }
];

export const EVIDENCE_ITEMS: EvidenceItem[] = [
  {
    id: 'ev-01',
    tagNo: '证物 #01',
    shortName: '罂粟干花标本',
    name: '御花园罂粟干花玻璃标本',
    source: '紫禁城·御花园西北角废圃',
    dateSeized: '1919.04.22（内部查扣）',
    classification: '宫禁违禁物 · 警示留档',
    description: '溥仪为筹钱买进口黑胶与喷漆而在御花园僻静花房偷种的罂粟残株之一。梅贻琦与庄士敦发现后连夜将余株尽数铲除销毁，仅由梅贻琦将此一株压入玻璃片、系上麻绳，封存于基地作为“绝不沾染毒祸”的警示证物。',
    linkedCharacterIds: ['puyi', 'meiyiqi', 'johnston'],
    marginNote: '再强调一遍：不是我想抽，是内务府那帮老家伙连我买唱片的银元都克扣！——Henry',
    photoSpot: { x: 29, y: 29 }
  },
  {
    id: 'ev-02',
    tagNo: '证物 #02',
    shortName: '白铁皮喷漆罐',
    name: '无标白铁皮喷漆罐（黄铜喷嘴）',
    source: '天安门城墙西侧墙根',
    dateSeized: '1919.03.28',
    classification: '街头涂鸦作案工具',
    description: '由庄士敦夹带入境、经胡适改装加压的白铁皮喷漆罐，罐身刻意撕去全部英文标签。1919年3月深夜，溥仪、胡适与梅贻琦借陆小曼裁制的镂空纸模，用它在天安门红墙喷下反军阀标语与“XUAN-T”签号。',
    linkedCharacterIds: ['puyi', 'hushi', 'meiyiqi', 'luxiaoman'],
    marginNote: '那天晚上梅哥嘴上说“只负责放风”，最后还是忍不住上去补了一笔朱砂边框。——适之',
    photoSpot: { x: 60, y: 28 }
  },
  {
    id: 'ev-03',
    tagNo: '证物 #03',
    shortName: '回纹黄铜挂锁',
    name: '回纹黄铜机关挂锁与钥匙',
    source: '五道口北边水果店·电话亭夹层',
    dateSeized: '1917.08 启用',
    classification: '基地安全器械',
    description: '刻有传统回纹的定制重型黄铜锁具，用于锁闭电话亭垂直升降井的备用手动闸门。全组织仅存两把钥匙：一把由梅贻琦随身贴衣保管，另一把交李尧棠作应急检修之用。',
    linkedCharacterIds: ['meiyiqi', 'liyaotang'],
    marginNote: '锁芯里加了根防撬弹簧，上次胡适忘带钥匙想拿铁丝捅，结果被弹了一手黑油。——阿甘',
    photoSpot: { x: 25, y: 71 }
  },
  {
    id: 'ev-04',
    tagNo: '证物 #04',
    shortName: '虫胶地下母盘',
    name: '无标虫胶地下母盘（78转/改装）',
    source: '五道口地下城 · L3演出厅',
    dateSeized: '1919.05.05',
    classification: '违禁声像母带',
    description: '表面未贴任何厂牌字样的黑色虫胶唱片，由赵元任远程编曲、采样了梅兰芳《天女散花》假声尾音，刻录了徐志摩《康桥与红墙》、梁启超《西皮乌托邦》及闻一多《留言板檄文》三首现场母带。备份盘藏于北大红楼半地下印刷厂。',
    linkedCharacterIds: ['xuzhimo', 'zhaoyuanren', 'meilanfang', 'liangqichao', 'wenyiduo'],
    marginNote: '警厅搜到过一张，放进留声机以为是坏盘——其实头十秒是阿甘故意录的火车汽笛声。——志摩',
    photoSpot: { x: 58, y: 71 }
  },
  {
    id: 'ev-05',
    tagNo: '证物 #05',
    shortName: '黑钢自来水笔',
    name: '黑钢自来水笔与留言板抄本',
    source: '清华园宿舍 / 教育部文案室',
    dateSeized: '1919.05.06',
    classification: '文书与舆论物证',
    description: '闻一多起草官方留言板“怒怼诸阀”长文所用的黑钢笔，笔尖因用力过猛微微分叉；同袋另附钱玄同手写的“王敬轩”马甲对照表与周树人修改过的《狂人日记》韵律批注。',
    linkedCharacterIds: ['wenyiduo', 'qianxuantong', 'zhoushuren'],
    marginNote: '笔尖歪了才写得出带刺的字。——友三',
    photoSpot: { x: 82, y: 54 }
  },
  {
    id: 'ev-06',
    tagNo: '证物 #06',
    shortName: '无弹匣勃朗宁',
    name: '无弹匣勃朗宁手枪与教育部证件',
    source: '五道口地下城舞台侧翼',
    dateSeized: '1918.06.14',
    classification: '内部待查物证',
    description: '周树人在与徐志摩说唱对决中途突然掏出的配枪。被李尧棠一脚踹飞后，梅贻琦捡起检验发现弹匣早已卸空、枪膛无弹，内袋还夹着一张写有“今夜子时警厅查西郊”的教育部便签。',
    linkedCharacterIds: ['zhoushuren', 'xuzhimo', 'liyaotang', 'meiyiqi'],
    marginNote: '枪还我，便签烧了。下次再有这种事，我直接发封电报，省得挨踹。——豫才'
  },
  {
    id: 'ev-07',
    tagNo: '证物 #07',
    shortName: '断电控摄盒',
    name: '便携式断电控摄干扰盒',
    source: '京师警察厅看守所后巷',
    dateSeized: '1919.05.08',
    classification: '电子渗透设备',
    description: '李尧棠用旧电报继电器、铜线圈与笔记本电脑接口拼装的简易信号劫持装置，在五四劫狱夜成功令看守所大门及两条主街摄像头循环播放十分钟前的空街画面。',
    linkedCharacterIds: ['liyaotang'],
    marginNote: '外壳是用月饼铁盒改的，看着寒酸，但能让吴炳湘花三千大洋买的洋电眼变瞎子。——阿甘'
  },
  {
    id: 'ev-08',
    tagNo: '证物 #08',
    shortName: '混杂酒单存根',
    name: '混杂酒单（银票·二锅头·拉菲）',
    source: '五道口串串香店 / 杰弗森酒店',
    dateSeized: '1918—1919 汇总',
    classification: '生活与时代错位佐证',
    description: '钉在一起的三张账单：五道口串串香店两瓶二锅头、旧式钱庄银票存根，以及一瓶由海外带回的拉菲红酒木塞。最直观地记录了这群青年横跨市井与洋场的荒诞日常。',
    linkedCharacterIds: ['xuzhimo', 'hushi', 'meiyiqi', 'liangsicheng'],
    marginNote: '拉菲配串串香这主意是志摩想出来的，喝完以后连辜鸿铭老先生都说“中西合璧得令人发指”。——小梁'
  }
];

export const LYRIC_SAMPLES: LyricSample[] = [
  {
    id: 'lyr-xu',
    performer: '徐志摩 · 《康桥与红墙》',
    style: '中英混合 × 严格隔句四押（档案节选）',
    trackRef: '五道口地下 · 92 BPM',
    lines: [
      [
        { text: '长衫穿巷，谁敢笑我' },
        { text: '书生傲骨', rhymeGroup: 'A' }
      ],
      [
        { text: 'Midnight ride in the ' },
        { text: 'rain', rhymeGroup: 'C' },
        { text: '，看透了' },
        { text: '满城花影', rhymeGroup: 'B' }
      ],
      [
        { text: '笔锋带火，暗室点起' },
        { text: '孤灯照路', rhymeGroup: 'A' }
      ],
      [
        { text: 'Chase the light through the ' },
        { text: 'pain', rhymeGroup: 'C' },
        { text: '，不为那' },
        { text: '半生挂名', rhymeGroup: 'B' }
      ]
    ],
    rhymeLegend: [
      { group: 'A', label: 'A组 · 严格四押（u · eng · ao · u：书生傲骨 / 孤灯照路）' },
      { group: 'B', label: 'B组 · 严格四押（an · eng · ua · ing：满城花影 / 半生挂名）' },
      { group: 'C', label: 'C组 · 句中英文隔句对押（rain / pain）' }
    ],
    phoneticNote: '赵元任＆钱玄同合批：一三句与二四句皆为逐字同韵母之严格四押（A-B-A-B 隔句交错），中段再嵌英文 rain/pain 切分，堪称新诗格律与地下说唱之绝配。'
  },
  {
    id: 'lyr-zhou',
    performer: '周树人（鲁迅） · 《铁屋呐喊》',
    style: '冷峻讽刺 × 隔句三押（档案节选）',
    trackRef: '五道口地下 · 92 BPM',
    lines: [
      [
        { text: '白日抄尽古碑，袖底偏藏' },
        { text: '冷刀锋', rhymeGroup: 'A' }
      ],
      [
        { text: '满纸仁义道德，字缝却见' },
        { text: '吃人影', rhymeGroup: 'B' }
      ],
      [
        { text: '空枪只为清场，暗夜独坐' },
        { text: '等潮生', rhymeGroup: 'A' }
      ],
      [
        { text: '莫笑笔锋太毒，铁屋总要' },
        { text: '只身醒', rhymeGroup: 'B' }
      ]
    ],
    rhymeLegend: [
      { group: 'A', label: 'A组 · 严格三押（eng · ao · eng：冷刀锋 / 等潮生）' },
      { group: 'B', label: 'B组 · 严格三押（i · en · ing：吃人影 / 只身醒）' }
    ],
    phoneticNote: '钱玄同批注：“冷刀锋/等潮生”与“吃人影/只身醒”两两隔句三押，不靠嘶吼而靠冷硬咬字切开鼓点，正合其“押韵机器”之名。'
  },
  {
    id: 'lyr-liang',
    performer: '梁启超 · 《西皮乌托邦》',
    style: '京剧念白 × 姑苏辙连押（档案节选）',
    trackRef: '任公京剧说唱 · 96 BPM',
    lines: [
      [
        { text: '（导板腔）休道少年无' },
        { text: '狂骨', rhymeGroup: 'A' },
        { text: '，一声锣鼓破' },
        { text: '迷雾', rhymeGroup: 'A' }
      ],
      [
        { text: '中山装立曼斯街，何惧枪口与' },
        { text: '官府', rhymeGroup: 'A' }
      ],
      [
        { text: '十年饮冰难凉血，笔锋所指即' },
        { text: '新路', rhymeGroup: 'A' }
      ],
      [
        { text: '且看今夜五道口，谁敢再提' },
        { text: '旧皇图', rhymeGroup: 'A' }
      ]
    ],
    rhymeLegend: [
      { group: 'A', label: 'A组 · 姑苏辙一韵到底（-u：骨 / 雾 / 府 / 路 / 图）' }
    ],
    phoneticNote: '梅兰芳批注：首句借京剧西皮导板托长丹田气，后三句随板鼓收紧，每句末字皆以姑苏辙（-u）重砸第四拍，满座皆惊。'
  },
  {
    id: 'lyr-wen',
    performer: '闻一多 · 《留言板檄文》',
    style: '高能硬核 Diss × 句内三押（档案节选）',
    trackRef: '五道口地下 · 92 BPM',
    lines: [
      [
        { text: '把公论板当' },
        { text: '遮羞布', rhymeGroup: 'C' },
        { text: '，满城警笛像' },
        { text: '催命符', rhymeGroup: 'C' }
      ],
      [
        { text: '旧鬼刚埋进' },
        { text: '安阳土', rhymeGroup: 'A' },
        { text: '，新阀又扮作' },
        { text: '翻墙虎', rhymeGroup: 'A' }
      ],
      [
        { text: '别嫌我这张' },
        { text: '嘴太毒', rhymeGroup: 'B' },
        { text: '，你们欠的账' },
        { text: '罪太足', rhymeGroup: 'B' }
      ],
      [
        { text: '锁得住一间' },
        { text: '空大屋', rhymeGroup: 'A' },
        { text: '，锁不住满街' },
        { text: '红蜡烛', rhymeGroup: 'A' }
      ]
    ],
    rhymeLegend: [
      { group: 'A', label: 'A组 · 句内严格三押（安阳土/翻墙虎 · 空大屋/红蜡烛）' },
      { group: 'B', label: 'B组 · 句内三押+双关（ui · ai · u：嘴太毒 / 罪太足）' },
      { group: 'C', label: 'C组 · 姑苏辙句内单押（-u：布 / 符）' }
    ],
    phoneticNote: '钱玄同批注：此段为删去粗口后的警厅备案本；“安阳土”指1916年8月归葬安阳之袁世凯，通篇收束于 -u 韵并连发三组句内三押，火力极猛。'
  },
  {
    id: 'lyr-puyi',
    performer: '溥仪 · 《锯掉门槛》',
    style: '少年叛逆 Lo-Fi 说唱（档案节选）',
    trackRef: '康河黄昏蓝调 · 82 BPM',
    lines: [
      [
        { text: '九千间屋子没一扇窗，太监天天念' },
        { text: '祖宗章', rhymeGroup: 'A' }
      ],
      [
        { text: '我锯了门槛骑脚踏车，半夜摸黑爬' },
        { text: '红城墙', rhymeGroup: 'A' }
      ],
      [
        { text: '电话拨通找胡博士，别叫我皇上叫' },
        { text: '小亨利', rhymeGroup: 'B' }
      ],
      [
        { text: '梅哥拔了我那丛花，却教我听懂' },
        { text: '自由意', rhymeGroup: 'B' }
      ]
    ],
    rhymeLegend: [
      { group: 'A', label: 'A组 · 江阳辙单押（-ang：章 / 墙）' },
      { group: 'B', label: 'B组 · 衣期辙单押（-i：利 / 意）' }
    ],
    phoneticNote: '赵元任批注：小皇上押韵虽还停留在单字尾韵，但口语节奏自然天成——从“锯门槛”“养心殿电话”到“御花园拔花”，字字透着少年心气。'
  }
];

export const BULLETIN_RECORDS: BulletinRecord[] = [
  {
    id: 'bul-01',
    docNo: '网监截字·0505-A',
    channel: '京师电讯公论板（微博）',
    timestamp: '民国八年五月五日 23:14',
    authorHandle: '@清华_闻家骅（实名未藏）',
    realIdentity: '闻一多（臭嘴王）',
    characterId: 'wenyiduo',
    stampText: '着即拘捕',
    stampVariant: 'vermilion',
    headline: '【置顶热帖·已被删】致北洋诸位“大帅”的公开问候',
    segments: [
      { text: '巴黎和会的电文全北京都看见了，你们还有脸派条子往学生堆里扔美制催泪弹？' },
      { text: '袁世凯死在安阳土里三年了，留下的这帮徒子徒孙倒青出于蓝！', redacted: true },
      { text: '点名问一句：段祺瑞、冯国璋、张作霖、阎锡山——你们兜里的银票哪一张不是刮的百姓骨血？' },
      { text: '（此处原帖含三十七字极端激烈粗口，斥责警厅总监吴炳湘与卖国密约）', redacted: true },
      { text: '有种别删帖，今夜五道口地下见真章！' }
    ],
    replies: [
      {
        handle: '@王敬轩_守旧老叟（马甲）',
        characterId: 'qianxuantong',
        text: '呜呼！狂生悖逆，竟敢以白话俚语冒犯上官！诸君快来看他究竟说了些什么——（附原帖全文转发镜像三份）'
      },
      {
        handle: '@狂野笔神_鲁迅',
        characterId: 'zhoushuren',
        text: '骂得痛快，可惜连门牌号都挂在额头上。铁屋子里喊醒了人，自己先记得把窗户推开。'
      }
    ],
    censorNote: '京师警察厅特务科批：此帖两小时内转发逾万。查系清华学生闻多（家骅）实名所发，即刻签发甲等拘票；另查“王敬轩”似骂实转，一并列入监控。'
  },
  {
    id: 'bul-02',
    docNo: '电监密字·0327-B',
    channel: '养心殿电话监听笔录',
    timestamp: '民国八年三月廿七日 21:40',
    authorHandle: '主叫：紫禁城内廷专线 #001',
    realIdentity: '爱新觉罗·溥仪（Henry）',
    characterId: 'puyi',
    stampText: '宫禁绝密',
    stampVariant: 'emerald',
    headline: '【监听抄件】养心殿 → 北大胡适宅 深夜通话节录',
    segments: [
      { text: '“喂？你是胡博士啊？好极了，你猜我是谁？……甭猜了，我是宣统啊！别挂别挂，叫我亨利也行。”——' },
      { text: '“庄师傅刚替我把那两罐西洋喷漆带进来了，明晚丑时神武门西侧暗门，我让小太监留了缝。”', redacted: true },
      { text: '“记得叫上梅哥！他上次说只要不往老百姓墙上乱画，就陪我去天安门城墙根试一把。”——' },
      { text: '“哦对了，别告诉梅哥我在御花园西角花盆里种了点红花，等开了花换两张爵士黑胶请你听！”', redacted: true }
    ],
    replies: [
      {
        handle: '被叫：胡适（适之）',
        characterId: 'hushi',
        text: '“……皇上，您这电话打得比五道口的警笛还吓人。纸模小曼已经裁好了，明晚别穿您那件带龙纹的马褂出来！”'
      }
    ],
    censorNote: '内务府与警厅交涉注：事涉清室优待条件体面，本条监听记录严禁外泄；另已派人暗查天安门西侧墙面，发现未知“XUAN-T”字样彩漆，连夜粉刷覆盖。'
  },
  {
    id: 'bul-03',
    docNo: '网监截字·1918-C',
    channel: '京师电讯公论板（微博）',
    timestamp: '民国七年春 · 归档旧案',
    authorHandle: '@王敬轩（实为钱玄同马甲）',
    realIdentity: '钱玄同（双簧客）',
    characterId: 'qianxuantong',
    stampText: '双簧引流',
    stampVariant: 'cobalt',
    headline: '【旧案复盘】“白话狂吠”双簧骂战与地下声浪破圈',
    segments: [
      { text: '《新青年》与西郊那群穿长衫打碟的狂徒，弃文言、废旧礼、倡白话、押洋韵，实乃“狂吠之言”！' },
      { text: '（特务科事后破译：发帖人“王敬轩”与回帖驳斥万余言之记者实系同一阵营，系钱玄同自导自演以引爆全城关注度。）', redacted: true }
    ],
    replies: [
      {
        handle: '@04_WIRE（李尧棠）',
        characterId: 'liyaotang',
        text: '技术部报备：网管顺着“王敬轩”的假地址查了三天，结果摸到了一间废弃茶馆。'
      }
    ],
    censorNote: '史实对照注：原型为1918年钱玄同化名“王敬轩”与刘半农在《新青年》合演的真实“双簧信”事件，本世界观将其转化为早期“信息游击战”经典战例。'
  }
];

export const RESCUE_STEPS: RescueStep[] = [
  {
    phase: 'T-10 min',
    time: '01:50',
    title: '断电控摄 · 盲区制造',
    operator: '李尧棠（阿甘）',
    characterId: 'liyaotang',
    gear: '月饼盒信号干扰器 · 笔记本电脑',
    detail: '潜入看守所后巷接入外网，切断两条主街与监狱大门摄像头，注入十分钟前空街循环画面。'
  },
  {
    phase: 'T+00 min',
    time: '02:00',
    title: '烟幕掩护 · 格斗破门',
    operator: '梅贻琦（月涵）',
    characterId: 'meiyiqi',
    gear: '走私烟雾弹 · 古泰拳/拳击',
    detail: '摘下玳瑁眼镜投掷双枚烟雾弹封锁哨塔视线，以利落近身搏击放倒门廊卫兵，严禁伤及无辜。'
  },
  {
    phase: 'T+03 min',
    time: '02:03',
    title: '非致命突击 · 救出重犯',
    operator: '徐志摩（槱森）',
    characterId: 'xuzhimo',
    gear: '闪光弹 · 远程电击枪 · 麻醉针管',
    detail: '借闪光弹致盲走廊守卫，以电击枪与麻醉针管迅速制敌，打开牢门背出满嘴还在骂军阀的闻一多。'
  },
  {
    phase: 'T+06 min',
    time: '02:06',
    title: '双线载具 · 冲卡突围',
    operator: '胡适 ＆ 梁启超',
    characterId: 'liangqichao',
    gear: '改装摩托 · 重型越野车',
    detail: '胡适骑摩托拉响假警笛向东城引开追兵，梁启超驾越野车哼着西皮导板载众人冲破西郊路障直奔五道口。'
  },
  {
    phase: 'T+45 min',
    time: '02:45',
    title: '易容转移 · 假证南下',
    operator: '陆小曼（白孔雀）',
    characterId: 'luxiaoman',
    gear: '缀玉轩戏班易容箱 · 伪造通行证',
    detail: '启用梅兰芳赴日前留下的戏装行头完成乔装，由陆小曼交付化名通行证，安排胡适次日暂赴上海避风头。'
  }
];

export const SECRET_HOOKS: SecretHook[] = [
  {
    code: '钩子 01',
    title: '《天安门西墙·三分钟夜涂案》完整复盘',
    summary: '1919年3月28日丑时，陆小曼提前裁好镂空纸模，庄士敦在毓庆宫以“夜读莎士比亚”打掩护，溥仪贿赂神武门小太监钻出暗门，与梅贻琦、胡适汇合。三人仅用180秒在天安门西侧红墙喷出“还我岁费 / 废除密约 / XUAN-T”涂鸦。撤离时险些撞上巡警，恰逢夜饮归来的辜鸿铭拖着长辫以流利英语训斥巡警，意外替三人解围。',
    involved: '溥仪 · 梅贻琦 · 胡适 · 陆小曼 · 庄士敦 · 辜鸿铭'
  },
  {
    code: '钩子 02',
    title: '《延禧宫“水晶宫”地下黑胶电台》',
    summary: '1911年停建、1917年遭炸弹波及的紫禁城“水晶宫”废墟，拥有绝佳的钢铁玻璃混响结构。后续可扩展：李尧棠协助溥仪在此架设一台“仅于半夜两点在北京城内可收听”的幽灵短波电台，轮播赵元任编曲、梅兰芳假声采样的五道口地下母带。',
    involved: '溥仪 · 李尧棠 · 赵元任 · 梅兰芳'
  },
  {
    code: '钩子 03',
    title: '《上海租界·避风头新篇章（1919夏—1920）》',
    summary: '胡适南下上海后，与先期抵达的地下印刷网汇合；与此同时，1919年12月冯国璋病逝、1920年7月直皖战争爆发，京师警察厅总监吴炳湘倒台——谁会接管这份《甲字绝密案卷》？',
    involved: '胡适 · 吴炳湘 · 段祺瑞 · 蔡元培'
  },
  {
    code: '钩子 04',
    title: '《教育部300元月俸与“无间道”支线》',
    summary: '周树人（鲁迅）在掏枪案后仍留在北洋教育部，表面抄古碑、审戏曲，实则利用社会教育司第一科科长职权，将多份“查禁唱片令”故意压在公文堆底延迟三天发出。',
    involved: '周树人 · 钱玄同 · 梅贻琦'
  },
  {
    code: '钩子 05',
    title: '《1920重返剑桥与双女主交汇》',
    summary: '随时间线推至1920年，真实历史中的徐志摩赴英、林徽音游欧与陆小曼出任北洋外交部翻译三条线将正式交汇；而留居北京的梁思成、闻一多与朱自清则面临清华园内的全新风暴。',
    involved: '徐志摩 · 林徽音 · 陆小曼 · 梁思成'
  }
];
