from atlas_util import *
from PIL import Image
import os
O='work/tx/';os.makedirs(O,exist_ok=True)
def grey(c,mean,con,sat):
    L=c.mean(2,keepdims=True);m=L.mean();g=mean*(1+(L/m-1)*con);t=c/np.maximum(L,1e-3);t=1+(t/t.mean((0,1))-1)*sat;return np.clip(g*t,0,1)
def seamless(a,k=.12):
    """잘라낸 그림의 가장자리를 겹쳐 이음매를 없앤다"""
    h,w=a.shape[:2];q=int(w*k);out=a[:h-q,:w-q].copy();r=np.linspace(0,1,q,dtype=np.float32);r=r*r*(3-2*r);rx=r[None,:,None] if a.ndim==3 else r[None];ry=r[:,None,None] if a.ndim==3 else r[:,None]
    b=a[:,w-q:];t=a[:,:w-q].copy();t[:,:q]=t[:,:q]*rx+b*(1-rx);b2=t[h-q:];o=t[:h-q].copy();o[:q]=o[:q]*ry+b2*(1-ry);return o
def save(n,c,q=84):Image.fromarray((np.clip(c,0,1)*255+.5).astype(np.uint8)).save(O+n+'.webp',quality=q,method=6)
def saven(n,nn,r,s=1.,q=84):
    x=nn[...,:2]*2-1;x=np.clip(x*s,-1,1)*.5+.5;Image.fromarray((np.clip(np.dstack([x,r]),0,1)*255+.5).astype(np.uint8)).save(O+n+'.jpg',quality=q,subsampling=0)
rs=lambda a,n=512:cv2.resize(a.astype(np.float32),(n,n),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    c,n,r=acg('Wood027',.75);c,n,r=[seamless(x) for x in(c,n,r)];save('vwood',grey(rs(c),.74,1.15,.55));saven('vwoodn',rs(n),np.clip(rs(r)*.75+.12,.28,.95),1.5)
    c,n,r=acg('Metal038');L=rs(c).mean(2);rr=np.clip(rs(r)*.8+.22+(L.mean()-L)*.8,.22,.85);saven('vmetn',rs(n),rr,1.6)
    c,n,r=acg('Fabric061',.8);c,n,r=[seamless(x) for x in(c,n,r)];save('vcloth',grey(cv2.GaussianBlur(rs(c),(0,0),.6),.78,.55,.05),80);saven('vclothn',rs(n),np.clip(rs(r)+.1,.75,1),.9,80)
    for f in sorted(os.listdir(O)):print(f,os.path.getsize(O+f))
