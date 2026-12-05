import asyncio, sys, os
from playwright.async_api import async_playwright

ROOT = os.path.abspath('dist/index.html')
URL = 'file://' + ROOT
OUT = 'source/shots'
os.makedirs(OUT, exist_ok=True)

async def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'desktop'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        errors, failed = [], []
        if mode == 'desktop':
            ctx = await browser.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1)
        else:
            ctx = await browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script("try{localStorage.setItem('ankang-theme','dark')}catch(e){}")
        page = await ctx.new_page()
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('requestfailed', lambda r: failed.append(r.url))
        await page.goto(URL)
        await page.wait_for_timeout(2600)

        async def shot(name):
            await page.wait_for_timeout(900)
            await page.screenshot(path=f'{OUT}/{mode}-{name}.png')
            print('shot', name)

        async def goto(sel):
            await page.evaluate(f"window.scrollTo({{top: document.querySelector('{sel}').getBoundingClientRect().top + window.scrollY - 70, behavior:'instant'}})")
            await page.wait_for_timeout(1200)

        await shot('01-cover-dark')
        # theme toggle
        await page.click('button[aria-label*="白昼"]')
        await page.wait_for_timeout(1400)
        await shot('02-cover-light')
        await goto('#atlas'); await shot('03-atlas-light')
        await goto('#ch1'); await shot('04-ch1-light')
        await goto('#s1-1'); await shot('05-s11-light')
        # back to dark for the rest
        await page.click('button[aria-label*="夜航"]')
        await page.wait_for_timeout(900)
        await goto('#s1-2'); await shot('06-s12-dark')
        # find NapGates feature
        await page.evaluate("(()=>{const e=document.querySelectorAll('.feature')[3];window.scrollTo({top:e.getBoundingClientRect().top+window.scrollY-120,behavior:'instant'})})()")
        await shot('07-napgates-dark')
        await goto('#s2-1'); await shot('08-s21-dark')
        await page.evaluate("(()=>{const e=document.querySelectorAll('.feature')[11];window.scrollTo({top:e.getBoundingClientRect().top+window.scrollY-120,behavior:'instant'})})()")
        await shot('09-trustlocks-dark')
        await goto('#s3-3'); await shot('10-s33-dark')
        await page.evaluate("(()=>{const e=[...document.querySelectorAll('.feature-title')].find(x=>x.textContent.includes('双轨制防火墙'));window.scrollTo({top:e.getBoundingClientRect().top+window.scrollY-110,behavior:'instant'})})()")
        await shot('11-dualtrack-dark')
        await goto('#finale'); await shot('12-finale-dark')
        # toc drawer
        await page.click('button[aria-label="打开目录"]')
        await page.wait_for_timeout(700)
        await shot('13-toc-dark')
        # horizontal overflow check
        ov = await page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        print('H-OVERFLOW-PX:', ov)
        print('CONSOLE-ERRORS:', errors[:10])
        print('FAILED-REQUESTS:', failed[:10])
        await browser.close()

asyncio.run(main())
