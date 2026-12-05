import asyncio, os, sys
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath('dist/index.html')
OUT = 'source/shots'; os.makedirs(OUT, exist_ok=True)

OVERFLOW_JS = """
(() => {
  const vw = document.documentElement.clientWidth;
  const bad = [];
  document.querySelectorAll('body *').forEach(el => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') return;
    if (el.closest('[aria-hidden="true"]')) return;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    // skip things clipped by an ancestor with overflow hidden/auto
    let p = el.parentElement, clipped = false;
    while (p && p !== document.body) {
      const o = getComputedStyle(p);
      if (/(hidden|clip|auto|scroll)/.test(o.overflowX)) { clipped = true; break; }
      p = p.parentElement;
    }
    if (clipped) return;
    if (r.right > vw + 1.5 || r.left < -1.5) bad.push((el.tagName + '.' + (el.className && el.className.baseVal === undefined ? String(el.className).slice(0, 50) : '')) + ' L' + Math.round(r.left) + ' R' + Math.round(r.right));
  });
  const scrollers = [...document.querySelectorAll('body *')].filter(el => {
    const o = getComputedStyle(el);
    return /(auto|scroll)/.test(o.overflowX) && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
  }).map(el => el.tagName + '.' + String(el.className).slice(0, 40));
  return { vw, bad: bad.slice(0, 12), nBad: bad.length, scrollers };
})()
"""

async def run(tag, vp, theme, mobile=False):
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        ctx = await b.new_context(viewport=vp, device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
        await ctx.add_init_script(f"try{{localStorage.setItem('ankang-theme','{theme}')}}catch(e){{}}")
        p = await ctx.new_page(); errs = []; failed = []
        p.on('pageerror', lambda e: errs.append(str(e)))
        p.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        p.on('requestfailed', lambda r: failed.append(r.url))
        await p.goto(URL); await p.wait_for_timeout(2400)

        async def top(sel, off=70, n=0):
            await p.evaluate(f"window.scrollTo({{top:document.querySelectorAll('{sel}')[{n}].getBoundingClientRect().top+window.scrollY-{off},behavior:'instant'}})")
            await p.wait_for_timeout(1800)
        async def shot(name):
            await p.wait_for_timeout(500); await p.screenshot(path=f'{OUT}/{tag}-{name}.png')

        fonts = await p.evaluate("['An Serif','An Sans','An Grotesk','An Mono'].map(f=>document.fonts.check('16px \"'+f+'\"'))")
        print(tag, 'fonts', fonts)
        await shot('cover')
        await top('#atlas', 60); await shot('atlas')
        await top('#s3-5', 60); await shot('sigil-s35')
        await top('#s4-2', 60); await shot('sigil-s42')
        await top('#s2-2', 60); await shot('sigil-s22')
        # dual track
        await p.evaluate("(()=>{const e=[...document.querySelectorAll('.feature-title')].find(x=>x.textContent.includes('双轨制防火墙'));window.scrollTo({top:e.getBoundingClientRect().top+window.scrollY-80,behavior:'instant'})})()")
        await p.wait_for_timeout(1200)
        await p.click('text=引爆市场泡沫'); await p.wait_for_timeout(1900)
        await shot('dualtrack-crash')
        await top('#finale', 0); await shot('finale')
        o = await p.evaluate(OVERFLOW_JS)
        print(tag, 'viewport', o['vw'], '| elements beyond viewport:', o['nBad'], o['bad'][:6], '| inner x-scrollers:', o['scrollers'])
        ov = await p.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
        print(tag, 'doc overflow:', ov, '| errors:', errs[:3], '| failed:', failed[:3])
        await b.close()

which = sys.argv[1] if len(sys.argv) > 1 else 'all'
async def main():
    if which in ('all', 'desk'):
        await run('d-dark', {'width': 1440, 'height': 900}, 'dark')
        await run('d-light', {'width': 1440, 'height': 900}, 'light')
    if which in ('all', 'mob'):
        await run('m-dark', {'width': 390, 'height': 844}, 'dark', True)
        await run('m-light', {'width': 390, 'height': 844}, 'light', True)
        await run('m-small', {'width': 360, 'height': 740}, 'dark', True)
asyncio.run(main())
