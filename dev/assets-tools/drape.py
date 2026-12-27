"""옷을 몸 위에서 실제로 늘어뜨려 주름을 만든다. 결과: 낮은 그물의 새 자리와, 그림 칸마다의 법선·깊이"""
import numpy as np,ctypes,cv2,sys,time
from ras import *
from loose import loosen
C=ctypes.CDLL('./cloth.so');f=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_float));ip=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_int))
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def vn(p,t):
    n=np.zeros_like(p);c=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]])
    for k in range(3):n+=np.stack([np.bincount(t[:,k],c[:,q],len(p)) for q in range(3)],1)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def edges(t):
    e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);o=np.concatenate([t[:,2],t[:,0],t[:,1]]);s=np.sort(e,1);k=s[:,0]*(1<<32)+s[:,1];r=np.argsort(k,kind='stable');k,s,o=k[r],s[r],o[r];u,i,c=np.unique(k,return_index=True,return_counts=True);E=s[i];d=i[c==2];return E.astype(np.int32),np.stack([o[d],o[d+1]],1).astype(np.int32)
def split(t,*A):
    e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);s=np.sort(e,1);u,inv=np.unique(s[:,0]*(1<<32)+s[:,1],return_inverse=True);inv=inv.reshape(3,-1);a,b=(u>>32),(u&0xffffffff);n=len(A[0]);m=inv+n;T=np.concatenate([np.stack([t[:,0],m[0],m[2]],1),np.stack([t[:,1],m[1],m[0]],1),np.stack([t[:,2],m[2],m[1]],1),np.stack([m[0],m[1],m[2]],1)]);return (T,)+tuple(np.concatenate([x,(x[a]+x[b])/2]) for x in A)
def lap(p,E,k=.5,it=1,w=None):
    n=len(p);dg=np.bincount(E.ravel(),minlength=n)[:,None]
    for _ in range(it):
        s=np.stack([np.bincount(E[:,0],p[E[:,1],q],n)+np.bincount(E[:,1],p[E[:,0],q],n) for q in range(p.shape[1])],1)/np.maximum(dg,1);d=(s-p)*k;p=p+(d if w is None else d*w)
    return p
Z=np.load('work/wear.npz');tri=Z['cl_tri'];uv=Z['cl_uv'];hv=Z['cl_hv']
def drape(P,P2par):
    P=loosen(P,Z['cl_part'],Z['cl_w'][:,[5,6,8,9]].sum(1),P2par['k'])
    key,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.reshape(-1);first=np.zeros(len(key),int);first[inv]=np.arange(len(P));V=P[first];part=Z['cl_part'][first].astype(float)[:,None];wa=Z['cl_w'][first][:,[5,6,8,9]].sum(1,keepdims=True);T=inv[tri];ut=tri.copy();U=uv.copy()
    E,_=edges(T);cnt={}
    e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);u,c=np.unique(e[:,0]*(1<<32)+e[:,1],return_counts=True);bd=np.zeros((len(V),1));b=u[c==1];bd[(b>>32).astype(int)]=1;bd[(b&0xffffffff).astype(int)]=1
    X=V.copy();dat=[X,V,part,wa,bd]
    for lv,(steps,it) in enumerate(((0,0),(260,6),(130,6))):
        T,*dat=split(T,*dat);ut,U=split(ut,U)
        if lv==0:
            continue
        X,V,part,wa,bd=dat;E,B=edges(T)
        if lv==1:V=lap(V,E,.5,6,1-np.clip(bd,0,1));X=V.copy()
        n0=vn(V,T);y=V[:,1];ax=abs(V[:,0]);arm=(part[:,0]<.5)&(wa[:,0]>.5);leg=part[:,0]>.5;body=~arm&~leg
        nz=.5+.25*(np.sin(V[:,0]*37+V[:,1]*23+1)+np.sin(V[:,2]*41-V[:,1]*31+V[:,0]*17));ev=np.where(leg,.006+.10*np.exp(-((y-.48)/.085)**2)+.12*ss(.30,.13,y)+.05*np.exp(-((y-.86)/.06)**2)+.09*(nz-.5),np.where(arm,.020+.13*np.exp(-((y-1.14)/.075)**2)+.07*ss(1.06,.95,y)+.09*(nz-.5),.022+.15*np.exp(-((y-1.055)/.055)**2)+.06*np.exp(-(((ax-.14)/.04)**2+((y-1.30)/.07)**2))+.09*(nz-.5)))*P2par['v']
        eh=np.where(leg,.045,np.where(arm,.05,.05))*P2par['h'];hi=np.where(leg,.017+.010*ss(.45,.2,y),np.where(arm,.015,.018+.016*np.exp(-((y-1.05)/.05)**2)))*P2par['o'];lo=np.where(leg,-.012,np.where(arm,-.010,-.009))
        pin=np.clip(bd[:,0],0,1)*.9;pin=np.maximum(pin,np.where(body,.5*np.exp(-((y-.985)/.016)**2),0));pin=np.maximum(pin,np.where(~leg,ss(1.40,1.46,y)*.4,0));pin=np.maximum(pin,np.where(leg,ss(.97,1.0,y)*.6,0));hi=np.where(pin>.4,.003,hi);nk=ss(1.40,1.44,y)*(ax<.12)*(~arm);pin=np.maximum(pin,nk*.95);lo=lo*(1-nk)
        def rest(Q):
            d=V[Q[:,1]]-V[Q[:,0]];l=np.linalg.norm(d,axis=1);a=(d[:,1]/np.maximum(l,1e-9))**2;m=(ev[Q[:,0]]+ev[Q[:,1]])/2;h=(eh[Q[:,0]]+eh[Q[:,1]])/2;return (l*(1+m*a+h*(1-a))).astype(np.float32)
        rng=np.random.default_rng(3);x=np.ascontiguousarray(X+n0*(rng.random(len(X))[:,None]*.002),np.float32);L=rest(E);Lb=rest(B);r=np.random.default_rng(1).permutation(len(E));E=np.ascontiguousarray(E[r]);L=np.ascontiguousarray(L[r]);t0=time.time()
        a=[np.ascontiguousarray(q,np.float32) for q in(V,n0,lo,hi,pin)];C.sim(len(x),f(x),f(a[0]),f(a[1]),f(a[2]),f(a[3]),f(a[4]),len(E),ip(E),f(L),len(B),ip(np.ascontiguousarray(B)),f(Lb),ctypes.c_float(P2par['b']*(1 if lv==1 else .8)),steps,it,ctypes.c_float(.00007),ctypes.c_float(.017));X=x.astype(float);X=lap(X,E,.4,1);dat=[X,V,part,wa,bd];print('단계',lv,len(X),len(T),round(time.time()-t0,1),'초  들고남',np.round(np.percentile(((X-V)*n0).sum(1)*1000,[2,50,98]),1))
    return dict(X=X,V=V,T=T,ut=ut,U=U,first=first,inv=inv)
def bake(D,N=1024,sm=26):
    X,T,U,ut=D['X'],D['T'],D['U'],D['ut'];E,_=edges(T);S=lap(X,E,.55,sm);nh=vn(X,T);nl=vn(S,T);M=N*2;ID,ys,xs,l=raster(np.c_[U[:,0],1-U[:,1]]*M,ut,M,M);t=T[ID[ys,xs]];q=lambda a:(a[t]*l[...,None]).sum(1);n1=q(nh);n0=q(nl);n0/=np.linalg.norm(n0,axis=1,keepdims=True);n1/=np.linalg.norm(n1,axis=1,keepdims=True)
    # 그림 가로·세로 방향의 3차원 축
    tp=S[T];tu=np.c_[U[:,0],1-U[:,1]][ut];d1,d2=tp[:,1]-tp[:,0],tp[:,2]-tp[:,0];u1,u2=tu[:,1]-tu[:,0],tu[:,2]-tu[:,0];r=u1[:,0]*u2[:,1]-u2[:,0]*u1[:,1];r=np.where(abs(r)<1e-14,1e-14,r)[:,None];Tu=(d1*u2[:,1:]-d2*u1[:,1:])/r;Tv=(d2*u1[:,:1]-d1*u2[:,:1])/r
    a=Tu[ID[ys,xs]];b=Tv[ID[ys,xs]];a=a-n0*(a*n0).sum(1,keepdims=True);a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-12;b=b-n0*(b*n0).sum(1,keepdims=True)-a*(a*b).sum(1,keepdims=True);b/=np.linalg.norm(b,axis=1,keepdims=True)+1e-12
    z=np.maximum((n1*n0).sum(1),.25);gx=-(n1*a).sum(1)/z;gy=-(n1*b).sum(1)/z;h=((q(X)-q(S))*n0).sum(1);out=[]
    m=np.zeros((M,M),np.float32);m[ys,xs]=1
    for v in(gx,gy,h):
        im=np.zeros((M,M),np.float32);im[ys,xs]=v;k=cv2.resize(im,(N,N),interpolation=cv2.INTER_AREA);w=cv2.resize(m,(N,N),interpolation=cv2.INTER_AREA);out.append(np.where(w>.05,k/np.maximum(w,.05),0))
    return out,S,cv2.resize(m,(N,N),interpolation=cv2.INTER_AREA)>.3
if __name__=='__main__':
    R={}
    for k,src,par in(('field','cl_m',dict(k='field',v=1.35,h=1.5,o=1.15,b=.24)),('hanbok','cl_m',dict(k='hanbok',v=1.2,h=1.8,o=1.7,b=.15)),('quilt','cl_p',dict(k='quilt',v=.6,h=.6,o=.85,b=.35))):
        D=drape(Z[src],par);(gx,gy,h),S,m=bake(D);d=(S[:len(D['first'])]-Z[src][D['first']])[D['inv']];R.update({k+'_gx':gx,k+'_gy':gy,k+'_h':h,k+'_d':d});print(k,'낮은 그물 옮김(mm)',np.round(np.percentile(np.linalg.norm(d,axis=1)*1000,[50,95,100]),1),'기울기',np.abs(gx[m]).mean().round(3))
        # 확인용: 빛을 비춘 앞모습
        nn=vn(D['X'],D['T']);X=D['X'];o=[]
        for s in(1,-1):
            W,H=520,900;px=np.c_[(X[:,0]*s)*900+W/2,(1.56-X[:,1])*600];zz=X[:,2]*s;tz=zz[D['T']].mean(1);order=np.argsort(tz);im=np.full((H,W,3),(70,64,60),np.uint8);fn=nn[D['T']].mean(1)*[s,1,s];sh=np.clip(fn@np.array([.45,.6,.66]),0,1)*.75+.25*np.clip(fn[:,1]*.5+.5,0,1);q=np.round(px*[.62,1]+[W*.19,0]).astype(np.int32)
            for i in order:
                if fn[i,2]>-.1:cv2.fillConvexPoly(im,q[D['T'][i]],(int(150*sh[i]),int(190*sh[i]),int(175*sh[i])))
            o.append(im)
        cv2.imwrite(f'work/drape_{k}.jpg',np.hstack(o))
    np.savez('work/drape.npz',**R)
