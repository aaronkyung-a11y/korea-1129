from mh import *;import numpy as np,cv2,sys
from ras import *;from scipy.spatial import cKDTree
import parts as Pt
Z=np.load('work/heads.npz');TS=512;SS=2;N=TS*SS
uv=Z['uv'];tri=Z['tri'];hk=Z['hk'];hv,hu=Z['hv'],Z['hu'];TEX=A+'textures/'
px=uv*N
ID,ys,xs,l=raster(px,tri,N,N)
src=interp(ID,ys,xs,l,tri,UV[hu]);kind=hk[tri[ID[ys,xs]][:,0]]
def lin(a):return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def srgb(a):a=np.clip(a,0,1);return np.where(a<=.0031308,a*12.92,1.055*a**(1/2.4)-.055)
def sample(im,u):# im float32 h,w,c ; u: uv(아래가 0)
    h,w=im.shape[:2];n=len(u);W_=2048;H_=(n+W_-1)//W_;mx=np.zeros(W_*H_,np.float32);my=mx.copy();mx[:n]=u[:,0]*w-.5;my[:n]=(1-u[:,1])*h-.5
    r=cv2.remap(im,mx.reshape(H_,W_),my.reshape(H_,W_),cv2.INTER_LANCZOS4);return r.reshape(H_*W_,-1)[:n]
def load(n):return lin(cv2.imread(TEX+n,cv2.IMREAD_UNCHANGED)[...,:3][...,::-1].astype(np.float32)/255).astype(np.float32)
MH='/home/claude/assets/mh2/x_makehuman_system_assets_cc0/skins/';PNG={'young_asian_male': 'young_lightskinned_male_diffuse3', 'middleage_asian_male': 'middleage_lightskinned_male_diffuse2', 'old_asian_male': 'old_lightskinned_male_diffuse2', 'young_caucasian_male': 'young_lightskinned_male_diffuse', 'middleage_caucasian_male': 'middleage_lightskinned_male_diffuse', 'young_african_male': 'young_darkskinned_male_diffuse', 'young_asian_female': 'young_lightskinned_female_diffuse3', 'middleage_asian_female': 'middleage_lightskinned_female_diffuse2', 'old_asian_female': 'old_lightskinned_female_diffuse2'}
_c={}
def L(n):
    if n not in _c:
        k=n[5:-4];_c[n]=lin(cv2.imread(MH+k+'/'+PNG[k]+'.png')[...,:3][...,::-1].astype(np.float32)/255).astype(np.float32) if k in PNG else load(n)
    return _c[n]
rng=np.random.default_rng(5)
def fbm2(n,f,o=5,seed=0):
    r=np.random.default_rng(seed);s=np.zeros((n,n),np.float32);a=1;t=0
    for i in range(o):
        k=min(n,int(f*2**i));s+=a*cv2.resize(r.random((k+1,k+1),dtype=np.float32),(n,n),interpolation=cv2.INTER_CUBIC);t+=a;a*=.5
    return s/t
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
# 머리마다: 피부 섞기, 눈썹, 눈썹 세기, 수염, 때, 색조, 머리색, 눈
SP=dict(
 kr_a=dict(s={'young_asian_male':1},brow='001',bk=1.05,beard=.06,dirt=.30,tone=[1.02,1.0,.98],seed=1),
 kr_b=dict(s={'young_asian_male':1},brow='007',bk=1.1,beard=.08,dirt=.35,tone=[1.05,1.02,.99],seed=2),
 kr_c=dict(s={'middleage_asian_male':.35,'young_asian_male':.65},brow='008',bk=1.1,beard=.26,dirt=.45,tone=[.90,.85,.80],seed=3),
 kr_d=dict(s={'young_asian_male':1},brow='009',bk=1.05,beard=0,dirt=.20,tone=[1.10,1.08,1.06],seed=4),
 kr_e=dict(s={'middleage_asian_male':.55,'young_asian_male':.45},brow='008',bk=1.15,beard=.42,dirt=.5,tone=[.90,.86,.82],seed=5,scar=1),
 kr_f=dict(s={'young_asian_male':1},brow='012',bk=1.05,beard=.12,dirt=.12,tone=[1.04,1.02,1.0],seed=6),
 kr_g=dict(s={'middleage_asian_male':.8,'old_asian_male':.2},brow='010',bk=1.0,beard=.42,dirt=.4,tone=[.84,.81,.78],seed=7,grey=.08),
 kr_h=dict(s={'young_asian_male':.8,'middleage_asian_male':.2},brow='012',bk=1.1,beard=.16,dirt=.5,tone=[.92,.87,.82],seed=8),
 us_a=dict(s={'young_caucasian_male':1},brow='001',bk=.85,beard=.18,dirt=.35,tone=[1.0,.95,.93],seed=9,hair=[.10,.055,.028],eye='blue',freck=.4),
 us_b=dict(s={'middleage_caucasian_male':.6,'young_caucasian_male':.4},brow='008',bk=.9,beard=.5,dirt=.45,tone=[.94,.87,.84],seed=10,hair=[.055,.032,.02],eye='brown'),
 us_c=dict(s={'young_african_male':1},brow='007',bk=.95,beard=.2,dirt=.05,tone=[1.38,1.38,1.40],seed=11),
 kr_w=dict(s={'young_asian_female':1},brow='009',bk=.85,beard=0,dirt=.06,tone=[1.04,1.01,.99],seed=12,lip=.6),
 kr_x=dict(s={'middleage_asian_female':.8,'young_asian_female':.2},brow='005',bk=.85,beard=0,dirt=.12,tone=[.92,.88,.85],seed=13,lip=.6),
 kr_o=dict(s={'old_asian_male':1},brow='010',bk=.75,beard=.3,dirt=.12,tone=[.84,.87,.88],seed=14,grey=.85),
 kr_p=dict(s={'old_asian_female':1},brow='004',bk=.6,beard=0,dirt=.08,tone=[.96,.94,.92],seed=15,grey=.75,lip=.5),
 kr_k=dict(s={'young_asian_female':1},brow='009',bk=.8,beard=0,dirt=.18,tone=[1.06,1.02,.99],seed=16,lip=.6),
)
MENF=('kr_a','kr_b','kr_c','kr_d','kr_e','kr_f','kr_g','kr_h','us_a','us_b','us_c')
AGE={'kr_c':.10,'kr_e':.28,'kr_g':.48,'kr_h':.06,'us_b':.32,'kr_o':1.0,'kr_p':.9,'kr_x':.45,'kr_a':.05,'kr_f':.05,'us_a':.08}
RUG=dict(kr_a=.10,kr_b=.15,kr_c=.35,kr_d=.05,kr_e=.55,kr_f=.12,kr_g=.8,kr_h=.25,us_a=.3,us_b=.6,us_c=.2,kr_w=.0,kr_x=.5,kr_o=1.,kr_p=.9,kr_k=.0) # 살결이 거친 정도
MEAN=np.array([.50,.335,.235]) # 목표 평균(선형) 황인종 볼 색
def pts(prox,nme,tex,k=60000,seed=0):
    """장식 메시(눈썹·속눈썹) 표면에서 점을 뽑아 위치와 투명도를 얻는다"""
    r=np.load(f'work/raw_{nme}.npz');q=proxy(prox,r['v']);p=(q['p']-r['jh'])*r['hs']+Pt.BWd[Pt.BI['head']]
    t=q['t'];a=np.linalg.norm(np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),axis=1);g=np.random.default_rng(seed);i=g.choice(len(t),k,p=a/a.sum());b=g.random((k,2));f=b.sum(1)>1;b[f]=1-b[f];w=np.c_[1-b.sum(1),b]
    P=(p[t[i]]*w[...,None]).sum(1);U=(q['uv'][q['tu'][i]]*w[...,None]).sum(1);im=cv2.imread(TEX+tex,cv2.IMREAD_UNCHANGED)[...,3:].astype(np.float32)/255
    return P,sample(np.dstack([im]),U)[:,0]
# ── v1.0: 점 하나하나가 텍셀만 한 수염과 털, 결이 선 머리카락, 한 올씩 그린 눈썹 ──
def grain(seed,b=.75):
    g=np.random.default_rng(seed).random((N,N),dtype=np.float32);g=cv2.GaussianBlur(g,(0,0),b);g=(g-g.mean())/g.std();return g
def streak(seed,fx=2.2,fy=26):
    g=np.random.default_rng(seed).random((int(N/fy)+2,int(N/fx)+2),dtype=np.float32);g=cv2.resize(g,(N,N),interpolation=cv2.INTER_CUBIC);h=np.random.default_rng(seed+1).random((int(N/fy*2)+2,int(N/fx/2)+2),dtype=np.float32);g=g*.6+cv2.resize(h,(N,N),interpolation=cv2.INTER_CUBIC)*.4;return (g-g.mean())/g.std()
_P=interp(ID,ys,xs,l,tri,Z['kr_a']);_J=Pt.BWd[Pt.BI['head']];_x,_y,_z=abs(_P[:,0]),_P[:,1]-_J[1],_P[:,2]-_J[2]
LIPU=0
for n_ in('young_asian_male','middleage_asian_male','young_asian_female','middleage_asian_female','young_caucasian_male'):
    c_=sample(L(f'skin_{n_}_bare.jpg'),src);g_=c_[:,0]/(c_[:,1]+1e-3);LIPU=LIPU+g_/np.median(g_[(kind==0)&(_x>.03)&(_x<.06)&(_y>-.01)&(_y<.03)&(_z>.05)])/5
_mz=(kind==0)&(_x<.036)&(_y>-.034)&(_y<.012)&(_z>.07);_ms=(kind==0)*(_z>.07)*ss(.009,.001,_y)*ss(-.038,-.030,_y)*ss(.038,.029,_x)
# 입술 자리는 사진의 빛깔이 아니라 모양에서 얻는다: 입술 두께를 바꿀 때 움직이는 점들이 곧 입술이다
def moved(n):
    s,c,q=TM_['targets'][n];d=np.zeros((len(P0),3));d[TA['idx'][s:s+c]]=TA['d'][s:s+c]*q;m=np.linalg.norm(d,axis=1);return m/m.max()
_lv=np.maximum(moved('mouth/mouth-upperlip-volume-incr'),1.15*moved('mouth/mouth-lowerlip-volume-incr'));LIPG=interp(ID,ys,xs,l,tri,_lv[hv][:,None])[:,0]
_in=np.clip(interp(ID,ys,xs,l,tri,Z['kr_a'])[:,2],0,9);LIPH=np.clip(ss(1.04,1.20,LIPU),0,1)*_ms;LIPU=ss(.30,.60,LIPG)*(kind==0)
_zp=interp(ID,ys,xs,l,tri,Z['kr_a']);_ma=(kind==0)*(_zp[:,2]>.100)*(np.abs(_zp[:,0])<.024);_md=np.abs(_zp[:,1]-1.5507);LIPU=np.maximum(LIPU,_ma*ss(.0052,.0036,_md)*ss(.0195,.0155,np.abs(_zp[:,0])));SEAM=_ma*ss(.0013,.0004,_md)*ss(.0225,.0195,np.abs(_zp[:,0]))
Wr=np.load('work/wear.npz')
def hairshell(st):
    p,n_,t=Wr[f'hr_{st}_p'],Wr[f'hrn_{st}_p'],Wr[f'hr_{st}_tri'];a=np.linalg.norm(np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),axis=1);g=np.random.default_rng(3);i=g.choice(len(t),90000,p=a/a.sum());b=g.random((90000,2));f=b.sum(1)>1;b[f]=1-b[f];w=np.c_[1-b.sum(1),b][...,None]
    im=cv2.imread(TEX+dict(short='hair_short04',bun='hair_rehmanpolanski_hair_bun_brown',bob='hair_toigo_blunt_bob_with_bangs')[st]+'.png',cv2.IMREAD_UNCHANGED)[...,3:].astype(np.float32)/255;a_=sample(np.dstack([im]),(Wr[f'hr_{st}_uv'][t[i]]*w).sum(1))[:,0]>.45;print(st,round(a_.mean(),2))
    return cKDTree((p[t[i]]*w).sum(1)[a_]),(n_[t[i]]*w).sum(1)[a_]
_hs={}
def hairmask(P,st):
    if st not in _hs:_hs[st]=hairshell(st)
    T_,n_=_hs[st];d,i=T_.query(P);o=((P-T_.data[i])*n_[i]).sum(1);return d,o
BR=20. # 눈썹 그림 한 밀리미터에 스무 점
def browart(seed,th=1.,arch=0.,dens=1.,gap=0.,tilt=0.):
    """왼쪽(바깥이 +x) 눈썹 한 올씩. 자리는 눈 한가운데에서 밀리미터"""
    g=np.random.default_rng(seed);W_,H_=int(62*BR),int(34*BR);A=np.zeros((H_,W_),np.float32)
    x0,x1=-19.5+gap,20.
    def cy(u):t=(u-x0)/(x1-x0);return 10.6+4.6*np.sin(np.clip(t,0,1)**.95*2.35)*(1+.25*arch)+tilt*(t-.35)*5-1.4*np.clip(t-.75,0,1)*4*(1+.4*arch)
    def hw(u):t=np.clip((u-x0)/(x1-x0),0,1);return th*(3.25*np.minimum(1,.62+t*2.0)*(1-t**2.4*.82))
    n=int(640*dens*th)
    for k in range(n):
        t=g.random()**1.12;u=x0+t*(x1-x0)+g.normal(0,.5);v=g.uniform(-1,1);v=np.sign(v)*abs(v)**.85;y0=cy(u)+v*hw(u)*(.92+.12*g.normal())
        a=np.deg2rad(np.interp(t,[0,.12,.35,.7,1],[86,62,30,6,-22])-v*20*(1-t*.4)+g.normal(0,8));ln=np.interp(t,[0,.2,.6,1],[4.2,6.2,6.4,4.4])*g.uniform(.65,1.1);pts_=[];x_,y_=u,y0
        for q in range(7):
            pts_.append(((x_+30)*BR,(H_/BR-(y_+4))*BR));x_+=np.cos(a)*ln/6;y_+=np.sin(a)*ln/6;a-=np.deg2rad(4.5)
        L_=np.zeros_like(A) if 0 else None;q_=np.array(pts_,np.float32);x_a,y_a=np.floor(q_.min(0)).astype(int)-4;x_b,y_b=np.ceil(q_.max(0)).astype(int)+4;x_a,y_a=max(0,x_a),max(0,y_a);x_b,y_b=min(W_,x_b),min(H_,y_b)
        if x_b<=x_a or y_b<=y_a:continue
        m=np.zeros((y_b-y_a,x_b-x_a),np.uint8)
        for q in range(6):cv2.line(m,*[tuple(int(round(c*16)) for c in q_[j]-[x_a,y_a]) for j in(q,q+1)],255,3 if q<4 else 2,cv2.LINE_AA,4)
        s_=np.s_[y_a:y_b,x_a:x_b];A[s_]=1-(1-A[s_])*(1-m.astype(np.float32)/255*g.uniform(.45,.85)*np.interp(t,[0,.24,1],[.30,1,.9]))
    uu,vv=np.meshgrid(np.arange(W_)/BR-30,(H_-np.arange(H_))/BR-4);t=(uu-x0)/(x1-x0);sh=np.exp(-((vv-cy(uu))/(hw(uu)*.95+.15))**2)*ss(-.05,.32,t)*ss(1.03,.80,t)
    return cv2.GaussianBlur(A,(0,0),3.2),sh.astype(np.float32)
def browat(art,mx,my):
    A,H=art;u=((mx+30)*BR).astype(np.float32);v=(A.shape[0]-(my+4)*BR).astype(np.float32);f=lambda a:cv2.remap(a,u.reshape(1,-1),v.reshape(1,-1),cv2.INTER_LINEAR,borderValue=0)[0] if len(u)<32000 else np.concatenate([cv2.remap(a,u[i:i+30000].reshape(1,-1),v[i:i+30000].reshape(1,-1),cv2.INTER_LINEAR,borderValue=0)[0] for i in range(0,len(u),30000)]);return f(A),f(H)
BROW=dict(kr_a=(1.0,0,.95,0,0),kr_b=(.85,-.4,.85,1.2,.1),kr_c=(1.15,.2,1.1,0,.25),kr_d=(1.0,-.2,.95,.6,0),kr_e=(1.12,.1,1.05,-.4,.1),kr_f=(.95,.3,.95,.6,.1),kr_g=(1.05,-.1,.72,0,-.25),kr_h=(.9,.1,.9,.8,.2),us_a=(.95,.2,.75,0,.1),us_b=(1.2,0,1.0,-.8,.1),us_c=(1.0,.5,.95,.3,.1),kr_w=(.66,.5,.75,1.2,.05),kr_x=(.62,.3,.62,1.2,0),kr_o=(1.1,-.3,.62,.2,-.35),kr_p=(.6,0,.42,1.2,-.1),kr_k=(.62,.1,.62,1.6,0))
out=np.zeros((2048,2048,3),np.float32);nrm=np.zeros((2048,2048),np.float32);rgh=np.full((2048,2048),.6,np.float32)
G0=Z['avg'];RP0=interp(ID,ys,xs,l,tri,np.load('ref_head.npy'))
names=[h[0] for h in Pt.HEADS];only=sys.argv[1:]
if only:out=lin(cv2.imread("work/faces.png")[...,::-1].astype(np.float32)/255).astype(np.float32)
for hi,nme in enumerate(names):
    if only and nme not in only:continue
    sp=SP[nme]
    P=interp(ID,ys,xs,l,tri,Z[nme]);J=Pt.BWd[Pt.BI['head']];RP=RP0;x,y,z=RP[:,0],RP[:,1]-J[1],RP[:,2]-J[2];ax=abs(x);X3=P[:,0];AX=abs(X3) # 자리는 기준 얼굴의 좌표로 잡는다: 얼굴 모양이 달라도 코와 입의 그림이 어긋나지 않는다
    col=0;bare=0
    for k,w in sp['s'].items():bare=bare+sample(L(f'skin_{k}_bare.jpg'),src)*w
    col=bare.copy()
    face=(kind==0)&(ax<.075)&(y>-.02)&(y<.09)&(z>.03);cheek=face&(y<.03)&(ax>.03);m=np.median(col[cheek],0)
    if not nme.startswith('us'):col=col*(MEAN/m)**.8;bare=bare*(MEAN/m)**.8
    sd=sp['seed'];n1=fbm2(N,6,5,sd)[ys,xs];n2=fbm2(N,26,4,sd+50)[ys,xs];n3=fbm2(N,150,3,sd+90)[ys,xs]
    lum=col.mean(1)
    G1=grain(sd+400)[ys,xs];G2=grain(sd+401,1.5)[ys,xs];ST=streak(sd+402)[ys,xs]
    # 뒤통수와 정수리는 사진이 없는 자리라 볼 색으로 이어 준다
    bk_=(kind==0)*np.maximum(ss(.070,.030,z),ss(.098,.112,y))*(ax<.074);bc=np.median(bare[cheek],0);col=col*(1-bk_[:,None]*.8)+bc*bk_[:,None]*.8
    # 머리카락이 난 자리: 머리 모양의 겉면에서 얼마나 떨어졌는지로 정하고, 끝은 올올이 성글어진다
    hst='bun' if nme in('kr_w','kr_x','kr_p') else 'bob' if nme=='kr_k' else 'short';hd_,ho=hairmask(P,hst);earz=(ax>.0795)&(y>-.006)&(y<.058)&(z<.0135)&(z>-.026)
    hm=np.maximum(ss(.0120,.0040,hd_),ss(.0005,-.0035,ho)*ss(.045,.030,hd_)*np.maximum(ss(.104,.114,y),ss(.02,-.01,z)));hm=np.maximum(hm,(ss(.118,.130,y)+ss(-.035,-.055,z)*ss(-.045,-.02,y+.25*np.clip(-z-.05,0,1)))*.98)
    # 구레나룻과 옆머리, 뒷덜미: 바짝 깎은 머리
    if hst=='short':ze=np.interp(y,[0,.012,.05,.075,.095,.12],[.0225,.0245,.029,.037,.054,.075]);hm=np.maximum(hm,.93*ss(ze+.0065,ze-.0065,z)*ss(-.004,.016,y)*(ax>.03));hm=np.maximum(hm,.80*ss(-.020,-.030,z)*ss(-.040,-.012,y))
    hm=np.where(kind==0,np.clip(hm,0,1),0);hm[earz]=0
    # 이마 끝선: 가운데는 둥글고 관자놀이로 가며 물러났다가 내려온다
    if hst=='short':yh=np.interp(ax+.0010*(n2-.5)*3,[0,.014,.030,.044,.055,.065,.075],[.1035,.1050,.1105,.1095,.0985,.080,.058]);hf_=ss(-.0035,.0060,y-yh+.0016*(n2-.5)*4);kz=ss(.024,.038,z);hm=hm*(1-kz*(1-hf_))
    hm=np.clip(hm,0,1);hd=np.clip(ss(.12,.80,hm+(ST*.13+G1*.07)*np.clip(hm*(1.15-hm)*3.6,0,1)),0,1)*np.clip(.955+.03*ST,0,.99)
    # 뒷덜미와 귀 뒤: 바리캉으로 밀어 올린 머리. 아래로 갈수록 살이 비친다
    if hst=='short':fd=np.clip(ss(-.036,.026,y+.006*np.sin(x*70))*1.04+.05*G1*ss(-.030,.0,y),0,1)**1.15;bz=ss(-.004,-.020,z);hd=hd*(1-bz*(1-fd))*(1-ss(.026,.018,z)*ss(.010,-.010,y)*(1-fd))
    if hst=='short':sb=ss(-.006,.004,z)*(ax>.045);f2=np.clip(ss(.006,.050,y)*1.12+.26*G1*(1-ss(.020,.060,y))*ss(-.004,.012,y),0,1);hd=hd*(1-sb*(1-f2))
    hc=np.array(sp.get('hair',[.014,.011,.010]))*(1-sp.get('grey',0))+np.array([.30,.29,.28])*sp.get('grey',0)
    col=col*(1-hd[:,None])+hc*np.clip(.82+.24*ST+.12*G1,.30,1.7)[:,None]*hd[:,None];lum=col.mean(1)
    # 코의 붉은 기는 볼 빛깔로 눅인다
    _cc=np.median(bare[cheek],0);_cc=_cc/_cc.mean();kn=(kind==0)*np.exp(-(ax/.024)**2-((y-.026)/.036)**2)*(z>.06)*.72;col=col*(1-kn[:,None])+(col.mean(1)[:,None]*_cc*np.array([1.015,.995,.985]))*kn[:,None]
    # 입술: 사진의 빛깔을 살리되 붉은 기와 위아래 밝기 차를 눅인다
    lk=LIPU*sp.get('lip',.80);cb=np.median(bare[cheek],0);tgt=cb*(np.array([.82,.53,.49]) if nme[3] not in 'wxpk' or nme[:2]=='us' else np.array([.80,.55,.52]));lr=np.clip(bare.mean(1)/(np.median(bare.mean(1)[LIPU>.6])+1e-4),.35,1.6)**.38
    k=(LIPH*(1-LIPU))[:,None]*.80;ls=np.clip(bare.mean(1)/cb.mean(),.55,1.15)[:,None]**.5;col=col*(1-k)+cb*np.array([.86,.86,.86])*ls*k
    # 다문 입술 사이의 금: 밝은 안쪽 살이 비치지 않게
    k=(SEAM*.86)[:,None];col=col*(1-k)+cb*np.array([.30,.19,.17])*k
    k=lk[:,None]*(.62 if nme in MENF or nme=='kr_o' else .80);col=col*(1-k)+tgt*lr[:,None]*(1+.05*G1[:,None]*0)*k
    # 색조·핏기·얼룩
    col*=np.array(sp['tone'])*(np.array([.96,.875,.79]) if nme in('kr_a','kr_b','kr_c','kr_d','kr_e','kr_f','kr_h','us_a','us_b') else np.array([1.02,.97,.92]) if nme!='us_c' else 1.);rosy=np.exp(-(((ax-.045)/.022)**2+((y-.018)/.02)**2))+.10*np.exp(-((ax/.014)**2+((y-.018)/.012)**2))
    col*=1+np.array([.055,-.028,-.035])*(rosy*(.5+n1))[:,None];col*=(1+.07*(n2-.5)+.08*(n1-.5))[:,None]
    if sp.get('freck'):
        g=np.random.default_rng(sd);
        for _ in range(int(60*sp['freck'])):
            fx_,fy_=g.normal(0,.035),g.normal(.03,.014);r_=g.uniform(.0004,.0010);k=np.exp(-(((x-fx_)**2+(y-fy_)**2)/r_**2))*(z>.05)*.4;col*=1-k[:,None]*np.array([.4,.6,.7])
    g=np.random.default_rng(sd+7)
    for _ in range(3):# 점
        fx_,fy_=g.uniform(-.06,.06),g.uniform(-.03,.08);k=np.exp(-(((x-fx_)**2+(y-fy_)**2)/.0011**2))*(z>.03)*.7;col*=1-k[:,None]*np.array([.6,.75,.8])
    # 수염
    b=sp['beard']
    if b:
        jaw=(kind==0)*(ss(.012,-.012,y+.35*np.clip(ax-.035,0,1))*ss(-.03,.0,z))*(1-.0*x);jaw=np.maximum(jaw,(kind==0)*np.exp(-((ax/.026)**2)**2)*np.exp(-((y-.0085)/.007)**2)*(z>.07));jaw*=1-lk/.80*.95 if sp.get('lip',.80) else 1
        jaw*=1-.85*LIPU;jaw*=ss(-.076,-.066,y+.25*np.clip(z-.05,0,1));jaw=np.where(kind==1,ss(-.055,-.02,y)*(z>0)*.6,jaw);jaw*=np.clip(.72+.55*(n2-.5)+.35*(n1-.5)*2,.2,1.1)
        # 살갗 아래 푸르스름한 뿌리와, 텍셀만 한 짧은 털
        k=np.clip(jaw*b,0,1);col=col*(1-k[:,None]*np.array([.40,.33,.27])*.80);dt=np.clip(ss(.55,2.1,G1)*1.05+ss(.9,2.2,G2)*.25,0,1)*np.clip(jaw*(b*1.15+.05),0,.9);col=col*(1-dt[:,None]*np.array([.70,.68,.64]))
    # v1.1 살빛의 결: 눈두덩은 거뭇하고, 볼·코·귀는 붉고, 실핏줄과 햇볕 얼룩이 있다
    man=nme in MENF;mk=1. if man else .45;ec=Z[nme+'_eye'];yw=P[:,1];fr0=(kind==0)&(z>.02)
    sock=np.exp(-((AX-ec[0]*.93)/.020)**2-((yw-ec[1]-.004)/.0135)**2)*fr0;bag=np.exp(-((AX-ec[0]*.95)/.015)**2-((yw-ec[1]+.0185)/.0060)**2)*fr0;inn=np.exp(-((AX-.0135)/.0065)**2-((yw-ec[1]-.001)/.011)**2)*fr0;rg_=RUG.get(nme,.25)
    col*=1-mk*(sock*(.07+.13*rg_)+bag*.15*rg_+inn*(.04+.10*rg_))[:,None]*np.array([.80,1.0,.93])
    n4=fbm2(N,48,4,sd+130)[ys,xs];n5=fbm2(N,11,4,sd+131)[ys,xs];red=(np.exp(-((ax-.043)/.021)**2-((y-.020)/.019)**2)*.8+.10*np.exp(-(ax/.015)**2-((y-.016)/.009)**2)+.5*np.exp(-((ax-.004)/.012)**2-((y+.052)/.012)**2))*fr0+.9*earz
    red=red*(.35+1.3*np.clip(n5-.15,0,1))*(.42+.5*rg_);col*=1+mk*red[:,None]*np.array([.05,-.135,-.115]);rid=np.exp(-((n4-.5)/.016)**2)*np.clip(red,0,1);col*=1-mk*rg_*rid[:,None]*np.array([.02,.13,.10])
    n6=fbm2(N,20,5,sd+132)[ys,xs];col*=1-(mk*(.15+.6*rg_)*fr0*ss(.50,.74,n6)*(.45+.55*ss(.0,.03,y)))[:,None]*np.array([.09,.15,.18]);col*=(1+fr0*(.08*(n4-.5)+.05*(n6-.5)))[:,None]
    # 눈썹과 속눈썹
    ec=Z[nme+'_eye'];hb=hc*1.25+.004;bw=BROW[nme];bw=(bw[0]*1.16,bw[1]*.5-.12,bw[2]*1.02,bw[3]+.5,bw[4]*.5+.10) if nme[:4] in MENF else bw;by_=.0012 if nme in MENF else 0;sc_=1000/(1.0 if nme!='kr_k' else 1.0)
    for sg_ in(1,-1):
        near=np.where((kind==0)&(y>.045)&(y<.105)&(z>.035)&(ax<.075)&(x*sg_>-.004))[0];art=browart(sd*10+sg_,bw[0]*(1+.04*sg_),bw[1],bw[2],bw[3],bw[4]);fa,sh=browat(art,(X3[near]*sg_-ec[0])*sc_,(P[near,1]-ec[1]+by_)*sc_)
        k=np.clip(sh*.26*sp['bk'],0,.6);col[near]=col[near]*(1-k[:,None]*np.array([.80,.86,.88]));k=np.clip(fa*1.05*min(1.12,sp['bk'])*(.80+.12*G2[near]),0,.86 if man else .94);col[near]=col[near]*(1-k[:,None])+hb*k[:,None]
    ec=Z[nme+'_eye'];q=np.c_[AX-ec[0],P[:,1]-ec[1],P[:,2]-ec[2]];dr=np.linalg.norm(q,axis=1)
    lp,la=pts('eyelashes_eyelashes02',nme,'eyelashes_eyelashes02.png',40000);T2=cKDTree(lp);nr=np.where((kind==0)&(dr<.034)&(z>.05))[0];dd,ii=T2.query(P[nr],k=3)
    up=P[nr,1]>ec[1]-.001;k=np.exp(-(dd.min(1)/np.where(up,.0009,.00055))**2)*np.where(up,.80 if nme not in MENF else .66,.24);col[nr]=col[nr]*(1-k[:,None])+np.array([.012,.009,.008])*k[:,None]
    lid=np.exp(-((dr-ec[3]*1.09)/.0035)**2)*(z>.05);col*=1-lid[:,None]*np.array([.12,.17,.19])
    if sp.get('scar'):k=np.exp(-((x-.042-(y-.01)*.5)/.0008)**2)*ss(-.008,.0,y)*ss(.036,.028,y)*(z>.03);col=col*(1-.35*k[:,None])+np.array([.62,.36,.30])*.35*k[:,None]
    man_=nme in MENF
    # 음영: 턱 밑, 귀 뒤, 콧방울
    ao=np.ones(len(P));lb=np.zeros((N,N),np.float32);lb[ys,xs]=col.mean(1);lb,_=dilate(lb,ID>=0,26);cv_=(lb-cv2.GaussianBlur(lb,(0,0),18))[ys,xs]/(np.median(lb[ys,xs])+1e-4);col*=(1+np.clip(cv_*(.55 if man_ else .30),-.16,.11)*(kind==0)*(1-hm))[:,None];sun=(kind==0)*(ss(.03,.10,y)*.5+.5*ss(.05,.09,z));col*=1-np.array([.05,.13,.17])*(sun*.8)[:,None];ao*=1-.20*np.exp(-((dr/ (ec[3]*1.75))**4))*(y>ec[1]+ec[3]*.35)*(kind==0);ao*=1-.20*np.exp(-((ax-.030-.28*np.clip(.012-y,-.02,.05))/.004)**2)*ss(-.022,-.004,y)*ss(.028,.014,y)*(z>.05);ao*=1-.42*np.exp(-((ax-.0085)/.0045)**2-((y-.0135)/.0032)**2)*(z>.08);ao*=np.where(kind==1,.62+.38*ss(-.012,-.07,y)*1.0,1);ao*=1-.30*ss(-.028,-.045,y)*(kind==0)*ss(.085,.03,z);col*=ao[:,None]
    # 나이 든 주름: 이마 가로줄, 눈가, 팔자, 미간
    ag=AGE.get(nme,0);wrk=np.zeros(len(P));wbr=np.zeros(len(P))
    if ag:
        fr=(kind==0)&(z>.03)
        for i,yy in enumerate((.083,.0905,.0985)):wrk+=fr*np.exp(-((y-yy-.0022*np.sin(x*55+sd+i*2)-.0010*np.sin(x*140+i))/.00085)**2)*ss(.052,.030,ax+.006*np.sin(i*3+sd))*(.8-.15*i)
        for i in range(4):
            a_=.55-.38*i;ex=AX-(ec[0]+ec[3]*1.25);ey=P[:,1]-ec[1]+.001;u_=ex*np.cos(a_)+ey*np.sin(a_);v_=-ex*np.sin(a_)+ey*np.cos(a_);wrk+=fr*.75*np.exp(-(v_/.0007)**2)*ss(-.001,.003,u_)*ss(.017,.008,u_)
        cx=.0245+.30*np.clip(.012-y,-.02,.045);wrk+=fr*(.62 if man and AGE.get(nme,0)<.5 else 1.0)*np.exp(-((ax-cx)/.0017)**2)*ss(-.030,-.010,y)*ss(.020,.008,y)
        wrk+=fr*.8*np.exp(-((ax-.0065)/.0008)**2)*ss(.057,.064,y)*ss(.080,.072,y)
        wrk+=fr*.5*np.exp(-((dr-ec[3]*1.62)/.0009)**2)*(P[:,1]<ec[1]-.006)
        wrk*=ag;wb=np.zeros((N,N),np.float32);wb[ys,xs]=wrk;wb=cv2.GaussianBlur(wb,(0,0),5.5);wbr=np.clip(wb[ys,xs]*1.9,0,1.1);col*=1-np.clip(wrk,0,1.2)[:,None]*np.array([.15,.21,.23]);col*=1-wbr[:,None]*np.array([.14,.19,.20])
    # 때와 그을음, 땀
    dk=sp['dirt']*(.42 if man else .4)
    if dk:
        m=ss(.46,.86,n1*.75+n2*.35+.05*(ax>.03))*(1-hm)*dk*.72;m=np.maximum(m,dk*.30*ss(.48,.76,fbm2(N,14,4,sd+300)[ys,xs])*(ax>.02));m*=1-.7*np.exp(-(dr/.02)**2);mud=np.array([.115,.085,.058]);col=col*(1-m[:,None]*.62)+mud*m[:,None]*.62*(.7+.6*n3[:,None])
        if man:
            g=np.random.default_rng(sd+70);sm=np.zeros(len(P));sf=streak(sd+71,2.6,40)[ys,xs]
            for _ in range(int(1+4*sp['dirt'])):
                sx=g.choice([-1,1])*g.uniform(.012,.062);sy=g.choice([g.uniform(-.055,-.01),g.uniform(.0,.034),g.uniform(.074,.098)]);an=g.normal(0,.7);u_=(x-sx)*np.cos(an)+(y-sy)*np.sin(an);v_=-(x-sx)*np.sin(an)+(y-sy)*np.cos(an);sm+=np.exp(-(u_/g.uniform(.010,.022))**2-(v_/g.uniform(.003,.0075))**2)*g.uniform(.4,1)
            sm=np.clip(sm*(.42+1.3*np.clip(n6-.18,0,1))+sm*.13*sf,0,1)*fr0*(1-hm)*sp['dirt']*.62;sm*=1-.9*np.exp(-(dr/.018)**2);sm*=1-.75*LIPU;m=np.maximum(m,sm*.8);col=col*(1-sm[:,None]*.66)+np.array([.040,.032,.026])*sm[:,None]*.66
            # 골과 모공에 낀 때
            col*=1-(np.clip(wrk+wbr*.4,0,1)*sp['dirt'])[:,None]*np.array([.16,.18,.18])
    im=np.zeros((N,N,3),np.float32);im[ys,xs]=col;ms=ID>=0
    im,_=dilate(im,ms,26);im[im.sum(2)==0]=np.median(col[cheek],0)
    mo=np.zeros((N,N),np.float32);k2=kind==2;pass
    # 눈: 오른쪽 아래 칸
    e0=int(.866*N);ew=N-e0;eye=cv2.imread(TEX+f"eyes_{sp.get('eye','brown')}.png")[...,::-1].astype(np.float32)/255
    cxy=(.29*1024,.71*1024);R_=.315*1024;yy,xx=np.mgrid[0:ew,0:ew];xx=(xx+.5)/ew*2-1;yy=(yy+.5)/ew*2-1;r0=np.hypot(xx,yy);q_=np.minimum(r0,.70)/np.maximum(r0,1e-6);e=cv2.remap(lin(eye).astype(np.float32),(cxy[0]+xx*q_*R_).astype(np.float32),(cxy[1]+yy*q_*R_).astype(np.float32),cv2.INTER_LINEAR)
    rr=np.hypot(xx,yy)
    if sp.get('eye','brown')!='blue':ir=rr<.385;l_=(e[ir]*np.array([.45,.40,.15])).sum(1,keepdims=True);e[ir]=l_*np.array([1.05,.68,.44])+np.array([.010,.0075,.0055])
    wh=ss(.372,.392,rr)[...,None];ye=e.mean(2,keepdims=True);sw=ye*np.array([1.0,.955,.90])*.55+e*.45;sw=sw/np.median(sw[(rr>.42)&(rr<.7)])*np.array([.50,.465,.43]);ir_=(e if sp.get('eye','brown')!='blue' else e*.72+ye*.22);ir_=ir_*(1-.62*ss(.30,.385,rr))[...,None]*(1+.55*ss(-.1,.28,yy)*ss(.13,.2,rr))[...,None];pu=ss(.175,.150,rr)[...,None];ir_=ir_*(1-pu)*(.62 if sp.get('eye','brown')!='blue' else np.array([.62,.56,.52]))+.004*pu;vn_=fbm2(ew,9,4,sd+140)[...,None] if ew<=N else 0;sw=sw*(1-np.exp(-((vn_-.5)/.018)**2)*np.array([.05,.24,.22])*ss(.5,.8,rr)[...,None])*np.array([.90,.86,.82]);e=ir_*(1-wh)+sw*wh*(1-.45*np.exp(-((rr-.392)/.022)**2))[...,None];cn=ss(.42,.95,abs(xx))[...,None];e=e*(1-cn*.55)+np.array([.40,.215,.18])*cn*.55;e*=(1-.55*ss(.55,1.0,rr))[...,None];im[e0:,e0:]=e;q0=int(.970*N);im[q0:,q0:]=[.030,.007,.006]
    small=cv2.resize(im,(TS,TS),interpolation=cv2.INTER_AREA);r,c=hi//4,hi%4;out[r*TS:(r+1)*TS,c*TS:(c+1)*TS]=small
    # 요철: 피부 결과 주름(밝기의 고주파)
    g_=np.zeros((N,N),np.float32);base=bare.mean(1);g_[ys,xs]=base/ (np.median(base)+1e-4);g_,_=dilate(g_,ms,26);g_=cv2.GaussianBlur(g_,(0,0),1.6);hf=g_-cv2.GaussianBlur(g_,(0,0),11);hf=np.clip(hf,-.16,.16)
    wn=np.random.default_rng(sd+90).random((N,N),dtype=np.float32);pg=cv2.GaussianBlur(wn,(0,0),1.35)-cv2.GaussianBlur(wn,(0,0),3.1);pg/=pg.std();pit=np.clip(-pg-.55,0,2.6)[ys,xs]
    pm=(kind==0)*(1-hd)*(1-.85*LIPU)*(1-.8*np.exp(-(dr/.017)**2))*(.38+.75*np.exp(-((ax-.022)/.020)**2-((y-.020)/.022)**2)+.35*np.exp(-(ax/.03)**2)*ss(.06,.085,y)+.30*np.exp(-(ax/.03)**2-((y+.05)/.016)**2))*(1. if man else .35)
    lipc=streak(sd+95,3.0,15)[ys,xs]*LIPU;im2=np.zeros((N,N,3),np.float32);im2[ys,xs]=(1-pit*pm*.034)[:,None]**np.array([.9,1.1,1.1]);im2[~ms]=1;im2[e0:,e0:]=1;im*=im2;small=cv2.resize(im,(TS,TS),interpolation=cv2.INTER_AREA);out[r*TS:(r+1)*TS,c*TS:(c+1)*TS]=small
    stub=np.zeros(len(P)) if not b else np.clip(ss(.55,2.1,G1),0,1)*np.clip(jaw*b,0,1)
    add=np.zeros((N,N),np.float32);add[ys,xs]=np.clip(ST,-2,2)*.075*hd-wrk*.34-wbr*.62-pit*pm*(.052+.03*rg_)+.05*lipc+.10*stub+(n4-.5)*(.09+.1*rg_)*pm;t=cv2.resize(hf*(.45 if nme=='us_c' else .72)+add*1.0,(TS,TS),interpolation=cv2.INTER_AREA);t[int(.866*TS):,int(.866*TS):]=0
    nrm[r*TS:(r+1)*TS,c*TS:(c+1)*TS]=t
    ro=np.full((N,N),.56,np.float32);oil=np.exp(-((ax/.03)**2))*(y>.0)*(z>.05);oily=np.clip(np.exp(-(ax/.026)**2)*(y>-.002)+.85*np.exp(-((ax-.046)/.017)**2-((y-.034)/.012)**2)+.6*np.exp(-(ax/.022)**2-((y+.055)/.012)**2)+.6*sock,0,1)*fr0;ro[ys,xs]=np.clip(.590-.13*oily*mk-.12*(lk>.2)+.22*(n2-.5)+.12*(n4-.5)+.045*pit*pm+.24*hd+.10*np.clip(jaw*b,0,1)*(b>0)+(.24*m if dk else 0),.30,.95) if b else np.clip(.590-.13*oily*mk-.12*(lk>.2)+.22*(n2-.5)+.12*(n4-.5)+.045*pit*pm+.24*hd+(.24*m if dk else 0),.30,.95);ro[e0:,e0:]=.07;ro[q0:,q0:]=.95;rgh[r*TS:(r+1)*TS,c*TS:(c+1)*TS]=cv2.resize(ro,(TS,TS),interpolation=cv2.INTER_AREA)
    print(nme,end=' ',flush=True)
np.savez('work/faces.npz',rgb=srgb(out).astype(np.float32),h=nrm,r=rgh);cv2.imwrite('work/faces.png',(srgb(out)[...,::-1]*255).round().astype(np.uint8))
