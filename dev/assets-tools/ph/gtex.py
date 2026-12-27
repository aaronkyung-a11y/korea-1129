import cv2,numpy as np,glob,os
def G(k,a):
    f=glob.glob(f'tex/{k}/{a}.*');return cv2.imread(f[0],cv2.IMREAD_UNCHANGED) if f else None
#      이름    자료             채도  대비  요철
L=[('mud','brown_mud_03',.7,1.0,1.0),('drt','brown_mud_dry',.7,.9,1.0),('grs','forrest_ground_01',.85,1.05,1.0),('wal','rocks_ground_08',.65,1.0,1.1),('rub','rocks_ground_01',.6,1.0,1.0),('snw','snow_02',.4,.9,1.2),
   ('snd','coast_sand_03',.6,1.0,1.0),('asp','asphalt_02',.5,.8,1.0),('ash','rocky_trail',.55,1.05,1.0),('cob',None,.6,1.0,1.0)]
os.makedirs('out',exist_ok=True);N=1024;tot=0;prev=[]
for n,k,sat,con,ns in L:
    if k:c=G(k,'diff')[...,:3].astype(np.float32)/255;nn=G(k,'nor').astype(np.float32);nn=(nn/(65535 if nn.max()>300 else 255))[...,:3][...,::-1];h=G(k,'disp').astype(np.float32);h=h if h.ndim==2 else h[...,0]
    else:
        b='/home/claude/assets/acg/x/PavingStones150/PavingStones150_1K-JPG_';c=cv2.imread(b+'Color.jpg').astype(np.float32)/255;nn=cv2.imread(b+'NormalGL.jpg').astype(np.float32)[...,::-1]/255;h=cv2.imread(b+'Displacement.jpg',0).astype(np.float32)
    c=cv2.resize(c,(N,N),interpolation=cv2.INTER_AREA);nn=cv2.resize(nn,(N,N),interpolation=cv2.INTER_AREA);h=cv2.resize(h,(N,N),interpolation=cv2.INTER_AREA)
    hp=np.pad(h,N//2,mode='wrap');h=h-cv2.GaussianBlur(hp,(0,0),60)[N//2:-N//2,N//2:-N//2]*.85;lo,hi=np.percentile(h,[1,99]);h=np.clip((h-lo)/(hi-lo+1e-6),0,1)
    p=np.pad(c,((N//2,)*2,(N//2,)*2,(0,0)),mode='wrap');lf=cv2.GaussianBlur(p,(0,0),90)[N//2:-N//2,N//2:-N//2];c=c/np.maximum(lf,.02)*lf.mean((0,1))*.75+c*.25   # 큰 얼룩을 줄여 반복이 덜 보이게
    l=c@np.array([.11,.59,.3],np.float32);c=l[...,None]+(c-l[...,None])*sat;c=c/c.mean()          # 선형이 아니라 sRGB 비율로 충분하다
    lin=np.clip(c,0,4)**(2.2*con);lin/=lin.mean();enc=np.sqrt(np.clip(lin/4,0,1))                 # 셰이더: c*c*4
    cv2.imwrite(f'out/g_{n}.webp',np.clip(enc*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,50])
    xy=(nn[...,:2]*2-1)*ns;xy=np.clip(xy*.5+.5,0,1);o=np.dstack([h,xy[...,1],xy[...,0]])           # BGR: B=높이
    cv2.imwrite(f'out/n_{n}.webp',np.clip(o*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,46])
    a,b_=os.path.getsize(f'out/g_{n}.webp'),os.path.getsize(f'out/n_{n}.webp');tot+=a+b_;print(n,a//1024,b_//1024);q=np.hstack([cv2.resize((enc*255).astype(np.uint8),(300,300),interpolation=cv2.INTER_AREA),cv2.resize((o*255).astype(np.uint8),(150,150))[[*range(150)]*2]]);cv2.putText(q,n,(5,20),0,.6,(255,255,255),2);prev.append(q)
print('합',tot//1024);prev.append(prev[0]*0);cv2.imwrite('gt.jpg',np.vstack([np.hstack(prev[i:i+4]) for i in range(0,12,4)]))
