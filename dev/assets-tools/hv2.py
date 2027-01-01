"""머리만 빨리 보기: python3 hv2.py 출력.jpg kr_a,kr_c,… [clay] : 정면·비스듬히·옆·아래"""
import sys,json,subprocess,numpy as np,cv2
from geo import *
H=np.load('work/heads.npz');names=[k for k in H.files if k+'_eye' in H.files];out=sys.argv[1];L=sys.argv[2].split(',');clay=len(sys.argv)>3
from parts import HEADS
idx={h[0]:i for i,h in enumerate(HEADS)};J=BWd[BI['head']];uv=H['uv'];tri=H['tri'];hk=H['hk']
cv2.imwrite('/tmp/fc.png',cv2.imread('work/faces.png'))
def mesh(yaw,pit):
    M=[];X=[];
    for k,n in enumerate(L):
        P=H[n]-J;P=P*1.;P[:,1]-=.03
        def rot(P):
            c,s=np.cos(yaw),np.sin(yaw);Q=np.c_[P[:,0]*c+P[:,2]*s,P[:,1],-P[:,0]*s+P[:,2]*c];c,s=np.cos(pit),np.sin(pit);Q=np.c_[Q[:,0],Q[:,1]*c-Q[:,2]*s,Q[:,1]*s+Q[:,2]*c];Q[:,0]+=(k-(len(L)-1)/2)*.235;return Q
        i=idx[n];r,c=i//4,i%4;u=np.c_[(uv[:,0]+c)/4,1-(uv[:,1]+r)/4]
        # 같은 자리 정점끼리 법선을 잇는다
        N=np.zeros_like(P);t=tri;fn=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);
        _,iv=np.unique(H['hv'],return_inverse=True);A=np.zeros((iv.max()+1,3))
        for j in range(3):np.add.at(A,iv[t[:,j]],fn)
        N=A[iv];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12);jz=J*0
        Q=rot(P);N2=rot(N);N2[:,0]-=(k-(len(L)-1)/2)*.235
        M.append(dict(p=Q.ravel().round(5).tolist(),n=N2.ravel().round(4).tolist(),uv=u.ravel().round(5).tolist(),i=t.ravel().tolist(),rough=.55,ds=0,**({'color':0xc9a58c} if clay else {'map':'/tmp/fc.png'})))
        e=H[n+'_eye']
        for s in(1,-1):
            a=np.linspace(0,1.25,14);b=np.linspace(0,2*np.pi,25);A_,B_=np.meshgrid(a,b,indexing='ij');sx,sy,sz=np.sin(A_)*np.cos(B_),np.sin(A_)*np.sin(B_),np.cos(A_)
            p=np.c_[s*(e[0]-J[0])+e[3]*sx.ravel(),e[1]-J[1]-.03+e[3]*sy.ravel(),e[2]-J[2]+e[3]*sz.ravel()]
            eu=.866+.134*(.5+.49*sx.ravel());ev=.866+.134*(.5-.49*sy.ravel());I=[]
            for y in range(13):
                for x in range(24):
                    q=y*25+x;I+=[q,q+25,q+1,q+1,q+25,q+26]
            Q=rot(p);M.append(dict(p=Q.ravel().round(5).tolist(),uv=np.c_[(eu+c)/4,1-(ev+r)/4].ravel().round(5).tolist(),i=I,rough=.15,map='/tmp/fc.png'))
    return M
W_=330*len(L);ims=[];pr=[]
for q,(yaw,pit) in enumerate([(0,0),(-.65,0),(-1.5,0),(-.25,-.75)]):
    json.dump(dict(w=W_,h=430,bg=0x6f7a84,sun=[-1.6,2.6,2.6],cams=[dict(p=[0,.0,3.2],t=[0,.0,0],fov=5.6)],m=mesh(yaw,pit)),open(f'/tmp/h{q}.json','w'));pr.append(subprocess.Popen(['node','view.mjs',f'/tmp/h{q}.json',f'/tmp/h{q}.jpg']))
for p in pr:p.wait()
cv2.imwrite(out,np.vstack([cv2.imread(f'/tmp/h{q}.jpg') for q in range(4)]))
