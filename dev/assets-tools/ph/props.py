from scan import *;import subprocess,pickle
#  이름, 자료, 마디들(None=전부), 면 수[가까이, 멀리], 그림 크기
L=[('rkA','boulder_01',None,[420,60],512),('rkB','rock_moss_set_01',[0],[360,60],512),('rkC','rock_moss_set_01',[2],[300,56],0),('rkD','rock_moss_set_01',[4],[360,60],0),('rkE','namaqualand_boulder_04',None,[380,60],512),
('rkF','rock_07',None,[150,36],256),('rkG','rock_09',None,[90,28],256),('ammo','ammo_box',None,[420,90],256),('barl','barrel_03',None,[620,90],512),('mcrt','old_military_crate',[0,1,2,3,4],[560,90],512),('wcrt','wooden_crate_01',None,[700,90],512),('jery','metal_jerrycan_green',None,[620,80],256),('tyre','old_tyre',None,[420,70],256),('buck','wooden_bucket_01',None,[500,70],256)]
S=2048;atC=np.full((S,S,3),110,np.uint8);atN=np.zeros((S,S,3),np.uint8);atN[...]=(200,128,128);x=y=rh=0;pos={};out={};J=[];M={}
order=sorted({(k,s) for _,k,_,_,s in L if s},key=lambda a:-a[1])
for k,s in order:
    if x+s>S:x=0;y+=rh;rh=0
    pos[k]=(x,y,s);x+=s;rh=max(rh,s)
print('그림 높이',y+rh)
for n,k,nd,tris,sz in L:
    s=Scan(k);V=[];Nn=[];U=[];I=[];b=0;ns=nd if nd is not None else range(len(s.g['nodes']))
    for q in ns:
        if 'mesh' not in s.g['nodes'][q]:continue
        T0=s.T(q)
        for m,P,N,uv,i in s.prims(q):
            if m.get('alphaMode')=='BLEND':continue
            V.append(P+T0);Nn.append(N);U.append(uv);I.append(i+b);b+=len(P);mat=m
    V=np.concatenate(V);Nn=np.concatenate(Nn);U=np.concatenate(U);I=np.concatenate(I)
    if U.min()<-.01 or U.max()>1.01:print('  uv 범위',n,U.min(0),U.max(0))
    c=(V.min(0)+V.max(0))/2;c[1]=V[:,1].min();V=V-c;X,Y,Z=pos[k];px=1.5/Z;UU=np.clip(U%1.0 if U.max()>1.01 or U.min()<-.01 else U,px,1-px)
    if sz:
        dc=cv2.resize(rgba(s.tex(mat))[...,:3],(Z,Z),interpolation=cv2.INTER_AREA);nn=cv2.resize(s.tex(mat,'normalTexture'),(Z,Z),interpolation=cv2.INTER_AREA);ar=cv2.resize(s.tex(mat,'metallicRoughnessTexture'),(Z,Z),interpolation=cv2.INTER_AREA)
        ao=ar[...,2:3].astype(np.float32)/255
        if n=='barl':g=dc.astype(np.float32)@np.array([.3,.5,.2]);dc=np.repeat((g/g[:, :Z//2].mean()*150)[...,None],3,2)
        atC[Y:Y+Z,X:X+Z]=np.clip(dc*(.55+.45*ao),0,255);atN[Y:Y+Z,X:X+Z]=np.dstack([ar[...,1],nn[...,1],nn[...,2]])   # BGR: 거칠기, 법선 y, 법선 x
    ext=(V.max(0)-V.min(0)).max();(V/ext).astype(np.float32).tofile(f's_{n}.v');I.astype(np.uint32).tofile(f's_{n}.i');np.hstack([Nn,UU]).astype(np.float32).tofile(f's_{n}.a');J.append(dict(n=f's_{n}',t=tris,a=1));M[n]=(V,Nn,(UU*Z+[X,Y])/S);print(n,len(I)//3,'크기',(V.max(0)-V.min(0)).round(2))
for j in range(2):J.append(dict(n=f'wood{j}',t=[260,90]))
json.dump(J,open('sj.json','w'));cv2.imwrite('out/scan.webp',atC[:y+rh],[cv2.IMWRITE_WEBP_QUALITY,84]);cv2.imwrite('out/scann.webp',atN[:y+rh],[cv2.IMWRITE_WEBP_QUALITY,80]);print(os.path.getsize('out/scan.webp')//1024,os.path.getsize('out/scann.webp')//1024,atC[:y+rh].shape)
print(subprocess.run(['node','simp.mjs'],capture_output=True,text=True).stdout)
# 한 묶음으로: 위치 int16(±크기), 법선 int8, uv uint16
BIN=b'';META={}
def smooth(V,idx,keep):
    """줄인 그물에서 법선을 다시 구한다. 같은 자리의 점은 한 점으로 보고, 많이 꺾인 모서리는 남긴다"""
    t=idx.reshape(-1,3).astype(np.int64);k=np.round(V/ (np.abs(V).max()*2e-4)).astype(np.int64);_,w=np.unique(k,axis=0,return_inverse=True);w=w.reshape(-1);f=np.cross(V[t[:,1]]-V[t[:,0]],V[t[:,2]]-V[t[:,0]]);N=np.zeros((w.max()+1,3))
    for q in range(3):np.add.at(N,w[t[:,q]],f)
    n=N[w];return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def pack(name,V,Nn,U,idx):
    global BIN
    if name[:2]=='rk':
        a,b=smooth(V,idx[0],Nn),smooth(V,idx[1],Nn);z=np.linalg.norm(a,axis=1)<.5;a[z]=b[z];z=np.linalg.norm(a,axis=1)<.5;a[z]=[0,1,0];Nn=a
    LV=[];used=np.unique(np.concatenate(idx));rm=np.full(len(V),-1);rm[used]=np.arange(len(used));v,n,u=V[used],Nn[used],U[used];sc=float(np.abs(v).max());o=len(BIN);BIN+=np.round(v/sc*32767).astype('<i2').tobytes();
    while len(BIN)%4:BIN+=b'\0'
    o1=len(BIN);n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);BIN+=np.round(np.hstack([n,n[:,:1]*0])*127).astype('i1').tobytes();o2=len(BIN);BIN+=np.round(np.clip(u,0,1)*65535).astype('<u2').tobytes();q=[]
    for i in idx:
        q.append([len(BIN),len(i)]);BIN+=rm[i].astype('<u2').tobytes()
        while len(BIN)%4:BIN+=b'\0'
    META[name]=dict(s=round(sc,5),n=len(used),o=[o,o1,o2],i=q);print(name,len(used),[len(i)//3 for i in idx])
for n,(V,Nn,U) in M.items():pack(n,V,Nn,U,[np.fromfile(f's_{n}.o{k}',np.uint32) for k in range(2)])
P=[pickle.load(open(f'out_pine_{k}.pkl','rb')) for k in 'bc']
for j,p in enumerate(P):
    V=np.concatenate([w[0] for w in p['wood']]);Nn=np.concatenate([w[1] for w in p['wood']]);a=np.arctan2(V[:,2],V[:,0])/6.2832+.5;U=np.stack([a,np.clip(V[:,1]/20,0,1)],1);pack(f'pine{j}',V,Nn,U,[np.fromfile(f'wood{j}.o{k}',np.uint32) for k in range(2)])
open('out/scan.bin','wb').write(BIN);fl=json.load(open('flora_a.json'));json.dump(dict(m=META,**fl),open('out/scan.json','w'),separators=(',',':'));print(len(BIN)//1024,os.path.getsize('out/scan.json')//1024)
