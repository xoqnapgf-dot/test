#!/usr/bin/env python3
"""
把 data/raw 里的导出文件整理成前端使用的 src/data/usage.json。

原则：
  * 原始数字一律原样搬运（请求数、token、缓存命中、网关自记费用、耗时……）。
  * 唯一的"推算"是 per-(provider, 模型) 行的 输入/输出 拆分——导出文件只在 账号 / 客户端 维度给了输入输出，
    模型维度只有 total 与 cache-hit。这里按 provider 的真实输出总量，用最大余数法按 token 占比分摊到该 provider 下各行，
    保证分摊后总和与导出文件逐 token 一致。
  * 价格不在这里算——前端引擎实时按所选口径计算，python 里的 reference 计算只用于交叉校验。
"""
import csv, json, re, collections, datetime, os, sys

RAW = os.path.join(os.path.dirname(__file__), '..', 'data', 'raw')
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'usage.json')

def rcsv(name):
    with open(os.path.join(RAW, name), encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

def rjson(name):
    with open(os.path.join(RAW, name), encoding='utf-8-sig') as f:
        return json.load(f)

def mask_email(s):
    def m(x):
        local, dom = x.group(1), x.group(2)
        keep = local[:3] if len(local) > 4 else local[:1]
        return f'{keep}•••@{dom}'
    return re.sub(r'([\w.+-]+)@([\w-]+\.[\w.]+)', m, s)

# ---------- 模型 → 官方计价族 ----------
def family(up, req):
    s = (up or req or '').strip().lower()
    if not s:
        return None
    if 'deepseek' in s or s.startswith('ds-') or s == 'ds-flash':
        return 'ds-pro' if 'pro' in s else 'ds-flash'
    if 'glm' in s:
        if 'flashx' in s: return 'glm-5.3-flashx'
        if 'flash' in s: return 'glm-5.3-flash'
        if re.fullmatch(r'(sn-)?glm-?5[.-]3', s): return 'glm-5.3'
        return None
    if s.startswith('hy4flash') or s == 'hy4f': return 'hy4-flash'
    if s.startswith('hy4'): return 'hy4'
    if s.startswith('hy3'): return 'hy3'
    if s.startswith('qwen3.8-flash'): return 'qwen3.8-flash'
    if s.startswith('qwen3.8-max'): return 'qwen3.8-max'
    if s == 'sn-kimi-k3' or s == 'kimi-k3-max': return 'kimi-k3'
    if s.startswith('kimi-k3'): return 'kimi-k3.1-pro'
    if 'minimax-m3.1-flash' in s or s == 'space-bunny': return 'minimax-m3.1-flash'
    if s == 'mimo-v2.6-pro': return 'mimo-v2.6-pro'
    if s.startswith('gemini-3.8-flash'): return 'gemini-3.8-flash'
    if s.startswith('claude-opus-4-6'): return 'claude-opus-4.6'
    if s.startswith('claude-sonnet-4-6'): return 'claude-sonnet-4.6'
    return None

# ---------- 读取 ----------
days_csv = rcsv('01_按天汇总.csv')
prov_csv = rcsv('03_按provider汇总.csv')
model_csv = rcsv('04_按模型汇总.csv')
acct_csv = rcsv('02_按账号汇总.csv')
client_csv = rcsv('05_按客户端汇总.csv')
status_csv = rcsv('06_按状态码汇总.csv')
daily = rjson('10_request_daily_原始.json')
quota = rjson('08_账号额度快照.json')
logs = rcsv('09_日志.csv')

I = lambda x: int(float(x)) if x not in ('', None) else 0
F = lambda x: float(x) if x not in ('', None) else 0.0

# ---------- 账号 ----------
accounts = []
prov_out = collections.Counter(); prov_in = collections.Counter(); prov_tok = collections.Counter()
for r in acct_csv:
    a = dict(provider=r['provider'], name=mask_email(r['账号']), requests=I(r['请求数']), ok=I(r['成功数']),
             inp=I(r['输入token']), out=I(r['输出token']), tokens=I(r['总token']), cache=I(r['缓存命中token']),
             avgMs=I(r['平均耗时ms']), avgFirstMs=I(r['平均首响ms']) if r['平均首响ms'] else None,
             gwCost=F(r['费用USD']), first=r['首次使用'], last=r['最后使用'])
    accounts.append(a)
    prov_out[a['provider']] += a['out']; prov_in[a['provider']] += a['inp']; prov_tok[a['provider']] += a['tokens']

# ---------- provider ----------
providers = []
for r in prov_csv:
    p = r['provider']
    providers.append(dict(provider=p, requests=I(r['请求数']), ok=I(r['成功数']), tokens=I(r['总token']),
                          cache=I(r['缓存命中token']), gwCost=F(r['费用USD']), avgMs=I(r['平均耗时ms']),
                          inp=prov_in[p], out=prov_out[p]))
    assert prov_tok[p] == I(r['总token']), (p, prov_tok[p], r['总token'])

# ---------- 模型行 + 输出分摊 ----------
rows = []
for r in model_csv:
    rows.append(dict(req=r['请求模型'], up=r['上游模型'], p=r['provider'], rq=I(r['请求数']), ok=I(r['成功数']),
                     t=I(r['总token']), c=I(r['缓存命中token']), gc=F(r['费用USD'])))
byp = collections.defaultdict(list)
for x in rows:
    byp[x['p']].append(x)
for p, lst in byp.items():
    tot = sum(x['t'] for x in lst)
    O = prov_out.get(p, 0)
    if tot == 0:
        for x in lst: x['o'] = 0
        continue
    # 按 token 占比分摊；单行输出不得超过 (总 token − 缓存命中)（输入至少要装得下缓存命中）。
    caps = [x['t'] - x['c'] for x in lst]
    raw = [0.0] * len(lst)
    left = float(O)
    free = [i for i in range(len(lst)) if lst[i]['t'] > 0]
    while left > 1e-9 and free:
        wsum = sum(lst[i]['t'] for i in free)
        over = False
        for i in list(free):
            share = left * lst[i]['t'] / wsum
            if raw[i] + share > caps[i]:
                left -= caps[i] - raw[i]; raw[i] = caps[i]; free.remove(i); over = True
        if not over:
            for i in free: raw[i] += left * lst[i]['t'] / wsum
            left = 0
    # 最大余数法取整，且不超过 caps
    fl = [min(int(v), caps[i]) for i, v in enumerate(raw)]
    rem = O - sum(fl)
    order = sorted(range(len(lst)), key=lambda i: raw[i] - int(raw[i]), reverse=True)
    for i in order:
        if rem <= 0: break
        if fl[i] < caps[i]: fl[i] += 1; rem -= 1
    assert rem == 0, (p, rem)
    for x, v in zip(lst, fl): x['o'] = v
for x in rows:
    x['fam'] = family(x['up'], x['req'])
    assert x['o'] <= x['t']
    assert x['c'] <= x['t'] - x['o'] + 5, (x, 'cache > input')

assert sum(x['t'] for x in rows) == 12410867825, sum(x['t'] for x in rows)
assert sum(x['o'] for x in rows) == 41085206, sum(x['o'] for x in rows)
assert sum(x['c'] for x in rows) == 9208492241, sum(x['c'] for x in rows)

# 缓存未上报 provider
for x in rows:
    pc = next((pp for pp in providers if pp['provider'] == x['p']), None)
    x['cu'] = 1 if (pc and pc['cache'] == 0 and pc['tokens'] > 0) else 0

# ---------- 日 ----------
def dow(d): return datetime.date.fromisoformat(d).weekday()  # 0=Mon
req_fam = collections.defaultdict(lambda: collections.Counter())
for x in rows:
    if x['t'] > 0:
        req_fam[x['req']][x['fam']] += x['t']
req_tot = {r: sum(c.values()) for r, c in req_fam.items()}
# 日级请求模型 名称 → 全局名称（大小写一致才能对上，这里直接使用同名）
days = []
dmap = {d['date']: d for d in daily}
fam_check = collections.Counter()
for r in days_csv:
    d = dmap[r['日期']]
    famtok = collections.Counter()
    # 按天表里的 model 字段是"上游真实模型名"（已核对：与 04 表的上游模型逐项吻合），直接归族。
    for m in d['model_tokens']:
        if m['tokens'] == 0: continue
        fk = family(m['model'], m['model'])
        famtok[fk if fk else '_none'] += m['tokens']
    prov = {x['provider']: x['tokens'] for x in d['provider_stats'] if x['tokens'] > 0}
    wd = dow(r['日期'])
    days.append(dict(date=r['日期'], dow=wd, weekend=1 if wd >= 5 else 0, requests=I(r['请求数']), ok=I(r['成功数']),
                     tokens=I(r['总token']), cache=I(r['缓存命中token']), cacheInput=I(r['缓存输入token']),
                     gwCost=F(r['费用USD']), unpriced=I(r['未定价请求']),
                     fam={k: round(v, 3) for k, v in famtok.items()}, prov=prov,
                     modelSum=sum(m['tokens'] for m in d['model_tokens'])))
    for k, v in famtok.items(): fam_check[k] += v
# 日级模型 token 之和 vs 当日总 token
mism = [(d['date'], d['tokens'], d['modelSum']) for d in days if d['tokens'] != d['modelSum']]
print('days where Σmodel_tokens != tokens:', mism[:5], len(mism))

# ---------- 客户端：prompt/completion 汇总（来自嵌套原始文件） ----------
cl = collections.defaultdict(lambda: collections.Counter())
for d in daily:
    for c in d['client_stats']:
        k = c['client']
        for f in ('requests', 'successful', 'tokens', 'promptTokens', 'completionTokens', 'cacheReadTokens'):
            cl[k][f] += c.get(f, 0)
        cl[k]['cost'] += c.get('costUsd', 0)
clients = []
for r in client_csv:
    k = r['客户端']
    c = cl.get(k, {})
    clients.append(dict(client=k, label={'deepseek-harness': 'DeepSeek Harness'}.get(k, k), requests=I(r['请求数']),
                        ok=I(r['成功数']), tokens=I(r['总token']), cache=I(r['缓存命中token']), gwCost=F(r['费用USD']),
                        first=r['首次'], last=r['最后'], prompt=int(c.get('promptTokens', 0)),
                        completion=int(c.get('completionTokens', 0)), cacheRead=int(c.get('cacheReadTokens', 0))))
status = [dict(code=r['状态码'], requests=I(r['请求数']), avgMs=I(r['平均耗时ms']), first=r['首次'], last=r['最后'])
          for r in status_csv]

# ---------- 额度快照 ----------
quota_out = []
for q in quota:
    aid = q['account_id']
    prov = re.match(r'(.+?)-account-', aid).group(1)
    u = json.loads(q['usage']) if q['usage'] else {}
    sub = u.get('subscription') or {}
    plan = sub.get('planName') or ''
    unit = u.get('unit') or ('积分' if prov.startswith('workbuddy') else '')
    quota_out.append(dict(provider=prov, id=aid.split('-account-')[1][:6], remaining=q['remaining'], unit=unit,
                          plan=plan, status=sub.get('status') or '', updated=q['updated'], err=q['error']))

# ---------- 日志 ----------
levels = ['debug', 'info', 'warn', 'error']
cats = sorted(set(r['分类'] for r in logs))
msgs = []; midx = {}
lrows = []
t0 = datetime.datetime.fromisoformat(logs[0]['时间'])
for r in logs:
    m = mask_email(r['消息'])
    if m not in midx:
        midx[m] = len(msgs); msgs.append(m)
    ts = int((datetime.datetime.fromisoformat(r['时间']) - t0).total_seconds())
    lrows.append([ts, levels.index(r['级别']), cats.index(r['分类']), midx[m]])
logs_out = dict(t0=logs[0]['时间'], levels=levels, cats=cats, msgs=msgs, rows=lrows)

# ---------- 总览 ----------
# 总览口径（= 00_总览.md）：来自 provider / 账号 / 客户端 汇总；按天表只覆盖 API 密钥流量，少了 assistant / model_test / assistant_title / checkin_keepalive 四类内部流量。
tot = dict(requests=sum(p['requests'] for p in providers), ok=sum(p['ok'] for p in providers),
           tokens=sum(p['tokens'] for p in providers), inp=sum(a['inp'] for a in accounts),
           out=sum(a['out'] for a in accounts), cache=sum(p['cache'] for p in providers),
           gwCost=round(sum(p['gwCost'] for p in providers), 6),
           unpricedDaily=sum(d['unpriced'] for d in days))
assert tot['requests'] == 70850 and tot['ok'] == 67775 and tot['tokens'] == 12410867825
assert tot['inp'] == 12369782619 and tot['out'] == 41085206 and tot['cache'] == 9208492241
assert abs(tot['gwCost'] - 451.8634) < 5e-4, tot['gwCost']
dtot = dict(requests=sum(d['requests'] for d in days), ok=sum(d['ok'] for d in days), tokens=sum(d['tokens'] for d in days),
            cache=sum(d['cache'] for d in days), cacheInput=sum(d['cacheInput'] for d in days),
            gwCost=round(sum(d['gwCost'] for d in days), 6))
internal = [c for c in clients if c['client'] in ('assistant', 'model_test', 'assistant_title', 'checkin_keepalive')]
itot = dict(requests=sum(c['requests'] for c in internal), tokens=sum(c['tokens'] for c in internal),
            gwCost=round(sum(c['gwCost'] for c in internal), 6))
assert tot['requests'] - dtot['requests'] == itot['requests'], (tot['requests'] - dtot['requests'], itot)
assert tot['tokens'] - dtot['tokens'] == itot['tokens']
print('gateway cost', tot['gwCost'], '| daily-covered', dtot, '| internal-only', itot)

out = dict(meta=dict(exportedAt='2026-12-01 11:41', from_='2026-11-09', to='2026-11-30', activeDays=22,
                     source='agent2api.db（只读导出）'),
           totals=tot, dailyTotals=dtot, internalTotals=itot, days=days, rows=rows, providers=providers, accounts=accounts, clients=clients, status=status,
           quota=quota_out, logs=logs_out)
for d in out['days']: d.pop('modelSum', None)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
print('wrote', OUT, os.path.getsize(OUT) // 1024, 'KB')

# ---------- 覆盖率 ----------
fam_tok = collections.Counter()
for x in rows: fam_tok[x['fam']] += x['t']
print('\nfamily tokens:')
for k, v in fam_tok.most_common(): print(f'  {str(k):22s} {v:>15,}')
print('\nrows with tokens but unmapped:')
for x in rows:
    if x['fam'] is None and x['t'] > 0: print('  ', x['req'], '|', x['up'], '|', x['p'], x['t'])
print('\nfirst day per family (day-level fam tokens):')
for k in fam_tok:
    fd = [d['date'] for d in days if d['fam'].get(k if k else '_none', 0) > 0]
    print('  ', k, fd[:1], fd[-1:])
# hy* 请求名的首日
print()
for nm in ['hy4flash-free', 'hy4free', 'hy3v', 'hy3-b', 'hy3', 'hy3-c']:
    fd = [d['date'] for d in daily if any(m['model'] == nm and m['tokens'] > 0 for m in d['model_tokens'])]
    print(nm, fd[:1], fd[-1:], len(fd))
