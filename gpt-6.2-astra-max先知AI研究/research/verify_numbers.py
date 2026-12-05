"""Independent arithmetic checks using Decimal, not the website's model code."""
from decimal import Decimal as D, ROUND_CEILING
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parent.parent
model = json.loads((ROOT / 'public/data/model-results.json').read_text(), parse_float=D, parse_int=D)
tests = []


def close(name, observed, expected):
    expected = D(expected)
    assert abs(D(observed) - expected) <= max(D('0.00001'), abs(expected) * D('1e-12')), name
    tests.append(name)


special = ((D('.15') + D('.9') + 5 + D('.25') * D('.8')) * 10**9 * D('.8')
           + 747 * 10**6 * D('.20') * 729
           + (3425 + 1100 * 2 + 1000 * D(24) / 60) * 3600 * 196 / 2)
close('single pass non-web positions', model['specialty'], special)
for s, r in zip(model['inputs'], model['results']):
    prefix = s['id'] + ': '
    tokens = (15 * 10**12 * s['keep'] + special) * s['epochs']
    f = 6 * s['activeB'] * 10**9 * tokens
    cardseconds = f / (989 * 10**12 * s['mfu'] * s['uptime'])
    hours = cardseconds / 3600
    weeks = (cardseconds / s['gpus'] / 604800).to_integral_value(rounding=ROUND_CEILING) + sum(s['phase'])
    all_hours = hours * (1 + sum(s['extras'])) + s['cleanH']
    total = (all_hours * s['price'] + s['labels'] * s['labelPrice']
             + weeks / 52 * (s['staff'] * s['salary'] + s['storageTB'] * s['storageRate'] * 12)
             + s['trials'] * s['trialPrice'])
    for key, expected in [('tokens', tokens), ('flop', f), ('hours', hours), ('weeks', weeks),
                          ('days', cardseconds / s['gpus'] / 86400), ('allHours', all_hours),
                          ('energy', all_hours * s['pue'] * s['itKW']), ('total', total),
                          ('electricity', all_hours * s['pue'] * s['itKW'] * s['kwhPrice'])]:
        close(prefix + key, r[key], expected)
    close(prefix + 'independent cost sum', r['total'], r['rent'] + sum(r['extraRent']) + r['data'] + r['labor'] + r['storage'] + r['lab'])
long = model['attention100M']
n = 100000000
close('GQA cache bytes', long['kv'], 2 * 2 * n * 64 * 8 * 128)
close('naive score bytes per layer', long['scores'], 2 * 64 * n**2)
close('causal attention FLOP', long['attention'], D(n * (n + 1)) / 2 * 4 * 8192 * 64)
close('prefill in seconds', long['prefill'], (long['attention'] + 2 * 32 * 10**9 * n) / (512 * 989 * 10**12 * D('.3')))
close('serial pipeline decode', long['decode'], (long['kv'] + 64 * 10**9) / (8 * D('3.35e12') * D('.5')) + D('.01'))
sources = json.loads((ROOT / 'src/research/sources.json').read_text())
ledger = json.loads((ROOT / 'public/data/source-access.json').read_text())
assert len(ledger) == len(sources) == len({s['id'] for s in sources})
assert all(r['http'] == '200' and len(r['sha256']) == 64 for r in ledger)
report = (ROOT / 'public/data/research-report.md').read_text()
assert len(re.findall(r'^### [1-8]\. ', report, re.M)) == 8
assert {int(n) for n in re.findall(r'\[(\d+)\]', report)} == {s['id'] for s in sources}
print(f'{len(tests)} independent numerical checks passed; {len(ledger)} source records and 8 answers verified.')