"""옷(같은 연결 구조로 남·여·누비), 손(쥔 손·편 손), 군화, 머리카락"""
from geo import *;import parts as Pt
nz=lambda w:w/np.maximum(w.sum(1,keepdims=True),1e-9)
pw=lambda x:nz((W[x['refs']]*x['w'][...,None]).sum(1).clip(0))
ow=lambda w:np.stack([w[:,[j for j,o in enumerate(OM) if o==b[0]]].sum(1) for b in BONES],1)
def uniq(t,tu):
    key,inv=np.unique(np.stack([t.ravel(),tu.ravel()],1),axis=0,return_inverse=True);return key,inv.ravel().reshape(-1,3)
def vn(p,t):
    n=np.zeros_like(p);f=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]])
    for k in range(3):np.add.at(n,t[:,k],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
out={}
# 옷
bodies=dict(m=macro('male','young','asian',.12,-.12,0,.35),f=macro('female','young','asian',-.05,-.05,0,.3))
C0=None
for k,mods in bodies.items():
    v=human(mods);ap,_,_=fit(v);o=proxy('outfit_male_casualsuit03',v);w=pw(o);P=ap(o['p'],w)
    if C0 is None:
        key,tri=uniq(o['t'],o['tu']);C0=(o['t'],key,tri);out['cl_uv']=o['uv'][key[:,1]];out['cl_tri']=tri;out['cl_hv']=key[:,0];out['cl_w']=ow(w)[key[:,0]]
        nl,lb=cc=Pt.cc(Pt.coo_matrix((np.ones(len(o['t'])*2),(np.r_[o['t'][:,0],o['t'][:,1]],np.r_[o['t'][:,1],o['t'][:,2]])),(len(P),len(P))),directed=False)
        # 위아래 옷 구분: 무게중심이 낮은 덩어리는 바지
        part=np.zeros(len(P),int)
        for c in range(nl):
            q=lb==c;part[q]=1 if P[q,1].min()<.5 else 0;print('조각',c,q.sum(),P[q].min(0).round(2),P[q].max(0).round(2))
        out['cl_part']=part[key[:,0]]
    n=vn(P,C0[0]);out['cl_'+k]=P[C0[1][:,0]];out['cln_'+k]=n[C0[1][:,0]]
    if k=='m':
        # 누비옷: 법선 방향으로 부풀린다(깃과 소매 끝은 덜)
        y=P[:,1];arm=abs(P[:,0])>.17;d=np.where(part==0,.019,.015)*np.where(arm&(y<.94),.4,1)*np.clip((1.47-y)/.06,0.15,1);Q=P+n*d[:,None];nq=vn(Q,C0[0]);out['cl_p']=Q[C0[1][:,0]];out['cln_p']=nq[C0[1][:,0]]
        VM=v
# 손
hands={}
for k,kw in dict(grip=dict(curl=(.75,1.05,.7),thumb=.42,curlL=(.62,1.22,.92),thumbL=(.95,.42,.30)),open=dict(curl=(.30,.38,.25),thumb=.18)).items():
    ap,_,_=fit(VM,**kw);P=ap(VM,W);f=np.where(np.isin(REG[FV[:,0]],[5,6]))[0]
    f=f[(UV[FU[f]][:,:,1].max(1)<.2)&(UV[FU[f]][:,:,0].min(1)>.34)];t,tu=basetris(f)
    if 'hd_tri' not in out:key,tri=uniq(t,tu);out['hd_tri']=tri;out['hd_uv']=UV[key[:,1]];out['hd_hv']=key[:,0];out['hd_w']=OW[key[:,0]];hk=key;ht=t
    n=vn(P,ht);out['hd_'+k]=P[hk[:,0]];out['hdn_'+k]=n[hk[:,0]]
print('hand',len(hk),len(ht),out['hd_uv'].min(0),out['hd_uv'].max(0))
# 군화
ap,_,_=fit(VM);s=proxy('shoes_shoes02',VM);w=pw(s);P=ap(s['p'],w);key,tri=uniq(s['t'],s['tu']);n=vn(P,s['t']);out.update(bt_tri=tri,bt_uv=s['uv'][key[:,1]],bt_hv=key[:,0],bt_w=ow(w)[key[:,0]],bt_m=P[key[:,0]],btn_m=n[key[:,0]]);print('boot',P.min(0),P.max(0))
# 머리카락(평균 머리에 맞춘다)
jh=joint(Pt.vA,'head____head')
for k,f in dict(short='short04',crew='short02',bun='rehmanpolanski_hair_bun_brown',bob='toigo_blunt_bob_with_bangs').items():
    h=proxy('hair_'+f,Pt.vA);P=(h['p']-jh)*S+BWd[BI['head']];key,tri=uniq(h['t'],h['tu']);n=vn(P,h['t']);out.update({f'hr_{k}_tri':tri,f'hr_{k}_uv':h['uv'][key[:,1]],f'hr_{k}_hv':key[:,0],f'hr_{k}_p':P[key[:,0]],f'hrn_{k}_p':n[key[:,0]]});print(k,len(key),len(tri),P.min(0).round(3),P.max(0).round(3))
np.savez('work/wear.npz',**out)
