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
HEADS=[
 ('kr_a',macro('male','young','asian',.05,-.35,0,.3)+[('head/head-oval',.35)]+CK('bones-incr',.35)+E('height2-decr',.15)+[('nose/nose-scale-vert-decr',.2),('chin/chin-width-decr',.2)]),
 ('kr_b',macro('male','young','asian',0,.35,0,.2)+[('head/head-round',.5),('nose/nose-volume-incr',.25),('mouth/mouth-lowerlip-volume-decr',.3)]+E('eyefold-angle-down',.4)),
 ('kr_c',macro('male','young','asian',.5,0,0,.3)+[('head/head-square',.5),('chin/chin-width-incr',.35),('chin/chin-prominent-incr',.25),('eyebrows/eyebrows-angle-down',.35),('mouth/mouth-scale-horiz-incr',.2)]+E('height2-decr',.3)),
 ('kr_d',macro('male','young','asian',-.2,-.1,0,.3,mix={'young':.72,'child':.28})+[('head/head-oval',.2),('nose/nose-scale-depth-decr',.25)]+ER('wing-incr',.5)),
 ('kr_e',macro('male','young','asian',.3,-.1,0,.1,mix={'young':.68,'old':.32})+[('head/head-rectangular',.4),('nose/nose-hump-incr',.25),('forehead/forehead-scale-vert-incr',.15)]+CK('bones-incr',.4)+E('bag-incr',.4)),
 ('kr_f',macro('male','young','asian',.1,-.25,0,.4,mix={'young':.82,'old':.18})+[('head/head-scale-vert-incr',.3),('nose/nose-point-up',.2),('nose/nose-scale-vert-incr',.2),('chin/chin-height-incr',.25)]+E('eyefold-convex',.4)),
 ('kr_g',macro('male','young','asian',.1,.15,0,.1,mix={'young':.45,'old':.55})+[('head/head-square',.25),('nose/nose-volume-incr',.35),('mouth/mouth-angles-down',.05)]+E('bag-incr',.6)+E('height2-decr',.25)),
 ('kr_h',macro('male','young','asian',0,-.45,0,.2)+[('head/head-diamond',.5),('nose/nose-width3-incr',.3),('mouth/mouth-scale-vert-incr',.15)]+CK('bones-incr',.7)+CK('volume-decr',.4)+E('corner1-up',.3)),
 ('us_a',macro('male','young','caucasian',.25,-.1,0,.3)+[('head/head-rectangular',.25),('nose/nose-hump-incr',.2)]),
 ('us_b',macro('male','young','caucasian',.4,.15,0,.2,mix={'young':.75,'old':.25})+[('head/head-square',.45),('chin/chin-width-incr',.4),('nose/nose-scale-depth-incr',.2)]+E('bag-incr',.3)),
 ('us_c',macro('male','young','african',.35,-.05,0,.3)+[('head/head-oval',.25)]),
 ('kr_w',macro('female','young','asian',0,-.1,0,.4)+[('head/head-oval',.35),('mouth/mouth-scale-horiz-decr',.15)]),
 ('kr_x',macro('female','young','asian',0,.15,0,.1,mix={'young':.45,'old':.55})+[('head/head-round',.35)]+CK('bones-incr',.4)+E('bag-incr',.3)),
 ('kr_o',macro('male','old','asian',-.4,-.4,0,0)+CK('volume-decr',.5)+CK('bones-incr',.4)+E('bag-incr',.6)+[('mouth/mouth-angles-down',.08)]),
 ('kr_p',macro('female','old','asian',-.4,-.1,0,0)+CK('volume-decr',.3)+E('bag-incr',.5)),
 ('kr_k',macro('female','child','asian',0,0,0,.3,mix={'child':.85,'young':.15})+[('head/head-round',.3)]),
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
    LP=dict(kr_a=.70,kr_b=.55,kr_c=.95,kr_d=.60,kr_e=.95,kr_f=.80,kr_g=1.,kr_h=.75,kr_o=.9,us_a=.45,us_b=.6,us_c=0) # 입술 두께를 줄이는 정도
    NW=dict(kr_a=.55,kr_b=.15,kr_c=.25,kr_d=.35,kr_e=.45,kr_f=.65,kr_g=.15,kr_h=.20,kr_o=.3,us_a=.25,us_b=.1) # 콧방울과 코끝을 좁히는 정도
    # v1.1: 볼살을 빼고 광대·눈썹뼈·턱을 세운다. 얼굴 폭은 재어 둔 한국 남자 평균(광대 사이 약 148mm)에 맞춘다
    LEAN=dict(kr_a=1.,kr_b=.75,kr_c=.95,kr_d=.65,kr_e=1.05,kr_f=1.,kr_g=.85,kr_h=.9,kr_o=.5,us_a=.95,us_b=.85,us_c=.8)
    def BONE(n):
        k=LEAN.get(n,0)
        if not k:return []
        return [('head/head-fat-decr',.50*k),('eyebrows/eyebrows-trans-forward',.55*k),('eyebrows/eyebrows-trans-down',.18*k),('chin/chin-bones-incr',.30*k),('chin/chin-prominent-incr',.18*k),('neck/neck-scale-horiz-incr',.25*k),('mouth/mouth-laugh-lines-in',.35*k),('mouth/mouth-angles-down',.10*k),('mouth/mouth-philtrum-volume-incr',.15*k)]+CK('volume-decr',.38*k)+CK('bones-incr',.22*k)+CK('inner-decr',.25*k)+E('height2-decr',.10*k)+E('push2-in',.25*k)
    NAR=dict(kr_a=.935,kr_b=.94,kr_c=.955,kr_d=.955,kr_e=.95,kr_f=.95,kr_g=.93,kr_h=.965,kr_o=.96,us_a=.935,us_b=.95,us_c=.94)
    # 입술을 얇게, 코끝과 콧방울을 덜 뭉툭하게, 콧대를 조금 세우고 눈두덩을 살짝 도톰하게
    ANG=lambda n:BONE(n)+([('mouth/mouth-upperlip-volume-decr',1.05*LP[n]),('mouth/mouth-lowerlip-volume-decr',.70*LP[n]),('mouth/mouth-upperlip-height-decr',1.0*LP[n]),('mouth/mouth-lowerlip-height-decr',.55*LP[n]),('mouth/mouth-scale-depth-decr',.55*LP[n]),('mouth/mouth-scale-vert-decr',.28*LP[n]),('mouth/mouth-upperlip-middle-up',-.0*LP[n])] if n in LP else [])+([('nose/nose-point-width-decr',.80*NW[n]),('nose/nose-volume-decr',.55*NW[n]),('nose/nose-width3-decr',.45*NW[n]),('nose/nose-width2-decr',.25+.35*NW[n]),('nose/nose-width1-decr',.20+.25*NW[n]),('nose/nose-nostrils-width-decr',.35*NW[n])] if n in NW else [])+([('nose/nose-greek-incr',.18),('mouth/mouth-philtrum-volume-incr',.25)]+E('height2-decr',.10)+E('height1-decr',.12)+E('eyefold-convex',.18) if n in MEN else [])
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
