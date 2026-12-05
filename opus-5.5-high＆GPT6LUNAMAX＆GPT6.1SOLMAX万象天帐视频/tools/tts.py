# -*- coding: utf-8 -*-
"""
万象天账 · 开册片 —— 旁白合成脚本（制作期工具，成品不依赖）
逐句调用 edge-tts 合成，记录逐词时间点，再拼成一条旁白音轨，
输出 public/audio/narration.mp3 与 src/data/vo.json（每句起点 + 逐词绝对时间）。
运行：python3 tools/tts.py
"""
import asyncio, json, os, subprocess, sys
import edge_tts, imageio_ffmpeg

VOICE = "zh-CN-YunjianNeural"
RATE = "-8%"
PITCH = "-2Hz"
FF = imageio_ffmpeg.get_ffmpeg_exe()

SCRIPT = [
  ("prologue", [
    "天，不造物。",
    "天，只记账。",
    "山川是一笔分录，风雨是一笔分录；连人心里一念悲喜，也都落在账上。",
  ]),
  ("moxu", [
    "维系这一切的，叫作墨序。",
    "它不是神，不是人，也不是器；没有善恶，不应祈祷，只认账目。",
  ]),
  ("layers", [
    "墨序之下，分作五层。",
    "最上是总账，宇宙的底稿，无人能读；其下，是言者众多、证者全无的天账庭。",
    "再往下，是人烟所在的中界；最底，是下界三途：冲销坑、废账海，和账页夹缝里的灰廊。",
    "而那本总账，缺了第一页。",
  ]),
  ("book", [
    "中界，是一本摊开的旧账册。",
    "左为阴页，右为阳页；两页之间的装订线，是宽有百丈、水色如熔金的金沟。",
    "十三座京城，星布其上。",
  ]),
  ("cities", [
    "昭京悬日楼的大钟，每日慢一息，没有人敢修。",
    "晏京的丰仓秤，不称谷，称账：一城之丰，必与某处之歉相符。",
    "玄京推步台算出一行分录，只读得出末句：明年今日，账平。",
    "白京夏攒日照、冬兑长夜，年年分毫不差；今年，却多出了整整一月。",
    "冥京注销亡者，一笔一笔，写得端方。",
    "野京以界桩圈地：桩内是账，桩外是雾。",
  ]),
  ("wuzi", [
    "还有第十三京。账页上有它的位置，记载却全是空白。",
    "史家落笔，其京曰——墨干，字消。",
  ]),
  ("laws", [
    "天地运转，只依三律。",
    "其一，守恒：一切所得，皆有出处；无中生有，必是挪了别处的账。",
    "其二，证伪：未经验证的力量，只按最低可证之档入账。",
    "其三，勾稽：期终对账，对不上的，一律冲销。",
    "冲销，就是除名：从记忆、记载与因果之中，一并抹去。",
  ]),
  ("pillars", [
    "灰吏查账，不用刑，不问供，只算四柱。",
    "旧管，加新收，减开除，等于实在。",
    "人这一生也是四柱：生来是旧管，际遇是新收，给予是开除，身后，是实在。",
  ]),
  ("beings", [
    "灰吏执勾钎，勾稽天下；修士以性命作票号，修为是资产，寿元是负债。",
    "墨民生来腕上一道墨痕，记着一生的分录。",
    "世间还有补账不受谢的朴子，账龄成精的篆灵，以及递你一张白纸、求你写个名字的白面。",
  ]),
  ("levels", [
    "境界，不是修为的名字，是你能同时掰平几笔账。",
    "从尘生到抚宁，八阶可证。第九阶名为墨序，从未有人证得。",
    "凡自称无尽者，鉴真司只问五句：贷方何在？范围几许？可否计量？余力见底？年结无恙？",
    "十有八九，问不到第三问。",
  ]),
  ("eras", [
    "这本账册，已经翻过六个账期。",
    "第三账期，总账第一页被撕；初次年结，天倾地陷，旧日诸灵，十不存一。",
    "第六账期，篡录门一夜之间，改去了一座城的名字。",
  ]),
  ("suiling", [
    "中界不印黄历，只颁岁令。一年十二个月，便是年账的十二个动作。",
    "借，校，对，晒，收，守，归，满，议，巡，放，结。",
  ]),
  ("nianjie", [
    "除夜子时，钟京十二律楼，无人敲而自鸣。钟声一过，年结便到。",
    "大冲销改天换地；小冲销，不过此家那户，少一口人烟。",
  ]),
  ("now", [
    "如今，是第七账期，未结。",
    "昭京慢钟，白京多昼，无字京来客，异闻四起。",
    "天账庭的梁上，已挂起八张等字号牌；第九张，悬而未刻。",
    "人人都在算同一笔账：平账之后，还有谁记得我们？",
  ]),
  ("finale", [
    "账不平，天不活。",
    "万象天账。第七账期，年结将至。",
  ]),
]

HEAD = 4.2      # 开场留白（墨滴落下）
GAP_LINE = 0.62
GAP_SCENE = 1.9
TAIL = 7.0
OUT = "tools/.tts-cache"

async def synth(i, text):
    mp3 = f"{OUT}/l{i:02d}.mp3"
    words = []
    for attempt in range(4):
        try:
            words = []
            com = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH, boundary="WordBoundary")
            with open(mp3, "wb") as f:
                async for ch in com.stream():
                    if ch["type"] == "audio":
                        f.write(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append({"t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7, "w": ch["text"]})
            break
        except Exception as e:
            print("retry", i, e, file=sys.stderr)
            await asyncio.sleep(2)
    return mp3, words

def duration(path):
    r = subprocess.run([FF, "-i", path, "-f", "null", "-"], capture_output=True, text=True)
    import re
    m = re.findall(r"time=(\d+):(\d+):([\d.]+)", r.stderr)
    h, mi, s = m[-1]
    return int(h) * 3600 + int(mi) * 60 + float(s)

async def main():
    os.makedirs(OUT, exist_ok=True)
    lines = []
    idx = 0
    for scene, ls in SCRIPT:
        for k, t in enumerate(ls):
            lines.append({"i": idx, "scene": scene, "k": k, "text": t})
            idx += 1
    sem = asyncio.Semaphore(4)
    async def job(L):
        async with sem:
            return await synth(L["i"], L["text"])
    res = await asyncio.gather(*[job(L) for L in lines])
    # 拼轨
    cur = HEAD
    parts = []  # (file or silence, seconds)
    parts.append(("sil", HEAD))
    prev_scene = None
    scenes = {}
    for L, (mp3, words) in zip(lines, res):
        if prev_scene is not None:
            g = GAP_SCENE if L["scene"] != prev_scene else GAP_LINE
            parts.append(("sil", g)); cur += g
        if L["scene"] != prev_scene:
            scenes.setdefault(L["scene"], {"start": round(cur - (0 if prev_scene is None else 0.9), 3)})
        d = duration(mp3)
        L["start"] = round(cur, 3)
        L["dur"] = round(d, 3)
        L["words"] = [{"t": round(cur + w["t"], 3), "d": round(w["d"], 3), "w": w["w"]} for w in words]
        parts.append((mp3, d)); cur += d
        prev_scene = L["scene"]
    total = cur + TAIL
    parts.append(("sil", TAIL))
    # 生成 concat 列表：先把每段转成统一 wav，再整体编码
    wavs = []
    for n, (p, d) in enumerate(parts):
        w = f"{OUT}/p{n:03d}.wav"
        if p == "sil":
            subprocess.run([FF, "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", f"{d:.3f}", w], capture_output=True)
        else:
            subprocess.run([FF, "-y", "-i", p, "-ar", "24000", "-ac", "1", w], capture_output=True)
        wavs.append(w)
    with open(f"{OUT}/list.txt", "w") as f:
        for w in wavs: f.write(f"file '{os.path.basename(w)}'\n")
    os.makedirs("public/audio", exist_ok=True)
    subprocess.run([FF, "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/list.txt",
                    "-af", "loudnorm=I=-17:TP=-1.5:LRA=9", "-ar", "44100", "-ac", "1", "-b:a", "96k",
                    "public/audio/narration.mp3"], capture_output=True, check=True)
    # 场景起止
    order = [s for s, _ in SCRIPT]
    for n, s in enumerate(order):
        scenes[s]["end"] = scenes[order[n + 1]]["start"] if n + 1 < len(order) else round(total, 3)
    os.makedirs("src/data", exist_ok=True)
    json.dump({"voice": VOICE, "total": round(total, 3), "scenes": scenes, "lines": lines},
              open("src/data/vo.json", "w"), ensure_ascii=False, indent=1)
    print("total", round(total, 2), "lines", len(lines))
    for s in order: print(s, scenes[s])

asyncio.run(main())
