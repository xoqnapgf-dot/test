import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, Check, ChevronDown, Plus, Minus } from 'lucide-react';
import { BLIND_SPOTS, CONTRASTS, CONVERSIONS, HABITS, RECOMMENDATIONS, TRAITS, gameById, shortName } from '../data/portraitData';
import { Evidence, SectionLabel, navigateTabs, type SelectGame } from './PortraitUI';

export function PortraitChapter({ onSelect }: { onSelect: SelectGame }) {
  const [active, setActive] = useState(0);
  return (
    <section id="portrait" className="chapter portrait-section">
      <div className="container">
        <div className="intro-line"><span>写在前面</span><p>这不是一张人格标签，也不是一份游戏排行榜。<br />而是从你写下的感受出发，认真地认识一次你的喜欢。</p><span className="intro-source">基于全部 86 篇原评</span></div>
        <div className="portrait-layout">
          <div className="portrait-opening"><SectionLabel number="01">你的底色</SectionLabel><h2>你要的不是满分游戏，<br />是值得投入的体验。</h2><p>你会为风景停下，也会为糟糕的操作转身。看似矛盾的评价，常常在表达一个很一致的愿望：</p><blockquote>“让我真正参与，<br />而不是替游戏<br /><em>忍耐。</em>”</blockquote><span className="interpretation-note">这句话是对原评的概括，不是给你的定论。</span></div>
          <div className="trait-list">{TRAITS.map((trait, index) => <div key={trait.title} className={`trait ${active === index ? 'is-open' : ''}`}><button className="trait-toggle" onClick={() => setActive(active === index ? -1 : index)} aria-expanded={active === index} aria-controls={`trait-${index}`}><span className="small-number">0{index + 1}</span><span>{trait.title}</span>{active === index ? <Minus size={19} /> : <Plus size={19} />}</button><div id={`trait-${index}`} className="trait-panel" inert={active !== index}><div><div className="trait-copy"><p>{trait.body}</p><p className="trait-aside">{trait.aside}</p><Evidence ids={trait.evidence} onSelect={onSelect} /></div></div></div></div>)}</div>
        </div>
      </div>
    </section>
  );
}

export function ExceptionsChapter({ onSelect }: { onSelect: SelectGame }) {
  const [index, setIndex] = useState(0);
  const story = CONTRASTS[index];
  return (
    <section id="exceptions" className="chapter exceptions-section">
      <div className="container">
        <SectionLabel number="03">值得例外</SectionLabel>
        <div className="exceptions-heading"><h2>{story.title.split('\n').map((part, i) => <span key={part}>{i > 0 && <br />}{part}</span>)}</h2><div><p>{story.intro}</p><div className="contrast-tabs" role="tablist" onKeyDown={navigateTabs} aria-label="选择对照主题">{CONTRASTS.map((item, i) => <button key={item.tab} role="tab" aria-selected={index === i} tabIndex={index === i ? 0 : -1} onClick={() => setIndex(i)}>{item.tab}</button>)}</div></div></div>
        <div className="contrast-story" key={index}>
          <div className="comparison">
            {[{ id: story.left, note: story.leftNote }, { id: story.right, note: story.rightNote }].map((entry) => {
              const game = gameById(entry.id);
              return <article className="comparison-side" key={entry.id}><button className="comparison-game" onClick={() => onSelect(entry.id)}>{shortName(entry.id)}<ArrowUpRight size={20} /></button><div className="comparison-score">{game.overall.toFixed(1)}<small>/ 10</small></div><p>{entry.note}</p></article>;
            })}
            <span className="comparison-between" aria-hidden="true">与</span>
          </div>
          <div className="comparison-verdict"><span>对你来说</span><p>{story.verdict}</p></div>
        </div>
      </div>
    </section>
  );
}

export function OpennessChapter({ onSelect }: { onSelect: SelectGame }) {
  const [index, setIndex] = useState(0);
  const item = CONVERSIONS[index];
  const change = (delta: number) => setIndex((index + delta + CONVERSIONS.length) % CONVERSIONS.length);
  return (
    <section id="openness" className="chapter openness-section">
      <div className="container">
        <div className="section-heading split-heading"><div><SectionLabel number="04">重新喜欢</SectionLabel><h2>你会改变主意。<br />喜欢，也会慢慢长出来。</h2></div><p>不轻易接受“神作”的名号，<br />也不因为一句“我不喜欢这类”，<br />就把一整个世界关在门外。</p></div>
        <div className="openness-layout">
          <div className="openness-art"><img src="./images/the-small-light.jpg" alt="" width="1280" height="720" loading="lazy" /></div>
          <div className="conversion-reading"><div className="conversion-copy" key={index} aria-live="polite"><p className="conversion-before">最初 · {item.before}</p><h3>{item.turn}</h3><p>{item.after}</p><p className="conversion-after">{item.follow}</p><button className="text-link" onClick={() => onSelect(item.id)}>{shortName(item.id)} · {gameById(item.id).overall.toFixed(1)} 分 <ArrowUpRight size={17} /></button></div>
            <div className="story-pagination"><div><span className="story-current">{String(index + 1).padStart(2, '0')}</span><span> / 07</span></div><div className="story-track" aria-hidden="true"><i style={{ width: `${(index + 1) / CONVERSIONS.length * 100}%` }} /></div><button className="icon-button" onClick={() => change(-1)} aria-label="上一次改变主意"><ArrowLeft size={19} /></button><button className="icon-button" onClick={() => change(1)} aria-label="下一次改变主意"><ArrowRight size={19} /></button></div>
            <p className="interpretation-note">七次转变的分析概括，点击作品名可查看完整原评。</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AfterglowChapter({ onSelect }: { onSelect: SelectGame }) {
  return (
    <section id="afterglow" className="chapter afterglow-section">
      <div className="container">
        <div className="section-heading"><SectionLabel number="05">游戏之后</SectionLabel><h2>通关以后，<br />还有一些东西留了下来。</h2></div>
        <div className="afterglow-feature"><div className="quote-art"><span aria-hidden="true">“</span><blockquote>比起成功的一生，<br />抗争的一生更伟大。</blockquote><p>你在《看门狗》评价中写下的座右铭</p><button className="text-link" onClick={() => onSelect(47)}>回到那段原话 <ArrowUpRight size={16} /></button></div><div className="afterglow-reading"><p className="eyebrow">你在故事里关心的，往往是人</p><h3>不是无瑕的英雄，<br />是仍然作出选择的人。</h3><p>《看门狗》中，你在意艾登的抗争；《死亡搁浅》中，你欣赏难以简单定义为“好坏”的人物；《底特律》中，你按自己对角色的理解作出选择，而不是只追求完美结局。</p><p>这更像是一种叙事偏好：比起被告知“谁是好人”，你想理解一个人为什么这样做。它能说明什么故事容易打动你，但不应被外推为对现实道德立场的完整判断。</p><Evidence ids={[47, 52, 75]} onSelect={onSelect} /></div></div>
        <div className="afterglow-note"><div><span className="eyebrow">另一种反复出现的回响</span><h3>你喜欢的留白，<br />最好能在后来照亮前面。</h3></div><div><p>《死亡搁浅》终章中意义改变的台词，《烟火》后段突然串起的线索，《控制》在通关后继续展开的解释，都给你留下了余味。你并不要求开场就解释清楚；你更希望那份不明白，最终能变成有所领悟，而不是单纯被晾在那里。</p><Evidence ids={[52, 66, 33]} onSelect={onSelect} /></div></div>
        <div className="habits-heading"><span className="eyebrow">比人格标签更可靠的，是具体习惯</span><h3>屏幕前的你，也有不同的节奏。</h3></div>
        <div className="habits-list">{HABITS.map((habit, i) => <article key={habit.title}><span className="small-number">0{i + 1}</span><h4>{habit.title}</h4><p>{habit.text}</p><Evidence ids={habit.evidence} onSelect={onSelect} /></article>)}</div>
        <div className="blind-spots"><div><p className="eyebrow">也把反面的提醒留下</p><h3>一份诚实的肖像，<br />不该只有赞美。</h3></div><div className="blind-spots-list">{BLIND_SPOTS.map((spot) => <details key={spot.title}><summary>{spot.title}<ChevronDown size={17} /></summary><div><p>{spot.text}</p><Evidence ids={spot.evidence} onSelect={onSelect} /></div></details>)}</div></div>
      </div>
    </section>
  );
}

export function NextChapter({ onSelect, saved, onSave }: { onSelect: SelectGame; saved: string[]; onSave: (id: string) => void }) {
  const [index, setIndex] = useState(0);
  const [savedOnly, setSavedOnly] = useState(false);
  const chooseRecommendation = (nextIndex: number) => {
    setIndex(nextIndex);
    if (matchMedia('(max-width: 560px)').matches) requestAnimationFrame(() => {
      const layout = document.querySelector('.recommendation-layout');
      if (layout) window.scrollTo({ top: layout.getBoundingClientRect().top + scrollY - 66, behavior: 'instant' });
    });
  };
  const options = savedOnly ? RECOMMENDATIONS.filter((item) => saved.includes(item.id)) : RECOMMENDATIONS;
  const selected = RECOMMENDATIONS[index];
  const item = savedOnly && !saved.includes(selected.id) ? options[0] : selected;
  return (
    <section id="next" className="chapter next-section"><div className="container">
      <div className="section-heading split-heading"><div><SectionLabel number="06">下一场冒险</SectionLabel><h2>下一款，不必从<br />热榜的第一名开始。</h2></div><p>从你已经验证过的喜欢，<br />延伸出六个有理由的选择。<br />没有虚构的命中率，也没有帧率保证。</p></div>
      <div className="recommendation-layout"><div className="recommendation-menu"><div className="recommendation-filter"><span>给下一次开始，留个位置。</span><button onClick={() => setSavedOnly(!savedOnly)} aria-pressed={savedOnly}>{savedOnly ? '查看全部' : `我的待玩 ${saved.length}`}</button></div><label className="recommendation-mobile-select"><span>换一种心情，看看另一个选择</span><select aria-label="选择推荐游戏" value={item?.id || ''} onChange={(event) => chooseRecommendation(RECOMMENDATIONS.findIndex((entry) => entry.id === event.target.value))}>{!options.length && <option value="">暂无收藏</option>}{options.map((option) => <option key={option.id} value={option.id}>{option.title} · {option.mood}</option>)}</select></label><div role="tablist" onKeyDown={navigateTabs} aria-label="选择下一款游戏" aria-orientation="vertical">{options.map((option) => { const optionIndex = RECOMMENDATIONS.findIndex((entry) => entry.id === option.id); return <button role="tab" aria-selected={option.id === item?.id} tabIndex={option.id === item?.id ? 0 : -1} className={`recommendation-tab ${option.id === item?.id ? 'active' : ''}`} key={option.id} onClick={() => chooseRecommendation(optionIndex)}><span className="small-number">0{optionIndex + 1}</span><span><strong>{option.title}</strong><small>{option.mood}</small></span>{saved.includes(option.id) ? <Check size={18} /> : <ArrowUpRight size={18} />}</button>; })}</div>{!options.length && <p className="saved-empty">还没有收藏。回到全部推荐，点“放进待玩清单”即可保存。</p>}</div>
        {item ? <article className="recommendation-detail" key={item.id}><p className="eyebrow">{item.priority}</p><h3>{item.title}</h3><p className="game-english">{item.en} · {item.year} · {item.maker}</p><p className="recommendation-reason">{item.reason}</p><div className="recommendation-caution"><span>先说可能不合适的地方</span><p>{item.caution}</p></div><Evidence ids={item.evidence} onSelect={onSelect} /><button className={`save-button ${saved.includes(item.id) ? 'is-saved' : ''}`} aria-pressed={saved.includes(item.id)} onClick={() => onSave(item.id)}>{saved.includes(item.id) ? <Check size={17} /> : <Bookmark size={17} />}{saved.includes(item.id) ? '已放进待玩清单' : '放进待玩清单'}</button><small className="local-note">只保存在当前浏览器，不需要登录。</small></article> : <div className="recommendation-empty"><Bookmark size={32} strokeWidth={1} /><h3>下一场冒险，<br />还在等你选择。</h3></div>}
      </div>
    </div></section>
  );
}