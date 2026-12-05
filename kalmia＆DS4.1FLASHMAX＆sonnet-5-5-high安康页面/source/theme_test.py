import asyncio, os
from playwright.async_api import async_playwright
URL='file://'+os.path.abspath('dist/index.html')
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch()
        ctx=await b.new_context(viewport={'width':1280,'height':800})
        await ctx.add_init_script("try{localStorage.setItem('ankang-theme','dark')}catch(e){}")
        p=await ctx.new_page(); errs=[]
        p.on('pageerror',lambda e:errs.append(str(e)))
        await p.goto(URL); await p.wait_for_timeout(1800)
        has_vt = await p.evaluate("typeof document.startViewTransition")
        await p.click('[data-theme-toggle]')
        await p.wait_for_timeout(350)
        mid = await p.evaluate("[document.documentElement.getAttribute('data-theme'), document.documentElement.classList.contains('theme-switching')]")
        await p.screenshot(path='source/shots/theme-mid.png')
        await p.wait_for_timeout(1300)
        end = await p.evaluate("[document.documentElement.getAttribute('data-theme'), document.documentElement.classList.contains('theme-switching'), localStorage.getItem('ankang-theme')]")
        await p.keyboard.press('t'); await p.wait_for_timeout(1400)
        kb = await p.evaluate("document.documentElement.getAttribute('data-theme')")
        print('startViewTransition:',has_vt,'| mid:',mid,'| end:',end,'| after T key:',kb,'| errs:',errs)
        await b.close()
asyncio.run(main())
