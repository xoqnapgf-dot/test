import asyncio, os
from playwright.async_api import async_playwright
URL='file://'+os.path.abspath('dist/index.html')
OUT='source/shots'; os.makedirs(OUT,exist_ok=True)

async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch()
        ctx=await b.new_context(viewport={'width':1440,'height':900})
        await ctx.add_init_script("try{localStorage.setItem('ankang-theme','dark')}catch(e){}")
        p=await ctx.new_page(); errs=[]; failed=[]
        p.on('pageerror',lambda e:errs.append(str(e)))
        p.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        p.on('requestfailed',lambda r:failed.append(r.url))
        await p.goto(URL); await p.wait_for_timeout(1800); await p.evaluate("try{localStorage.removeItem('ankang-pos')}catch(e){}")
        async def top(expr,off=70):
            await p.evaluate(f"window.scrollTo({{top:{expr}.getBoundingClientRect().top+window.scrollY-{off},behavior:'instant'}})")
            await p.wait_for_timeout(600)

        # 1. search via keyboard shortcut
        await p.keyboard.press('/'); await p.wait_for_timeout(500)
        opened = await p.evaluate("!!document.querySelector('input[aria-label=\"检索原文\"]')")
        await p.fill('input[aria-label="检索原文"]','个体主权'); await p.wait_for_timeout(600)
        count = await p.evaluate("document.querySelectorAll('[data-r]').length")
        await p.screenshot(path=f'{OUT}/deep-search.png')
        await p.keyboard.press('Enter'); await p.wait_for_timeout(1400)
        flash = await p.evaluate("!!document.querySelector('.flash-target')")
        await p.screenshot(path=f'{OUT}/deep-search-jump.png')
        print('SEARCH opened:',opened,'results:',count,'flash:',flash)

        # 2. resume card after scroll + reload
        await p.evaluate("window.scrollTo({top:document.querySelector('#s1-2').getBoundingClientRect().top+window.scrollY,behavior:'instant'})")
        await p.wait_for_timeout(1400)
        await p.reload(); await p.wait_for_timeout(1600)
        await p.evaluate("window.scrollTo({top:0,behavior:'instant'})"); await p.wait_for_timeout(900)
        resume = await p.evaluate("document.body.innerText.includes('上次阅读')")
        fonts = await p.evaluate("[document.fonts.check('16px \"An Serif\"'), document.fonts.check('16px \"An Sans\"'), document.fonts.check('16px \"An Grotesk\"'), document.fonts.check('16px \"An Mono\"')]")
        print('FONTS loaded:', fonts)
        await p.screenshot(path=f'{OUT}/deep-cover-resume.png')
        print('RESUME card:', resume)

        # 3. focus mode via key
        await p.keyboard.press('f'); await p.wait_for_timeout(500)
        focus = await p.evaluate("document.documentElement.classList.contains('focus-mode')")
        await p.screenshot(path=f'{OUT}/deep-focus.png')
        await p.keyboard.press('f'); await p.wait_for_timeout(300)
        print('FOCUS mode:', focus)

        # 4. concordance
        await top("document.querySelector('#index')",80)
        await p.wait_for_timeout(700)
        n = await p.evaluate("document.querySelectorAll('.concordance-row').length")
        await p.screenshot(path=f'{OUT}/deep-index.png')
        await p.evaluate("document.querySelectorAll('.concordance-row')[3].click()")
        await p.wait_for_timeout(1200)
        flash2 = await p.evaluate("!!document.querySelector('.flash-target')")
        print('CONCORDANCE rows:',n,'jump flash:',flash2)

        # 5. interlude dossier
        await top("[...document.querySelectorAll('.interlude')][0]",60)
        await p.wait_for_timeout(700)
        dossier = await p.evaluate("document.querySelectorAll('.interlude').length")
        await p.screenshot(path=f'{OUT}/deep-interlude.png')
        print('INTERLUDES:',dossier)

        # 6. dropcap presence
        dc = await p.evaluate("document.querySelectorAll('p.dropcap').length")
        print('DROPCAPS:', dc)

        ov = await p.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
        print('OVERFLOW:',ov,'ERRORS:',errs[:5],'FAILED:',failed[:3])
        await b.close()
asyncio.run(main())
