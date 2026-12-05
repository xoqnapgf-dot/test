"""Regression checks for user gestures, keyboard, modal focus and no-WebGL fallback."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
url = (root / "dist/index.html").as_uri() + "?debug=1"
report = {"checks": [], "errors": []}

def check(ok, name):
    report["checks"].append({"name": name, "passed": bool(ok)})
    if not ok:
        raise AssertionError(name)

with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    ctx=b.new_context(viewport={"width":1280,"height":800},offline=True)
    g=ctx.new_page()
    g.on("pageerror",lambda e:report["errors"].append(str(e)))
    g.goto(url);g.wait_for_function("!document.querySelector('.open-book').disabled")
    g.locator(".open-book").click();g.wait_for_timeout(1200)
    check(g.evaluate("window.__wx.state().playing && window.__wx.state().t > .5 && window.__wx.state().audio"),"Playback begins with a real click, without an autoplay override")
    g.get_by_role("button",name="暂停",exact=True).click();g.wait_for_timeout(120)
    check(not g.evaluate("window.__wx.state().playing"),"Pause control")
    g.evaluate("document.activeElement.blur()")
    g.keyboard.press("c");check(g.locator(".captions").count()==0,"Caption keyboard toggle")
    g.keyboard.press("c");check(g.locator(".captions").count()==1,"Caption keyboard restore")
    g.keyboard.press("m");check(g.evaluate("[...document.querySelectorAll('audio')].every(a=>a.muted)"),"Both tracks mute")
    g.keyboard.press("m");check(g.evaluate("[...document.querySelectorAll('audio')].every(a=>!a.muted)"),"Both tracks unmute")
    r=g.locator(".seekbar").bounding_box();g.mouse.click(r["x"]+r["width"]*.5,r["y"]+12);g.wait_for_timeout(150)
    check(abs(g.evaluate("window.__wx.state().t")-349.17*.5)<1,"Seek via actual progress input")
    g.get_by_role("button",name="打开章目").click()
    check(g.locator(".chapter-list button").count()==15,"All chapter entries available")
    g.keyboard.press("Shift+Tab")
    check(g.evaluate("document.activeElement===document.querySelector('.chapter-list li:last-child button')"),"Dialog backward focus wrap")
    g.keyboard.press("Tab")
    check(g.evaluate("document.activeElement===document.querySelector('.sheet-close')"),"Dialog forward focus wrap")
    g.keyboard.press("Escape");check(g.locator(".chapter-sheet").count()==0,"Escape closes the chapter sheet")
    g.get_by_role("button",name="打开章目").click();g.locator(".chapter-list button").nth(12).click();g.wait_for_timeout(350)
    check(289<g.evaluate("window.__wx.state().t")<294,"Chapter jump selects the correct time and starts playback")
    g.get_by_role("button",name="切换全屏").click();g.wait_for_timeout(250)
    check(g.evaluate("!!document.fullscreenElement"),"Enter fullscreen")
    g.get_by_role("button",name="切换全屏").click();g.wait_for_timeout(200)
    check(g.evaluate("!document.fullscreenElement"),"Leave fullscreen")
    g.evaluate("window.__wx.pause();window.__wx.seek(349.17)")
    check(g.locator(".end-screen").count()==1,"End screen at completion")
    g.locator(".replay-button").click();g.wait_for_timeout(350)
    check(g.evaluate("window.__wx.state().playing && window.__wx.state().t < 2"),"Replay restarts the full timeline")
    g.evaluate("window.__wx.pause()")
    # A disabled graphics API must still yield a useful map, not a white screen.
    fallback=ctx.new_page()
    fallback.add_init_script("""(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...args){if(k==='webgl'||k==='webgl2'||k==='experimental-webgl')return null;return old.call(this,k,...args)}})()""")
    fallback.on("pageerror",lambda e:report["errors"].append("fallback: "+str(e)))
    fallback.goto(url);fallback.wait_for_function("!document.querySelector('.open-book').disabled")
    fallback.evaluate("window.__wx.start();window.__wx.seek(85)");fallback.wait_for_timeout(500)
    check(fallback.locator('[aria-label="中界世界账图"]').count()==1,"No-WebGL vector map fallback")
    fallback.screenshot(path=str(root/".check/fallback-map.png"),timeout=90000,animations="disabled")
    b.close()
(root/".check/interaction-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2))