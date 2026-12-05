# -*- coding: utf-8 -*-
"""One-shot, asserted source patch: Chinese UI + bug fixes + visual polish."""
from pathlib import Path

p = Path('src/App.tsx')
s = p.read_text(encoding='utf-8')

def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, f'expected {n} match(es), got {c} for: {old[:90]!r}'
    s = s.replace(old, new)

# ---------- imports / error ----------
rep("  AXIS_Y, WATER_Y, BODY_X, ISLAND, ROCK, INNER_R,",
    "  AXIS_Y, WATER_Y, ISLAND, ROCK, INNER_R,")
rep("setWebglError('WebGL is not available in this browser, so the bottled ocean cannot be poured. Please try Chrome, Edge, Firefox or Safari with hardware acceleration enabled.');",
    "setWebglError('当前浏览器没有可用的 WebGL，这片海暂时倒不进瓶子里。请用 Chrome、Edge、Firefox 或 Safari，并开启硬件加速后重试。');")

# ---------- renderer / camera / light ----------
rep("renderer.shadowMap.type = THREE.PCFSoftShadowMap;",
    "renderer.shadowMap.type = THREE.PCFShadowMap;")
rep("      camera.position.set(17.5, 11.5, 21);",
    "      camera.position.set(8.2, 10.8, 25.5); // a three-quarter side view: the whole bottle reads at once")
rep("      controls.maxDistance = 55;", "      controls.maxDistance = 60;")
rep("""      const rim = new THREE.DirectionalLight(0x9fc4e8, 0.5);
      rim.position.set(-25, 14, -18);
      scene.add(rim);""",
    """      const rim = new THREE.DirectionalLight(0x9fc4e8, 0.5);
      rim.position.set(-25, 14, -18);
      scene.add(rim);
      // warm camera-side bounce so canvas sails never fall into silhouette
      const fill = new THREE.DirectionalLight(0xffe6c4, 0.75);
      fill.position.set(10, 13, 26);
      scene.add(fill);""")

# ---------- loading copy ----------
rep("setLoadMsg('Blowing the bottle…');", "setLoadMsg('正在吹制玻璃…');")
rep("setLoadMsg('Laying the keel…');", "setLoadMsg('正在铺设龙骨…');")
rep("setLoadMsg('Pouring the ocean…');", "setLoadMsg('正在灌入海水…');")
rep("setLoadMsg('Waking the sea life…');", "setLoadMsg('正在唤醒海中生灵…');")
rep("const [loadMsg, setLoadMsg] = useState('Warming the glass…');",
    "const [loadMsg, setLoadMsg] = useState('正在生火熔砂…');")

# ---------- perched gulls ----------
rep("scene.add(buildPerchedGull(ROCK.x + 1.15, 6.35, 0.75, 2.2));",
    "scene.add(buildPerchedGull(ROCK.x + 1.15, 6.06, 0.75, 2.2));")
rep("scene.add(buildPerchedGull(ROCK.x + 3.25, 7.02, 1.0, -0.8));",
    "scene.add(buildPerchedGull(ROCK.x + 3.25, 6.94, 1.0, -0.8));")

# ---------- cannon / cooldown / screenshot ----------
rep("        amb.splash();\n        void muzzleLight;", "        amb.splash();")
rep("""      const fire = (side: 'port' | 'starboard' | 'both') => {
        const now = performance.now();
        if (now < coolRef.current) return;
        coolRef.current = now + 1100;
        setCoolUntil(now + 1100);""",
    """      const coolRef = { current: 0 };
      const fire = (side: 'port' | 'starboard' | 'both') => {
        const now = performance.now();
        if (now < coolRef.current) return;
        coolRef.current = now + 1100;
        setCoolUntil(now + 1100);
        window.setTimeout(() => setCoolUntil(0), 1150);""")
rep("      const coolRef = { current: 0 };\n      const doFireOne", "      const doFireOne")
rep("a.download = 'tempest-in-a-bottle.png';", "a.download = '瓶中沧海.png';")

# ---------- annotations ----------
rep("""        { title: 'HMS Tempest', sub: '87 guns · full sail', get: (out: THREE.Vector3) => out.set(ship.group.position.x, ship.group.position.y + 3.9, ship.group.position.z) },
        { title: 'Palm Cay', sub: 'fresh water · coconuts', get: (out: THREE.Vector3) => out.set(ISLAND.x, 9.6, ISLAND.z) },
        { title: 'Gull Rock Light', sub: 'flashing · 2s period', get: (out: THREE.Vector3) => out.set(ROCK.x, 11.6, ROCK.z) },
        { title: 'Sunken doubloons', sub: 'someone got rich', get: (out: THREE.Vector3) => out.set(4.6, seabedTopY(4.6, -1.9) + 1.0, -1.9) },""",
    """        { title: '暴风号', sub: '八十七门炮 · 满帆', get: (out: THREE.Vector3) => out.set(ship.group.position.x, ship.group.position.y + 3.9, ship.group.position.z) },
        { title: '棕榈屿', sub: '淡水 · 椰子 · 篝火', get: (out: THREE.Vector3) => out.set(ISLAND.x, 9.6, ISLAND.z) },
        { title: '鸥岩灯塔', sub: '每两秒旋照一次', get: (out: THREE.Vector3) => out.set(ROCK.x, 11.6, ROCK.z) },
        { title: '沉没的金币', sub: '有人在此发了财', get: (out: THREE.Vector3) => out.set(4.6, seabedTopY(4.6, -1.9) + 1.0, -1.9) },""")

# ---------- day/night: sun disc direction ----------
rep("""        nightF = THREE.MathUtils.clamp(-el * 2.4, 0, 1);
        dayF = THREE.MathUtils.clamp(el * 3 + 0.25, 0.12, 1);""",
    """        (dome.uniforms.lightDir.value as THREE.Vector3).copy(sun.position).normalize();
        dome.uniforms.isNight.value = nightF;
        nightF = THREE.MathUtils.clamp(-el * 2.4, 0, 1);
        dome.uniforms.isNight.value = nightF;
        dayF = THREE.MathUtils.clamp(el * 3 + 0.25, 0.12, 1);""")

# ---------- camera presets ----------
rep("""        showcase: [[17.5, 11.5, 21], [0.5, 5.6, 0]],
        lighthouse: [[-13.5, 8.5, 10.5], [-4.5, 6.2, 0]],
        deck: [[4.6, 8.2, 7.6], [-0.6, 6.1, 0]],
        island: [[12.5, 9.2, 9.5], [6.0, 6.5, 0]],
        top: [[0.5, 27, 7], [0.5, 5.4, 0]],
        inside: [[3.8, 7.7, 3.5], [-3.0, 5.9, -0.6]],""",
    """        showcase: [[8.2, 10.8, 25.5], [0.5, 5.6, 0]],
        lighthouse: [[-11.5, 8.8, 15.0], [-4.6, 6.2, 0]],
        deck: [[4.6, 8.2, 7.6], [-0.6, 6.1, 0]],
        island: [[11.5, 9.4, 12.0], [5.8, 6.5, 0]],
        top: [[0.5, 27, 7], [0.5, 5.4, 0]],
        inside: [[3.8, 7.7, 3.5], [-3.0, 5.9, -0.6]],""")

# ---------- timing: drop deprecated THREE.Clock ----------
rep("""      const clock = new THREE.Clock();
      let tPhys = 0;""",
    """      let tPhys = 0;
      let lastFrame = performance.now();""")
rep("        const dt = Math.min(clock.getDelta(), 0.05);",
    """        const now = performance.now();
        const dt = Math.min((now - lastFrame) / 1000, 0.05);
        lastFrame = now;""")

# ---------- water palette / foam restraint ----------
rep("""      const waterDeep = new THREE.Color(0x0a3a63);
      const waterMid = new THREE.Color(0x14608f);
      const waterLight = new THREE.Color(0x2ea8c7);
      const waterFoam = new THREE.Color(0xeaf6fb);""",
    """      const waterDeep = new THREE.Color(0x082f57);
      const waterMid = new THREE.Color(0x10527f);
      const waterLight = new THREE.Color(0x228fae);
      const waterFoam = new THREE.Color(0xdceef5);""")
rep("                tmpColor.lerp(waterFoam, f * 0.92);", "                tmpColor.lerp(waterFoam, f * 0.72);")
rep("              if (water.edge[i]) tmpColor.lerp(waterFoam, 0.5 + 0.25 * Math.sin(tPhys * 2 + x * 2 + z));",
    "              if (water.edge[i]) tmpColor.lerp(waterFoam, 0.2 + 0.14 * Math.sin(tPhys * 2 + x * 2 + z));")

# ---------- bubbles stay underwater ----------
rep("""              vy: 0.9 + Math.random() * 0.5, life: 2.6, gravity: -0.6, drag: 1.2,
              size: 0.4 + Math.random() * 0.5, wobble: 0.12, color: 0xbfe4f2,""",
    """              vy: 0.9 + Math.random() * 0.5, life: 2.6, gravity: -0.6, drag: 1.2,
              ceiling: WATER_Y - 0.12,
              size: 0.4 + Math.random() * 0.5, wobble: 0.12, color: 0xbfe4f2,""")

# ---------- stray no-ops ----------
rep("        void hC;\n", "")
rep("""          const cx = THREE.MathUtils.clamp(camera.position.x, -BODY_X, 11.5);
          void cx;
          const r = Math.hypot""",
    """          const r = Math.hypot""")
rep("""          if (P.timePlaying) setParams((p) => ({ ...p }));
""", "")

# ---------- real cleanup on unmount / StrictMode ----------
rep("""    let renderer: THREE.WebGLRenderer | null = null;
    let raf = 0;""",
    """    let renderer: THREE.WebGLRenderer | null = null;
    let raf = 0;
    let bootCleanup: (() => void) | null = null;""")
rep("""    const timer = window.setTimeout(boot, 60);
    return () => window.clearTimeout(timer);""",
    """    const timer = window.setTimeout(() => { bootCleanup = boot() ?? null; }, 60);
    return () => {
      window.clearTimeout(timer);
      bootCleanup?.();
    };""")

# ---------- root font stack ----------
rep("""style={{ fontFamily: 'ui-sans-serif, system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}""",
    """style={{ fontFamily: '"VoxelHan", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif' }}""")

# ---------- annotation labels ----------
rep("""        {['HMS Tempest|87 guns · full sail', 'Palm Cay|fresh water · coconuts', 'Gull Rock Light|flashing · 2s period', 'Sunken doubloons|someone got rich'].map((s, i) => {""",
    """        {['暴风号|八十七门炮 · 满帆', '棕榈屿|淡水 · 椰子 · 篝火', '鸥岩灯塔|每两秒旋照一次', '沉没的金币|有人在此发了财'].map((s, i) => {""")
rep("""                  <div className="font-serif text-[13px] font-bold tracking-wide text-amber-100">{title}</div>
                  <div className="text-[10px] tracking-widest text-slate-300/80 uppercase">{sub}</div>""",
    """                  <div className="text-[13px] font-bold tracking-[0.14em] text-amber-100">{title}</div>
                  <div className="mt-0.5 text-[10px] tracking-[0.12em] text-slate-300/80">{sub}</div>""")

# ---------- header ----------
rep("""      <header className="pointer-events-none absolute top-0 left-0 p-5 max-md:p-4">
        <div className="text-[10px] font-semibold tracking-[0.35em] text-amber-200/80 uppercase">Voxel diorama · Nº 7</div>
        <h1 className="font-serif text-4xl font-bold tracking-tight text-amber-50 drop-shadow-lg max-md:text-2xl" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          Tempest in a Bottle
        </h1>
        <p className="mt-1 text-xs tracking-wide text-slate-300/85 max-md:hidden">
          HMS Tempest under full sail · {tele.voxels.toLocaleString()} voxels · live wave physics
        </p>
      </header>""",
    """      <header className="pointer-events-none absolute top-0 left-0 p-6 max-md:p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-[4px] border border-red-300/50 bg-[#9e2b25]/70 text-[13px] font-bold leading-none text-amber-50 shadow-lg">藏</span>
          <span className="text-[10px] font-semibold tracking-[0.34em] text-amber-200/80">体素微缩造境 · 第七号</span>
        </div>
        <h1 className="mt-2 text-[42px] leading-none font-bold tracking-[0.14em] text-amber-50 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] max-md:text-[27px]" style={{ fontFamily: '"VoxelHan", "Songti SC", "STSong", "SimSun", serif' }}>
          瓶中沧海
        </h1>
        <div className="mt-3 h-px w-32 bg-gradient-to-r from-amber-200/70 to-transparent max-md:w-20" />
        <p className="mt-2.5 text-[11px] tracking-[0.16em] text-slate-300/85 max-md:hidden">
          暴风号 · 全帆航行&nbsp;&nbsp;|&nbsp;&nbsp;{tele.voxels.toLocaleString()} 枚体素&nbsp;&nbsp;|&nbsp;&nbsp;实时波浪物理
        </p>
      </header>""")

# ---------- top right ----------
rep("{fmtTime(tele.time)} · {tele.fps} fps", "{fmtTime(tele.time)} · {tele.fps} 帧/秒")
rep("""        <button onClick={toggleSound} title={soundOn ? 'Mute the sea' : 'Hear the sea'}""",
    """        <button onClick={toggleSound} title={soundOn ? '静音 · 关闭海声' : '聆听 · 打开海声'}""")
rep('        <button onClick={() => setHelpOpen(true)} title="About this diorama"',
    '        <button onClick={() => setHelpOpen(true)} title="策展手记 · 关于这件作品"'),

# ---------- panel shell ----------
rep("""        max-md:inset-x-3 max-md:bottom-20 max-md:max-h-[52vh]
        md:top-1/2 md:right-5 md:w-[318px] md:-translate-y-1/2 md:max-h-[86vh]
        ${panelOpen ? 'opacity-100' : 'pointer-events-none opacity-0 md:translate-x-4'}`}
        style={{ background: 'rgba(13,20,32,0.82)' }}>
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.25em] text-amber-100/90 uppercase">
            <span className="block h-4 w-4">{I.sliders}</span> Ship's controls
          </div>
          <button onClick={() => setPanelOpen(false)} className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white">""",
    """        max-md:inset-x-3 max-md:bottom-20 max-md:max-h-[52vh]
        md:top-1/2 md:right-5 md:w-[326px] md:-translate-y-1/2 md:max-h-[88vh]
        ${panelOpen ? 'opacity-100' : 'pointer-events-none opacity-0 md:translate-x-4'}`}
        style={{ background: 'linear-gradient(160deg, rgba(20,30,45,0.90), rgba(9,14,23,0.88))' }}>
        <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-200/50 to-transparent" />
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2 text-[12px] font-bold tracking-[0.22em] text-amber-100/95">
            <span className="block h-4 w-4">{I.sliders}</span> 航海控制台
          </div>
          <button onClick={() => setPanelOpen(false)} title="收起面板" className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white">""")

# ---------- sections ----------
rep("""          <Section icon={I.waves} title="Sea & wind">
            <Slider label="Sea state" value={P.sea} min={0} max={1} step={0.01} onChange={(v) => set('sea', v)} hint={beaufortLabel(P.sea)} />
            <Slider label="Wind" value={P.wind} min={0} max={1} step={0.01} onChange={(v) => set('wind', v)} hint={`${Math.round(4 + P.wind * 34)} kn · ${P.wind < 0.33 ? 'light airs' : P.wind < 0.66 ? 'fresh breeze' : 'near gale'}`} />
          </Section>""",
    """          <Section icon={I.waves} title="海况与风">
            <Slider label="海况" value={P.sea} min={0} max={1} step={0.01} onChange={(v) => set('sea', v)} hint={beaufortLabel(P.sea)} />
            <Slider label="风力" value={P.wind} min={0} max={1} step={0.01} onChange={(v) => set('wind', v)} hint={`${Math.round(4 + P.wind * 34)} 节 · ${P.wind < 0.33 ? '轻风' : P.wind < 0.66 ? '劲风' : '烈风'}`} />
          </Section>""")
rep("""          <Section icon={I.sun} title="Sky & hour">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs text-slate-300">Time of day</span>""",
    """          <Section icon={I.sun} title="天光与时刻">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs text-slate-300">此刻船钟</span>""")
rep("""              {([['Dawn', 6.6], ['Noon', 12], ['Dusk', 18.3], ['Night', 23.6]] as const).map(([n, h]) => (""",
    """              {([['破晓', 6.6], ['正午', 12], ['黄昏', 18.3], ['夜航', 23.6]] as const).map(([n, h]) => (""")
rep('              <button onClick={() => set(\'timePlaying\', !P.timePlaying)} title="Run the day cycle"',
    '              <button onClick={() => set(\'timePlaying\', !P.timePlaying)} title="让昼夜自行流转"')
rep("""          <Section icon={I.eye} title="Bottle & view">
            <Slider label="Glass" value={P.glass} min={0} max={0.35} step={0.01} onChange={(v) => set('glass', v)} hint={P.glass < 0.05 ? 'near invisible' : P.glass < 0.2 ? 'hand-blown' : 'thick antique'} />""",
    """          <Section icon={I.eye} title="瓶身与视角">
            <Slider label="玻璃厚度" value={P.glass} min={0} max={0.35} step={0.01} onChange={(v) => set('glass', v)} hint={P.glass < 0.05 ? '几近无物' : P.glass < 0.2 ? '手工吹制' : '厚重老玻璃'} />""")
rep("""              <Toggle label="Glass" on={P.showGlass} onClick={() => set('showGlass', !P.showGlass)} />
              <Toggle label="Orbit" on={P.autoOrbit} onClick={() => set('autoOrbit', !P.autoOrbit)} />
              <Toggle label="Foam" on={P.foam} onClick={() => set('foam', !P.foam)} />
              <Toggle label="Labels" on={P.labels} onClick={() => set('labels', !P.labels)} />
              <Toggle label="Gulls" on={P.birds} onClick={() => set('birds', !P.birds)} />
              <Toggle label="Sea life" on={P.sealife} onClick={() => set('sealife', !P.sealife)} />""",
    """              <Toggle label="玻璃" on={P.showGlass} onClick={() => set('showGlass', !P.showGlass)} />
              <Toggle label="自动环绕" on={P.autoOrbit} onClick={() => set('autoOrbit', !P.autoOrbit)} />
              <Toggle label="浪沫" on={P.foam} onClick={() => set('foam', !P.foam)} />
              <Toggle label="标注" on={P.labels} onClick={() => set('labels', !P.labels)} />
              <Toggle label="海鸥" on={P.birds} onClick={() => set('birds', !P.birds)} />
              <Toggle label="海洋生物" on={P.sealife} onClick={() => set('sealife', !P.sealife)} />""")
rep("""          <Section icon={I.flame} title="Action">""", """          <Section icon={I.flame} title="操船 · 火炮">""")
rep("""text-red-100 uppercase transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-40">Port</button>""",
    """text-red-100 tracking-[0.18em] transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-40">左舷</button>""")
rep("""text-amber-100 uppercase transition hover:bg-amber-400/30 disabled:cursor-not-allowed disabled:opacity-40">Broadside</button>""",
    """text-amber-100 tracking-[0.18em] transition hover:bg-amber-400/30 disabled:cursor-not-allowed disabled:opacity-40">全舷齐射</button>""")
rep("""text-red-100 uppercase transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-40">Stbd</button>""",
    """text-red-100 tracking-[0.18em] transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-40">右舷</button>""")
rep("""                <span className="block h-3 w-3">{P.paused ? I.play : I.pause}</span>{P.paused ? 'Sail' : 'Becalm'}""",
    """                <span className="block h-3 w-3">{P.paused ? I.play : I.pause}</span>{P.paused ? '启航' : '停航'}""")
rep("""                <span className="block h-3 w-3">{I.reset}</span>View""",
    """                <span className="block h-3 w-3">{I.reset}</span>复位""")
rep("""                <span className="block h-3 w-3">{I.camera}</span>Photo""",
    """                <span className="block h-3 w-3">{I.camera}</span>留影""")
rep("""          <Section icon={I.anchor} title="Ship's log · live">""", """          <Section icon={I.anchor} title="航行日志 · 实时">""")
rep("""              <Tele label="Pitch" value={`${tele.pitch >= 0 ? '+' : ''}${tele.pitch.toFixed(1)}°`} frac={tele.pitch / 12} />
              <Tele label="Roll" value={`${tele.roll >= 0 ? '+' : ''}${tele.roll.toFixed(1)}°`} frac={tele.roll / 12} />
              <Tele label="Heave" value={`${tele.heave >= 0 ? '+' : ''}${tele.heave.toFixed(2)}m`} frac={tele.heave / 1.2} />
              <Tele label="Wave" value={`${tele.waveH >= 0 ? '+' : ''}${tele.waveH.toFixed(2)}m`} frac={tele.waveH / 1.2} />""",
    """              <Tele label="纵摇" value={`${tele.pitch >= 0 ? '+' : ''}${tele.pitch.toFixed(1)}°`} frac={tele.pitch / 12} />
              <Tele label="横摇" value={`${tele.roll >= 0 ? '+' : ''}${tele.roll.toFixed(1)}°`} frac={tele.roll / 12} />
              <Tele label="垂荡" value={`${tele.heave >= 0 ? '+' : ''}${tele.heave.toFixed(2)} 米`} frac={tele.heave / 1.2} />
              <Tele label="波高" value={`${tele.waveH >= 0 ? '+' : ''}${tele.waveH.toFixed(2)} 米`} frac={tele.waveH / 1.2} />""")
rep("""              <span>cannonballs aloft: {tele.balls}</span>
              <span>{tele.fps} fps</span>""",
    """              <span>空中炮弹：{tele.balls} 发</span>
              <span>{tele.fps} 帧/秒</span>""")

# ---------- nav ----------
rep("""        {([['Showcase', 'showcase'], ['Lighthouse', 'lighthouse'], ['Deck', 'deck'], ['Island', 'island'], ['Top', 'top'], ['Inside', 'inside']] as const).map(([label, key]) => (
          <button key={key} onClick={() => apiRef.current?.flyTo(key)}
            className="rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-wider whitespace-nowrap text-slate-300 uppercase transition hover:bg-amber-200/15 hover:text-amber-100">{label}</button>""",
    """        {([['全景', 'showcase'], ['灯塔', 'lighthouse'], ['甲板', 'deck'], ['小岛', 'island'], ['俯瞰', 'top'], ['瓶内', 'inside']] as const).map(([label, key]) => (
          <button key={key} onClick={() => apiRef.current?.flyTo(key)}
            className="rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.18em] whitespace-nowrap text-slate-300 transition hover:bg-amber-200/15 hover:text-amber-100 max-md:px-2.5">{label}</button>""")
rep("""            <span className="block h-3.5 w-3.5">{I.sliders}</span>Controls""",
    """            <span className="block h-3.5 w-3.5">{I.sliders}</span>控制台""")
rep("""        drag · orbit&ensp;/&ensp;scroll · zoom&ensp;/&ensp;right-drag · pan""",
    """        拖动 · 旋转&ensp;/&ensp;滚轮 · 缩放&ensp;/&ensp;右键拖动 · 平移""")

# ---------- help ----------
rep("""            <div className="mb-1 text-[10px] font-bold tracking-[0.3em] text-amber-200/70 uppercase">Curator's notes</div>
            <h2 className="font-serif text-2xl font-bold text-amber-50" style={{ fontFamily: 'Georgia, serif' }}>Tempest in a Bottle</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-300">
              A hand-built voxel ocean sealed in hand-blown glass. Every plank, sail, coral and cobble
              is a real voxel — no scanned assets, no image textures except the painted label.
              The sea is a four-wave directional spectrum; the ship rides it on spring-damper
              heave, pitch and roll, heels over in the wind, and recoils when her guns speak.
            </p>
            <ul className="mt-3 space-y-1.5 text-[13px] text-slate-300">
              <li><b className="text-amber-100">Sail her:</b> raise the sea state past Storm and watch for lightning — then fire a broadside.</li>
              <li><b className="text-amber-100">Dive inside:</b> the <i>Inside</i> camera slips through the glass; it fades automatically.</li>
              <li><b className="text-amber-100">Night watch:</b> drag time to 23:00 — the lighthouse, lanterns, campfire and buoy take over.</li>
              <li><b className="text-amber-100">Look closer:</b> treasure glints off Palm Cay, an octopus hides by the anchor, dolphins breach on their own schedule.</li>
            </ul>
            <p className="mt-3 text-[12px] leading-relaxed text-slate-400">
              Sound is synthesized live (surf, wind, creaks, cannon) — nothing is sampled.
              Everything runs offline in this single file.
            </p>
            <button onClick={() => setHelpOpen(false)}
              className="mt-4 w-full rounded-lg border border-amber-200/40 bg-amber-200/10 py-2 text-sm font-semibold tracking-widest text-amber-100 uppercase transition hover:bg-amber-200/25">Back to the sea</button>""",
    """            <div className="mb-1 text-[10px] font-bold tracking-[0.3em] text-amber-200/70">策 展 手 记</div>
            <h2 className="text-2xl font-bold tracking-[0.14em] text-amber-50" style={{ fontFamily: '"VoxelHan", "Songti SC", "STSong", serif' }}>瓶中沧海</h2>
            <div className="mt-3 h-px w-full bg-gradient-to-r from-amber-200/60 via-amber-200/20 to-transparent" />
            <p className="mt-3 text-[13px] leading-[1.9] text-slate-300">
              一只手工吹制的玻璃瓶，封着一整片会呼吸的海。船板、船帆、珊瑚、卵石、藤壶，
              全是一枚枚真实的体素，没有扫描模型，也没有外部贴图——除了那张手绘瓶贴。
              海面由四组方向波叠加而成；船以弹簧—阻尼解算垂荡、纵摇与横摇，随风倾斜，
              开炮时还会后座。炮弹走带空气阻尼的弹道，落水时炸开浪花。
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-[1.8] text-slate-300">
              <li><b className="text-amber-100">扬帆：</b>把海况推到「风暴」，等一道闪电，再按「全舷齐射」。</li>
              <li><b className="text-amber-100">入瓶：</b>切到「瓶内」机位，镜头穿过玻璃时瓶壁会自动淡出。</li>
              <li><b className="text-amber-100">夜航：</b>把时刻拖到 23:00——灯塔、船灯、篝火与浮标会接替太阳。</li>
              <li><b className="text-amber-100">细看：</b>棕榈屿外沉着金币，旧锚旁藏着章鱼，海豚会按自己的节奏跃出水面。</li>
            </ul>
            <p className="mt-4 border-t border-white/10 pt-3 text-[12px] leading-[1.8] text-slate-400">
              浪声、风声、船板吱呀与炮响都是实时合成的波形，没有一段采样音频；
              整件作品离线运行在这一个 HTML 文件里。
            </p>
            <button onClick={() => setHelpOpen(false)}
              className="mt-5 w-full rounded-lg border border-amber-200/40 bg-amber-200/10 py-2 text-sm font-semibold tracking-[0.3em] text-amber-100 transition hover:bg-amber-200/25">回到海上</button>""")

# ---------- loading / webgl error ----------
rep("""        <div className="font-serif mt-4 text-xl text-amber-50" style={{ fontFamily: 'Georgia, serif' }}>Tempest in a Bottle</div>
        <div className="mt-1 text-xs tracking-[0.25em] text-slate-400 uppercase">{loadMsg}</div>""",
    """        <div className="mt-5 text-[26px] font-bold tracking-[0.32em] text-amber-50" style={{ fontFamily: '"VoxelHan", "Songti SC", "STSong", serif' }}>瓶中沧海</div>
        <div className="mt-2 text-[11px] tracking-[0.3em] text-slate-400">{loadMsg}</div>""")
rep("""            <h2 className="font-serif text-xl text-red-100">The bottle stayed empty</h2>""",
    """            <h2 className="text-xl font-bold tracking-widest text-red-100">瓶子还是空的</h2>""")

# ---------- small components ----------
rep("""      <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.22em] text-slate-400 uppercase">
        <span className="block h-3.5 w-3.5 text-amber-200/70">{icon}</span>{title}
      </div>""",
    """      <div className="mb-2.5 flex items-center gap-2 text-[10px] font-bold tracking-[0.24em] text-slate-400">
        <span className="block h-3.5 w-3.5 text-amber-200/70">{icon}</span>
        <span>{title}</span>
        <span className="ml-1 h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
      </div>""")
rep("""        <span className="text-xs text-slate-300">{label}</span>
        <span className="text-[11px] text-amber-100/90 italic">{hint}</span>""",
    """        <span className="text-xs tracking-[0.1em] text-slate-300">{label}</span>
        <span className="text-[11px] tracking-[0.08em] text-amber-100/90">{hint}</span>""")
rep("""      className={`flex items-center justify-between rounded-lg border px-2 py-1.5 text-[11px] font-medium tracking-wide transition""",
    """      className={`flex items-center justify-between rounded-lg border px-2 py-1.5 text-[11px] font-medium tracking-[0.08em] transition""")

p.write_text(s, encoding='utf-8')
print('patched App.tsx, replacements applied, bytes =', len(s.encode('utf-8')))
