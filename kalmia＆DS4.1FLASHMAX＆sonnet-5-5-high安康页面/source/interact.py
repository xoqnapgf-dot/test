import asyncio, os
from playwright.async_api import async_playwright
URL='file://'+os.path.abspath('dist/index.html')
OUT='source/shots'; os.makedirs(OUT,exist_ok=True)
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch()
        ctx=await b.new_context(viewport={'width':1280,'height':900})
        await ctx.add_init_script("try{localStorage.setItem('ankang-theme','dark')}catch(e){}")
        p=await ctx.new_page()
        errs=[]; p.on('pageerror',lambda e:errs.append(str(e)))
        await p.goto(URL); await p.wait_for_timeout(2000)
        async def scrollto(expr):
            await p.evaluate(f"(()=>{{const e={expr};window.scrollTo({{top:e.getBoundingClientRect().top+window.scrollY-100,behavior:'instant'}})}})()")
            await p.wait_for_timeout(500)
        # font size test
        before=await p.evaluate("getComputedStyle(document.querySelector('.reader p')).fontSize")
        await p.click('button[aria-label="增大字号"]'); await p.click('button[aria-label="增大字号"]')
        await p.wait_for_timeout(300)
        after=await p.evaluate("getComputedStyle(document.querySelector('.reader p')).fontSize")
        print('FONT before/after:', before, after)
        await p.click('button[aria-label="减小字号"]'); await p.click('button[aria-label="减小字号"]')
        # NapGates
        await scrollto("[...document.querySelectorAll('.feature-title')].find(x=>x.textContent.includes('三关检验'))")
        for _ in range(3):
            await p.click('text=推进检验' if _<2 else 'text=得出裁决')
            await p.wait_for_timeout(350)
        await p.wait_for_timeout(400)
        verdict=await p.evaluate("document.body.innerText.includes('三关全部通过')")
        print('NAP verdict shown:', verdict)
        await p.screenshot(path=f'{OUT}/int-nap-verdict.png')
        # TrustLocks
        await scrollto("[...document.querySelectorAll('.feature-title')].find(x=>x.textContent.includes('消亡引擎'))")
        tasks=await p.query_selector_all('.meter-track ~ div button')
        # click the 5 task buttons within the trustlocks panel
        btns=await p.evaluate_handle("[...document.querySelectorAll('button')].filter(b=>/追缴旧央行|返还可明确|清算垄断|完成对系统|清偿正义债券/.test(b.textContent))")
        n=await p.evaluate("els=>els.length", btns)
        for i in range(n):
            await p.evaluate("els=>els["+str(i)+"].click()", btns)
            await p.wait_for_timeout(200)
        await p.wait_for_timeout(900)
        dead=await p.evaluate("document.body.innerText.includes('机构自动终结')")
        power=await p.evaluate("(document.body.innerText.match(/信托剩余权力\\s*(\\d+)%/)||[])[1]")
        print('TRUST tasks:',n,'dead:',dead,'power:',power)
        await p.screenshot(path=f'{OUT}/int-trust-dead.png')
        # DualTrack new mode crash
        await scrollto("[...document.querySelectorAll('.feature-title')].find(x=>x.textContent.includes('双轨制防火墙'))")
        await p.click('text=引爆市场泡沫'); await p.wait_for_timeout(1700)
        await p.screenshot(path=f'{OUT}/int-dual-new-crash.png')
        await p.click('text=旧世界 · 单轨捆绑'); await p.wait_for_timeout(400)
        await p.click('text=引爆市场泡沫'); await p.wait_for_timeout(1700)
        await p.screenshot(path=f'{OUT}/int-dual-old-crash.png')
        oldtxt=await p.evaluate("document.body.innerText.includes('衣食住行陷入绝境')")
        print('DUAL old-mode survival crash:', oldtxt)
        print('PAGEERRORS:', errs[:5])
        await b.close()
asyncio.run(main())
