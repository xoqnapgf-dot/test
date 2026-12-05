"""Frame, interaction, viewport and standalone-file regression checks."""
import json
import shutil
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / ".check"
OUT.mkdir(exist_ok=True)
(OUT / "standalone").mkdir(exist_ok=True)
shutil.copy2(ROOT / "dist/index.html", OUT / "standalone/index.html")
URL = (OUT / "standalone/index.html").as_uri() + "?debug=1"
TIMES = [8, 15, 25, 31, 40, 46, 55, 61, 68, 74, 80, 86, 95, 105, 116, 122, 131, 137, 145, 155, 164, 170, 180, 190, 200, 210, 216, 225, 239, 248, 257, 265, 279, 286, 295, 303, 312, 320, 328, 341]
report = {"errors": [], "requests": [], "viewports": {}}

def contact(files, tag, cols=4, tw=420):
    for k in range(0, len(files), 12):
        batch = files[k:k+12]
        th = 270
        sheet = Image.new("RGB", (cols*tw, ((len(batch)+cols-1)//cols)*(th+22)), "#0a0d11")
        d = ImageDraw.Draw(sheet)
        for i, (label, file) in enumerate(batch):
            im = Image.open(file).convert("RGB")
            im.thumbnail((tw, th))
            x,y=(i%cols)*tw,(i//cols)*(th+22)
            sheet.paste(im, (x+(tw-im.width)//2,y))
            d.text((x+10,y+th+3), str(label), fill="#dfcb9c")
        sheet.save(OUT / f"{tag}-{k//12}.jpg", quality=87)

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    context = browser.new_context(viewport={"width": 1440, "height": 900}, offline=True)
    page = context.new_page()
    page.on("pageerror", lambda e: report["errors"].append(str(e)))
    page.on("console", lambda m: report["errors"].append(m.text) if m.type == "error" else None)
    page.on("request", lambda r: report["requests"].append(r.url[:120]))
    page.goto(URL, wait_until="load")
    page.wait_for_function("document.querySelector('.open-book') && !document.querySelector('.open-book').disabled")
    page.wait_for_timeout(2200)
    page.screenshot(path=str(OUT/"cover-desktop.png"), timeout=90000)
    page.locator(".open-book").click()
    page.wait_for_timeout(1100)
    report["audio"] = page.evaluate("[...document.querySelectorAll('audio')].map(a=>({duration:a.duration,ready:a.readyState,error:a.error&&a.error.code,paused:a.paused,currentTime:a.currentTime,src:a.src.slice(0,5)}))")
    page.evaluate("window.__wx.pause()")
    shots=[]
    for t in TIMES:
        page.evaluate(f"window.__wx.seek({t})")
        page.wait_for_timeout(300 if not 62<t<139 else 650)
        file=OUT/f"frame-{t}.png"
        page.screenshot(path=str(file), timeout=90000, animations="disabled")
        shots.append((f"{t}s",file))
    contact(shots,"timeline")
    # A full chapter sheet, keyboard navigation and end screen.
    page.locator('[aria-controls="chapter-sheet"]').click()
    page.screenshot(path=str(OUT/"chapters-desktop.png"), timeout=90000)
    report["chapterCount"] = page.locator(".chapter-list button").count()
    page.keyboard.press("Escape")
    report["escapeClosed"] = page.locator(".chapter-sheet").count()==0
    page.evaluate("window.__wx.seek(349.17)")
    page.screenshot(path=str(OUT/"end-desktop.png"), timeout=90000)
    report["endVisible"] = page.locator(".end-screen").count()==1
    for tag,w,h in [("phone",390,844),("small-phone",320,568),("landscape",844,390),("tablet",768,1024),("wide",1920,1080)]:
        page.set_viewport_size({"width":w,"height":h})
        page.reload(wait_until="load")
        page.wait_for_function("!document.querySelector('.open-book').disabled")
        page.wait_for_timeout(2000)
        page.screenshot(path=str(OUT/f"cover-{tag}.png"),timeout=90000,animations="disabled")
        page.evaluate("window.__wx.start();window.__wx.seek(15)")
        page.wait_for_timeout(450)
        page.screenshot(path=str(OUT/f"player-{tag}.png"),timeout=90000,animations="disabled")
        report["viewports"][tag]=page.evaluate("""()=>{const b=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,scroll:e.scrollHeight,client:e.clientHeight}};return {stage:b('.stage'),captions:b('.captions'),controls:b('.player-controls'),body:document.body.scrollWidth,viewport:innerWidth}}""")
        page.locator('[aria-controls="chapter-sheet"]').click()
        page.screenshot(path=str(OUT/f"chapters-{tag}.png"),timeout=90000,animations="disabled")
        page.keyboard.press("Escape")
    report["errors"]=list(dict.fromkeys(report["errors"]))
    report["networkDependencies"]=[u for u in report["requests"] if u.startswith(('http:', 'https:'))]
    browser.close()

(OUT/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in report.items() if k not in ('requests',)},ensure_ascii=False,indent=2))