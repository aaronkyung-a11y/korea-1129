import sys,cv2,numpy as np
from bvh import fk
rows=[]
for f in sys.argv[1:]:
    M=fk(f+'.bvh');P=M['p'];n=P.shape[1];leg=np.linalg.norm(P[M['i']['LeftUpLeg']][0]-P[M['i']['LeftLeg']][0])+np.linalg.norm(P[M['i']['LeftLeg']][0]-P[M['i']['LeftFoot']][0]);h=P[M['i']['Hips']];v=np.linalg.norm(h[-1,[0,2]]-h[1,[0,2]])/leg*.83/(n*M['dt']);W=1500;im=np.full((170,W,3),245,np.uint8);d=h[-1]-h[1];d[1]=0;L=np.linalg.norm(d)
    f0=d/L if L>leg*2 else np.array([0,0,1.]);k=16
    for q in range(k):
        t=1+int((n-2)*q/(k-1));X=P[:,t]-h[t]*[1,0,1];a=X@f0;y=X[:,1];s=78/leg*.83;o=np.c_[a*s+45+q*92,150-y*s]
        for j,p in enumerate(M['par']):
            if p>=0:nm=M['n'][j];c=(200,60,30) if nm[0]=='L' else (30,60,200) if nm[0]=='R' else (40,40,40);cv2.line(im,tuple(int(z) for z in o[p]),tuple(int(z) for z in o[j]),c,2,cv2.LINE_AA)
    cv2.putText(im,f'{f} n{n} {n*M["dt"]:.1f}s  v={v:.2f}m/s leg={leg:.1f}',(5,14),0,.45,(0,0,0),1);rows.append(im)
cv2.imwrite('/home/claude/k625/shots/z.jpg',np.vstack(rows))
