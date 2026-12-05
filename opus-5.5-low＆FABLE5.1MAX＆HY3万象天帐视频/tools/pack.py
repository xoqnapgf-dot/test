# Pack binary assets into text modules so the build is fully self-contained.
#   python3 tools/pack.py images   -> src/assets/images.json  (jpg -> data URL, resized/compressed)
#   python3 tools/pack.py audio    -> src/assets/audio.json   (mp3 in /tmp/audio -> data URL)
#   python3 tools/pack.py fonts    -> src/fonts/fonts.css     (subset woff2 -> @font-face data URL)
import base64, glob, io, json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
what = sys.argv[1] if len(sys.argv) > 1 else 'all'
PACK = os.path.join(ROOT, 'src/assets/pack'); os.makedirs(PACK, exist_ok=True)

def chunk(d, prefix, limit=480_000):
    # split into several <~480KB json files (keeps every source file small)
    for f in glob.glob(os.path.join(PACK, prefix + '-*.json')): os.remove(f)
    cur, size, n = {}, 0, 0
    for k, v in d.items():
        if cur and size + len(v) > limit:
            json.dump(cur, open(os.path.join(PACK, '%s-%d.json' % (prefix, n)), 'w')); n += 1; cur, size = {}, 0
        cur[k] = v; size += len(v)
    if cur: json.dump(cur, open(os.path.join(PACK, '%s-%d.json' % (prefix, n)), 'w'))

if what in ('images', 'all'):
    from PIL import Image
    out = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'src/assets/img/*.jpg'))):
        im = Image.open(f).convert('RGB'); im.thumbnail((1280, 1280))
        buf = io.BytesIO(); im.save(buf, 'JPEG', quality=78, optimize=True, progressive=True)
        out[os.path.basename(f)[:-4]] = 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()
    chunk(out, 'img')
    print('images', len(out), sum(len(v) for v in out.values()) // 1024, 'KB')

if what in ('audio', 'all'):
    out = {}
    for f in sorted(glob.glob('/tmp/audio/*.mp3')):
        out[os.path.basename(f)] = 'data:audio/mpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
    chunk(out, 'aud')
    print('audio', len(out), sum(len(v) for v in out.values()) // 1024, 'KB')

if what in ('fonts', 'all'):
    s = set()
    for f in glob.glob(os.path.join(ROOT, 'src/**/*.*'), recursive=True) + [os.path.join(ROOT, 'index.html')]:
        if f.endswith(('.ts', '.tsx', '.html', '.css')) or f.endswith(('narration.json', 'world.json')):
            s |= set(open(f, encoding='utf8').read())
    s |= set('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ·，。、；：？！「」《》（）—…+-=＋－＝/ ×≠№')
    txt = ''.join(sorted(c for c in s if ord(c) >= 32))
    open('/tmp/chars.txt', 'w', encoding='utf8').write(txt)
    for src, fam, name in [('/tmp/fonts/mashan.ttf', 'WXBrush', 'brush'), ('/tmp/fonts/wenkai.ttf', 'WXKai', 'kai')]:
        subprocess.run(['pyftsubset', src, '--text-file=/tmp/chars.txt', '--flavor=woff2', '--output-file=/tmp/sub.woff2', '--layout-features=*'], check=True)
        b = base64.b64encode(open('/tmp/sub.woff2', 'rb').read()).decode()
        css = '@font-face{font-family:"%s";src:url(data:font/woff2;base64,%s) format("woff2");font-display:block;}\n' % (fam, b)
        open(os.path.join(ROOT, 'src/fonts/%s.css' % name), 'w').write(css)
        print('font', name, 'css KB', len(css) // 1024)
    print('fonts chars', len(txt))
