import numpy as np,cv2
from ras import *;from pk import A
Z=np.load('work/wear.npz');N=1024;TEX=A+'textures/'
uv=Z['cl_uv'];px=np.c_[uv[:,0],1-uv[:,1]]*N;tri=Z['cl_tri'];ID,ys,xs,l=raster(px,tri,N,N);mask=ID>=0
DR=np.load('work/drape.npz')
P=interp(ID,ys,xs,l,tri,Z['cl_m']);NN=interp(ID,ys,xs,l,tri,Z['cln_m']);part=Z['cl_part'][tri[ID[ys,xs]][:,0]]
x,y,z=P.T;ax=abs(x);wa=interp(ID,ys,xs,l,tri,Z['cl_w'][:,[5,6,8,9]].sum(1,keepdims=True))[:,0];arm=(part==0)&(wa>.5)
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def fbm2(n,f,o=5,seed=0,ay=1):
    r=np.random.default_rng(seed);s=np.zeros((n,n),np.float32);a=1;t=0
    for i in range(o):
        k=min(n,int(f*2**i));s+=a*cv2.resize(r.random((max(2,int(k*ay)+1),k+1),dtype=np.float32),(n,n),interpolation=cv2.INTER_CUBIC);t+=a;a*=.5
    return s/t
# 원래 주름(법선 → 높이)
nm=cv2.imread(TEX+'outfit_male_casualsuit03_normal.jpg')[...,::-1].astype(np.float32)/255*2-1;nm=cv2.resize(nm,(N,N),interpolation=cv2.INTER_AREA);nm[~mask]=[0,0,1]
gx,gy=-nm[...,0]/np.maximum(nm[...,2],.2),nm[...,1]/np.maximum(nm[...,2],.2)
fy_,fx_=np.meshgrid(np.fft.fftfreq(N),np.fft.fftfreq(N),indexing='ij');den=(2*np.pi)**2*(fx_**2+fy_**2);den[0,0]=1
Hf=(-1j*2*np.pi*(fx_*np.fft.fft2(gx)+fy_*np.fft.fft2(gy)))/den;fold=np.real(np.fft.ifft2(Hf)).astype(np.float32)
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def put(v,fill=0.):
    a=np.full((N,N),fill,np.float32);a[ys,xs]=v;return a
jean=cv2.resize(cv2.imread(TEX+'outfit_male_casualsuit03.jpg').astype(np.float32).mean(2)/255,(N,N),interpolation=cv2.INTER_AREA)
n1,n2,n3=[fbm2(N,f,o,s)[ys,xs] for f,o,s in((5,5,1),(28,4,2),(220,2,3))]
def rrect(px_,py_,w,h,r=.006):
    q=np.c_[abs(px_)-w/2+r,abs(py_)-h/2+r];return np.hypot(*np.maximum(q,0).T)+np.minimum(q.max(1),0)-r
def tile(kind):
    """높이(미터 단위 비슷하게)와 밝기, 거칠기"""
    H=np.zeros(len(P),np.float32);Al=np.ones((len(P),3),np.float32)
    fd=fold[ys,xs]
    front=z>.0;body=(part==0)&~arm
    stitch=np.zeros(len(P))
    def seam(d,w=.0016,dep=.0010):# d: 선까지 거리
        nonlocal H,stitch
        H-=dep*np.exp(-(d/w)**2);stitch=np.maximum(stitch,np.exp(-(d/(w*.9))**2))
    def edge(sd,h=.0016,w=.0022):# 덧댄 천: sd<0 안쪽
        nonlocal H,Al
        H+=h*ss(w,-w,sd);k=np.exp(-((sd-.002)/.004)**2);Al*=(1-(.12 if kind=='hanbok' else .13)*k)[:,None];s2=np.exp(-((sd+.006)/.0011)**2);H-=.0005*s2;Al*=(1-.10*s2)[:,None]
    if kind in('field','coat'):
        if kind=='field':
            for s in(1,-1):
                m=body&front;d=np.where(m,rrect(x-s*.083,y-1.262,.112,.135),9);edge(d)
                fl=np.where(m,np.maximum(rrect(x-s*.083,y-1.318,.118,.046),(1.318-.023-y)+.0-(.012-abs(x-s*.083)*.35)),9);edge(fl,.0018)
                bt=np.where(m,np.hypot(x-s*.083,y-1.301),9);H+=.0016*ss(.0062,.0048,bt);Al*=(1-.5*np.exp(-((bt-.0062)/.0016)**2))[:,None]
                # 허벅지 주머니
                m2=(part==1)&(x*s>0)&(ax>.10);d=np.where(m2,rrect(z+.0,y-.655,.15,.17),9);edge(d,.0018);d=np.where(m2,rrect(z+.0,y-.735,.158,.05),9);edge(d,.0018)
        m=body&front;d=np.where(m,abs(x-.012),9);edge(np.where(m,abs(x)-.016,9),.0011,.0016)
        for i in range(6):
            bt=np.where(m,np.hypot(x,y-(1.395-i*.088)),9);H+=.0016*ss(.0062,.0048,bt);Al*=(1-.5*np.exp(-((bt-.0062)/.0016)**2))[:,None]
        seam(np.where((part==0)&(ax>.10)&(ax<.24)&(y>1.25),abs(ax-.172-.02*(1.40-y)),9));seam(np.where(arm,abs(y-.945),9))
        seam(np.where((part==1)&(ax>.02),np.minimum(abs(ax-.092-.075),9)*np.where(abs(z)<.03,1,9),9))
    if kind=='quilt':
        # 세로 누빔: 몸통은 x, 팔다리는 둘레 각도
        axx=np.where(arm,np.sign(x)*.19,np.where(part==1,np.sign(x)*.095,0));a=np.arctan2(x-axx,z+.0);r=np.where(arm,.052,np.where(part==1,.080,.15));sp=.036
        u=a*r/sp;f=abs(u-np.round(u));puff=np.sqrt(np.clip(1-(1-2*f)**2,0,1));H+=.0062*puff*(.75+.5*n1)+.0016*(fbm2(N,60,3,9)[ys,xs]-.5)*puff;stitch=.55*np.exp(-(f/.045)**2);Al*=(1-.13*np.exp(-(f/.10)**2))[:,None]
        m=body&front;edge(np.where(m,abs(x-.02)-.018,9),.002,.002)
        for i in range(5):bt=np.where(m,np.hypot(x-.02,y-(1.385-i*.10)),9);H+=.002*ss(.008,.006,bt);Al*=(1-.55*np.exp(-((bt-.008)/.002)**2))[:,None]
    if kind=='hanbok':
        m=body&front;# 깃: 오른쪽 목에서 왼쪽 겨드랑이로
        t=np.clip((1.455-y)/.26,0,1);cx=-.052+t*.135;d=np.where(m&(y>1.17),abs((x-cx)*.88)-.017,9);edge(d,.0022);d2=np.where(m&(y>1.17)&(x>0),0,9)
        cx2=.052-t*.10;d=np.where(m&(y>1.30),abs((x-cx2)*.9)-.015,9);edge(d,.0012)
        for dx,ln,sl in((.055,.30,.05),(.085,.24,-.04)):d=np.where(m&(y<1.215)&(y>1.215-ln),abs(x-dx-(1.215-y)*sl)-.013,9);edge(d,.0024)
        kn=np.where(m,rrect(x-.068,y-1.205,.05,.026,.01),9);edge(kn,.004)
        seam(np.where((part==0)&(ax>.10)&(ax<.26)&(y>1.2),abs(ax-.18),9),.0014,.0006)
    # 천의 결과 구김
    H+=.0009*(n2-.5)+.00035*(n3-.5)
    h=put(H);h_,_=dilate(h,mask,8);sc=N*.62 # 픽셀/미터 어림
    gxH=cv2.Sobel(h_,cv2.CV_32F,1,0,ksize=3)/8*sc*1.6;gyH=cv2.Sobel(h_,cv2.CV_32F,0,1,ksize=3)/8*sc*1.6
    amp=1.;kd='field' if kind=='coat' else kind;dgx,dgy,dh=[dilate(DR[kd+'_'+q].astype(np.float32),mask,8)[0] for q in('gx','gy','h')]
    # 팔꿈치·무릎·사타구니에 접힌 주름을 더한다
    wr=np.zeros(len(P));ph=(n1-.5)*7
    for cy,cx_,w,m in((1.14,0,.075,arm),(.50,0,.085,part==1),(1.0,0,.05,body),(.12,0,.05,part==1)):
        u=(y-cy)+z*.55*np.where(part==1,-1,1)+x*.25;ridge=np.sin(u*92+ph*4.2+n2*5)+.6*np.sin(u*151-ph*3.1+n1*6);wr+=m*np.exp(-((y-cy)/w)**2)*ridge*np.clip(n2*2.2-.75,0,1)*.7
    wr2=put(wr*.0);wr2,_=dilate(wr2,mask,8);gxW=cv2.Sobel(wr2,cv2.CV_32F,1,0,ksize=3)/8*sc*1.6;gyW=cv2.Sobel(wr2,cv2.CV_32F,0,1,ksize=3)/8*sc*1.6
    sF={'field':1.85,'quilt':1.6,'hanbok':1.45}[kind];GX=dgx*sF+gxH;GY=dgy*sF+gyH
    # 밝기: 접힌 골은 어둡게, 등성이는 밝게
    cav=dh-bl(dh,9);cav=np.clip(cav/(cav[mask].std()*2.2),-1.8,1.);c2=wr2-bl(wr2,6);c2=np.clip(c2/.0009,-1,1)
    base=.80+.10*(n1-.5)+.10*(n2-.5)+.07*(n3-.5);A_=base[:,None]*Al;cw=dh-bl(dh,30);cw=np.clip(cw/(cw[mask].std()*2.2),-1.6,1.);A_*=(1+np.where(cav[ys,xs]<0,.13,.07)*cav[ys,xs]+np.where(cw[ys,xs]<0,.028,.02)*cw[ys,xs])[:,None];A_*=(1-.16*stitch)[:,None]
    j=jean[ys,xs];hj=j-bl(jean,16)[ys,xs]
    if kind=='field':A_*=(1+np.where(part==1,.25*hj,0))[:,None]
    # 해짐과 때
    wear=np.zeros(len(P));wear+=.10*(part==1)*np.exp(-((y-.49)/.07)**2)*(z>0)+.08*arm*np.exp(-((y-1.14)/.05)**2)*(z<0);A_*=(1+wear*(.6+n2))[:,None]
    dirt=np.zeros(len(P));dirt+=(part==1)*ss(.42,.05,y)*.85+.5*(part==1)*np.exp(-((y-.48)/.09)**2)*(z>-.02)+.30*arm*ss(1.0,.88,y)+.25*body*ss(1.05,.88,y)
    dirt=np.clip(dirt*ss(.30,.72,n1*.6+n2*.4+.12),0,1)*{'field':.40,'coat':.35,'quilt':.45,'hanbok':.36}[kind];mud=np.array([.62,.50,.36])*(.78+.4*n3[:,None]);A_=A_*(1-dirt[:,None])+mud*dirt[:,None]*A_.mean()*1.02
    sweat=.16*body*np.exp(-(((ax-.15)/.05)**2+((y-1.24)/.07)**2))+.10*body*(z<0)*np.exp(-((ax/.06)**2+((y-1.3)/.12)**2));A_*=(1-sweat*(kind!='quilt'))[:,None]
    A_[(NN[:,1]<-.75)&(part==0)&(y<1.0)]*=.6
    im=np.zeros((N,N,3),np.float32);im[ys,xs]=np.clip(A_,0.02,1.25);im,_=dilate(im,mask,14);im[im.sum(2)==0]=.7
    ro=put(np.clip(.90-.10*dirt+.04*(n3-.5)-.05*stitch,.5,1),.9);ro,_=dilate(ro,mask,14)
    for g in(GX,GY):g[~mask]=0
    return im,GX,GY,ro
R={}
for k in('field','quilt','hanbok'):R[k]=tile(k);print(k,R[k][0][mask].mean(0),abs(R[k][1]).mean())
np.savez('work/cloth.npz',**{f'{k}_{n}':v for k in R for n,v in zip(('rgb','gx','gy','r'),R[k])})
prev=[]
for k in R:
    im,a,b,_=R[k];n=np.dstack([-a,b,np.ones_like(a)]);n/=np.linalg.norm(n,axis=2,keepdims=True);prev.append(np.vstack([np.clip(im,0,1)**(1/1.0),n*.5+.5]))
cv2.imwrite('/home/claude/k625/shots/s1.jpg',cv2.resize((np.hstack(prev)[...,::-1]*255).astype(np.uint8),(1800,1200),interpolation=cv2.INTER_AREA))
