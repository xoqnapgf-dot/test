# 收集源码与旁白中用到的全部字符，子集化字体到 public/fonts（制作期工具）
import glob
chars = set()
for f in glob.glob('src/**/*.*', recursive=True) + ['index.html']:
    if f.endswith(('.ts', '.tsx', '.json', '.css', '.html')):
        chars |= set(open(f, encoding='utf-8').read())
chars |= set(chr(c) for c in range(0x20, 0x7f))
chars |= set('，。、；：？！「」『』（）《》——…·・〇一二三四五六七八九十＋－＝□')
text = ''.join(sorted(c for c in chars if c >= ' '))
open('tools/.fontchars.txt', 'w', encoding='utf-8').write(text)
print('chars', len(text))
