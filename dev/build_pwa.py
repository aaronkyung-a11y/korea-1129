#!/usr/bin/env python3
"""설치되는 앱(PWA)판을 만든다: src + pwa → index.html, sw.js, manifest.webmanifest, VERSION, versions/
쓰는 법: python3 dev/build_pwa.py dev/src dev/pwa ."""
import sys, os, json, hashlib, re
VER = '1.2.1'; TAG = 'v1.2.1'; AD = 'a11'  # AD: 그림 폴더. 그림이 바뀌면 이름을 올린다(옛 버전 화면이 그대로 열리도록)
SRC, PWA, OUT = [os.path.abspath(a) for a in sys.argv[1:4]]
URL = 'https://aaronkyung-a11y.github.io/korea-1129/'
DESC = '수첩 한 권과 거기서 찢어 준 종이가 아홉 사람의 손을 거친다. 1950년 6월 25일부터 1953년 7월 27일까지, 6·25 전쟁을 열세 장으로 걷는 1인칭 캠페인 게임.'
rd = lambda p: open(p, encoding='utf8').read()
def wr(p, s):
    os.makedirs(os.path.dirname(os.path.join(OUT, p)) or OUT, exist_ok=True); open(os.path.join(OUT, p), 'w', encoding='utf8').write(s)
def one(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:80]); return s.replace(a, b)
JS = '08-assets 10-core 20-gfx 24-scan 26-motion 28-body 30-soldier 35-guns 36-reload 40-world 50-combat 52-crowd 60-player 70-ui 80-chapters 82-chapters 84-chapters 85-extra 85-more 86-thumb @88-app 90-main'.split()
_miss = [f for f in os.listdir(SRC) if f.endswith('.js') and f[:-3] not in JS]
assert not _miss, _miss
js = '\n'.join(rd(f"{PWA if n[0] == '@' else SRC}/{n.lstrip('@')}.js") for n in JS)
js = one(js, "'assets/'+k", f"'assets/{AD}/'+k")
h = rd(SRC + '/00-head.html'); b = rd(SRC + '/02-body.html')
h, k = re.subn(r'<meta name="claude:search"[^>]*>\n', '', h); assert k == 1
h = one(h, '<title>1129일</title>\n', f'''<title>1129일</title>
<meta name="description" content="{DESC}">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-180.png">
<meta property="og:type" content="website"><meta property="og:title" content="1129일"><meta property="og:description" content="{DESC}"><meta property="og:image" content="{URL}icons/og.jpg"><meta property="og:url" content="{URL}"><meta name="twitter:card" content="summary_large_image">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="1129일">
<script>addEventListener('beforeinstallprompt',function(e){{e.preventDefault();window.__bip=e}})</script>
''')
h = one(h, '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', '')
face = lambda fam, w, f: f'@font-face{{font-family:"{fam}";font-weight:{w};font-display:swap;src:url(fonts/{f}.woff2) format("woff2")}}'
h, k = re.subn(r'<link rel="stylesheet" href="https://fonts.googleapis[^>]*>', '<style>' + face('Song Myung', 400, 'song') + face('Nanum Pen Script', 400, 'pen') + face('IBM Plex Sans KR', 400, 'plex400') + face('IBM Plex Sans KR', 500, 'plex500') + face('IBM Plex Sans KR', 700, 'plex700') + '</style>', h); assert k == 1
i = b.index('<script src="https://cdn.jsdelivr.net'); b = b[:i] + '<script src="lib/three.min.js"></script>\n'
b = one(b, '<button class="gh" id="mSet">설정</button></div>', '<button class="gh" id="mSet">설정</button><button class="gh" id="pwIns">앱 설치</button><button class="gh" id="pwShr">친구에게 공유하기</button></div><p id="pwMsg" role="status" style="margin:8px 0 0;min-height:1.5em;font-size:14px;max-width:44em"></p>')
html = h + rd(SRC + '/01-logo.html') + b + '<script>\n' + js + '\n</script>\n</body></html>\n'
for x in ('googleapis', 'cdnjs', 'jsdelivr', 'unpkg', 'claude'): assert x not in html, x
wr('index.html', html); wr('VERSION', VER + '\n'); wr('.nojekyll', '')
wr('manifest.webmanifest', json.dumps({'id': './', 'name': '1129일', 'short_name': '1129일', 'description': DESC, 'lang': 'ko', 'start_url': './', 'scope': './', 'display': 'fullscreen', 'display_override': ['fullscreen', 'standalone'], 'orientation': 'landscape', 'background_color': '#000000', 'theme_color': '#0b0f11', 'categories': ['games', 'entertainment'], 'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}, {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, ensure_ascii=False, indent=1) + '\n')
files = ['index.html', 'manifest.webmanifest', 'lib/three.min.js'] + [f'assets/{AD}/' + f for f in sorted(os.listdir(OUT + '/assets/' + AD))] + ['fonts/' + f for f in sorted(os.listdir(OUT + '/fonts')) if f.endswith('.woff2')] + ['icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png']
man = {f: hashlib.sha1(open(os.path.join(OUT, f), 'rb').read()).hexdigest()[:10] for f in files}
wr('sw.js', rd(PWA + '/sw.js').replace('__VER__', VER).replace('__MAN__', json.dumps(man)))
wr(f'versions/1129-{TAG}.html', one(html, '<html lang="ko"><head>', '<html lang="ko"><head><base href="../">'))
print('만듦', VER, {f: os.path.getsize(os.path.join(OUT, f)) for f in files})
