import numpy as np,cv2
_sob=cv2.Sobel;cv2.Sobel=lambda a,*k,**w:_sob(np.asarray(a,np.float32),*k,**w)
_rs=cv2.resize;cv2.resize=lambda a,*k,**w:_rs(np.asarray(a,np.float32) if a.dtype==np.float64 else a,*k,**w)
from pk import A
TEX=A+'textures/';ACG='/home/claude/assets/acg/x/'
rgb=np.full((2048,4096,3),.6,np.float32);al=np.ones((2048,4096),np.float32);nx=np.zeros((2048,4096),np.float32);ny=nx.copy();ro=np.full((2048,4096),.85,np.float32)
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4);srgb=lambda a:np.where(np.clip(a,0,1)<=.0031308,np.clip(a,0,1)*12.92,1.055*np.clip(a,1e-6,1)**(1/2.4)-.055)
F=np.load('work/faces.npz');rgb[:2048,:2048]=F['rgb'];h=F['h'];nx[:2048,:2048]=-cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*3.4;ny[:2048,:2048]=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*3.4;ro[:2048,:2048]=F['r']
C=np.load('work/cloth.npz')
for k,(x,y) in dict(field=(2048,0),quilt=(3072,0),hanbok=(2048,1024)).items():
    s=np.s_[y:y+1024,x:x+1024];rgb[s]=C[k+'_rgb'];nx[s]=-C[k+'_gx'];ny[s]=C[k+'_gy'];ro[s]=C[k+'_r']
def rd(p):return cv2.imread(p,cv2.IMREAD_UNCHANGED).astype(np.float32)/255
def put(x,y,w,h,im,a=None,n=None,r=.85):
    x+=3072;y+=1024;s=np.s_[y:y+h,x:x+w];rgb[s]=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
    if a is not None:al[s]=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
    if n is not None:n=cv2.resize(n,(w,h),interpolation=cv2.INTER_AREA);nz=np.maximum(n[...,2],.25);nx[s]=n[...,0]/nz;ny[s]=n[...,1]/nz
    ro[s]=cv2.resize(r,(w,h),interpolation=cv2.INTER_AREA) if hasattr(r,'shape') else r
def acg(n,crop=1.):
    d=ACG+n+'/'+n+'_1K-JPG_';g=lambda k:rd(d+k+'.jpg');c=g('Color')[...,::-1];nn=g('NormalGL')[...,::-1][...,:3]*2-1;r=g('Roughness');r=r if r.ndim==2 else r[...,0]
    q=int(c.shape[0]*crop);return c[:q,:q],nn[:q,:q],r[:q,:q]
def grey(c,mean=.80,con=1.,sat=.25):
    L=c.mean(2,keepdims=True);m=L.mean();g=mean*(1+(L/m-1)*con);t=c/np.maximum(L,1e-3);t=1+(t/t.mean((0,1))-1)*sat;return np.clip(g*t,0,1).astype(np.float32)
# 손
im=lin(rd(TEX+'skin_young_asian_male.jpg')[...,::-1]).astype(np.float32);u0,u1,v0,v1=.355,.770,0,.2075;c=im[int((1-v1)*2048):,int(u0*2048):int(u1*2048)];m=np.median(c[c.shape[0]//3:c.shape[0]//2,c.shape[1]//3:],(0,1))
MEAN=np.array([.50,.335,.235]);c=c*(MEAN/m)**.8*np.array([.84,.755,.67]);H,W_=c.shape[:2];L=c.mean(2);cav=L-cv2.GaussianBlur(L,(0,0),12);rng=np.random.default_rng(3);n=cv2.resize(rng.random((9,18),dtype=np.float32),(W_,H),interpolation=cv2.INTER_CUBIC)*.6+cv2.resize(rng.random((50,100),dtype=np.float32),(W_,H),interpolation=cv2.INTER_CUBIC)*.4
_y=np.array([.30,.55,.15]);l0=np.maximum(c@_y,1e-4)[...,None];hue=np.array([1.42,.88,.60]);hue/=hue@_y;c=l0*(hue*.80+c/l0*.20)*.94  # 붉고 푸른 얼룩을 걷어낸다
d=np.clip((n-.50)*3.2,0,1)*.28+np.clip(-cav*9,0,.5);d=np.clip(d,0,.75)[...,None];c=c*(1-d)+np.array([.085,.06,.04])*d
hh=cv2.resize(cav,(512,256),interpolation=cv2.INTER_AREA)*7;N3=np.dstack([-cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=3)/8*4,cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=3)/8*4,np.ones_like(hh)])
put(0,0,512,256,srgb(c).astype(np.float32),n=N3,r=.62)
HANDUV=(u0,u1,v0,v1)
b=rd(TEX+'outfit_shoes02.jpg')[...,:3][...,::-1];hb=cv2.resize(b.mean(2),(256,256),interpolation=cv2.INTER_AREA)*1.6;bm=b.mean(2)>.06;b=np.where(bm[...,None],b,b[bm].mean(0));put(512,0,256,256,grey(b,.62,.95,.2),n=np.dstack([-cv2.Sobel(hb,cv2.CV_32F,1,0,ksize=3)/8*3,cv2.Sobel(hb,cv2.CV_32F,0,1,ksize=3)/8*3,np.ones_like(hb)]),r=.58)
def hair(f,x,y,con=.9):
    i=cv2.imread(TEX+f,cv2.IMREAD_UNCHANGED).astype(np.float32)/255;c,a=i[...,:3][...,::-1],i[...,3];c=c.copy();w=a[...,None];bl=cv2.GaussianBlur(c*w,(0,0),30)/(cv2.GaussianBlur(a,(0,0),30)[...,None]+1e-3);c=c*w+bl*(1-w);L=c.mean(2);m=(L*a).sum()/a.sum();g=np.clip(.62*(1+(L/m-1)*con),.05,1);hh=cv2.resize(g,(256,256),interpolation=cv2.INTER_AREA)
    put(x,y,256,256,np.dstack([g]*3),a=a,n=np.dstack([-cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=3)/8*2.6,cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=3)/8*2.6,np.ones_like(hh)]),r=.80)
hair('hair_short04.png',768,0);hair('hair_rehmanpolanski_hair_bun_brown.png',0,256,.7);hair('hair_toigo_blunt_bob_with_bangs.png',256,256,.55)
c,n,r=acg('Wood027',.6);put(512,256,256,256,grey(c,.76,1.05,.4),n=n*[1.4,1.4,1],r=np.clip(r*.9+.15,.5,1))
c,n,r=acg('Metal038');put(768,256,256,256,grey(c,.70,1.2,.2),n=n,r=np.clip(r*1.0+.12,.2,.8))
c,n,r=acg('Leather033A',.5);put(0,512,256,256,grey(c,.70,.42,.08),n=n*[1.3,1.3,1],r=np.clip(r,.35,.9))
c,n,r=acg('Fabric061',.9);put(256,512,256,256,grey(c,.80,.75,.1),n=n*[1.0,1.0,1],r=np.clip(r+.1,.7,1))
# 철모: 거친 도료에 긁힘과 때
c,n,r=acg('Concrete034');rng=np.random.default_rng(8);sc=np.zeros((512,512),np.float32)
for _ in range(70):
    p=rng.random(2)*512;a=rng.random()*6.28;L_=rng.random()**2*60+4;cv2.line(sc,tuple(int(t) for t in p),(int(p[0]+np.cos(a)*L_),int(p[1]+np.sin(a)*L_)),float(rng.random()),1,cv2.LINE_AA)
g=grey(cv2.resize(c,(512,512),interpolation=cv2.INTER_AREA),.78,.55,.1);spk=cv2.resize(rng.random((256,256),dtype=np.float32),(512,512));g*=(.88+.24*spk)[...,None];big=cv2.resize(rng.random((6,6),dtype=np.float32),(512,512),interpolation=cv2.INTER_CUBIC);g*=(.92+.16*big)[...,None];g=g*(1-.45*sc[...,None])+.45*sc[...,None]*.95
hh=cv2.resize(spk,(256,256))*.35;put(512,512,256,256,np.clip(g,0,1),n=np.dstack([-cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=3)/8*2,cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=3)/8*2,np.ones((256,256),np.float32)]),r=np.clip(.72-.25*cv2.resize(sc,(256,256)),0,1))
# 위장망을 씌운 철모
d=ACG+'Net001A/Net001A_1K-JPG_';nc=rd(d+'Color.jpg')[...,::-1];nn=rd(d+'NormalGL.jpg')[...,::-1]*2-1;no=rd(d+'Opacity.jpg');no=no if no.ndim==2 else no[...,0];q=768;nc,nn,no=[cv2.resize(t[:q,:q],(512,512),interpolation=cv2.INTER_AREA) for t in(nc,nn,no)]
sh=cv2.GaussianBlur(np.roll(no,6,0),(0,0),4)[...,None];im=g*.66*(1-.45*sh);im=im*(1-no[...,None])+grey(nc,.86,1.,.3)*no[...,None];put(768,512,256,256,np.clip(im,0,1).astype(np.float32),n=nn*no[...,None]*[1,1,1]+np.array([0,0,1])*(1-no[...,None]),r=.86)
# 털
rng=np.random.default_rng(4);f=np.full((512,512),.45,np.float32)
for _ in range(9000):
    p=rng.random(2)*540-14;a=1.57+rng.normal(0,.55);L_=rng.random()*20+8;cv2.line(f,(int(p[0]),int(p[1])),(int(p[0]+np.cos(a)*L_),int(p[1]+np.sin(a)*L_)),float(.35+rng.random()*.6),1,cv2.LINE_AA)
hh=cv2.resize(f,(256,256),interpolation=cv2.INTER_AREA);put(0,768,256,256,np.dstack([f]*3),n=np.dstack([-cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=3)/8*5,cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=3)/8*5,np.ones_like(hh)]),r=.95)
put(256,768,256,256,np.full((8,8,3),.8,np.float32),r=.8)
# 담요(굵은 모직)와 짚
c,n,r=acg('Fabric061',.6);cc=cv2.GaussianBlur(c,(0,0),2.5);put(512,768,256,256,grey(cc,.78,1.8,.1),n=cv2.GaussianBlur(n,(0,0),1.6)*[2,2,1],r=.95)
rng=np.random.default_rng(6);f=np.full((512,512),.4,np.float32)
for _ in range(2600):
    p=rng.random(2)*600-44;L_=rng.random()*160+60;a=rng.normal(1.57,.07);cv2.line(f,(int(p[0]),int(p[1])),(int(p[0]+np.cos(a)*L_),int(p[1]+np.sin(a)*L_)),float(.35+rng.random()*.62),int(rng.integers(2,5)),cv2.LINE_AA)
hh=cv2.resize(f,(256,256),interpolation=cv2.INTER_AREA);put(768,768,256,256,np.dstack([f]*3),n=np.dstack([-cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=3)/8*4,cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=3)/8*4,np.ones_like(hh)]),r=.92)
from PIL import Image
o=np.dstack([np.clip(rgb,0,1),np.clip(al,0,1)]);o=(o*255+.5).astype(np.uint8);Image.fromarray(o,'RGBA').save('work/body.webp',quality=84,method=6,alpha_quality=60);Image.fromarray(o[...,:3]).save('work/body.png')
Image.fromarray(o,'RGBA').save('work/body_a.png')
q=lambda a:a
nm=np.dstack([np.clip(q(nx)*.5/1.0+.5,0,1),np.clip(q(ny)*.5+.5,0,1),q(ro)]);Image.fromarray((nm*255+.5).astype(np.uint8)).save('work/bodyn.jpg',quality=80,subsampling=0)
import os;print(os.path.getsize('work/body.webp'),os.path.getsize('work/bodyn.jpg'))
cv2.imwrite('/home/claude/k625/shots/s1.jpg',cv2.resize(o[1024:,3072:,:3][...,::-1],(1000,1000)))
