import json,subprocess,sys,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
out,w,h,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);L=sys.argv[5:]
def g(k):
    r=subprocess.run(['curl','-s','-m','40',f'https://cdn.polyhaven.com/asset_img/thumbs/{k}.png?width=512&height=256'],capture_output=True).stdout
    im=cv2.imdecode(np.frombuffer(r,np.uint8),1) if r else None
    c=np.full((h+16,w,3),40,np.uint8)
    if im is not None:
        s=min(w/im.shape[1],h/im.shape[0]);im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);c[:im.shape[0],:im.shape[1]]=im
    cv2.putText(c,k[:int(w/6.2)],(2,h+12),0,.36,(255,255,255),1,cv2.LINE_AA);return c
with ThreadPoolExecutor(8) as e:T=list(e.map(g,L))
while len(T)%cols:T.append(np.full((h+16,w,3),40,np.uint8))
cv2.imwrite(out,np.vstack([np.hstack(T[i:i+cols]) for i in range(0,len(T),cols)]))
