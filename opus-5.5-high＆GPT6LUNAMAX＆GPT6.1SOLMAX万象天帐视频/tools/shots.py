# 验收：从本机预览站点按时间点抽帧并拼成联系表（制作期工具）
import sys, os
from playwright.sync_api import sync_playwright
from PIL import Image
times = [float(x) for x in sys.argv[1].split(",")]
W, H = int(sys.argv[2]) if len(sys.argv) > 2 else 1280, int(sys.argv[3]) if len(sys.argv) > 3 else 720
tag = sys.argv[4] if len(sys.argv) > 4 else "a"
url = os.environ.get("WX_URL", "http://127.0.0.1:4173/").rstrip("/") + "/?debug=1"
os.makedirs(".check/shots", exist_ok=True)
os.makedirs(".check", exist_ok=True)
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": W, "height": H})
    pg.on("console", lambda m: errs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: errs.append(f"PAGEERROR: {e}"))
    pg.on("requestfailed", lambda r: errs.append(f"REQFAIL: {r.url}"))
    pg.goto(url); pg.wait_for_timeout(1800)
    pg.screenshot(path=f".check/shots/{tag}_gate.png", timeout=90000, animations="disabled")
    pg.evaluate("window.__wx.start()"); pg.wait_for_timeout(300)
    pg.evaluate("window.__wx.pause()")
    files = []
    for t in times:
        pg.evaluate(f"window.__wx.seek({t})"); pg.wait_for_timeout(650)
        f = f".check/shots/{tag}_{t:06.1f}.png"; pg.screenshot(path=f, timeout=90000, animations="disabled"); files.append((t, f))
    b.close()
cols = 3; tw = 640; th = int(tw * H / W)
for s in range(0, len(files), 9):
    chunk = files[s:s + 9]; rows = (len(chunk) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw, rows * (th + 4)), "white")
    for i, (t, f) in enumerate(chunk):
        im = Image.open(f).convert("RGB").resize((tw, th)); sheet.paste(im, ((i % cols) * tw, (i // cols) * (th + 4)))
    sheet.save(f".check/{tag}_sheet{s // 9}.jpg", quality=82)
print("\n".join(sorted(set(errs))[:30]) or "no console errors")
print("sheets:", (len(files) + 8) // 9)
