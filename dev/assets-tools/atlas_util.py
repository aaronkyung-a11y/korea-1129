import numpy as np,cv2
from pk import A
TEX=A+'textures/';ACG='/home/claude/assets/acg/x/'
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4);srgb=lambda a:np.where(np.clip(a,0,1)<=.0031308,np.clip(a,0,1)*12.92,1.055*np.clip(a,1e-6,1)**(1/2.4)-.055)
def rd(p):return cv2.imread(p,cv2.IMREAD_UNCHANGED).astype(np.float32)/255
def acg(n,crop=1.):
    d=ACG+n+'/'+n+'_1K-JPG_';g=lambda k:rd(d+k+'.jpg');c=g('Color')[...,::-1];nn=g('NormalGL')[...,::-1][...,:3];r=g('Roughness');r=r if r.ndim==2 else r[...,0];q=int(c.shape[0]*crop);return c[:q,:q],nn[:q,:q],r[:q,:q]
