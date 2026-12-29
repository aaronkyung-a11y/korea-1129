/* ───────── 재장전: 손과 탄창이 화면 안에서 보이고, 소리가 그 동작에 맞는다 ─────────
   소리는 실제로 녹음한 총과 쇠붙이 소리(OpenGameArt, CC0)를 동작마다 겹쳐 만든 것이다. */
const FOLEY={han:'cloth',pou:'cloth',mout:'magout',min:'magin',tap:'magin',bb:'bolt',bf:'bolt',bb2:'bolt',bf2:'bolt',gcl:'cloth',gse:'clipin',gpu:'clipin',gbo:'bolt',gdr:'clipin',zin:'magin',zlo:'bolt',aca:'ric',ash:'magin',abr:'bolt'};
A.foley=function(){if(!this.fl_)this.fl_=[this.pack('reload').then(()=>{this.foleyOk=true}),this.pack('boom').then(()=>{this.boomOk=true})].map(p=>p.catch(()=>{/* 못 풀면 합성한 소리로 대신한다 */}))};
A.pack=function(f){const c=this.ctx;return Promise.all([AX.bin(f+'.mp3'),AX.bin(f+'.json')]).then(([b,j])=>new Promise((ok,no)=>{const p=c.decodeAudioData(b,ok,no);if(p&&p.catch)p.catch(()=>{})}).then(B=>{const J=JSON.parse(new TextDecoder().decode(j)),d=B.getChannelData(0),sr=B.sampleRate;
  /* 풀린 소리의 앞에 붙는 빈틈은 기기마다 다르다. 맨 앞의 신호음으로 자리를 맞춘다 */let m=0,at=0;for(let i=0;i<sr*.25;i++)if(Math.abs(d[i])>m){m=Math.abs(d[i]);at=i}const z=at/sr-30/44100;
  for(const k in J){const s=Math.max(0,Math.floor((z+J[k][0]-.0015)*sr)),n=Math.floor((J[k][1]+.004)*sr),q=c.createBuffer(1,n,sr),e=q.getChannelData(0);for(let i=0;i<n;i++)e[i]=(d[s+i]||0)*Math.min(1,i/40,(n-i)/200);this.buf[k]=q}}))};
/* 포탄: 휘파람은 떨어지는 때에 맞춰 끝나고, 터지는 소리는 가까우면 찢어지고 멀면 뭉툭하다. 겹치는 휘파람은 셋까지만 */
A.fall=function(x,z,T,g=1){if(!this.on)return;const D=hyp(x-P.x,z-P.z),n=this.ctx.currentTime;this.fw=(this.fw||[]).filter(t=>t>n);if(this.fw.length>2&&D>16||this.fw.length>4)return;this.fw.push(n+T);
  const p={x,y:W.ground(x,z)+6,z};if(!this.boomOk)return this.play('incoming',{p,g:.8*g,ref:26});const k=pick(['inc1','inc2','inc3']),L=this.buf[k].duration;return this.play(k,{p,g:.78*g,ref:20,pri:1,v:.02,r:Math.max(.9,L/T),rv:.12,cut:1})};
A.blast=function(p,s=1,o={}){if(!this.on)return;const D=hyp(p.x-cam.position.x,p.y-cam.position.y,p.z-cam.position.z);if(!this.boomOk)return this.play('boom',{p,g:1.35*Math.min(1.3,s),ref:20,pri:1,r:1.12-s*.16,rv:.5});
  const r=1.14-s*.14,nr=1-smooth(28,75,D);if(o.water)this.play('bwt',{p,g:1.5*Math.min(1.3,s),ref:22,pri:1,r,rv:.4});else{if(nr>.02)this.play(pick(['bm1','bm2','bm3']),{p,g:1.7*Math.min(1.3,s)*nr,ref:22,pri:1,r,rv:.35,cut:1});if(nr<.98)this.play(pick(['bf1','bf2']),{p,g:2.1*Math.min(1.35,s)*(1-nr),ref:34,pri:1,r,rv:.55,cut:1});if(D<24&&s>.6)this.play('deb',{p,g:.55*Math.min(1.2,s),ref:9,rv:.05,delay:.35,r:R(.9,1.1)})}
  if(D<34){/* 터지는 순간에는 다른 소리가 물러난다 */const t=this.ctx.currentTime+D/340,d=this.mus.gain,b=OPT.music*.55;d.cancelScheduledValues(t);d.setTargetAtTime(b*.35,t,.03);d.setTargetAtTime(b,t+.7,.6)}};
/* 손에서 나는 소리: 총성에 묻히지 않게 따로 내보내고, 그 순간 둘레를 살짝 낮춘다 */
A.hand=function(n,g=1,o={}){if(!this.on)return;if(!this.buf[n])n=FOLEY[n];if(o.duck){const t=this.ctx.currentTime+(o.at||0),d=this.dk.gain;d.cancelScheduledValues(t);d.setTargetAtTime(o.duck,t,.012);d.setTargetAtTime(1,t+(o.hold||.16),.14)}return this.play(n,Object.assign({g,rv:.05,v:.05,pri:1,bus:this.hb},o))};
/* 살아 있는 손: 두 손 모양 사이를 잇고, 팔은 손목에서 팔꿈치 쪽으로 뻗는다 */
const EL={k:0,L:new V3(),R:new V3()};
class VHand{constructor(side){this.s=side;this.h=PP['fp'+side];const gl=UNI.glove;this.k=(gl?1.09:1)/12e3;this.g=new THREE.Group();this.a=new THREE.Group();const b=new Batch();b.add(gl?'c':'h',fpHand('fp'+side),new M4(),gl||UNI.skin,gl?{us:5}:{});this.m=b.build(this.g,{mats:VM,cast:false})[0];const s=new Batch();s.add('c',sleeve([0,0,0],[0,.44,0],.0355,.054,.55),new M4(),UNI.arm);s.build(this.a,{mats:VM,cast:false});for(const m of[...this.g.children,...this.a.children])m.frustumCulled=false;this.last=''}
  shape(a,b,k){k=Math.round(clamp(k)*40)/40;const id=a+b+k;if(id===this.last)return;this.last=id;const g=this.m.geometry,P=g.attributes.position.array,N=g.attributes.normal.array,p=this.h.p[a],q=this.h.p[b],m=this.h.m[a],n=this.h.m[b];for(let i=0;i<P.length;i++){P[i]=(p[i]+(q[i]-p[i])*k)*this.k;N[i]=(m[i]+(n[i]-m[i])*k)/127}g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true}
  put(par,w,q,el){if(EL.k>0){_h1.copy(this.s==='L'?EL.L:EL.R).sub(w);const l=_h1.length();_h1.multiplyScalar(.44/l);el=_h2.lerpVectors(el,_h1,EL.k)}if(this.g.parent!==par)par.add(this.g,this.a);this.g.visible=this.a.visible=true;this.g.position.copy(w);this.g.quaternion.copy(q);_h1.set(0,-1,0).applyQuaternion(q);this.a.position.copy(w).addScaledVector(_h1,.012);_h2.copy(el);_h2.addScaledVector(_h1,-.012);const l=_h2.length();this.a.quaternion.setFromUnitVectors(_h3.set(0,1,0),_h2.divideScalar(l));this.a.scale.set(1,l/.44,1)}
  hide(){this.g.visible=this.a.visible=false}
  free(){this.g.removeFromParent();this.a.removeFromParent();for(const m of[...this.g.children,...this.a.children])m.geometry.dispose()}}
const elbow=(k)=>{EL.k=k;const q=_hq.copy(RQ).invert();EL.L.set(-.27,-.46,.02).sub(RP).applyQuaternion(q);EL.R.set(.30,-.44,.04).sub(RP).applyQuaternion(q)};
const _h1=new V3(),_h2=new V3(),_h3=new V3(),_hq=new Q4(),_he=new THREE.Euler(),HK=(p,w,f,t,el)=>({p,w:new V3(...w),q:gripQ(f,t),el:new V3(...el)});
let vHands=null;const vhands=()=>vHands||(vHands={L:new VHand('L'),R:new VHand('R')}),dropHands=()=>{if(vHands){vHands.L.free();vHands.R.free();vHands=null}};
/* 총마다: 탄창 구멍의 자리, 장전하는 동안 총을 드는 모양, 손이 탄창과 노리쇠를 잡는 자리 */
const RLD={
  thomp:{well:[0,-.048,-.115],see:[.012,-.030,-.42],rot:[.42,.36,-.60],mag:HK('m',[-.050,-.150,-.052],[.22,.10,-.97],[-.05,.98,.16],[-.16,-.30,.30]),tap:HK('o',[-.030,-.232,-.060],[.45,.10,-.89],[-.86,.18,-.40],[-.15,-.28,.32]),drop:.24,
    bolt:HK('h',[.124,.002,-.020],[-.46,.04,-.89],[.16,.98,-.04],[.16,-.20,.34]),bsee:[.0,-.075,-.35],brot:[.14,.30,.50],bat:[.025,.012,-.09],bz:.075,bb:'bb',bf:'bf',r:1},
  carbine:{well:[0,-.03,-.035],see:[.012,-.036,-.40],rot:[.42,.36,-.62],mag:HK('m',[-.047,-.128,.010],[.22,.10,-.97],[-.05,.98,.16],[-.16,-.30,.30]),tap:HK('o',[-.030,-.205,.016],[.45,.10,-.89],[-.86,.18,-.40],[-.15,-.28,.32]),drop:.22,
    bolt:HK('h',[.122,-.002,-.034],[-.46,.04,-.89],[.16,.98,-.04],[.16,-.20,.34]),bsee:[.0,-.075,-.33],brot:[.14,.30,.50],bat:[.03,.009,-.105],bz:.06,bb:'bb2',bf:'bf2',r:1.12},
  bar:{well:[0,-.045,-.13],see:[.012,-.030,-.44],rot:[.40,.36,-.58],mag:HK('m',[-.054,-.130,-.050],[.20,.10,-.97],[-.05,.98,.16],[-.16,-.30,.30]),tap:HK('o',[-.032,-.196,-.066],[.45,.10,-.89],[-.86,.18,-.40],[-.15,-.28,.32]),drop:.24,
    bolt:null,lb:HK('m',[-.066,-.026,-.044],[.14,.16,-.97],[-.08,.98,.14],[-.18,-.20,.32]),bat:[-.027,0,-.12],bz:.09,bb:'bb',bf:'bf',r:.88},
  zooka:{well:[0,0,.60],see:[-.055,-.075,-.50],rot:[.03,-.92,.05],rk:HK('m',[-.052,-.052,.520],[.38,.20,-.90],[-.78,.58,-.20],[-.16,-.30,.30]),r:1},
  garand:{well:[0,.02,-.105],see:[-.005,-.062,-.36],rot:[.05,.84,-.30],clip:HK('c',[.092,.056,.020],[-.10,-.25,-.96],[-.70,.70,.0],[.17,-.02,.36]),r:1}
};
const RP=new V3(),RQ=new Q4(),RQ2=new Q4(),RV=new V3(),RM=new V3(),RT=new V3(),_w=new V3(),_l=new V3();
const relPose=(o,see,rot,at)=>{RQ.setFromEuler(_he.set(rot[0],rot[1],rot[2],'YXZ'));RP.set(...see).sub(RV.set(...at).applyQuaternion(RQ));return o};
/* 두 자리 사이의 손 */
const mixH=(H,g,a,b,k,off)=>{H.shape(a.p,b.p,smooth(.1,.9,k));_w.lerpVectors(a.w,b.w,k);if(off)_w.add(off);_hq.slerpQuaternions(a.q,b.q,k);H.put(g,_w,_hq,_l.lerpVectors(a.el,b.el,k))};
/* 장전 한 장면. 돌려주는 값: 총을 장전 자세로 옮길 몫(k), 노리쇠가 물러난 몫(bolt) */
const slingUp=new V3();
function reloadAnim(P_,q,d,g,w){const m=g.meta,vm=d.vm==='garandB'?'garand':d.vm,c=RLD[vm],H=vhands(),D=d.rel,S=(a,b)=>smooth(a,b,q),O={k:S(0,.11)*(1-S(.87,1)),bolt:0};if(g.handL)g.handL.visible=false;if(g.handR)g.handR.visible=false;
  /* 소리는 가장 센 대목이 동작과 겹치도록 조금 먼저 튼다 */const ev=(i,t,lead,f)=>{const b=1<<i;if(q>=t-lead/D&&!(P_.rs&b)){P_.rs|=b;f()}},kick=(y,r)=>{P_.vmk=Math.max(P_.vmk,y);P_.rk+=r;P_.rj=1};
  P_.rj=damp(P_.rj||0,0,14,1/60);const HL=m.H.fpL,HR=m.H.fpR;
  relPose(0,c.see,c.rot,c.well);
  if(vm==='garand'){/* 오른손으로 클립을 얹고 엄지로 눌러 넣으면 노리쇠가 튀어 나간다 */
    const belt=_t1.set(.16,-.42,-.10).sub(RP).applyQuaternion(RQ2.copy(RQ).invert());const go=S(.05,.17),come=S(.27,.43),set=smooth(.43,.485,q),u=clamp((q-.525)/.115),push=u*u*(3-2*u),off=S(.665,.72),back=S(.74,.90);
    elbow(O.k);const cy=lerp(lerp(.110,.034,set),-.009,push);const cl=g.clip;cl.visible=q>.24&&q<.722;RM.set(0,cy,0);if(come<1){RT.copy(belt).sub(_w.set(...c.well));RM.lerpVectors(RT,RM,come)}cl.position.copy(RM);cl.rotation.set(.5*(1-come),0,-.6*(1-come));
    if(q<.26){H.R.shape('p','c',go);_w.lerpVectors(HR.w,belt,go);_hq.slerpQuaternions(HR.q,c.clip.q,go);H.R.put(g,_w,_hq,_l.lerpVectors(HR.el,c.clip.el,go))}
    else if(q<.665){H.R.shape('c','c',0);H.R.put(g,_w.copy(c.clip.w).add(RM).add(_h3.set(0,.007*push,0)),c.clip.q,c.clip.el)}
    else{RT.copy(c.clip.w).add(RM).add(_h3.set(.035*off,.045*off+.007,.035*off));H.R.shape('c','p',back);_w.lerpVectors(RT,HR.w,back);_w.x+=.055*Math.sin(PI*back);_w.y-=.02*Math.sin(PI*back);_hq.slerpQuaternions(c.clip.q,HR.q,back);H.R.put(g,_w,_hq,_l.lerpVectors(c.clip.el,HR.el,back))}
    mixH(H.L,g,HL,HL,0);O.bolt=q<.70?1:1-clamp((q-.70)/.022);
    ev(0,.015,0,()=>{A.hand('han',1.4);if(w.mag>0){A.hand('bb',.9);A.play('ping',{g:.5,rv:.1,delay:.1})}});ev(1,.10,0,()=>A.hand('gcl',2.6));ev(2,.475,.005,()=>{A.hand('gse',2.1,{duck:.72});kick(.05,.002)});ev(3,.625,.21,()=>A.hand('gpu',1.5,{duck:.55,at:.17,hold:.22}));ev(4,.63,0,()=>kick(.20,-.010));ev(5,.715,.05,()=>A.hand('gbo',1.35,{duck:.5,hold:.24}));ev(6,.715,0,()=>kick(.30,.016));ev(7,.90,0,()=>A.hand('han',.7));return O}
  if(vm==='zooka'){/* 통의 뒤쪽을 끌어당겨 로켓탄을 밀어 넣는다 */
    const belt=_t1.set(-.20,-.46,-.20).sub(RP).applyQuaternion(RQ2.copy(RQ).invert());elbow(O.k);const go=S(.05,.18),come=S(.25,.43),z=.44*(1-S(.47,.665)),K=c.rk,back=S(.77,.93);const mg=g.mag;mg.visible=q>.23&&q<.70;RT.copy(belt);RT.z-=.40;RM.lerpVectors(RT,_h3.set(0,0,z),come);mg.position.copy(RM);mg.rotation.set(.35*(1-come),0,0);
    if(q<.24){H.L.shape('p','m',go);_w.lerpVectors(HL.w,belt,go);_hq.slerpQuaternions(HL.q,K.q,go);H.L.put(g,_w,_hq,_l.lerpVectors(HL.el,K.el,go))}
    else{_h3.copy(K.w).add(RM);if(come>=1)_h3.z=Math.max(_h3.z,.665+.05*S(.67,.72));_h3.y-=.03*S(.67,.72);const W_=_l.lerpVectors(_h3,HL.w,back).clone();W_.x-=.10*Math.sin(PI*back);H.L.shape('m','p',back);_hq.slerpQuaternions(K.q,HL.q,back);H.L.put(g,W_,_hq,_l.lerpVectors(K.el,HL.el,back))}
    mixH(H.R,g,HR,HR,0);
    ev(0,.01,0,()=>A.hand('han',1.4,{r:.85}));ev(1,.12,0,()=>A.hand('pou',2.2,{r:.85}));ev(2,.485,0,()=>A.hand('zin',1.5,{duck:.6,hold:.65}));ev(3,.66,0,()=>kick(.30,.010));ev(4,.74,.03,()=>A.hand('zlo',1.4,{duck:.55}));ev(5,.745,0,()=>kick(.18,-.006));return O}
  /* 탄창 총: 뽑고, 탄입대에서 새것을 꺼내, 밀어 끼우고, 밑을 치고, 노리쇠를 당긴다 */
  const pouch=_t1.set(-.17,-.42,-.16).sub(RP).applyQuaternion(RQ2.copy(RQ).invert()),wv=_t2.set(...c.well);RT.copy(pouch).sub(wv);
  const u=clamp((q-.485)/.065),slam=u*u*lerp(1,u,.5),A1=q<.35?S(.13,.215):1-slam,A2=q<.35?S(.185,.275):1-S(.335,.465),sw=q<.35?A2:A2;
  RM.set(0,-.088*A1,0);RM.lerp(RT,A2);g.mag.visible=true;/* 탄창은 제 몸통을 축으로 기운다 */const tilt=_he.set(-.55*sw+.10*Math.sin(PI*clamp((q-.40)/.10)),.25*sw,.40*sw,'YXZ');RQ2.setFromEuler(tilt);_w.set(wv.x,wv.y-.07,wv.z);g.mag.quaternion.copy(RQ2);g.mag.position.copy(_w).add(RM).sub(_h3.copy(_w).applyQuaternion(RQ2));
  if(c.bolt){const r2=S(.655,.73)*(1-S(.86,.97));if(r2>0){const p0=_h1.copy(RP),q0=_hq.copy(RQ);relPose(0,c.bsee,c.brot,c.bat);RP.lerpVectors(p0,RP,r2);RQ.slerpQuaternions(q0,RQ,r2)}}elbow(O.k);
  const on=S(.025,.12),tp=S(.575,.625)*(1-S(.665,.70)),hit=S(.632,.650)*(1-S(.655,.69)),ret=c.bolt?S(.675,.79):S(.67,.735);
  if(q<.57){/* 탄창을 쥔 손은 탄창과 함께 움직인다 */const K=c.mag;_h3.copy(K.w).sub(_w).applyQuaternion(RQ2).add(_w).add(RM);H.L.shape('p','m',smooth(.2,1,on));const W_=_l.lerpVectors(HL.w,_h3,on).clone();_hq.copy(RQ2).multiply(K.q);_hq.slerpQuaternions(HL.q,_hq,on);H.L.put(g,W_,_hq,_l.lerpVectors(HL.el,K.el,on))}
  else if(q<.67){const k=S(.575,.622);H.L.shape('m','o',k);_w.lerpVectors(c.mag.w,c.tap.w,k);_w.y-=.034*Math.sin(PI*clamp((q-.575)/.07))-.012*hit;_hq.slerpQuaternions(c.mag.q,c.tap.q,k);H.L.put(g,_w,_hq,_l.lerpVectors(c.mag.el,c.tap.el,k))}
  else if(c.bolt){H.L.shape('o','p',ret);_w.lerpVectors(c.tap.w,HL.w,ret);_hq.slerpQuaternions(c.tap.q,HL.q,ret);H.L.put(g,_w,_hq,_l.lerpVectors(c.tap.el,HL.el,ret))}
  const pull=q<.80?S(.735,.785):1-clamp((q-.805)/.016),gB=c.bz*pull;O.bolt=0;O.bz=-0;
  if(c.bolt){/* 오른손이 손잡이를 당긴다. 총은 오른쪽이 보이게 돌려 눕힌다 */const t=S(.66,.73),b=S(.825,.91),K=c.bolt,x=t*(1-b);H.R.shape('p','h',x);_w.lerpVectors(HR.w,K.w,x);_w.x+=.045*Math.sin(PI*x);_w.z+=c.bz*S(.735,.785)*(1-b);_hq.slerpQuaternions(HR.q,K.q,x);H.R.put(g,_w,_hq,_l.lerpVectors(HR.el,K.el,x));}
  else{const t=S(.67,.73),b=S(.825,.92),K=c.lb;if(q>=.67){const a=t<1?c.tap:K,e=t<1?K:HL,k=t<1?t:b;H.L.shape(a.p,e.p,k);_w.lerpVectors(a.w,e.w,k);_w.z+=c.bz*S(.735,.785)*(1-b);_hq.slerpQuaternions(a.q,e.q,k);H.L.put(g,_w,_hq,_l.lerpVectors(a.el,e.el,k))}mixH(H.R,g,HR,HR,0)}
  O.bz=gB;
  const r=c.r;ev(0,.01,0,()=>A.hand('han',1.4,{r}));ev(1,.13,.012,()=>{A.hand('mout',1.9,{r,duck:.62,hold:.3});kick(.04,-.002)});ev(2,.265,0,()=>A.hand('pou',2.2,{r}));ev(3,.548,.122/r,()=>A.hand('min',1.4,{r,duck:.5,at:.09,hold:.22}));ev(4,.55,0,()=>kick(.30,-.014));ev(5,.65,.012,()=>{A.hand('tap',1.4,{r,duck:.6})});ev(6,.65,0,()=>kick(.20,-.009));ev(7,.785,.072/r,()=>A.hand(c.bb,1.1,{r,duck:.62,hold:.1}));ev(8,.818,.03/r,()=>A.hand(c.bf,1.35,{r,duck:.5,hold:.24}));ev(9,.82,0,()=>kick(.26,.014));ev(10,.93,0,()=>A.hand('han',.7,{r}));
  return O}

/* ───────── 총 바꾸기: 들고 있던 총을 왼쪽 아래로 눕혀 메고, 다음 총을 오른쪽 아래에서 총구를 세운 채 끌어올린다 ─────────
   왼손은 먼저 떨어졌다가 나중에 앞손잡이를 받쳐 쥔다. 새로 얻은 총은 노리쇠를 한 번 당긴다. */
const DRAW={garand:{t:.90,r:1},carbine:{t:.78,r:1.12,tap:1},thomp:{t:.90,r:.96,tap:1},bar:{t:1.10,r:.86,sag:1.6},zooka:{t:1.22,r:.8,sag:1.4,k:.7}},SW0=.42,Q0=.655;
/* 자리표: 때, x,y,z, 끄덕임, 돌림, 기울임. 사이는 매끄러운 곡선으로 잇는다 */
const SWO=[[0,0,0,0,0,0,0],[.22,.004,.022,.016,.10,.09,-.12],[.56,-.050,-.010,.050,.40,.42,-.58],[1,.05,-.54,.15,.98,.30,-.80]],
 SWI=[[0,.15,-.54,.13,1.08,-.10,-.78],[.27,.000,-.105,.035,.55,.46,-.66],[.50,-.045,-.030,-.005,.21,.44,-.44],[.74,.002,-.020,-.014,-.075,.015,.06],[1,0,0,0,0,0,0]],
 swKey=(K,u)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],p=K[i-1]||a,n=K[i+2]||b,h=b[0]-a[0],t=clamp((u-a[0])/h),r=[];for(let j=1;j<7;j++){const m0=i?(b[j]-p[j])/(b[0]-p[0])*h:0,m1=K[i+2]?(n[j]-a[j])/(n[0]-a[0])*h:0,t2=t*t,t3=t2*t;r.push((2*t3-3*t2+1)*a[j]+(t3-2*t2+t)*m0+(3*t2-2*t3)*b[j]+(t3-t2)*m1)}return r};
const vmOf=d=>d.vm==='garandB'?'garand':d.vm;
function swapStart(P_,out,fresh){P_.st='swap';P_.stT=0;P_.stD=1;P_.sb=0;P_.rs=0;P_.so=out?SW0:0;P_.fresh=!!fresh;P_.swd=!out;IN.ads=false;A.hand('han',out?1.3:.8);if(out)A.hand('gcl',1.5,{r:.9,at:.05})}
/* 돌려주는 값: 총을 옮길 몫과 왼손의 자리. 끝나면 done */
function swapAnim(P_,dt,w){let t=P_.st_=(P_.stT*P_.stD);const O={x:0,y:0,z:0,rx:0,ry:0,rz:0,L:0,ph:0};
  if(!P_.swd){const u=clamp(t/SW0);if(u<1){[O.x,O.y,O.z,O.rx,O.ry,O.rz]=swKey(SWO,u);O.L=1-smooth(.16,.72,u);return O}
    P_.swd=true;if(P_.nx!==undefined){P_.cur=P_.nx;P_.nx=undefined}P_.show();A.hand('pou',1.4,{r:1.08});return null}
  const d=P_.W,D=DRAW[vmOf(d)]||DRAW.garand,c=RLD[vmOf(d)],u=(t-P_.so)/D.t,sag=D.sag||1,ev=(i,x,f)=>{if(u>=x&&!(P_.sb&1<<i)){P_.sb|=1<<i;f()}};O.ph=1;O.fresh=P_.fresh&&(c.bolt||c.lb)&&w.mag>0;
  [O.x,O.y,O.z,O.rx,O.ry,O.rz]=swKey(SWI,Math.min(u,1));{/* 무거운 총은 처졌다가 올라온다 */const o=Math.sin(PI*clamp((u-.45)/.5));O.y-=.022*o*(sag-1);O.rx-=.05*o*(sag-1);if(D.k){O.ry*=D.k;O.rz*=D.k}if(D.tap||O.fresh){const h=smooth(.18,.40,u)*(1-(O.fresh?0:smooth(.52,.74,u)));O.y+=.065*h;O.x-=.012*h;O.rx+=.10*h}}
  O.L=O.fresh?0:smooth(D.tap?.54:.24,D.tap?.76:.50,u);O.T=D.tap||O.fresh?smooth(.16,.45,u):0;/* 탄창 밑을 손바닥으로 친다 */O.hit=Math.sin(PI*clamp((u-.40)/.12));
  ev(0,.10,()=>A.hand('gcl',1.7,{r:D.r}));if(D.tap||O.fresh)ev(1,.45,()=>{P_.rk-=.006;A.hand('tap',1.15,{r:D.r*1.05,duck:.7});P_.vmk=Math.max(P_.vmk,.10);P_.rk-=.004});
  ev(2,D.tap?.74:.50,()=>{if(!O.fresh){A.hand('han',1.25,{r:D.r});P_.vmk=Math.max(P_.vmk,.12*sag);P_.rk+=.005*sag}});if(!D.tap&&!O.fresh)ev(3,.70,()=>A.hand(vmOf(d)==='zooka'?'zlo':'aca',.55,{r:1.5}));
  if(O.fresh){const q=Q0+(t-P_.so-D.t*.55)/d.rel*.86;if(q>Q0){if(!(P_.sb&1<<8)){P_.sb|=1<<8;P_.rs=127}O.q=q}if(q>=1)O.done=true}
  else{if(u>=1)O.done=true;/* 거의 다 올라왔으면 바로 쏠 수 있다 */if(u>.76&&(IN.fire||IN.ads||IN.reload||IN.melee||IN.nade))O.done=true}
  return O}
const _b1=new V3(),_b2=new V3(),_b3=new V3(),_bq=new Q4();
function swapHands(P_,O,g,d){const H=vhands(),HL=g.meta.H?.fpL;if(!HL)return;RP.copy(g.position);RQ.copy(g.quaternion);elbow(.85);if(g.handL)g.handL.visible=false;H.R.hide();
  const c=RLD[vmOf(d)],inv=RQ2.copy(RQ).invert(),B=_b1.set(-.20,-.58,-.10).sub(RP).applyQuaternion(inv);let a=O.L;
  if(!O.ph||!O.T){H.L.shape('o','p',smooth(.35,1,a));_b2.lerpVectors(B,HL.w,a);_b2.addScaledVector(_b3.set(-.05,-.03,0),Math.sin(PI*a));_bq.copy(HL.q);H.L.put(g,_b2,_bq,_b3.copy(HL.el));return}
  const T=c.tap||c.mag;if(a<=0){const k=O.T;H.L.shape('o',T.p,k);_b2.lerpVectors(B,T.w,k);_b2.y-=.05*Math.sin(PI*k)-.016*(O.hit||0);H.L.put(g,_b2,_bq.copy(T.q),_b3.copy(T.el))}
  else{H.L.shape(T.p,'p',a);_b2.lerpVectors(T.w,HL.w,a);_b2.x-=.035*Math.sin(PI*a);_bq.slerpQuaternions(T.q,HL.q,a);H.L.put(g,_b2,_bq,_b3.lerpVectors(T.el,HL.el,a))}}
