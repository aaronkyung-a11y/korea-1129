import cv2,numpy as np,json,os
S=[('over','overcast_soil'),('belf','belfast_sunset'),('indu','industrial_sunset'),('kl06','kloppenheim_06'),('kloo','kloofendal_overcast')];M={}
for n,k in S:
    im=cv2.imread(f'hdr/{k}_puresky.hdr',cv2.IMREAD_UNCHANGED)[...,:3].astype(np.float32);h,w=im.shape[:2]
    l=im@np.array([.11,.59,.3],np.float32);b=cv2.GaussianBlur(np.minimum(l[:h//2],1e4),(0,0),6);y,x=np.unravel_index(b.argmax(),b.shape);med=float(np.median(l[:h//2]))
    r=im[:int(h*94/180)]*(.42/med);r=cv2.resize(r,(4096,1024),interpolation=cv2.INTER_AREA);e=(r/(r+1))**.5;e=np.clip(e*255+.5,0,255).astype(np.uint8)
    cv2.imwrite(f'out/s_{n}.webp',e,[cv2.IMWRITE_WEBP_QUALITY,86]);M[n]=[round(float(x/w),4),round(float(90-y/h*180),1)];print(n,os.path.getsize(f'out/s_{n}.webp')//1024,M[n])
print(json.dumps(M))
