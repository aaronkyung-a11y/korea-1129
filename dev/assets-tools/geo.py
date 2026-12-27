from mh import *
import numpy as np
S=.107
BONES=[['hips',-1,0,.95,0],['spine',0,0,.13,0],['chest',1,0,.2,0],['neck',2,0,.215,.0],['head',3,0,.085,.012],['uaL',2,.185,.135,0],['laL',5,0,-.275,0],['haL',6,0,-.245,0],['uaR',2,-.185,.135,0],['laR',8,0,-.275,0],['haR',9,0,-.245,0],['thL',0,.092,-.04,0],['shL',11,0,-.42,0],['ftL',12,0,-.41,0],['thR',0,-.092,-.04,0],['shR',14,0,-.42,0],['ftR',15,0,-.41,0],['gun',2,0,0,.3],['jaw',4,0,0,0],['lid',4,0,0,0],['brow',4,0,0,0]]
BI={b[0]:i for i,b in enumerate(BONES)}
BWd=[]
for b in BONES:
    p=np.zeros(3) if b[1]<0 else BWd[b[1]];BWd.append(p+np.array(b[2:5]))
PAR={b['name']:b['parent'] for b in BM['bones']}
def chain(n):
    r=[]
    while n:r.append(n);n=PAR.get(n)
    return r
def our(n):
    c=chain(n);s='L' if n.endswith('.L') else 'R' if n.endswith('.R') else ''
    for q in c:
        k=q.split('.')[0]
        if k in('orbicularis03',):return 'lid'
        if k.startswith('oculi0'):return 'brow'
        if k=='jaw':return 'jaw'
        if k=='head':return 'head'
        if k.startswith('neck'):return 'neck'
        if k in('wrist',):return 'ha'+s
        if k.startswith('lowerarm'):return 'la'+s
        if k.startswith('upperarm'):return 'ua'+s
        if k.startswith(('clavicle','shoulder','breast','spine01','spine02')):return 'chest'
        if k.startswith('spine03') or k.startswith('spine04'):return 'spine'
        if k.startswith('foot') or k.startswith('toe'):return 'ft'+s
        if k.startswith('lowerleg'):return 'sh'+s
        if k.startswith('upperleg'):return 'th'+s
    return 'hips'
OM=[our(n) for n in BN];OW=np.zeros((len(P0),len(BONES)))
for j,o in enumerate(OM):OW[:,BI[o]]+=W[:,j]
def rot(axis,a):
    x,y,z=np.array(axis,float)/np.linalg.norm(axis);c,s=np.cos(a),np.sin(a);C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def align(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);n=np.linalg.norm(v)
    return np.eye(3) if n<1e-9 else rot(v/n,np.arctan2(n,a@b))
def posed(v,curl=(.55,.75,.5),thumb=.35,spread=0.,out=.0,curlL=None,thumbL=None):
    """v(MakeHuman 좌표)를 팔을 내린 우리 기본 자세로. 반환: 뼈마다 4x4"""
    J={n:bone(v,n) for n in BN};M={}
    def app(n,R,piv):
        A=np.eye(4);A[:3,:3]=R;A[:3,3]=piv-R@piv
        for m in BN:
            if n in chain(m):M[m]=A@M[m]
    for n in BN:M[n]=np.eye(4)
    def cur(n,k=0):return (M[n]@np.append(J[n][k],1))[:3]
    for s,sg in(('L',1),('R',-1)):
        dn=np.array([sg*out,-1,0.])
        app('upperarm01.'+s,align(cur('lowerarm01.'+s)-cur('upperarm01.'+s),dn),cur('upperarm01.'+s))
        app('lowerarm01.'+s,align(cur('wrist.'+s)-cur('lowerarm01.'+s),np.array([0,-1,0.])),cur('lowerarm01.'+s))
        # 엄지가 앞(+z)을 보도록 아래팔을 비튼다
        t=cur('finger2-1.'+s)-cur('finger5-1.'+s);a=np.arctan2(t[0],t[2]);R1=rot([0,1,0],-a*.35);R2=rot([0,1,0],-a*.65)
        app('lowerarm01.'+s,R1,cur('lowerarm01.'+s));app('lowerarm02.'+s,R2,cur('lowerarm02.'+s))
        app('wrist.'+s,align(cur('finger3-1.'+s)-cur('wrist.'+s),np.array([0,-1,0.])),cur('wrist.'+s))
        ax=cur('finger2-1.'+s)-cur('finger5-1.'+s);ax/=np.linalg.norm(ax)
        for f in range(2,6):
            for k in range(1,4):
                c=(curlL if s=='L' and curlL else curl)[k-1]*(1+(f-2)*.08);app(f'finger{f}-{k}.'+s,rot(ax,-sg*c),cur(f'finger{f}-{k}.'+s))
        d=cur('finger1-3.'+s,1)-cur('finger1-1.'+s);ta=np.cross(d,np.array([-sg,0,0.]));ta/=np.linalg.norm(ta)
        for k in(1,2,3):app(f'finger1-{k}.'+s,rot(ta,thumbL[k-1] if s=='L' and thumbL is not None else thumb*(1 if k==1 else .8)),cur(f'finger1-{k}.'+s))
        app('upperleg01.'+s,align(cur('lowerleg01.'+s)-cur('upperleg01.'+s),np.array([0,-1,0.])),cur('upperleg01.'+s))
        app('lowerleg01.'+s,align(cur('foot.'+s)-cur('lowerleg01.'+s),np.array([0,-1,0.])),cur('lowerleg01.'+s))
        t=cur('toe1-1.'+s)+cur('toe5-1.'+s)-2*cur('foot.'+s);app('foot.'+s,rot([0,1,0],-np.arctan2(t[0],t[2])),cur('foot.'+s))
    return M,J
def fit(v,sc=S,**kw):
    """자세를 잡고 우리 뼈대 크기에 맞춘 뒤 (정점별 변환 함수, 정점) 반환"""
    M,J=posed(v,**kw)
    def cur(n,k=0):return (M[n]@np.append(J[n][k],1))[:3]
    anc={'uaL':'upperarm01.L','laL':'lowerarm01.L','haL':'wrist.L','uaR':'upperarm01.R','laR':'lowerarm01.R','haR':'wrist.R','thL':'upperleg01.L','shL':'lowerleg01.L','ftL':'foot.L','thR':'upperleg01.R','shR':'lowerleg01.R','ftR':'foot.R','head':'head','neck':'neck01'}
    F={}
    y0=(cur('upperleg01.L')[1]+cur('upperleg01.R')[1])/2;y1=cur('neck01')[1];z0=(cur('upperleg01.L')[2])*.5;zn=cur('neck01')[2]
    # 몸통: y는 고관절→목을 직선으로 잇고, z는 가운데를 맞춘다
    def torso(p):
        q=p*sc;t=(p[...,1]-y0)/(y1-y0);q[...,1]=.91+t*(1.495-.91);q[...,2]-=zn*sc*np.clip(t,0,1);return q
    seg={'uaL':('laL',),'laL':('haL',),'uaR':('laR',),'laR':('haR',),'thL':('shL',),'shL':('ftL',),'thR':('shR',),'shR':('ftR',)}
    out={}
    for i,b in enumerate(BONES):
        n=b[0]
        if n in anc and n not in('neck',):
            c=cur(anc[n]);tg=BWd[i];k=1
            if n in seg:
                e=cur(anc[seg[n][0]]);k=(tg[1]-BWd[BI[seg[n][0]]][1])/((c[1]-e[1])*sc)
            out[n]=lambda p,c=c,tg=tg,k=k:(p-c)*sc*np.array([1,k,1])+tg
        elif n in('jaw','lid','brow'):out[n]=None
        else:out[n]=torso
    for n in('jaw','lid','brow'):out[n]=out['head']
    def ap(P,w):
        """P: (n,3) MakeHuman 좌표, w: (n,163)"""
        r=np.zeros_like(P);Ph=np.concatenate([P,np.ones((len(P),1))],1)
        for j,n in enumerate(BN):
            k=w[:,j];ix=np.where(k>1e-5)[0]
            if len(ix):r[ix]+=out[OM[j]]((Ph[ix]@M[n].T)[:,:3])*k[ix,None]
        return r
    return ap,M,J
