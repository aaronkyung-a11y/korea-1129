import numpy as np
def load(p):
    L=open(p).read().split('\n');names=[];par=[];off=[];ch=[];st=[];i=0
    while not L[i].startswith('MOTION'):
        s=L[i].split()
        if s and s[0] in('ROOT','JOINT','End'):
            names.append(s[1] if s[0]!='End' else names[-1]+'_e');par.append(st[-1] if st else -1);cur=len(names)-1;ch.append([]);off.append([0,0,0])
        elif s and s[0]=='{':st.append(cur)
        elif s and s[0]=='}':st.pop()
        elif s and s[0]=='OFFSET':off[cur]=[float(x) for x in s[1:]]
        elif s and s[0]=='CHANNELS':ch[cur]=s[2:]
        i+=1
    n=int(L[i+1].split()[1]);dt=float(L[i+2].split()[2]);D=np.array([[float(x) for x in l.split()] for l in L[i+3:i+3+n]]);return names,par,np.array(off),ch,D,dt
def rot(ax,a):
    a=np.radians(a);c,s=np.cos(a),np.sin(a);o=np.zeros((len(a),3,3));k='XYZ'.index(ax);i,j=(k+1)%3,(k+2)%3;o[:,k,k]=1;o[:,i,i]=c;o[:,j,j]=c;o[:,i,j]=-s;o[:,j,i]=s;return o
def fk(p):
    N,par,off,ch,D,dt=load(p);n=len(D);R=np.zeros((len(N),n,3,3));P=np.zeros((len(N),n,3));c=0
    for j in range(len(N)):
        r=np.repeat(np.eye(3)[None],n,0);t=np.repeat(off[j][None],n,0)
        for q in ch[j]:
            if 'position' in q:t=t.copy();t[:,'XYZ'.index(q[0])]=D[:,c]+(off[j]['XYZ'.index(q[0])] if j else 0)
            else:r=r@rot(q[0],D[:,c])
            c+=1
        if par[j]<0:R[j]=r;P[j]=t
        else:R[j]=R[par[j]]@r;P[j]=P[par[j]]+np.einsum('nij,nj->ni',R[par[j]],t)
    return dict(n=N,p=P,r=R,dt=dt,i={a:k for k,a in enumerate(N)},par=par)
