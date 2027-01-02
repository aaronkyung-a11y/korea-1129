"""산줄기 그림(m_*.webp, 투명한 하늘)과 나무 그림판(trees.webp + trees.json)을 만든다.  land.py <그림 폴더> <assets 폴더>"""
import sys,cv2,json,numpy as np
from PIL import Image
G,B=sys.argv[1]+'/',sys.argv[2]+'/'
import os
SRC=lambda n:G+n+('.png' if os.path.exists(G+n+'.png') else '.jpg')  # 원본은 dev/art-src
bl=lambda a,s:cv2.GaussianBlur(np.asarray(a,np.float32),(0,0),s,borderType=cv2.BORDER_REPLICATE)
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
lum=lambda a:a@np.array([.3,.59,.11],np.float32)
def skyline(a):
    """세로줄마다 위에서 내려오며 하늘이 끝나는 자리를 찾는다"""
    h,w=a.shape[:2];sky=np.median(a[:int(h*.06)],(0,1));d=np.abs(bl(a,1.6)-sky).max(2);g=cv2.Sobel(bl(lum(a),2.),cv2.CV_32F,0,1);y=np.zeros(w)
    n=(d<.085).astype(np.int32);cum=np.cumsum(n,0)
    for x in range(w):
        # 그 아래 40줄이 모두 산인 첫 자리: 등성이에 선 작은 나무와 그 사이로 비친 하늘은 버린다
        ok=(d[:-40,x]>.085)&(cum[40:,x]-cum[:-40,x]==0);t=np.where(ok)[0];y[x]=t[0] if len(t) else h*.5
    k=61;m=np.median(np.lib.stride_tricks.sliding_window_view(np.pad(y,k//2,mode='edge'),k),1);y=np.where(np.abs(y-m)>28,m,y)
    return cv2.GaussianBlur(y[None].astype(np.float32),(0,0),1.5)[0]
for k in('summer','winter','autumn','bare'):
    a=cv2.imread(SRC(f'm_{k}'))[...,::-1].astype(np.float32)/255;h,w=a.shape[:2];y=skyline(a);yy=np.arange(h)[:,None];top,bot=y.min(),y.max()
    al=ss(-1.5,3.5,yy-y[None]);sky=np.median(a[:60],(0,1))
    # 산등성이의 솔 사이로 비친 하늘도 뚫는다
    bd=(yy-y[None]<60);al=np.where(bd,al*ss(.05,.17,np.abs(a-sky).max(2)),al)
    # 가장자리에 밴 하늘빛을 벗긴다
    e=ss(26,4,yy-y[None])*al;ref=np.zeros_like(a);yi=np.clip(y+22,0,h-1).astype(int);ref[:]=a[yi,np.arange(w)][None];a=a*(1-.75*e[...,None])+ref*.75*e[...,None];a=np.where((yy<y[None])[...,None],ref,a)
    # 하늘만 남은 위쪽을 잘라 낸다
    y0=max(0,int(top-14));y1=min(h,int(y0+w*.345));c=np.dstack([a,al])[y0:y1];c=cv2.resize(c,(2048,round((y1-y0)*2048/w)),interpolation=cv2.INTER_AREA)
    if k in('summer','bare'):# 그늘에 낀 푸른 기를 걷는다
        L_=lum(c[...,:3]);b_=np.minimum(c[...,2],c[...,1]*(.84 if k=='summer' else .92));r_=np.maximum(c[...,0],c[...,1]*(.90 if k=='summer' else 1.0));q=np.dstack([r_,c[...,1],b_]);c[...,:3]=q*(L_/np.maximum(lum(q),.01))[...,None]
    L=lum(c[...,:3]);print(k,(h,w),'skyline',int(top),int(bot),'crop',y0,y1,'->',c.shape,'mean',np.round(c[...,:3][c[...,3]>.9].mean(0),3))
    u=bl(c[...,:3],1.1);c[...,:3]=np.clip(c[...,:3]+(c[...,:3]-u)*.5,0,1);Image.fromarray((np.clip(c,0,1)*255+.5).astype(np.uint8),'RGBA').save(B+f'm_{k}.webp',quality=82,method=6,alpha_quality=70)
# ── 나무: 자홍 바탕을 걷어낸다
def key(n,gk):
    a=cv2.imread(SRC(n))[...,::-1].astype(np.float32)/255;bg=np.median(a[:20],(0,1));r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.minimum(r,b)-g;M=min(bg[0],bg[2])-bg[1];t=np.clip(m/M,0,1);al=1-ss(.06,.86,t);o=np.maximum(al,.25)[...,None];q=np.clip((a-bg*(1-al)[...,None])/o,0,1)
    # 바탕빛이 섞인 얇은 데는 둘레의 짙은 살빛을 물려받고 밝기만 남긴다
    sol=((al>.93)&(t<.05)).astype(np.float32);w=bl(sol,7)+1e-3;near=np.dstack([bl(a[...,i]*sol,7)/w for i in range(3)]);far=np.median(a[sol>0],0);f=ss(.002,.05,w)[...,None];tint=near*f+far*(1-f)
    Lq=np.clip(lum(np.dstack([np.minimum(q[...,0],q[...,1]*1.35+.04),q[...,1],np.minimum(q[...,2],q[...,1]*1.1+.02)])),.02,.9);tint=tint/np.maximum(lum(tint),.03)[...,None]*np.clip(Lq,lum(tint)*.45,lum(tint)*1.6)[...,None];k=ss(.0,.06,t)[...,None];c=q*(1-k)+tint*k
    c[...,1]=np.minimum(c[...,1],np.maximum(c[...,0],c[...,2])*gk);return np.dstack([np.clip(c,0,1),al])
def parts(n,mn=9000,join=9,gk=1.3):
    c=key(n,gk);m=(c[...,3]>.35).astype(np.uint8);d=cv2.dilate(m,np.ones((join,join),np.uint8));k,lb,st,_=cv2.connectedComponentsWithStats(d);R=[]
    for i in range(1,k):
        x,y,w,h,ar=st[i]
        if ar<mn or h<60:continue
        q=c[y:y+h,x:x+w].copy();q[...,3]*=(lb[y:y+h,x:x+w]==i);R.append((x,y,q))
    R.sort(key=lambda r:(round(r[1]/300),r[0]));print(n,c.shape,[(r[0],r[1],r[2].shape[1],r[2].shape[0]) for r in R]);return [r[2] for r in R]
# 나무 그림판에 올린다
P2=parts('t_pine2',gk=1.14);P1=parts('t_pine',gk=1.45);LF=parts('t_leaf',gk=1.32);DD=parts('t_dead',gk=1.0)
o3=DD.pop(0);cs=bl((o3[...,3]>.3).sum(0).astype(np.float32)[None],3)[0];w3=o3.shape[1];cut=[0]+[int(w3*a)+int(np.argmin(cs[int(w3*a):int(w3*b)])) for a,b in((.22,.37),(.42,.58),(.72,.87))]+[w3];OK=[o3[:,cut[i]:cut[i+1]] for i in range(4)]
def fade(q,l,r,n=46):
    # 옆 나무와 얽힌 잔가지는 들쭉날쭉하게 사라진다
    h,w=q.shape[:2];x=np.arange(w)[None].astype(np.float32);j=bl(np.random.default_rng(4).random((h,w)),2.2);j=(j-j.mean())/j.std()*9;m=np.ones((h,w),np.float32)
    if l:m*=ss(0,n,x+j)
    if r:m*=ss(0,n,w-1-x+j)
    q=q.copy();q[...,3]*=m;return q
OK=[fade(OK[0],0,1),fade(OK[1],1,1),fade(OK[2],1,1),fade(OK[3],1,0)]
def trim(q):
    m=q[...,3]>.2;x=np.where(m.any(0))[0];y=np.where(m.any(1))[0];return q[y[0]:y[-1]+1,x[0]:x[-1]+1]
S=[('p',P2[0],670),('p',P2[1],670),('p',P2[2],670),('p',P2[3],670),('q',LF[0],670),('p',P1[2],460),('p',P1[3],460),('p',P1[4],460),('d',OK[0],460),('d',OK[1],460),('d',OK[2],460),
   ('l',LF[1],420),('l',LF[2],420),('l',LF[3],420),('l',LF[4],420),('l',LF[5],360),('t',P2[4],380),('t',P2[5],380),('e',OK[3],300),('s',DD[0],300),('s',DD[1],300),('s',DD[2],300),('s',DD[3],300)]
T=2048;A=np.zeros((T,T,4),np.float32);J=[];x=y=rh=0;pad=8
for k,q,h in S:
    q=trim(q);q=q.copy();L_=lum(q[...,:3])[...,None];rd_=ss(1.35,2.2,q[...,0]/np.maximum(q[...,1],.02))[...,None];q[...,:3]=q[...,:3]*(1-.55*rd_)+L_*np.array([1.12,.94,.82])*.55*rd_;sc=h/q.shape[0];w=round(q.shape[1]*sc);pm=q.copy();pm[...,:3]*=pm[...,3:];pm=cv2.resize(pm,(w,h),interpolation=cv2.INTER_AREA);pm[...,:3]/=np.maximum(pm[...,3:],.004)
    if x+w+pad*2>T:x=0;y+=rh;rh=0
    assert y+h+pad*2<=T,(k,y,h)
    Z=A[y+pad:y+pad+h,x+pad:x+pad+w];Z[:]=pm;b=pm[int(h*.965):,:,3].sum(0);pv=float((b*np.arange(w)).sum()/max(b.sum(),1e-3)/w)
    J.append([k,round((x+pad)/T,5),round((y+pad)/T,5),round(w/T,5),round(h/T,5),round(w/h,4),round(pv,4)]);x+=w+pad*2;rh=max(rh,h+pad*2)
print('끝 높이',y+rh)
# 투명한 데로 빛깔을 번지게 해 밉맵에서 테두리가 뜨지 않게 한다
c,a=A[...,:3],A[...,3];F=c*a[...,None];W_=a.copy();out=c.copy()
for s_ in(2,6,18,50):
    w=bl(a,s_);t=np.dstack([bl(F[...,i],s_) for i in range(3)])/np.maximum(w,1e-5)[...,None];out=np.where(((W_<.05)&(w>1e-4))[...,None],t,out);W_=np.maximum(W_,(w>1e-4)*.06)
u=np.dstack([bl(out[...,i],1.) for i in range(3)]);out=out+(out-u)*.35;L=lum(out)[...,None]
o=(np.dstack([np.clip(out,0,1),np.clip(a,0,1)])*255+.5).astype(np.uint8);Image.fromarray(o,'RGBA').save(B+'trees.webp',quality=86,method=6,alpha_quality=90,exact=True);json.dump(J,open(B+'trees.json','w'),separators=(',',':'))
