# 소리 파일들의 스펙트로그램을 한 장에: sheet.py 나올그림 파일...
import sys,subprocess,numpy as np,cv2
SR=32000
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).copy()
def spec(x,T=4.0,W=420,H=150):
    n=int(T*SR);x=np.pad(x[:n],(0,max(0,n-len(x))));w=np.hanning(1024);hop=max(1,(n-1024)//W);X=np.stack([np.abs(np.fft.rfft(x[i*hop:i*hop+1024]*w)) for i in range(W)],1)
    f=np.fft.rfftfreq(1024,1/SR);q=np.geomspace(40,14000,H);Y=np.stack([X[np.argmin(abs(f-a))] for a in q[::-1]]);D=20*np.log10(Y+1e-4);D=np.clip((D+20)/70,0,1);return cv2.applyColorMap((D*255).astype(np.uint8),cv2.COLORMAP_INFERNO)
def stat(x):
    if len(x)<100:return '-'
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);P=abs(F)**2;t=P.sum()+1e-12
    e=np.convolve(x*x,np.ones(640)/640,'same');pk=e.argmax()/SR
    return '%.1fs pk%.2f lo%d mid%d hi%d max%.2f'%(len(x)/SR,pk,100*P[f<150].sum()/t,100*P[(f>=400)&(f<4000)].sum()/t,100*P[f>=4000].sum()/t,abs(x).max())
if __name__=='__main__':
    R=[]
    for f in sys.argv[2:]:
        x=load(f);im=spec(x);cv2.putText(im,f.split('/')[-1][:34],(4,14),0,.42,(255,255,255),1,cv2.LINE_AA);cv2.putText(im,stat(x),(4,30),0,.36,(160,255,160),1,cv2.LINE_AA);R.append(im)
    n=4
    while len(R)%n:R.append(np.zeros_like(R[0]))
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[i:i+n]) for i in range(0,len(R),n)]))
