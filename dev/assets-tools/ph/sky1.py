import cv2,numpy as np,glob,os
T=[]
for f in sorted(glob.glob('hdr/*.hdr')):
    im=cv2.imread(f,cv2.IMREAD_UNCHANGED)[...,:3];h,w=im.shape[:2];up=im[:h//2+40];l=up@np.array([.11,.59,.3],np.float32);b=cv2.GaussianBlur(np.minimum(l,1e4),(0,0),6);y,x=np.unravel_index(b.argmax(),b.shape);med=np.median(l);k=.42/med
    v=up*k;v=(v/(v+1))**.4545;t=cv2.resize(np.clip(v*255,0,255).astype(np.uint8),(900,235),interpolation=cv2.INTER_AREA);n=os.path.basename(f)[:-13];cv2.putText(t,f'{n} az{x/w*360:.0f} el{90-y/h*180:.0f} med{med:.2f} max{l.max():.0f}',(6,228),0,.5,(0,0,0),3);cv2.putText(t,f'{n} az{x/w*360:.0f} el{90-y/h*180:.0f} med{med:.2f} max{l.max():.0f}',(6,228),0,.5,(255,255,255),1);T.append(t)
while len(T)%2:T.append(T[0]*0)
cv2.imwrite('sky2.jpg',np.vstack([np.hstack(T[i:i+2]) for i in range(0,len(T),2)]))
