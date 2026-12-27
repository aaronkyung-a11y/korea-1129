import json,base64,ctypes,numpy as np,time
C=ctypes.CDLL('./ao.so');f=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_float));D=json.load(open('geo.json'));G={}
for r in D['R']:G[r['k']]=(np.frombuffer(base64.b64decode(r['p']),np.float32).reshape(-1,3),np.frombuffer(base64.b64decode(r['n']),np.float32).reshape(-1,3),np.frombuffer(base64.b64decode(r['i']),np.uint32).reshape(-1,3))
def run(P,N,T,nr=72,md=.30):
    P=np.ascontiguousarray(P,np.float32);N=np.ascontiguousarray(N,np.float32);T=np.ascontiguousarray(T.reshape(-1,9),np.float32);o=np.zeros(len(P),np.float32);C.ao(len(P),f(P),f(N),len(T),f(T),nr,ctypes.c_float(md),f(o));return o
buf=bytearray();H={};t0=time.time();done={}
def put(k,a):H[k]=[len(buf),len(a)];buf.extend(np.clip(np.round(a*255),0,255).astype(np.uint8).tobytes())
for k,(P,N,I) in G.items():
    if k[:4]=='head':continue
    t,L=k[:-1],k[-1];hp,hn,hi=G['head'+L];T=np.concatenate([P[I],hp[hi]]);put(k,run(P,N,T));h=D['hat'][t]
    if (h,L) not in done:done[(h,L)]=1;put(f'h_{h}_{L}',run(hp,hn,T))
open('ao.bin','wb').write(bytes(buf));json.dump(H,open('ao.json','w'),separators=(',',':'));print('덩어리',len(H),'크기',len(buf),'초',round(time.time()-t0,1));a=np.frombuffer(bytes(buf),np.uint8);print('분포',np.percentile(a,[2,25,50,75,98]))
