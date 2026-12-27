"""사람의 실제 동작(CMU 모션 캡처)에서 걸음·달리기 한 바퀴와 서 있는 몸짓을 뽑아 우리 뼈대 크기로 옮긴다"""
import numpy as np,json
from bvh import fk
LEG=.83
def q_of(R):# 행렬 → 사원수
    o=np.zeros(R.shape[:-2]+(4,));t=np.trace(R,axis1=-2,axis2=-1);w=np.sqrt(np.maximum(0,1+t))/2;o[...,3]=w;o[...,0]=np.copysign(np.sqrt(np.maximum(0,1+R[...,0,0]-R[...,1,1]-R[...,2,2]))/2,R[...,2,1]-R[...,1,2]);o[...,1]=np.copysign(np.sqrt(np.maximum(0,1-R[...,0,0]+R[...,1,1]-R[...,2,2]))/2,R[...,0,2]-R[...,2,0]);o[...,2]=np.copysign(np.sqrt(np.maximum(0,1-R[...,0,0]-R[...,1,1]+R[...,2,2]))/2,R[...,1,0]-R[...,0,1]);return o
def smooth(a,s):
    k=int(s*3);w=np.exp(-.5*(np.arange(-k,k+1)/s)**2);w/=w.sum();return np.stack([np.convolve(np.pad(a[:,i],k,'edge'),w,'valid') for i in range(a.shape[1])],1)
def chan(M,a,b,F,root):
    """a..b 장면을 정면 F(장면마다 3x3: 세계→몸 방향), 땅 위의 기준점 root에서 본 값"""
    P,R,I=M['p'],M['r'],M['i'];s=M['s'];gy=M['gy'];g=lambda n:np.einsum('nij,nj->ni',F,(P[I[n]][a:b]-root)*1.);G=lambda n:np.einsum('nij,njk,lk->nil',F,R[I[n]][a:b],R[I[n]][0])
    # G: 처음 차렷(T) 자세에서 얼마나 돌았나
    G=lambda n:np.einsum('nij,njk->nik',F,R[I[n]][a:b]@R[I[n]][0].T)
    o={};hl,hr=g('LeftUpLeg'),g('RightUpLeg');hm=(hl+hr)/2;o['h']=np.c_[hm[:,0]*s,(hm[:,1]-gy)*s+.125,hm[:,2]*s];o['hq']=q_of(G('Hips'));o['cq']=q_of(G('Spine1'));o['nq']=q_of(G('Head'))
    for S,k in(('Left','L'),('Right','R')):
        an=g(S+'Foot');kn=g(S+'Leg');hp=g(S+'UpLeg');o['f'+k]=np.c_[an[:,0]*s,(an[:,1]-gy)*s+.085,an[:,2]*s];r=G(S+'Foot');toe=np.einsum('nij,j->ni',r,np.array([0,0,1.]));o['t'+k]=np.c_[np.arctan2(-toe[:,1],np.hypot(toe[:,0],toe[:,2])),np.arctan2(toe[:,0],toe[:,2])]
        d=an-hp;d/=np.linalg.norm(d,axis=1,keepdims=True);v=kn-hp;v=v-(v*d).sum(1,keepdims=True)*d;l=np.linalg.norm(v,axis=1,keepdims=True);o['k'+k]=np.where(l>.35,v/np.maximum(l,1e-6),[0,0,1.])
        C=G('Spine1');sh,el,wr=g(S+'Arm'),g(S+'ForeArm'),g(S+'Hand');u=el-sh;u/=np.linalg.norm(u,axis=1,keepdims=True);w=wr-el;w/=np.linalg.norm(w,axis=1,keepdims=True);o['u'+k]=np.einsum('nji,nj->ni',C,u);o['w'+k]=np.einsum('nji,nj->ni',C,w)
    return o
def prep(f):
    M=fk(f+'.bvh');P,I=M['p'],M['i'];M['s']=LEG/(np.linalg.norm(P[I['LeftUpLeg']][0]-P[I['LeftLeg']][0])+np.linalg.norm(P[I['LeftLeg']][0]-P[I['LeftFoot']][0]));M['gy']=np.percentile(np.minimum(P[I['LeftFoot']][1:,1],P[I['RightFoot']][1:,1]),4);return M
def face(d):
    d=d*[1,0,1];z=d/np.linalg.norm(d,axis=-1,keepdims=True);y=np.zeros_like(z);y[:,1]=1;x=np.cross(y,z);return np.stack([x,y,z],1)
def rs(o,n,loop=True):
    r={}
    for k,v in o.items():
        m=len(v);t=np.arange(n)*(m-1)/n if loop else np.linspace(0,m-1,n);i=np.minimum(t.astype(int),m-2);f=(t-i)[:,None];r[k]=v[i]*(1-f)+v[i+1]*f
        if k[-1]=='q':r[k]/=np.linalg.norm(r[k],axis=1,keepdims=True)
    return r
def cont(o):
    for k in o:
        if k[-1]=='q':
            for i in range(1,len(o[k])):
                if (o[k][i]*o[k][i-1]).sum()<0:o[k][i]*=-1
            if o[k][0,3]<0:o[k]*=-1
    return o
def cycle(f,n=24,a0=4,b0=None,mirror=False):
    M=prep(f);P,I=M['p'],M['i'];h=(P[I['LeftUpLeg']]+P[I['RightUpLeg']])/2;b0=b0 or len(h);v=smooth(np.gradient(h,axis=0),10);D=face(v);rel=np.einsum('nij,nj->ni',D,P[I['LeftFoot']]-P[I['RightFoot']])[:,2];pk=[i for i in range(a0+3,b0-3) if rel[i]==rel[max(0,i-18):i+19].max() and rel[i]>3]
    R_=len([1 for a,b in zip(pk[:-1],pk[1:]) if .4<(b-a)*M['dt']<1.6])==0
    if R_:rel=-rel;pk=[i for i in range(a0+3,b0-3) if rel[i]==rel[max(0,i-18):i+19].max() and rel[i]>3]
    out=[];info=[]
    for a,b in zip(pk[:-1],pk[1:]):
        T=(b-a)*M['dt']
        if not .4<T<1.6:continue
        d=h[b]-h[a];d[1]=0;L=np.linalg.norm(d)*M['s'];t=np.linspace(0,1,b-a+1)[:,None];root=(h[a]*[1,0,1])+d*t;root[:,1]=0;F=np.repeat(face(d[None]),b-a+1,0);o=cont(chan(M,a,b+1,F,root))
        # 끝과 처음을 맞춘다
        for k in o:e=(o[k][-1]-o[k][0]);o[k]=o[k]-e*(t-.5) if k[-1]!='q' else o[k]-e*(t-.5)
        out.append(rs(o,n));info.append((round(T,2),round(L,2),round(L/T,2)))
    print(f,'바퀴',info);A={k:np.mean([o[k] for o in out],0) for k in out[0]};L=np.mean([i[1] for i in info]);T=np.mean([i[0] for i in info]);dx=A['h'][:,0].mean()
    # 좌우가 한쪽으로 치우친 버릇은 덜어낸다: 반 바퀴 민 거울상과 섞는다
    if R_:A=mir(A,0)
    B=mir(A,n//2);A=cont({k:A[k]*.5+B[k]*.5*(np.sign((A[k]*B[k]).sum(1,keepdims=True)) if k[-1]=='q' else 1) for k in A});return A,L,T
def mir(A,sh=0):
    B={}
    for k,v in A.items():
        v=np.roll(v,-sh,0).copy();k2=k
        if k[-1]=='q':v=v*[1,-1,-1,1]
        elif k[0]=='t':v=v*[1,-1]
        else:v=v*[-1,1,1]
        if k[-1] in 'LR':k2=k[0]+('R' if k[-1]=='L' else 'L')
        B[k2]=v
    return B
def still(f,a,b,n):
    M=prep(f);P,I=M['p'],M['i'];h=(P[I['LeftUpLeg']]+P[I['RightUpLeg']])/2;x=(P[I['LeftUpLeg']]-P[I['RightUpLeg']])[a:b].mean(0);z=np.cross(x,[0,1,0]);root=np.repeat(((P[I['LeftFoot']]+P[I['RightFoot']])/2*[1,0,1])[a:b].mean(0)[None],b-a,0);F=np.repeat(face(z[None]),b-a,0);o=cont(chan(M,a,b,F,root))
    m=int(.12*(b-a));t=np.linspace(0,1,m)[:,None];t=t*t*(3-2*t);q={}
    for k,v in o.items():w=v[:-m].copy();w[:m]=v[-m:]*(1-t)*(np.sign((v[-m:]*v[:m]).sum(1,keepdims=True)) if k[-1]=='q' else 1)+v[:m]*t;q[k]=np.r_[w,w[:1]]
    r=cont(rs(q,n));print(f,'서 있기',round((b-a-m)*M['dt'],1),'초 엉덩이 높이',r['h'][:,1].min().round(3),r['h'][:,1].max().round(3),'발 사이',np.round((r['fL']-r['fR'])[:,[0,2]].mean(0),2));return r,(b-a-m)*M['dt']
import sys;RUN=sys.argv[1] if len(sys.argv)>1 else '09_01'
KEY=['h','hq','cq','nq','fL','fR','tL','tR','kL','kR','uL','uR','wL','wR']
if __name__=='__main__':
    C={}
    A,L,T=cycle('35_01');C['walk']=(A,L,T);A,L,T=cycle('35_17');C['jog']=(A,L,T);A,L,T=cycle(RUN);C['run']=(A,L,T)
    for n,(f,a,b,k) in dict(s0=('77_02',60,930,52),s1=('77_05',30,500,30)).items():r,T=still(f,a,b,k);C[n]=(r,0,T)
    J={}
    # 머리는 눈높이가 0이 되게: 평균 고개를 뺀다
    def qm(a,b):
        x1,y1,z1,w1=a.T;x2,y2,z2,w2=b.T;return np.c_[w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2]
    for k,(A,L,T) in C.items():
        m=A['nq'].mean(0);m/=np.linalg.norm(m);A['nq']=qm(A['nq'],np.repeat((m*[-1,-1,-1,1])[None],len(A['nq']),0))
    for k,(A,L,T) in C.items():V=np.concatenate([A[q] for q in KEY],1);J[k]=dict(n=len(V),L=round(float(L),3),T=round(float(T),3),d=np.round(V*1000).astype(int).ravel().tolist());print(k,V.shape,'엉덩이',A['h'][:,1].min().round(3),A['h'][:,1].max().round(3),'발높이',A['fL'][:,1].min().round(3),A['fL'][:,1].max().round(3))
    json.dump(J,open('mo.json','w'),separators=(',',':'));import os;print(os.path.getsize('mo.json'),V.shape[1])
