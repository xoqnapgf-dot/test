(() => {
  'use strict';

  const projects = [
    { id: 'ai-constellation-cube', title: '六面星图', category: 'interactive', categoryName: '交互装置', art: 'cube', mark: '✳', description: '把一组六面立方体变成能力星图：拖动、旋转，让六个 AI 世界在同一件作品里相遇。', tags: ['Three.js', '立方体', '离线网页'] },
    { id: 'ai-orbit-cube', title: 'AI Orbit Cube', category: 'interactive', categoryName: '交互装置', art: 'orbit', mark: '◌', description: '一座会转动的数字星球。移动贴片、混合世界，探索一份不断演化的能力目录。', tags: ['Three.js', 'WebGL', '可交互'] },
    { id: 'bandori-review-vol1', title: '邦多利角色个人向点评 · 上', category: 'moving-image', categoryName: '实时影像', cover: 'bandori-review-vol1/preview.jpg', mark: '01', description: '竖屏角色短评，以语音、卡面与逐句动效构成一场轻快的影像展映。', tags: ['角色短评', '动画排版', '音频'] },
    { id: 'bandori-review-vol2', title: '邦多利角色个人向点评 · 下', category: 'moving-image', categoryName: '实时影像', cover: 'bandori-review-vol2/preview.jpg', mark: '02', description: '第二场角色短评：剪辑、手绘圈注与弹出式字幕，保留视频创作者的现场感。', tags: ['角色短评', '剪辑风格', '音频'] },
    { id: 'destruction-energy-explainer', title: '破坏的账本', category: 'moving-image', categoryName: '实时影像', cover: 'destruction-energy-explainer/preview.jpg', mark: '∿', description: '从强度、碎裂到相变，把材料破坏背后的能量账本变成一段实时讲述。', tags: ['Three.js', '科学可视化', '旁白'] },
    { id: 'infinite-monkey-lab', title: '无限猴子 · 纯随机像素实验', category: 'interactive', categoryName: '交互装置', art: 'lab', mark: '320×180', description: '手动抽取可复现的随机像素图；记录、复现、导出都留在你的设备本地。', tags: ['PWA', '本地保存', '像素实验'] },
    { id: 'kaminare-pv', title: 'カミナレ', category: 'moving-image', categoryName: '实时影像', cover: 'kaminare-pv/preview.jpg', mark: '雷', description: '水墨、彩窗与雷光交织的实时音乐影像，画面随声音在浏览器里生长。', tags: ['WebGL', '实时 MV', '声音驱动'] },
    { id: 'power-scale-general-rules', title: '判定通则', category: 'moving-image', categoryName: '实时影像', cover: 'power-scale-general-rules/preview.jpg', mark: '∞', description: '把规则讲解、档案美学与实时 3D 影像编织成一场长篇数字放映。', tags: ['Three.js', '长篇讲解', '影像设计'] },
    { id: 'ruguo-mingtian-mv', title: '如果明天我会离开 · 副歌 MV', category: 'moving-image', categoryName: '实时影像', art: 'video', mark: '2.5D', description: '一段由深度、雾气、景深与逐字字幕驱动的 2.5D 实时副歌影像。', tags: ['实时合成', '视差', '音乐影像'] },
    { id: 'shader-seascape-render', title: '从一条射线到一片海', category: 'experiments', categoryName: '视觉实验', art: 'sea', mark: '96 SEC', description: '从像素射线出发，现场计算天空、海面、云层与远方的光。', tags: ['WebGL Shader', '实时渲染', '无贴图'] },
    { id: 'suno-v6-remaster', title: 'Suno v6 Remaster', category: 'tools', categoryName: '创作工具', art: 'audio', mark: 'PROMPT', description: '直接浏览与复制的提示词展柜。', tags: ['提示词工具', '双语浏览'] },
  ];

  // Single-file works are kept together in standalone/.
  const standaloneExhibits = [
    { file: 'gpt-6-sol-max鹈鹕自行车我就是.html', title: 'The Pelican & the Infinite', category: 'moving-image', categoryName: '实时影像', art: 'video', mark: 'FABLE', description: '一只鹈鹕与无穷的动画寓言。', tags: ['动画', '寓言', '单文件'] },
    { file: 'match_p5brush.html', title: '火柴 · p5.brush 三秒测试', category: 'experiments', categoryName: '视觉实验', art: 'type', mark: 'p5', description: '用 p5.brush 画一根火柴的三秒实验。', tags: ['p5.js', '笔刷', '三秒'] },
    { file: 'opus5.5high一纸为证.html', title: '一纸为证？', category: 'experiments', categoryName: '视觉实验', art: 'type', mark: '证', description: '以一份文书为主题的视觉实验。', tags: ['视觉', '文书', '单文件'] },
    { file: 'opus5.5午前二時の留守電_手書きPV.html', title: '午前二時の留守電 — 手書きPV', category: 'moving-image', categoryName: '实时影像', art: 'video', mark: 'PV', description: '凌晨两点的留言电话：手绘风格 PV。', tags: ['手绘', 'PV', '音乐影像'] },
    { file: 'opus5.5天尊无名.html', title: '天尊无名', category: 'experiments', categoryName: '视觉实验', art: 'type', mark: '無', description: '无名天尊主题的视觉作品。', tags: ['视觉', '东方', '单文件'] },
    { file: 'opus55_intro.html', title: 'Opus 5.5 · 一笔', category: 'moving-image', categoryName: '实时影像', art: 'video', mark: '一笔', description: '一笔写成的 Opus 5.5 介绍动画。', tags: ['介绍', '动画', '单文件'] },
    { file: 'pelican-bike.html', title: '顺风骑行 · 鹈鹕的海岸线', category: 'moving-image', categoryName: '实时影像', art: 'video', mark: '海岸', description: '鹈鹕沿着海岸线顺风骑行的轻快动画。', tags: ['动画', '海岸', '单文件'] },
    { file: 'sonnect5.5甲骨文视频会卡死.html', title: '甲骨文 · 刻在骨头上的文字', category: 'moving-image', categoryName: '实时影像', art: 'video', mark: '甲骨', description: '把甲骨文刻进骨头里的影像短片。', tags: ['甲骨文', '影像', '文字'] },
    { file: 'sonnet5high做的Claude-Opus-5.5-intro.html', title: 'Claude Opus 5.5 · 50 秒介绍', category: 'moving-image', categoryName: '实时影像', art: 'video', mark: '50s', description: '五十秒讲完的 Opus 5.5 介绍。', tags: ['介绍', '50 秒', '动画'] },
    { file: '葬天殇·界域全图.html', title: '葬天殇 · 界域全图', category: 'experiments', categoryName: '视觉实验', art: 'type', mark: '界域', description: '葬天殇世界观的界域全图。', tags: ['世界观', '地图', '单文件'] },
    { file: '道家三十六天-v5.html', title: '道家三十六天 · 大罗天', category: 'experiments', categoryName: '视觉实验', art: 'type', mark: '三十六天', description: '道家三十六天的宇宙图景。', tags: ['道家', '宇宙观', '单文件'] },
  ].map(item => ({ ...item, standalone: true }));

  const exhibits = [...projects, ...standaloneExhibits];

  const categories = [
    { id: 'all', label: '全部展品' },
    { id: 'interactive', label: '交互装置' },
    { id: 'moving-image', label: '实时影像' },
    { id: 'experiments', label: '视觉实验' },
    { id: 'tools', label: '创作工具' },
  ];
  const grid = document.getElementById('collection-grid');
  const filtersEl = document.getElementById('filters');
  const search = document.getElementById('search');
  const empty = document.getElementById('empty-state');
  const preview = document.getElementById('preview');
  const frame = document.getElementById('preview-frame');
  const title = document.getElementById('preview-title');
  const fullLink = document.getElementById('open-full');
  const filter = { category: 'all', query: '' };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function exhibitUrl(exhibit) {
    return exhibit.standalone ? `./standalone/${encodeURIComponent(exhibit.file)}` : `./${exhibit.id}/index.html`;
  }

  function makeCard(exhibit, index) {
    const card = element('article', 'exhibit-card');
    card.style.setProperty('--i', index);
    const cover = element('a', 'cover');
    const url = exhibitUrl(exhibit);
    cover.href = url;
    cover.target = '_blank';
    cover.rel = 'noopener';
    cover.setAttribute('aria-label', `打开：${exhibit.title}`);
    const indexMark = element('span', 'cover-index', `EXHIBIT ${String(index + 1).padStart(2, '0')}`);
    cover.append(indexMark);
    if (exhibit.cover) {
      const img = element('img');
      img.src = `./${exhibit.cover}`;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      cover.append(img);
    } else {
      const art = element('div', 'cover-placeholder');
      art.dataset.art = exhibit.art;
      art.append(element('span', 'shape-label', exhibit.categoryName.toUpperCase()));
      cover.append(art);
    }
    cover.append(element('span', 'cover-mark', exhibit.mark));

    const meta = element('div', 'card-meta');
    meta.append(element('span', 'category-label', exhibit.categoryName));
    meta.append(element('span', '', `NO. ${String(index + 1).padStart(2, '0')}`));
    const heading = element('h3', 'card-title');
    const headingLink = element('a', '', exhibit.title);
    headingLink.href = url;
    headingLink.target = '_blank';
    headingLink.rel = 'noopener';
    heading.append(headingLink);
    const desc = element('p', 'card-desc', exhibit.description);
    const tags = element('div', 'tag-row');
    exhibit.tags.forEach(tag => tags.append(element('span', 'tech-tag', tag)));
    const actions = element('div', 'card-actions');
    const previewButton = element('button', 'preview-button', '展厅预览');
    previewButton.type = 'button';
    previewButton.addEventListener('click', () => openPreview(exhibit, index));
    const open = element('a', 'full-link', '独立展室 ↗');
    open.href = url;
    open.target = '_blank';
    open.rel = 'noopener';
    actions.append(previewButton, open);
    card.append(cover, meta, heading, desc, tags, actions);
    card.dataset.category = exhibit.category;
    card.dataset.search = `${exhibit.title} ${exhibit.description} ${exhibit.categoryName} ${exhibit.tags.join(' ')}`.toLowerCase();
    return card;
  }

  const cards = exhibits.map(makeCard);
  cards.forEach(card => grid.append(card));

  function renderFilters() {
    filtersEl.replaceChildren();
    categories.forEach(category => {
      const button = element('button', 'filter-btn', category.label);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(filter.category === category.id));
      button.addEventListener('click', () => {
        filter.category = category.id;
        renderFilters();
        applyFilter();
      });
      filtersEl.append(button);
    });
  }

  function applyFilter() {
    const query = filter.query.trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const matchesCategory = filter.category === 'all' || card.dataset.category === filter.category;
      const matchesQuery = !query || card.dataset.search.includes(query);
      card.hidden = !(matchesCategory && matchesQuery);
      if (!card.hidden) visible++;
    });
    empty.hidden = visible !== 0;
  }

  function openPreview(exhibit, index) {
    preview.hidden = false;
    document.body.style.overflow = 'hidden';
    title.textContent = exhibit.title;
    document.getElementById('preview-number').textContent = `EXHIBIT ${String(index + 1).padStart(2, '0')}`;
    frame.title = `作品预览：${exhibit.title}`;
    const url = exhibitUrl(exhibit);
    fullLink.href = url;
    frame.src = url;
    document.getElementById('close-preview').focus();
  }

  function closePreview() {
    if (preview.hidden) return;
    preview.hidden = true;
    frame.src = 'about:blank';
    document.body.style.overflow = '';
  }

  document.getElementById('close-preview').addEventListener('click', closePreview);
  document.querySelectorAll('[data-close-preview]').forEach(node => node.addEventListener('click', closePreview));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closePreview();
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      search.focus();
    }
  });
  window.addEventListener('message', event => {
    if (event.source === frame.contentWindow && event.data?.type === 'gallery-close-preview') closePreview();
  });
  search.addEventListener('input', () => {
    filter.query = search.value;
    applyFilter();
  });
  renderFilters();
  applyFilter();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js', { scope: './' }).catch(() => {}));
  }
})();
