# -*- coding: utf-8 -*-
"""
万象天账 · 开册片 —— 配乐乐谱生成（制作期工具，成品只保留渲染出的音频）
bpm = 60 → 1 拍 = 1 秒，乐谱与旁白时间轴（src/data/vo.json）一一对齐。
调式：D 羽（D F G A C，恰为古筝定弦）。输出 XSXB-Band 工程 JSON。
运行：python3 tools/compose.py tools/score.json
"""
import json, sys, random
random.seed(7)
vo = json.load(open("src/data/vo.json"))
S = vo["scenes"]; L = vo["lines"]; TOTAL = vo["total"]
def sc(n): return S[n]["start"], S[n]["end"]
def line(scene, k): return [l for l in L if l["scene"] == scene and l["k"] == k][0]
def word_t(scene, k, w):
    for x in line(scene, k)["words"]:
        if w in x["w"]: return x["t"]
    return line(scene, k)["start"]

PENT = [2, 5, 7, 9, 0]  # D F G A C pitch classes
def pent(lo, hi):
    return [m for m in range(lo, hi + 1) if m % 12 in PENT]

tracks = {}
def T(tid, name, inst, vol, pan, rev, rel=None, hum=0.25):
    t = {"id": tid, "name": name, "instrumentId": inst, "color": "#9C3D2E", "volume": vol, "pan": pan,
         "muted": False, "solo": False, "reverb": rev, "humanize": hum, "notes": []}
    if rel is not None: t["release"] = rel
    tracks[tid] = t
def N(tid, start, dur, midi, vel, art):
    if start < 0 or start > TOTAL: return
    t = tracks[tid]
    t["notes"].append({"id": f"{tid}-{len(t['notes']):04d}", "start": round(start, 3), "duration": round(max(0.05, dur), 3),
                       "midi": int(midi), "velocity": round(min(1, max(0.05, vel)), 3), "articulation": art})

T("cello", "低音持续", "cello-section", 0.34, -0.08, 0.55, 1.6, 0.15)
T("organ", "簧风琴底", "reed-organ", 0.16, 0.05, 0.6, 2.0, 0.1)
T("str", "远弦", "strings", 0.42, 0.25, 0.65, 1.6, 0.15)
T("zheng", "古筝", "guzheng", 0.62, -0.22, 0.5, None, 0.3)
T("xiao", "箫", "xiao", 0.42, 0.18, 0.6, 0.8, 0.3)
T("erhu", "二胡", "erhu", 0.36, 0.12, 0.55, 0.7, 0.3)
T("bell", "管钟", "tubular-bells", 0.42, -0.1, 0.65, None, 0.1)
T("gong", "远锣", "gong", 0.7, 0.15, 0.6, None, 0.1)
T("timp", "定音鼓", "timpani", 0.5, 0, 0.5, None, 0.1)
T("chime", "风铃", "wind-chimes", 0.32, 0.35, 0.6, None, 0.1)
T("cym", "指钹", "finger-cymbals", 0.3, -0.3, 0.6, None, 0.1)
T("harp", "竖琴", "harp", 0.38, 0.3, 0.55, None, 0.25)

def drone(a, b, notes, vel, tid="cello", seg=8.0):
    t = a
    while t < b - 0.5:
        d = min(seg, b - t)
        for m in notes: N(tid, t, d + 0.6, m, vel, "sustain")
        t += d

# —— 序：墨滴 ——
a, b = 0, sc("prologue")[1]
N("gong", 0.6, 4, 60, 0.42, "hit")
N("gong", 4.15, 4, 60, 0.3, "hit")
drone(1.0, b, [38], 0.26); drone(6.0, b, [45], 0.2)
for t, m in [(4.3, 62), (6.4, 69), (8.0, 67), (10.35, 74), (12.1, 72), (14.2, 69), (15.4, 62)]:
    N("zheng", t, 2.5, m, 0.42, "pluck")
N("chime", 10.0, 6, 60, 0.3, "slow-asc")

# —— 墨序 ——
a, b = sc("moxu")
drone(a, b, [38, 45], 0.3); drone(a, b, [50, 57], 0.32, "organ")
N("bell", word_t("moxu", 0, "墨序"), 5, 62, 0.55, "hit")
N("timp", word_t("moxu", 0, "墨序"), 2, 38, 0.4, "hit")
for i, t in enumerate([a + 4.5, a + 7.0, a + 9.0, a + 11.0]):
    N("zheng", t, 2, [57, 60, 62, 55][i], 0.36, "pluck")
N("xiao", a + 6.5, 5.5, 69, 0.4, "vibrato")

# —— 五层：逐层下行 ——
a, b = sc("layers")
lk = [line("layers", k)["start"] for k in range(4)]
drone(a, lk[3] - 0.3, [38], 0.3); drone(a, lk[3] - 0.3, [50], 0.25, "organ")
N("str", a + 1, lk[3] - a - 1.5, 62, 0.22, "tremolo")
layer_ts = [word_t("layers", 1, "总账"), word_t("layers", 1, "天账庭"), word_t("layers", 2, "中界"),
            word_t("layers", 2, "冲销坑"), word_t("layers", 2, "灰廊")]
for i, t in enumerate(layer_ts):
    base = [81, 77, 74, 69, 65][i]
    for j, st in enumerate([0, -2, -5]):
        mm = pent(40, 90); idx = mm.index(base) + st // 2 if base in mm else 0
        N("zheng", t + j * 0.28, 1.8, mm[max(0, mm.index(base) - j)], 0.42 - j * 0.06, "pluck")
    N("timp", t, 2, [45, 43, 41, 38, 38][i], 0.28 + i * 0.05, "hit")
# “缺了第一页” —— 万籁抽空，只剩一声箫
N("xiao", word_t("layers", 3, "第一页"), 4.2, 62, 0.45, "sustain")
N("chime", lk[3] + 0.4, 5, 60, 0.22, "slow-desc")

# —— 账册展开 ——
a, b = sc("book")
drone(a, b, [38, 45], 0.34); drone(a, b, [50, 57, 62], 0.3, "organ")
N("str", a + 0.5, b - a, 62, 0.3, "sustain"); N("str", a + 4.5, b - a - 4, 69, 0.26, "sustain")
N("gong", word_t("book", 1, "金沟"), 5, 60, 0.5, "hit")
t = a + 0.8
arp = [50, 57, 62, 65, 69, 74, 77, 81]
while t < b - 1:
    for j, m in enumerate(arp):
        N("harp", t + j * 0.18, 1.2, m, 0.3 + 0.03 * j, "pluck")
    t += 4.0
for i, t in enumerate([line("book", 2)["start"] + i * 0.32 for i in range(13)]):
    N("zheng", t, 1.4, pent(62, 96)[i % 11], 0.4, "pluck")

# —— 十三京巡游：古筝八分音型 ——
a, b = sc("cities")
drone(a, b, [38], 0.28); N("str", a, b - a, 57, 0.18, "sustain")
pat = [62, 69, 74, 69, 67, 69, 72, 69]
pat2 = [60, 67, 72, 67, 65, 67, 69, 67]
t = a; n = 0
while t < b - 0.4:
    bar = int((t - a) // 4)
    p = pat if bar % 2 == 0 else pat2
    N("zheng", t, 0.9, p[n % 8], 0.3 + (0.08 if n % 4 == 0 else 0), "pluck")
    if n % 4 == 0: N("cello", t, 1.0, 38 if bar % 2 == 0 else 36, 0.3, "pizzicato")
    t += 0.5; n += 1
for k in range(6):
    st = line("cities", k)["start"]
    N("bell", st, 4, [62, 67, 69, 64, 60, 62][k], 0.4, "hit") if k != 3 else N("cym", st, 2, 60, 0.35, "hit")
xmel = [(0, 74, 3), (3.5, 72, 1.5), (5, 69, 3), (9, 67, 2), (11, 69, 4), (16, 77, 3), (19.5, 74, 2), (22, 72, 2), (24, 69, 5),
        (30, 67, 2), (32, 69, 2), (34, 62, 5)]
for dt, m, d in xmel: N("xiao", a + 1.5 + dt, d, m, 0.34, "vibrato" if d > 2.5 else "sustain")

# —— 无字京：抽空 ——
a, b = sc("wuzi")
drone(a, b, [38], 0.18)
N("chime", a + 0.5, 6, 60, 0.3, "random")
N("xiao", a + 2.0, 4.5, 74, 0.32, "vibrato"); N("xiao", a + 7.0, 3, 72, 0.28, "sustain")
N("xiao", word_t("wuzi", 1, "字消"), 4, 62, 0.26, "sustain")

# —— 三律：落印 ——
a, b = sc("laws")
drone(a, b, [38, 45], 0.36); drone(a, b, [50, 57], 0.26, "organ")
N("str", a, b - a, 50, 0.22, "tremolo")
for k in range(1, 4):
    t = line("laws", k)["start"]
    N("timp", t, 2, 38, 0.6, "hit"); N("gong", t + 0.05, 4, 60, 0.42, "hit")
    for j, m in enumerate([62, 65, 69]): N("zheng", t + 0.6 + j * 0.25, 1.5, m + (k - 1) * 2 if (m + (k - 1) * 2) % 12 in PENT else m, 0.34, "pluck")
t = word_t("laws", 4, "除名")
N("timp", t, 2.5, 36, 0.55, "hit"); N("bell", t, 6, 62, 0.45, "hit")
N("chime", t + 1.5, 6, 60, 0.25, "slow-desc")

# —— 四柱：算盘式断奏 ——
a, b = sc("pillars")
drone(a, b, [38], 0.28); drone(a, b, [50, 57], 0.22, "organ")
for k, w in enumerate(["旧管", "新收", "开除", "实在"]):
    t = word_t("pillars", 1, w)
    N("zheng", t, 1.2, [62, 67, 65, 74][k], 0.5, "pluck"); N("cym", t, 1, 60, 0.18 + 0.05 * k, "hit")
for k, w in enumerate(["旧管", "新收", "开除", "实在"]):
    t = word_t("pillars", 2, w)
    N("harp", t, 1.5, [62, 67, 65, 74][k], 0.36, "pluck")
t = a + 0.5
while t < line("pillars", 1)["start"] - 0.2:
    N("zheng", t, 0.4, 69, 0.2, "pluck"); t += 0.75

# —— 众生：二胡 ——
a, b = sc("beings")
drone(a, b, [38, 45], 0.3); N("str", a, b - a, 62, 0.2, "sustain")
emel = [(0.8, 69, 2.5), (3.5, 72, 1), (4.5, 69, 1), (5.5, 67, 3), (9, 65, 1.5), (10.5, 67, 1.5), (12, 62, 4),
        (16.5, 69, 2), (18.5, 74, 2), (20.5, 72, 1.5), (22, 69, 3)]
for dt, m, d in emel: N("erhu", a + dt, d, m, 0.4, "sustain")
t = a
while t < b - 1:
    N("harp", t, 1.5, 50, 0.22, "pluck"); N("harp", t + 1, 1.5, 57, 0.18, "pluck"); t += 4

# —— 九阶：逐级上行 ——
a, b = sc("levels")
drone(a, b, [38], 0.3); drone(a, b, [50, 57], 0.24, "organ")
names = ["尘生", "抚宁"]
l1 = line("levels", 1)
steps = pent(50, 80)
for i in range(8):
    N("zheng", l1["start"] + i * 0.42, 1.4, steps[i + 1], 0.32 + i * 0.025, "pluck")
N("xiao", word_t("levels", 1, "墨序"), 4, steps[10], 0.36, "vibrato")
N("bell", word_t("levels", 1, "墨序"), 5, 74 - 12, 0.3, "hit")
for w in ["贷方", "范围", "计量", "余力", "年结"]:
    N("cym", word_t("levels", 2, w), 1.5, 60, 0.32, "hit")
N("timp", word_t("levels", 3, "第三"), 2, 38, 0.5, "hit")
N("str", a + 2, b - a - 2, 57, 0.16, "tremolo")

# —— 历纪：沉 ——
a, b = sc("eras")
drone(a, b, [36, 43], 0.36); drone(a, b, [48, 55], 0.24, "organ")
t = word_t("eras", 1, "撕")
N("gong", t, 6, 60, 0.7, "hit"); N("timp", t, 2.5, 36, 0.7, "hit")
N("timp", word_t("eras", 1, "天倾"), 2.5, 38, 0.6, "hit")
N("str", t, b - t, 50, 0.3, "tremolo")
N("timp", word_t("eras", 2, "一夜"), 2, 41, 0.5, "hit")
N("xiao", word_t("eras", 2, "名字"), 3.5, 65, 0.34, "sustain")

# —— 岁令：十二声 ——
a, b = sc("suiling")
drone(a, b, [38, 45], 0.28); N("str", a, b - a, 62, 0.2, "sustain")
ws = line("suiling", 1)["words"]
pp = pent(62, 92)
for i, w in enumerate([x for x in ws if x["w"].strip("，。")][:12]):
    N("zheng", w["t"], 1.6, pp[i % len(pp)], 0.42, "pluck")
    if i in (0, 11): N("bell", w["t"], 4, 62 if i == 0 else 69, 0.35, "hit")

# —— 年结：钟 ——
a, b = sc("nianjie")
drone(a, b, [38, 45], 0.38); drone(a, b, [50, 57, 62], 0.3, "organ")
N("str", a, b - a, 62, 0.3, "tremolo"); N("str", a + 3, b - a - 3, 69, 0.26, "tremolo")
t = word_t("nianjie", 0, "自鸣")
for j in range(3): N("bell", t + j * 2.2, 6, [60, 60, 60][j], 0.6 - j * 0.12, "hit")
N("gong", word_t("nianjie", 0, "年结"), 6, 60, 0.6, "hit")
N("timp", word_t("nianjie", 1, "改天"), 2, 38, 0.6, "hit")
N("xiao", word_t("nianjie", 1, "人烟"), 4, 62, 0.34, "sustain")

# —— 今纪：悬 ——
a, b = sc("now")
drone(a, b, [38], 0.28); drone(a, b, [50, 57], 0.22, "organ")
t = a + 0.5
while t < b - 1:
    N("timp", t, 1.5, 38, 0.18, "hit"); t += 4.0
N("cym", word_t("now", 2, "八张"), 2, 60, 0.32, "hit")
N("bell", word_t("now", 2, "第九"), 5, 64, 0.4, "hit")
xm = [(2, 69, 3), (6, 67, 2), (8, 65, 4), (14, 62, 3), (18, 65, 2), (20.5, 67, 4.5)]
for dt, m, d in xm: N("xiao", a + dt, d, m, 0.32, "vibrato" if d > 3 else "sustain")

# —— 终：合 ——
a, b = sc("finale")
drone(a, b - 1, [38, 45], 0.42); drone(a, b - 1, [50, 57, 62, 69], 0.32, "organ")
N("str", a, b - a, 62, 0.36, "sustain"); N("str", a, b - a, 69, 0.3, "sustain"); N("str", a + 2, b - a - 2, 74, 0.26, "sustain")
t0 = word_t("finale", 0, "账")
N("gong", t0, 6, 60, 0.6, "hit"); N("timp", t0, 3, 38, 0.6, "hit")
for j, m in enumerate([50, 57, 62, 65, 69, 74, 77, 81, 86]):
    N("zheng", t0 + 0.4 + j * 0.16, 2.5, m, 0.42, "pluck")
t1 = word_t("finale", 1, "年结")
N("gong", t1, 7, 60, 0.6, "hit"); N("bell", t1, 7, 62, 0.5, "hit")
N("chime", t1 + 1, 6, 60, 0.3, "slow-desc")
N("xiao", line("finale", 1)["start"] + 0.2, 5, 74, 0.34, "vibrato")

proj = {"schemaVersion": 1, "id": "wxtz-kaice", "title": "万象天账 · 开册", "bpm": 60, "key": "D minor (羽)",
        "bars": int(TOTAL // 4) + 2, "timeSignature": [4, 4], "tracks": list(tracks.values()),
        "updatedAt": "2026-10-30T00:00:00.000Z"}
json.dump({"project": proj}, open(sys.argv[1], "w"), ensure_ascii=False)
print("tracks", len(tracks), "notes", sum(len(t["notes"]) for t in tracks.values()), "bars", proj["bars"])
