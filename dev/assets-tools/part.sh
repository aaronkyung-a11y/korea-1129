# 옷은 그대로 두고 머리만 다시: 모양 → 그림 → 한 장 → 덩어리
set -e
cd /home/claude/assets/w
python3 parts.py | tail -1; [ -n "$NF" ] || python3 faces.py | tail -1; python3 atlas.py; python3 export1.py; node lod.mjs >/dev/null; python3 export2.py | tail -1
cp work/body.webp work/bodyn.jpg work/people.bin work/people.json /home/claude/k625/assets/; cd /home/claude/k625; python3 build.py
