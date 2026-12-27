"""네 가지 그림책을 한 장(2048²)으로. 왼위 연기 8×8, 오른위 폭발 8×8, 왼아래 불길 8×4, 오른아래 흙기둥 8×4
   연기·흙: 빨강=오른쪽빛 초록=왼쪽빛 파랑=위빛 알파. 폭발: 빨강=불빛 초록=옆빛 파랑=위빛. 불길: 빨강=불빛, 알파도 불빛"""
import numpy as np,cv2
from PIL import Image
L=lambda k:np.load(f'f{k}.npy').astype(np.float32)
def sheet(o,c=8):
    f,h,w,n=o.shape;r=f//c;return o.reshape(r,c,h,w,n).transpose(0,2,1,3,4).reshape(r*h,c*w,n)
def fill(o,A):# 비어 있는 자리의 색을 둘레 값으로 메운다
    w=np.maximum(A,1e-4);out=o.copy()
    for i in range(len(o)):
        b=cv2.GaussianBlur(o[i]*w[i][...,None],(0,0),9)/(cv2.GaussianBlur(w[i],(0,0),9)[...,None]+1e-4);k=np.clip(A[i]*6,0,1)[...,None];out[i]=o[i]*k+b*(1-k)
    return out
def mask(h,w,x0=.80,y=0):
    v,u=np.mgrid[0:h,0:w];u=(u+.5)/w*2-1;v=(v+.5)/h*2-1;ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
    return ss(1,x0,np.hypot(u,v)) if y==0 else ss(1,x0,abs(u))*ss(-1,-.85,v)
g=lambda x:np.clip(x,0,1)
s=L(0);s[...,3]*=mask(128,128,.62);A=s[...,3];sm=np.concatenate([fill(s[...,:3],A),A[...,None]],-1);sm[...,:3]=g(sm[...,:3])**.6
b=L(1);b[...,3]*=mask(128,128,.80,1);A=b[...,3];side=(b[...,0]+b[...,1])/2;e=1-np.exp(-b[...,4]*mask(128,128,.80,1)*1.7);bm=fill(np.stack([side,b[...,2]],-1),A);bm=np.stack([e,g(bm[...,0])**.6,g(bm[...,1])**.6,np.maximum(A,e*.0)],-1)
f=L(2)[...,4]*mask(256,128,.70,1);n=32;x=f[:n].copy();k=8
for i in range(k):t=(i+.5)/k;x[i]=f[i]*t+f[n+i]*(1-t)
x=1-np.exp(-x*1.05);fl=np.stack([x,x,x,np.clip(x*1.6,0,1)],-1)
d=L(3);d[...,3]*=mask(256,128,.78,1);A=d[...,3];dm=np.concatenate([g(fill(d[...,:3],A))**.6,A[...,None]],-1)
o=np.zeros((2048,2048,4),np.float32);o[:1024,:1024]=sheet(sm);o[:1024,1024:]=sheet(bm);o[1024:,:1024]=sheet(fl);o[1024:,1024:]=sheet(dm)
im=(g(o)*255+.5).astype(np.uint8);Image.fromarray(im,'RGBA').save('fx.webp',quality=82,method=6,alpha_quality=72,exact=True)
import os;print(os.path.getsize('fx.webp'));bg=np.array([.30,.32,.34]);A=o[...,3:4];cv2.imwrite('v.jpg',((bg*(1-A)+A*o[...,2::-1]*.8)*255).clip(0,255).astype(np.uint8))
