from scan import *;import sys,pickle
def tree(k,node,K,tilepx,seed=1):
    s=Scan(k);pr=s.prims(node);rng=np.random.default_rng(seed);out={}
    tw=[p for p in pr if 'twig' in p[0]['name'] or 'leaves' in p[0]['name']];wood=[p for p in pr if p not in tw and 'dead' not in p[0]['name']]
    m,P,N,U,I=tw[0];tri=I.reshape(-1,3);cen=P[tri].mean(1);print(k,len(tri),P.min(0),P.max(0))
    # 가려짐 격자
    vs=.22;mn=cen.min(0)-.4;dim=np.ceil((cen.max(0)+.4-mn)/vs).astype(int);ix=((cen-mn)/vs).astype(int);D=np.zeros(dim[::-1],np.float32);np.add.at(D,(ix[:,2],ix[:,1],ix[:,0]),1);D/=np.percentile(D[D>0],60)
    dirs=[]
    for i in range(26):
        y=1-(i+.5)/26*1.5;r=np.sqrt(max(0,1-y*y));a=i*2.399963;dirs.append([r*np.cos(a),y,r*np.sin(a),.35+max(y,0)])
    dirs=np.array(dirs,np.float32);O=np.zeros_like(D);D=np.ascontiguousarray(D);C.occl(fp(D),int(dim[0]),int(dim[1]),int(dim[2]),fp(dirs),len(dirs),ctypes.c_float(.36),fp(O));O=cv2.GaussianBlur(O.reshape(dim[2],-1),(3,3),0).reshape(O.shape)
    occ=O[ix[:,2],ix[:,1],ix[:,0]];lo,hi=np.percentile(occ,[2,98]);sh=.38+.78*np.clip((occ-lo)/(hi-lo),0,1);print('가려짐',lo,hi)
    # 가지 뭉치 나누기
    sm=cen[rng.choice(len(cen),60000)];c=sm[rng.choice(len(sm),K,replace=False)]
    for _ in range(30):
        d=((sm[:,None]-c[None])**2*np.array([1,1.9,1])).sum(2);l=d.argmin(1);c=np.array([sm[l==i].mean(0) if (l==i).any() else sm[rng.integers(len(sm))] for i in range(K)])
    lab=np.concatenate([(((q[:,None]-c[None])**2*np.array([1,1.9,1])).sum(2)).argmin(1) for q in np.array_split(cen,60)])
    T=rgba(s.tex(m));center=np.array([0,(cen[:,1].min()*.6+cen[:,1].max()*.4),0]);tiles=[]
    WT=[(P2[I2.reshape(-1,3)].reshape(-1,9),U2[I2.reshape(-1,3)].reshape(-1,6),N2[I2.reshape(-1,3)].reshape(-1,9),rgba(s.tex(m2)),P2[I2.reshape(-1,3)].mean(1)) for m2,P2,N2,U2,I2 in wood if 'bark' in m2['name'] or 'branches' in m2['name']]
    for i in range(K):
        q=lab==i;t=tri[q]
        if len(t)<50:continue
        p=cen[q];ce=p.mean(0);w,v=np.linalg.eigh(np.cov((p-ce).T));v=v[:,::-1]
        a=v[:,0]*np.sign(v[:,0]@(ce-center*np.array([0,1,0])-np.array([ce[0]*0,0,0]))+1e-9);
        # 카드 둘: 납작하게 누운 면과 선 면
        up0=np.array([0,1.,0]);side=np.cross(up0,a);side/=np.linalg.norm(side)+1e-9;a=a/np.linalg.norm(a);nrm=np.cross(side,a);nrm/=np.linalg.norm(nrm)
        LP=[(P[t].reshape(-1,9),U[t].reshape(-1,6),np.repeat(sh[q],3).reshape(-1,3),N[t].reshape(-1,9),T,0)]
        for WP,WU,WN,WTx,wc in WT:
            j=(np.abs((wc-ce)@np.stack([a,side,nrm],1))<np.array([2.4,2.4,1])*np.sqrt(w[::-1]+1e-6)[[0,1,2]]*1.05).all(1)
            if j.any():LP.append((WP[j],WU[j],np.full((j.sum(),3),.55),WN[j],WTx,0))
        for R in ([a,side,nrm],[a,nrm,side]):
            R=np.array(R);x=P[t].reshape(-1,3)@R[0];y=P[t].reshape(-1,3)@R[1];x0,x1=np.percentile(x,[.4,99.6]);y0,y1=np.percentile(y,[.4,99.6]);ox,oy=(x0+x1)/2,(y0+y1)/2;tp=min(tilepx,196/(x1-x0),150/(y1-y0));W=int(max((x1-x0)*tp,20))+4;H=int(max((y1-y0)*tp,16))+4
            c_,A,n=shoot(LP,R,ox,oy,tp,W,H);A=np.clip(A*1.75,0,1);z=ce@R[2];o=R[0]*ox+R[1]*oy+R[2]*z
            tiles.append(dict(im=np.dstack([bleed(c_,A),A*255]).clip(0,255).astype(np.uint8),o=o,r=R[0]*W/2/tp,u=R[1]*H/2/tp))
    out=dict(tiles=tiles,center=center,h=float(P[:,1].max()),wood=[(P2,N2,I2) for m2,P2,N2,U2,I2 in wood])
    # 멀리서 볼 두 장
    far=[]
    for R in ([[1,0,0],[0,1,0],[0,0,1]],[[0,0,-1],[0,1,0],[1,0,0]]):
        R=np.array(R,float);LP=[(P[tri].reshape(-1,9),U[tri].reshape(-1,6),np.repeat(sh,3).reshape(-1,3),N[tri].reshape(-1,9),T,0)]+[(P2[I2.reshape(-1,3)].reshape(-1,9),U2[I2.reshape(-1,3)].reshape(-1,6),np.full((len(I2)//3,3),.8),N2[I2.reshape(-1,3)].reshape(-1,9),rgba(s.tex(m2)),0) for m2,P2,N2,U2,I2 in wood]
        h=out['h'];x=P[tri].reshape(-1,3)@R[0];px=250/h;W=int((x.max()-x.min())*px)+4;c_,A,n=shoot(LP,R,(x.min()+x.max())/2,h/2,px,W,254);A=np.clip(A*1.4,0,1);far.append(dict(im=np.dstack([bleed(c_,A),A*255]).clip(0,255).astype(np.uint8),o=R[0]*(x.min()+x.max())/2+np.array([0,h/2,0]),r=R[0]*W/2/px,u=R[1]*127/px))
    out['far']=far;return out
if __name__=='__main__':
    a=tree('pine_tree_01',1,28,80,3);pickle.dump(a,open('out_pine_b.pkl','wb'));b=tree('pine_tree_01',2,30,71,5);pickle.dump(b,open('out_pine_c.pkl','wb'))
    print(sum(t['im'].shape[0]*t['im'].shape[1] for t in a['tiles'])/1e6,sum(t['im'].shape[0]*t['im'].shape[1] for t in b['tiles'])/1e6)
    S=np.full((560,1500,3),(150,140,130),np.uint8);x=0
    for t in a['far']+b['far']+a['tiles'][:8]:
        im=t['im'];h,w=im.shape[:2]
        if x+w>1500:break
        al=im[...,3:]/255;S[:h,x:x+w]=S[:h,x:x+w]*(1-al)+im[...,:3]*al;x+=w+6
    x=0;y=270
    for t in a['tiles'][8:]:
        im=t['im'];h,w=im.shape[:2]
        if x+w>1500:x=0;y+=150
        if y+h>560:break
        al=im[...,3:]/255;S[y:y+h,x:x+w]=S[y:y+h,x:x+w]*(1-al)+im[...,:3]*al;x+=w+6
    cv2.imwrite('pine.jpg',S)
