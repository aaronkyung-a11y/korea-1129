"""몸에 붙은 옷본을 헐렁한 군복 본으로 넓힌다: 가슴 근육과 허리 굴곡을 지우고, 어깨와 가슴에서 곧게 떨어져 허리띠에서 부푼다"""
import numpy as np
from scipy.ndimage import gaussian_filter,gaussian_filter1d
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def prof(P,cx,cz,nt=48,ys=None):
    """둘레(각도)×높이 반지름 표"""
    th=np.arctan2(P[:,0]-cx(P[:,1]),P[:,2]-cz(P[:,1]));r=np.hypot(P[:,0]-cx(P[:,1]),P[:,2]-cz(P[:,1]));R=np.zeros((len(ys),nt));Wt=np.zeros_like(R);g=np.arange(nt)/nt*2*np.pi-np.pi
    for j,y in enumerate(ys):
        dy=(P[:,1]-y)/.022;a=np.exp(-dy**2);
        for k in range(nt):
            d=np.angle(np.exp(1j*(th-g[k])))/.16;w=a*np.exp(-d**2);R[j,k]=(w*r).sum();Wt[j,k]=w.sum()
    ok=Wt>.02;R=np.where(ok,R/np.maximum(Wt,1e-9),np.nan)
    for j in range(len(ys)):
        b=np.isnan(R[j])
        if b.any() and (~b).any():R[j,b]=np.interp(np.where(b)[0],np.where(~b)[0],R[j,~b],period=nt)
    for k in range(nt):
        b=np.isnan(R[:,k])
        if b.any() and (~b).any():R[b,k]=np.interp(ys[b],ys[~b],R[~b,k])
    return g,R,th,r
def samp(R,ys,g,y,th):
    nt=len(g);u=(th-g[0])/(2*np.pi)*nt;k=np.floor(u).astype(int);f=u-k;j=np.clip((y-ys[0])/(ys[1]-ys[0]),0,len(ys)-1.001);i=j.astype(int);e=j-i
    a=R[i,k%nt]*(1-f)+R[i,(k+1)%nt]*f;b=R[i+1,k%nt]*(1-f)+R[i+1,(k+1)%nt]*f;return a*(1-e)+b*e
def loosen(P,part,wa,kind):
    """kind마다 넉넉함이 다르다"""
    o=P.copy();E={'field':.011,'quilt':.006,'hanbok':.018}[kind];hang={'field':.22,'quilt':.16,'hanbok':.10}[kind]
    # 몸통
    s=(part==0);ys=np.arange(.86,1.47,.015);zc=lambda y:np.full_like(np.asarray(y,float),.018);z0=lambda y:np.zeros_like(np.asarray(y,float));t=s&(wa<.45)
    g,R,_,_=prof(P[t],z0,zc,ys=ys);L=gaussian_filter1d(R,2.2,axis=1,mode='wrap');L=gaussian_filter1d(L,2.0,axis=0,mode='nearest')
    side=np.abs(np.sin(g));front=np.cos(g);top=np.argmin(abs(ys-1.34));L=np.maximum(L,R-.004)
    # 가슴의 두 봉우리를 하나로 편다
    mid=np.exp(-(g/.75)**2);chest=ss(1.10,1.20,ys)*ss(1.42,1.34,ys);flat=.150+.0*g
    H=L+E*(1-.55*side)[None]*(ss(1.44,1.36,ys)[:,None])
    dy=ys[1]-ys[0];drop=np.where(front>0,hang*.55,hang)*(1+.5*side)
    for j in range(top-1,-1,-1):
        if ys[j]>1.0:H[j]=np.maximum(H[j],H[j+1]-drop*dy)
    belt=np.exp(-((ys-.992)/.016)**2)[:,None] if kind!='hanbok' else 0
    if kind!='hanbok':
        blouse=np.exp(-((ys-1.055)/.036)**2)[:,None]*(.013 if kind=='field' else .006);H=H+blouse*(1-.35*side)[None];H=H*(1-belt)+(L+.002)*belt
        hem=ss(.975,.93,ys)[:,None]*(.015 if kind=='field' else .010);H=H+hem
    else:H=H+ss(1.25,.90,ys)[:,None]*.030
    H=gaussian_filter(H,(1.0,1.2),mode=('nearest','wrap'))
    y=P[:,1];th=np.arctan2(P[:,0],P[:,2]-.018);r=np.hypot(P[:,0],P[:,2]-.018);d=samp(H,ys,g,y,th)-samp(R,ys,g,y,th);d=np.clip(d,-.012,.045);w=ss(.50,.15,wa)*ss(1.455,1.40,y)*s
    # 앞섶 목 언저리는 그대로
    w*=1-ss(1.36,1.42,y)*ss(.10,.05,abs(P[:,0]))*(P[:,2]>0);n=np.stack([np.sin(th),0*th,np.cos(th)],1);o+=n*(d*w)[:,None]
    # 소매: 근육 대신 곧은 통
    for sg in(1,-1):
        a=s&(wa>.45)&(P[:,0]*sg>0);yy=np.arange(.86,1.42,.02);cx=np.array([np.average(P[a,0],weights=np.exp(-((P[a,1]-v)/.03)**2)+1e-12) for v in yy]);cz=np.array([np.average(P[a,2],weights=np.exp(-((P[a,1]-v)/.03)**2)+1e-12) for v in yy]);cx=gaussian_filter1d(cx,2);cz=gaussian_filter1d(cz,2)
        fx=lambda y:np.interp(y,yy,cx);fz=lambda y:np.interp(y,yy,cz);g2,R2,_,_=prof(P[a],fx,fz,nt=24,ys=yy);m=gaussian_filter(R2,(2.5,6),mode=('nearest','wrap'));base=np.array([np.interp(v,[.90,.955,1.0,1.14,1.28,1.40],{'field':[.040,.046,.056,.062,.066,.066],'quilt':[.052,.056,.062,.068,.074,.074],'hanbok':[.056,.066,.074,.078,.074,.068]}[kind]) for v in yy])[:,None]
        T=np.maximum(m*.45+base*.55,base*.93);a2=s&(P[:,0]*sg>0);X=P[a2,0]-fx(P[a2,1]);Z_=P[a2,2]-fz(P[a2,1]);th2=np.arctan2(X,Z_);d2=np.clip(samp(T,yy,g2,P[a2,1],th2)-samp(R2,yy,g2,P[a2,1],th2),-.010,.026)*ss(.50,.85,wa[a2])*ss(1.40,1.30,P[a2,1]);
        # 몸통 쪽으로는 덜 넓힌다
        inn=ss(-.2,-.9,np.sin(th2)*sg);d2*=1-.7*inn;q=np.where(a2)[0];o[q,0]+=np.sin(th2)*d2;o[q,2]+=np.cos(th2)*d2
        # 바지: 허벅지에서 곧게 떨어진다
        l=(part==1)&(P[:,0]*sg>0);yy=np.arange(.06,.99,.03);cx=np.array([np.average(P[l,0],weights=np.exp(-((P[l,1]-v)/.04)**2)+1e-12) for v in yy]);cz=np.array([np.average(P[l,2],weights=np.exp(-((P[l,1]-v)/.04)**2)+1e-12) for v in yy]);cx=gaussian_filter1d(cx,1.5);cz=gaussian_filter1d(cz,1.5)
        fx=lambda y:np.interp(y,yy,cx);fz=lambda y:np.interp(y,yy,cz);g2,R2,_,_=prof(P[l],fx,fz,nt=28,ys=yy);m=gaussian_filter(R2,(1.6,2.2),mode=('nearest','wrap'));W=np.array([np.interp(v,[.10,.24,.34,.50,.66,.80,.92],{'field':[.066,.082,.090,.092,.094,.092,.088],'quilt':[.072,.090,.096,.096,.098,.096,.09],'hanbok':[.060,.094,.112,.116,.112,.104,.092]}[kind]) for v in yy])[:,None]
        T=np.maximum(m+.004,m*.35+W*.65);q=np.where(l)[0];X=P[q,0]-fx(P[q,1]);Z_=P[q,2]-fz(P[q,1]);th2=np.arctan2(X,Z_);y2=P[q,1];d2=np.clip(samp(T,yy,g2,y2,th2)-samp(R2,yy,g2,y2,th2),-.010,.034)*ss(.94,.80,y2)*ss(.08,.14,y2);inn=ss(-.3,-.95,np.sin(th2)*sg)*ss(.60,.80,y2);d2*=1-.85*inn;nx=o[q,0]+np.sin(th2)*d2;nx=np.where(sg*nx<.006,np.maximum(sg*P[q,0],.004)*sg,nx);o[q,0]=nx;o[q,2]+=np.cos(th2)*d2
    return o
