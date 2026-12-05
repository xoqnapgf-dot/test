# 从原始 .docx 提取段落（用于生成 src/content.ts 的逐字文本）。
# 用法：python3 tools/extract_docx.py path/to/file.docx > paras.json
import sys, json, zipfile
from xml.etree import ElementTree as ET
ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
with zipfile.ZipFile(sys.argv[1]) as z:
    root = ET.fromstring(z.read('word/document.xml'))
paras = []
for p in root.find('w:body', ns):
    if p.tag.endswith('}p'):
        t = ''.join(x.text or '' for x in p.findall('.//w:t', ns))
        if t.strip():
            paras.append(t)
print(json.dumps(paras, ensure_ascii=False, indent=2))
