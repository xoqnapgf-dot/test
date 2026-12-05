#!/usr/bin/env python3
"""独立于前端的参考计算：同一份 usage.json + 同一张价目表，用于核对前端引擎的结果。"""
import json, collections, sys
D = json.load(open('src/data/usage.json', encoding='utf-8'))
P = {  # in, hit, out ($/M) ; ds 另有闲时
 'ds-flash':(0.30,0.006,1.20,(0.15,0.003,0.60)), 'ds-pro':(1.32,0.044,3.96,(0.66,0.022,1.98)),
 'glm-5.3-flash':(0.15,0.03,0.50), 'glm-5.3':(1.4,0.26,4.4), 'glm-5.3-flashx':(0.37,0.075,1.25),
 'hy4-flash':(0.070,0.003,0.281), 'hy4':(0.834,0.042,2.501), 'hy3':(0.132,0.033,0.528),
 'qwen3.8-flash':(0.15,0.03,0.47), 'qwen3.8-max':(2.0,0.4,6.0),
 'kimi-k3.1-pro':(2.0,0.20,10.0), 'kimi-k3':(3.0,0.30,15.0), 'mimo-v2.6-pro':(0.435,0.0036,0.87),
 'minimax-m3.1-flash':(0.15,0.015,0.60), 'gemini-3.8-flash':(0.75,0.075,3.75),
 'claude-opus-4.6':(5,0.5,25), 'claude-sonnet-4.6':(3,0.3,15)}
def run(peak=7/24, trae='estimate', promo=False):
    rows = D['rows']
    # fam hit rate among reported rows
    hr = {}
    agg = collections.defaultdict(lambda:[0,0])
    for r in rows:
        if r['fam'] and not r['cu'] and r['t']>0:
            agg[r['fam']][0]+=r['c']; agg[r['fam']][1]+=r['t']-r['o']
    for k,(c,i) in agg.items(): hr[k]=c/i if i else 0
    # weekday share of each family (daily weights)
    fw = collections.defaultdict(float); fwk = collections.defaultdict(float)
    for d in D['days']:
        for k,v in d['fam'].items():
            fw[k]+=v
            if not d['weekend']: fwk[k]+=v
    out = collections.defaultdict(lambda: dict(miss=0,hit=0,out=0,cost=0,t=0))
    for r in rows:
        k=r['fam']
        if not k or r['t']==0: continue
        i=r['t']-r['o']
        hit=r['c']
        if r['cu'] and trae=='estimate': hit=int(round(i*hr.get(k, 0.8)))
        miss=i-hit
        p=P[k]; rin,rhit,rout=p[0],p[1],p[2]
        if len(p)==4:
            q=peak*(fwk[k]/fw[k]) if fw[k] else 0
            off=p[3]
            rin=q*rin+(1-q)*off[0]; rhit=q*rhit+(1-q)*off[1]; rout=q*rout+(1-q)*off[2]
        f=0.5 if (promo and k in('hy4','hy4-flash')) else 1
        c=(miss*rin+hit*rhit+r['o']*rout)/1e6*f
        o=out[k]; o['miss']+=miss;o['hit']+=hit;o['out']+=r['o'];o['cost']+=c;o['t']+=r['t']
    return out
if __name__=='__main__':
    for name,kw in [('默认(clock-uniform peak, trae估计)',{}),('下限(全闲时,trae估计)',dict(peak=0)),('上限(全峰时,trae按上报=全miss)',dict(peak=1,trae='reported')),('默认+trae上报',dict(trae='reported')),('默认+折扣',dict(promo=True))]:
        o=run(**kw); tot=sum(v['cost'] for v in o.values())
        print(f'{name:36s} total ${tot:,.2f}')
    o=run()
    for k,v in sorted(o.items(), key=lambda kv:-kv[1]['cost']):
        print(f"  {k:20s} T={v['t']/1e6:>10,.1f}M miss={v['miss']/1e6:>9,.1f}M hit={v['hit']/1e6:>9,.1f}M out={v['out']/1e6:>7,.2f}M  ${v['cost']:>9,.2f}")
    # 网关记账对照
    gw=collections.Counter()
    for r in D['rows']: gw[r['fam']]+=r['gc']
    print('gateway by family', {k:round(v,2) for k,v in gw.items()})
    # 日级覆盖
    fam_rows=collections.Counter()
    for r in D['rows']: fam_rows[r['fam']]+=r['t']
    fam_day=collections.Counter()
    for d in D['days']:
        for k,v in d['fam'].items(): fam_day[k if k!='_none' else None]+=v
    for k in fam_rows: print(' coverage',k, round(fam_day[k]/fam_rows[k],4) if fam_rows[k] else None)
