from scan import *;import pickle,subprocess,struct
rng=np.random.default_rng(4);tiles={}
def layer(s,node,off,sc=1,yaw=0,sh=(.45,1.15),hh=None,tone=1):
    m,P,N,U,I=s.prims(node)[0];c,q=np.cos(yaw),np.sin(yaw);R=np.array([[c,0,q],[0,1,0],[-q,0,c]],np.float32);P=(P-np.array([(P[:,0].min()+P[:,0].max())/2,P[:,1].min(),(P[:,2].min()+P[:,2].max())/2]))@R.T*sc;h=hh or P[:,1].max();t=I.reshape(-1,3);S=(sh[0]+(sh[1]-sh[0])*np.clip(P[:,1]/h,0,1)**.8)*tone
    return (P[t]+np.array(off)).reshape(-1,9),U[t].reshape(-1,6),S[t].reshape(-1,3),(N@R.T)[t].reshape(-1,9),rgba(s.tex(m)),1
def card(name,LP,w,h,px,boost=1.5,y0=0):
    W,H=int(w*px),int(h*px);c,A,n=shoot(LP,[[1,0,0],[0,1,0],[0,0,1]],0,y0+h/2,px,W,H);A=np.clip(A*boost,0,1);tiles[name]=dict(im=np.dstack([bleed(c,A),A*255]).clip(0,255).astype(np.uint8),w=w,h=h)
def nodes(s,*ks):return [i for i,n in enumerate(s.g['nodes']) if any(k in n['name'] for k in ks)]
g1,g2=Scan('grass_medium_01'),Scan('grass_medium_02');g1d=Scan('grass_medium_01');g1d.dry=1;A1=nodes(g1,'large','mid');AT=nodes(g1,'tall','large');A2=nodes(g2,'');print(len(A1),len(A2),[n['name'] for n in g2.g['nodes']][:9])
def strip(s,ns,n,sc,w=1.0,tone=1,hh=.5):
    L=[]
    for i in range(n):
        x=(-.5+(i+.5)/n)*w*.64+rng.normal()*.03;L.append(layer(s,ns[int(rng.integers(len(ns)))],[x,0,rng.normal()*.12],sc*(.75+rng.random()*.5),rng.random()*6.28,(.30,1.12),hh,tone))
    return L
for i in range(4):card(f'g{i}',strip(g1,AT if i>1 else A1,15,1.75 if i<2 else 1.35,tone=1.35,hh=.42),1.0,.62,250,1.6)
for i in range(3):card(f'd{i}',strip(g2,A2,11,1.35,tone=1.25) if i<2 else strip(g1d,AT,14,1.4,tone=1.3,hh=.42),1.0,.62,250,1.6)
sh3=Scan('shrub_03');wd=Scan('weed_plant_02');n3=nodes(sh3,'');card('g_w',strip(g1,A1,13,1.6,tone=1.35,hh=.42)+[layer(sh3,n3[int(rng.integers(len(n3)))],[(-.35+.23*i),0,rng.normal()*.1],1.5,rng.random()*6,(.5,1.15)) for i in range(4)],1.0,.62,250,1.7)
s2=Scan('shrub_02')
for i in range(4):
    for v in range(2):card(f's{i}{v}',[layer(s2,i,[0,0,0],1,v*np.pi/2,(.42,1.18))],1.9 if i==2 else 1.6,1.5 if i else 1.75,118,1.5)
s4=Scan('shrub_04')
for i in range(min(2,len(s4.g['nodes']))):card(f'b{i}',[layer(s4,i,[0,0,0],1.6,0,(.45,1.15))]+[layer(s4,i,[.25,0,.1],1.2,2,(.45,1.1))],1.2,.6,170,1.6)
P=[pickle.load(open(f'out_pine_{k}.pkl','rb')) for k in 'bc']
for j,p in enumerate(P):
    for i,t in enumerate(p['tiles']):tiles[f'p{j}_{i}']=dict(im=t['im'],o=t['o'],r=t['r'],u=t['u'])
    for i,t in enumerate(p['far']):tiles[f'f{j}_{i}']=dict(im=t['im'],o=t['o'],r=t['r'],u=t['u'])
# 선반 채우기
K=sorted(tiles,key=lambda k:-tiles[k]['im'].shape[0]);S=2048;x=y=2;rh=0;at=np.zeros((S,S,4),np.uint8);at[...,:3]=(52,74,66)
for k in K:
    im=tiles[k]['im'];h,w=im.shape[:2]
    if x+w+2>S:x=2;y+=rh+3;rh=0
    assert y+h<S,('넘침',k,y)
    at[y:y+h,x:x+w]=im
    for a in range(1,3):at[y:y+h,max(x-a,0)]=im[:,0]*[1,1,1,0];at[y:y+h,min(x+w-1+a,S-1)]=im[:,-1]*[1,1,1,0]
    tiles[k]['uv']=[x/S,y/S,(x+w)/S,(y+h)/S];x+=w+3;rh=max(rh,h)
print('높이',y+rh,len(K));H=2048
cv2.imwrite('flora.png',at);cv2.imwrite('out/flora.webp',at,[cv2.IMWRITE_WEBP_QUALITY,72]);print(os.path.getsize('out/flora.webp')//1024)
# 줄기: 간추린다
W=[]
for j,p in enumerate(P):
    V=[];Q=[];b=0
    for q,(v,n,i) in enumerate(p['wood']):V.append(v);Q.append(i+b);b+=len(v)
    W.append((np.concatenate(V),np.concatenate(Q)))
json.dump(dict(uv={k:[round(float(a),5) for a in tiles[k]['uv']]+([tiles[k]['w'],tiles[k]['h']] if 'w' in tiles[k] else []) for k in tiles},pine=[dict(h=round(p['h'],2),c=[round(float(a),2) for a in p['center']],t=[[round(float(a),3) for a in (*t['o'],*t['r'],*t['u'])] for t in p['tiles']],f=[[round(float(a),3) for a in (*t['o'],*t['r'],*t['u'])] for t in p['far']]) for p in P]),open('flora_a.json','w'))
for j,(v,i) in enumerate(W):v.astype(np.float32).tofile(f'wood{j}.v');i.astype(np.uint32).tofile(f'wood{j}.i')
