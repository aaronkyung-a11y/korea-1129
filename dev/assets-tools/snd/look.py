import sys,subprocess,numpy as np,cv2
from scipy.signal import stft
SR=44100
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).copy()
def onsets(x,th=.12):
    h=220;e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]);e/=e.max()+1e-9
    o=[];last=-9
    for i in range(1,len(e)):
        if e[i]>th and e[i]>2.0*max(e[max(0,i-6):i].min(),.01) and i-last>8:o.append(i);last=i
    return [(round(i*h/SR,3),round(float(e[i:i+8].max()),2)) for i in o]
def panel(f,W=1200,H=150):
    x=load(f);d=len(x)/SR
    _,_,S=stft(x,SR,nperseg=512,noverlap=512-max(32,len(x)//W));S=20*np.log10(abs(S)+1e-6);S=np.clip((S-S.max()+70)/70,0,1)
    fr=np.linspace(0,1,H)**2*(S.shape[0]-1);im=S[fr.astype(int)][::-1]
    im=cv2.applyColorMap((cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA)*255).astype(np.uint8),cv2.COLORMAP_INFERNO)
    w=np.zeros((60,W,3),np.uint8);n=np.linspace(0,len(x),W+1).astype(int);m=abs(x).max()+1e-9
    for i in range(W):
        s=x[n[i]:max(n[i]+1,n[i+1])]/m;cv2.line(w,(i,int(30-29*s.max())),(i,int(30-29*s.min())),(180,220,180),1)
    for t in np.arange(0,d,.1 if d<4 else 1):
        a=int(t/d*W);cv2.line(im,(a,H-6),(a,H),(255,255,255),1)
    cv2.putText(im,f"{f.split('/')[-1]} {d:.2f}s pk{abs(x).max():.2f}",(6,14),0,.45,(255,255,255),1)
    return np.vstack([im,w])
if __name__=='__main__':
    P=[]
    for f in sys.argv[2:]:
        P.append(panel(f));print(f.split('/')[-1],round(len(load(f))/SR,2),onsets(load(f)))
    cv2.imwrite(sys.argv[1],np.vstack(P))
