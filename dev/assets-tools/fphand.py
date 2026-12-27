"""1인칭 손: 오른손은 방아쇠를 거는 모양, 왼손은 총을 받치는 모양. 한 손씩 따로 담는다"""
from geo import *;import json,subprocess,cv2
from atlas_util import *
v=human(macro('male','young','asian',.25,-.15,0,.35))
f=np.where(np.isin(REG[FV[:,0]],[5,6]))[0];f=f[(UV[FU[f]][:,:,1].max(1)<.2)&(UV[FU[f]][:,:,0].min(1)>.34)]
def pose(side,cu,th,idx=None):
    M,J=posed(v,curl=(0,0,0),thumb=0);
    def app(n,R,piv):
        A=np.eye(4);A[:3,:3]=R;A[:3,3]=piv-R@piv
        for m in BN:
            if n in chain(m):M[m]=A@M[m]
    cur=lambda n,k=0:(M[n]@np.append(J[n][k],1))[:3];s=side;sg=1 if s=='L' else -1
    ax=cur('finger2-1.'+s)-cur('finger5-1.'+s);ax/=np.linalg.norm(ax)
    for fi in range(2,6):
        for k in range(1,4):
            c=(idx if fi==2 and idx else cu)[k-1]*(1+(fi-2)*.07);app(f'finger{fi}-{k}.'+s,rot(ax,-sg*c),cur(f'finger{fi}-{k}.'+s))
    d=cur('finger1-3.'+s,1)-cur('finger1-1.'+s);d/=np.linalg.norm(d);pal=np.array([-sg,0,0.]);
    a1=np.cross(d,pal);a1/=np.linalg.norm(a1)
    app('finger1-1.'+s,rot(a1,th[0]),cur('finger1-1.'+s));app('finger1-1.'+s,rot(np.array([0,1.,0]),sg*th[3]),cur('finger1-1.'+s))
    for k,a in((2,th[1]),(3,th[2])):
        d=cur('finger1-3.'+s,1)-cur('finger1-2.'+s);a1=np.cross(d,pal+np.array([0,-.8,0]));a1/=np.linalg.norm(a1);app(f'finger1-{k}.'+s,rot(a1,a),cur(f'finger1-{k}.'+s))
    P=np.zeros_like(v);Ph=np.c_[v,np.ones(len(v))]
    for j,n in enumerate(BN):
        k=W[:,j];ix=np.where(k>1e-5)[0]
        if len(ix):P[ix]+=(Ph[ix]@M[n].T)[:,:3]*k[ix,None]
    o=cur('wrist.'+s);return (P-o)*S
G=[];cx=lambda F:v[FV[F]].mean(1)[:,0]
for nme,side,kw in(('R','R',dict(cu=(.80,1.15,.75),th=(.35,.35,.45,.25),idx=(.42,.55,.35))),('L','L',dict(cu=(.62,.85,.55),th=(.15,.15,.25,.0)))):
    P=pose(side,**kw);F=f[cx(f)*(1 if side=='L' else -1)>0];t,tu=basetris(F);key,inv=np.unique(np.stack([t.ravel(),tu.ravel()],1),axis=0,return_inverse=True);tri=inv.ravel().reshape(-1,3)
    n=np.zeros_like(P);fc=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]])
    for k in range(3):np.add.at(n,t[:,k],fc)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12);u=UV[key[:,1]];uu=np.c_[(u[:,0]-.355)/.415,1-u[:,1]/.2075]
    # 같은 살갗, 다른 손 모양: 재장전할 때 이 사이를 부드럽게 잇는다
    alt={}
    for an,kk in ({'c':dict(cu=(.52,.70,.40),th=(.62,.42,.30,.42)),'h':dict(cu=(.72,1.20,.80),th=(.30,.30,.40,.25))} if side=='R' else {'m':dict(cu=(.86,1.22,.80),th=(.30,.30,.30,.10)),'o':dict(cu=(.16,.24,.14),th=(.02,.05,.05,.0))}).items():
        Q=pose(side,**kk);m=np.zeros_like(Q);fc=np.cross(Q[t[:,1]]-Q[t[:,0]],Q[t[:,2]]-Q[t[:,0]])
        for k in range(3):np.add.at(m,t[:,k],fc)
        m/=np.maximum(np.linalg.norm(m,axis=1,keepdims=True),1e-12);alt[an]=(Q[key[:,0]],m[key[:,0]])
    p=P[key[:,0]];print(nme,len(tri),p.min(0).round(3),p.max(0).round(3));G.append(dict(name='fp'+nme,p=p,n=n[key[:,0]],uv=uu,tri=tri,alt=alt))
json.dump([dict(name=g['name'],p=g['p'].ravel().round(6).tolist(),a=np.c_[g['uv'],g['n']*.25].ravel().round(6).tolist(),i=g['tri'].ravel().tolist(),t=[2400]) for g in G],open('work/g.json.fp','w'))
s=open('lod.mjs').read().replace("work/g.json'","work/g.json.fp'").replace("work/lod.json","work/lod.fp.json");open('lodfp.mjs','w').write(s);print(subprocess.run(['node','lodfp.mjs'],capture_output=True,text=True).stdout)
L=json.load(open('work/lod.fp.json'));np.savez('work/fp.npz',**{g['name']+'_'+k:g[k] for g in G for k in('p','n','uv')},**{g['name']+'_i':np.array(L[g['name']][0]) for g in G},**{f"{g['name']}_{a}{k}":g['alt'][a][j] for g in G for a in g['alt'] for j,k in((0,'p'),(1,'n'))})
# 손 그림(1024×512)
c=lin(rd(TEX+'skin_young_asian_male.jpg')[...,::-1]).astype(np.float32);u0,u1,v1=.355,.770,.2075;c=c[int((1-v1)*2048):,int(u0*2048):int(u1*2048)];m=np.median(c[c.shape[0]//3:c.shape[0]//2,c.shape[1]//3:],(0,1));c=c*(np.array([.50,.335,.235])/m)**.8*np.array([.80,.74,.68]);c=cv2.resize(c.astype(np.float32),(1024,512),interpolation=cv2.INTER_CUBIC)
# 살빛을 고른다: 붉고 푸른 얼룩을 걷어내고 햇볕에 그을린 한 빛깔로. 손가락 마디와 손톱 둘레의 붉은 기만 조금 남긴다
l0=np.maximum(c@np.array([.30,.55,.15],np.float32),1e-4)[...,None];hue=np.array([1.42,.88,.60],np.float32);hue/=hue@np.array([.30,.55,.15],np.float32);lb=cv2.GaussianBlur(l0[...,0],(0,0),26)[...,None];c=l0*(hue*.80+c/l0*.20)*(np.median(lb)/np.maximum(lb,1e-4))**.45*np.array([.80,.80,.80],np.float32)
L_=c.mean(2);b=cv2.GaussianBlur(L_,(0,0),10);cav=L_-b;rng=np.random.default_rng(3);ns=sum(cv2.resize(rng.random((k,2*k),dtype=np.float32),(1024,512),interpolation=cv2.INTER_CUBIC)*w for k,w in((9,.45),(28,.3),(110,.25)))
fine=cv2.resize(rng.random((512,1024),dtype=np.float32),(1024,512));c=c*(1+ (cav/(b+1e-3))*.7)[...,None];d=np.clip((ns-.52)*3.2,0,1)*.26+np.clip(-cav*9,0,.55);d=np.clip(d,0,.8)[...,None];c=c*(1-d)+np.array([.065,.045,.03])*d;c*=(.94+.12*fine)[...,None]
h=cav*9+fine*.10+ns*.15;nx=-cv2.Sobel(h.astype(np.float32),cv2.CV_32F,1,0,ksize=3)/8*4;ny=cv2.Sobel(h.astype(np.float32),cv2.CV_32F,0,1,ksize=3)/8*4
from PIL import Image
Image.fromarray((np.clip(srgb(c),0,1)*255+.5).astype(np.uint8)).save('work/hand.webp',quality=86,method=6)
nz=np.sqrt(1/(1+nx**2+ny**2));N=np.dstack([nx*nz,ny*nz,nz])*.5+.5;Image.fromarray((np.clip(N,0,1)*255+.5).astype(np.uint8)).save('work/handn.jpg',quality=86,subsampling=0)
