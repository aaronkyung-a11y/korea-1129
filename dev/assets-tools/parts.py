"""사람 부품: 머리 16종(같은 연결 구조), 옷 3종, 손, 군화, 머리카락. 중간 결과를 work/*.npz 로 저장"""
from geo import *
import os,json
os.makedirs('work',exist_ok=True)
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
n=len(UV);e=np.concatenate([FU[:,[0,1]],FU[:,[1,2]],FU[:,[2,3]]]);_,lab=cc(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),directed=False)
hf=np.isin(REG[FV[:,0]],[0,1]);HL=[lab[FU[hf]].reshape(-1)[k] for k in[0]]
vA=human(macro('male','young','asian',.05,-.05,0,.35))
def isl(k):
    r={}
    for l in np.unique(lab[FU[hf][:,0]]):
        q=np.where(hf&(lab[FU[:,0]]==l))[0];r[l]=q
    s=sorted(r.values(),key=lambda q:-len(q));return s[k]
HEADF=isl(0);MOUTHF=[q for q in[isl(1)]][0];
neckl=lab[FU[np.where((REG[FV[:,0]]==1)&(UV[FU[:,0],0]<.6))[0][0],0]]
cy=vA[FV].mean(1)[:,1];NECKF=np.where((lab[FU[:,0]]==neckl)&(cy>4.75)&(abs(vA[FV].mean(1)[:,0])<1.25)&np.isin(REG[FV[:,0]],[0,1,2]))[0]
mz=vA[FV].mean(1);MOUTHF=MOUTHF[(mz[MOUTHF][:,2]>.95)&(abs(mz[MOUTHF][:,0])<.34)]
# ── 얼굴 텍스처 좌표: 앞얼굴에 해상도를 몰아준다 ──
D=.340;C=.483
def fx(v):
    d=v-C;a=.30;w=.085;return .5+.492*((1-a)*np.tanh(d/w)/np.tanh(D/w)+a*d/D)
def _cum():
    u=np.linspace(.636,1.0,2000);den=.55+3.1*np.exp(-((u-.875)/.078)**4);c=np.cumsum(den);c=(c-c[0])/(c[-1]-c[0]);return u,c
_u,_c=_cum()
def fy(u):return np.interp(u,_u,_c)*.848+.004
NY0,NY1=.862,.996;NX1=.86
def neckuv(p):
    a=np.arctan2(p[:,0],p[:,2]-.1);return a,p[:,1]
def headverts():
    """머리 정점: (원래 정점, uv정점) 쌍과 새 uv(왼쪽 위가 0,0)"""
    T=[];
    for F,k in((HEADF,0),(NECKF,1),(MOUTHF,2)):
        f=FV[F];u=FU[F]
        for q in((0,1,2),(0,2,3)):
            for a,b in zip(f[:,q],u[:,q]):T.append([(a[i],b[i],k) for i in range(3)])
    T=np.array(T).reshape(-1,3);return T
HT=headverts();key,inv=np.unique(HT,axis=0,return_inverse=True);HI=inv.ravel().reshape(-1,3)
uvh=np.zeros((len(key),2));k0=key[:,2]==0;uvh[k0,0]=fx(UV[key[k0,1],1]);uvh[k0,1]=fy(UV[key[k0,1],0])
k1=key[:,2]==1;a,yy=neckuv(vA[key[k1,0]]);ymn,ymx=yy.min(),yy.max();uvh[k1,0]=(a/(2*np.pi)+.5)*NX1*.98+.006;uvh[k1,1]=NY0+(ymx-yy)/(ymx-ymn)*(NY1-NY0)
uvh[key[:,2]==2]=[.990,.990]
# 목 뒤 이음매(각도가 한 바퀴 도는 곳)의 삼각형은 버리지 않고 끝으로 붙인다
tri=[];extra=[];euv=[];m={}
for t in HI:
    if key[t[0],2]==1 and uvh[t,0].max()-uvh[t,0].min()>.45:
        q=[]
        for i in t:
            if uvh[i,0]<.4:
                if i not in m:m[i]=len(key)+len(extra);extra.append(key[i]);euv.append([uvh[i,0]+NX1*.98,uvh[i,1]])
                q.append(m[i])
            else:q.append(i)
        tri.append(q)
    else:tri.append(list(t))
HI=np.array(tri);key=np.concatenate([key,np.array(extra).reshape(-1,3)]) if extra else key;uvh=np.concatenate([uvh,np.array(euv)]) if extra else uvh
HV=key[:,0].astype(int);HU=key[:,1].astype(int);HK=key[:,2]
print('head',len(HV),len(HI),'neck y',ymn,ymx)
# ── 머리 16종 ──
E=lambda n,w:[(f'eyes/l-eye-{n}',w),(f'eyes/r-eye-{n}',w)]
CK=lambda n,w:[(f'cheek/l-cheek-{n}',w),(f'cheek/r-cheek-{n}',w)]
ER=lambda n,w:[(f'ears/l-ear-{n}',w),(f'ears/r-ear-{n}',w)]
# v1.2: 반듯한 얼굴을 바탕으로 두고, 사람마다 조금씩만 다르게 한다
HEADS=[
 ('kr_a',macro('male','young','asian',.10,-.20,0,.95)+[('head/head-oval',.42),('head/head-invertedtriangular',.18)]),
 ('kr_b',macro('male','young','asian',.05,.10,0,.90)+[('head/head-round',.55),('nose/nose-volume-incr',.22),('nose/nose-scale-vert-decr',.25),('mouth/mouth-scale-horiz-decr',.15)]+E('eyefold-angle-down',.45)+E('height2-decr',.15)+CK('volume-incr',.18)),
 ('kr_c',macro('male','young','asian',.45,0,0,.90)+[('head/head-square',.72),('chin/chin-width-incr',.45),('chin/chin-height-incr',.15),('eyebrows/eyebrows-angle-down',.25),('mouth/mouth-scale-horiz-incr',.30),('nose/nose-width3-incr',.25)]+E('height2-decr',.18)),
 ('kr_d',macro('male','young','asian',-.1,-.1,0,.95,mix={'young':.84,'child':.16})+[('head/head-oval',.25),('head/head-round',.20),('nose/nose-scale-depth-decr',.20),('nose/nose-point-up',.20)]+ER('wing-incr',.35)),
 ('kr_e',macro('male','young','asian',.25,-.10,0,.85,mix={'young':.86,'old':.14})+[('head/head-rectangular',.65),('head/head-scale-vert-incr',.15),('nose/nose-scale-vert-incr',.30),('nose/nose-hump-incr',.30),('chin/chin-height-incr',.20)]+CK('bones-incr',.45)+CK('volume-decr',.30)+E('trans-in',.12)),
 ('kr_f',macro('male','young','asian',.1,-.20,0,.95)+[('head/head-scale-vert-incr',.20),('head/head-triangular',.0),('head/head-invertedtriangular',.45),('nose/nose-scale-vert-incr',.20),('nose/nose-point-down',.12)]+E('eyefold-convex',.3)+E('corner2-up',.45)),
 ('kr_g',macro('male','young','asian',.2,.10,0,.70,mix={'young':.68,'old':.32})+[('head/head-square',.45),('head/head-round',.25),('nose/nose-volume-incr',.35),('nose/nose-width3-incr',.35),('mouth/mouth-scale-horiz-incr',.20)]+E('bag-incr',.20)+E('height2-decr',.15)),
 ('kr_h',macro('male','young','asian',.05,-.25,0,.90)+[('head/head-diamond',.60),('nose/nose-hump-incr',.12),('nose/nose-width2-incr',.2)]+CK('bones-incr',.55)+CK('volume-decr',.35)+E('corner1-up',.35)+E('trans-out',.12)),
 ('us_a',macro('male','young','caucasian',.25,-.1,0,.90)+[('head/head-rectangular',.18)]),
 ('us_b',macro('male','young','caucasian',.4,.10,0,.80,mix={'young':.85,'old':.15})+[('head/head-square',.32),('chin/chin-width-incr',.22)]),
 ('us_c',macro('male','young','african',.35,-.05,0,.90)+[('head/head-oval',.25)]),
 ('kr_w',macro('female','young','asian',0,-.1,0,.95)+[('head/head-oval',.35),('mouth/mouth-scale-horiz-decr',.05)]),
 ('kr_x',macro('female','young','asian',0,.10,0,.45,mix={'young':.62,'old':.38})+[('head/head-round',.20)]+CK('bones-incr',.2)),
 ('kr_o',macro('male','old','asian',-.4,-.3,0,.35)+CK('volume-decr',.35)+CK('bones-incr',.3)+E('bag-incr',.3)),
 ('kr_p',macro('female','old','asian',-.4,-.1,0,.3)+CK('volume-decr',.2)+E('bag-incr',.3)),
 ('kr_k',macro('female','child','asian',0,0,0,.6,mix={'child':.85,'young':.15})+[('head/head-round',.2)]),
]
if __name__=='__main__':
    apA,_,_=fit(vA);PA=apA(vA,W);avg=PA[HV]
    hdJ=BWd[BI['head']]
    # 모자·머리카락이 맞도록 이마 위와 뒤통수는 평균 머리에 붙인다
    y,z=avg[:,1]-hdJ[1],avg[:,2]-hdJ[2]
    ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
    scalp=np.maximum(ss(.088,.125,y),ss(.03,-.03,z)*ss(-.02,.03,y))
    neckm=ss(-.05,-.095,y)
    out={}
    MEN=('kr_a','kr_b','kr_c','kr_d','kr_e','kr_f','kr_g','kr_h','kr_o')
    NAR=dict(kr_a=.95,kr_b=.96,kr_c=.965,kr_d=.96,kr_e=.96,kr_f=.955,kr_g=.955,kr_h=.965,kr_o=.97,us_a=.955,us_b=.965,us_c=.955,kr_w=.935,kr_x=.95)
    # 사람마다 다른 정도: 콧대, 콧방울, 입술, 눈, 턱
    VAR=dict(kr_a=(1.,1.,.9,1.,1.),kr_b=(.7,.6,1.1,.9,.8),kr_c=(.9,.7,.8,.8,.8),kr_d=(.8,.9,1.1,1.2,1.),kr_e=(1.1,.8,.7,.8,.9),kr_f=(1.1,1.1,.9,1.1,1.1),kr_g=(.8,.6,.7,.7,.7),kr_h=(.9,.8,1.,1.05,1.1),kr_o=(.7,.4,.5,.4,.4),us_a=(.2,.7,.7,.5,.7),us_b=(.2,.5,.6,.4,.6),us_c=(.5,.5,.0,.5,.7),kr_w=(.7,1.,1.,1.,.9),kr_x=(.6,.6,.7,.6,.5),kr_p=(.4,.4,.4,.3,.3),kr_k=(.2,.5,.6,.6,.4))
    def ANG(n):
        b,w,l,e,j=VAR[n];K=n[:2]=='kr'
        return [('nose/nose-greek-incr',.55*b),('nose/nose-hump-decr',.20*b),('nose/nose-width1-decr',.30*b),('nose/nose-width2-decr',.45*w),('nose/nose-width3-decr',.55*w),('nose/nose-point-width-decr',.60*w),('nose/nose-nostrils-width-decr',.40*w),('nose/nose-flaring-decr',.45*w),('nose/nose-volume-decr',.30*w),('nose/nose-base-up',.18*b),('nose/nose-point-up',.10*b),
          ('mouth/mouth-trans-up',.28*l),('mouth/mouth-scale-horiz-incr',.22*l),('mouth/mouth-cupidsbow-incr',.35*l),('mouth/mouth-scale-depth-decr',(.62 if K else .3)*l),('mouth/mouth-upperlip-volume-decr',(.85 if K else .1)*l),('mouth/mouth-upperlip-height-decr',(.45 if K else 0)*l),('mouth/mouth-lowerlip-volume-decr',(.55 if K else .18)*l),('mouth/mouth-lowerlip-height-decr',(.20 if K else 0)*l),('mouth/mouth-philtrum-volume-decr',.10*l),('mouth/mouth-angles-up',.10*l),
          ('chin/chin-width-decr',.22*j),('chin/chin-prominent-incr',.22*j),('chin/chin-prognathism-decr',.15*j),('chin/chin-bones-incr',.18*j),('head/head-fat-decr',.30*j),('forehead/forehead-temple-incr',.12*j)]+E('scale-incr',.22*e)+E('height2-incr',.12*e)+E('height1-incr',.10*e)+E('bag-decr',.45*e)+CK('volume-decr',.14*j)+CK('bones-incr',.10*j)+([('neck/neck-scale-horiz-incr',.30),('eyebrows/eyebrows-trans-forward',.20 if K else .05),('eyebrows/eyebrows-trans-down',.14),('head/head-square',.16),('chin/chin-width-incr',.16),('chin/chin-height-incr',.12)] if n not in('kr_w','kr_x','kr_p','kr_k','kr_o') else [])
    for nme,mods in HEADS:
        v=human(mods+ANG(nme));jh=joint(v,'head____head');hs=S*(1.0 if nme!='kr_k' else 1.12)
        if nme in('kr_w','kr_x','kr_p'):hs*=1.03
        P=(v[HV]-jh)*hs+hdJ;fw=ss(-.035,.045,P[:,2]-hdJ[2])*ss(-.10,-.06,P[:,1]-hdJ[1]);P[:,0]*=1+(NAR.get(nme,1)-1)*fw
        # 목은 옷깃 안으로 들어가야 하므로 아래쪽은 평균에
        k=np.maximum(scalp,neckm)[:,None];P=P*(1-k)+avg*k
        out[nme]=P;ey=[(joint(v,b)-jh)*hs+hdJ for b in('eye.L____head','eye.R____head')]
        ep=proxy('eyes_high-poly',v)['p'];L=ep[ep[:,0]>0];L=L.copy();cen=(L.max(0)+L.min(0))/2;r=(L[:,0].max()-L[:,0].min())/2
        # 앞쪽 반구만 있는 모형이므로 중심은 정점 구 맞춤으로
        A_=np.c_[2*L,np.ones(len(L))];b_=(L**2).sum(1);x_=np.linalg.lstsq(A_,b_,rcond=None)[0];cen=x_[:3];r=np.sqrt(x_[3]+(cen**2).sum())
        eq=(cen-jh)*hs+hdJ;eq[0]*=1+(NAR.get(nme,1)-1)*1.;out[nme+'_eye']=np.array([*eq,r*hs]);print(nme,'eye',out[nme+'_eye'].round(4))
        np.savez(f'work/raw_{nme}.npz',v=v,hs=hs,jh=jh)
    # 가중치: 턱·눈꺼풀·눈썹 포함
    w=OW[HV].copy();w[HK==1]*=1
    np.savez('work/heads.npz',uv=uvh,tri=HI,w=w,avg=avg,hv=HV,hu=HU,hk=HK,scalp=scalp,**out)
