"""포탄 소리: 날아 떨어지는 휘파람, 가까운 폭발, 먼 폭발, 포 쏘는 소리, 쏟아지는 흙.
폭발은 CC0 녹음(OpenGameArt)을 겹치고, 휘파람은 셈해서 만든다. 휴대폰 스피커는 300Hz 아래를 거의 못 내므로
가운데 음역(400~4000Hz)에 힘이 실리는지를 따로 잰다."""
import numpy as np,subprocess,json,os,cv2
from scipy.signal import butter,sosfilt,sosfiltfilt,lfilter
from look import load,panel,SR
D='dl/';B=D+'25-cc0-bang-firework-sfx/x/';_c={}
def src(f):
    if f not in _c:_c[f]=load(f)
    return _c[f]
def flt(x,hp=0,lp=0,o=2):
    if hp:x=sosfilt(butter(o,hp,'hp',fs=SR,output='sos'),x)
    if lp:x=sosfilt(butter(o,min(lp,20000),'lp',fs=SR,output='sos'),x)
    return x
def cut(f,a,b,r=1,hp=0,lp=0,fi=.0005,fo=.1):
    x=src(f)[int(a*SR):int(b*SR)].copy();x=x/(abs(x).max()+1e-9)
    if r!=1:n=int(len(x)/r);x=np.interp(np.arange(n)*r,np.arange(len(x)),x)
    x=flt(x,hp,lp);i=max(1,int(fi*SR));o=min(max(1,int(fo*SR)),len(x)//2);x[:i]*=np.linspace(0,1,i);x[-o:]*=np.linspace(1,0,o)**2;return x
def on(f,th=.35):
    """소리가 터지는 자리"""
    x=abs(src(f));return max(0,np.argmax(x>x.max()*th)/SR-.002)
def ns(n,seed):return np.random.default_rng(seed).standard_normal(n)
def slow(n,f,seed):
    """느리게 떨리는 값(평균 0, 크기 1쯤)"""
    k=max(8,int(n/SR*f*2)+4);r=np.random.default_rng(seed).standard_normal(k);return np.interp(np.linspace(0,k-1,n),np.arange(k),r)
def reson(x,f,q):
    """가운데 주파수가 움직이는 좁은 거르개"""
    y=np.zeros(len(x));l=b=0.;g=2*np.sin(np.pi*np.minimum(f,SR/6.5)/SR);k=1/q
    for i in range(len(x)):
        l+=g[i]*b;h=x[i]-l-k*b;b+=g[i]*h;y[i]=b
    return y*k**.5
def fall(T,f0,f1,seed,air=1,p=1.55,wob=13):
    """떨어지는 포탄: 높은 휘파람이 점점 낮아지며 커지고, 공기 가르는 소리가 덮친다"""
    n=int(T*SR);t=np.arange(n)/SR;u=t/T
    f=f0*(f1/f0)**(u**p)*(1+.006*slow(n,26,seed)+.010*np.sin(2*np.pi*wob*t+1))
    ph=2*np.pi*np.cumsum(f)/SR;am=1-.30*(.5+.5*np.sin(2*np.pi*wob*t))-.16*np.clip(slow(n,34,seed+1),-1,1)
    tone=np.sin(ph)+.30*np.sin(2*ph+.6)*(1-.4*u)+.13*np.sin(3*ph)+.20*np.sin(1.337*ph+1)*(.5+.5*slow(n,18,seed+2)*.6)
    br=reson(ns(n,seed+3),f,14);br/=np.sqrt((br**2).mean())
    br2=reson(ns(n,seed+4),f*.52,3.2);br2/=np.sqrt((br2**2).mean())
    rush=flt(ns(n,seed+5),500,5200);rush/=np.sqrt((rush**2).mean())
    e=.035+.965*(np.exp(3.4*u)-1)/(np.exp(3.4)-1);sw=np.clip((u-.45)/.55,0,1)**2.2
    x=(tone*.52*am+br*.30*(.6+.4*am))*e+br2*.30*e*air+rush*.33*air*sw*e
    x*=np.minimum(1,t/.05)*np.minimum(1,(T-t)/.012);x=np.tanh(x*1.5);return x/abs(x).max()
def dirt(T,seed,dens=70,lo=700,hi=5200):
    """흙과 돌이 우두둑 떨어진다"""
    r=np.random.default_rng(seed);n=int(T*SR);x=np.zeros(n+4000);st=[D+f'100-cc0-sfx-2/x/sfx100v2_stones_0{i}.ogg' for i in(1,2,3)]
    for _ in range(int(dens*T)):
        a=T*r.beta(1.5,2.6);m=int(r.uniform(.006,.030)*SR);g=r.uniform(.12,1)**2.2*np.exp(-1.2*a/T);b=flt(r.standard_normal(m),lo*r.uniform(.5,1.6),hi*r.uniform(.4,1.2))*np.exp(-np.arange(m)/m*5);i=int(a*SR);x[i:i+m]+=b*g
    for _ in range(int(3.4*T)):
        a=T*r.beta(1.7,2.2);y=cut(st[r.integers(3)],0,.4,r.uniform(.55,.95),fo=.1);i=int(a*SR);m=min(len(y),len(x)-i);x[i:i+m]+=y[:m]*r.uniform(.25,.8)
    s=flt(r.standard_normal(len(x)),900,4200)*.05;tt=np.arange(len(x))/SR;x+=s*np.clip(tt/.2,0,1)*np.exp(-tt/T*3.2);x[-3000:]*=np.linspace(1,0,3000);return x/abs(x).max()
def sub(T,f0,f1,k,seed=0):
    t=np.arange(int(T*SR))/SR;f=f1+(f0-f1)*np.exp(-t*11);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k)*np.minimum(1,t*400)
def mix(d,*L,drive=1.6,pk=.95,hp=32,tail=.5):
    o=np.zeros(int(d*SR)+1)
    for x,at,g in L:
        i=int(at*SR);n=min(len(x),len(o)-i);o[i:i+n]+=x[:n]*g
    o=np.tanh(o*drive)/np.tanh(drive);o=flt(o,hp);m=int(tail*SR);o[-m:]*=np.linspace(1,0,m)**1.5;return o/(abs(o).max()+1e-9)*pk
def env(T,a,k,b):
    t=np.arange(int(T*SR)+1)/SR;return (1-b)*np.exp(-t*k)+b*np.exp(-t*a)
def blast(low,hit,mid,T,kl=2.0,kh=9,km=1.7,g=(.55,1.0,.62),tail=.6):
    """낮은 울림·첫 타격·가운데 몸통을 따로 눌러 담아 합친다. 첫 순간이 가장 세고 곧 꺾인다"""
    n=int(T*SR)+1;o=np.zeros(n)
    for L,(lo,hi),dr,e,w in((low,(34,230),1.6,env(T,kl,9,.55),g[0]),(hit,(260,7500),5.5,env(T,5.5,kh,.28),g[1]),(mid,(230,5200),2.6,env(T,km*.62,5,.60),g[2])):
        x=np.zeros(n)
        for y,at,gg in L:i=int(at*SR);m=min(len(y),n-i);x[i:i+m]+=y[:m]*gg
        x=flt(x,lo,hi);x/=np.sqrt((x[:int(.12*SR)]**2).mean())+1e-9;x=np.tanh(x*dr*.32)*e;o+=x*w
    return o
def fin(o,tail=.6,drive=1.35,pk=.96):
    o=np.tanh(o*drive);m=int(tail*SR);o[-m:]*=np.linspace(1,0,m)**1.5;return o/(abs(o).max()+1e-9)*pk
def C(f,d,r=1,**k):a=on(f);return cut(f,a,a+d,r,**k)
ch=D+'chunky-explosion/Chunky_Explosion.mp3';e1=D+'explosions-4/explosion1_0.ogg';cw=D+'battle-at-sea/cannon_hit_wall_no_splash.ogg';cf=D+'cannon-fire/cannon_fire.ogg';em=D+'tiny-naval-battle-sounds-set/x/qubodup-NavalBattleSoundSet-cc0/ExplosionMetal.wav';wt=D+'tiny-naval-battle-sounds-set/x/qubodup-NavalBattleSoundSet-cc0/WaterSurfaceExplosion01.wav';fr=D+'explosion-somewhere-far/explosion_somewhere_far.mp3'
def near(k,r,seed):
    """가까운 폭발: 찢는 듯한 첫소리 → 두꺼운 몸통 → 쏟아지는 흙 → 멀어지는 울림"""
    bg=[B+'cannon_02.ogg',B+'bang_09.ogg',B+'bang_01.ogg'][k];c=flt(ns(int(.03*SR),seed),1200)*np.exp(-np.arange(int(.03*SR))/SR*190)
    c=c/abs(c).max();b6=[B+'bang_06.ogg',B+'cannon_04.ogg',B+'bang_06.ogg'][k]
    o=blast([(C(ch,3.4,.62*r,fo=1.2),.004,1),(sub(1.3,96,38,3.6),0,1.1)],[(c,0,1.3),(C(bg,1.2,.78*r),0,1.0),(C(b6,.9,.9*r,hp=400),.003,.9),(C(em,1.4,.8*r),.012,.7)],[(C(ch,3.5,.95*r,fo=1.4),0,1.0),(C(e1,2.4,.75*r,fo=1.0),.03,.8),(C(em,1.4,.6*r),.02,.5)],3.6,g=(.50,1.0,.62))
    d=dirt(2.3,seed+9);i=int(.40*SR);o[i:i+len(d)]+=d[:len(o)-i]*.20;return fin(o)
def far(k,r,seed):
    o=blast([(C(ch,3.3,.45*r,fo=1.4),0,1),(sub(1.6,72,36,2.4),0,.8)],[(C([B+'cannon_02.ogg',B+'bang_10.ogg'][k],1.3,.55*r,lp=1900),0,1.0),(C(B+'bang_10.ogg',1.2,.45*r,lp=1300),.40,.40)],[(C(ch,3.3,.62*r,lp=1700,fo=1.4),0,1.0),(C(fr,2.9,1.15*r,fo=1.2),.03,.7)],3.4,kl=1.5,kh=6,km=1.4,g=(.5,.62,.75));return flt(fin(o,1.0),0,2400)
S={
 'inc1':fall(2.25,2350,820,3),'inc2':fall(2.25,2900,1050,17,air=.8,p=1.4,wob=17),'inc3':fall(2.25,1750,560,31,air=1.35,p=1.7,wob=10),
 'bm1':near(0,1,1),'bm2':near(1,.93,2),'bm3':near(2,1.07,3),'bf1':far(0,1,4),'bf2':far(1,.9,5),
 'bwt':fin(blast([(C(ch,2.2,.6,fo=.9),0,1),(sub(1.1,90,38,4.5),0,1)],[(C(wt,2.4,.9),0,1.0),(C(B+'cannon_02.ogg',1.2,.8),0,.8)],[(C(wt,2.4,1.1,fo=1.2),0,1.0),(C(ch,2.2,.8,fo=1),0,.7)],3.0,g=(.5,.9,.7))),
 'cannon':fin(blast([(C(cf,2.2,1.0,fo=1.0),0,1),(sub(.9,115,44,6),0,.9)],[(C(B+'cannon_02.ogg',1.5,.92),0,1.0),(C(B+'cannon_04.ogg',.8,1.0,hp=500),0,1.0),(C(B+'shot_01.ogg',.4,.8),0,.6)],[(C(ch,1.9,1.1,fo=.9),.005,1.0),(C(cf,2.2,1.2,fo=1),0,.6)],2.4,kl=3,kh=11,km=2.6,g=(.5,1.0,.42)),.5),
 'deb':mix(2.4,(dirt(2.2,77,95),0,1.0),drive=1.1,pk=.8,hp=300),
}
def phone(x):return sosfilt(butter(3,420,'hp',fs=SR,output='sos'),x)
def rms(x):return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
def old():
    r=np.random.default_rng(1);n=int(2.6*SR);d=np.zeros(n);l=l2=ph=0.
    for i in range(n):
        t=i/SR;w=r.random()*2-1;k=.012+(.42-.012)*np.exp(-t*9);l+=(w-l)*k;l2+=(l-l2)*k;ph+=2*np.pi*(26+88*np.exp(-t*9))/SR;d[i]=np.tanh((l2*6*np.exp(-t*2.1)+np.sin(ph)*1.7*np.exp(-t*3.6)+w*.8*np.exp(-t*70))*1.6)*.9
    m=int(1.5*SR);e=np.zeros(m);ph=l=0.
    for i in range(m):
        t=i/SR;u=t/1.5;ph+=2*np.pi*(1500+(420-1500)*u*u)/SR;l+=((r.random()*2-1)-l)*.3;e[i]=(np.sin(ph)*.5+l*.7)*u**1.6*.75
    return d,e
if __name__=='__main__':
    os.makedirs('out',exist_ok=True);gap=int(.06*SR);mk=np.zeros(int(.12*SR));mk[int(.05*SR):int(.05*SR)+60]=np.hanning(60)*np.sin(np.arange(60)*.9);X=[mk];p=len(mk);J={};im=[]
    ob,oi=old();a=int(.35*SR);print('예전 폭발   처음 .35초 전체 %.1f dB, 휴대폰 %.1f dB | 1초째 휴대폰 %.1f'%(rms(ob[:a]),rms(phone(ob)[:a]),rms(phone(ob)[int(.8*SR):int(1.3*SR)])));print('예전 휘파람 끝 .4초 전체 %.1f, 휴대폰 %.1f'%(rms(oi[-int(.4*SR):]),rms(phone(oi)[-int(.4*SR):])))
    for k,x in S.items():
        J[k]=[round((p-int(.05*SR))/SR,5),round(len(x)/SR,5)];X+=[x,np.zeros(gap)];p+=len(x)+gap;q=phone(x)
        print('%-7s %.2fs 처음 .35초 %.1f / 휴대폰 %.1f | 1초째 휴대폰 %.1f | 끝 .4초 휴대폰 %.1f'%(k,len(x)/SR,rms(x[:a]),rms(q[:a]),rms(q[int(.8*SR):int(1.3*SR)]),rms(q[-int(.4*SR):])))
        x.astype(np.float32).tofile('out/t.f32');subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','out/t.f32',f'out/{k}.wav'],check=True);im.append(panel(f'out/{k}.wav',760,130))
    x=np.concatenate(X).astype(np.float32);x.tofile('out/s.f32')
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','out/s.f32','-c:a','libmp3lame','-b:a','96k','-cutoff','15000','out/boom.mp3'],check=True)
    json.dump(J,open('out/boom.json','w'),separators=(',',':'));print(round(p/SR,1),'s',os.path.getsize('out/boom.mp3'))
    if len(im)%2:im.append(np.zeros_like(im[0]))
    cv2.imwrite('out/b.png',np.vstack([np.hstack(im[i:i+2]) for i in range(0,len(im),2)]))
