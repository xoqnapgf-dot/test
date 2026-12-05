"""Play the entire film in real time from an isolated, offline HTML file."""
import json
import shutil
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
out = root / ".check"
out.mkdir(exist_ok=True)
(out / "playback-only").mkdir(exist_ok=True)
shutil.copy2(root / "dist/index.html", out / "playback-only/index.html")
url = (out / "playback-only/index.html").as_uri() + "?debug=1"
report = {"errors": [], "externalRequests": [], "samples": [], "finished": False}
targets = [12, 45, 74, 89, 154, 210, 238, 268, 296, 322, 334, 342]
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    ctx = browser.new_context(viewport={"width":1280,"height":800}, offline=True)
    page = ctx.new_page()
    page.on("pageerror", lambda e: report["errors"].append(str(e)))
    page.on("console", lambda m: report["errors"].append(m.text) if m.type=="error" else None)
    page.on("request", lambda r: report["externalRequests"].append(r.url) if r.url.startswith(("http:","https:")) else None)
    page.goto(url, wait_until="load")
    page.wait_for_function("!document.querySelector('.open-book').disabled")
    page.locator(".open-book").click()
    started=time.monotonic(); last_sample=-20
    while time.monotonic()-started<385:
        page.wait_for_timeout(1000)
        state=page.evaluate("window.__wx.state()")
        at=state["t"]
        if at-last_sample>14 or page.locator(".end-screen").count():
            report["samples"].append(page.evaluate("""()=>{const a=[...document.querySelectorAll('audio')];return {time:window.__wx.state().t,playing:window.__wx.state().playing,audio:a.map(x=>({time:x.currentTime,paused:x.paused,error:x.error&&x.error.code})),caption:document.querySelector('.captions')?.textContent||'',chapter:document.querySelector('.player-current')?.textContent||''}}"""))
            last_sample=at
        if targets and at>=targets[0]:
            stamp=targets.pop(0)
            page.screenshot(path=str(out/f"live-{stamp}.png"),timeout=90000,animations="disabled")
        if page.locator(".end-screen").count():
            report["finished"]=True; report["elapsedSeconds"]=round(time.monotonic()-started,2)
            page.screenshot(path=str(out/"live-end.png"),timeout=90000,animations="disabled")
            break
    report["finalState"]=page.evaluate("window.__wx.state()")
    browser.close()
(out/"full-playback.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({"finished":report["finished"],"elapsedSeconds":report.get("elapsedSeconds"),"errors":report["errors"],"externalRequests":report["externalRequests"],"samples":len(report["samples"]),"finalState":report["finalState"]},ensure_ascii=False,indent=2))