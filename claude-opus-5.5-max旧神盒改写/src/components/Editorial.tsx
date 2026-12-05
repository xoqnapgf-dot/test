import { designNotes, judgement, sourceFacts, sourceNodes, styleRules, principles, timeline, relations, characters } from "../data";
import { series, volumes } from "../data";
import { Arrow, Diamond, NoTopBox, SectionHead, Seal } from "./ui";

export function Judgement() {
  return (
    <section id="judgement" className="relative border-t border-[var(--line)] py-20 md:py-28" aria-labelledby="judgement-title">
      <div className="shell">
        <SectionHead
          index="00"
          kicker="判断 / JUDGEMENT"
          title={<span id="judgement-title">先判断，<br className="hidden md:block" />再动笔。</span>}
          lede={
            <>
              <p>
                这份材料不是一部小说，而是一份以“阶段、盒子、循环”为骨架的世界观目录。它没有人物、对白、场景，也没有一个能站在最后解释一切的人。
              </p>
              <p className="mt-3">
                所以真正要改编的，不是它的“无限大”，而是它反复证明的那个处境：<span className="text-[var(--ink)]">任何自称完整的解释，都只是上一层的局部；任何审判，都可能成为更高处某个人的素材。</span>
              </p>
            </>
          }
          aside={
            <div className="border-l border-[var(--line-strong)] pl-4 text-[12px] leading-[1.9] text-[var(--muted)]">
              <div className="small-caps mb-2 text-[var(--copper)]">本次取舍</div>
              <p>主体：叙事重制。</p>
              <p>载体：可读的创作档案。</p>
              <p>不写：宇宙大战、无限力量、设定解说。</p>
              <p>保留：原案件、原人物、原时间线。</p>
            </div>
          }
        />

        <div className="mt-14 border-t border-[var(--line-strong)] md:mt-20">
          {judgement.map((row, i) => (
            <div key={row.k} className="grid gap-3 border-b border-[var(--line)] py-6 md:grid-cols-12 md:gap-6 md:py-7">
              <div className="md:col-span-2">
                <span className="folio text-[var(--copper)]">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="serif text-lg leading-snug md:col-span-3 md:text-xl">{row.k}</h3>
              <p className="serif text-[15px] leading-[1.8] md:col-span-4 md:text-[16px]">{row.v}</p>
              <p className="text-[12.5px] leading-[1.9] text-[var(--muted)] md:col-span-3">{row.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-12 md:items-start">
          <blockquote className="md:col-span-7">
            <p className="quote max-w-[27ch]">
              把宇宙写大是容易的。<br />
              难的是让一个十三岁的孩子，<br />
              在一个下午里，决定谁该喝那瓶水。
            </p>
          </blockquote>
          <div className="md:col-span-4 md:col-start-9">
            <div className="small-caps mb-3 text-[var(--copper)]">由此确定的三条底线</div>
            <ul className="space-y-3 text-[13px] leading-[1.9]">
              <li className="flex gap-3 border-b border-[var(--line)] pb-3"><span className="folio pt-1 text-[8px] text-[var(--copper)]">A</span><span>设定必须能变成一件物：瓶、纸、钥匙、账本、一扇会进水的门。</span></li>
              <li className="flex gap-3 border-b border-[var(--line)] pb-3"><span className="folio pt-1 text-[8px] text-[var(--copper)]">B</span><span>每一层解释都要有受益人；没有受益人的解释是装饰。</span></li>
              <li className="flex gap-3"><span className="folio pt-1 text-[8px] text-[var(--copper)]">C</span><span>不替读者下结论。让选择发生在人物身上，代价也落在人物身上。</span></li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SourceAnatomy() {
  return (
    <section id="source" className="border-y border-[var(--line)] bg-[var(--paper-2)] py-20 md:py-28" aria-labelledby="source-title">
      <div className="shell">
        <SectionHead
          index="01"
          kicker="原典 / SOURCE"
          title={<span id="source-title">一份没有主角的<br className="hidden md:block" />世界目录。</span>}
          lede={
            <p>
              原文的体量极大，却没有一个人可以爱、可以恨、可以替他做选择。它能提供的是结构，不是情节。以下七个命题，是我认为真正可以长成小说的部分。
            </p>
          }
          aside={
            <div className="space-y-1 border border-[var(--line)] bg-[rgba(255,252,244,.45)] p-4 text-[11px] leading-[1.8] text-[var(--muted)]">
              <div className="flex justify-between gap-4"><span>源文件</span><span className="text-[var(--ink)]">{sourceFacts.bytes}</span></div>
              <div className="flex justify-between gap-4"><span>自然段</span><span className="text-[var(--ink)]">约 60</span></div>
              <div className="flex justify-between gap-4"><span>编号阶段</span><span className="text-[var(--ink)]">12+</span></div>
              <div className="flex justify-between gap-4"><span>人物 / 对白</span><span className="text-[var(--ink)]">0 / 0</span></div>
              <div className="mt-2 border-t border-[var(--line)] pt-2">现有小说：{sourceFacts.novel}</div>
            </div>
          }
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <figure className="lg:sticky lg:top-24">
              <div className="relative overflow-hidden border border-[var(--line-strong)] bg-[var(--ink)]">
                <img src="./images/fold.jpg" alt="旧纸层之间的一线冷光，树根穿过纸页，旁有一枚红色印痕" className="aspect-[3/4] w-full object-cover opacity-90" loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(12,17,14,.58),transparent_45%)]" />
                <figcaption className="absolute inset-x-0 bottom-0 p-5 text-[var(--cream)]">
                  <div className="folio mb-2 text-[8px] text-[var(--copper-light)]">PLATE 01 / 纸与门</div>
                  <p className="max-w-[24ch] text-[13px] leading-[1.8] text-[rgba(242,236,223,.86)]">纸层之间的一线光。原典的“第一扇门”，在小说里是一间会被水淹掉的旧档案室。</p>
                </figcaption>
              </div>
              <div className="mt-4 flex items-start gap-3 border-t border-[var(--line)] pt-3">
                <NoTopBox className="mt-1 h-6 w-6 shrink-0 text-[var(--copper)]" />
                <p className="text-[11px] leading-[1.8] text-[var(--muted)]">
                  “旧神盒世界”不是小说里的预言书。它是一份由大人发起、孩子续写、后来被用来藏账的手稿。这是全系列最重要的一次降维。
                </p>
              </div>
            </figure>
          </div>

          <div className="lg:col-span-8">
            <div className="mb-6 border-l-2 border-[var(--vermilion)] bg-[rgba(158,69,49,.055)] px-4 py-3 text-[12.5px] leading-[1.9]">
              <span className="small-caps mr-2 text-[var(--vermilion)]">注意</span>
              原文没有人物与情节。下文中的“人物”，全部来自本项目现有的《罪恶世界·第一卷 第八瓶水》定稿；原典只提供结构。
            </div>
            <div className="border-t border-[var(--line-strong)]">
              {sourceNodes.map((node) => (
                <article key={node.id} className="grid gap-5 border-b border-[var(--line)] py-7 md:grid-cols-12 md:gap-6">
                  <div className="md:col-span-3">
                    <div className="folio mb-3 flex items-center gap-2 text-[var(--copper)]">
                      <span>{node.id}</span>
                      <Diamond className="h-1.5 w-1.5 opacity-60" />
                    </div>
                    <h3 className="serif text-[18px] font-bold leading-snug">{node.label}</h3>
                  </div>
                  <div className="md:col-span-9">
                    <blockquote className="quote border-l border-[var(--line-strong)] pl-4 text-[15px] leading-[1.85] text-[var(--ink)] md:text-[17px]">
                      “{node.quote}”
                    </blockquote>
                    <p className="mt-4 text-[13px] leading-[1.95] text-[var(--muted)]">{node.reading}</p>
                    <dl className="mt-4 grid gap-3 border-t border-[var(--line)] pt-4 md:grid-cols-2 md:gap-6">
                      <div>
                        <dt className="small-caps mb-1 text-[var(--copper)]">进入小说</dt>
                        <dd className="text-[12.5px] leading-[1.9]">{node.device}</dd>
                      </div>
                      <div>
                        <dt className="small-caps mb-1 text-[var(--copper)]">回收位置</dt>
                        <dd className="text-[12.5px] leading-[1.9]">{node.payoff}</dd>
                      </div>
                    </dl>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-7 flex items-start gap-4 bg-[var(--ink)] p-5 text-[var(--cream)]">
              <span className="folio shrink-0 text-[9px] text-[var(--copper-light)]">NOTE</span>
              <p className="max-w-[62ch] text-[12.5px] leading-[1.95] text-[rgba(242,236,223,.72)]">
                原典最后一课不是“一切皆无意义”，而是“任何终局都只是另一个起点”。小说把它翻译成一句更冷的话：<span className="text-[var(--cream)]">不要把自己当成任何人的最后一层。</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TimelineSection() {
  return (
    <section id="timeline" className="border-y border-[var(--line)] bg-[var(--paper-2)] py-20 md:py-28" aria-labelledby="timeline-title">
      <div className="shell">
        <SectionHead
          index="08"
          kicker="时间 / TIMELINE"
          title={<span id="timeline-title">时间不是背景。<br className="hidden md:block" />时间是证物。</span>}
          lede={<p>所有关键节点都能在正文中找到对应物：一个生日、一张签收单、一段三十八秒的视频、一次洪水预警。时间线不是装饰，它决定了哪一句话在法庭上站得住。</p>}
          aside={
            <div className="border-t border-[var(--line-strong)] pt-3 text-[12px] leading-[1.9] text-[var(--muted)]">
              <p>卷一：2016 / 2026</p>
              <p>卷二：2026 夏</p>
              <p>卷三：2027—2028</p>
              <p className="mt-2 text-[var(--copper)]">注：2026—2028 的程序细节仍需专业审校。</p>
            </div>
          }
        />
        <div className="mt-14 border-t border-[var(--line-strong)]">
          {timeline.map((row) => (
            <div key={row.year} className="grid gap-4 border-b border-[var(--line)] py-6 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-2">
                <span className="serif text-xl font-bold tracking-tight text-[var(--copper)] md:text-2xl">{row.year}</span>
              </div>
              <ul className="space-y-2.5 md:col-span-10">
                {row.items.map((item) => (
                  <li key={item} className="flex gap-3 text-[13px] leading-[1.9] md:text-[13.5px]">
                    <span className="mt-[0.85em] block h-px w-4 shrink-0 bg-[var(--line-strong)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RulesSection() {
  return (
    <section id="rules" className="dark py-20 md:py-28" aria-labelledby="rules-title">
      <div className="shell">
        <SectionHead
          dark
          index="09"
          kicker="纪律 / DISCIPLINE"
          title={<span id="rules-title">先把“不能写”<br className="hidden md:block" />钉在墙上。</span>}
          lede={<p>一本讨论“没有最终答案”的小说，最容易滑向两件事：故弄玄虚，和替读者总结。以下规则不是风格建议，是硬约束。</p>}
          aside={
            <div className="border border-[rgba(242,236,223,.18)] p-4">
              <div className="small-caps mb-2 text-[var(--copper-light)]">一句话版本</div>
              <p className="text-[13px] leading-[1.9] text-[rgba(242,236,223,.72)]">不写神。写人怎样替神说话，又怎样在最后一刻闭嘴。</p>
            </div>
          }
        />
        <div className="mt-14 grid gap-x-12 gap-y-0 border-t border-[rgba(242,236,223,.2)] md:grid-cols-2">
          {principles.map((p) => (
            <div key={p.no} className="flex gap-5 border-b border-[rgba(242,236,223,.14)] py-6">
              <span className="folio w-6 shrink-0 pt-1 text-[9px] text-[var(--copper-light)]">{p.no}</span>
              <div>
                <h3 className="serif text-lg leading-snug">{p.title}</h3>
                <p className="mt-2 text-[12.5px] leading-[1.95] text-[rgba(242,236,223,.64)]">{p.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="small-caps mb-4 border-b border-[rgba(242,236,223,.2)] pb-3 text-[var(--copper-light)]">文体与执行 / STYLE</div>
            <dl className="border-t border-[rgba(242,236,223,.16)]">
              {styleRules.map((r) => (
                <div key={r.k} className="grid gap-1 border-b border-[rgba(242,236,223,.12)] py-3.5 md:grid-cols-[7rem_1fr] md:gap-4">
                  <dt className="text-[11px] text-[rgba(242,236,223,.46)]">{r.k}</dt>
                  <dd className="text-[12.5px] leading-[1.9] text-[rgba(242,236,223,.8)]">{r.v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <div className="border border-[rgba(204,108,84,.5)] bg-[rgba(158,69,49,.1)] p-5 md:p-6">
              <div className="folio mb-4 flex items-center gap-2 text-[#d99880]">
                <span className="h-1.5 w-1.5 bg-[#d99880]" /> 禁写清单
              </div>
              <ul className="space-y-2.5 text-[12.5px] leading-[1.9] text-[rgba(242,236,223,.82)]">
                {["宇宙大战、无限力量、任何超自然破案", "预知未来的手稿或命运式巧合", "“天生坏种”的儿童", "用死亡完成人物救赎", "以受害者家属的疯癫作为反转", "让角色替作者解释主题", "用“没有真相”给任何现实罪行免责"].map((x) => (
                  <li key={x} className="flex gap-3"><span className="pt-[0.2em] text-[#d99880]">×</span>{x}</li>
                ))}
              </ul>
            </div>
            <div className="mt-5 flex gap-3 border-t border-[rgba(242,236,223,.18)] pt-4 text-[11px] leading-[1.8] text-[rgba(242,236,223,.48)]">
              <NoTopBox className="mt-0.5 h-5 w-5 shrink-0 text-[var(--copper-light)]" />
              <p>敏感内容说明：营地侵害只写制度遮掩，不写细节；不把施害者的创伤当作免罪卡。</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DeliverySection({ buildNote }: { buildNote: string }) {
  return (
    <section id="delivery" className="border-t border-[var(--line)] py-20 md:py-28" aria-labelledby="delivery-title">
      <div className="shell">
        <SectionHead
          index="10"
          kicker="说明 / COLOPHON"
          title={<span id="delivery-title">这份档案的边界。</span>}
          lede={<p>它是一份详细的创作蓝图，不是已经写完的四十万字小说。以下内容区分了“已经核对的”与“仍需专业审校的”，也写清了页面为什么长成这样。</p>}
        />
        <div className="mt-12 grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="small-caps mb-3 border-b border-[var(--line-strong)] pb-2 text-[var(--copper)]">01 / 材料</div>
            <dl className="text-[12.5px] leading-[1.9]">
              <div className="border-b border-[var(--line)] py-3"><dt className="mb-1 text-[var(--muted)]">原典</dt><dd>《旧神盒世界》{sourceFacts.bytes}；{sourceFacts.structure}。{sourceFacts.nature}</dd></div>
              <div className="border-b border-[var(--line)] py-3"><dt className="mb-1 text-[var(--muted)]">人物与本卷骨架</dt><dd>{sourceFacts.novel}</dd></div>
              <div className="border-b border-[var(--line)] py-3"><dt className="mb-1 text-[var(--muted)]">本次交付</dt><dd>{volumes.length} 卷、{series.count} 个叙事单元、{characters.length} 份人物档案、14 条伏笔回收记录、8 瓶水去向表。细纲约三万字符，不含正文。</dd></div>
              <div className="py-3"><dt className="mb-1 text-[var(--muted)]">改编方法</dt><dd>{sourceFacts.method}</dd></div>
            </dl>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <div className="small-caps mb-3 border-b border-[var(--line-strong)] pb-2 text-[var(--copper)]">02 / 设计与依据</div>
            <ul className="space-y-3 text-[12.5px] leading-[1.9]">
              {designNotes.map((note, i) => (
                <li key={note} className="flex gap-3 border-b border-[var(--line)] pb-3">
                  <span className="folio shrink-0 pt-0.5 text-[8px] text-[var(--copper)]">{String(i + 1).padStart(2, "0")}</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-5">
            <div className="small-caps mb-3 border-b border-[var(--line-strong)] pb-2 text-[var(--copper)]">03 / 素材与许可</div>
            <ul className="space-y-3 text-[12.5px] leading-[1.9]">
              <li className="border-b border-[var(--line)] pb-3">三张场景图均为本项目用生成式图像工具制作：档案馆、雨后操场售货机、纸页与朱印。未使用外部摄影素材。</li>
              <li className="border-b border-[var(--line)] pb-3">正文与标题字体为思源宋体 / Noto Serif SC 子集（SIL Open Font License 1.1），已本地内联，无外部字体请求。</li>
              <li className="border-b border-[var(--line)] pb-3">图标全部为手绘 SVG；页面无外链脚本、无 CDN、无在线字体。</li>
              <li>所有人物、学校、公司、地名均为虚构；与现实中同名者无关。</li>
            </ul>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <div className="small-caps mb-3 border-b border-[var(--line-strong)] pb-2 text-[var(--copper)]">04 / 已核与待核</div>
            <ul className="space-y-3 text-[12.5px] leading-[1.9]">
              <li className="border-b border-[var(--line)] pb-3"><strong className="font-bold">已核对：</strong>原典字数与自然段数；现有第一卷的章目、人物、核心物证与时间线；2016年5月13日为星期五；2016年适用的刑法第十七条与“周岁从生日次日起算”；毒鼠强的基本症状与潜伏期（沿用现有定稿）。</li>
              <li className="border-b border-[var(--line)] pb-3"><strong className="font-bold">待专业审校：</strong>2026—2028年的未检程序、追诉时效、减刑、证据保全与搜查令细节；洪亦贤的实习法医权限；具体量刑。正文落笔前应请法律与法医顾问逐条校。</li>
              <li className="border-b border-[var(--line)] pb-3"><strong className="font-bold">未完成：</strong>正文尚未写作。本档案给的是可分章执行的结构、人物弧与伏笔表，不冒充成稿。</li>
              <li>{buildNote}</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-[var(--line-strong)] pt-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-4">
            <Seal char="无" tone="copper" size="md" />
            <div>
              <p className="serif text-lg font-bold">无顶之盒 · 渡州三部曲</p>
              <p className="folio mt-1 text-[8px] text-[var(--muted)]">创作档案 V1.0 / 2026 · 内部审阅稿</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="link-arrow self-start text-[var(--copper)] md:self-auto"
          >
            回到封面 <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}

export function RelationsLedger({ name }: { name?: string }) {
  const rows = name ? relations.filter((r) => r.a === name || r.b === name) : relations;
  return (
    <div className="mt-8 border-t border-[var(--line)]">
      {rows.map((r) => (
        <div key={`${r.a}-${r.b}`} className="grid gap-1 border-b border-[var(--line)] py-3 md:grid-cols-12 md:gap-4">
          <div className="flex items-baseline gap-2 md:col-span-4">
            <span className="serif text-[13.5px] font-bold">{r.a}</span>
            <span className="text-[10px] text-[var(--copper)]">×</span>
            <span className="serif text-[13.5px] font-bold">{r.b}</span>
          </div>
          <div className="folio pt-1 text-[8px] text-[var(--copper)] md:col-span-2">{r.type}</div>
          <p className="text-[12px] leading-[1.8] text-[var(--muted)] md:col-span-6">{r.debt}</p>
        </div>
      ))}
    </div>
  );
}
