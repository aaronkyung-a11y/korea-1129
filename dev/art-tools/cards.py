"""전투 그림을 내보낸다: b_<열쇠>.webp(넓은 그림), c_<열쇠>.webp(고르기 화면의 카드).  cards.py <그림 폴더> <전투 목록 json> <assets 폴더>"""
import sys,json
from PIL import Image
G,J,B=sys.argv[1:4]
CX={1:.43,3:.56,7:.48,8:.46,12:.40,13:.52,14:.45,15:.48,18:.5,25:.42,33:.48,40:.35,42:.48,48:.42,55:.5,57:.42,60:.47,63:.46,65:.5,66:.45,69:.5,77:.46,80:.72,84:.45}
SRC={6:'a06b',17:'a17',59:'a59b'};t=0
for h in json.load(open(J)):
    n=h['no'];im=Image.open(f"{G}/{SRC.get(n,'a%02d'%n)}.png").convert('RGB');w,H=im.size;r=min(w/1120,H/632);cw,ch=1120*r,632*r;x,y=(w-cw)/2,(H-ch)/2
    im.crop((round(x),round(y),round(x+cw),round(y+ch))).resize((1120,632),Image.LANCZOS).save(f"{B}/b_{h['k']}.webp",quality=74,method=6)
    cw=H*.60;x=min(max(CX.get(n,.5)*w-cw/2,0),w-cw);im.crop((round(x),0,round(x+cw),H)).resize((312,520),Image.LANCZOS).save(f"{B}/c_{h['k']}.webp",quality=72,method=6);t+=1
print(t,'점')
