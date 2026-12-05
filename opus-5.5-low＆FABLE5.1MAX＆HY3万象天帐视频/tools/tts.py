import asyncio, json, os, edge_tts
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
script = json.load(open(os.path.join(ROOT, 'tools/script.json'), encoding='utf8'))
out_dir = '/tmp/audio'; os.makedirs(out_dir, exist_ok=True)
VOICE = 'zh-CN-YunjianNeural'

async def one(idx, text):
    fn = f'L{idx:02d}.mp3'
    c = edge_tts.Communicate(text, VOICE, rate='-8%', pitch='-6Hz', boundary='WordBoundary')
    words = []
    with open(os.path.join(out_dir, fn), 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] in ('WordBoundary', 'SentenceBoundary'):
                words.append({'t': round(ch['offset'] / 1e7, 3), 'd': round(ch['duration'] / 1e7, 3), 'w': ch['text']})
    dur = words[-1]['t'] + words[-1]['d'] if words else 2
    return {'file': fn, 'text': text, 'dur': round(dur, 3), 'words': words}

async def main():
    res = []; i = 0
    for sc in script:
        lines = []
        for t in sc['lines']:
            for attempt in range(4):
                try:
                    lines.append(await one(i, t)); break
                except Exception as e:
                    print('retry', i, e); await asyncio.sleep(2)
            i += 1
        res.append({'scene': sc['scene'], 'lines': lines})
        print(sc['scene'], sum(l['dur'] for l in lines))
    json.dump(res, open(os.path.join(ROOT, 'src/data/narration.json'), 'w', encoding='utf8'), ensure_ascii=False)
asyncio.run(main())
