/* ───────── 병사: 뼈대에 붙는 한 덩어리 메시 ───────── */
const OD=C('#6a6644'),KH=C('#94834f'),KP=C('#7f754a'),WQ=C('#b9b5a4'),MQ=C('#857445'),PK=C('#5b5d42');
const TYPES={
  rok:{bando:1,scab:1,jacket:OD,pants:C('#625e40'),hat:'m1',gun:'garand',pouch:[-60,-32,32,60],canteen:C('#4a4b30'),straps:1,legging:C('#6b6646')},
  rok2:{nades:2,jacket:C('#63603d'),pants:C('#5b5738'),hat:'m1',gun:'carbine',pouch:[-40,40],canteen:C('#4a4b30'),pack:C('#5d5a3c'),straps:1,legging:C('#6b6646')},
  rokbar:{nades:1,jacket:OD,pants:C('#625e40'),hat:'m1',gun:'bar',pouch:[-70,-42,-16,16,42,70],canteen:C('#4a4b30'),straps:1,legging:C('#6b6646')},
  rokofc:{faces:FACE.ofc,jacket:C('#65623f'),pants:C('#5b5738'),hat:'m1',mark:C('#d8d4c4'),gun:'carbine',pouch:[-40],canteen:C('#4a4b30'),straps:1,legging:C('#6b6646')},
  hakdo:{bando:1,faces:FACE.boy,jacket:C('#5f5c3d'),pants:C('#57543a'),hat:'band',gun:'garand',pouch:[-40,40],boot:C('#3a322a')},
  hakh:{bando:1,faces:FACE.boy,jacket:C('#625f40'),pants:C('#5c5839'),hat:'m1',gun:'garand',pouch:[-40,40],canteen:C('#4a4b30'),boot:C('#3a322a'),roll:C('#6d6a4c')},
  hakc:{faces:FACE.boy,jacket:C('#6b6748'),pants:C('#565238'),hat:'band',gun:'carbine',pouch:[-40],boot:C('#3a322a')},
  mar:{nades:2,scab:1,leaf:2,net:1,jacket:C('#7a7a58'),pants:C('#72724f'),hat:'m1',hatC:C('#5b5740'),gun:'garand',pouch:[-60,-32,32,60],canteen:C('#4e5236'),pack:C('#6a6446'),straps:1,legging:C('#8a8060')},
  marT:{net:1,jacket:C('#7a7a58'),pants:C('#72724f'),hat:'m1',hatC:C('#5b5740'),gun:'thomp',pouch:[-60,-32,32,60],canteen:C('#4e5236'),straps:1,legging:C('#8a8060')},
  usw:{bando:1,us:1,scarf:C('#6f6a50'),jacket:C('#6a6746'),pants:C('#5d5b41'),hat:'hood',gun:'garand',pad:1.16,long:1,pouch:[-50,50],pack:C('#5c593d'),glove:C('#4e452f')},
  polw:{us:0,cl:'field',scarf:C('#8b8674'),jacket:C('#6a6746'),pants:C('#5d5b41'),hat:'m1',gun:'carbine',pad:1.14,long:1,pouch:[-50,50],glove:C('#4e452f')},
  /* 해군: 구명조끼와 회색 철모 */nav:{jacket:C('#56626e'),pants:C('#3a4450'),hat:'m1',hatC:C('#5f6a6d'),gun:'none',nobelt:1,vest:C('#8a8463'),boot:C('#2a2522')},
  navo:{faces:FACE.ofc,jacket:C('#4a4f45'),pants:C('#3d4238'),hat:'m1',hatC:C('#5f6a6d'),gun:'none',nobelt:1,vest:C('#8a8463'),boot:C('#2a2522')},
  /* 미군 부대에 든 한국 병사: 같은 겨울옷 */katw:{bando:1,cl:'field',scarf:C('#8b8674'),jacket:C('#6a6746'),pants:C('#5d5b41'),hat:'hood',gun:'garand',pad:1.14,long:1,pouch:[-50,50],glove:C('#4e452f')},
  porter:{cl:'hanbok',va:'p',faces:FACE.nco,jacket:C('#cfc9ba'),pants:C('#c6c0b0'),hat:'band',gun:'none',a_frame:1,boot:C('#8d8778'),web:C('#b7b09c')},
  civw:{cl:'hanbok',va:'f',faces:FACE.w,sc:.94,jacket:C('#d6d0c2'),pants:C('#3d4358'),hat:'bun',gun:'none',skirt:C('#434a63'),boot:C('#8d8778'),web:C('#c9c2b2')},
  civb:{faces:FACE.civ,jacket:C('#6f7480'),pants:C('#4a4a50'),hat:'none',gun:'none',boot:C('#3a322a'),web:C('#3a322a')},
  civs:{faces:FACE.nco,nostar:1,nobelt:1,jacket:C('#26272c'),pants:C('#2b2c31'),hat:'cap',hatC:C('#26272c'),gun:'none',boot:C('#2b241d'),web:C('#2b241d')},
  usm:{nades:2,scab:1,leaf:2,net:1,us:1,jacket:C('#74775a'),pants:C('#6c6f50'),hat:'m1',hatC:C('#5b5740'),gun:'garand',pouch:[-60,-32,32,60],canteen:C('#4e5236'),pack:C('#6a6446'),straps:1,legging:C('#8a8060')},
  /* 미 육군과 영연방군 */usa:{bando:1,scab:1,us:1,jacket:C('#6e6c4a'),pants:C('#656340'),hat:'m1',gun:'garand',pouch:[-60,-32,32,60],canteen:C('#4a4b30'),straps:1,legging:C('#746f4d')},
  usab:{nades:1,us:1,jacket:C('#6b6947'),pants:C('#625f3e'),hat:'m1',gun:'bar',pouch:[-70,-42,-16,16,42,70],canteen:C('#4a4b30'),straps:1,legging:C('#746f4d')},
  brt:{us:1,net:1,jacket:C('#6f6846'),pants:C('#6a6342'),hat:'m1',hatC:C('#565a3c'),gun:'mosin',pouch:[-38,38],pouchC:C('#8a845f'),canteen:C('#5d5a3f'),straps:1,web:C('#8a845f'),boot:C('#1d1916')},
  eth:{bando:1,us:1,faces:[10],jacket:C('#6e6c4a'),pants:C('#656340'),hat:'m1',gun:'garand',pouch:[-60,-32,32,60],canteen:C('#4a4b30'),straps:1,legging:C('#746f4d')},
  rokw:{bando:1,scab:1,cl:'field',scarf:C('#8b8674'),jacket:C('#6a6746'),pants:C('#5d5b41'),hat:'m1',gun:'garand',pad:1.14,long:1,pouch:[-50,50],glove:C('#4e452f')},
  rokwb:{nades:1,cl:'field',scarf:C('#7d7864'),jacket:C('#66633f'),pants:C('#5a583e'),hat:'m1',gun:'bar',pad:1.14,long:1,pouch:[-60,-20,20,60],glove:C('#4e452f')},
  kpaw:{belt:1,jacket:C('#8c7c4e'),pants:C('#857549'),hat:'ush',hatC:C('#7d6d42'),gun:'mosin',pad:1.16,long:1,boot:C('#2a241c'),pouch:[-38,38],pouchC:C('#4a3422'),web:C('#4b3524')},
  kpaws:{belt:1,jacket:C('#857548'),pants:C('#7e6f45'),hat:'ush',hatC:C('#75663c'),gun:'ppsh',pad:1.16,long:1,boot:C('#2a241c'),web:C('#4b3524')},
  /* 섬에서 건너온 유격대원 */pt:{bando:1,faces:FACE.civ,jacket:C('#55524a'),pants:C('#5f5a44'),hat:'none',gun:'carbine',pouch:[-40,40],boot:C('#3a322a'),web:C('#3a322a')},
  civ:{cl:'hanbok',va:'p',faces:FACE.civ,jacket:C('#cfc9ba'),pants:C('#c2bcab'),hat:'none',gun:'none',boot:C('#8d8778'),web:C('#b7b09c')},
  civo:{cl:'hanbok',va:'p',faces:FACE.old,sc:.95,hairC:C('#b9b4ab'),jacket:C('#d9d4c8'),pants:C('#cdc8bb'),hat:'none',gun:'none',boot:C('#8d8778'),web:C('#b7b09c')},
  civg:{cl:'hanbok',va:'f',faces:[14],sc:.9,hairC:C('#a8a39b'),jacket:C('#cfc9bd'),pants:C('#8a8577'),hat:'bun',gun:'none',skirt:C('#8d877a'),boot:C('#8d8778'),web:C('#c9c2b2')},
  civk:{cl:'hanbok',va:'f',faces:FACE.kid,sc:.72,jacket:C('#c9b88f'),pants:C('#57506b'),hat:'bob',gun:'none',skirt:C('#7a3f45'),boot:C('#8d8778'),web:C('#c9c2b2')},
  kpa:{leaf:1,jacket:KH,pants:C('#887849'),hat:'cap',gun:'mosin',breech:1,pouch:[-38,38],pouchC:C('#4a3422'),boot:C('#1d1916'),roll:C('#8a7d55'),web:C('#4b3524')},
  kpah:{leaf:1,jacket:KP,pants:C('#666240'),hat:'ssh',gun:'mosin',breech:1,pouch:[-38,38],pouchC:C('#4a3422'),boot:C('#1d1916'),web:C('#4b3524'),pack:C('#6b6544')},
  kpas:{leaf:1,jacket:KH,pants:C('#887849'),hat:'cap',gun:'ppsh',breech:1,pouch:[-50],boot:C('#1d1916'),web:C('#4b3524')},
  kpam:{leaf:1,jacket:KP,pants:C('#666240'),hat:'ssh',gun:'dp',breech:1,pouch:[-50,50],boot:C('#1d1916'),web:C('#4b3524')},
  pvaw:{belt:1,jacket:WQ,pants:C('#aeaa9a'),hat:'ush',hatC:C('#a9a592'),gun:'mosin',pad:1.17,long:1,boot:C('#4a4336'),roll:C('#99927a'),rollR:.034,web:C('#5c4a34')},
  pvaws:{belt:1,jacket:C('#a9a48f'),pants:C('#9d9885'),hat:'ush',hatC:MQ,gun:'thomp',pad:1.17,long:1,boot:C('#4a4336'),roll:C('#99927a'),rollR:.03,web:C('#5c4a34')},
  pva:{va:'m',jacket:MQ,pants:C('#7b6a3f'),hat:'cap',gun:'mosin',pad:1.08,boot:C('#3b352b'),roll:C('#9a8c62'),rollR:.032,web:C('#5c4a34')},
  pvas:{va:'m',jacket:C('#7b7145'),pants:C('#73663e'),hat:'cap',gun:'ppsh',pad:1.08,boot:C('#3b352b'),roll:C('#9a8c62'),rollR:.03,web:C('#5c4a34')},
  pvam:{va:'m',jacket:MQ,pants:C('#7b6a3f'),hat:'cap',gun:'dp',pad:1.08,boot:C('#3b352b'),web:C('#5c4a34')},
};
for(const k in TYPES){const o=TYPES[k];o.k=k;o.faces=o.faces||FACE[o.us?'us':'kr']}
const bodyMat=mat('body',{map:T.body,normalMap:T.bodyN,roughness:1,alphaTest:.4});bodyMat.normalScale.set(1,-1);
const skinCache={},bodyG=(t,L,f)=>{const o_=TYPES[t],d=f===10,g=(f===13||f===14)&&!o_.hairC&&(o_.hat==='none'||o_.hat==='bun'),k=t+(d?'d':g?'g':'')+L;/* 노인 얼굴에는 센 머리 */return skinCache[k]||(skinCache[k]=bodyGeo(d?{...o_,skinK:[.34,.24,.21]}:g?{...o_,hairC:C('#b0aba2')}:o_,L).done())};
/* 군중용: 머리까지 한 덩어리. 얼굴 그림은 0번 칸에 두고 사람마다 칸을 옮긴다 */
const crowdGeo=(t,L)=>{const S=bodyGeo(TYPES[t],L);headPart(S,TYPES[t].faces[0],0,TYPES[t].hat);return S.done()};
/* 총 자세: 가슴 기준 [x,y,z, 피치,요,롤] */
/* 조준: 개머리판 끝이 오른 어깨 앞 오목한 데(BUTT)에 닿도록 총의 자리를 셈한다 */const AY=.52,BUTT=new V3(-.112,.262,.070),EYE_R=new V3(-.031,.066,.088),SIGHT=new V3(0,.060,-.165);
const GP={aim:[-.115,.185,.2,0,0,0],low:[0,-.01,.272,.66,1.0,.10],run:[-.03,.0,.21,-.55,1.05,.25],crouch:[-.055,-.008,.214,.08,.575,.076],up:[-.135,.0,.215,-1.08,-.16,.12],thrust:[-.1,.09,.5,.02,0,0]};
const GPL=[GP.low,[.03,.03,.215,-.70,.95,.18],[.02,-.13,.27,.22,1.12,.06]];
const DOWN=new V3(0,-1,0),_a=new V3(),_b=new V3(),_c=new V3(),_d=new V3(),_q1=new Q4(),_q2=new Q4(),_q3=new Q4(),_m=new M4();
function ik2(up,lo,T,pole,L1,L2){/* up의 부모 공간에서 목표 T까지 두 마디를 편다 */_a.copy(T).sub(up.position);let d=_a.length();d=clamp(d,.06,(L1+L2)*.998);_a.normalize();const ca=clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),sa=Math.sqrt(1-ca*ca);
  _b.copy(pole).addScaledVector(_a,-pole.dot(_a)).normalize();_c.copy(_a).multiplyScalar(ca*L1).addScaledVector(_b,sa*L1);_d.copy(_a).multiplyScalar(d).sub(_c).normalize();_c.normalize();
  /* 비틀림이 없도록 축을 직접 세운다: 마디의 아래(-y)=방향, 앞(+z)=굽힘 반대쪽 */
  const set=(q,dir,ref)=>{const y=_e1.copy(dir).negate(),x=_e2.crossVectors(y,ref).normalize(),z=_e3.crossVectors(x,y);_m.makeBasis(x,y,z);return q.setFromRotationMatrix(_m)};
  set(_q1,_c,_b);set(_q2,_d,_b);up.quaternion.copy(_q1);lo.quaternion.copy(_q1).invert().multiply(_q2)}
/* 손바닥이 총에 닿도록 손의 방향을 총에 맞춘다. 손가락 방향 f, 엄지 쪽 t */
const gripQ=(f,t,L)=>{const F=new V3(...f).normalize(),T_=new V3(...t).addScaledVector(F,-new V3(...t).dot(F)).normalize(),y=F.clone().negate(),x=new V3().crossVectors(y,T_);return new Q4().setFromRotationMatrix(new M4().makeBasis(x,y,T_))};
const GRIP_R=gripQ([.16,-.42,.9],[.1,.9,.42]),GRIP_L=gripQ([-.62,.10,.78],[.76,.2,.6]);
/* 머리를 감싸는 손(가슴 기준): 손목 자리, 팔꿈치 쪽, 손의 방향 */const HEADP=[new V3(.105,.375,-.075),new V3(-.105,.375,-.075)],HEADO=[new V3(1,.05,.45),new V3(-1,.05,.45)],GRIP_HL=gripQ([-.80,.55,.10],[-.55,-.8,.15]),GRIP_HR=gripQ([.80,.55,.10],[.55,-.8,.15]),NOROT={quaternion:new Q4()},GRIP_FL=gripQ([-.80,.42,-.10],[.30,.55,.75]),GRIP_BL=gripQ([-.35,.90,-.10],[-.2,.1,.95]);
/* 총구까지의 길이 */const MZL={garand:.81,bayo:.81,carbine:.63,mosin:.87,ppsh:.46,thomp:.5,dp:.85,bar:.91};
function hold(up,lo,ha,gun,q){_q1.copy(up.quaternion).multiply(lo.quaternion).invert();ha.quaternion.copy(_q1.multiply(gun.quaternion).multiply(q))}
const _qA=new Q4(),_mo=new Float32Array(MC),_qI=new Q4(),_qH=new Q4(),_qC=new Q4(),_qG=new Q4();
const _e1=new V3(),_e2=new V3(),_e3=new V3(),_t1=new V3(),_t2=new V3(),_po=new V3(),_g1=new V3();
const _fq=new Q4(),_fp=new Q4(),_fr=new Q4(),_fs=new Q4(),_f1=new V3(),_f2=new V3(),_f3=new V3(),_f4=new V3(),LIMB=[[5,6,7,.07,.05],[8,9,10,.07,.05],[11,12,13,.085,.07],[14,15,16,.085,.07]];
const _hQ=new Float32Array(4),_dL=new Float32Array(BONES.length*7),_dM=new Float32Array(BONES.length*12),DGR=[[0,.13],[2,.14],[4,.1],[6,.06],[7,.04],[9,.06],[10,.04],[12,.075],[13,.075],[15,.075],[16,.075]];
/* 마음의 네 갈래: [두려움, 매서움, 웃음, 슬픔] */const EMO={calm:[.06,.06,.08,.05],tense:[.45,.42,0,.15],fear:[1,.10,0,.45],glad:[0,0,.55,0],sad:[.15,0,0,.85],firm:[0,.62,0,.05]};
class Rig{constructor(type,face){this.type=type;const o=TYPES[type];this.face=face??pick(o.faces);this.L=-1;this.b=BONES.map(b=>{const o=new THREE.Bone();o.position.set(b[2],b[3],b[4]);return o});BONES.forEach((b,i)=>{if(b[1]>=0)this.b[b[1]].add(this.b[i])});this.B={};BONES.forEach((b,i)=>this.B[b[0]]=this.b[i]);
    this.mesh=new THREE.SkinnedMesh(bodyG(type,1,this.face),bodyMat);this.hm=new THREE.SkinnedMesh(headGeo(this.face,1,o.hat),bodyMat);this.mesh.add(this.b[0]);const sk=new THREE.Skeleton(this.b);for(const m of[this.mesh,this.hm]){m.bind(sk);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=true;m.boundingSphere=new THREE.Sphere(new V3(0,.95,0),1.9)}this.bl=R(1,5);this.lidT=0;this.talk=0;this.mo=0;this.mood=R(-1,1);
    this.root=new THREE.Group();this.tilt=new THREE.Group();this.root.add(this.tilt);this.tilt.add(this.mesh,this.hm);{/* 저마다 다른 키와 몸집 */const c=o.sc||1,w=R(.94,1.02),h=R(.975,1.02);this.root.scale.set(c*w,c*h,c*w);this.zs=c*w}this.B.neck.position.y-=.012;this.B.head.position.y-=.004;{const z=this.zb=TYPES[type].gun==='garand'||TYPES[type].gun==='mosin'||TYPES[type].gun==='bayo'?.37:.34;this.gA=[BUTT.x+Math.sin(AY)*z,BUTT.y,BUTT.z+Math.cos(AY)*z,0,0,0]}this.ph=Math.random();this.cr=0;this.aim=0;this.run=0;this.fl=0;this.rec=0;this.sp=0;this.gp=[...GP.low];this.br=Math.random()*9;this.long=TYPES[type].gun==='mosin'||TYPES[type].gun==='bar'||TYPES[type].gun==='dp'?.33:.3;this.th=-1;this.th2=0;this.rel=-1;this.reach=0;this.hy=0;this.hands=TYPES[type].gun!=='none';this.dx=0;this.dz=1;this.dk=0;/* 서 있는 몸짓과 총을 든 모양은 저마다 다르다 */this.iv=Math.random()*4|0;this.ib=Math.random();this.gk=Math.random()*3|0}
  /* 얼굴: 눈은 끊어 움직이고, 말은 음절마다 입 모양이 바뀌고, 마음은 눈썹과 입가에 드러난다 */
  faceUp(dt,s,aim,hurt){const B=this.B,F=this.fc||(this.fc={v:[0,0,0,0,0,0,0,0,0],t:[0,0,0],sac:0,gx:0,gy:0,br:0}),v=F.v,near=this.L<2&&this.L>=0;
    if(this.talk>0){this.talk-=dt;this.mt=(this.mt||0)-dt;if(this.mt<0){/* 한 음절 */this.mt=R(.09,.17);const q=Math.random(),e=this.loud?1.35:1;if(q<.17){this.mg=.010;F.t=[0,0,.05]}else if(q<.55){this.mg=R(.09,.15)*e;F.t=[R(.5,1),0,R(0,.25)]}else if(q<.80){this.mg=R(.045,.09)*e;F.t=[.1,R(.55,1),0]}else{this.mg=R(.03,.06)*e;F.t=[.25,0,R(.6,1)]}F.beat=Math.random()<.35?1:F.beat*.5||0}}
    else{this.mg=Math.max(this.run*(.035+.030*Math.sin(this.br*3.6)),hurt*.16,s.yell||0);F.t=[Math.max(hurt*.6,(s.yell||0)*3),0,this.run*.35+hurt*.5]}
    this.mo=damp(this.mo,this.mg||0,this.talk>0?22:12,dt);B.jaw.rotation.x=this.mo;for(let i=0;i<3;i++)v[i]=damp(v[i],F.t[i]*(this.talk>0?.85:1),this.talk>0?20:9,dt);
    /* 마음 */const em=this.em||EMO.calm,w=Math.max(0,1-hurt),tk=this.talk>0?1:0;const T_=[em[0]*(1-aim*.7)*w,Math.max(em[1],aim*.62,this.run*.35,this.loud&&tk?.55:0)*w,em[2]*(1-aim)*w*(1-this.run),Math.max(em[3]*(1-aim*.6),hurt)];const own=this.mood*.12;T_[2]=Math.max(0,T_[2]+Math.max(0,own));T_[3]=Math.max(0,T_[3]+Math.max(0,-own));
    for(let i=0;i<4;i++)v[3+i]=damp(v[3+i],T_[i],i===3&&hurt?16:3.2,dt);
    /* 눈길: 잠깐 머물다 톡톡 옮긴다. 보려는 쪽으로는 고개보다 눈이 먼저 간다 */if((F.sac-=dt)<0){const st=this.gz?1:0;F.sac=st?R(.5,1.6):R(.35,2.4);F.gx=st?R(-.10,.10):R(-1,1)*(.35+.4*Math.max(em[0],this.run*.5));F.gy=st?R(-.06,.06):R(-.45,.30);if(Math.random()<.32&&this.bl>.25)this.bl=0}
    const lead=clamp(((s.look||0)-(this.lkS||0))*1.6,-1,1),gk=1-aim;v[7]=damp(v[7],clamp(F.gx*gk+lead,-1,1),34,dt);v[8]=damp(v[8],clamp(-F.gy*gk+(this.gzy||0),-1,1),34,dt);
    if(near){const I=this.hm.morphTargetInfluences;if(I&&I.length>=9)for(let i=0;i<9;i++)I[i]=v[i]}
    B.brow.position.y=.06-.0015*Math.max(aim,hurt)+(tk?.0022*Math.sin(this.br*2.3)*(F.beat||0):0)}
  /* 거리에 따라 몸을 갈아 끼운다 */
  mz(o){this.B.gun.updateWorldMatrix(true,false);return o.set(0,.010,MZL[TYPES[this.type].gun]||.7).applyMatrix4(this.B.gun.matrixWorld)}
  lod(d){const k=OPT.q===0?1.6:OPT.q===1?1.15:.8,L=d*k*(this.L===0?.85:1)<5?0:d*k<15?1:2;if(L!==this.L){this.L=L;this.mesh.geometry=bodyG(this.type,L,this.face);this.hm.geometry=headGeo(this.face,L,TYPES[this.type].hat)}}
  /* 눈 깜빡임, 말할 때의 입, 눈썹 */
  mien(s,dt){const B=this.B;if((this.bl-=dt)<0){this.bl=R(1.6,5.5);this.lidT=.16}this.lidT=Math.max(0,this.lidT-dt);const bk=this.lidT>0?Math.sin(PI*this.lidT/.16):0,aim=this.aim,hurt=this.fl;B.lid.rotation.x=Math.max(bk*.52,hurt*.3,aim*.08,-.02+.015*this.mood);
    this.faceUp(dt,s,aim,hurt)}
  /* s: {vx,vz(몸 기준 속도), crouch, aim, pitch, look(머리 요), dead}. 걸음과 몸짓은 실제 사람의 움직임(MO)에서 온다 */
  pose(s,dt){if(s.lie){if(!this.lied){this.lied=1;this.ls=Math.random()<.5?1:-1;this.blend(grabPose(this),.40)}return this.lie(s,dt)}if(this.lied){this.lied=0;this.blend(grabPose(this),.85)}const B=this.B,O=_mo,un=!this.hands,sp=hyp(s.vx,s.vz);this.sp=damp(this.sp,sp,10,dt);const v=this.sp,run=this.run=damp(this.run,smooth(2.4,4.2,sp),8,dt),cr=this.cr=damp(this.cr,s.crouch||0,9,dt),aim=this.aim=damp(this.aim,s.aim||0,11,dt);this.br+=dt;this.fl=Math.max(0,this.fl-dt*3.2);this.rec=Math.max(0,this.rec-dt*9);
    if(sp>.15){this.dx=damp(this.dx,s.vx/sp,10,dt);this.dz=damp(this.dz,s.vz/sp,10,dt)}
    const mv=smooth(.1,.9,v),iw=1-mv,gt=gait(v/(this.zs||1),cr);this.ph=(this.ph+v/gt.S/(this.zs||1)*dt)%1;O.fill(0);
    if(mv>0){if(gt.w>.001)moAdd(O,MO.walk,this.ph,mv*gt.w);if(gt.j>.001)moAdd(O,MO.jog,this.ph,mv*gt.j);if(gt.r>.001)moAdd(O,MO.run,this.ph,mv*gt.r)}
    if(iw>0){const c=MO[IDL[this.iv]],p=this.ip??this.ib+this.br/c.T*.85,w=iw*(1-aim),q=this.iv>1?.22:1;if(aim<.999){moAdd(O,c,p,w*q);if(q<1)moAdd(O,MO[IDL[3-this.iv]],p,w*(1-q))}if(aim>.001)moAdd(O,MO.s1,p,iw*aim)}
    const kn=smooth(.5,.92,cr)*iw,am=lerp(1,gt.a,mv),dX=this.dx*mv,dZ=lerp(1,this.dz,mv),ck=this.ck=damp(this.ck||0,s.duck?1:0,s.duck?13:6,dt),fd=this.fidget(dt,s,mv,aim),lean=cr*mv*.42*(1-aim*.35)+kn*(.06+.20*(1-aim))+mv*.03*this.dz+ck*.60,br=Math.sin(this.br*1.6);
    /* 골반 */const HP=B.hips.position,hy=O[1]-cr*mv*.31-this.fl*.05;HP.set(lerp(O[0],0,kn),lerp(hy,.525-.12*ck,kn),lerp(O[2]*dZ,-.05,kn)-cr*mv*.05);
    _qH.fromArray(O,3).normalize();if(kn>0)_qH.slerp(_qI,kn*.85);_qH.premultiply(_q1.setFromEuler(_e.set(lean*.45,0,0)));B.hips.quaternion.copy(_qH);
    /* 가슴: 총을 든 사람은 비틀림이 준다 */_qC.fromArray(O,7).normalize().slerp(_qI,un?kn*.6:clamp(.28+aim*.42+kn*.5));_qC.premultiply(_q1.setFromEuler(_e.set(lean-(s.pitch||0)*.75*aim-this.fl*.35+br*.012,-aim*AY+this.fl*.25*(this.ph>.5?1:-1),0,'YXZ')));
    _q2.copy(_qH).invert().multiply(_qC);B.spine.quaternion.identity().slerp(_q2,.5);B.chest.quaternion.copy(_q1.copy(B.spine.quaternion).invert().multiply(_q2));
    /* 다리 */
    const hq=_q3.copy(_qH).invert();
    for(let i=0;i<2;i++){const L=i?'R':'L',sx=i?-1:1,f=15+i*3,k=25+i*3,z=O[f+2]*am+(am-1)*O[43+i];let X=O[f]*(1-.25*Math.abs(dX))*(1-.22*iw*(1-aim))+sx*cr*mv*.035+dX*z,Y=.085+(O[f+1]-.085)*lerp(1,.45+.55*am,mv),Z=dZ*z+aim*iw*sx*.13,pt=O[21+i*2],yw=O[22+i*2],px=O[k],py=O[k+1],pz=O[k+2];
      if(kn>0){/* 앉으면 왼무릎을 세우고 오른무릎을 땅에 댄다 */X=lerp(X,i?-.12:.15,kn);Y=lerp(Y,i?.135:.085,kn);Z=lerp(Z,i?-.40:.27,kn);pt=lerp(pt,i?.95:0,kn);yw=lerp(yw,i?-.06:.18,kn);px=lerp(px,sx*.18,kn);py=lerp(py,i?-1.1:.35,kn);pz=lerp(pz,i?.55:1,kn)}
      {/* 앉았다 걸음을 뗄 때 발과 무릎이 한 장면에 튀지 않게 빠르기를 묶는다 */const l=1/(hyp(px,py,pz)||1);px*=l;py*=l;pz*=l;const q=(this.fq||(this.fq=[null,null]))[i];if(q&&dt>1e-5&&dt<.06){const a=X-q[0],b=Y-q[1],c=Z-q[2],d=hyp(a,b,c),m=(3.2+2.6*v)*dt,k=1-Math.exp(-28*dt);if(d>m){const r=m/d;X=q[0]+a*r;Y=q[1]+b*r;Z=q[2]+c*r}px=lerp(q[3],px,k);py=lerp(q[4],py,k);pz=lerp(q[5],pz,k)}if(q){q[0]=X;q[1]=Y;q[2]=Z;q[3]=px;q[4]=py;q[5]=pz}else this.fq[i]=[X,Y,Z,px,py,pz]}
      _t1.set(X,Y+(s.fy?.[L]||0),Z).sub(HP).applyQuaternion(hq);_po.set(px,py,pz).applyQuaternion(hq);ik2(B['th'+L],B['sh'+L],_t1,_po,.42,.41);
      _q1.copy(_qH).multiply(B['th'+L].quaternion).multiply(B['sh'+L].quaternion).invert();B['ft'+L].quaternion.copy(_q1.multiply(_q2.setFromEuler(_e.set(pt,yw,0,'YXZ'))))}
    /* 총 자세 섞기 */
    let P=aim>.5?this.gA:run>.45?GP.run:cr>.5?GP.crouch:mv>.5?GP.low:GPL[this.gk];if(this.th>=0)P=GP.low;if(this.st>0){this.st-=dt;P=this.st>.22?GP.crouch:GP.thrust}if(s.up)P=GP.up;
    for(let i=0;i<6;i++)this.gp[i]=damp(this.gp[i],P[i],this.st>0?22:11,dt);const g=this.gp,sway=mv*.010;
    B.gun.position.set(g[0]+Math.sin(this.ph*TAU)*sway,g[1]+Math.cos(this.ph*TAU*2)*sway*.6-this.rec*.004,g[2]-this.rec*.05);
    B.gun.rotation.set(g[3]-this.rec*.07,g[4]+aim*AY,g[5],'YXZ');
    /* 겨눌 때: 몸통이 어떻게 기울고 비틀려도 총열은 표적을 곧게 향하고, 개머리판은 어깨에 붙는다 */const ak=this.hands&&this.th<0&&this.rel<0?smooth(.05,.95,aim):0;if(ak>0){_qA.copy(_qC).invert().multiply(_q1.setFromEuler(_e.set(-(s.pitch||0)-this.rec*.035,0,0,'YXZ')));_g1.set(0,0,this.zb-this.rec*.035).applyQuaternion(_qA).add(BUTT);B.gun.quaternion.slerp(_qA,ak);B.gun.position.lerp(_g1,ak)}
    if(fd&&fd.k===3){B.gun.rotation.x-=.30*fd.w;B.gun.rotation.z-=.55*fd.w;B.gun.position.y+=.05*fd.w}
    if(this.rel>=0){this.rel+=dt/1.9;const k=Math.sin(PI*clamp(this.rel));B.gun.rotation.x-=.5*k;B.gun.rotation.z+=.35*k;B.gun.position.y-=.07*k;if(this.rel>1)this.rel=-1}
    /* 손을 총에 붙인다 */
    if(this.hands){B.gun.updateMatrix();_t1.set(-.034,-.028,-.135).applyMatrix4(B.gun.matrix);_po.set(-.75,-1,-.25+.10*ak);ik2(B.uaR,B.laR,_t1,_po,.275,.27);let thr=false;
      if(this.th>=0){/* 수류탄 던지기(왼손은 총, 오른손이 던진다) */thr=true;this.th+=dt/1.05;const k=this.th,a=smooth(0,.45,k),b=smooth(.5,.72,k);_t1.set(lerp(-.2,-.3,a),lerp(lerp(.05,.42,a),.2,b),lerp(lerp(.2,-.3,a),.5,b));_po.set(-1,-.2,-.3);ik2(B.uaR,B.laR,_t1,_po,.275,.27);B.chest.rotation.y+=-.5*a+1*b;if(k>1){this.th=-1;this.blend(grabPose(this),.3)}}
      if(thr)B.haR.rotation.set(-.3,0,.1);else hold(B.uaR,B.laR,B.haR,B.gun,GRIP_R);let lx=-.008,lz=lerp(this.long,.197,aim),ly=.004;if(this.rel>=0){const k=Math.sin(PI*clamp(this.rel*1.2));lz=lerp(lz,.1,k);ly-=.03*k}_t1.set(.044+lx,-.074+ly,lz-.062).applyMatrix4(B.gun.matrix);_po.set(.7,-1,-.1);{/* 말하는 손: 왼손을 총에서 떼어 박자를 맞추고, 가리키고, 가라앉힌다 */const on=this.talk>0&&this.gest&&aim<.2&&this.sp<1.2&&kn<.3&&this.rel<0&&!s.up&&this.th<0?1:0,w=this.gw=damp(this.gw||0,on,on?6:4.5,dt);if(w>.003){const f=this.fc,b=this.gb=damp(this.gb||0,f?f.beat||0:0,11,dt),k=this.gest,q=Math.sin(this.br*1.7);_g1.set(...(k===2?[.17,.10+.05*b,.47+.05*b]:k===3?[.25+.03*q,.02+.07*Math.sin(this.br*6.2),.37]:[.25+.03*q,-.06+.13*b,.31+.07*b]));_t1.lerp(_g1,smooth(0,1,w))}
      if(fd&&fd.k!==3){/* 왼손이 가는 자리(가슴 기준) */const q=Math.sin(this.br*5.5),k=fd.k;_g1.set(...(k===0?[.085+.055*q,.350,.155]:k===1?[.115,.405+.008*q,.035]:k===2?[.105,.250+.018*q,-.050]:[.030,.265,.215]));_t1.lerp(_g1,fd.w);_po.lerp(_g1.set(1,-.35,.35),fd.w)}if(ck>.003){/* 한 손으로 철모를 누른다 */_t1.lerp(HEADP[0],ck);_po.lerp(HEADO[0],ck)}
      ik2(B.uaL,B.laL,_t1,_po,.275,.27);hold(B.uaL,B.laL,B.haL,B.gun,GRIP_L);if(w>.003)B.haL.quaternion.slerp(_q1.setFromEuler(_e.set(-.18-.25*(this.gb||0),0,.10)),smooth(0,.8,w));if(fd&&fd.k!==3){_q2.copy(B.haL.quaternion);hold(B.uaL,B.laL,B.haL,NOROT,fd.k===4?GRIP_BL:fd.k===2?GRIP_HL:GRIP_FL);B.haL.quaternion.copy(_q2.slerp(B.haL.quaternion,fd.w))}if(ck>.003){_q2.copy(B.haL.quaternion);hold(B.uaL,B.laL,B.haL,NOROT,GRIP_HL);B.haL.quaternion.copy(_q2.slerp(B.haL.quaternion,ck))}}}
    else for(let i=0;i<2;i++){const L=i?'R':'L',sx=i?-1:1,u=31+i*3,w=37+i*3,ua=B['ua'+L];if(TYPES[this.type].a_frame){/* 지게 끈을 쥔다 */_t2.set(sx*.30,-.92,.12);_t1.set(-sx*.42,.55,.70)}else{_t2.set(O[u],O[u+1],O[u+2]);_t1.set(O[w],O[w+1],O[w+2])}_t2.normalize();_t1.normalize();_po.copy(_t2);_t1.multiplyScalar(.27).addScaledVector(_t2,.275).add(ua.position);if(ck>.003){_t1.lerp(HEADP[i],ck);_po.lerp(HEADO[i],ck)}ik2(ua,B['la'+L],_t1,_po,.275,.27);if(!TYPES[this.type].a_frame){/* 손바닥이 허벅지를 보게 아래팔을 되돌린다 */const q=ua.quaternion,h=clamp(-1.6*Math.atan2(q.y*Math.sign(q.w||1),Math.abs(q.w)),-1.5,1.5)/2;_q1.set(0,Math.sin(h),0,Math.cos(h));B['la'+L].quaternion.multiply(_q1)}B['ha'+L].rotation.set(-.12,0,0);if(ck>.003){_q2.copy(B['ha'+L].quaternion);hold(ua,B['la'+L],B['ha'+L],NOROT,i?GRIP_HR:GRIP_HL);B['ha'+L].quaternion.copy(_q2.slerp(B['ha'+L].quaternion,ck))}}
    this.mien(s,dt);
    /* 머리: 몸이 숙거나 비틀려도 눈은 앞을 본다 */_qG.fromArray(O,11).normalize().slerp(_qI,lerp(.45,.92,Math.max(aim,kn*.8)));_qG.premultiply(_q1.setFromEuler(_e.set(aim*(.16-(s.pitch||0)*.9)+(this.nd=damp(this.nd||0,s.nod||0,9,dt))+ck*.62+(fd?fd.w*[.16,.05,.18,.42,.22][fd.k]:0)+kn*.10*(1-aim)+(this.talk>0?.035*Math.sin(this.br*4.3)+.02*Math.sin(this.br*7.1):.02*Math.sin(this.br*.47+this.mood*5)),(clamp(this.lkS=damp(this.lkS||0,s.look||0,7,dt),-1.1,1.1)+(1-run)*(.10*Math.sin(this.br*.31+this.mood*9)+.05*Math.sin(this.br*.83+this.mood*4)))*(1-aim)-aim*.02,aim*-.20,'YXZ')));
    _q2.copy(_qC).invert().multiply(_qG);B.neck.quaternion.identity().slerp(_q2,.45);
    if(ak>0){/* 뺨을 개머리판에 붙이고 오른눈을 가늠자 뒤에 둔다: 고개의 방향을 먼저 정하고, 그 눈이 조준선에 오도록 목을 굽힌다 */_f1.copy(B.gun.position).add(_f2.copy(SIGHT).applyQuaternion(B.gun.quaternion));_q3.copy(_qC).invert().multiply(_q1.setFromEuler(_e.set(-(s.pitch||0)*.96+.02,.05,.30,'YXZ')));_f1.sub(_f2.copy(EYE_R).applyQuaternion(_q3)).sub(B.neck.position);_f1.normalize();_f2.copy(B.head.position).normalize();_qA.setFromUnitVectors(_f2,_f1);const w=2*Math.acos(clamp(Math.abs(_qA.w),0,1));if(w>.72)_qA.slerp(_qI,1-.72/w);B.neck.quaternion.slerp(_qA,ak);_q2.slerp(_q3,ak)}
    B.head.quaternion.copy(_q1.copy(B.neck.quaternion).invert().multiply(_q2));this.mixin(dt)}
  /* 가만히 서 있을 때의 잔동작: 이마를 훔치고, 철모를 고쳐 쓰고, 뒷목을 주무르고, 총을 살피고, 입김으로 손을 녹인다 */
  fidget(dt,s,mv,aim){const F=this.fg||(this.fg={t:R(2,12),k:0,w:0,T:0});const ok=!s.nofid&&mv<.05&&aim<.05&&this.cr<.75&&!(this.talk>0)&&this.th<0&&this.rel<0&&!s.up&&!s.duck&&this.fl<.05;if(F.T>0){F.T-=dt;if(!ok)F.T=0}else if(ok&&(F.t-=dt)<0){F.t=R(6,19);F.k=pick(ENV.snow?[1,1,2,3,3,4]:[0,0,1,2,3]);F.D=F.T=[2.1,1.7,2.4,3.0,3.2][F.k]}
    const u=F.T>0?1-F.T/F.D:1;F.w=damp(F.w,F.T>0?smooth(0,.16,u)*smooth(1,.80,u):0,14,dt);return F.w>.004?F:null}
  /* 배를 대고 엎드려 두 손으로 머리를 감싼다 */
  lie(s,dt){const B=this.B,q=this.ls||1,t=this.br+=dt,br=Math.sin(t*2.6),sh=Math.sin(t*31)*.006*(this.fl+.35);this.fl=Math.max(0,this.fl-dt*1.6);this.sp=damp(this.sp,0,10,dt);this.run=this.aim=0;this.cr=1;this.ck=1;this.fq=null;
    B.hips.position.set(0,.150+.004*br,.10);B.hips.rotation.set(1.50,.05*q,.04*q,'YXZ');B.spine.rotation.set(-.02,0,-.03*q);B.chest.rotation.set(-.07+.012*br+sh,0,-.03*q);
    for(const[L,sx]of[['L',1],['R',-1]]){const k=sx===q?1:0;B['th'+L].rotation.set(-.02-.10*k,0,sx*(.13+.30*k));B['sh'+L].rotation.set(.10+.42*k,0,0);B['ft'+L].rotation.set(.95,sx*.35,0);const i=sx>0?0:1;_t1.copy(HEADP[i]);_t1.z-=.05;_t1.y-=.02;ik2(B['ua'+L],B['la'+L],_t1,HEADO[i],.275,.27);hold(B['ua'+L],B['la'+L],B['ha'+L],NOROT,i?GRIP_HR:GRIP_HL)}
    B.neck.rotation.set(.10,.16*q,0);B.head.rotation.set(.12+sh*2,.20*q,.05*q);B.gun.position.set(-.36,.10,.10);B.gun.rotation.set(-PI/2,0,1.35,'YXZ');
    this.mien({look:0},dt);B.lid.rotation.x=.5;this.mixin(dt)}
  /* 앞 자세 L에서 T초에 걸쳐 넘어온다. 얼굴 뼈는 섞지 않는다 */
  blend(L,T){this.L_=L;(this.pq||(this.pq=new Float32Array(72))).fill(0);this.bt=0;this.bT=T}
  /* 위팔의 축 비틀림은 어깨 옷까지 끌고 간다. 팔꿈치 아래로 넘겨 어깨가 부풀지 않게 한다(손의 자리와 방향은 그대로) */
  untwist(){for(const[a,b]of[[5,6],[8,9]]){const q=this.b[a].quaternion,r=Math.hypot(q.y,q.w);if(r<.05)continue;const t=2*Math.atan2(q.y*Math.sign(q.w||1),Math.abs(q.w)),k=t-clamp(t*.25,-.35,.35),h=k/2;_q1.set(0,Math.sin(h),0,Math.cos(h));this.b[b].quaternion.premultiply(_q1);_q1.y=-_q1.y;q.multiply(_q1)}}
  mixin(dt){if(!window.NOTW)this.untwist();this.mix_(dt);for(const[h,,c,k]of HALF){const b=this.b[h];const q=this.b[c].quaternion;_hQ[0]=q.x;_hQ[1]=q.y;_hQ[2]=q.z;_hQ[3]=q.w;halfQ(_hQ,0,_hL,BONES[h],k);b.quaternion.set(_hL[0],_hL[1],_hL[2],_hL[3]);b.position.set(_hL[4],_hL[5],_hL[6])}}
  mix_(dt){const L=this.L_;if(!L)return;const x=this.bt+=dt/this.bT;if(x>=1){this.L_=null;return}const w=(1-x)*(1-x)*(1+x);for(let i=0;i<18;i++){const b=this.b[i];/* 넘어가는 동안 도는 쪽을 바꾸지 않는다 */const q=b.quaternion,j=i*7,k=i*4,P_=this.pq,on=P_[k]||P_[k+1]||P_[k+2]||P_[k+3];let d=on?q.x*P_[k]+q.y*P_[k+1]+q.z*P_[k+2]+q.w*P_[k+3]:q.x*L[j]+q.y*L[j+1]+q.z*L[j+2]+q.w*L[j+3];const g=d<0?-1:1,x_=q.x*g,y_=q.y*g,z_=q.z*g,w_=q.w*g;P_[k]=x_;P_[k+1]=y_;P_[k+2]=z_;P_[k+3]=w_;d=clamp(x_*L[j]+y_*L[j+1]+z_*L[j+2]+w_*L[j+3],-1,1);const th=Math.acos(d),sn=Math.sin(th);if(sn>1e-3){const a=Math.sin((1-w)*th)/sn,c=Math.sin(w*th)/sn;q.set(x_*a+L[j]*c,y_*a+L[j+1]*c,z_*a+L[j+2]*c,w_*a+L[j+3]*c).normalize()}b.position.lerp(_t1.fromArray(L,i*7+4),w)}}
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
