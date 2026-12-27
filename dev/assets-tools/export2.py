import numpy as np,json,base64,zlib
G=json.load(open('work/g.json'));L=json.load(open('work/lod.json'));Z=np.load('work/g.npz');buf=bytearray();hdr=[]
def put(a):
    while len(buf)%4:buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return [o,a.size]
tot={}
for gi,g in enumerate(G):
    n=g['name'];lv=[np.array(x,np.int64) for x in L[n]];used=np.unique(np.concatenate(lv));mp=np.full(used.max()+1,-1);
    # 정점 순서는 낮은 단계에서 쓰는 것부터(단계별로 앞부분만 쓰도록)
    order=[];seen=set()
    for x in lv[::-1]:
        for v in x:
            if v not in seen:seen.add(v);order.append(v)
    order=np.array(order);mp[order]=np.arange(len(order));nv=[len(np.unique(x)) for x in lv];cum=[];
    for k in range(len(lv)):cum.append(int(max(mp[x].max() for x in lv[k:])+1))
    uv=Z[f'{gi}_uv'][order];w=Z[f'{gi}_w'][order];ix=np.argsort(-w,1)[:,:3];wt=np.take_along_axis(w,ix,1);wt/=wt.sum(1,keepdims=True);q=np.round(wt*255).astype(int);q[:,0]+=255-q.sum(1);ix[q==0]=0
    e=dict(n=n,v=len(order),c=cum,uv=put(np.clip(np.round(uv*65535),0,65535).astype('<u2')),si=put(ix.astype('u1')),sw=put(q.astype('u1')),i=[put(mp[x].astype('<u2')) for x in lv],p={},m={},x={})
    for v in g['vars']:
        P=Z[f'{gi}_P_{v}'][order];N=Z[f'{gi}_N_{v}'][order];e['p'][v]=put(np.round(P*12000).astype('<i2'));e['m'][v]=put(np.round(np.clip(N,-1,1)*127).astype('i1'))
    x=g['extra']
    if 'part' in x:e['x']['part']=put(np.array(x['part'],'u1')[order])
    if 'eye' in x:e['x']['eye']=x['eye'];e['x']['names']=x['names'];e['x']['mouth']=x['mouth']
    hdr.append(e);print(n,len(order),cum,[len(x)//3 for x in lv])
F=np.load('work/fp.npz')
ALT={'fpR':('','c','h'),'fpL':('','m','o')}
for n in('fpR','fpL'):
    I=F[n+'_i'];used=np.unique(I);mp=np.full(I.max()+1,-1);mp[used]=np.arange(len(used));hdr.append(dict(n=n,v=len(used),c=[len(used)],uv=put(np.clip(np.round(F[n+'_uv'][used]*65535),0,65535).astype('<u2')),si=put(np.zeros(1,'u1')),sw=put(np.zeros(1,'u1')),i=[put(mp[I].astype('<u2'))],p={a or 'p':put(np.round(F[n+'_'+a+'p'][used]*12000).astype('<i2')) for a in ALT[n]},m={a or 'p':put(np.round(F[n+'_'+a+'n'][used]*127).astype('i1')) for a in ALT[n]},x={}));print(n,len(used),len(I)//3)
h=json.dumps(hdr,separators=(',',':'));open('work/people.json','w').write(h);open('work/people.bin','wb').write(bytes(buf));print(len(h),len(buf),len(zlib.compress(bytes(buf),9)))
