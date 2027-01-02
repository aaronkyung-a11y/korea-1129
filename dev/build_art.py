#!/usr/bin/env python3
"""클로드 아티팩트에 올리는 판을 만든다: 그림과 소리를 모두 담은 화면 하나. 쓰는 법: python3 dev/build_art.py dev/src <내보낼 폴더>
   글꼴과 three.js는 CDN에서 받는다. 앱 설치·오프라인 저장은 없다. 전투 그림은 한 장을 작게 줄여 카드와 배경에 함께 쓴다(파일 하나가 32MiB를 넘지 못한다)."""
import sys, os, re, io, json, base64, shutil
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = [os.path.abspath(a) for a in sys.argv[1:3]]; ROOT = os.path.dirname(H)
P = open(H + '/build_pwa.py', encoding='utf8').read(); TAG = re.search(r"TAG = '([^']+)'", P)[1]; AD = re.search(r"AD = '([^']+)'", P)[1]; JS = re.search(r"JS = '([^']+)'", P)[1].split()
rd = lambda p: open(SRC + '/' + p, encoding='utf8').read()
MT = {'webp': 'image/webp', 'jpg': 'image/jpeg', 'mp3': 'audio/mpeg', 'json': 'application/json', 'bin': 'application/octet-stream'}; X = {}; D = f'{ROOT}/assets/{AD}/'
for f in sorted(os.listdir(D)):
    if f.startswith('c_'): continue
    b = open(D + f, 'rb').read()
    if f.startswith('b_'):
        o = io.BytesIO(); Image.open(D + f).resize((960, 542), Image.LANCZOS).save(o, 'WEBP', quality=62, method=6); b = o.getvalue()
    X[f] = f'data:{MT[f.rsplit(".", 1)[1]]};base64,' + base64.b64encode(b).decode()
js = '\n'.join(rd(n + '.js') for n in JS if n[0] != '@'); assert js.count('/*AXD*/{}') == 1; js = js.replace('/*AXD*/{}', json.dumps(X, separators=(',', ':')))
h = rd('00-head.html') + rd('01-logo.html') + rd('02-body.html') + '<script>\n' + js + '\n</script>\n</body></html>\n'
os.makedirs(OUT + '/versions', exist_ok=True)
for p in ('index.html', f'versions/1129-{TAG}.html'): open(f'{OUT}/{p}', 'w', encoding='utf8').write(h)
shutil.copy(ROOT + '/CHANGELOG.md', OUT); n = os.path.getsize(OUT + '/index.html'); print(TAG, len(X), '개', round(n / 2**20, 1), 'MiB'); assert n < 31.5 * 2**20
