"""v1.1 키 큰 풀 다섯, 마른 풀 둘, 모 한 줌: 잎 하나하나를 그려 풀 그림판의 빈 아랫단에 넣는다"""
import cv2,json,numpy as np,os
A=cv2.imread('flora.png',cv2.IMREAD_UNCHANGED);B=cv2.imread('/home/claude/k625/assets/flora.webp',cv2.IMREAD_UNCHANGED);print(A.shape,B.shape,abs(A[:1700].astype(int)-B[:1700]).mean())
im=(A if A.shape==B.shape and abs(A[:1700].astype(int)-B[:1700]).mean()<6 else B).copy();S=4;H,W_=240,250;Y0=1802
def clump(seed,n,sp,L,w,cols,bend,dry=.1,rice=False):
    g=np.random.default_rng(seed);C=np.zeros((H*S,W_*S,3),np.float32);M=np.zeros((H*S,W_*S),np.float32);od=np.argsort(g.random(n))
    for q in range(n):
        d=q/n;x0=W_*S/2+g.normal(0,sp)*S;y0=H*S-1;ln=g.uniform(*L)*S;b=g.normal(0,bend)+(x0-W_*S/2)/(sp*S+1)*bend*.55;a=np.pi/2-b*.35;p=[(x0,y0)];k=16
        for i in range(k):a-=b/k*(.5+1.6*i/k);p.append((p[-1][0]+np.cos(a)*ln/k,p[-1][1]-np.sin(a)*ln/k))
        p=np.array(p);t=np.linspace(0,1,k+1);T=np.gradient(p,axis=0);N=np.c_[-T[:,1],T[:,0]]/np.maximum(np.linalg.norm(T,axis=1),1e-6)[:,None];wd=w*S*g.uniform(.7,1.25)*np.interp(t,[0,.15,.5,.85,1],[.75,1,.95,.5,.04]);tw=.55+.45*abs(np.cos(t*g.uniform(1,4)+g.random()*6));wd=wd*tw
        isd=g.random()<dry;c0,c1,c2=[np.array(c,float) for c in(cols[1] if isd else cols[0])];v=(.62+.42*d)*g.uniform(.86,1.14);hue=g.uniform(-.06,.06)
        for i in range(k):
            c=(c0+(c1-c0)*min(1,t[i]/.35)) if t[i]<.35 else c1+(c2-c1)*(t[i]-.35)/.65;c=c*v*np.array([1+hue,1,1-hue]);l=np.array([p[i]+N[i]*wd[i]/2,p[i+1]+N[i+1]*wd[i+1]/2,p[i+1],p[i]]);r=np.array([p[i],p[i+1],p[i+1]-N[i+1]*wd[i+1]/2,p[i]-N[i]*wd[i]/2])
            for poly,k_ in((l,1.10),(r,.84)):
                P_=(poly*16).round().astype(np.int32);cv2.fillPoly(C,[P_],(c*k_).tolist(),cv2.LINE_8,4);cv2.fillPoly(M,[P_],1.,cv2.LINE_8,4)
    a=cv2.resize(M,(W_,H),interpolation=cv2.INTER_AREA);c=cv2.resize(C*M[...,None],(W_,H),interpolation=cv2.INTER_AREA)/np.maximum(a,1e-3)[...,None]
    ms=a>.02;f=c.copy();mk=ms.astype(np.float32)
    for _ in range(26):# 투명한 데에도 빛깔을 번지게 해 테두리가 검지 않게
        bb=cv2.blur(f*mk[...,None],(3,3));bw=cv2.blur(mk,(3,3));nw=(mk<.5)&(bw>0);f[nw]=(bb/np.maximum(bw,1e-6)[...,None])[nw];mk[nw]=1
    return np.dstack([np.clip(f,0,255),np.clip(a*1.15,0,1)*255]).round().astype(np.uint8)
G=((36,44,18),(72,84,36),(112,114,62));D=((78,66,40),(128,112,72),(168,150,104));BG=lambda q:tuple(c[::-1] for c in q);gr,dr=BG(G),BG(D);R_=BG(((34,46,16),(58,80,28),(92,112,48)))
def rice(seed):
    g=np.random.default_rng(seed);C=np.zeros((H,W_,4),np.float32)
    parts=[]
    for i in range(4):
        q=clump(seed*10+i,13,4.2,(105,205),4.6,(R_,R_),.40,.0)[:,60:190].astype(np.float32);parts.append((int(-32+i*62+g.integers(-5,6)),q))
    col=np.zeros((H,W_,3),np.float32);al=np.zeros((H,W_),np.float32);col[:]=parts[0][1][H//2,65,:3]
    for x0,q in parts:
        for x in range(130):
            X=x0+x
            if 0<=X<W_:
                a_=q[:,x,3]/255;m=a_>al[:,X];col[m,X]=q[m,x,:3];al[:,X]=np.maximum(al[:,X],a_)
    return np.dstack([col,al*255]).round().astype(np.uint8)
T=[('t0',clump(1,120,34,(95,225),2.7,(gr,dr),.70,.12)),('t1',clump(2,150,46,(60,165),2.5,(gr,dr),.80,.10)),('t2',clump(3,105,30,(120,235),2.8,(gr,dr),.55,.18)),('t3',clump(4,170,54,(45,135),2.4,(gr,dr),.85,.08)),('t4',clump(5,110,42,(80,215),2.9,(gr,dr),.70,.14)),
   ('u0',clump(6,110,34,(90,225),2.4,(dr,dr),.65,.0)),('u1',clump(7,135,48,(60,170),2.3,(dr,dr),.80,.0)),('r0',rice(8))]
jp='/home/claude/k625/assets/scan.json';J=json.load(open(jp));x=2
for n,q in T:
    im[Y0:Y0+H,x:x+W_]=q[::1];J['uv'][n]=[x/2048,Y0/2048,(x+W_)/2048,(Y0+H-1)/2048,1.0,.96];x+=W_+3
cv2.imwrite('/home/claude/k625/assets/flora.webp',im,[cv2.IMWRITE_WEBP_QUALITY,86]);json.dump(J,open(jp,'w'),separators=(',',':'));print(os.path.getsize('/home/claude/k625/assets/flora.webp')//1024)
v=im[Y0:Y0+H,:2030];a=v[...,3:]/255.;cv2.imwrite('/home/claude/k625/shots/s2.jpg',(v[...,:3]*a+np.array([170,160,150])*(1-a)).astype(np.uint8))
