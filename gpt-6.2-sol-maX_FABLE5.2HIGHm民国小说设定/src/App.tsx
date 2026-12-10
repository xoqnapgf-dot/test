import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { ExhibitArt, GrooveWatermark, Icon, InkMark, PostalDrawing, RegisterMark, SectionDrawing } from './Art';
import RecordPlayer from './RecordPlayer';
import { useBeat } from './useBeat';
import { bouts, events, exhibits, gear, glossary, powers, groups, marks, people, rules, sections, sites, type EventEntry, type Group, type Kind, type Reference, type SectionId } from './archive';

type Follow = (event: MouseEvent<HTMLAnchorElement>, target: string) => void;
type Modal = 'index' | 'search' | null;
type Filter = 'all' | Kind;
type SavedView = { y: number; filter: Filter; entryId: string; group: Group; personId: string; siteId: string; exhibitId: string; boutId?: string; openRule: string };
const showCount = 6;
const pad = (number: number) => String(number).padStart(2, '0');

function currentHash() {
  try { return decodeURIComponent(window.location.hash.slice(1)); } catch { return ''; }
}

function viewKey() { return `archive-view:${window.location.pathname}#${currentHash()}`; }

function readReloadView(): SavedView | undefined {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type !== 'reload') return;
  try {
    const stored = window.history.state?.archiveView ?? JSON.parse(window.sessionStorage.getItem(viewKey()) ?? 'null');
    return Number.isFinite(stored?.y) ? stored : undefined;
  } catch { return; }
}

function archiveTarget(target: string): SectionId {
  if (target.startsWith('entry-')) return 'chronicle';
  if (target.startsWith('person-')) return 'roster';
  if (target.startsWith('site-')) return 'places';
  if (target.startsWith('exhibit-')) return 'evidence';
  if (target.startsWith('bout-')) return 'bouts';
  if (target.startsWith('rule-') || target === 'page-end') return 'rules';
  return sections.find((section) => section.id === target)?.id ?? 'cover';
}

type Result = { target: string; title: string; category: string; hint: string; index: string };
const searchIndex: Result[] = [
  ...people.map((person) => ({ target: `person-${person.id}`, category: '人物', title: person.name, hint: person.alias, index: `${person.name} ${person.alias} ${person.role} ${person.line} ${person.profile} ${person.conflict} ${person.history} ${person.material}` })),
  ...events.map((entry) => ({ target: `entry-${entry.id}`, category: marks[entry.kind], title: entry.title, hint: `${entry.date} · ${entry.place}`, index: `${entry.date} ${entry.place} ${entry.title} ${entry.text} ${entry.note}` })),
  ...sites.map((site) => ({ target: `site-${site.id}`, category: '据点', title: site.name, hint: site.location, index: `${site.name} ${site.location} ${site.text} ${site.limit}` })),
  ...exhibits.map((exhibit) => ({ target: `exhibit-${exhibit.id}`, category: '物证', title: exhibit.name, hint: exhibit.material, index: `${exhibit.name} ${exhibit.code} ${exhibit.material} ${exhibit.text} ${exhibit.reading}` })),
  ...bouts.map((bout) => ({ target: `bout-${bout.id}`, category: '对拍', title: `${bout.title} ${bout.sides.join(' × ')}`, hint: `${bout.date} · ${bout.place}`, index: `${bout.code} ${bout.title} ${bout.sides.join(' ')} ${bout.topic} ${bout.verses.map((verse) => verse.lines.join(' ')).join(' ').replace(/[/[\]]/g, '')} ${bout.verdict} ${bout.note}` })),
  ...rules.map((rule) => ({ target: `rule-${rule.id}`, category: '编例', title: rule.title, hint: '编纂规则', index: `${rule.title} ${rule.text} ${rule.aside} ${rule.id === 'medium' ? gear.map((item) => `${item.name} ${item.what} ${item.like}`).join(' ') : ''} ${'history' in rule ? rule.history : ''}` })),
];
const suggested = ['溥仪', '五四', '对拍', '空槽母盘'];

function NotesLinks({ refs, follow }: { refs?: readonly Reference[]; follow: Follow }) {
  if (!refs?.length) return null;
  return <div className="cross-links"><span className="cross-label">互见</span>{refs.map(([target, title]) => (
    <a key={target} href={`#${target}`} onClick={(event) => follow(event, target)}>{title}<Icon name="diagonal" /></a>
  ))}</div>;
}

function StatusMark({ kind }: { kind: Kind }) {
  return <span className={`status-mark mark-${kind}`}>{marks[kind]}</span>;
}

function ChapterHead({ section, numeral, description, children }: { section: Exclude<SectionId, 'cover'>; numeral: string; description: string; children?: ReactNode }) {
  const detail = sections.find((item) => item.id === section)!;
  return (
    <header className="chapter-head">
      <div className="chapter-title">
        <div className="folio"><span>卷{numeral}</span><i /><span className="mono">{detail.english}</span></div>
        <h2 id={`${section}-heading`}>{detail.title}</h2>
        <p>{description}</p>
      </div>
      {children}
    </header>
  );
}

function Brand({ follow, footer = false }: { follow: Follow; footer?: boolean }) {
  return (
    <a href="#cover" className="brand" onClick={(event) => follow(event, 'cover')} aria-label="地下声档，返回卷首">
      <InkMark />
      <span className="brand-text"><strong>地下声档</strong><span className="mono">{footer ? 'FILE BPS-019' : 'BEIPING SOUND ARCHIVE'}</span></span>
    </a>
  );
}

const leads = [
  ['entry-wall', '要案一', '城墙空格', '前皇帝与教书先生，同一面墙，两种说法。'],
  ['bouts', '要案二', '对拍四场', '第三行的末拍留空，接得上才有下一句。'],
  ['entry-wen-case', '要案三', '闻案收条', '人回来了，卷没有结。'],
] as const;

function Cover({ follow }: { follow: Follow }) {
  return (
    <section className="cover paper" id="cover" data-section="cover" aria-labelledby="cover-title" tabIndex={-1}>
      <div className="wrap">
        <div className="cover-register">
          <span><i className="register-dot" /> 北平声事档案室 <span className="register-slash">/</span> 阅览副本</span>
          <span className="register-number"><span>卷宗编号</span> <b className="mono">BPS-019</b></span>
        </div>
        <div className="cover-grid">
          <div className="cover-copy">
            <div className="cover-kicker"><i /> 架空民国 · 世界观档案</div>
            <h1 id="cover-title">地下声档</h1>
            <div className="cover-years">
              <span>1910<span className="year-rule" />1919</span>
              <span className="cover-seal" aria-label="解封"><span>解封</span></span>
            </div>
            <p>城墙上留着一个空格，唱片里空着一拍。<br className="cover-break" /> 另一条民国时间线，由声音与物证拼成。</p>
            <div className="cover-actions">
              <a href="#chronicle" className="primary-action" onClick={(event) => follow(event, 'chronicle')}>开卷查阅<Icon name="arrow" /></a>
              <a href="#rules" className="text-action" onClick={(event) => follow(event, 'rules')}>编纂说明<Icon name="diagonal" /></a>
            </div>
          </div>
          <figure className="cover-plate">
            <picture>
              <source media="(max-width: 549px), (min-width: 761px) and (max-width: 850px)" srcSet="./images/beiping-plate.jpg" />
              <img src="./images/beiping-wide.jpg" alt="木刻插画：唱片纹样如同红日挂在城门上方，长衫青年推着车走过留声机旁的湿石板路。" width="1536" height="1024" fetchPriority="high" />
            </picture>
          </figure>
        </div>
        <nav className="cover-leads" aria-label="卷内要案">{leads.map(([target, label, title, line]) => (
          <a key={target} href={`#${target}`} onClick={(event) => follow(event, target)}>
            <span className="lead-label">{label}</span><strong>{title}</strong><span className="lead-line">{line}</span><Icon name="arrow" />
          </a>
        ))}</nav>
        <div className="cover-foot" aria-hidden="true"><span /><RegisterMark /><span /></div>
      </div>
    </section>
  );
}

const filters: readonly [Filter, string][] = [['all', '全部'], ['history', '史实'], ['fiction', '架空'], ['hearsay', '传闻']];

function YearRuler({ entries, selectedId, choose }: { entries: EventEntry[]; selectedId: string; choose: (id: string) => void }) {
  const placed = useMemo(() => {
    const out: { entry: EventEntry; x: number; level: number }[] = [];
    for (const entry of entries) {
      const x = (entry.at - 1910) * 10;
      let level = 0;
      while (out.some((item) => item.level === level && Math.abs(item.x - x) < 3.2)) level += 1;
      out.push({ entry, x, level });
    }
    return out;
  }, [entries]);
  const levels = Math.max(1, ...placed.map((item) => item.level + 1));
  return (
    <div className="year-ruler" role="group" aria-label="十年刻度：按日期排布的事件">
      <div className="ruler-caption"><span>十年刻度</span><span className="ruler-keys"><i className="ruler-key dot-history" />史实<i className="ruler-key dot-fiction" />架空<i className="ruler-key dot-hearsay" />传闻</span></div>
      <div className="ruler-field" style={{ height: levels * 17 + 9 }}>
        {placed.map(({ entry, x, level }) => (
          <button key={entry.id} type="button" className={`ruler-dot dot-${entry.kind}`} style={{ left: `${x}%`, bottom: 5 + level * 17 } as CSSProperties}
            aria-label={`${entry.date} ${entry.title}`} title={`${entry.date} ${entry.title}`} aria-pressed={entry.id === selectedId} onClick={() => choose(entry.id)} />
        ))}
      </div>
      <div className="ruler-axis mono" aria-hidden="true">{Array.from({ length: 10 }, (_, index) => <span key={index} style={{ left: `${index * 10}%` }}>{1910 + index}</span>)}</div>
    </div>
  );
}

function Chronicle({ filter, entryId, changeFilter, choose, follow }: {
  filter: Filter; entryId: string; changeFilter: (filter: Filter) => void; choose: (id: string, reveal?: boolean) => void; follow: Follow;
}) {
  const entries = events.filter((entry) => filter === 'all' || entry.kind === filter);
  const position = Math.max(0, entries.findIndex((entry) => entry.id === entryId));
  const selected = entries[position];
  const leaf = Math.floor(position / showCount);
  const leafCount = Math.ceil(entries.length / showCount);
  const pageEntries = entries.slice(leaf * showCount, (leaf + 1) * showCount);
  return (
    <section className="chapter paper chronicle" id="chronicle" data-section="chronicle" aria-labelledby="chronicle-heading" tabIndex={-1}>
      <div className="wrap">
        <ChapterHead section="chronicle" numeral="一" description="从京师大学堂到五月街头。可考的日期与改写的日子，分印在同一册。">
          <div className="segments" role="group" aria-label="按卷标筛选编年">
            {filters.map(([kind, label]) => <button key={kind} type="button" aria-pressed={kind === filter} onClick={() => changeFilter(kind)}>{label}</button>)}
          </div>
        </ChapterHead>
        <YearRuler entries={entries} selectedId={selected.id} choose={choose} />
        <div className="chronicle-body">
          <div className="ledger-index">
            <div className="ledger-column-head"><span>日期 <span className="mono">DATE</span></span><span>事件摘要</span><span>卷标</span></div>
            <ol className="ledger-items" aria-label="事件目录">
              {pageEntries.map((entry) => (
                <li key={entry.id}><button className={selected.id === entry.id ? 'is-current' : ''} type="button" aria-pressed={selected.id === entry.id} aria-controls={`entry-${selected.id}`} onClick={() => choose(entry.id, true)}>
                  <span className="ledger-date mono">{entry.date}</span>
                  <span className="ledger-event">{entry.title}</span>
                  <StatusMark kind={entry.kind} />
                </button></li>
              ))}
            </ol>
            <div className="leaf-control">
              <span>索引 <b className="mono">{pad(leaf + 1)} / {pad(leafCount)}</b><span className="leaf-total"> · 共 {entries.length} 条</span></span>
              <div>
                <button type="button" disabled={leaf === 0} onClick={() => choose(entries[(leaf - 1) * showCount].id)} aria-label="年表上一页"><Icon name="left" /></button>
                <button type="button" disabled={leaf + 1 >= leafCount} onClick={() => choose(entries[(leaf + 1) * showCount].id)} aria-label="年表下一页"><Icon name="chevron" /></button>
              </div>
            </div>
          </div>
          <article className="entry-slip" id={`entry-${selected.id}`} key={selected.id} tabIndex={-1} aria-labelledby="entry-title">
            <GrooveWatermark />
            <div className="slip-top mono"><span>FILE / T-{pad(events.indexOf(selected) + 1)}</span><a href="#chronicle" className="entry-return" onClick={(event) => follow(event, 'chronicle')}>回索引<Icon name="up" /></a><StatusMark kind={selected.kind} /></div>
            <div className="entry-date mono">{selected.date} <span /> {selected.place}</div>
            <h3 id="entry-title">{selected.title}</h3>
            {selected.plate && <img className="entry-plate" src={`./images/${selected.plate[0]}`} alt={selected.plate[1]} width="1200" height="800" loading="lazy" />}
            <p className="entry-text">{selected.text}</p>
            <p className="entry-note">{selected.note}</p>
            <NotesLinks refs={selected.refs} follow={follow} />
          </article>
        </div>
      </div>
    </section>
  );
}

function Roster({ group, personId, changeGroup, choose, follow }: {
  group: Group; personId: string; changeGroup: (group: Group) => void; choose: (id: string) => void; follow: Follow;
}) {
  const entries = people.filter((person) => person.group === group);
  const person = entries.find((item) => item.id === personId) ?? entries[0];
  const serial = `P-${pad(people.indexOf(person) + 1)}`;
  return (
    <section className="chapter roster paper" id="roster" data-section="roster" aria-labelledby="roster-heading" tabIndex={-1}>
      <div className="wrap">
        <ChapterHead section="roster" numeral="二" description="不按名气排序，按声音如何经过他们的手来归档。">
          <div className="segments" role="group" aria-label="按职掌筛选人物">
            {(Object.keys(groups) as Group[]).map((key) => <button key={key} type="button" onClick={() => changeGroup(key)} aria-pressed={group === key}>{groups[key]}</button>)}
          </div>
        </ChapterHead>
        <div className="roster-grid">
          <div className="roster-index">
            <span className="roster-index-title mono">PERSONNEL / {pad(entries.length)}</span>
            <ol aria-label="人物目录">{entries.map((item) => (
              <li key={item.id}><button type="button" aria-pressed={person.id === item.id} onClick={() => choose(item.id)}>
                <small className="mono">{pad(people.indexOf(item) + 1)}</small><span>{item.name}</span><Icon name="chevron" />
              </button></li>
            ))}</ol>
            <label className="roster-select">调取人物<select value={person.id} onChange={(event) => choose(event.currentTarget.value)}>
              {entries.map((item) => <option key={item.id} value={item.id}>{pad(people.indexOf(item) + 1)} · {item.name}</option>)}
            </select></label>
          </div>
          <article id={`person-${person.id}`} key={person.id} className="person-sheet" tabIndex={-1} aria-labelledby="person-title">
            {person.picture ? (
              <figure className="photo-mount">
                <img src={`./images/${person.picture}`} alt={`${person.name}的架空人物拟像，非历史照片。`} width="520" height="650" loading="lazy" />
                <figcaption><span className="mono">{serial}</span><span>拟像 · 非史照</span></figcaption>
              </figure>
            ) : (
              <div className="person-material">
                <span className="mono">{serial} / DOSSIER</span>
                <blockquote className="vertical-line">{person.line.replace(/“/g, '「').replace(/”/g, '」')}</blockquote>
                <span className="material-foot"><RegisterMark />随卷 · {person.material}</span>
              </div>
            )}
            <div className="person-copy">
              <div className="person-overline"><span className="mono">{serial} / {person.fiction ? 'ORIGINAL' : 'REIMAGINED'}</span><StatusMark kind="fiction" /></div>
              <h3 id="person-title">{person.name}</h3>
              <div className="person-alias">{person.alias}</div>
              <div className="person-role">{person.role}</div>
              {person.picture && <blockquote className="person-line">{person.line}</blockquote>}
              <p>{person.profile}</p>
              <p>{person.conflict}</p>
              <div className="person-note"><strong>{person.fiction ? '编录按' : '史实对照'}</strong><span>{person.history}</span></div>
              <div className="cross-links ties"><span className="cross-label">关系</span>{person.ties.map(([id, tie]) => (
                <span className="tie" key={id}><a href={`#person-${id}`} onClick={(event) => follow(event, `person-${id}`)}>{people.find((item) => item.id === id)?.name}</a><small>{tie}</small></span>
              ))}</div>
              <NotesLinks refs={person.refs} follow={follow} />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function Places({ siteId, choose, follow }: { siteId: string; choose: (id: string) => void; follow: Follow }) {
  const site = sites.find((place) => place.id === siteId) ?? sites[2];
  const local = sites.indexOf(site) < 3;
  const nodes = local ? sites.slice(0, 3) : sites.slice(3);
  return (
    <section className="chapter places" id="places" data-section="places" aria-labelledby="places-heading" tabIndex={-1}>
      <div className="wrap">
        <ChapterHead section="places" numeral="三" description="街上做买卖，地下收声；远方只沿邮路回信。">
          <div className="segments dark-segments" role="group" aria-label="选择据点图">
            <button type="button" aria-pressed={local} onClick={() => { if (!local) choose('listen'); }}>五道口剖面</button>
            <button type="button" aria-pressed={!local} onClick={() => { if (local) choose('shanghai'); }}>联络线路</button>
          </div>
        </ChapterHead>
        <div className="station-grid">
          <div className="station-drawing">
            <div className={`diagram ${local ? 'cutaway' : 'post-diagram'}`}>
              <div className="diagram-caption"><span className="mono">{local ? 'S.01 / SECTION' : 'S.02 / POST'}</span><span>{local ? '五道口结构示意' : '邮路关系示意'}</span></div>
              {local ? <SectionDrawing active={site.id} /> : <PostalDrawing active={site.id} />}
              {nodes.map((item) => <button type="button" key={item.id} className={`diagram-node node-${item.id} mono`} aria-label={`图中定位：${item.code} ${item.name}`} aria-pressed={item.id === site.id} onClick={() => choose(item.id)}>{item.code}</button>)}
              <span className="diagram-scale">非比例 · 设定图</span>
            </div>
            <div className="station-index" role="group" aria-label="调取据点">
              {nodes.map((item) => <button type="button" key={item.id} aria-pressed={item.id === site.id} onClick={() => choose(item.id)}><span className="mono">{item.code}</span>{item.name}</button>)}
            </div>
          </div>
          <article id={`site-${site.id}`} key={site.id} className="station-sheet" aria-labelledby="site-title" tabIndex={-1}>
            <div className="station-location"><i />{site.location}</div>
            <h3 id="site-title">{site.name}</h3>
            <p>{site.text}</p>
            {site.plate && <img className="station-print" src={`./images/${site.plate[0]}`} alt={site.plate[1]} width="950" height="633" loading="lazy" />}
            <p className="station-limit"><b>使用边界</b>{site.limit}</p>
            <NotesLinks refs={site.refs} follow={follow} />
          </article>
        </div>
      </div>
    </section>
  );
}

function Evidence({ exhibitId, choose, follow }: { exhibitId: string; choose: (id: string) => void; follow: Follow }) {
  const exhibit = exhibits.find((item) => item.id === exhibitId) ?? exhibits[0];
  const [playing, setPlaying] = useState(false);
  useEffect(() => { setPlaying(false); }, [exhibitId]);
  return (
    <section className="chapter evidence paper" id="evidence" data-section="evidence" aria-labelledby="evidence-heading" tabIndex={-1}>
      <div className="wrap">
        <ChapterHead section="evidence" numeral="四" description="一张纸能留下记号，不能替它的主人说话。" />
        <div className="evidence-index" role="group" aria-label="物证目录">
          {exhibits.map((item) => <button key={item.id} type="button" aria-pressed={item.id === exhibit.id} onClick={() => choose(item.id)}><span className="mono">{item.code}</span><span>{item.name}</span><Icon name="diagonal" /></button>)}
        </div>
        <article className="exhibit-sheet" id={`exhibit-${exhibit.id}`} key={exhibit.id} aria-labelledby="exhibit-title" tabIndex={-1}>
          <div className="exhibit-visual"><ExhibitArt exhibit={exhibit.id} playing={playing} /></div>
          <div className="exhibit-copy">
            <div className="slip-top"><span className="mono">ACCESSION / {exhibit.code}</span><StatusMark kind={exhibit.kind} /></div>
            <h3 id="exhibit-title">{exhibit.name}</h3>
            <p className="object-material">{exhibit.material}</p>
            <p>{exhibit.text}</p>
            {exhibit.id === 'disc' && <RecordPlayer playing={playing} onPlaying={setPlaying} />}
            <p className="exhibit-reading">{exhibit.reading}</p>
            <NotesLinks refs={exhibit.refs} follow={follow} />
          </div>
        </article>
      </div>
    </section>
  );
}

function splitLine(line: string) {
  return line.split('/').map((cell) => {
    const match = cell.match(/^(.*?)\[(.+)\]$/);
    return match ? { plain: match[1], rhyme: match[2] } : { plain: cell, rhyme: '' };
  });
}

function Bouts({ boutId, choose, follow }: { boutId: string; choose: (id: string) => void; follow: Follow }) {
  const bout = bouts.find((item) => item.id === boutId) ?? bouts[0];
  const passes = bout.verses.length;
  const { beat, playing, start, stop } = useBeat(passes, bout.id);
  const pass = Math.min(passes - 1, Math.max(0, Math.floor(beat / 16)));
  return (
    <section className="chapter bouts" id="bouts" data-section="bouts" aria-labelledby="bouts-heading" tabIndex={-1}>
      <div className="wrap">
        <ChapterHead section="bouts" numeral="五" description="一段四行十六拍，第三行的末拍留空。接得上的人，才有下一句。" />
        <div className="bout-grid">
          <div className="bout-side">
            <figure className="bout-plate"><img src="./images/bout-plate.jpg" alt="架空木刻插画：砖拱地窖里，两名长衫青年隔着一台留声机对拍，台下的人举手打着拍子。" width="1279" height="853" loading="lazy" /></figure>
            <ol className="bout-index" aria-label="对拍场次">{bouts.map((item) => (
              <li key={item.id}><button type="button" aria-pressed={item.id === bout.id} onClick={() => choose(item.id)}>
                <span className="mono">{item.code}</span><span className="bout-index-title">{item.title}<small>{item.sides.join(' × ')}</small></span><StatusMark kind={item.kind} />
              </button></li>
            ))}</ol>
          </div>
          <article className="bout-sheet" id={`bout-${bout.id}`} key={bout.id} tabIndex={-1} aria-labelledby="bout-title">
            <div className="slip-top"><span className="mono">BOUT / {bout.code}</span><StatusMark kind={bout.kind} /></div>
            <div className="entry-date mono">{bout.date} <span /> {bout.place}</div>
            <h3 id="bout-title">{bout.title}<small>{bout.sides.join(' × ')}</small></h3>
            <p className="bout-topic"><b>争点</b>{bout.topic}</p>
            <div className={`verses verses-${passes}`}>{bout.verses.map((verse, v) => (
              <div className={verse.voices ? 'verse has-voice' : 'verse'} key={v} data-live={playing && pass === v}>
                <div className="verse-head"><span className="verse-order">{verse.order}</span><strong>{verse.by}</strong><span className="verse-style">{verse.style}</span></div>
                <div className="verse-grid" role="group" aria-label={`${verse.by}的词稿`}>{verse.lines.map((line, l) => (
                  <p className="verse-line" key={l}>
                    {verse.voices && <span className="verse-voice">{verse.voices[l]}</span>}
                    {splitLine(line).map((cell, c) => {
                      const index = v * 16 + l * 4 + c;
                      const state = playing && beat === index ? 'now' : beat > index ? 'done' : 'wait';
                      return cell.plain || cell.rhyme
                        ? <span className="beat-cell" data-state={state} key={c}>{cell.plain}{cell.rhyme && <em>{cell.rhyme}</em>}</span>
                        : <span className="beat-cell beat-blank" data-state={state} key={c}><span className="sr-only">（空拍）</span></span>;
                    })}
                  </p>
                ))}</div>
              </div>
            ))}</div>
            <div className="beat-bar">
              <button type="button" className="beat-action" onClick={() => playing ? stop() : void start()}><Icon name={playing ? 'pause' : 'play'} />{playing ? '停拍' : beat >= passes * 16 ? '再跟一遍' : '跟拍'}</button>
              <span className="beat-count mono">{playing ? `${passes > 1 ? `段 ${pass + 1}/${passes} · ` : ''}拍 ${pad(Math.max(0, beat - pass * 16) + 1)}/16` : `${passes > 1 ? `${passes} 段 × ` : ''}16 拍`}</span>
              <span className="beat-legend"><em>韵</em>着重点为韵脚<i />空拍</span>
            </div>
            <div className="bout-result">
              <p className="bout-verdict"><b>判词</b>{bout.verdict}</p>
              <span className="verdict-seal" data-struck={beat >= passes * 16} aria-hidden="true"><span>{beat >= passes * 16 ? bout.seal : '未落印'}</span></span>
            </div>
            <p className="bout-note">{bout.note}</p>
            <NotesLinks refs={bout.refs} follow={follow} />
          </article>
        </div>
      </div>
    </section>
  );
}

function Rules({ openRule, change, follow }: { openRule: string; change: (id: string) => void; follow: Follow }) {
  return (
    <section className="chapter rules paper" id="rules" data-section="rules" aria-labelledby="rules-heading" tabIndex={-1}>
      <div className="wrap">
        <ChapterHead section="rules" numeral="六" description="哪些地方可以改写，哪些地方必须留下空白。" />
        <div className="rules-reader">
          <aside className="rules-key" aria-label="阅卷说明">
            <div className="rules-key-head"><InkMark /><span>阅卷说明 <small className="mono">READING KEY</small></span></div>
            <dl className="legend-list">
              <div><dt><StatusMark kind="history" /></dt><dd>可与校史、馆藏或原始见证对照。</dd></div>
              <div><dt><StatusMark kind="fiction" /></dt><dd>本世界采用的改写，不是人物传记。</dd></div>
              <div><dt><StatusMark kind="hearsay" /></dt><dd>设定内仍有相互冲突的说法。</dd></div>
            </dl>
            <div className="glossary"><h3>卷内小辞</h3><dl>{glossary.map((entry) => <div key={entry.word}><dt>{entry.word}</dt><dd>{entry.note}</dd></div>)}</dl></div>
          </aside>
          <ol className="rule-list">{rules.map((rule, index) => (
            <li key={rule.id} id={`rule-${rule.id}`} className={openRule === rule.id ? 'rule-open' : ''} tabIndex={-1}>
              <h3><button type="button" onClick={() => change(openRule === rule.id ? '' : rule.id)} aria-expanded={openRule === rule.id} aria-controls={`rule-content-${rule.id}`}>
                <span className="rule-count mono">{pad(index + 1)}</span><span><small className="mono">{rule.english}</small>{rule.title}</span><Icon name={openRule === rule.id ? 'minus' : 'plus'} />
              </button></h3>
              <div id={`rule-content-${rule.id}`} className="rule-content" hidden={openRule !== rule.id}>
                <p>{rule.text}</p><p className="rule-aside">{rule.aside}</p>
                {rule.id === 'medium' && (
                  <div className="gear"><h4>器物对照</h4><dl>{gear.map((item) => (
                    <div key={item.name}><dt>{item.name}</dt><dd>{item.what}</dd><dd className="gear-like">今称 · {item.like}</dd></div>
                  ))}</dl></div>
                )}
                {rule.id === 'power' && (
                  <table className="power-table">
                    <caption>谁管哪一栏<span><i className="pw pw-2" aria-hidden="true" />直接<i className="pw pw-1" aria-hidden="true" />间接</span></caption>
                    <thead><tr><th scope="col"><span className="sr-only">机构</span></th>{powers.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
                    <tbody>{powers.rows.map(([name, cells]) => (
                      <tr key={name}><th scope="row">{name}</th>{cells.map((cell, index) => <td key={index}><i className={`pw pw-${cell}`} aria-hidden="true" /><span className="sr-only">{cell === 2 ? '直接' : cell === 1 ? '间接' : '无'}</span></td>)}</tr>
                    ))}</tbody>
                  </table>
                )}
                {'history' in rule && <p className="rule-history"><strong>史实对照</strong>{rule.history}</p>}
                {rule.id === 'register' && <NotesLinks refs={[[ 'entry-wen-case', '闻案异文' ], [ 'exhibit-receipt', '放人收条' ]]} follow={follow} />}
              </div>
            </li>
          ))}</ol>
        </div>
      </div>
    </section>
  );
}

function ArchiveDialog({ modal, close, onSwitch, follow, active }: { modal: Modal; close: () => void; onSwitch: (modal: Modal) => void; follow: Follow; active: SectionId }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const exit = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState('');
  const originalQuery = query.trim().toLowerCase();
  const tokens = originalQuery.split(/\s+/).filter(Boolean);
  const results = originalQuery ? searchIndex.filter((item) => tokens.every((token) => item.index.toLowerCase().includes(token)))
    .sort((left, right) => Number(right.title.includes(originalQuery)) - Number(left.title.includes(originalQuery))) : [];

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (modal && !element.open) element.showModal();
    if (!modal && element.open) element.close();
    if (!modal) { setQuery(''); return; }
    const frame = requestAnimationFrame(() => modal === 'search' ? input.current?.focus() : exit.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [modal]);

  function followAndClose(event: MouseEvent<HTMLAnchorElement>, target: string) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    close();
    follow(event, target);
  }

  return (
    <dialog ref={dialog} className="archive-dialog paper" aria-labelledby="dialog-title" onCancel={(event) => { event.preventDefault(); close(); }} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div className="dialog-inner">
        <div className="dialog-header"><div><div className="folio mono">BPS-019 / {modal === 'search' ? 'SEARCH' : 'INDEX'}</div><h2 id="dialog-title">{modal === 'search' ? '检索卷宗' : '阅卷目录'}</h2></div>
          <button type="button" ref={exit} className="bare-icon" aria-label="关闭浮层" onClick={close}><Icon name="close" /></button>
        </div>
        {modal === 'index' ? (
          <>
            <nav aria-label="全部案卷" className="dialog-index">{sections.map((section) => (
              <a href={`#${section.id}`} key={section.id} aria-current={active === section.id ? 'location' : undefined} onClick={(event) => followAndClose(event, section.id)}><span className="mono">{section.number}</span><span>{section.title}</span><Icon name="diagonal" /></a>
            ))}</nav>
            <button className="text-action" type="button" onClick={() => onSwitch('search')}>按关键词检索<Icon name="search" /></button>
          </>
        ) : modal === 'search' ? (
          <>
            <form className="search-line" role="search" onSubmit={(event) => { event.preventDefault(); if (results[0]) dialog.current?.querySelector<HTMLAnchorElement>('.search-results a')?.click(); }}>
              <Icon name="search" /><input ref={input} aria-label="检索关键词" type="search" value={query} placeholder="输入姓名、日期或物证" onChange={(event) => setQuery(event.currentTarget.value)} />
              {query && <button type="button" className="bare-icon" aria-label="清空关键词" onClick={() => { setQuery(''); input.current?.focus(); }}><Icon name="close" /></button>}
            </form>
            {!tokens.length ? <div className="search-suggestions"><span>常查条目</span>{suggested.map((term) => <button type="button" key={term} onClick={() => { setQuery(term); input.current?.focus(); }}>{term}</button>)}</div> : (
              <>
                <p className="search-count" aria-live="polite">{results.length ? `找到 ${results.length} 条卷页` : '没有找到对应卷页。可试试姓名、年份或物证编号。'}</p>
                <ul className="search-results">{results.map((result) => (
                  <li key={result.target}><a href={`#${result.target}`} onClick={(event) => followAndClose(event, result.target)}><span className="search-category">{result.category}</span><span><strong>{result.title}</strong><small>{result.hint}</small></span><Icon name="diagonal" /></a></li>
                ))}</ul>
              </>
            )}
          </>
        ) : null}
      </div>
    </dialog>
  );
}

export default function App() {
  const [reloadView] = useState(readReloadView);
  const [modal, setModal] = useState<Modal>(null);
  const [active, setActive] = useState<SectionId>(() => archiveTarget(currentHash()));
  const [filter, setFilter] = useState<Filter>(reloadView?.filter ?? 'all');
  const [entryId, setEntry] = useState(() => reloadView?.entryId ?? events.find((entry) => currentHash() === `entry-${entry.id}`)?.id ?? events[0].id);
  const [personId, setPerson] = useState(() => reloadView?.personId ?? people.find((person) => currentHash() === `person-${person.id}`)?.id ?? people[0].id);
  const [group, setGroup] = useState<Group>(() => people.find((person) => person.id === personId)?.group ?? 'club');
  const [siteId, setSite] = useState(() => reloadView?.siteId ?? sites.find((site) => currentHash() === `site-${site.id}`)?.id ?? 'listen');
  const [exhibitId, setExhibit] = useState(() => reloadView?.exhibitId ?? exhibits.find((exhibit) => currentHash() === `exhibit-${exhibit.id}`)?.id ?? exhibits[0].id);
  const [boutId, setBout] = useState(() => reloadView?.boutId ?? bouts.find((bout) => currentHash() === `bout-${bout.id}`)?.id ?? bouts[0].id);
  const [openRule, setRule] = useState<string>(() => reloadView?.openRule ?? rules.find((rule) => currentHash() === `rule-${rule.id}`)?.id ?? rules[0].id);
  const scrollBar = useRef<HTMLSpanElement>(null);
  const masthead = useRef<HTMLElement>(null);
  const jumpFrame = useRef(0);

  function jump(target: string, mode: ScrollBehavior = 'smooth', focus = false) {
    cancelAnimationFrame(jumpFrame.current);
    jumpFrame.current = requestAnimationFrame(() => {
      jumpFrame.current = requestAnimationFrame(() => {
        const element = document.getElementById(target) ?? document.getElementById(archiveTarget(target));
        if (!element) return;
        if (focus) element.focus({ preventScroll: true });
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (target === 'cover') window.scrollTo({ top: 0, behavior: reduce ? 'auto' : mode });
        else element.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : mode });
      });
    });
  }

  function present(target: string) {
    const itemId = target.slice(target.indexOf('-') + 1);
    if (target.startsWith('entry-') && events.some((entry) => entry.id === itemId)) {
      setFilter((current) => current === 'all' || events.find((entry) => entry.id === itemId)?.kind === current ? current : 'all');
      setEntry(itemId);
    } else if (target.startsWith('person-')) {
      const person = people.find((item) => item.id === itemId);
      if (person) { setGroup(person.group); setPerson(person.id); }
    } else if (target.startsWith('site-') && sites.some((item) => item.id === itemId)) setSite(itemId);
    else if (target.startsWith('exhibit-') && exhibits.some((item) => item.id === itemId)) setExhibit(itemId);
    else if (target.startsWith('bout-') && bouts.some((item) => item.id === itemId)) setBout(itemId);
    else if (target.startsWith('rule-') && rules.some((item) => item.id === itemId)) setRule(itemId);
  }

  function changeLocation(target: string, replace = false) {
    if (currentHash() === target) return;
    try { window.history[replace ? 'replaceState' : 'pushState'](null, '', `#${target}`); }
    catch { window.location.hash = target; }
  }

  const follow: Follow = (event, target) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
    event.preventDefault();
    present(target);
    changeLocation(target);
    jump(target, 'smooth', true);
  };

  function chooseEntry(id: string, reveal = false) {
    setEntry(id);
    if (currentHash().startsWith('entry-')) changeLocation(`entry-${id}`, true);
    if (reveal && window.matchMedia('(max-width: 760px)').matches) jump(`entry-${id}`, 'smooth', true);
  }

  function replaceSelection(kind: string, id: string, setter: (id: string) => void) {
    setter(id);
    if (currentHash().startsWith(`${kind}-`)) changeLocation(id ? `${kind}-${id}` : archiveTarget(`${kind}-`), true);
  }

  useEffect(() => {
    let live = true;
    const fromHash = () => {
      const target = currentHash() || 'cover';
      present(target);
      jump(target, 'instant');
    };
    // The browser can restore scroll before the React-only document has a height.
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    if (reloadView) {
      void document.fonts.ready.then(() => {
        if (live) jumpFrame.current = requestAnimationFrame(() => window.scrollTo({ top: reloadView.y, behavior: 'instant' }));
      });
    } else if (currentHash()) {
      fromHash();
    }
    window.addEventListener('hashchange', fromHash);
    return () => { live = false; window.removeEventListener('hashchange', fromHash); cancelAnimationFrame(jumpFrame.current); };
  }, [reloadView]);

  useEffect(() => {
    function remember() {
      const archiveView: SavedView = { y: window.scrollY, filter, entryId, group, personId, siteId, exhibitId, boutId, openRule };
      try { window.history.replaceState({ ...window.history.state, archiveView }, ''); } catch { /* Some file embeds do not expose history state. */ }
      try { window.sessionStorage.setItem(viewKey(), JSON.stringify(archiveView)); } catch { /* Hash links still work without storage. */ }
    }
    window.addEventListener('pagehide', remember);
    return () => window.removeEventListener('pagehide', remember);
  }, [filter, entryId, group, personId, siteId, exhibitId, boutId, openRule]);

  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const top = window.scrollY;
      const limit = document.documentElement.scrollHeight - innerHeight;
      if (scrollBar.current) scrollBar.current.style.transform = `scaleX(${limit > 0 ? Math.max(0, Math.min(1, top / limit)) : 0})`;
      let next: SectionId = 'cover';
      const threshold = (masthead.current?.offsetHeight ?? 70) + 116;
      for (const section of sections) if ((document.getElementById(section.id)?.getBoundingClientRect().top ?? Infinity) <= threshold) next = section.id;
      if (limit && top >= limit - 8) next = 'rules';
      setActive(next);
    }
    function enqueue() { if (!frame) frame = requestAnimationFrame(update); }
    const resize = new ResizeObserver(enqueue);
    resize.observe(document.body);
    window.addEventListener('scroll', enqueue, { passive: true });
    window.addEventListener('resize', enqueue);
    update();
    return () => { window.removeEventListener('scroll', enqueue); window.removeEventListener('resize', enqueue); resize.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      const field = event.target instanceof HTMLElement && (event.target.matches('input, textarea, select') || event.target.isContentEditable);
      if (!event.isComposing && ((!field && !event.ctrlKey && !event.metaKey && !event.altKey && event.key === '/') || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'))) {
        event.preventDefault();
        setModal('search');
      }
    }
    window.addEventListener('keydown', shortcuts);
    return () => window.removeEventListener('keydown', shortcuts);
  }, []);

  return (
    <>
      <a className="skip" href="#chronicle" onClick={(event) => follow(event, 'chronicle')}>跳至正文</a>
      <header className="masthead paper" ref={masthead}>
        <div className="wrap masthead-line">
          <Brand follow={follow} />
          <nav className="main-nav" aria-label="案卷章节">{sections.map((section) => (
            <a key={section.id} href={`#${section.id}`} aria-current={section.id === active ? 'location' : undefined} onClick={(event) => follow(event, section.id)}>{section.title}</a>
          ))}</nav>
          <div className="masthead-actions">
            <button type="button" className="index-trigger" aria-label="打开目录" aria-haspopup="dialog" aria-expanded={modal === 'index'} onClick={() => setModal('index')}><Icon name="menu" /><span>{active === 'cover' ? '目录' : sections.find((section) => section.id === active)?.title}</span></button>
            <button type="button" className="search-trigger" aria-label="检索卷宗" aria-haspopup="dialog" aria-expanded={modal === 'search'} onClick={() => setModal('search')} title="检索卷宗（/）"><Icon name="search" /><span>检索卷宗</span></button>
          </div>
        </div>
        <span className="reading-progress" ref={scrollBar} aria-hidden="true" />
      </header>
      <main>
        <Cover follow={follow} />
        <Chronicle filter={filter} entryId={entryId} choose={chooseEntry} changeFilter={(next) => {
          setFilter(next);
          const current = events.find((entry) => entry.id === entryId);
          if (next !== 'all' && current?.kind !== next) chooseEntry(events.find((entry) => entry.kind === next)!.id);
        }} follow={follow} />
        <Roster group={group} personId={personId} choose={(id) => replaceSelection('person', id, setPerson)} changeGroup={(next) => {
          if (next === group) return;
          setGroup(next);
          replaceSelection('person', people.find((person) => person.group === next)!.id, setPerson);
        }} follow={follow} />
        <Places siteId={siteId} choose={(id) => replaceSelection('site', id, setSite)} follow={follow} />
        <Evidence exhibitId={exhibitId} choose={(id) => replaceSelection('exhibit', id, setExhibit)} follow={follow} />
        <Bouts boutId={boutId} choose={(id) => replaceSelection('bout', id, setBout)} follow={follow} />
        <Rules openRule={openRule} change={(id) => replaceSelection('rule', id, setRule)} follow={follow} />
      </main>
      <footer className="colophon" id="page-end" tabIndex={-1}>
        <div className="wrap">
          <div className="colophon-top"><Brand follow={follow} footer /><p>这是一份架空设定档案。拟像、录音摹本与卷内传闻均非史料。</p><a className="text-action" href="#cover" onClick={(event) => follow(event, 'cover')}>返回卷首<Icon name="up" /></a></div>
          <div className="colophon-bottom"><span className="mono">BEIPING SOUND ARCHIVE / END OF FILE</span><span>阅毕 · 原卷仍留空格</span></div>
        </div>
      </footer>
      <ArchiveDialog modal={modal} close={() => setModal(null)} onSwitch={setModal} follow={follow} active={active} />
    </>
  );
}