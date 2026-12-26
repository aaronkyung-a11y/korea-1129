from vmtex import *
# (이름, 자르는 비율, 색 살리기, 대비, 요철 세기)
LAY=[('Ground106',1,.75,1.0,1.1),('Grass004',1,.8,.95,1.0),('Ground054',1,.5,1.0,1.2),('Snow010A',1,.3,.8,1.3),('Rock030',1,.6,1.0,1.2),('Ground110',1,.65,1.0,1.1),('Road012B',1,.5,1.1,1.0),('PavingStones150',1,.6,1.0,1.1),
 ('Fabric061',.45,.3,.9,1.0),('PaintedPlaster018',1,.35,.75,1.0),('Concrete034',1,.4,1.5,1.0),('Bricks097',1,.75,.95,1.1),('Planks039',1,.45,1.0,1.1),('Bark014',1,.55,1.0,1.1),('RoofingTiles013A',1,.4,1.3,1.0),('STRAW',1,.6,1,1),
 ('PAINT',1,.4,1,1),('ScatteredLeaves009',1,.9,1.0,1.0),('CorrugatedSteel007C',1,.8,.9,1.0),('Bricks082C',1,.75,.95,1.0)]
n=512;C=np.zeros((n*5,n*4,3),np.float32);NN=np.zeros((n*5,n*4,3),np.float32)
def nh(h,s):
    h=h.astype(np.float32);p=np.pad(h,2,mode='wrap');gx=(-cv2.Sobel(p,cv2.CV_32F,1,0,ksize=3)/8*s)[2:-2,2:-2];gy=(cv2.Sobel(p,cv2.CV_32F,0,1,ksize=3)/8*s)[2:-2,2:-2];z=1/np.sqrt(1+gx**2+gy**2);return np.dstack([gx*z,gy*z,z])*.5+.5
rng=np.random.default_rng(11)
def wrapline(im,p,q,v,t):
    for ox in(-1024,0,1024):
        for oy in(-1024,0,1024):cv2.line(im,(int(p[0]+ox),int(p[1]+oy)),(int(q[0]+ox),int(q[1]+oy)),v,t,cv2.LINE_AA)
def tn(f,o=4):
    s=np.zeros((1024,1024),np.float32);a=1;t=0
    for i in range(o):
        k=f*2**i;g=rng.random((k,k),dtype=np.float32);g=np.pad(g,2,mode='wrap');b=cv2.resize(g,(int(1024*(k+4)/k),)*2,interpolation=cv2.INTER_CUBIC);q=int(1024*2/k);s+=a*b[q:q+1024,q:q+1024];t+=a;a*=.5
    return s/t
for i,(k,cr,sat,con,ns) in enumerate(LAY):
    if k=='STRAW':
        h=np.full((1024,1024),.25,np.float32);
        for _ in range(7000):
            p=rng.random(2)*1024;L=rng.random()*150+60;a=rng.normal(1.57,.10);wrapline(h,p,(p[0]+np.cos(a)*L,p[1]+np.sin(a)*L),float(.25+rng.random()*.75),int(rng.integers(2,5)))
        c=np.dstack([h*.95+.12,h*.80+.10,h*.52+.07]);nn=nh(cv2.GaussianBlur(h,(0,0),1),3.2);r=np.full((1024,1024),.93,np.float32)
    elif k=='PAINT':
        b=tn(3,5);f=tn(40,3);sc=np.zeros((1024,1024),np.float32)
        for _ in range(260):
            p=rng.random(2)*1024;L=rng.random()**3*180+6;a=rng.random()*6.28;wrapline(sc,p,(p[0]+np.cos(a)*L,p[1]+np.sin(a)*L),float(.3+.7*rng.random()),int(rng.integers(1,3)))
        chip=np.clip((tn(34,4)-.66)*12,0,1)*np.clip((tn(4,3)-.40)*4,0,1);rust=np.clip((tn(5,5)-.56)*6,0,1)*chip;v=.62+.30*(b-.5)+.12*(f-.5);c=np.dstack([v]*3)*np.array([1.,.99,.95]);c=c*(1-.55*chip[...,None])+np.array([.36,.34,.32])*.55*chip[...,None];c=c*(1-.5*rust[...,None])+np.array([.42,.22,.12])*.5*rust[...,None];c+=.16*sc[...,None];drip=cv2.resize(rng.random((3,90),dtype=np.float32),(1024,1024),interpolation=cv2.INTER_CUBIC);c*=(1-.14*np.clip((drip-.55)*3,0,1))[...,None]
        nn=nh(f*.25-chip*.5-sc*.25,2.2);r=np.clip(.60+.2*(b-.5)+.2*rust-.15*sc,0,1)
    else:c,nn,r=acg(k,cr)
    if cr<1:c,nn,r=[seamless(x,.14) for x in(c,nn,r)]
    c=lin(rs(np.clip(c,0,1)));nn=rs(nn);r=rs(r)
    # 넓은 얼룩은 덜어 내어 되풀이가 눈에 띄지 않게
    L=c.mean(2,keepdims=True);p=np.pad(L[...,0],n//2,mode='wrap');lo=cv2.GaussianBlur(p,(0,0),70)[n//2:-(n//2),n//2:-(n//2)][...,None];m=L.mean();fl=.75 if k not in('PaintedPlaster018','CorrugatedSteel007C') else .35;c=c*(m/lo)**fl;L=c.mean(2,keepdims=True);m=L.mean();g=(L/m)**con;t=c/np.maximum(L,1e-4);t=1+(t/t.mean((0,1))-1)*sat;q=np.clip(g*t/ (g*t).mean(),0,4)
    y,x=i//4*n,i%4*n;C[y:y+n,x:x+n]=np.sqrt(q/4);v=nn[...,:2]*2-1;NN[y:y+n,x:x+n]=np.dstack([np.clip(v*ns,-1,1)*.5+.5,r]);print(i,k,(np.sqrt(q/4)).mean().round(3),r.mean().round(3))
save('wcol',C,80);Image.fromarray((np.clip(NN,0,1)*255+.5).astype(np.uint8)).save(O+'wnrm.jpg',quality=73,subsampling=0)
print(os.path.getsize(O+'wcol.webp'),os.path.getsize(O+'wnrm.jpg'));cv2.imwrite('/home/claude/k625/shots/s1.jpg',cv2.resize((C[...,::-1]*255).astype(np.uint8),(1200,1500),interpolation=cv2.INTER_AREA))
