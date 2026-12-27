import json,numpy as np,cv2,ctypes,os
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
class Scan:
    def __init__(s,k):
        s.k=k;s.d=f'/home/claude/assets/ph/mdl/{k}/';s.g=json.load(open(s.d+k+'.gltf'));s.b=[np.memmap(s.d+b['uri'],np.uint8,'r') for b in s.g['buffers']]
    def acc(s,i):
        a=s.g['accessors'][i];v=s.g['bufferViews'][a['bufferView']];t=CT[a['componentType']];n=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0);sz=np.dtype(t).itemsize*n
        if st and st!=sz:
            r=np.lib.stride_tricks.as_strided(s.b[v['buffer']][o:],(a['count'],sz),(st,1));r=np.ascontiguousarray(r).view(t).reshape(-1,n)
        else:r=s.b[v['buffer']][o:o+a['count']*sz].view(t).reshape(-1,n)
        return r
    def prims(s,node):
        """[(재질, 위치, 법선, uv, 색인)] 마디 자리는 원점으로"""
        N=s.g['nodes'][node];sc=np.array(N.get('scale',[1,1,1]),np.float32);q=N.get('rotation');M=np.eye(3,dtype=np.float32)
        if q:x,y,z,w=q;M=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]],np.float32)
        out=[]
        for p in s.g['meshes'][N['mesh']]['primitives']:
            A=p['attributes'];out.append((s.g['materials'][p['material']],(np.asarray(s.acc(A['POSITION']),np.float32)*sc)@M.T,np.asarray(s.acc(A['NORMAL']),np.float32)@M.T,np.asarray(s.acc(A['TEXCOORD_0']),np.float32),np.asarray(s.acc(p['indices'])).reshape(-1).astype(np.int64)))
        return out
    def T(s,node):return np.array(s.g['nodes'][node].get('translation',[0,0,0]),np.float32)
    def tex(s,mat,slot='baseColorTexture'):
        t=(mat['pbrMetallicRoughness'].get(slot) or mat.get(slot))
        if t is None:return None
        im=s.g['images'][s.g['textures'][t['index']]['source']]['uri'];r=cv2.imread(s.d+im,cv2.IMREAD_UNCHANGED);r=r if r.dtype==np.uint8 else (r//257).astype(np.uint8)
        import glob
        f=glob.glob(s.d+'alpha_*.png')
        if getattr(s,'dry',0) and os.path.exists(s.d+'dry.jpg'):r=cv2.imread(s.d+'dry.jpg')
        if f and r.shape[2]==3 and slot=='baseColorTexture' and 'pine' not in s.k:
            a=cv2.imread(f[0],cv2.IMREAD_UNCHANGED);a=a if a.ndim==2 else a[...,0];a=a if a.dtype==np.uint8 else (a//257).astype(np.uint8);r=np.dstack([r,cv2.resize(a,(r.shape[1],r.shape[0]))])
        return r
C=ctypes.CDLL('/home/claude/assets/ph/cards.so');fp=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_float));up=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_uint8))
def shoot(layers,R,ox,oy,px,W,H,ss=4):
    """layers: [(P9,UV6,S3,N9,RGBA,알파시험)]; 돌려줌: BGR, 알파(덮인 비율), 법선"""
    w,h=W*ss,H*ss;z=np.full(w*h,-1e9,np.float32);o=np.zeros(w*h*4,np.uint8);on=np.zeros(w*h*3,np.uint8);R=np.asarray(R,np.float32).reshape(-1).copy()
    for P,U,S,N,T,at in layers:
        P,U,S,N=[np.ascontiguousarray(a,np.float32) for a in(P,U,S,N)];T=np.ascontiguousarray(T)
        C.raster(len(P),fp(P),fp(U),fp(S),fp(N),up(T),T.shape[1],T.shape[0],int(at),fp(R),ctypes.c_float(ox),ctypes.c_float(oy),ctypes.c_float(px*ss),w,h,fp(z),up(o),up(on))
    o=o.reshape(h,w,4).astype(np.float32);a=o[...,3:]/255;f=lambda x:cv2.resize(x,(W,H),interpolation=cv2.INTER_AREA);A=f(a[...,0]);c=f(o[...,:3]*a)/np.maximum(A,1e-4)[...,None];n=f(on.reshape(h,w,3).astype(np.float32)*a)/np.maximum(A,1e-4)[...,None]
    return c,A,n
def rgba(t):return np.dstack([t[...,:3],t[...,3] if t.shape[2]==4 else np.full(t.shape[:2],255,np.uint8)])
def bleed(c,A,it=24):
    """빈 자리에 가장자리 색을 번지게 해 작은 그림에서 검은 테가 안 생기게"""
    c=c.copy();m=(A>.02).astype(np.float32)
    for _ in range(it):
        k=cv2.blur(m,(3,3));q=cv2.blur(c*m[...,None],(3,3))/np.maximum(k,1e-4)[...,None];e=(m<.5)&(k>0);c[e]=q[e];m[e]=1
    mean=(c*(A>.3)[...,None]).sum((0,1))/max(1,(A>.3).sum());c[m<.5]=mean;return c
