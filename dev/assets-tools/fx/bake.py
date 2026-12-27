import numpy as np,ctypes,cv2,time,sys
C=ctypes.CDLL('./fluid.so')
def run(kind,nx,ny,nz,warm,fr,sub,W,H,seed):
    o=np.zeros((fr,H,W,5),np.float32);t=time.time();C.run(kind,nx,ny,nz,warm,fr,sub,o.ctypes.data_as(ctypes.POINTER(ctypes.c_float)),W,H,seed);print(kind,'초',round(time.time()-t,1),'최대',o.max((0,1,2)).round(2));return o
def sheet(o,c):
    f,h,w,_=o.shape;r=f//c;return o.reshape(r,c,h,w,5).transpose(0,2,1,3,4).reshape(r*h,c*w,5)
which=sys.argv[1] if len(sys.argv)>1 else '012'
P={'0':(0,128,128,112,8,64,2,128,128,4),'3':(3,112,224,112,1,32,3,128,256,5),'1':(1,144,144,112,0,64,2,128,128,7),'2':(2,72,144,72,160,40,2,128,256,3)}
for k in which:
    o=run(*P[k]);np.save(f'f{k}.npy',o.astype(np.float16))
    s=sheet(o[:64] if k in '01' else o[:32],8);A=s[...,3:4];L=s[...,0:1]*.55+s[...,2:3]*.6
    e=s[...,4:5];im=np.array([.30,.32,.34])*1.0*(1-A)+A*(L*np.array([.75,.78,.8])+.08);fire=1-np.exp(-e*np.array([.35,1.1,4.])*1.0);im=im+fire
    im=np.clip(im,0,1)**(1/2.2);cv2.imwrite(f'v{k}.jpg',(im*255).astype(np.uint8))
