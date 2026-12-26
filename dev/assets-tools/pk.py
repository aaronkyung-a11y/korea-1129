import gzip,json,struct,numpy as np
A='/home/claude/assets/npm/x_ara3d-data-1.4.0/package/assets/'
T={'Uint8Array':np.uint8,'Int8Array':np.int8,'Uint16Array':np.uint16,'Int16Array':np.int16,'Uint32Array':np.uint32,'Int32Array':np.int32,'Float32Array':np.float32}
def pack(p):
    b=open(A+p,'rb').read()
    if b[:2]==b'\x1f\x8b':b=gzip.decompress(b)
    m,n=struct.unpack('<II',b[:8]);h=json.loads(b[8:8+n]);o=b[8+n:];ar={}
    for e in h['arrays']:
        t=T.get(e['type']) or T.get({'u8':'Uint8Array','i8':'Int8Array','u16':'Uint16Array','i16':'Int16Array','u32':'Uint32Array','i32':'Int32Array','f32':'Float32Array'}.get(e['type'],''));ar[e['name']]=np.frombuffer(o,t,e['length'],e['offset']).copy()
    return h['meta'],ar
def targets():
    m,a=pack('targets.pack')
    if m['format']==2:
        out=[]
        for k in'xyz':
            v=(a[k+'lo'].astype(np.int64)|(a[k+'hi'].astype(np.int64)<<8));r=np.zeros(len(v),np.int64)
            for s,n,_ in m['targets'].values():r[s:s+n]=np.cumsum(v[s:s+n])&65535
            out.append(r.astype(np.uint16).astype(np.int16))
        ix=a['idx'].astype(np.int64);r=np.zeros(len(ix),np.int64)
        for s,n,_ in m['targets'].values():r[s:s+n]=np.cumsum(ix[s:s+n])
        a={'idx':r,'d':np.stack(out,1)}
    return m,a
