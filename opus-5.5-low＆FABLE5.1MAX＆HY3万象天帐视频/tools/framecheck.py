import glob, json
from PIL import Image, ImageFilter, ImageChops
import numpy as np

def margin_overflow(img, frac=0.04):
    """Fraction of bright/colored content inside the left/right/top/bottom safe margin."""
    w,h = img.size; arr = np.asarray(img.convert('RGB')).astype(float)
    # content = pixels noticeably different from near-black background
    lum = arr.mean(2); content = lum > 60
    # also color (red/gold) pixels
    red = (arr[:,:,0]-arr[:,:,2])>40
    gold = (arr[:,:,0]>120)&(arr[:,:,1]>90)&(arr[:,:,0]-arr[:,:,2]>30)
    mw,mh = int(w*frac), int(h*frac)
    def pct(mask): 
        return float(mask.sum())/mask.size
    info = {
      'left': pct(content[:, :mw]), 'right': pct(content[:, -mw:]),
      'top': pct(content[:mh, :]), 'bottom': pct(content[-mh:, :]),
      'red_left': float(red[:, :mw].sum())/red.size, 'gold_right': float(gold[:, -mw:].sum())/gold.size,
    }
    return info

frames = sorted(glob.glob('/tmp/shots/t_*.png'))
report = {}
for f in frames:
    t = float(f.split('t_')[1].split('.')[0])
    im = Image.open(f).convert('RGB')
    rep = margin_overflow(im)
    # overall brightness in the center text band (to detect missing dialogue / empty)
    arr = np.asarray(im).astype(float); h,w,_=arr.shape
    center = arr[int(h*0.3):int(h*0.7), int(w*0.3):int(w*0.7)].mean()
    rep['center_mean'] = round(float(center),1)
    report[round(t)] = {k: round(v,3) for k,v in rep.items()}
json.dump(report, open('/tmp/check.json','w'), indent=0)
# print frames with suspicious overflow
for t,v in report.items():
    flag = ''
    if v['left']>0.02 or v['right']>0.02 or v['top']>0.05 or v['bottom']>0.04: flag=' <== MARGIN'
    print(t, 'L%.3f R%.3f T%.3f B%.3f c%.0f%s'%(v['left'],v['right'],v['top'],v['bottom'],v['center_mean'],flag))
