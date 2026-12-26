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
add('head',H['uv'],tri,H['w'],{n:(H[n],nrm(H[n],tri,H['hv'])) for n in names},[2100,1050,260,90],.55,dict(names=names,eye=eye.round(5).tolist(),mouth=[H[n][MI].round(5).tolist() for n in names]),.45)
cl=lambda u:np.c_[u[:,0],1-u[:,1]]
add('cloth',cl(Z['cl_uv']),Z['cl_tri'],Z['cl_w'],{k:(Z['cl_'+k],Z['cln_'+k]) for k in'mfp'},[2300,1500,420,150],.35,dict(part=Z['cl_part'].tolist()),.35)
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
