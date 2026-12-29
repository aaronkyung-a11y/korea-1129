"""LOD 계산 전 단계: 부품을 하나의 표로 모은다"""
from geo import *;import json
import parts as Pt
AW,AH=4096,2048;H=np.load('work/heads.npz');Z=np.load('work/wear.npz')
def nrm(p,t,hv):
    n=np.zeros((hv.max()+1,3));f=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]])
    for k in range(3):np.add.at(n,hv[t[:,k]],f)
    n=n[hv];return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
G=[]
def add(name,uv,tri,w,var,targets,uvw=1.,extra=None,nw=.3):G.append(dict(name=name,uv=uv,tri=tri,w=w,var=var,targets=targets,uvw=uvw,extra=extra or {},nw=nw))
# 머리: uv는 512칸 안 0..1 (칸 번호는 실행 때 더한다)
names=[h[0] for h in Pt.HEADS];tri=H['tri'];avg=H['avg'];cen=avg[tri].mean(1);keep=~((H['hk'][tri[:,0]]==1)&((cen[:,1]<1.395)|(abs(cen[:,0])>.105)|((cen[:,2]<-.03)&(cen[:,1]<1.44))));tri=tri[keep]
eye=np.array([H[n+'_eye'] for n in names]);MI=int(np.argmin(np.linalg.norm(Pt.vA[H['hv']]-np.array([0,6.2,1.45]),axis=1)))
# 표정: 얼굴 근육 단위(MakeHuman faceunits01, CC0)를 섞은 일곱 가지. 자리와 법선의 차이만 담는다
FU_='/home/claude/assets/mh2/x_faceunits01/targets/faceunits/'
def unit(n):
    d=np.zeros((len(P0),3))
    for l in open(FU_+n+'.target'):
        q=l.split()
        if len(q)==4 and not l.startswith('#'):d[int(q[0])]=[float(x) for x in q[1:]]
    return d
LR=lambda n,w:[(n+'Left',w),(n+'Right',w)]
EXP=[LR('mouthLowerDown',.75)+LR('mouthUpperUp',.45),
 [('mouthFunnel',.80),('mouthPucker',.45)],
 LR('mouthStretch',.75)+LR('mouthSmile',.25)+LR('mouthLowerDown',.35)+LR('mouthUpperUp',.2),
 [('browInnerUp',1.0)]+LR('browOuterUp',.45)+LR('eyeWide',.9)+LR('mouthStretch',.30),
 LR('browDown',1.1)+LR('eyeSquint',.60)+LR('noseSneer',.55)+LR('mouthPress',.45)+LR('cheekSquint',.4),
 LR('mouthSmile',.85)+LR('cheekSquint',.7)+LR('eyeSquint',.30)+LR('mouthDimple',.3),
 [('browInnerUp',.9),('mouthShrugLower',.35)]+LR('browDown',.35)+LR('mouthFrown',.85)+LR('eyeSquint',.35)]
# 입 자리: 두 입술이 맞닿는 곳에서 잰다(얼굴마다 다르다)
_up=sum(unit(n) for n in('mouthUpperUpLeft','mouthUpperUpRight'))[H['hv']];_U=np.where((abs(avg[:,0])<.004)&(H['hk']==0)&(avg[:,2]>.08)&(_up[:,1]>.02))[0]
def mouthp(n):
    P=H[n][_U];u=P[np.argmin(P[:,1])];return [0.,round(float(u[1])-.0075,5),round(float(u[2])+.0009,5)]
HV_=H['hv'];n0_=nrm(avg,tri,HV_);XV={}
for i_,L_ in enumerate(EXP):
    d=sum(unit(n)*w for n,w in L_)[HV_]*S;XV[f'x{i_}']=(d,nrm(avg+d,tri,HV_)-n0_);print('표정',i_,'가장 큰 움직임(mm)',(np.linalg.norm(d,axis=1).max()*1000).round(1))
add('head',H['uv'],tri,H['w'],{**{n:(H[n],nrm(H[n],tri,H['hv'])) for n in names},**XV},[5600,1500,280,90],.55,dict(names=names,eye=eye.round(5).tolist(),mouth=[mouthp(n) for n in names]),.45)
cl=lambda u:np.c_[u[:,0],1-u[:,1]]
DR=np.load('work/drape.npz');Z=dict(Z)
for k,d in(('m','field'),('p','quilt'),('f','field')):
    Z['cl_'+k]=Z['cl_'+k]+DR[d+'_d'];Z['cln_'+k]=nrm(Z['cl_'+k],Z['cl_tri'],Z['cl_hv'])
# 옷깃·앞섶·바짓단의 가장자리가 톱니처럼 들쭉날쭉하지 않게 가장자리를 따라 고른다(깃 끝 같은 모서리는 둔다)
def rim(Z,it=10):
    hv=Z['cl_hv'];t=hv[Z['cl_tri']];e=np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);u,c=np.unique(e,axis=0,return_counts=True);b=u[c==1];nb={}
    for a,q in b:nb.setdefault(a,[]).append(q);nb.setdefault(q,[]).append(a)
    v=np.array([a for a in nb if len(nb[a])==2]);A=np.array([nb[a] for a in v]);fi=np.zeros(hv.max()+1,int);fi[hv]=np.arange(len(hv))
    for k in 'mfp':
        P=Z['cl_'+k][fi].copy();d0=P[v]-P[A[:,0]];d1=P[A[:,1]]-P[v];cs=(d0*d1).sum(1)/np.maximum(np.linalg.norm(d0,axis=1)*np.linalg.norm(d1,axis=1),1e-9);f=((cs>np.cos(np.radians(62)))&~((abs(P[v,0])<.05)&(P[v,1]<1.335)&(P[v,1]>.80)&(P[v,2]>0)))[:,None];P0=P.copy()
        for _ in range(it):P[v]=np.where(f,P[v]*.5+.25*(P[A[:,0]]+P[A[:,1]]),P[v])
        print('가장자리',k,len(v),'모서리',int((~f).sum()),'가장 크게(mm)',(np.linalg.norm(P-P0,axis=1).max()*1000).round(1));Z['cl_'+k]=P[hv];Z['cln_'+k]=nrm(Z['cl_'+k],Z['cl_tri'],hv)
rim(Z)
# 어깨·사타구니 이음에서 뼈 무게가 뚝 끊기지 않게 고른다
def _sw(W,T,it=9):
    key,inv=np.unique(np.round(Z['cl_m'],4),axis=0,return_inverse=True);inv=inv.reshape(-1);n=len(key);A=np.zeros((n,W.shape[1]));c=np.bincount(inv,minlength=n)[:,None];np.add.at(A,inv,W);A/=c;t=inv[T];e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);d=np.bincount(e.ravel(),minlength=n)[:,None]
    for _ in range(it):
        B=np.zeros_like(A);np.add.at(B,e[:,0],A[e[:,1]]);np.add.at(B,e[:,1],A[e[:,0]]);A=A*.5+.5*B/np.maximum(d,1)
    R=(A/A.sum(1,keepdims=True))[inv];k=np.clip((Z['cl_m'][:,1:2]-1.38)/.05,0,1)*np.clip((.125-abs(Z['cl_m'][:,0:1]))/.03,0,1);k=np.maximum(k,np.clip((.118-abs(Z['cl_m'][:,0:1]))/.035,0,1)*np.clip((Z['cl_m'][:,1:2]-1.1)/.08,0,1));return R*(1-k)+W*k
Z['cl_w']=_sw(Z['cl_w'],Z['cl_tri'])
# 팔을 앞으로 모으면 어깨 옷도 따라온다: 어깨 바깥쪽을 팔에 더 맡긴다
A_=[BI[b] for b in('uaL','laL','haL','uaR','laR','haR')];a=Z['cl_w'][:,A_].sum(1);t=np.clip((a-.06)/.50,0,1);t=t*t*(3-2*t);o=np.ones(len(a));m=Z['cl_m'];g=np.clip((m[:,1]-1.24)/.08,0,1)*np.clip((abs(m[:,0])-.105)/.03,0,1);b=a*(1-g)+t*g
for j in range(Z['cl_w'].shape[1]):Z['cl_w'][:,j]*=np.where(j in A_,b/np.maximum(a,1e-6),(1-b)/np.maximum(1-a,1e-6))
Z['cl_w']/=Z['cl_w'].sum(1,keepdims=True)
add('cloth',cl(Z['cl_uv']),Z['cl_tri'],Z['cl_w'],{k:(Z['cl_'+k],Z['cln_'+k]) for k in'mfp'},[2900,1700,440,150],.35,dict(part=Z['cl_part'].tolist()),.35)
u0,u1,v0,v1=.355,.770,0,.2075;u=Z['hd_uv'];hu=np.c_[(u[:,0]-u0)/(u1-u0)*512/1024,(1-(u[:,1]-v0)/(v1-v0))*256/1024]
add('hand',hu,Z['hd_tri'],Z['hd_w'],{k:(Z['hd_'+k],Z['hdn_'+k]) for k in('grip','open')},[1500,760,130,36],.2,None,.25)
bu=cl(Z['bt_uv'])*.25+[.5,0];add('boot',bu,Z['bt_tri'],Z['bt_w'],dict(m=(Z['bt_m'],Z['btn_m'])),[900,520,150,48],.2,None,.25)
for k,(ox,oy),tg in(('short',(.75,0),[1050,800,240,90]),('bun',(0,.25),[1900,1000,240,90]),('bob',(.25,.25),[2000,1050,260,90])):
    uv=cl(Z[f'hr_{k}_uv'])*.25+[ox,oy];w=np.zeros((len(uv),len(BONES)));w[:,BI['head']]=1;add('hair_'+k,uv,Z[f'hr_{k}_tri'],w,dict(p=(Z[f'hr_{k}_p'],Z[f'hrn_{k}_p'])),tg,.25,None,.25)
np.savez('work/g.npz',**{f'{i}_{k}':v for i,g in enumerate(G) for k,v in dict(uv=g['uv'],tri=g['tri'],w=g['w'],**{'P_'+a:b[0] for a,b in g['var'].items()},**{'N_'+a:b[1] for a,b in g['var'].items()}).items()})
J=[]
for g in G:
    p0,n0=next(iter(g['var'].values()))
    if g['name']=='head':p0=avg;n0=nrm(avg,tri,H['hv'])
    J.append(dict(name=g['name'],p=np.round(p0,6).ravel().tolist(),a=np.c_[g['uv']*g['uvw']*2,n0*g['nw']].round(6).ravel().tolist(),i=g['tri'].ravel().tolist(),t=g['targets'],vars=list(g['var']),extra=g['extra']))
json.dump(J,open('work/g.json','w'))
