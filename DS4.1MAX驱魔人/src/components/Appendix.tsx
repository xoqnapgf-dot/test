import { Check, ExternalLink, FileWarning, ScanSearch } from "lucide-react";
import { assumptions, sources } from "@/data/budget";
import { rightsChecklist } from "@/data/content";
import { Reveal, SectionHeader } from "./ui";
import { cn } from "@/utils/cn";

export function Appendix({ onSummary }: { onSummary: () => void }) {
  return (
    <section id="appendix" className="section section-alt">
      <div className="shell">
        <Reveal>
          <SectionHeader
            index="08"
            kicker="THE FINE PRINT / 附录"
            title={
              <>
                <span className="line">不确定的部分，</span>
                <span className="line">也<em>摆到桌面上。</em></span>
              </>
            }
            lead={
              <>
                <p>
                  这是一份可执行的企划，不是一份已签署的合同。我们区分三类信息：已核实的公开事实、基于行业基准的估算、以及尚未核实的权利与档期。
                  三者不能混在一起讲漂亮话。
                </p>
                <p className="mt-3 mono text-[var(--gilt)]">METHODOLOGY · SOURCES · RIGHTS · UNCERTAINTIES</p>
              </>
            }
          />
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <div className="mono text-[var(--muted)]">01 / RESEARCH METHOD</div>
            <h3 className="mt-2 font-serif text-[1.55rem] font-semibold tracking-[-0.02em]">先读完，再报价。</h3>
            <div className="mt-4 space-y-0">
              {[
                ["获取全文", "从用户提供的 GitHub 文件下载原著；文件 471,087 bytes / 3,525 行，保存为本地工作副本。未依赖在线预览，避免截断。"],
                ["逐章读取", "解析出13章正文 + 版权页 + 书名页；对每章建立人物、地点、案件、物件和未解线索表；关键段落反复回读。"],
                ["结构核算", "官方标注152,653字；本地正文含章节标题/分隔符约152,943字，差异<0.2%。平台标注15章与实际13章不一致，已在改编表中注明。"],
                ["分集推演", "将14个超自然事件与112个关键节点映射到16集；保留108个节点，合并4个节奏性段落，不做整案删除。"],
                ["成本校验", "以公开的剧集/电影预算、视效单镜头报价、演员与导演费、完片担保与返税政策作为锚点，逐项建模；再以分钟成本与总镜头数做交叉检查。"],
                ["视觉转译", "为本企划生成9张AI概念板，仅用于提案视觉方向；正式制作不允许AI生成成片镜头。所有图片保存在本地 images/ 文件夹，相对路径引用。"],
              ].map(([title, body], i) => (
                <div key={title} className="grid grid-cols-[34px_1fr] gap-3 border-b border-[var(--line-soft)] py-3.5 last:border-0">
                  <span className="mono text-[var(--red)]">0{i + 1}</span>
                  <div>
                    <div className="font-serif text-[14px] text-[var(--bone)]">{title}</div>
                    <p className="mt-1 text-[10px] leading-[1.9] text-[var(--bone-dim)]">{body}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="border border-[rgba(167,183,164,.3)] bg-[rgba(167,183,164,.035)] p-4">
                <div className="flex items-center gap-2 text-[var(--celadon)]">
                  <Check size={13} />
                  <span className="mono">VERIFIED / 已核实</span>
                </div>
                <ul className="mt-3 space-y-1.5 text-[10px] leading-[1.8] text-[var(--bone-dim)]">
                  <li>原著实际章节数、主要案件、结局与人物关系。</li>
                  <li>公开可查的剧集/电影预算与单镜头报价区间。</li>
                  <li>Georgia/NY返税政策与Florida无州级激励的现状。</li>
                  <li>10%应急金、完片担保与主流P&A规模。</li>
                </ul>
              </div>
              <div className="border border-[rgba(196,75,51,.3)] bg-[rgba(196,75,51,.03)] p-4">
                <div className="flex items-center gap-2 text-[var(--red)]">
                  <FileWarning size={13} />
                  <span className="mono">NOT VERIFIED / 未核实</span>
                </div>
                <ul className="mt-3 space-y-1.5 text-[10px] leading-[1.8] text-[var(--bone-dim)]">
                  <li>原著影视改编权、数字发行方授权链与改编范围。</li>
                  <li>所列演员/导演的档期、意愿、报价与合同。</li>
                  <li>视效公司正式投标、镜头分解与最终成本。</li>
                  <li>税收返还实际额度、汇率与工会最新费率。</li>
                  <li>中国大陆发行版本能否过审及所需修改。</li>
                </ul>
              </div>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={70}>
            <div className="border border-[var(--line)] bg-white/[0.012] p-5">
              <div className="mono text-[var(--gilt)]">SOURCE CARD / 原著版权信息（页面记录）</div>
              <dl className="mt-3">
                <div className="kv-row"><dt>书名</dt><dd>留美怪谈之驱魔人手记Ⅰ</dd></div>
                <div className="kv-row"><dt>作者</dt><dd>宸彬（张旭彬）</dd></div>
                <div className="kv-row"><dt>出版社</dt><dd>上海社会科学院出版社</dd></div>
                <div className="kv-row"><dt>出版时间</dt><dd>2016-08-17</dd></div>
                <div className="kv-row"><dt>ISBN</dt><dd>9787552014457</dd></div>
                <div className="kv-row"><dt>数字发行</dt><dd>文海容舟 → 番茄免费小说</dd></div>
                <div className="kv-row"><dt>页面标注</dt><dd>完结 / 15章 / 152,653字</dd></div>
                <div className="kv-row"><dt>实际读取</dt><dd>13章正文 / 3,525行</dd></div>
                <div className="kv-row"><dt>状态</dt><dd className="text-[var(--red)]">改编权待核实</dd></div>
              </dl>
              <p className="mt-3 text-[9px] leading-[1.8] text-[var(--muted)]">
                以上版权信息为原著下载文件内的自述，未由出版方二次核验。企划中所有金额、档期与阵容均为概念阶段估算，不构成发行、投资或法律建议。
              </p>
            </div>

            <div className="mt-4 border border-[var(--line)] bg-white/[0.012] p-5">
              <div className="mono text-[var(--red)]">RIGHTS READINESS / 权利尽调</div>
              <div className="mt-3">
                {rightsChecklist.map((item) => (
                  <div key={item.item} className="border-b border-[var(--line-soft)] py-2.5 last:border-0">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[11px] text-[var(--bone)]">{item.item}</span>
                      <span className={cn("tag shrink-0", item.state === "未核实" || item.risk === "高" ? "tag-red" : "tag-gold")}>
                        {item.state}
                      </span>
                    </div>
                    <p className="mt-1 text-[9px] leading-[1.8] text-[var(--muted)]">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="mono text-[var(--red)]">SOURCES / 公开资料</div>
                <h3 className="mt-2 font-serif text-[1.5rem] font-semibold tracking-[-0.02em]">可点开、可复核。</h3>
              </div>
              <ScanSearch size={19} className="text-[var(--gilt)]" />
            </div>
            <div className="mt-4">
              {sources.map((source, i) => (
                <article className="source-item" key={source.title}>
                  <div className="source-num">[{String(i + 1).padStart(2, "0")}]</div>
                  <div>
                    <div className="source-title">{source.title}</div>
                    <p className="source-note">{source.note}</p>
                    <a className="source-link mt-1 inline-flex items-center gap-1" href={source.url} target="_blank" rel="noreferrer noopener">
                      {source.url.length > 92 ? `${source.url.slice(0, 88)}…` : source.url}
                      <ExternalLink size={9} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={70}>
            <div className="mono text-[var(--gilt)]">ASSUMPTIONS / 预算假设</div>
            <h3 className="mt-2 font-serif text-[1.5rem] font-semibold tracking-[-0.02em]">让数字可以被质疑。</h3>
            <div className="mt-4">
              {assumptions.map((item) => (
                <div className="assumption" key={item}>
                  <span className="dot" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 border border-[var(--line)] p-5">
              <div className="mono text-[var(--celadon)]">DELIVERABLES / 本次企划已交付</div>
              <ul className="mt-3 space-y-2 text-[10px] leading-[1.8] text-[var(--bone-dim)]">
                <li>· 完整 16 集分集大纲与节点保留说明</li>
                <li>· 17 科目、双季、单集、分钟、镜头级预算模型</li>
                <li>· 三档制作方案与 <span className="text-[var(--bone)]">$1.395B 推荐方案</span></li>
                <li>· 38 个月加速排期、基地、返税与供应商分工</li>
                <li>· 14 位主要角色的理想选角与备选说明</li>
                <li>· 9 张本地 AI 概念板 + 视觉圣经</li>
                <li>· 权利尽调清单、风险登记与公开来源</li>
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary" onClick={onSummary}>打开摘要</button>
                <button type="button" className="btn btn-ghost" onClick={() => window.print()}>打印 / 存为 PDF</button>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={30}>
          <p className="mt-10 border-t border-[var(--line)] pt-5 text-[9px] leading-[2] text-[var(--muted)]">
            设计说明：本站为企划书/提案网站，不包含成片视频、游戏或真实剧集片段。全部图片为本企划生成的 AI 概念板，仅作视觉方向参考，不是片中画面；图片位于
            <span className="font-mono text-[var(--bone-dim)]"> images/ </span>
            文件夹并以相对路径引用。字体使用 Noto Serif SC / Noto Sans SC / Cormorant Garamond / Inter / IBM Plex Mono，均为 SIL Open Font License，已本地打包。图标来自 lucide-react（ISC）。所有财务数字为2026年美元的预算估算，非正式报价或投资建议。
          </p>
        </Reveal>
      </div>
    </section>
  );
}
