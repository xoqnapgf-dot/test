# re-subset fonts to exactly the characters used in src (run after editing text)
import glob,subprocess
s=set()
for f in glob.glob('src/**/*.*',recursive=True)+['index.html']:
    if f.endswith(('.ts','.tsx','.json','.html','.css')): s|=set(open(f,encoding='utf8').read())
s|=set('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ·，。、；：？！「」《》（）—…+-=＋－＝/ ')
txt=''.join(sorted(c for c in s if ord(c)>=32))
open('/tmp/chars.txt','w',encoding='utf8').write(txt)
for src,out in [('/tmp/fonts/mashan.ttf','src/fonts/brush.woff2'),('/tmp/fonts/wenkai.ttf','src/fonts/kai.woff2')]:
    subprocess.run(['pyftsubset',src,'--text-file=/tmp/chars.txt','--flavor=woff2','--output-file='+out,'--layout-features=*'],check=True)
print(len(txt))
