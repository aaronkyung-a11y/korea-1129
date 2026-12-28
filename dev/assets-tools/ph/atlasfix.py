"""소품 그림판을 scan.bin에 적힌 자리 그대로 다시 짠다.
예전 그림판은 set의 순서가 실행할 때마다 달라서 자리표와 그림이 어긋나 있었다(나무 상자에 드럼통 그림이 입혀졌다)."""
import json,re
from scan import *
src=open('props.py').read();L=eval(re.search(r'L=(\[.*?\])\nS=',src,re.S).group(1));S=2048
d=json.load(open('out/scan.json'));b=open('/home/claude/k625/assets/scan.bin','rb').read();key={n:(k,s) for n,k,_,_,s in L if s}
atC=np.full((1280,S,3),110,np.uint8);atN=np.zeros((1280,S,3),np.uint8);atN[...]=(200,128,128);used={}
for n,(k,Z) in key.items():
    m=d['m'][n];u=np.frombuffer(b,np.uint16,m['n']*2,m['o'][2]).reshape(-1,2)/65535*S;c=(u.min(0)+u.max(0))/2;X,Y=int(c[0]//Z*Z),int(c[1]//Z*Z);assert (u.min(0)>=[X-1,Y-1]).all() and (u.max(0)<=[X+Z+1,Y+Z+1]).all(),(n,u.min(0),u.max(0));assert (X,Y) not in used;used[(X,Y)]=n
    s=Scan(k);mat=None
    for q in range(len(s.g['nodes'])):
        if 'mesh' not in s.g['nodes'][q]:continue
        for a,*_ in s.prims(q):
            if a.get('alphaMode')!='BLEND':mat=a
    R=lambda t:cv2.resize(t[...,:3],(Z,Z),interpolation=cv2.INTER_AREA)
    dc,nn,ar=R(s.tex(mat)),R(s.tex(mat,'normalTexture')),R(s.tex(mat,'metallicRoughnessTexture'));ao=ar[...,2:3].astype(np.float32)/255
    if n=='barl':g=dc.astype(np.float32)@np.array([.3,.5,.2]);dc=np.repeat((g/g[:, :Z//2].mean()*150)[...,None],3,2)
    atC[Y:Y+Z,X:X+Z]=np.clip(dc*(.55+.45*ao),0,255);atN[Y:Y+Z,X:X+Z]=np.dstack([ar[...,1],nn[...,1],nn[...,2]]);print(n,k,X,Y,Z)
for f,a,q in(('scan',atC,84),('scann',atN,80)):cv2.imwrite(f'/home/claude/k625/assets/{f}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q]);cv2.imwrite(f'out/{f}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q]);print(f,os.path.getsize(f'out/{f}.webp')//1024)
cv2.imwrite('/home/claude/k625/shots/z.jpg',cv2.resize(atC,(1024,640)))
