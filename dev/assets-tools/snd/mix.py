"""재장전 소리: CC0 녹음(OpenGameArt)을 잘라 겹쳐 동작마다 한 소리로 만든다"""
import numpy as np,subprocess,json,sys
from scipy.signal import butter,sosfiltfilt,sosfilt
from look import load,panel,SR
import cv2
rng=np.random.default_rng(5);_c={}
def src(f):
    if f not in _c:_c[f]=load(f)
    return _c[f]
def cut(f,a,b,r=1,hp=0,lp=0,fi=.002,fo=.02):
    x=src(f)[int(a*SR):int(b*SR)].copy();x=x/(abs(x).max()+1e-9)
    if r!=1:n=int(len(x)/r);x=np.interp(np.arange(n)*r,np.arange(len(x)),x).astype(np.float32)
    if hp:x=sosfilt(butter(2,hp,'hp',fs=SR,output='sos'),x)
    if lp:x=sosfilt(butter(2,min(lp,20000),'lp',fs=SR,output='sos'),x)
    i=max(1,int(fi*SR));o=max(1,int(fo*SR));o=min(o,len(x)//2);i=min(i,len(x)//2);x[:i]*=np.linspace(0,1,i);x[-o:]*=np.linspace(1,0,o)**2;return x
def body(fs,d,dec):
    """몸통의 묵직함: 아주 짧게 끊기는 낮은 울림. 음으로 들리지 않게 잡음을 섞는다"""
    d=min(d,.11);t=np.arange(int(d*SR))/SR;r=np.random.default_rng(int(fs[0]));o=sum(np.sin(2*np.pi*f*t*(1+.5*np.exp(-t*90))+r.random()*6)*np.exp(-t*k*2.1)*g for f,k,g in zip(fs,dec,(1,.8,.6)))
    n=sosfilt(butter(2,[fs[0]*.8,fs[-1]*1.8],'bp',fs=SR,output='sos'),r.standard_normal(len(t)))*np.exp(-t*55);return (o*.40+n*1.5)*np.minimum(1,t*2500)
def cloth(d,lo=500,hi=3800,seed=1,n=5):
    """천과 가죽이 스치는 소리"""
    r=np.random.default_rng(seed);N=int(d*SR);t=np.arange(N)/SR;x=r.standard_normal(N);x=sosfilt(butter(2,[lo,hi],'bp',fs=SR,output='sos'),x);e=np.zeros(N)
    for k in range(n):
        c=d*(.1+.75*(k+r.random()*.7)/n);w=.010+.026*r.random();e+=np.exp(-((t-c)/w)**2)*(.25+.75*r.random())
    g=1+.7*sosfilt(butter(1,70,'lp',fs=SR,output='sos'),r.standard_normal(N))*6;x=x*e*np.clip(g,0,2.2);return x/(abs(x).max()+1e-9)
def mix(d,*L,drive=1.25,pk=.92):
    o=np.zeros(int(d*SR)+1)
    for x,at,g in L:
        i=int(at*SR);n=min(len(x),len(o)-i);o[i:i+n]+=x[:n]*g
    o=np.tanh(o*drive)/np.tanh(drive);o=sosfilt(butter(2,90,'hp',fs=SR,output='sos'),o);m=int(.03*SR);o[-m:]*=np.linspace(1,0,m);return o/(abs(o).max()+1e-9)*pk
O='oga/';M='mw/';R='rpg/'
S={
 # 총을 끌어당겨 돌려 잡는다
 'han':mix(.34,(cloth(.28,400,2600,3,3),0,.35),(cut(O+'gunreload1.wav',.08,.30,.85,hp=300),.03,.95),pk=.5),
 # 탄입대를 열고 꺼낸다: 천 + 탄이 달그락
 'pou':mix(.46,(cloth(.36,350,2800,8,4),0,.50),(cut(O+'gunreload1.wav',.06,.29,.8,hp=400),.13,.95),(cut(R+'item_misc_03.ogg',.0,.25,.72,hp=700,lp=7000),.16,.35),pk=.55),
 # 멈치를 누르고(딸깍) 탄창을 뽑는다(스르륵)
 'mout':mix(.42,(cut(O+'reload.wav',.095,.18,.9),0,.95),(cut(R+'lock_02.ogg',.05,.2,1.0,hp=500),.004,.45),(cut(O+'assaultriflereload1_0.wav',.13,.36,.85,hp=250),.075,.85),(cut(R+'metal_03.ogg',.05,.30,.92,hp=900,lp=8000),.08,.20),(body((300,520,800),.1,(70,80,90)),.0,.25),pk=.82),
 # 탄창 끝이 구멍에 닿고(톡) 밀려 올라가(스윽) 걸린다(철컥)
 'min':mix(.46,(cut(O+'reload.wav',.572,.64,.95),0,.55),(cut(R+'metal_03.ogg',.08,.24,1.1,hp=1200,lp=9000),.025,.20),(cut(O+'singlebullet1.wav',.10,.20,1.0),.055,.35),(cut(O+'clipload1.wav',.078,.255,.92),.115,1.0),(cut(O+'reload.wav',.645,.84,.88),.108,.95),(cut(M+'metal_hit_05.ogg',.012,.2,.8,lp=5000),.118,.25),(body((230,390,640),.16,(32,40,55)),.116,.65)),
 # 손바닥으로 밑을 쳐 올린다
 'tap':mix(.24,(cut(O+'clipload1.wav',.085,.24,.80,lp=2600),0,.9),(cloth(.05,700,3500,12,1),0,.35),(cut(O+'clipload2.wav',.072,.15,.9),.012,.45),(body((210,360,540),.12,(38,48,60)),0,.6),pk=.78),
 # 노리쇠를 당긴다 / 놓는다 (무거운 총)
 'bb':mix(.26,(cut(O+'shotguncock_0.wav',.045,.205,.92),0,1.0),(cut(M+'metal_spring_01.ogg',.02,.2,1.0,hp=900),.05,.12),(body((260,430,700),.1,(50,60,70)),.065,.35),pk=.85),
 'bf':mix(.50,(cut(O+'shotguncock_0.wav',.200,.473,.90),0,1.0),(cut(O+'gunreload1.wav',1.283,1.56,.95),.028,.75),(cut(M+'metal_spring_01.ogg',.02,.5,1.12,hp=1500),.05,.10),(body((200,330,560),.2,(24,32,45)),.03,.7)),
 # 노리쇠 (가벼운 카빈)
 'bb2':mix(.22,(cut(O+'reload.wav',1.03,1.17,1.0),0,1.0),(body((420,690,1000),.07,(70,80,90)),.045,.25),pk=.78),
 'bf2':mix(.40,(cut(O+'reload.wav',1.172,1.44,1.0),0,1.0),(cut(O+'assaultriflereload1_0.wav',1.272,1.50,1.1),.012,.55),(body((290,470,760),.14,(36,46,60)),.014,.5),pk=.9),
 # 개런드: 놋쇠 탄 여덟 발이 짤랑, 클립을 얹고(탁), 엄지로 누르면(드르륵… 철컥), 노리쇠가 튀어 나간다(처—컥)
 'gcl':mix(.42,(cloth(.30,350,2600,21,4),0,.28),(cut(R+'item_coins_03.ogg',.0,.36,.78,hp=800,lp=9000),.05,.95),(cut(R+'item_misc_01.ogg',.0,.3,.85,hp=700,lp=8000),.15,.70),pk=.62),
 'gse':mix(.22,(cut(O+'clipload2.wav',.070,.105,.88),0,.9),(cut(O+'singlebullet1.wav',.115,.25,.9),.004,.9),(cut(R+'item_misc_02.ogg',.0,.2,.8,hp=1000,lp=8000),.01,.25),(body((330,560,860),.08,(60,70,80)),0,.3),pk=.75),
 'gpu':mix(.44,*[(cut(O+'singlebullet1.wav',.12,.17,1.0+.07*k,hp=500),.045*k,.30+.05*k) for k in range(4)],(cut(R+'metal_03.ogg',.05,.28,1.0,hp=900,lp=8000),.0,.24),(cut(O+'clipload2.wav',.068,.20,.80),.195,1.0),(cut(O+'reload.wav',.645,.82,.86),.198,.75),(cut(O+'clipload1.wav',.085,.25,.85,lp=3500),.2,.8),(body((240,400,650),.15,(34,42,55)),.2,.6),pk=.88),
 'gbo':mix(.56,(cut(R+'metal_03.ogg',.12,.20,1.35,hp=1200),.0,.22),(cut(O+'shotguncock_0.wav',.195,.473,.98),.018,1.0),(cut(O+'gunreload1.wav',1.283,1.575,1.04),.046,.85),(cut(O+'reload.wav',1.172,1.40,.92),.044,.45),(cut(M+'metal_spring_01.ogg',.02,.55,1.2,hp=1600),.06,.11),(body((190,320,540),.22,(22,30,42)),.046,.75)),
 # 빈 클립이 땅에 떨어진다
 'gdr':mix(.40,(cut(R+'item_misc_02.ogg',.0,.36,.92,hp=900),0,.8),(cut(R+'item_coins_01.ogg',.0,.1,.9,hp=1200),.105,.35),pk=.5),
 # 로켓포: 탄이 통 안으로 미끄러지고 걸쇠가 걸린다
 'zin':mix(.72,(cut(M+'metal_sheet_03.ogg',.02,.50,.70,hp=250,lp=4200),0,.8),(cloth(.4,500,2600,31,3),.02,.3),(cut(O+'clipload1.wav',.078,.255,.70),.50,1.0),(body((170,290,470),.2,(20,28,40)),.5,.7),pk=.85),
 'zlo':mix(.40,(cut(M+'lock_open_01.ogg',.44,.70,.95),0,1.0),(cut(O+'clipload2.wav',.07,.20,.75),.01,.7),(body((280,460,720),.12,(40,50,60)),.01,.4),pk=.85),
 # 대전차포: 탄피가 튀어나오고, 탄을 밀어 넣고, 폐쇄기가 닫힌다
 'aca':mix(.95,(cut(M+'metal_falling_02.ogg',.09,.9,.86,hp=300),0,1.0),pk=.62),
 'ash':mix(.62,(cut(M+'metal_sheet_01.ogg',.0,.40,.62,hp=200,lp=3600),0,.55),(cut(R+'metal_02.ogg',.08,.34,.75,hp=500,lp=6000),.04,.4),(cut(O+'clipload1.wav',.078,.255,.58),.30,1.0),(body((150,260,420),.24,(16,24,34)),.3,.8),pk=.88),
 'abr':mix(.90,(cut(M+'metal_slam_01.ogg',.03,.55,.80),0,.8),(cut(M+'metal_close_01.ogg',.05,.75,.78),.02,1.0),(cut(O+'shotguncock_0.wav',.2,.47,.70),.02,.7),(body((130,230,380),.3,(13,20,30)),.03,.9)),
}
if __name__=='__main__':
    gap=int(.06*SR);mk=np.zeros(int(.12*SR));mk[int(.05*SR):int(.05*SR)+60]=np.hanning(60)*np.sin(np.arange(60)*.9);X=[mk];p=len(mk);J={}
    im=[]
    for k,x in S.items():
        J[k]=[round((p-int(.05*SR))/SR,5),round(len(x)/SR,5)];X+=[x,np.zeros(gap)];p+=len(x)+gap
        r=np.sqrt((x**2).mean());env=np.sqrt(np.convolve(x**2,np.ones(441)/441,'same'));print(k,round(len(x)/SR,2),'peak %.2f loud10ms %.2f'%(abs(x).max(),env.max()))
    x=np.concatenate(X).astype(np.float32);x.tofile('out/s.f32')
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','out/s.f32','-c:a','libmp3lame','-b:a','128k','-cutoff','18000','out/reload.mp3'],check=True)
    json.dump(J,open('out/reload.json','w'),separators=(',',':'))
    for k,y in S.items():
        y.astype(np.float32).tofile('out/t.f32');subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','out/t.f32',f'out/{k}.wav'],check=True);im.append(panel(f'out/{k}.wav',760,110))
    if len(im)%2:im.append(np.zeros_like(im[0]))
    cv2.imwrite('out/m.png',np.vstack([np.hstack(im[i:i+2]) for i in range(0,len(im),2)]))
    import os;print(round(p/SR,1),'s',os.path.getsize('out/reload.mp3'))
