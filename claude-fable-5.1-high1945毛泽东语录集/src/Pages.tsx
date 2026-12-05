import { useEffect, useMemo, useState } from "react";
import { yulu } from "./content/yulu";
import { useReveal } from "./lib";

function Shell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  useEffect(() => { window.scrollTo({ top: 0 }); document.title = `${title} · 白紙本`; }, [title]);
  return (
    <main className="relative">
      <div
        className="fixed inset-x-0 top-0 z-40 border-b border-[var(--line)] backdrop-blur-md"
        style={{ background: "color-mix(in srgb, var(--paper) 82%, transparent)" }}
      >
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5 sm:px-8">
          <a href="#/" className="font-kai text-base tracking-[0.3em] hover:text-[var(--vermilion)]">白紙本</a>
          <nav className="flex gap-5 text-xs tracking-[0.25em] text-[var(--muted)]">
            <a href="#/read/00" className="hover:text-[var(--vermilion)]">正文</a>
            <a href="#/yulu" className="hover:text-[var(--vermilion)]">語錄集</a>
            <a href="#/notes" className="hover:text-[var(--vermilion)]">史实与虚构</a>
          </nav>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-28 sm:px-8">
        <header className="anim-fade-up mb-12 border-b border-[var(--line)] pb-8">
          <div className="text-xs tracking-[0.35em] text-[var(--muted)]">{sub}</div>
          <h1 className="mt-3 text-4xl font-bold tracking-[0.2em]">{title}</h1>
        </header>
        {children}
      </div>
    </main>
  );
}

/* ---------- 附一：語錄集全文 ---------- */
export function YuluPage() {
  const [q, setQ] = useState("");
  const list = useMemo(() => (q.trim() ? yulu.filter((i) => i.s.includes(q.trim())) : yulu), [q]);
  useReveal([list.length]);
  return (
    <Shell title="語錄集" sub="附一 · 那本白纸书的全文 · 九十九条">
      <p className="anim-fade-up delay-1 mb-8 text-sm leading-7 text-[var(--muted)]">
        小说中那本小书的全部内容，依一九四五年的印法排成繁体。书上没有作者、出版处和年月。其中若干词语——“量化寬鬆”“逆週期調節”“網絡輿論場”“黑客”“硅片”“福柯”——在当时的中文里并不存在，小说中的读者把它们当作“译者硬凑出来的词”，读者诸君不妨也这样读。
      </p>
      <div className="anim-fade-up delay-2 mb-10">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="在九十九条中检索（繁体）…"
          className="w-full border-b border-[var(--line)] bg-transparent py-2 font-kai text-base outline-none placeholder:text-[var(--muted)] focus:border-[var(--vermilion)]"
        />
        <div className="mt-2 text-xs tracking-[0.2em] text-[var(--muted)]">{list.length} 条</div>
      </div>
      <ol className="space-y-7">
        {list.map((i) => (
          <li key={i.n} className="reveal flex gap-5">
            <span className="font-kai mt-1 w-10 shrink-0 text-right text-sm text-[var(--vermilion)]">{i.n}</span>
            <p className="font-kai text-[1.05rem] leading-[2]" style={{ textAlign: "justify" }}>{i.s}</p>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

/* ---------- 附二：史实与虚构 ---------- */
const facts: { h: string; items: string[] }[] = [
  {
    h: "一、这部小说做了什么",
    items: [
      "题设：一九四五年八月十五日，毛泽东在延安得到一本来历不明、印在一种当时不存在的白纸上的《语录集》。书的内容就是本站附一所录的九十九条——一部激进个人主义的反国家宣言。小说不解释书从哪里来，只追问它被怎样读、它改变了什么。",
      "方法：沿真实日历写。能查证的日期、地点、人物、原话，都尽量按史料；查不到的地方，是小说。本页逐条划界。",
      "小说的核心判断不是虚构的：那本书的若干句式（“誰是我們的朋友”“叛國無罪，抗法有理”“紙老虎”“鐵屋子”“失去的只是鎖鏈”“一群惡魔在歷史上空盤旋”）确实是对毛泽东、鲁迅与《共产党宣言》句法的倒置；书中“紅色資本家”“從勝利走向勝利”“歷史虛無主義”等词，确实只能产生于一九四九年之后的语境。一个一九四五年的读者由此推断“此书成于吾辈胜利之后”，是合理的推理，不是作者的偷换。",
    ],
  },
  {
    h: "二、查证过的史实（小说中按原样使用）",
    items: [
      "一九一七至一八年，毛泽东在泡尔生《伦理学原理》（蔡元培译）上写有约一万二千字批语，其中有“個人有無上之價值……故教會、資本家、君主、國家四者，同為天下之惡魔也”，以及“事固先有個人而後有團體……團體無意思，其有意思仍係集合個人之意思也”。这是小说“砖与墙”一章的真实依据。",
      "一九一九年《民众的大联合》中分“马克思”与“克鲁泡特金”两派、倾向后者的段落；一九二〇年《湖南建设问题的根本问题——湖南共和国》及《反对统一》中“建设许多小中国”“二十七个国”的主张；一九二〇年十二月致蔡和森信中“俄国式的革命，是无可如何的山穷水尽诸路皆走不通了的一个变计”；一九三六年对斯诺谈及朱谦之与无政府主义，均为实有。",
      "一九四五年八月十四、二十、二十三日蒋介石三封电报及其中“期待之殷，有如饥渴”等语；八月十六日、二十二日毛的两封复电原文；八月二十三日政治局扩大会议决定刘少奇代理、增补陈云、彭真为候补书记；毛所说“坐班房也好，可以读点书”。",
      "七月初黄炎培等六人访延安及“周期率”问答原话；八月十日夜延安举火把庆祝；八月二十八日周恩来的盔式帽、C-47、赫尔利与张治中同机；下午抵九龙坡、书面谈话；当晚八时半林园宴会；次日清晨二人在林园园中偶遇散步（见多种回忆，属轶事）。",
      "桂园为张治中宅，白天办公、夜宿红岩；柳亚子九月二日来访及其“阔别羊城十九秋”诗；十月七日毛抄《沁园春·雪》并附“初到陕北看见大雪时填过一首词”信；十一月十四日《新民报晚刊》刊出、蒋命人填词相抗；郭沫若赠表；九月二十日大公报宴与“炉灶”对答；对陈立夫“逼上梁山”语。",
      "上党战役（九月十日至十月十二日）、邯郸战役与高树勋起义、“向北发展，向南防御”均按史。重庆谈判期间毛蒋会面十一次；十月八日张治中在军委会礼堂饯行，毛讲话以“蒋委员长万岁”一个口号作结（据《大公报》十月九日报道）；十月九日毛夜宿林园与蒋长谈；十月十日《会谈纪要》在桂园签字，签字者如小说所列；十一日蒋与毛共进早餐后送行，张治中陪送回延安。",
      "蒋介石日记中“毛泽东果应召来渝，此虽威德所致，而实上帝所赐也”“诚恳、忍耐”转为“拘留、审判”的考虑、送走毛后“阴阳怪气，绵里藏针”“断定其人绝无成事之可能”等语，据杨天石等学者对蒋日记的引述。蒋对陈布雷说毛在他面前绝不抽烟一事，流传甚广，小说只写毛的行为，不引蒋语。",
      "十月十七日延安干部会上“纸上的东西并不等于现实的东西”“一支枪、一粒子弹都不能交”；十一月中旬毛病倒（全身发抖、手脚痉挛、冷汗、不能成眠），延安仅余傅连暲、金茂岳、黄树则三位医生，师哲电斯大林求医，刘少奇主持日常工作；一九四六年一月七日苏联飞机载阿洛夫、米尔尼科夫两位医生与毛岸英抵延安，毛抱病到机场，父子两日后岸英即吃大灶、开春赴吴满有处“劳动大学”、斯大林赠枪。",
      "政协会议（一九四六年一月十日至三十一日）代表构成；二月一日“和平民主新阶段”指示为刘少奇起草；四月八日王若飞、博古、叶挺一家、邓发、黄齐生等十七人机毁于兴县黑茶山；毛题“为人民而死，虽死犹荣”；四月十九日延安三万人追悼。",
      "王实味一九四二年《野百合花》（“衣分三色，食分五等”），毛打马灯看壁报并问“是王实味挂帅还是马克思挂帅”，一九四三年四月被社会部逮捕，关押期间在枣园糊火柴盒，供认“托派中央委员”，一九四六年定为“反革命托派奸细分子”。——以下是分岔点，见第四节。",
      "《论人民民主专政》一九四九年六月三十日成稿、七月一日《人民日报》刊出；小说中直接引用的“你们独裁。可爱的先生们，你们讲对了，我们正是这样”“你们不仁。正是这样”“你们不是要消灭国家权力吗？我们要，但是我们现在还不要，我们现在还不能要”及其后文，均为原文。",
      "一九六四年一月总政治部印发十六开、白皮红字的《毛主席语录二百条》征求意见本，五月一日正式出版；条目下均注出处与日期；首条出自一九五四年一届人大开幕词。胡乔木一九六一年起病休；田家英一九六六年五月二十三日死于永福堂。",
    ],
  },
  {
    h: "三、小说的发明",
    items: [
      "那本白纸书本身，及它出现在枣园的方式。叶子龙送书、周恩来瞥见书边、胡乔木被问“红色资本家”、王若飞在红岩读书并奉命查纸、书随王若飞在黑茶山焚毁——全部虚构。",
      "毛的全部批注（繁体朱批）为虚构，但口气依据他历年读书批语的习惯（短句、断语、反问）。《主席病中口授数条》与胡乔木两个笔记本为虚构。",
      "林园夜话一章中毛蒋二人的对话为虚构。其中蒋的论点（“自由太多”“一盘散沙”“国家至上民族至上”“没有国哪有家”）取自孙中山《三民主义》与蒋《中国之命运》的真实主张；黄炎培亦曾问蒋“周期率”一说，为小说假设。蒋日记末尾“共党之不可与同群也”一句的位置为小说安排。",
      "毛与王实味在后沟院中对视、毛对康生两次说“不要死人”——虚构。香山删去的那一段“要有一个期限”——虚构。乔木所记“未听”、毛所书“仍未聽”——虚构。",
      "李讷在扉页上画火把，毛将画夹入书中——虚构。杨开慧、朱谦之、吴满有等处的回忆，事实为真，心理为小说。",
    ],
  },
  {
    h: "四、世界线从哪里分岔",
    items: [
      "分岔一：王实味。史实中，一九四七年七月一日夜，他在晋绥兴县被秘密处决，时年四十一岁；毛一九六二年称“那是保安机关在行军中间自己杀的，不是中央的决定”，又说“就把他放在那里吧，让他劳动去吧，杀了不好”。小说让毛在一九四五年八月与一九四六年三月两次把这句话提前说出并留案，于是一九四九年他在东北书店的译者名单里活着。这是全书唯一一个被救下来的人，作者有意只救一个。",
      "分岔二：《论人民民主专政》多写了一段，又被作者自己抽掉。发表的文本与史实完全一致；分岔只发生在一页稿纸和一个文件袋里。小说认为，这是一个这样的人在一九四九年六月最可能做出的事：写了，而且不发。",
      "分岔三：一九六四年，毛对田家英说“每一句话下面都要有出处”。史实中《语录》确实每条注出处；小说只是把这一事实追溯为一个人的坚持。",
      "没有发生的分岔：重庆谈判的进程、内战的爆发、一九四九年的结果、朝鲜，小说一概未动。那本书没有告诉他任何关于个人命运的事，这是它的题中之义——一本只承认个人实在的书，从头到尾没有一个人名。",
    ],
  },
  {
    h: "五、存疑与未能核实之处",
    items: [
      "毛岸英返延安日期，师哲回忆作一九四五年十二月初，党史年谱作一九四六年一月七日，小说从年谱。",
      "“蒋委员长万岁”一说另有“下飞机即呼”之传，无当日报道佐证，小说不取。林园清晨偶遇、郭沫若赠表、赫尔利战嚎均属回忆性轶事，小说采用但不加渲染。",
      "一九四五年枣园是否通电、《鲁迅全集》一九三八年版的装帧颜色、王若飞在法国的具体工种，作者未能逐一核到原始材料，行文已作模糊处理。",
      "所有对话，除注明“原文”者外，均为小说。所有心理活动，均为小说。",
    ],
  },
];

export function NotesPage() {
  useReveal([]);
  return (
    <Shell title="史实与虚构" sub="附二 · 作者说明">
      <div className="space-y-14">
        {facts.map((sec) => (
          <section key={sec.h}>
            <h2 className="reveal mb-6 text-xl font-bold tracking-[0.15em]">{sec.h}</h2>
            <ul className="space-y-5">
              {sec.items.map((it, i) => (
                <li key={i} className="reveal flex gap-4 text-[1rem] leading-[1.95] text-[var(--ink-2)]" style={{ textAlign: "justify" }}>
                  <span className="mt-[0.9em] h-1 w-1 shrink-0 rounded-full bg-[var(--vermilion)]" />
                  <p>{it}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section className="reveal border-t border-[var(--line)] pt-10 font-kai text-[var(--muted)]">
          <p className="leading-9">
            一本说只有个人才是实在的书，里面没有一个个人。一个用集体的名义做事的人，读完它，救了一个人。小说想写的，是这两件事中间那一点点距离。
          </p>
        </section>
      </div>
    </Shell>
  );
}
