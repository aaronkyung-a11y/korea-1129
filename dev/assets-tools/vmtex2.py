"""v1.1 1인칭 총의 쇠와 나무: 인산염 피막의 알갱이, 긁힌 금, 기름 묻은 손자국, 닳은 자리"""
from vmtex import *
N=1024;rg=np.random.default_rng(3)
def pn(n,f,o,sd,a=.55):# 이어지는 잡음
    r_=np.random.default_rng(sd);t=np.zeros((n,n),np.float32);w=1;s=0
    for i in range(o):
        k=min(n,f*2**i);g=r_.random((k,k),dtype=np.float32);g=np.pad(g,2,mode='wrap');q=cv2.resize(g,None,fx=n/k,fy=n/k,interpolation=cv2.INTER_CUBIC);m=int(round(2*n/k));t+=w*q[m:m+n,m:m+n];s+=w;w*=a
    t/=s;return (t-t.mean())/t.std()
def blur(a,s):p=int(s*4+2);return cv2.GaussianBlur(np.pad(a,p,mode='wrap'),(0,0),s)[p:-p,p:-p]
def scr(n,k,lm,seed,w=1.):
    g=np.random.default_rng(seed);m=np.zeros((n*3,n*3),np.float32)
    for _ in range(k):
        x,y=g.random(2)*n;a=g.normal(0,.5) if g.random()<.7 else g.random()*3.14;L=g.random()**2.2*lm+6;b=g.normal(0,.12);p=[(x+n,y+n)]
        for i in range(8):p.append((p[-1][0]+np.cos(a)*L/8,p[-1][1]+np.sin(a)*L/8));a+=b/8
        q=np.zeros_like(m[:1,:1]);v=float(g.random()**1.5*.85+.15)
        P_=(np.array(p)*8).astype(np.int32);cv2.polylines(m,[P_.reshape(-1,1,2)],False,v,1 if g.random()<.86 else 2,cv2.LINE_AA,3)
    o=np.zeros((n,n),np.float32)
    for i in range(3):
        for j in range(3):o=np.maximum(o,m[i*n:(i+1)*n,j*n:(j+1)*n])
    return o
gr=rg.standard_normal((N,N)).astype(np.float32);gr=blur(gr,.9);gr/=gr.std();g2=blur(rg.standard_normal((N,N)).astype(np.float32),2.4);g2/=g2.std()
sc=np.maximum(scr(N,230,300,5),scr(N,900,46,6)*.6);dg=np.zeros((N,N),np.float32)
for _ in range(90):
    x,y=rg.integers(0,N,2);cv2.circle(dg,(int(x),int(y)),int(rg.integers(1,4)),float(rg.random()),-1,cv2.LINE_AA)
h=gr*.050+g2*.045-sc*.55-blur(dg,1.2)*.5
gx=-(np.roll(h,-1,1)-np.roll(h,1,1))*.5;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5
sm=pn(N,4,5,11);oil=np.clip(pn(N,3,3,12)-.6,0,1.5);ro=np.clip(.58+.055*sm+.03*g2-.13*oil-.18*sc,.24,.85)
Image.fromarray((np.clip(np.dstack([gx*1.5+.5,gy*1.5+.5,ro]),0,1)*255+.5).astype(np.uint8)).save(O+'vmetn.jpg',quality=82,subsampling=0)
b=pn(512,5,6,21,.62);s2=scr(512,170,130,22);gm=pn(512,9,5,23)
Image.fromarray((np.clip(np.dstack([b*.17+.5,s2,gm*.17+.5]),0,1)*255+.5).astype(np.uint8)).save(O+'vwear.webp',quality=82,method=6)
c,n,r=acg('Wood027',.75);c,n,r=[seamless(x) for x in(c,n,r)];up=lambda a:cv2.resize(a.astype(np.float32),(1024,1024),interpolation=cv2.INTER_LANCZOS4)
L=up(c).mean(2);L/=L.mean();det=L/cv2.GaussianBlur(L,(0,0),30);fig=blur(pn(1024,3,4,31),6);yy=np.arange(1024)[:,None]/1024
band=np.sin((yy*7+fig*.30)*2*np.pi)*.5+.5;w=.62*np.clip(det,.3,1.7)**1.25*(.80+.30*band)*(1+.05*fig)
col=np.dstack([w*1.03,w*(.985-.03*band),w*(.93-.08*band)]);save('vwood',np.clip(col,0,1),86)
saven('vwoodn',up(n),np.clip(.40+.26*up(r)+.05*pn(1024,4,4,33)+.10*(1-np.clip(det,0,1.3)),.28,.85),1.25,82)
for f in('vmetn.jpg','vwear.webp','vwood.webp','vwoodn.jpg'):print(f,os.path.getsize(O+f))
i=[cv2.resize(cv2.imread(O+f),(600,600)) for f in('vmetn.jpg','vwear.webp','vwood.webp')];cv2.imwrite('/home/claude/k625/shots/s1.jpg',np.hstack(i))
