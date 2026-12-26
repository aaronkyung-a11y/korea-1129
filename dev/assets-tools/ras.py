import numpy as np,cv2
def raster(uvpx,tris,w,h):
    """uvpx: (n,2) 픽셀 좌표(위가 0), tris: uv 인덱스. 반환 삼각형 번호(-1 없음)와 무게중심 좌표"""
    ID=np.full((h,w),-1,np.int32);sh=4
    q=np.round((uvpx-.5)*(1<<sh)).astype(np.int32)
    for i,t in enumerate(tris):cv2.fillConvexPoly(ID,q[t],int(i),cv2.LINE_8,sh)
    ys,xs=np.where(ID>=0);t=tris[ID[ys,xs]];a,b,c=uvpx[t[:,0]],uvpx[t[:,1]],uvpx[t[:,2]];p=np.stack([xs+.5,ys+.5],1)
    d=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1]);d=np.where(abs(d)<1e-12,1e-12,d)
    l0=((b[:,1]-c[:,1])*(p[:,0]-c[:,0])+(c[:,0]-b[:,0])*(p[:,1]-c[:,1]))/d;l1=((c[:,1]-a[:,1])*(p[:,0]-c[:,0])+(a[:,0]-c[:,0])*(p[:,1]-c[:,1]))/d
    l=np.clip(np.stack([l0,l1,1-l0-l1],1),0,1);l/=l.sum(1,keepdims=True)
    return ID,ys,xs,l
def interp(ID,ys,xs,l,tris,val):
    t=tris[ID[ys,xs]];return (val[t]*l[...,None]).sum(1)
def dilate(img,mask,n=12):
    """빈 곳을 가장자리 색으로 넓힌다"""
    img=img.astype(np.float32).copy();m=mask.astype(np.float32);k=np.ones((3,3),np.float32)
    for _ in range(n):
        s=cv2.filter2D(img*m[...,None] if img.ndim==3 else img*m,-1,k,borderType=cv2.BORDER_CONSTANT);c=cv2.filter2D(m,-1,k,borderType=cv2.BORDER_CONSTANT)
        new=(m<.5)&(c>.5);
        if not new.any():break
        img[new]=(s[new].T/c[new]).T;m[new]=1
    return img,m
