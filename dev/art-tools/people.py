"""새 얼굴·옷감(Seedream으로 그린 그림)을 사람 그림판(body.webp, bodyn.jpg)에 입힌다.
   people.py <옛 assets 폴더> <새 assets 폴더> <그림 폴더>"""
import sys,cv2,numpy as np
from PIL import Image
A,B,G=sys.argv[1:4];A+='/';B+='/';G+='/'
im=np.asarray(Image.open(A+'body.webp').convert('RGBA')).astype(np.float32)/255;nm=np.asarray(Image.open(A+'bodyn.jpg').convert('RGB')).astype(np.float32)/255
rgb=im[...,:3].copy();al=im[...,3];N=nm.copy()
import os
SRC=lambda n:G+n+('.png' if os.path.exists(G+n+'.png') else '.jpg')  # 원본은 dev/art-src
bl=lambda a,s:cv2.GaussianBlur(np.asarray(a,np.float32),(0,0),s,borderType=cv2.BORDER_REFLECT)
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
rd=lambda n:cv2.imread(SRC(n))[...,::-1].astype(np.float32)/255
lum=lambda a:a@np.array([.3,.59,.11],np.float32)
def align(src,dst,mask=None):
    """조금 어긋난 자리를 옛 그림에 맞춘다(아핀)"""
    s=cv2.resize(src,(512,512),interpolation=cv2.INTER_AREA);d=cv2.resize(dst,(512,512),interpolation=cv2.INTER_AREA)
    e=lambda a:cv2.magnitude(cv2.Sobel(bl(a,2.),cv2.CV_32F,1,0),cv2.Sobel(bl(a,2.),cv2.CV_32F,0,1));M=np.eye(2,3,dtype=np.float32)
    try:cc,M=cv2.findTransformECC(e(d),e(s),M,cv2.MOTION_AFFINE,(3,120,1e-5),None if mask is None else cv2.resize(mask,(512,512)).astype(np.uint8),5)
    except cv2.error:return np.eye(2,3,dtype=np.float32),0
    if abs(M[0,0]-1)>.04 or abs(M[1,1]-1)>.04 or abs(M[0,2])>14 or abs(M[1,2])>14:return np.eye(2,3,dtype=np.float32),-cc
    return M,cc
def warp(a,M,n):
    M=M.copy();k=a.shape[0]/512;M[:,2]*=k;return cv2.warpAffine(a,M,(a.shape[1],a.shape[0]),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
# ── 얼굴: 칸 번호 → (그림, 사분면)
CELL={0:('f0',0),1:('f0',1),4:('f0',2),5:('f0',3),2:('f1',0),3:('f1',1),6:('f1',2),7:('f1',3),8:('f2',0),9:('f2',1),10:('f3b',0),11:('f3b',1),12:('f2',3),13:('f3',1),14:('f3b',2),15:('f3b',3)}
S=1024;yy,xx=np.mgrid[0:S,0:S].astype(np.float32)
# 얼굴 앞면만 새 그림으로: 귀와 옆머리는 옛 그림의 자리를 지킨다
face=ss(150,235,xx)*ss(150,235,1023-xx)*ss(890,800,yy);face=np.maximum(face,0)
eye=np.zeros((S,S),np.float32)
for cx in(360,668):eye=np.maximum(eye,ss(1.25,.85,np.hypot((xx-cx)/40,(yy-291)/17)))
neck=ss(872,886,yy)*ss(880,860,xx);keep=(xx>880)&(yy>880)
for k,(f,q) in CELL.items():
    cx,cy=k%4,k//4;o=cv2.resize(rgb[cy*512:cy*512+512,cx*512:cx*512+512],(S,S),interpolation=cv2.INTER_LANCZOS4);n=rd(f);n=n[(q//2)*S:(q//2)*S+S,(q%2)*S:(q%2)*S+S]
    M,cc=align(lum(n),lum(o));n=warp(n,M,S);print(k,f,q,'ecc %.3f'%cc,np.round(M[:,2],1))
    lo,ln=lum(o),np.maximum(lum(n),.01)
    hair_o=ss(.34,.22,bl(lo,2)) if k!=10 else np.zeros((S,S),np.float32)
    # 빛을 걷어낸다: 넓은 밝기는 옛 그림의 것, 잔결과 살빛의 얼룩은 새 그림의 것
    sk=(face>.5)&(hair_o<.3);to=np.median(o[sk],0);tn=np.median(n[sk],0)
    w=np.clip(face,0.02,1)[...,None];Lb=bl(n*w,46)/bl(w,46)[...,None];d=n/np.maximum(Lb,.03)
    flat=d*tn; mix=.42 if k not in(10,) else .55
    st={2:.62,3:.66,6:.55,7:.70,13:.75,14:.72,4:.8}.get(k,.9);c=flat*(1-mix)+n*mix;L=lum(c);q=L/np.maximum(bl(L,12),.03);c=c*((1+(q-1)*st)/np.maximum(q,.05))[...,None]                       # 코·눈두덩의 그늘은 조금 남긴다
    L=lum(c);hi=np.percentile(L[sk],93);L2=np.where(L>hi,hi+(L-hi)*.30,L);c=c*(L2/np.maximum(L,.01))[...,None] # 번들거림을 누른다
    lo_=np.percentile(L[sk],50)*.52;spot=(L<lo_)&(yy>330)&(yy<560)|(L<lo_)&(yy<190);c=np.where(spot[...,None],c*.45+c*(lo_/np.maximum(L,.02))[...,None]*.55,c) # 지나친 숯 얼룩
    tgt={10:np.array([.300,.190,.135]),13:to*.86,14:to*.95,15:to*1.02,11:to*.98}.get(k,to*.97*.6+tn*.4*(lum(to[None])/lum(tn[None])))
    g=tgt/np.maximum(np.median(c[sk],0),.02);c=np.clip(c*g,0,1)
    if k==10:o=np.clip(o*(tgt/to),0,1)
    hairn=n*(np.median(lo[lo<.3])/max(.05,np.median(ln[(ln<.3)]))) if (lo<.3).sum()>999 and (ln<.3).sum()>999 else n
    m=face*(1-eye);m=m[...,None];r=o*(1-m)+c*m
    # 목: 결만 얹는다
    dn=(ln/np.maximum(bl(ln,20),.03));r=np.where((neck>.5)[...,None],r*np.clip(dn,.75,1.2)[...,None]**.8,r)
    # 옆얼굴과 귀 언저리에도 결을 얹는다
    side=(1-face)*(1-neck);r=r*(1+(np.clip(dn,.7,1.3)-1)*.55*side)[...,None]
    r=np.where(keep[...,None],o,r);r5=cv2.resize(np.clip(r,0,1),(512,512),interpolation=cv2.INTER_AREA);r5=np.clip(r5+(r5-bl(r5,.9))*.45,0,1)
    kp=np.zeros((512,512),bool);kp[441:,441:]=1;old=rgb[cy*512:cy*512+512,cx*512:cx*512+512];rgb[cy*512:cy*512+512,cx*512:cx*512+512]=np.where(kp[...,None],old,r5)
    # 잔주름과 땀구멍의 높낮이
    h=lum(cv2.resize(c*m+o*(1-m),(S,S)));h=h/np.maximum(bl(h,24),.05);h=bl(h,1.1)-bl(h,9);h=np.clip(h,-.14,.10)*m[...,0]
    h=cv2.resize(h.astype(np.float32),(512,512),interpolation=cv2.INTER_AREA);K=5.5*st;sl=np.s_[cy*512:cy*512+512,cx*512:cx*512+512]
    nx,ny=-cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*K,cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*K;N[sl][...,0]=np.clip(N[sl][...,0]+nx*.5,0,1);N[sl][...,1]=np.clip(N[sl][...,1]+ny*.5,0,1)
# ── 옷감
UVM=cv2.imread(__file__.rsplit('/',1)[0]+'/cloth_uv.png',0).astype(np.float32)/255  # 옷 메시가 실제로 쓰는 자리
for f,(x,y),K in(('c0',(2048,0),11.),('c1',(3072,0),11.),('c2',(2048,1024),10.)):
    sl=np.s_[y:y+1024,x:x+1024];o=rgb[sl].copy();n=rd(f);uvm=UVM[y*2:y*2+2048,(x-2048)*2:(x-2048)*2+2048];pan=cv2.resize(uvm,(1024,1024),interpolation=cv2.INTER_AREA);o2=cv2.resize(o,(2048,2048),interpolation=cv2.INTER_CUBIC);p2=uvm
    M,cc=align(lum(n),lum(o2));n=warp(n,M,2048);print(f,'ecc %.3f'%cc,np.round(M[:,2],1))
    # 조각 안쪽만 쓰고, 바깥은 안쪽 빛깔로 메운다(가장자리 실밥과 그림자가 솔기에 비치지 않게)
    bg=np.median(n[:30,960:1000],(0,1));nb=(np.abs(bl(n,1.)-bg).max(2)<.05)|(lum(bl(n,1.2))<lum(bg[None])[0]*.93)&(cv2.dilate((np.abs(bl(n,2)-bg).max(2)<.03).astype(np.uint8),np.ones((25,25),np.uint8))>0)
    nb=cv2.morphologyEx(nb.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    # 바탕은 조각 바깥에서 이어져 들어온 것만, 그것도 가장자리 가까이에서만 친다
    _,lb=cv2.connectedComponents((nb>0).astype(np.uint8),connectivity=4);ids=np.unique(lb[(p2<.5)&(nb>0)]);nb=np.isin(lb,ids)&(nb>0)
    dist=cv2.distanceTransform((p2>.5).astype(np.uint8),cv2.DIST_L2,5);nb=cv2.dilate((nb&(dist<22)).astype(np.uint8),np.ones((7,7),np.uint8))
    inn=((p2>.5)&((nb==0)|(dist>26))&(dist>3)).astype(np.float32);w=inn[...,None]
    fill=n*w;acc=w.copy()
    for s in(4,10,26,60):
        b,a=bl(n*w,s),bl(w,s);a=a if a.ndim==3 else a[...,None];t=b/np.maximum(a,1e-4);z=(acc<.5)&(a>.02);fill=np.where(z,t,fill);acc=np.where(z,1,acc)
    fill=np.where(acc<.5,np.median(n[inn>.5],0),fill);c=fill
    c=c.astype(np.float32);L=lum(c);Lb=bl(L,70);d=L/np.maximum(Lb,.05);base=np.median(lum(o)[pan>.5]);tint=c/np.maximum(L,.03)[...,None];tint=1+(tint/np.median(tint[inn>.5],0)-1)*.7
    r=np.clip(base*(d**.95)*(Lb/np.median(Lb[inn>.5]))**.55,0.05,1)[...,None]*tint;r=cv2.resize(np.clip(r,0,1),(1024,1024),interpolation=cv2.INTER_AREA);r=np.clip(r+(r-bl(r,.8))*.35,0,1);rgb[sl]=r
    h=bl(d,1.6)-bl(d,26);h=cv2.resize(np.clip(h,-.35,.28).astype(np.float32),(1024,1024),interpolation=cv2.INTER_AREA);nx,ny=-cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*K,cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*K
    N[sl][...,0]=np.clip(.5+nx*.5+(N[sl][...,0]-.5)*.30,0,1);N[sl][...,1]=np.clip(.5+ny*.5+(N[sl][...,1]-.5)*.30,0,1);N[sl][...,2]=np.clip(.90-.10*(cv2.resize(d,(1024,1024))-1),.7,1)
# ── 손(그림판 안의 작은 손)
h=rd('h0');h=cv2.resize(h,(1024,512),interpolation=cv2.INTER_AREA);ho=np.asarray(Image.open(A+'hand.webp').convert('RGB')).astype(np.float32)/255
lh,lo=lum(h),lum(ho);r=h*(bl(lo,90)/np.maximum(bl(lh,90),.03))[...,None];L=lum(r);p=np.percentile(L,97);r=r*(np.where(L>p,p+(L-p)*.3,L)/np.maximum(L,.01))[...,None];g_=L[...,None];r=g_+(r-g_)*.82
Image.fromarray((np.clip(r,0,1)*255+.5).astype(np.uint8)).save(B+'hand.webp',quality=90,method=6)
hn=np.asarray(Image.open(A+'handn.jpg').convert('RGB')).astype(np.float32)/255;q=lh/np.maximum(bl(lh,14),.05);q=np.clip(bl(q,.8)-bl(q,7),-.16,.12);nx,ny=-cv2.Sobel(q,cv2.CV_32F,1,0,ksize=3)/8*4,cv2.Sobel(q,cv2.CV_32F,0,1,ksize=3)/8*4
hn[...,0]=np.clip(hn[...,0]+nx*.5,0,1);hn[...,1]=np.clip(hn[...,1]+ny*.5,0,1);Image.fromarray((hn*255+.5).astype(np.uint8)).save(B+'handn.jpg',quality=88,subsampling=0)
s=np.s_[1024:1280,3072:3584];q=cv2.resize(r,(512,256),interpolation=cv2.INTER_AREA);b0=rgb[s];print('hand cell',b0.mean((0,1)),q.mean((0,1)));rgb[s]=np.clip(q*(b0.mean((0,1))/q.mean((0,1))),0,1)
o=(np.dstack([np.clip(rgb,0,1),al])*255+.5).astype(np.uint8);Image.fromarray(o,'RGBA').save(B+'body.webp',quality=88,method=6,alpha_quality=60);Image.fromarray((N*255+.5).astype(np.uint8)).save(B+'bodyn.jpg',quality=84,subsampling=0)
