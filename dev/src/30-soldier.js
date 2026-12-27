/* ───────── 병사: 뼈대에 붙는 한 덩어리 메시 ───────── */
const OD=C('#6a6644'),KH=C('#94834f'),KP=C('#7f754a'),WQ=C('#b9b5a4'),MQ=C('#857445'),PK=C('#5b5d42');
const TYPES={
  rok:{jacket:OD,pants:C('#625e40'),hat:'m1',gun:'garand',pouch:[-60,-32,32,60],canteen:C('#4a4b30'),straps:1,legging:C('#6b6646')},
  rok2:{jacket:C('#63603d'),pants:C('#5b5738'),hat:'m1',gun:'carbine',pouch:[-40,40],canteen:C('#4a4b30'),pack:C('#5d5a3c'),straps:1,legging:C('#6b6646')},
  rokbar:{jacket:OD,pants:C('#625e40'),hat:'m1',gun:'bar',pouch:[-70,-42,-16,16,42,70],canteen:C('#4a4b30'),straps:1,legging:C('#6b6646')},
  rokofc:{faces:FACE.ofc,jacket:C('#65623f'),pants:C('#5b5738'),hat:'m1',mark:C('#d8d4c4'),gun:'carbine',pouch:[-40],canteen:C('#4a4b30'),straps:1,legging:C('#6b6646')},
  hakdo:{faces:FACE.boy,jacket:C('#5f5c3d'),pants:C('#57543a'),hat:'band',gun:'garand',pouch:[-40,40],boot:C('#3a322a')},
  mar:{net:1,jacket:C('#7a7a58'),pants:C('#72724f'),hat:'m1',hatC:C('#5b5740'),gun:'garand',pouch:[-60,-32,32,60],canteen:C('#4e5236'),pack:C('#6a6446'),straps:1,legging:C('#8a8060')},
  marT:{net:1,jacket:C('#7a7a58'),pants:C('#72724f'),hat:'m1',hatC:C('#5b5740'),gun:'thomp',pouch:[-60,-32,32,60],canteen:C('#4e5236'),straps:1,legging:C('#8a8060')},
  usw:{us:1,jacket:C('#6a6746'),pants:C('#5d5b41'),hat:'hood',gun:'garand',pad:1.16,long:1,pouch:[-50,50],pack:C('#5c593d'),glove:C('#4e452f')},
  polw:{us:0,cl:'field',jacket:C('#6a6746'),pants:C('#5d5b41'),hat:'m1',gun:'carbine',pad:1.14,long:1,pouch:[-50,50],glove:C('#4e452f')},
  porter:{cl:'hanbok',va:'p',faces:FACE.nco,jacket:C('#cfc9ba'),pants:C('#c6c0b0'),hat:'band',gun:'none',a_frame:1,boot:C('#8d8778'),web:C('#b7b09c')},
  civw:{cl:'hanbok',va:'f',faces:FACE.w,sc:.94,jacket:C('#d6d0c2'),pants:C('#3d4358'),hat:'bun',gun:'none',skirt:C('#434a63'),boot:C('#8d8778'),web:C('#c9c2b2')},
  civb:{faces:FACE.civ,jacket:C('#6f7480'),pants:C('#4a4a50'),hat:'none',gun:'none',boot:C('#3a322a'),web:C('#3a322a')},
  civs:{faces:FACE.nco,nostar:1,nobelt:1,jacket:C('#26272c'),pants:C('#2b2c31'),hat:'cap',hatC:C('#26272c'),gun:'none',boot:C('#2b241d'),web:C('#2b241d')},
  usm:{net:1,us:1,jacket:C('#74775a'),pants:C('#6c6f50'),hat:'m1',hatC:C('#5b5740'),gun:'garand',pouch:[-60,-32,32,60],canteen:C('#4e5236'),pack:C('#6a6446'),straps:1,legging:C('#8a8060')},
  civ:{cl:'hanbok',va:'p',faces:FACE.civ,jacket:C('#cfc9ba'),pants:C('#c2bcab'),hat:'none',gun:'none',boot:C('#8d8778'),web:C('#b7b09c')},
  civo:{cl:'hanbok',va:'p',faces:FACE.old,sc:.95,hairC:C('#b9b4ab'),jacket:C('#d9d4c8'),pants:C('#cdc8bb'),hat:'none',gun:'none',boot:C('#8d8778'),web:C('#b7b09c')},
  civg:{cl:'hanbok',va:'f',faces:[14],sc:.9,hairC:C('#a8a39b'),jacket:C('#cfc9bd'),pants:C('#8a8577'),hat:'bun',gun:'none',skirt:C('#8d877a'),boot:C('#8d8778'),web:C('#c9c2b2')},
  civk:{cl:'hanbok',va:'f',faces:FACE.kid,sc:.72,jacket:C('#c9b88f'),pants:C('#57506b'),hat:'bob',gun:'none',skirt:C('#7a3f45'),boot:C('#8d8778'),web:C('#c9c2b2')},
  kpa:{jacket:KH,pants:C('#887849'),hat:'cap',gun:'mosin',breech:1,pouch:[-38,38],pouchC:C('#4a3422'),boot:C('#1d1916'),roll:C('#8a7d55'),web:C('#4b3524')},
  kpah:{jacket:KP,pants:C('#666240'),hat:'ssh',gun:'mosin',breech:1,pouch:[-38,38],pouchC:C('#4a3422'),boot:C('#1d1916'),web:C('#4b3524'),pack:C('#6b6544')},
  kpas:{jacket:KH,pants:C('#887849'),hat:'cap',gun:'ppsh',breech:1,pouch:[-50],boot:C('#1d1916'),web:C('#4b3524')},
  kpam:{jacket:KP,pants:C('#666240'),hat:'ssh',gun:'dp',breech:1,pouch:[-50,50],boot:C('#1d1916'),web:C('#4b3524')},
  pvaw:{belt:1,jacket:WQ,pants:C('#aeaa9a'),hat:'ush',hatC:C('#a9a592'),gun:'mosin',pad:1.17,long:1,boot:C('#4a4336'),roll:C('#99927a'),rollR:.034,web:C('#5c4a34')},
  pvaws:{belt:1,jacket:C('#a9a48f'),pants:C('#9d9885'),hat:'ush',hatC:MQ,gun:'thomp',pad:1.17,long:1,boot:C('#4a4336'),roll:C('#99927a'),rollR:.03,web:C('#5c4a34')},
  pva:{va:'m',jacket:MQ,pants:C('#7b6a3f'),hat:'cap',gun:'mosin',pad:1.08,boot:C('#3b352b'),roll:C('#9a8c62'),rollR:.032,web:C('#5c4a34')},
  pvas:{va:'m',jacket:C('#7b7145'),pants:C('#73663e'),hat:'cap',gun:'ppsh',pad:1.08,boot:C('#3b352b'),roll:C('#9a8c62'),rollR:.03,web:C('#5c4a34')},
  pvam:{va:'m',jacket:MQ,pants:C('#7b6a3f'),hat:'cap',gun:'dp',pad:1.08,boot:C('#3b352b'),web:C('#5c4a34')},
};
for(const k in TYPES){const o=TYPES[k];o.faces=o.faces||FACE[o.us?'us':'kr']}
const bodyMat=mat('body',{map:T.body,normalMap:T.bodyN,roughness:1,alphaTest:.4});bodyMat.normalScale.set(1,-1);
const skinCache={},bodyG=(t,L,f)=>{const d=f===10,k=t+(d?'d':'')+L;return skinCache[k]||(skinCache[k]=bodyGeo(d?{...TYPES[t],skinK:[.34,.24,.21]}:TYPES[t],L).done())};
/* 군중용: 머리까지 한 덩어리. 얼굴 그림은 0번 칸에 두고 사람마다 칸을 옮긴다 */
const crowdGeo=(t,L)=>{const S=bodyGeo(TYPES[t],L);headPart(S,TYPES[t].faces[0],0);return S.done()};
/* 총 자세: 가슴 기준 [x,y,z, 피치,요,롤] */
const GP={aim:[-.115,.185,.2,0,0,0],low:[0,-.01,.272,.66,1.0,.10],run:[-.03,.0,.21,-.55,1.05,.25],crouch:[-.055,-.008,.214,.08,.575,.076],up:[-.1,.05,.18,-.9,.3,0],thrust:[-.1,.09,.5,.02,0,0]};
const DOWN=new V3(0,-1,0),_a=new V3(),_b=new V3(),_c=new V3(),_d=new V3(),_q1=new Q4(),_q2=new Q4(),_q3=new Q4(),_m=new M4();
function ik2(up,lo,T,pole,L1,L2){/* up의 부모 공간에서 목표 T까지 두 마디를 편다 */_a.copy(T).sub(up.position);let d=_a.length();d=clamp(d,.06,(L1+L2)*.998);_a.normalize();const ca=clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),sa=Math.sqrt(1-ca*ca);
  _b.copy(pole).addScaledVector(_a,-pole.dot(_a)).normalize();_c.copy(_a).multiplyScalar(ca*L1).addScaledVector(_b,sa*L1);_d.copy(_a).multiplyScalar(d).sub(_c).normalize();_c.normalize();
  /* 비틀림이 없도록 축을 직접 세운다: 마디의 아래(-y)=방향, 앞(+z)=굽힘 반대쪽 */
  const set=(q,dir,ref)=>{const y=_e1.copy(dir).negate(),x=_e2.crossVectors(y,ref).normalize(),z=_e3.crossVectors(x,y);_m.makeBasis(x,y,z);return q.setFromRotationMatrix(_m)};
  set(_q1,_c,_b);set(_q2,_d,_b);up.quaternion.copy(_q1);lo.quaternion.copy(_q1).invert().multiply(_q2)}
/* 손바닥이 총에 닿도록 손의 방향을 총에 맞춘다. 손가락 방향 f, 엄지 쪽 t */
const gripQ=(f,t,L)=>{const F=new V3(...f).normalize(),T_=new V3(...t).addScaledVector(F,-new V3(...t).dot(F)).normalize(),y=F.clone().negate(),x=new V3().crossVectors(y,T_);return new Q4().setFromRotationMatrix(new M4().makeBasis(x,y,T_))};
const GRIP_R=gripQ([.16,-.42,.9],[.1,.9,.42]),GRIP_L=gripQ([-.62,.10,.78],[.76,.2,.6]);
function hold(up,lo,ha,gun,q){_q1.copy(up.quaternion).multiply(lo.quaternion).invert();ha.quaternion.copy(_q1.multiply(gun.quaternion).multiply(q))}
const _e1=new V3(),_e2=new V3(),_e3=new V3(),_t1=new V3(),_t2=new V3(),_po=new V3(),_g1=new V3();
const _fq=new Q4(),_fp=new Q4(),_fr=new Q4(),_fs=new Q4(),_f1=new V3(),_f2=new V3(),_f3=new V3(),_f4=new V3(),LIMB=[[5,6,7,.07,.05],[8,9,10,.07,.05],[11,12,13,.085,.07],[14,15,16,.085,.07]];
const _hQ=new Float32Array(4),_dL=new Float32Array(BONES.length*7),_dM=new Float32Array(BONES.length*12),DGR=[[0,.13],[2,.14],[4,.1],[6,.06],[7,.04],[9,.06],[10,.04],[12,.075],[13,.075],[15,.075],[16,.075]];
class Rig{constructor(type,face){this.type=type;const o=TYPES[type];this.face=face??pick(o.faces);this.L=-1;this.b=BONES.map(b=>{const o=new THREE.Bone();o.position.set(b[2],b[3],b[4]);return o});BONES.forEach((b,i)=>{if(b[1]>=0)this.b[b[1]].add(this.b[i])});this.B={};BONES.forEach((b,i)=>this.B[b[0]]=this.b[i]);
    this.mesh=new THREE.SkinnedMesh(bodyG(type,1,this.face),bodyMat);this.hm=new THREE.SkinnedMesh(headGeo(this.face,1),bodyMat);this.mesh.add(this.b[0]);const sk=new THREE.Skeleton(this.b);for(const m of[this.mesh,this.hm]){m.bind(sk);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=true;m.boundingSphere=new THREE.Sphere(new V3(0,.95,0),1.9)}this.bl=R(1,5);this.lidT=0;this.talk=0;this.mo=0;this.mood=R(-1,1);
    this.root=new THREE.Group();this.tilt=new THREE.Group();this.root.add(this.tilt);this.tilt.add(this.mesh,this.hm);if(o.sc)this.root.scale.setScalar(o.sc);this.ph=Math.random();this.cr=0;this.aim=0;this.run=0;this.fl=0;this.rec=0;this.sp=0;this.gp=[...GP.low];this.br=Math.random()*9;this.long=TYPES[type].gun==='mosin'||TYPES[type].gun==='bar'||TYPES[type].gun==='dp'?.33:.3;this.th=-1;this.th2=0;this.rel=-1;this.reach=0;this.hy=0;this.hands=TYPES[type].gun!=='none';this.dx=0;this.dz=1;this.dk=0}
  /* 거리에 따라 몸을 갈아 끼운다 */
  lod(d){const k=OPT.q===0?1.6:OPT.q===1?1.15:.8,L=d*k*(this.L===0?.85:1)<5?0:d*k<15?1:2;if(L!==this.L){this.L=L;this.mesh.geometry=bodyG(this.type,L,this.face);this.hm.geometry=headGeo(this.face,L)}}
  /* 눈 깜빡임, 말할 때의 입, 눈썹 */
  mien(s,dt){const B=this.B;if((this.bl-=dt)<0){this.bl=R(1.6,5.5);this.lidT=.16}this.lidT=Math.max(0,this.lidT-dt);const bk=this.lidT>0?Math.sin(PI*this.lidT/.16):0,aim=this.aim,hurt=this.fl;B.lid.rotation.x=Math.max(bk*.52,hurt*.3,aim*.08,-.02+.015*this.mood);
    if(this.talk>0){this.talk-=dt;this.mt=(this.mt||0)-dt;if(this.mt<0){this.mt=R(.06,.13);this.mg=Math.random()<.22?.015:R(.05,.2)}}else this.mg=Math.max(this.run*.07,hurt*.2,s.yell||0);this.mo=damp(this.mo,this.mg||0,18,dt);B.jaw.rotation.x=this.mo;const br=(this.talk>0?.0025*Math.sin(this.br*3.1):0)-.003*Math.max(aim,hurt,this.run*.5)+.0012*this.mood;B.brow.position.y=.06+br}
  /* s: {vx,vz(몸 기준 속도), crouch, aim, pitch, look(머리 요), dead} */
  pose(s,dt){const B=this.B,sp=hyp(s.vx,s.vz);this.sp=damp(this.sp,sp,10,dt);const v=this.sp,run=this.run=damp(this.run,smooth(2.4,4.2,sp),8,dt),cr=this.cr=damp(this.cr,s.crouch||0,9,dt),aim=this.aim=damp(this.aim,s.aim||0,11,dt);this.br+=dt;this.fl=Math.max(0,this.fl-dt*3.2);this.rec=Math.max(0,this.rec-dt*9);
    if(sp>.15){this.dx=damp(this.dx,s.vx/sp,10,dt);this.dz=damp(this.dz,s.vz/sp,10,dt)}
    const mv=smooth(.1,.9,v),cyc=v/(.8+.36*v);this.ph=(this.ph+cyc*dt)%1;const duty=lerp(.64,.38,run),S_=v/Math.max(cyc,.2)*duty;
    const bob=mv*(run?.035+run*.03:.022)*Math.cos(this.ph*TAU*2+.6),lean=run*.2+cr*.32*(1-aim*.4)+mv*.04*this.dz;
    const hy=.95-cr*.4-run*.045-mv*.02+bob-this.fl*.05+(1-mv)*Math.sin(this.br*1.6)*.003;B.hips.position.set(0,hy,-cr*.06);B.hips.rotation.set(lean*.35,Math.sin(this.ph*TAU)*.1*mv*(1+run),Math.sin(this.ph*TAU)*.03*mv,'YXZ');
    const tw=-Math.sin(this.ph*TAU)*.13*mv*(1+run*.6);B.spine.rotation.set(lean*.35+cr*.06,tw*.5-aim*.12,0,'YXZ');B.chest.rotation.set(lean*.3-(s.pitch||0)*.75*aim-this.fl*.35+Math.sin(this.br*1.6)*.012,tw*.6-aim*.28+this.fl*.25*(this.ph>.5?1:-1),0,'YXZ');
    /* 다리 */
    const hq=_q3.copy(B.hips.quaternion).invert();
    for(const[L,sx,off]of[['L',1,0],['R',-1,.5]]){let p=(this.ph+off)%1,z,y=0,ft=0;if(p<duty){z=S_*(.5-p/duty);ft=p/duty>.75?(p/duty-.75)*2.2*mv:0;y=ft*.06}else{const q=(p-duty)/(1-duty);z=S_*(-.5+smooth(0,1,q));y=(.07+.3*run)*Math.sin(PI*Math.pow(q,.8));ft=(1-q)*(.6+run*.7)-q*.25}
      z*=mv;y*=mv;ft*=mv;const kx=sx*(.1+cr*.05),kz=cr*(L==='L'?.2:-.2)*(1-mv*.5)+aim*(1-mv)*(L==='L'?.1:-.1);
      _t1.set(kx+this.dx*z,.085+y+(s.fy?.[L]||0),kz+this.dz*z).sub(B.hips.position).applyQuaternion(hq);_po.set(sx*.12,.1,1).applyQuaternion(hq);ik2(B['th'+L],B['sh'+L],_t1,_po,.42,.41);
      _q1.copy(B.hips.quaternion).multiply(B['th'+L].quaternion).multiply(B['sh'+L].quaternion).invert();B['ft'+L].quaternion.copy(_q1.multiply(_q2.setFromEuler(_e.set(ft,sx*.16,0,'YXZ'))))}
    /* 총 자세 섞기 */
    let P=aim>.5?GP.aim:run>.45?GP.run:cr>.5?GP.crouch:GP.low;if(this.th>=0)P=GP.low;if(this.st>0){this.st-=dt;P=this.st>.22?GP.crouch:GP.thrust}if(s.up)P=GP.up;
    for(let i=0;i<6;i++)this.gp[i]=damp(this.gp[i],P[i],this.st>0?22:11,dt);const g=this.gp,sway=mv*(run?.03:.012);
    B.gun.position.set(g[0]+Math.sin(this.ph*TAU)*sway,g[1]+Math.cos(this.ph*TAU*2)*sway*.6-this.rec*.004,g[2]-this.rec*.05);
    B.gun.rotation.set(g[3]-this.rec*.07,g[4]+aim*.4,g[5],'YXZ');
    if(this.rel>=0){this.rel+=dt/1.9;const k=Math.sin(PI*clamp(this.rel));B.gun.rotation.x-=.5*k;B.gun.rotation.z+=.35*k;B.gun.position.y-=.07*k;if(this.rel>1)this.rel=-1}
    /* 손을 총에 붙인다 */
    if(this.hands){B.gun.updateMatrix();_t1.set(-.034,-.028,-.135).applyMatrix4(B.gun.matrix);_po.set(-.75,-1,-.25);ik2(B.uaR,B.laR,_t1,_po,.275,.27);let thr=false;
      if(this.th>=0){/* 수류탄 던지기(왼손은 총, 오른손이 던진다) */thr=true;this.th+=dt/1.05;const k=this.th,a=smooth(0,.45,k),b=smooth(.5,.72,k);_t1.set(lerp(-.2,-.3,a),lerp(lerp(.05,.42,a),.2,b),lerp(lerp(.2,-.3,a),.5,b));_po.set(-1,-.2,-.3);ik2(B.uaR,B.laR,_t1,_po,.275,.27);B.chest.rotation.y+=-.5*a+1*b;if(k>1){this.th=-1;this.blend(grabPose(this),.3)}}
      if(thr)B.haR.rotation.set(-.3,0,.1);else hold(B.uaR,B.laR,B.haR,B.gun,GRIP_R);let lx=0,lz=this.long,ly=0;if(this.rel>=0){const k=Math.sin(PI*clamp(this.rel*1.2));lz=lerp(lz,.1,k);ly-=.03*k}_t1.set(.044+lx,-.074+ly,lz-.062).applyMatrix4(B.gun.matrix);_po.set(.7,-1,-.1);ik2(B.uaL,B.laL,_t1,_po,.275,.27);hold(B.uaL,B.laL,B.haL,B.gun,GRIP_L)}
    else{const w=Math.sin(this.ph*TAU)*mv*(.4+run*.5);B.uaL.rotation.set(-w,0,.1);B.uaR.rotation.set(w,0,-.1);B.laL.rotation.set(-.25-run*1.1-(TYPES[this.type].a_frame?1:0),0,0);B.laR.rotation.set(-.25-run*1.1-(TYPES[this.type].a_frame?1:0),0,0);if(TYPES[this.type].a_frame)B.chest.rotation.x+=.22}
    this.mien(s,dt);B.neck.rotation.set(-lean*.5+(s.pitch||0)*-.15,0,0);B.head.rotation.set(-lean*.35+aim*.1+(s.nod||0)+(this.talk>0?.035*Math.sin(this.br*4.3)+.02*Math.sin(this.br*7.1):.02*Math.sin(this.br*.47+this.mood*5)),clamp(this.lkS=damp(this.lkS||0,s.look||0,7,dt),-1.1,1.1)*(1-aim)+aim*.36+(1-aim)*(1-run)*(.10*Math.sin(this.br*.31+this.mood*9)+.05*Math.sin(this.br*.83+this.mood*4)),aim*-.14,'YXZ');this.mixin(dt)}
  /* 앞 자세 L에서 T초에 걸쳐 넘어온다. 얼굴 뼈는 섞지 않는다 */
  blend(L,T){this.L_=L;this.bt=0;this.bT=T}
  mixin(dt){this.mix_(dt);for(const[h,,c,k]of HALF){const b=this.b[h];const q=this.b[c].quaternion;_hQ[0]=q.x;_hQ[1]=q.y;_hQ[2]=q.z;_hQ[3]=q.w;halfQ(_hQ,0,_hL,BONES[h],k);b.quaternion.set(_hL[0],_hL[1],_hL[2],_hL[3]);b.position.set(_hL[4],_hL[5],_hL[6])}}
  mix_(dt){const L=this.L_;if(!L)return;const x=this.bt+=dt/this.bT;if(x>=1){this.L_=null;return}const w=(1-x)*(1-x)*(1+x);for(let i=0;i<18;i++){const b=this.b[i];_q1.fromArray(L,i*7);b.quaternion.slerp(_q1,w);b.position.lerp(_t1.fromArray(L,i*7+4),w)}}
  die(kind,dir){this.blend(grabPose(this),.24);this.B.lid.rotation.x=Math.random()<.55?.5:R(.06,.2);this.B.jaw.rotation.x=R(.06,.22);this.dk=0;this.dKind=kind;this.dDir=dir;this.g0=[...this.gp]}
  /* 쓰러짐: 관절이 풀리면서 몸 전체가 넘어간다 */
  dead(t,dt){const B=this.B,k=this.dKind,f=clamp(t/(k===1?1:.72)),e=f<1?f*f*(2.1-1.1*f):1,bo=f>=1?Math.exp(-(t-.72)*7)*Math.sin((t-.72)*18)*.02:0,l=smooth(0,.5,t);
    if(k===1){/* 무릎부터 꺾여 앞으로 */const a=smooth(0,.45,t),b=smooth(.35,1.05,t);B.hips.position.set(0,lerp(lerp(.93,.5,a),.13,b),lerp(0,.28,b));B.hips.rotation.set(lerp(lerp(.1,.25,a),1.5,b),.15*b,.1*b,'YXZ');B.spine.rotation.set(.35*a*(1-b),0,.08*b);B.chest.rotation.set(.35*a*(1-b)-.06*b,.2*b,0);
      for(const[L,s]of[['L',1],['R',-1]]){B['th'+L].rotation.set(lerp(-1.15*a,.06*s-.05,b),0,s*.12*b);B['sh'+L].rotation.set(lerp(1.9*a,.25+.2*s,b),0,0);B['ft'+L].rotation.set(.6*b,0,0);B['ua'+L].rotation.set(lerp(-.5,-2.2+.5*s,b)*l,0,s*(.25+.5*b)*l);B['la'+L].rotation.set(lerp(-.9,-.55,b)*l,0,0)}B.neck.rotation.set(.3*a*(1-b),.5*b,0);B.head.rotation.set(.2*a,.5*b,.15*b)}
    else{const s2=k===2?1:0;B.hips.position.set(0,lerp(.93,.14,e)+bo,lerp(0,k===3?-.1:-.55,e));B.hips.rotation.set(lerp(0,-1.5+(s2?.25:0),e),lerp(0,s2?.9:.2,e),lerp(0,s2?.35:.08,e),'YXZ');B.spine.rotation.set(-.12*l+.1*e,.1*e,0);B.chest.rotation.set(-.2*l+.16*e,-.15*e,0);
      for(const[L,s]of[['L',1],['R',-1]]){B['th'+L].rotation.set(lerp(-.5*l,s>0?-.42:-.08,e),0,s*.16*e);B['sh'+L].rotation.set(lerp(.5*l,s>0?.75:.18,e),0,0);B['ft'+L].rotation.set(.5*e,0,0);B['ua'+L].rotation.set(lerp(-1.1*l,-.25-.5*(s>0?1:0),e),0,s*(.5*l+.55*e));B['la'+L].rotation.set(lerp(-.7*l,-.5,e),0,0)}B.neck.rotation.set(-.25*l+.2*e,.3*e*(s2?-1:1),0);B.head.rotation.set(-.1,.35*e*(s2?-1:1),0)}
    /* 총은 옆에 떨어진다 */
    /* 어느 관절도 땅속으로 들어가지 않게 엉덩이를 들어 올린다 */packPose(grabPose(this,_dL),_dM,0);const lim=k===1?smooth(.85,1.2,t):smooth(.45,.8,t);let up=0;for(const[i,h]of DGR)up=Math.max(up,(h-_wp[i*3+1])*(i>4?1-lim:1));B.hips.position.y+=up;
    const gk=smooth(.1,.8,t);B.gun.position.set(lerp(this.g0[0],-.42,gk),lerp(this.g0[1],k===1?.05:-.1,gk),lerp(this.g0[2],k===1?.12:-.1,gk));B.gun.rotation.set(lerp(this.g0[3],k===1?-1.4:1.35,gk),lerp(this.g0[4],.5,gk),lerp(this.g0[5],1.4,gk),'YXZ');if(lim>0)this.flop(lim);this.mixin(dt)}
  /* 다 쓰러지면 팔다리와 총이 제 무게로 땅에 눕는다 */
  flop(w){packPose(grabPose(this,_dL),_dM,0);const y0=_wp[1];for(const[a,b,c,h1,h2]of LIMB)for(const[i,j,h]of[[a,b,h1],[b,c,h2]]){const p=BP[i];_fq.fromArray(_wq,p*4);const bi=this.b[i],bj=this.b[j];_f1.fromArray(_wp,p*3).add(_f2.copy(bi.position).applyQuaternion(_fq));const wq=_fp.copy(_fq).multiply(bi.quaternion);_f2.copy(bj.position).applyQuaternion(wq);const L=_f2.length();_f2.divideScalar(L);const y=clamp((h-_f1.y)/L,-.95,.95),g=Math.hypot(_f2.x,_f2.z)||1e-3,r=Math.sqrt(1-y*y)/g;_f3.set(_f2.x*r,y,_f2.z*r);_fr.setFromUnitVectors(_f2,_f3);_fs.identity().slerp(_fr,w);wq.premultiply(_fs);bi.quaternion.copy(_fq.invert().multiply(wq));_wq[i*4]=wq.x;_wq[i*4+1]=wq.y;_wq[i*4+2]=wq.z;_wq[i*4+3]=wq.w;_wp[i*3]=_f1.x;_wp[i*3+1]=_f1.y;_wp[i*3+2]=_f1.z}
    const G=this.B.gun,p=BI.chest;_fq.fromArray(_wq,p*4);_f1.fromArray(_wp,p*3);_f2.copy(G.position).applyQuaternion(_fq).add(_f1);_fp.copy(_fq).multiply(G.quaternion);_f3.set(0,0,1).applyQuaternion(_fp);const u=_f4.set(_f3.x,0,_f3.z).normalize();_fr.setFromUnitVectors(_f3,u);_fp.premultiply(_fs.identity().slerp(_fr,w));_f2.y=lerp(_f2.y,.045,w);_fq.invert();G.quaternion.copy(_fq).multiply(_fp);G.position.copy(_f2.sub(_f1).applyQuaternion(_fq))}
}
