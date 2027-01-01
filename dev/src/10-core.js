'use strict';
/* ───────── 기본 도구 ───────── */
const V3=THREE.Vector3,Q4=THREE.Quaternion,M4=THREE.Matrix4,Col=THREE.Color;
const PI=Math.PI,TAU=PI*2;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const angd=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const hyp=Math.hypot;
let seed=1;
const srand=s=>{seed=s>>>0||1};
const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=(a=1,b)=>b===undefined?rnd()*a:a+rnd()*(b-a);
const pick=a=>a[Math.floor(rnd()*a.length)];
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
/* 값 노이즈: p가 있으면 p칸마다 되풀이(이음매 없는 무늬용) */
function vnoise(x,y,p){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const m=(a)=>p?((a%p)+p)%p:a;const a=hash(m(xi),m(yi)),b=hash(m(xi+1),m(yi)),c=hash(m(xi),m(yi+1)),d=hash(m(xi+1),m(yi+1));
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,o=4,p){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vnoise(x,y,p);n+=a;a*=.5;x*=2;y*=2;if(p)p*=2}return s/n}
const C=(h,k=1)=>{const c=new Col(h);return[c.r*k,c.g*k,c.b*k]};
const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const $=s=>document.querySelector(s);
const store={get(k,d){try{const v=localStorage.getItem('k1129.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('k1129.'+k,JSON.stringify(v))}catch(e){}}};
const TOUCH=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window;
const OPT=Object.assign({sens:1.2,auto:TOUCH,assist:TOUCH,diff:1,q:TOUCH?1:2,vol:1,music:.8,inv:false},store.get('opt',{}));
const saveOpt=()=>store.set('opt',OPT);

/* ───────── 소리: 전부 코드로 합성한다 ───────── */
const A={ctx:null,buf:{},on:false,voices:0,
  init(){if(this.ctx){if(this.ctx.state!=='running')this.ctx.resume();return}
    const X=window.AudioContext||window.webkitAudioContext;if(!X)return;
    let c;try{c=new X()}catch(e){return}this.ctx=c;
    const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=.002;comp.release.value=.18;
    this.master=c.createGain();this.master.gain.value=OPT.vol;
    this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=20000;
    this.sfx=c.createGain();this.sfx.gain.value=.9;this.mus=c.createGain();this.mus.gain.value=OPT.music*.55;
    this.dk=c.createGain();this.sfx.connect(this.dk);this.mus.connect(this.dk);this.dk.connect(this.lp);this.lp.connect(comp);comp.connect(this.master);this.master.connect(c.destination);
    /* 내 손에서 나는 소리는 전장 소리와 섞어 누르지 않는다 */this.hb=c.createGain();this.hb.gain.value=.62;this.lp2=c.createBiquadFilter();this.lp2.type='lowpass';this.lp2.frequency.value=20000;const lim=c.createDynamicsCompressor();lim.threshold.value=-5;lim.ratio.value=12;lim.attack.value=.001;lim.release.value=.08;this.hb.connect(this.lp2);this.lp2.connect(lim);lim.connect(this.master);
    /* 산에 부딪혀 돌아오는 메아리 */
    const ir=c.createBuffer(2,c.sampleRate*2.2,c.sampleRate);
    for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let l=0;for(let i=0;i<d.length;i++){const t=i/c.sampleRate;let e=Math.exp(-t*3.4)*.5;for(const[q,g]of[[.13,.7],[.31,.5],[.55,.34],[.9,.2]])if(t>q)e+=g*Math.exp(-(t-q)*22);l+=((Math.random()*2-1)-l)*lerp(.5,.08,clamp(t/1.4));d[i]=l*e}}
    this.rev=c.createConvolver();this.rev.buffer=ir;this.revG=c.createGain();this.revG.gain.value=.34;this.rev.connect(this.revG);this.revG.connect(this.lp);
    this.make();this.on=true;this.pump();this.foley();c.resume();MU.start()},
  jobs:[],
  syn(name,dur,f){this.jobs.push(()=>this.syn0(name,dur,f))},
  /* 첫 터치가 멈칫하지 않게 조금씩 나눠 만든다 */pump(){const t=performance.now();while(this.jobs.length&&performance.now()-t<9)this.jobs.shift()();if(this.jobs.length)setTimeout(()=>this.pump(),4)},
  syn0(name,dur,f){if(this.buf[name])return;const sr=this.ctx.sampleRate,n=Math.floor(dur*sr),b=this.ctx.createBuffer(1,n,sr),d=b.getChannelData(0);f(d,sr,n);this.buf[name]=b},
  make(){const S=(n,d,f)=>this.syn(n,d,f),W=()=>Math.random()*2-1;
    const shot=(n,o)=>S(n,o.d||1.1,(d,sr,N)=>{let l1=0,l2=0,l3=0,ph=0;for(let i=0;i<N;i++){const t=i/sr,w=W();
      const fc=lerp(o.lo,o.hi,Math.exp(-t*o.sw));const k=1-Math.exp(-TAU*fc/sr);l1+=(w-l1)*k;l2+=(l1-l2)*k;l3+=(w-l3)*.045;
      ph+=TAU*(o.f0+o.f1*Math.exp(-t*34))/sr;
      let s=w*Math.exp(-t*o.cr)*o.ck+l2*Math.exp(-t*o.bd)*o.bk+Math.sin(ph)*Math.exp(-t*o.td)*o.tk+l3*Math.exp(-t*5.2)*o.tl;
      d[i]=Math.tanh(s*2.4)*.85*Math.min(1,(N-i)/800)}});
    shot('garand',{lo:500,hi:9000,sw:38,f0:52,f1:190,cr:260,ck:.9,bd:21,bk:2.6,td:19,tk:1.1,tl:1.5});
    shot('carbine',{lo:700,hi:10000,sw:52,f0:75,f1:210,cr:330,ck:.9,bd:32,bk:2.1,td:30,tk:.7,tl:.9,d:.8});
    shot('thomp',{lo:420,hi:6200,sw:46,f0:62,f1:170,cr:300,ck:.7,bd:34,bk:2.4,td:27,tk:1,tl:.7,d:.7});
    shot('bar',{lo:480,hi:8000,sw:36,f0:50,f1:200,cr:260,ck:.9,bd:24,bk:2.7,td:20,tk:1.2,tl:1.1,d:.9});
    shot('mosin',{lo:600,hi:9500,sw:34,f0:58,f1:180,cr:240,ck:1,bd:20,bk:2.3,td:20,tk:.9,tl:1.7});
    shot('ppsh',{lo:800,hi:9800,sw:60,f0:85,f1:190,cr:380,ck:.9,bd:42,bk:1.9,td:38,tk:.6,tl:.6,d:.5});
    shot('cannon',{lo:160,hi:5200,sw:14,f0:32,f1:120,cr:120,ck:.7,bd:7,bk:3.2,td:7,tk:1.8,tl:2.4,d:2.2});
    S('boom',2.6,(d,sr,N)=>{let l=0,l2=0,ph=0;for(let i=0;i<N;i++){const t=i/sr,w=W(),k=lerp(.012,.42,Math.exp(-t*9));l+=(w-l)*k;l2+=(l-l2)*k;ph+=TAU*(26+88*Math.exp(-t*9))/sr;
      const cr=Math.random()<.004*Math.exp(-t*1.6)?W()*.5:0;d[i]=Math.tanh((l2*6*Math.exp(-t*2.1)+Math.sin(ph)*1.7*Math.exp(-t*3.6)+w*.8*Math.exp(-t*70)+cr*Math.exp(-t*2))*1.6)*.9*Math.min(1,(N-i)/3000)}});
    S('far',2.4,(d,sr,N)=>{let l=0,l2=0;for(let i=0;i<N;i++){const t=i/sr;l+=(W()-l)*.02;l2+=(l-l2)*.03;d[i]=clamp(l2*26*Math.exp(-t*1.9)*Math.min(1,t*30),-1,1)}});
    S('ping',.9,(d,sr,N)=>{for(let i=0;i<N;i++){const t=i/sr;d[i]=(Math.sin(TAU*2380*t)*.5*Math.exp(-t*6)+Math.sin(TAU*3710*t)*.36*Math.exp(-t*8)+Math.sin(TAU*5890*t)*.26*Math.exp(-t*14)+Math.sin(TAU*8240*t)*.12*Math.exp(-t*22)+W()*.4*Math.exp(-t*300))*.55}});
    const click=(n,ps,dur)=>S(n,dur,(d,sr,N)=>{for(const[a,f,g,k]of ps){let l=0;for(let i=Math.floor(a*sr);i<N;i++){const t=i/sr-a;l+=(W()-l)*.5;d[i]+=(l*.7+Math.sin(TAU*f*t)*.4)*g*Math.exp(-t*k)}}});
    click('dry',[[0,1900,.35,130]],.12);click('clipin',[[0,900,.4,60],[.09,1500,.6,85],[.2,700,.75,48],[.22,2300,.4,100]],.5);
    click('magout',[[0,1100,.5,70],[.08,600,.35,45]],.35);click('magin',[[0,700,.6,50],[.05,1700,.6,95]],.3);click('bolt',[[0,1300,.6,60],[.11,900,.8,48],[.12,2600,.3,120]],.4);
    click('pin',[[0,3400,.5,60],[.07,2700,.3,60]],.3);click('step',[[0,90,.42,42],[.03,140,.18,70]],.18);click('cloth',[[0,260,.14,22]],.25);
    S('snow',.24,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const t=i/sr;l+=(W()-l)*.34;d[i]=l*(Math.random()<.5?1:.35)*Math.sin(PI*clamp(t/.24))*.6}});
    S('mud',.26,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const t=i/sr;l+=(W()-l)*lerp(.05,.28,t/.26);d[i]=l*Math.sin(PI*clamp(t/.26))*.9}});
    S('splash',.7,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const t=i/sr;l+=(W()-l)*lerp(.5,.12,t/.7);d[i]=l*1.1*Math.min(1,t*60)*Math.exp(-t*6)*(.7+.3*Math.sin(t*90))}});
    S('ramp',1.1,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const t=i/sr;l+=(W()-l)*.2;const c=(t*22%1);d[i]=Math.tanh((t<.55?l*1.2*Math.exp(-c*7)+Math.sin(TAU*640*t)*.12*Math.exp(-c*9):0)+(t>.56?(l*2.4+Math.sin(TAU*74*(t-.56))*1.5+Math.sin(TAU*431*t)*.4)*Math.exp(-(t-.56)*9):0))*.9}});
    S('whiz',.34,(d,sr,N)=>{let l=0,b=0;for(let i=0;i<N;i++){const t=i/sr,f=TAU*lerp(5200,1300,t/.34)/sr;l+=f*b;b+=f*(W()-l-.35*b);d[i]=clamp(b*.7,-1,1)*Math.sin(PI*Math.pow(t/.34,.5))*.7}});
    S('crack',.16,(d,sr,N)=>{for(let i=0;i<N;i++){const t=i/sr;d[i]=(W()*Math.exp(-t*190)+Math.sin(TAU*2600*t*(1-t*2))*.3*Math.exp(-t*50))*.75}});
    S('hitdirt',.22,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const t=i/sr;l+=(W()-l)*.2;d[i]=l*1.4*Math.exp(-t*30)}});
    S('ric',.5,(d,sr,N)=>{let ph=0;for(let i=0;i<N;i++){const t=i/sr;ph+=TAU*lerp(3600,1500,t/.5)/sr;d[i]=(Math.sin(ph+Math.sin(ph*.51)*1.4)*.4*Math.exp(-t*7)+W()*.6*Math.exp(-t*150))*.6}});
    S('flesh',.2,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const t=i/sr;l+=(W()-l)*.12;d[i]=clamp((l*2.6+Math.sin(TAU*105*t)*.7)*Math.exp(-t*34),-1,1)}});
    S('incoming',1.5,(d,sr,N)=>{let ph=0,l=0;for(let i=0;i<N;i++){const t=i/sr,u=t/1.5;ph+=TAU*lerp(1500,420,u*u)/sr;l+=(W()-l)*.3;d[i]=(Math.sin(ph)*.5+l*.7)*Math.pow(u,1.6)*.75*Math.min(1,(N-i)/500)}});
    S('ear',3,(d,sr,N)=>{for(let i=0;i<N;i++){const t=i/sr;d[i]=Math.sin(TAU*4150*t)*.2*Math.exp(-t*1.5)*Math.min(1,t*20)}});
    S('drum',1.6,(d,sr,N)=>{let ph=0,l=0;for(let i=0;i<N;i++){const t=i/sr;ph+=TAU*(47+60*Math.exp(-t*22))/sr;l+=(W()-l)*.1;d[i]=Math.tanh(Math.sin(ph)*1.5*Math.exp(-t*4.2)+l*Math.exp(-t*30))*.9}});
    S('snare',.3,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const t=i/sr,w=W();l+=(w-l)*.3;d[i]=((w-l)*.6*Math.exp(-t*20)+Math.sin(TAU*185*t)*.4*Math.exp(-t*28))*.6}});
    S('wind',5,(d,sr,N)=>{let l=0,b=0;for(let i=0;i<N;i++){const t=i/sr,f=TAU*(340+210*Math.sin(TAU*t/5)+90*Math.sin(TAU*t*3/5))/sr;l+=f*b;b+=f*(W()-l-.5*b);d[i]=clamp(l*.55,-1,1)*(.6+.4*Math.sin(TAU*t*2/5))}});
    S('rain',3,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const w=W();l+=(w-l)*.35;d[i]=(w-l)*.16+(Math.random()<.0012?W()*.5:0)}});
    S('sea',6,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const t=i/sr;l+=(W()-l)*(.05+.05*Math.sin(TAU*t/6));d[i]=l*1.6*(.6+.4*Math.sin(TAU*t/3))}});
    S('fire',3,(d,sr,N)=>{let l=0,c=0;for(let i=0;i<N;i++){l+=(W()-l)*.03;if(Math.random()<.0007)c=1;c*=.994;d[i]=l*1.8+W()*c*.35}});
    S('engine',2,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const t=i/sr;let s=0;for(let k=1;k<9;k++)s+=Math.sin(TAU*28*k*t+k*k)*(1/k);l+=(W()-l)*.12;d[i]=Math.tanh(s*.7+l*.9*(1+Math.sin(TAU*14*t)))*.6}});
    S('plane',4,(d,sr,N)=>{for(let i=0;i<N;i++){const t=i/sr,u=t/4,f=lerp(118,82,smooth(.42,.62,u));let s=0;for(let k=1;k<8;k++)s+=Math.sin(TAU*f*k*t+k)*(1/k);d[i]=Math.tanh(s+W()*.25)*.55*Math.pow(Math.sin(PI*u),1.6)}});
    const horn=(n,notes,dur,vib)=>S(n,dur,(d,sr,N)=>{for(const[a,l,f]of notes){let ph=0;for(let i=Math.floor(a*sr);i<Math.min(N,Math.floor((a+l)*sr));i++){const t=i/sr-a;ph+=TAU*f*(1+vib*Math.sin(TAU*5.5*t)-.05*Math.exp(-t*30))/sr;let s=0;for(let k=1;k<11;k++)s+=Math.sin(ph*k)*Math.exp(-Math.abs(k-3.4)*.36);d[i]+=Math.tanh(s*.5)*.34*Math.min(1,t*26)*Math.min(1,(l-t)*18)}}});
    horn('bugle',[[0,.32,392],[.36,.32,392],[.72,.9,587],[1.72,.3,494],[2.06,.3,587],[2.4,1.3,784]],3.8,.012);
    horn('ship',[[0,2.3,82],[0,2.3,103],[0,2.3,164]],2.9,.002);
    horn('whistle',[[0,.18,2300],[.24,.7,2350]],1,.05);
    S('hurt',.3,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const t=i/sr;l+=(W()-l)*.08;d[i]=(l*3+Math.sin(TAU*72*t)*.8)*Math.exp(-t*13)*.8}});
    S('heart',.9,(d,sr,N)=>{for(let i=0;i<N;i++){const t=i/sr,a=t<.25?t:t-.25;d[i]=Math.sin(TAU*lerp(66,42,clamp(a*6))*a)*Math.exp(-a*17)*.8}});
    S('pen',.16,(d,sr,N)=>{let l=0;for(let i=0;i<N;i++){const t=i/sr;l+=(W()-l)*.5;d[i]=(W()-l)*.12*Math.sin(PI*t/.16)}});
    S('blip',.09,(d,sr,N)=>{for(let i=0;i<N;i++){const t=i/sr;d[i]=(W()*.12+Math.sin(TAU*1250*t)*.1)*Math.sin(PI*t/.09)}});
  },
  /* 위치가 있으면 거리·방향·소리의 속도를 따진다 */
  play(n,o={}){if(!this.on||!this.buf[n])return;const c=this.ctx;let g=o.g??1;if(this.boomOk&&(n==='far'||n==='incoming')){if(n==='far'){n=Math.random()<.5?'bf1':'bf2';g*=.55}else n='inc2'}let pan=0,cut=20000,del=o.delay||0,rv=o.rv??.25;
    if(o.p){const dx=o.p.x-cam.position.x,dy=o.p.y-cam.position.y,dz=o.p.z-cam.position.z,D=hyp(dx,dy,dz),ref=o.ref||9;
      g*=ref/(ref+Math.max(0,D-1.5));if(g<.012)return;const s=Math.sin(P.yaw),k=Math.cos(P.yaw);pan=clamp((dx*k-dz*s)/(D+2),-1,1)*.85;cut=o.cut?20000:clamp(21000*Math.exp(-D/85),700,20000);del+=Math.min(D/340,.9);rv+=clamp(D/110)*.7}
    if(this.voices>34&&(o.pri||0)<1)return;
    const s=c.createBufferSource();s.buffer=this.buf[n];s.playbackRate.value=(o.r||1)*(1+(Math.random()-.5)*(o.v??.07));
    const G=c.createGain();G.gain.value=g;let x=s;
    if(cut<16000){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;s.connect(f);x=f}
    x.connect(G);let out=G;if(c.createStereoPanner&&pan){const p=c.createStereoPanner();p.pan.value=pan;G.connect(p);out=p}
    out.connect(o.bus||this.sfx);if(rv>.02){const r=c.createGain();r.gain.value=rv;out.connect(r);r.connect(this.rev)}
    this.voices++;s.onended=()=>{this.voices--};s.start(c.currentTime+del);return s},
  loops:{},
  loop(n,g,rate=1){if(!this.on)return;if(!this.buf[n]){if(g){clearTimeout(this['w'+n]);this['w'+n]=setTimeout(()=>Lv.play&&this.loop(n,g,rate),300)}return}let L=this.loops[n];if(!L){if(!g)return;const s=this.ctx.createBufferSource();s.buffer=this.buf[n];s.loop=true;const G=this.ctx.createGain();G.gain.value=0;s.connect(G);G.connect(this.sfx);s.start();L=this.loops[n]={s,G}}
    L.G.gain.setTargetAtTime(g,this.ctx.currentTime,.25);L.s.playbackRate.setTargetAtTime(rate,this.ctx.currentTime,.2)},
  quiet(){for(const k in this.loops)this.loop(k,0)},
  muffle(t){if(!this.on)return;const n=this.ctx.currentTime;for(const l of[this.lp,this.lp2]){const f=l.frequency;f.cancelScheduledValues(n);f.setValueAtTime(520,n);f.exponentialRampToValueAtTime(20000,n+t)}},
  mute(on){if(!this.on)return;const t=this.ctx.currentTime;this.sfx.gain.setTargetAtTime(on?0:.9,t,.05);this.hb.gain.setTargetAtTime(on?0:.62,t,.05)}
};
/* ───────── 음악: 느린 현악 + 북. 분위기(mood)에 따라 층이 붙는다 ───────── */
const MU={mood:'none',step:0,t:0,timer:0,
  chords:[[38,50,53,57],[34,50,53,58],[41,48,53,57],[36,48,52,55],[43,50,55,58],[38,50,53,57],[33,49,52,57],[33,49,52,55]],
  /* 가락: [16분 자리, 음, 길이] — 8마디 */
  mel:[[0,62,6],[6,65,2],[8,64,3],[11,62,5],[16,58,6],[22,62,2],[24,60,3],[27,58,5],[32,57,4],[36,60,4],[40,65,8],[48,64,6],[54,62,2],[56,60,8],[64,67,6],[70,65,2],[72,62,8],[80,65,3],[83,64,3],[86,62,10],[96,61,6],[102,64,2],[104,69,8],[112,67,4],[116,64,4],[120,61,8]],
  start(){if(this.timer)return;this.t=A.ctx.currentTime+.1;this.timer=setInterval(()=>this.tick(),90)},
  set(m){if(this.mood===m)return;this.mood=m;if(A.on&&m!=='none'&&this.t<A.ctx.currentTime)this.t=A.ctx.currentTime+.05},
  v(type,f,t,d,g,cut,det=0,vib=0){const c=A.ctx,o=c.createOscillator(),G=c.createGain(),F=c.createBiquadFilter();o.type=type;o.frequency.value=f;o.detune.value=det;F.type='lowpass';F.frequency.value=cut;
    if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(vib,t+d*.5);l.connect(lg);lg.connect(o.detune);l.start(t);l.stop(t+d+.4)}
    const a=Math.min(d*.35,.7);G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(g,t+a);G.gain.setValueAtTime(g,t+d*.8);G.gain.linearRampToValueAtTime(0,t+d+.35);
    o.connect(F);F.connect(G);G.connect(A.mus);o.start(t);o.stop(t+d+.4)},
  hit(n,t,g,r=1){if(!A.buf[n])return;const s=A.ctx.createBufferSource(),G=A.ctx.createGain();s.buffer=A.buf[n];s.playbackRate.value=r;G.gain.value=g;s.connect(G);G.connect(A.mus);s.start(t)},
  tick(){if(!A.on||A.ctx.state!=='running')return;const now=A.ctx.currentTime;if(this.mood==='none'||document.hidden){this.t=Math.max(this.t,now);return}
    if(this.t<now-.5)this.t=now+.05;
    const M=this.mood,sp=M==='battle'?.125:M==='tense'?.17:M==='sad'||M==='menu'?.215:.19,mt=n=>440*Math.pow(2,(n-69)/12);
    while(this.t<now+.35){const s=this.step%128,bar=Math.floor(s/16),b=s%16,t=this.t,ch=this.chords[bar];
      if(b===0){const d=sp*16;if(M==='tense'){this.v('sawtooth',mt(ch[0]),t,d,.12,260);this.v('sine',mt(ch[0]-12),t,d,.2,200)}
        else{const g=M==='battle'?.055:.075;for(let i=0;i<ch.length;i++)for(const de of[-7,6])this.v('sawtooth',mt(ch[i]),t,d,i?g*.6:g,M==='battle'?900:620,de)}}
      if(M==='menu'||M==='sad')for(const[p,n,l]of this.mel)if(p===s){this.v('triangle',mt(n),t,sp*l,.13,1900,0,14);this.v('sawtooth',mt(n),t,sp*l,.022,2400,4,14)}
      if(M==='battle'){if([0,3,6,8,11,14].includes(b))this.hit('drum',t,b===0?.7:.42,b===0?1:1.18);if(b%4===2||(bar%2&&b>11))this.hit('snare',t,.16);if(b%2===0)this.v('sawtooth',mt(ch[0]+(b%8===6?1:0)),t,sp*1.2,.085,480)}
      if(M==='tense'&&(b===0||b===3))this.hit('drum',t,b?.22:.36,.86);
      if(M==='calm'&&b===0&&bar%2===0)this.hit('drum',t,.2,.8);
      this.t+=sp;this.step++}}
};
