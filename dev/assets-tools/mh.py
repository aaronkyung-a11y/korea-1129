from pk import *
import numpy as np
BM,B=pack('base.pack');TM_,TA=targets()
P0=B['positions'].reshape(-1,3).astype(np.float64);FV=B['faceVerts'].reshape(-1,4);FU=B['faceUVs'].reshape(-1,4);UV=B['uvs'].reshape(-1,2).astype(np.float64);REG=B['regions']
def human(mods):
    v=P0.copy()
    for n,w in mods:
        s,c,q=TM_['targets'][n];v[TA['idx'][s:s+c]]+=TA['d'][s:s+c]*q*w
    return v
def macro(g,age,race,muscle=0,weight=0,h=0,pr=0,mix=None):
    """muscle -1..1, weight -1..1, h -1..1(키), pr 0..1 이상 비율, mix: 나이 섞기 {'young':.6,'old':.4}"""
    out=[];ages=mix or {age:1};races=race if isinstance(race,dict) else {race:1}
    mu={'averagemuscle':1-abs(muscle),('maxmuscle' if muscle>0 else 'minmuscle'):abs(muscle)};we={'averageweight':1-abs(weight),('maxweight' if weight>0 else 'minweight'):abs(weight)}
    for a,aw in ages.items():
        for r,rw in races.items():out.append((f'macrodetails/{r}-{g}-{a}',aw*rw))
        for m,mw in mu.items():
            for w,ww in we.items():
                k=aw*mw*ww
                if k<1e-6:continue
                for n,kk in((f'macrodetails/universal-{g}-{a}-{m}-{w}',k),(f'macrodetails/height/{g}-{a}-{m}-{w}-'+('maxheight' if h>0 else 'minheight'),k*abs(h)),(f'macrodetails/proportions/{g}-{a}-{m}-{w}-idealproportions',k*pr)):
                    if n in TM_['targets'] and kk>1e-6:out.append((n,kk))
    return out
def proxy(f,v,wt=False):
    m,a=pack('proxies/'+f+'.pack');r=a['refs'].reshape(-1,3);w=a['weights'].reshape(-1,3).astype(np.float64);o=a['offsets'].reshape(-1,3).astype(np.float64)
    s=np.array([abs(v[x][i]-v[y][i])/d for i,(x,y,d) in enumerate(m['scale'])]) if m.get('scale') else np.ones(3)
    p=(v[r]*w[...,None]).sum(1)+o*s
    fs=[int(x) for x in a['faceSizes']];fv=a['faceVerts'];fu=a['faceUVs'];uv=a['uvs'].reshape(-1,2).astype(np.float64);T=[];U=[];k=0
    for n in fs:
        q=fv[k:k+n];u=fu[k:k+n]
        for j in range(1,n-1):T.append((q[0],q[j],q[j+1]));U.append((u[0],u[j],u[j+1]))
        k+=n
    return dict(p=p,t=np.array(T),tu=np.array(U),uv=uv,refs=r,w=w,dele=a['deleteVerts'],mat=m.get('material'))
def basetris(keep=None):
    T=[];U=[]
    f=FV if keep is None else FV[keep];u=FU if keep is None else FU[keep]
    return np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]),np.concatenate([u[:,[0,1,2]],u[:,[0,2,3]]])
# 뼈 가중치
WO,WB,WV=B['wOff'],B['wBone'],B['wVal'];BN=[b['name'] for b in BM['bones']]
W=np.zeros((len(P0),len(BN)));
for i in range(len(P0)):W[i,WB[WO[i]:WO[i+1]]]=WV[WO[i]:WO[i+1]]
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
def joint(v,n):return v[BM['joints'][n]].mean(0)
def bone(v,n):
    b=next(x for x in BM['bones'] if x['name']==n);return joint(v,b['head']),joint(v,b['tail'])
