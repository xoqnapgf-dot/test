"""Fetch the cited source documents and retain a dated, reproducible access ledger.

Usage: pip install beautifulsoup4 pypdf; python research/fetch_evidence.py
Full-text working copies stay outside the site; hashes identify the retrieved bytes.
"""
import concurrent.futures
import datetime
import hashlib
import io
import json
import os
import pathlib
import re
import subprocess
import tempfile

from bs4 import BeautifulSoup
from pypdf import PdfReader

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = pathlib.Path(tempfile.gettempdir()) / 'boundary-evidence'
CACHE.mkdir(exist_ok=True)
sources = json.loads((ROOT / 'src/research/sources.json').read_text())


def fetch(source):
    path = CACHE / str(source['id'])
    result = subprocess.run(['curl', '-LsS', '--max-time', '55', '--retry', '1',
                             '-w', '%{http_code}', source['url'], '-o', str(path)],
                            capture_output=True, text=True)
    record = {'id': source['id'], 'url': source['url'], 'http': result.stdout,
              'accessed': datetime.datetime.now(datetime.timezone.utc).date().isoformat()}
    if path.exists() and result.stdout == '200':
        raw = path.read_bytes()
        if raw.startswith(b'%PDF'):
            text = '\n'.join(p.extract_text() or '' for p in PdfReader(io.BytesIO(raw)).pages)
        elif b'<html' in raw[:5000].lower() or b'<!doctype' in raw[:500].lower():
            soup = BeautifulSoup(raw, 'html.parser')
            for el in soup.select('script,style,noscript,svg,nav,footer'):
                el.decompose()
            candidates = [e.get_text(' ', strip=True) for e in soup.select('article,main')]
            text = max(candidates, key=len) if candidates else soup.get_text(' ', strip=True)
        else:
            text = raw.decode('utf-8', errors='replace')
        text = re.sub(r'\s+', ' ', text)
        path.with_suffix('.txt').write_text(text)
        record.update(sha256=hashlib.sha256(raw).hexdigest(), textCharacters=len(text))
    print(f"[{source['id']:02d}] {record['http']} {record.get('textCharacters', 0)} {source['title']}", flush=True)
    return record


with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
    records = list(pool.map(fetch, [s for s in sources if not os.getenv('ONLY') or str(s['id']) in os.getenv('ONLY').split(',')]))
out = ROOT / 'public/data/source-access.json'
out.parent.mkdir(parents=True, exist_ok=True)
old = {r['id']: r for r in json.loads(out.read_text())} if out.exists() else {}
old.update({r['id']: r for r in records})
out.write_text(json.dumps([old[i] for i in sorted(old)], ensure_ascii=False, indent=2))