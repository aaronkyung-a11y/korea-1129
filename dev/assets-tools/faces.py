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
 kr_a=dict(s={'young_asian_male':1},brow='001',bk=1.0,beard=.05,dirt=.5,tone=[.93,.90,.86],seed=1),
 kr_b=dict(s={'young_asian_male':.7,'middleage_asian_male':.3},brow='007',bk=1.25,beard=.12,dirt=.45,tone=[1.0,.97,.93],seed=2),
 kr_c=dict(s={'middleage_asian_male':.8,'young_asian_male':.2},brow='008',bk=1.1,beard=.38,dirt=.55,tone=[.80,.74,.68],seed=3),
 kr_d=dict(s={'young_asian_male':1},brow='009',bk=1.25,beard=0,dirt=.35,tone=[1.03,1.0,.97],seed=4,freck=.5),
 kr_e=dict(s={'middleage_asian_male':.65,'old_asian_male':.35},brow='008',bk=1.25,beard=.75,dirt=.7,tone=[.80,.76,.72],seed=5,scar=1),
 kr_f=dict(s={'young_asian_male':.6,'middleage_asian_male':.4},brow='012',bk=1.1,beard=.22,dirt=.25,tone=[.92,.89,.85],seed=6),
 kr_g=dict(s={'old_asian_male':.7,'middleage_asian_male':.3},brow='010',bk=1.0,beard=.6,dirt=.55,tone=[.74,.75,.74],seed=7,grey=.25),
 kr_h=dict(s={'young_asian_male':.5,'middleage_asian_male':.5},brow='012',bk=1.1,beard=.2,dirt=.8,tone=[.76,.71,.65],seed=8),
 us_a=dict(s={'young_caucasian_male':1},brow='001',bk=.75,beard=.25,dirt=.45,tone=[.97,.92,.9],seed=9,hair=[.10,.055,.028],eye='blue',freck=.8),
 us_b=dict(s={'middleage_caucasian_male':1},brow='008',bk=.8,beard=.7,dirt=.6,tone=[.90,.83,.8],seed=10,hair=[.055,.032,.02],eye='brown'),
 us_c=dict(s={'young_african_male':1},brow='007',bk=.9,beard=.25,dirt=.06,tone=[1.30,1.30,1.32],seed=11),
 kr_w=dict(s={'young_asian_female':1},brow='009',bk=.8,beard=0,dirt=.12,tone=[.96,.93,.9],seed=12,lip=.55),
 kr_x=dict(s={'middleage_asian_female':.7,'old_asian_female':.3},brow='005',bk=.8,beard=0,dirt=.2,tone=[.86,.82,.78],seed=13,lip=.6),
 kr_o=dict(s={'old_asian_male':1},brow='010',bk=.7,beard=.35,dirt=.2,tone=[.78,.82,.84],seed=14,grey=.85),
 kr_p=dict(s={'old_asian_female':1},brow='004',bk=.6,beard=0,dirt=.12,tone=[.92,.90,.88],seed=15,grey=.75,lip=.5),
 kr_k=dict(s={'young_asian_female':1},brow='009',bk=.75,beard=0,dirt=.35,tone=[1.0,.95,.90],seed=16,lip=.6),
)
AGE={'kr_c': 0.35, 'kr_e': 0.75, 'kr_g': 0.95, 'kr_h': 0.3, 'us_b': 0.7, 'kr_o': 1.1, 'kr_p': 1.0, 'kr_x': 0.7, 'kr_f': 0.15, 'us_a': 0.15}
MEAN=np.array([.50,.335,.235]) # 목표 평균(선형) 황인종 볼 색
def pts(prox,nme,tex,k=60000,seed=0):
    """장식 메시(눈썹·속눈썹) 표면에서 점을 뽑아 위치와 투명도를 얻는다"""
    r=np.load(f'work/raw_{nme}.npz');q=proxy(prox,r['v']);p=(q['p']-r['jh'])*r['hs']+Pt.BWd[Pt.BI['head']]
    t=q['t'];a=np.linalg.norm(np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),axis=1);g=np.random.default_rng(seed);i=g.choice(len(t),k,p=a/a.sum());b=g.random((k,2));f=b.sum(1)>1;b[f]=1-b[f];w=np.c_[1-b.sum(1),b]
    P=(p[t[i]]*w[...,None]).sum(1);U=(q['uv'][q['tu'][i]]*w[...,None]).sum(1);im=cv2.imread(TEX+tex,cv2.IMREAD_UNCHANGED)[...,3:].astype(np.float32)/255
    return P,sample(np.dstack([im]),U)[:,0]
out=np.zeros((2048,2048,3),np.float32);nrm=np.zeros((2048,2048),np.float32);rgh=np.full((2048,2048),.6,np.float32)
G0=Z['avg']
names=[h[0] for h in Pt.HEADS];only=sys.argv[1:] 
for hi,nme in enumerate(names):
    sp=SP[nme]
    P=interp(ID,ys,xs,l,tri,Z[nme]);J=Pt.BWd[Pt.BI['head']];x,y,z=P[:,0],P[:,1]-J[1],P[:,2]-J[2];ax=abs(x)
    col=0;bare=0
    for k,w in sp['s'].items():col=col+sample(L(f'skin_{k}.jpg'),src)*w;bare=bare+sample(L(f'skin_{k}_bare.jpg'),src)*w
    face=(kind==0)&(ax<.075)&(y>-.02)&(y<.09)&(z>.03);cheek=face&(y<.03)&(ax>.03);m=np.median(col[cheek],0)
    if not nme.startswith('us'):col=col*(MEAN/m)**.8;bare=bare*(MEAN/m)**.8
    sd=sp['seed'];n1=fbm2(N,6,5,sd)[ys,xs];n2=fbm2(N,26,4,sd+50)[ys,xs];n3=fbm2(N,150,3,sd+90)[ys,xs]
    lum=col.mean(1)
    # 머리카락 자리: 민머리 판과의 차이로 찾아 검은 머리로
    d=np.clip((bare.mean(1)-lum)/(bare.mean(1)+1e-4),-1,1);scalp=(kind==0)&((y>.095)|((z<.045)&(y>.0)))
    hm=scalp*ss(.02,.22,d+.05*(n2-.5))
    hc=np.array(sp.get('hair',[.014,.011,.010]))*(1-sp.get('grey',0))+np.array([.30,.29,.28])*sp.get('grey',0)
    hd=hm*np.clip(.93+.5*(n3-.5),0,.985);col=col*(1-hd[:,None])+hc*(.6+.9*n3[:,None])*hd[:,None]
    # 입술 색을 피부 쪽으로
    lipm=(kind==0)&(ax<.034)&(y>-.032)&(y<.012)&(z>.075);rg=col[:,0]/(col[:,1]+1e-4);bs=np.median(rg[cheek]);lk=lipm*ss(1.04*bs,1.38*bs,rg)*sp.get('lip',.80)
    tgt=np.median(col[cheek],0)*np.array([.66,.52,.47]);col=col*(1-lk[:,None])+tgt*lk[:,None]*(np.maximum(lum,1e-4)/ (np.median(lum[lipm])+1e-4))[:,None]**.6
    # 색조·핏기·얼룩
    col*=np.array(sp['tone'])*(np.array([.96,.875,.79]) if nme in('kr_a','kr_b','kr_c','kr_d','kr_e','kr_f','kr_h','us_a','us_b') else np.array([1.02,.97,.92]) if nme!='us_c' else 1.);rosy=np.exp(-(((ax-.045)/.022)**2+((y-.018)/.02)**2))+.8*np.exp(-((ax/.014)**2+((y-.022)/.014)**2))
    col*=1+np.array([.10,-.05,-.07])*(rosy*(.5+n1))[:,None];col*=(1+.07*(n2-.5)+.08*(n1-.5))[:,None]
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
        jaw=np.where(kind==1,ss(-.055,-.02,y)*(z>0)*.7,jaw);dots=ss(.50,.66,n3)*.75+.25;k=jaw*b*(.35+.65*dots)*(.65+.6*n1);col=col*(1-k[:,None]*np.array([.62,.60,.55]))
    # 눈썹과 속눈썹
    bp,ba=pts(f"eyebrows_eyebrow{sp['brow']}",nme,f"eyebrows_eyebrow{sp['brow']}.png",seed=1);near=np.where((kind==0)&(y>.045)&(y<.105)&(z>.04)&(ax<.085))[0]
    bp=bp.copy();bp[:,2]*=.25;Q=P[near].copy();Q[:,2]*=.25;T_=cKDTree(bp);dd,ii=T_.query(Q,k=6);sg=.0010;g_=1/(dd**2+.0004**2);wa=(np.clip(ba[ii],0,1)*g_).sum(1)/g_.sum(1)*ss(.0026,.0012,dd[:,0]);wa=np.clip(wa,0,1)**.62
    k=np.clip(wa*sp['bk']*1.18*(.72+.6*n3[near]),0,.95);hb=hc*1.1+.004
    col[near]=col[near]*(1-k[:,None])+hb*k[:,None]
    ec=Z[nme+'_eye'];q=np.c_[ax-ec[0],P[:,1]-ec[1],P[:,2]-ec[2]];dr=np.linalg.norm(q,axis=1)
    lp,la=pts('eyelashes_eyelashes02',nme,'eyelashes_eyelashes02.png',40000);T2=cKDTree(lp);nr=np.where((kind==0)&(dr<.034)&(z>.05))[0];dd,ii=T2.query(P[nr],k=3)
    up=P[nr,1]>ec[1]-.001;k=np.exp(-(dd.min(1)/np.where(up,.0010,.0006))**2)*np.where(up,.80,.28);col[nr]=col[nr]*(1-k[:,None])+np.array([.012,.009,.008])*k[:,None]
    lid=np.exp(-((dr-ec[3]*1.09)/.0035)**2)*(z>.05);col*=1-lid[:,None]*np.array([.12,.17,.19])
    if sp.get('scar'):k=np.exp(-((x-.042-(y-.01)*.5)/.0008)**2)*ss(-.008,.0,y)*ss(.036,.028,y)*(z>.03);col=col*(1-.35*k[:,None])+np.array([.62,.36,.30])*.35*k[:,None]
    # 음영: 턱 밑, 귀 뒤, 콧방울
    ao=np.ones(len(P));lb=np.zeros((N,N),np.float32);lb[ys,xs]=col.mean(1);lb,_=dilate(lb,ID>=0,26);cv_=(lb-cv2.GaussianBlur(lb,(0,0),18))[ys,xs]/(np.median(lb[ys,xs])+1e-4);col*=(1+np.clip(cv_*.8,-.20,.13)*(kind==0)*(1-hm))[:,None];sun=(kind==0)*(ss(.03,.10,y)*.5+.5*ss(.05,.09,z));col*=1-np.array([.05,.13,.17])*(sun*.8)[:,None];ao*=1-.20*np.exp(-((dr/ (ec[3]*1.75))**4))*(y>ec[1]+ec[3]*.35)*(kind==0);ao*=1-.20*np.exp(-((ax-.030-.28*np.clip(.012-y,-.02,.05))/.004)**2)*ss(-.022,-.004,y)*ss(.028,.014,y)*(z>.05);ao*=1-.42*np.exp(-((ax-.0085)/.0045)**2-((y-.0135)/.0032)**2)*(z>.08);ao*=np.where(kind==1,.62+.38*ss(-.012,-.07,y)*1.0,1);ao*=1-.30*ss(-.028,-.045,y)*(kind==0)*ss(.085,.03,z);col*=ao[:,None]
    # 나이 든 주름: 이마 가로줄, 눈가, 팔자, 미간
    ag=AGE.get(nme,0);wrk=np.zeros(len(P))
    if ag:
        fr=(kind==0)&(z>.03)
        for i,yy in enumerate((.083,.0905,.0985)):wrk+=fr*np.exp(-((y-yy-.0022*np.sin(x*55+sd+i*2)-.0010*np.sin(x*140+i))/.00085)**2)*ss(.052,.030,ax+.006*np.sin(i*3+sd))*(.8-.15*i)
        for i in range(4):
            a_=.55-.38*i;ex=ax-(ec[0]+ec[3]*1.25);ey=y-(ec[1]-J[1])+.001;u_=ex*np.cos(a_)+ey*np.sin(a_);v_=-ex*np.sin(a_)+ey*np.cos(a_);wrk+=fr*.75*np.exp(-(v_/.0007)**2)*ss(-.001,.003,u_)*ss(.017,.008,u_)
        cx=.0245+.30*np.clip(.012-y,-.02,.045);wrk+=fr*1.15*np.exp(-((ax-cx)/.0013)**2)*ss(-.030,-.014,y)*ss(.020,.008,y)
        wrk+=fr*.8*np.exp(-((ax-.0065)/.0008)**2)*ss(.057,.064,y)*ss(.080,.072,y)
        wrk+=fr*.5*np.exp(-((dr-ec[3]*1.62)/.0009)**2)*(y<ec[1]-J[1]-.006)
        wrk*=ag;col*=1-np.clip(wrk,0,1.2)[:,None]*np.array([.13,.18,.20])
    # 때와 그을음, 땀
    dk=sp['dirt']*.55
    if dk:
        m=ss(.50,.74,n1*.75+n2*.35+.05*(ax>.03))*(1-hm)*dk;m=np.maximum(m,dk*.5*ss(.54,.70,fbm2(N,14,4,sd+300)[ys,xs])*(ax>.02));m*=1-.7*np.exp(-(dr/.02)**2);mud=np.array([.115,.085,.058]);col=col*(1-m[:,None]*.62)+mud*m[:,None]*.62*(.7+.6*n3[:,None])
    im=np.zeros((N,N,3),np.float32);im[ys,xs]=col;ms=ID>=0
    im,_=dilate(im,ms,26);im[im.sum(2)==0]=np.median(col[cheek],0)
    mo=np.zeros((N,N),np.float32);k2=kind==2;pass
    # 눈: 오른쪽 아래 칸
    e0=int(.866*N);ew=N-e0;eye=cv2.imread(TEX+f"eyes_{sp.get('eye','brown')}.png")[...,::-1].astype(np.float32)/255
    cxy=(.29*1024,.71*1024);R_=.315*1024;yy,xx=np.mgrid[0:ew,0:ew];xx=(xx+.5)/ew*2-1;yy=(yy+.5)/ew*2-1;r0=np.hypot(xx,yy);q_=np.minimum(r0,.70)/np.maximum(r0,1e-6);e=cv2.remap(lin(eye).astype(np.float32),(cxy[0]+xx*q_*R_).astype(np.float32),(cxy[1]+yy*q_*R_).astype(np.float32),cv2.INTER_LINEAR)
    rr=np.hypot(xx,yy)
    if sp.get('eye','brown')!='blue':ir=rr<.385;l_=(e[ir]*np.array([.45,.40,.15])).sum(1,keepdims=True);e[ir]=l_*np.array([1.05,.68,.44])+np.array([.010,.0075,.0055])
    wh=(rr>.375)[...,None];e=np.where(wh,e*1.22,e if sp.get('eye','brown')!='blue' else e*.72+e.mean(2,keepdims=True)*.22);e*=(1-.38*ss(.66,1.0,rr))[...,None];im[e0:,e0:]=e;q0=int(.970*N);im[q0:,q0:]=[.030,.007,.006]
    small=cv2.resize(im,(TS,TS),interpolation=cv2.INTER_AREA);r,c=hi//4,hi%4;out[r*TS:(r+1)*TS,c*TS:(c+1)*TS]=small
    # 요철: 피부 결과 주름(밝기의 고주파)
    g_=np.zeros((N,N),np.float32);base=bare.mean(1);g_[ys,xs]=base/ (np.median(base)+1e-4);g_,_=dilate(g_,ms,26);g_=cv2.GaussianBlur(g_,(0,0),1.6);hf=g_-cv2.GaussianBlur(g_,(0,0),11);hf=np.clip(hf,-.16,.16)
    add=np.zeros((N,N),np.float32);add[ys,xs]=np.where(hm>.4,(n3-.5)*.35,0)-wrk*.30;t=cv2.resize(hf*1.5+add*1.0,(TS,TS),interpolation=cv2.INTER_AREA);t[int(.866*TS):,int(.866*TS):]=0
    nrm[r*TS:(r+1)*TS,c*TS:(c+1)*TS]=t
    ro=np.full((N,N),.56,np.float32);oil=np.exp(-((ax/.03)**2))*(y>.0)*(z>.05);ro[ys,xs]=np.clip(.60-.13*oil-.13*(lk>.2)+.14*(n2-.5)+.22*hd+(.18*m if dk else 0),.3,.95);ro[e0:,e0:]=.07;ro[q0:,q0:]=.95;rgh[r*TS:(r+1)*TS,c*TS:(c+1)*TS]=cv2.resize(ro,(TS,TS),interpolation=cv2.INTER_AREA)
    print(nme,end=' ',flush=True)
np.savez('work/faces.npz',rgb=srgb(out).astype(np.float32),h=nrm,r=rgh);cv2.imwrite('work/faces.png',(srgb(out)[...,::-1]*255).round().astype(np.uint8))
