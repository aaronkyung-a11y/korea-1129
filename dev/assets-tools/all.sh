set -e
python3 drape.py | grep -v 단계; python3 clothtex.py; python3 atlas.py; python3 export1.py; node lod.mjs >/dev/null; python3 export2.py | tail -1
cp work/body.webp work/bodyn.jpg work/people.bin work/people.json /home/claude/k625/assets/; cd /home/claude/k625; python3 build.py
