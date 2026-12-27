/* ───────── 군중: 이름 없는 병사와 시민 백여 명 ─────────
   병사의 동작을 미리 구워(뼈 행렬 → 텍스처) 인스턴스로 한꺼번에 그린다.
   가까우면 정밀한 몸, 멀면 가벼운 몸. 총에 맞고, 포탄에 날아가고, 서로 쏜다. */
const CLIP={},VATS={};
/* ── 보이는 자리인가: 화면 안에 있고, 가리는 것이 없고, 안개에 묻히지 않았는가 ── */
const SEE={f:new V3(),o:new V3(),
  /* 까만 화면이거나 아직 시작 전이면 아무 데나 세워도 된다 */off(){return!Lv.play||UI.dk||U.uTime.value-(UI.dT??-9)<.2||Lv.t<.25},
  far(){return Math.min(CR.mx(),1.55/scene.fog.density)},
  in(x,z,m=.14){const cp=cam.position,D=hyp(x-cp.x,z-cp.z);if(D>this.far())return false;if(D<2.5)return true;cam.getWorldDirection(this.f);const v=Math.tan(cam.fov*PI/360),a=Math.atan(v*hyp(1,cam.aspect))+m,y=W.ground(x,z)+1-cp.y,L=hyp(D,y);return((x-cp.x)*this.f.x+y*this.f.y+(z-cp.z)*this.f.z)/L>Math.cos(a)},
  /* 모퉁이에 걸친 자리도 보이는 것으로 친다 */near(x,z){return this.at(x,z)||this.at(x+.9,z)||this.at(x-.9,z)||this.at(x,z+.9)||this.at(x,z-.9)},
  at(x,z,y){if(this.off()||!this.in(x,z))return false;y??=W.stand(x,z);return W.los(cam.position,this.o.set(x,y+1.65,z))||W.los(cam.position,this.o.set(x,y+.8,z))}};
/* 가까운 숨은 자리: 그 자리에서 걸어갈 수 있는 곳을 넓혀 가며 찾는다 */
function hide(x,z,side,R_=34){const w=W.gw,d=W.gd,st=W.hs&&W.hs.length===w*d?W.hs:(W.hs=new Int32Array(w*d)),id=W.hi=(W.hi||0)+1,s=W.free(W.cell(x,z)),Q=[s];st[s]=id;const px=x-P.x,pz=z-P.z,pl=hyp(px,pz)||1,mn=side==='E'?Math.max(16,pl*.85):9;let t=0;
  for(let i=0;i<Q.length&&i<4200&&t<110;i++){const k=Q[i],X=k%w,Y=k/w|0,wx=X+.5-w/2,wz=Y+.5-d/2,D=hyp(wx-P.x,wz-P.z);
    const gp=hyp(wx-x,wz-z)<9?3:4;if(X%gp===0&&Y%gp===0&&W.cost[k]<5&&D>mn&&(side!=='E'||((wx-P.x)*px+(wz-P.z)*pz)/(D*pl)>.25)){t++;if(!SEE.near(wx,wz))return[wx,wz]}
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const A_=X+a,B_=Y+b;if(A_<2||B_<2||A_>=w-2||B_>=d-2)continue;const q=B_*w+A_;if(st[q]===id||!W.cost[q]||hyp(A_+.5-w/2-x,B_+.5-d/2-z)>R_)continue;st[q]=id;Q.push(q)}}
  return null}
/* 숨을 데가 없는 들판: 주인공에게서 멀어지는 쪽으로 안 보일 때까지 물린다 */
function away(x,z){const dx=x-P.x,dz=z-P.z,l=hyp(dx,dz)||1,lx=W.w/2-4,lz=W.d/2-4;let b=[x,z];for(let k=0;k<16;k++){const X=clamp(x+dx/l*k*9,-lx,lx),Z=clamp(z+dz/l*k*9,-lz,lz);if(!W.cost[W.cell(X,Z)])continue;b=[X,Z];if(!SEE.near(X,Z))return[X,Z,1]}return[b[0],b[1],0]}
/* 작전 병사 세우기. 눈앞이면 갑자기 만들지 않고, 이미 보이는 무명 병사가 맡거나 숨은 곳에서 걸어 나온다 */
function put(side,type,x,z,o={}){if(o.y!==undefined)return new Man(side,type,x,z,o);const c=W.clear(x,z);if(SEE.off()||!SEE.near(c[0],c[1]))return new Man(side,type,c[0],c[1],o);let m=null;
  if(side==='E'){const d0=hyp(x-P.x,z-P.z),sp=type.endsWith('m')||type.endsWith('ofc');let b=null,bs=40;for(const u of CR.u){if(u.dead||u.side!=='E'||u.g.god||u.fa<1||u.st==='ride'||sp&&u.type!==type)continue;const q=hyp(u.x-P.x,u.z-P.z);/* 원래 자리보다 가까이서 시작하지 않는다 */if(q<Math.max(17,d0*.92))continue;const s=hyp(u.x-x,u.z-z)+(u.type===type?0:9);if(s<bs){bs=s;b=u}}if(b){m=new Man(side,b.type,b.x,b.z,o);m.y=b.y;m.yaw=b.yaw;m.rig.cr=b.kn?1:0;m.rig.root.position.y=b.y;m.rig.root.rotation.y=b.yaw;{const L=b.now(new Float32Array(NB*7));if(L)m.rig.blend(L,.4)}b.rm=true}}
  if(!m){let s=hide(x,z,side);if(!s)s=away(x,z);m=new Man(side,type,s[0],s[1],o)}
  const D=hyp(m.x-c[0],m.z-c[1]);if(D>1.2){const md=o.mode||'assault';if(md==='idle'||side==='A'&&md==='hold'){m.mode='move';m.goal=[c[0],c[1]];m.after=md}else if(md==='hold')m.home=[c[0],c[1]]}return m}
/* 동작 굽기. 뼈 행렬(그림)은 멀쩡히 이어지는 동작에, 관절 회전(loc)은 자세가 바뀌는 순간을 잇는 데 쓴다 */
const NB=21,VB=BONES.length,VW=VB*3,BP=BONES.map(b=>b[1]);let VH=0;
const _wq=new Float32Array(VB*4),_wp=new Float32Array(VB*3),_hL=new Float32Array(7);
/* 자식 회전의 절반. 굽힘이 클수록 관절 바깥으로 조금 나온다 */
function halfQ(L,a,o,R_,bulge){let x=L[a],y=L[a+1],z=L[a+2],w=L[a+3];if(w<0){x=-x;y=-y;z=-z;w=-w}const s=Math.hypot(x,y,z);w+=1;const l=1/Math.sqrt(x*x+y*y+z*z+w*w);x*=l;y*=l;z*=l;w*=l;const k=bulge*s;o[0]=x;o[1]=y;o[2]=z;o[3]=w;o[4]=R_[2]+k*2*(x*z+w*y);o[5]=R_[3]+k*2*(y*z-w*x);o[6]=R_[4]+k*(1-2*(x*x+y*y));return o}
/* 관절 회전·위치(뼈마다 7) → 뼈 행렬 3줄 */
function packPose(L_,D,o){for(let i=0;i<VB;i++){const H=i>=NB,L=H?halfQ(L_,HALF[i-NB][2]*7,_hL,BONES[i],HALF[i-NB][3]):L_,a=H?0:i*7,q=BP[i],w=i*4,v=i*3;let x=L[a],y=L[a+1],z=L[a+2],s=L[a+3],px=L[a+4],py=L[a+5],pz=L[a+6];
    if(q>=0){const X=_wq[q*4],Y=_wq[q*4+1],Z=_wq[q*4+2],S=_wq[q*4+3],tx=2*(Y*pz-Z*py),ty=2*(Z*px-X*pz),tz=2*(X*py-Y*px);const nx=px+S*tx+Y*tz-Z*ty+_wp[q*3],ny=py+S*ty+Z*tx-X*tz+_wp[q*3+1],nz=pz+S*tz+X*ty-Y*tx+_wp[q*3+2];px=nx;py=ny;pz=nz;const a_=S*x+X*s+Y*z-Z*y,b_=S*y+Y*s+Z*x-X*z,c_=S*z+Z*s+X*y-Y*x;s=S*s-X*x-Y*y-Z*z;x=a_;y=b_;z=c_}
    _wq[w]=x;_wq[w+1]=y;_wq[w+2]=z;_wq[w+3]=s;_wp[v]=px;_wp[v+1]=py;_wp[v+2]=pz;
    const xx=x*x,yy=y*y,zz=z*z,xy=x*y,xz=x*z,yz=y*z,sx=s*x,sy=s*y,sz=s*z,k=o+i*12,R_=BW[i];
    const m0=1-2*(yy+zz),m1=2*(xy-sz),m2=2*(xz+sy),m3=2*(xy+sz),m4=1-2*(xx+zz),m5=2*(yz-sx),m6=2*(xz-sy),m7=2*(yz+sx),m8=1-2*(xx+yy);
    D[k]=m0;D[k+1]=m1;D[k+2]=m2;D[k+3]=px-m0*R_[0]-m1*R_[1]-m2*R_[2];D[k+4]=m3;D[k+5]=m4;D[k+6]=m5;D[k+7]=py-m3*R_[0]-m4*R_[1]-m5*R_[2];D[k+8]=m6;D[k+9]=m7;D[k+10]=m8;D[k+11]=pz-m6*R_[0]-m7*R_[1]-m8*R_[2]}}
/* A(+a자리)와 B(+b자리)를 관절마다 t만큼 섞는다 */
function mixPose(O,A,a,B,b,t){for(let i=0;i<NB*7;i+=7){const d=A[a+i]*B[b+i]+A[a+i+1]*B[b+i+1]+A[a+i+2]*B[b+i+2]+A[a+i+3]*B[b+i+3];let u=1-t,v=t;if(Math.abs(d)<.94){const c=Math.acos(Math.min(1,Math.abs(d))),n=1/Math.sin(c);u=Math.sin(c*(1-t))*n;v=Math.sin(c*t)*n}if(d<0)v=-v;
    const x=A[a+i]*u+B[b+i]*v,y=A[a+i+1]*u+B[b+i+1]*v,z=A[a+i+2]*u+B[b+i+2]*v,w=A[a+i+3]*u+B[b+i+3]*v,l=1/Math.sqrt(x*x+y*y+z*z+w*w);O[i]=x*l;O[i+1]=y*l;O[i+2]=z*l;O[i+3]=w*l;for(let k=4;k<7;k++)O[i+k]=A[a+i+k]*(1-t)+B[b+i+k]*t}return O}
const grabPose=(r,O=new Float32Array(NB*7))=>{r.b.forEach((b,i)=>{if(i>=NB)return;const q=b.quaternion,p=b.position;O.set([q.x,q.y,q.z,q.w,p.x,p.y,p.z],i*7)});return O};
const IDC=['idle','idle1','idle2'];
function bakeVAT(type){const r=new Rig(type),un=TYPES[type].gun==='none',F=[];const snap=()=>F.push(grabPose(r));
  /* lp: 되풀이하는 동작은 끝에 첫 장면을 한 번 더 붙여 이음매를 없앤다 */
  const clip=(n,c,f,lp)=>{CLIP[n]=[F.length,c];for(let i=0;i<c+(lp?1:0);i++){f(i%c);snap()}},warm=s=>{for(let i=0;i<60;i++)r.pose(s,.05)},cyc=(s,c)=>i=>{r.ph=i/c;r.br=0;r.pose(s,1e-6)};
  const st=(vz,cr,aim)=>({vx:0,vz,crouch:cr,aim,pitch:0}),B=r.B;
  /* 가만히 있을 때: 숨 네 번에 고개를 한 번 돌아본다 */const calm=(s,c)=>i=>{const a=i/c*TAU;r.br=a*4/1.6;r.ip=i/c;r.pose(s,1e-6);r.ip=undefined;B.head.rotation.y+=.2*Math.sin(a)+.08*Math.sin(2*a+1)-(.1*Math.sin(r.br*.31+r.mood*9)+.05*Math.sin(r.br*.83+r.mood*4));B.head.rotation.x+=.035*Math.sin(a+2)-.02*Math.sin(r.br*.47+r.mood*5)};
  let s=st(0,0,0);IDC.forEach((n,k)=>{r.iv=[0,1,3][k];r.gk=k;warm(s);clip(n,24,calm(s,24),1)});r.iv=2;r.gk=0;s=st(0,1,0);warm(s);clip('duck',16,calm(s,16),1);
  s=st(4.6,0,0);warm(s);clip('run',24,cyc(s,24),1);s=st(1.5,0,0);warm(s);clip('walk',24,cyc(s,24),1);s=st(3.4,.75,0);warm(s);clip('low',24,cyc(s,24),1);
  for(const[n,c]of[['fire',0],['cfire',1]]){s=st(0,c,1);warm(s);clip(n,8,i=>{r.rec=Math.pow(1-i/7,1.6);r.br=0;r.pose(s,1e-6)})}
  s=st(0,0,0);warm(s);clip('cheer',20,i=>{r.br=0;r.pose(s,1e-6);const k=Math.sin(i/20*TAU);B.hips.position.y+=Math.max(0,k)*.06;for(const[L,q]of[['L',1],['R',-1]]){if(un||q<0){B['ua'+L].rotation.set(-2.75+k*.28,0,q*(.35+k*.12));B['la'+L].rotation.set(-.25-k*.2,0,0)}}B.head.rotation.set(-.2,0,0)},1);
  for(let k=0;k<4;k++){s=st(k===1||k===2?4:0,0,0);r.dKind=0;warm(s);r.die(k);r.L_=null;clip('d'+k,30,i=>r.dead(i/29*1.25,.043))}
  const h=VH=F.length,f=new Float32Array(VW*h*4),loc=new Float32Array(h*NB*7);F.forEach((o,j)=>{loc.set(o,j*NB*7);packPose(o,f,j*VW*4)});const d=new Uint16Array(f.length);for(let i=0;i<f.length;i++)d[i]=THREE.DataUtils.toHalfFloat(f[i]);
  const t=new THREE.DataTexture(d,VW,h,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return{t,loc}}
/* 자세가 바뀌는 사람은 관절마다 이어 셈한 자세를 이 표의 한 줄에 써서 그린다 */
const DYN={R:96,n:0,d:null,t:null,init(){this.d=new Float32Array(VW*this.R*4);const t=this.t=new THREE.DataTexture(this.d,VW,this.R,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true}};
/* aI.x: 0 이상이면 구운 동작의 장면(소수점까지), 음수면 DYN의 줄 */
const CV=()=>`attribute vec4 skinIndex;attribute vec4 skinWeight;attribute vec4 aI;varying float vFd;uniform sampler2D uV;uniform sampler2D uD;
vec4 bt(int i,float f){return f<0.?texelFetch(uD,ivec2(i,int(-f-.5)),0):textureLod(uV,vec2((float(i)+.5)*${(1/VW).toFixed(9)},(f+.5)*${(1/VH).toFixed(9)}),0.);}
mat4 bm(float b,float f){int i=int(b+.5)*3;vec4 a=bt(i,f),c=bt(i+1,f),d=bt(i+2,f);return mat4(vec4(a.x,c.x,d.x,0.),vec4(a.y,c.y,d.y,0.),vec4(a.z,c.z,d.z,0.),vec4(a.w,c.w,d.w,1.));}\n`,CM=`vFd=aI.z;mat4 vM=bm(skinIndex.x,aI.x)*skinWeight.x;if(skinWeight.y>.001)vM+=bm(skinIndex.y,aI.x)*skinWeight.y;if(skinWeight.z>.001)vM+=bm(skinIndex.z,aI.x)*skinWeight.z;if(skinWeight.w>.001)vM+=bm(skinIndex.w,aI.x)*skinWeight.w;\n`;
class CMesh{constructor(type){const V=bakeVAT(type),tex=V.t;this.loc=V.loc;if(!DYN.t)DYN.init();const CV_=CV();this.m=[0,1,2].map(l=>{const cap=[26,100,200][l],g=crowdGeo(type,l+1);const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aI',a);
      const mt=mat('body',{map:T.body,normalMap:T.bodyN,roughness:1,alphaTest:.4},l?{FLATB:1}:{}),o=mt.onBeforeCompile;mt.normalScale.set(1,-1);mt.onBeforeCompile=s=>{o(s);s.uniforms.uV={value:tex};s.uniforms.uD={value:DYN.t};s.vertexShader=CV_+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nif(uv.x<.1255&&uv.y<.2505){vec2 fo=vec2(mod(aI.w,4.)*.125,floor(aI.w*.25+.01)*.25);vMapUv+=fo;vNormalMapUv+=fo;}').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+CM+'objectNormal=mat3(vM)*objectNormal;\n#ifdef USE_COLOR\nvColor*=uv.x<.5?mix(1.,aI.y,.35):aI.y;if(uv.x>.75&&uv.x<.875&&uv.y>.5&&uv.y<.625&&abs(aI.w-10.)<.5)vColor.rgb*=vec3(.34,.24,.21);\n#endif\n').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(vM*vec4(transformed,1.)).xyz;\n');s.fragmentShader='varying float vFd;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vFd<.995&&fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=vFd)discard;')};mt.customProgramCacheKey=()=>'crowd'+(l?1:0);
      const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dm.onBeforeCompile=s=>{s.uniforms.uV={value:tex};s.uniforms.uD={value:DYN.t};s.vertexShader=CV_+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+CM+'transformed=(vM*vec4(transformed,1.)).xyz;\n')};dm.customProgramCacheKey=()=>'crowdD';
      const I=new THREE.InstancedMesh(g,mt,cap);I.instanceMatrix.setUsage(THREE.DynamicDrawUsage);I.customDepthMaterial=dm;I.frustumCulled=false;I.castShadow=true;I.receiveShadow=true;I.count=0;I.cap=cap;I.ai=a;return I});for(const l of[0,1]){const f=this.m[l+1].geometry,g=new THREE.BufferGeometry();for(const k in f.attributes)if(k!=='aI')g.setAttribute(k,f.attributes[k]);g.setIndex(f.index);g.setAttribute('aI',this.m[l].ai);this.m[l].sg=g}}}
const cmesh=t=>VATS[t]||(VATS[t]=new CMesh(t));

/* 구운 걸음마다 한 바퀴의 길이 */const STR={walk:gait(1.5).S,low:gait(3.4,.75).S,run:gait(4.6).S};
const LOCO={run:1,walk:1,low:1},_np=new Float32Array(NB*7),_nq=new Float32Array(NB*7);
/* 한 사람 */
class Extra{constructor(g,x,z){this.g=g;this.side=g.side;this.type=pick(g.types);this.x=x;this.z=z;this.y=W.stand(x,z);this.hp=70;this.yaw=g.yaw??(g.side==='E'?0:PI);this.dead=false;this.st='run';this.t=R(.5,2);this.f=Math.random();this.fi=Math.random();this.bt=1;this.bT=.3;this.ac=1;this.gv=0;this.tint=R(.82,1.14);this.fc=pick(TYPES[this.type].faces);this.sp=(g.speed||4.3)*R(.86,1.12);this.wi=0;this.off=R(-1,1);this.w=AIW[TYPES[this.type].gun];this.ex=true;this.vx=0;this.vz=0;this.goal=g.goal?g.goal(this):null;this.cut=false;this.fa=1;this.ct=R(.3);this.x0=x;this.z0=z;this.ph=R(9);this.sc=(g.sc?typeof g.sc==='function'?g.sc():g.sc:1)*R(.96,1.05)*(TYPES[this.type].sc||1);this.pa=typeof g.path==='function'?g.path(this):g.path;if(g.style==='hold'||g.style==='stand'||g.style==='cheer')this.st=g.style}
  get h(){return this.cr?1.2:1.7}
  /* 지금 보이는 자세를 그대로 떠 둔다 */
  now(O){const V=VATS[this.type];if(!V)return null;const f=this.fr||0,i=f|0,q=NB*7;mixPose(O,V.loc,i*q,V.loc,Math.min(VH-1,i+1)*q,f-i);if(this.bt<1&&this.L_)mixPose(O,O,0,this.L_,0,this.wb());return O}
  wb(){const x=this.bt;return(1-x)*(1-x)*(1+x)}
  /* 동작 고르기: 바뀌면 보이던 자세에서 T초에 걸쳐 넘어간다 */
  to(n){const o=this.cn;if(n===o)return;if(o&&this.seen){const L=this.now(_np);if(L){(this.L_||(this.L_=new Float32Array(NB*7))).set(L);this.bt=0;const lo=c=>c==='cfire'||c==='duck'||c==='low';this.bT=n[0]==='d'&&n!=='duck'?.2:LOCO[n]&&LOCO[o]?.3:lo(n)!==lo(o)?.5:LOCO[n]?.32:.38}}this.cn=n}
  hurt(d,dir,src,head){if(this.dead||this.g.god||this.st==='ride')return;this.hp-=src===P?Math.max(d,45):d;if(this.hp<=0)this.die(dir,src,head)}
  die(dir,src,head,blast){if(this.dead)return;this.dead=true;/* 앉은 채 맞으면 일어서지 않고 그대로 무너진다 */this.dt=(this.cr||this.cn==='low')&&!blast?.34:0;const f=dir?dir.x*Math.sin(this.yaw)+dir.z*Math.cos(this.yaw):-1;this.dk=blast?3:this.st==='run'?(Math.random()<.6?1:2):f>0?1:Math.random()<.5?0:2;this.to('d'+this.dk);this.fr=CLIP['d'+this.dk]?.[0]||0;this.fx=(dir?dir.x*1.2:0)*(blast?3:1);this.fz=(dir?dir.z*1.2:0)*(blast?3:1);this.vy=blast?blast*4.4:0;this.g.lost++;if(this.side==='E'){Lv.kills++;if(src===P){Lv.pk++;HUD.kill(head)}}}
  /* 다 쓴 사람: 안 보일 때 없애고, 멀면 흐려지며 사라진다 */
  leave(dt){this.lt=(this.lt||0)+dt;if((this.lk=(this.lk||0)-dt)<0){this.lk=R(.25,.4);this.sn=SEE.at(this.x,this.z,this.y);if(!this.sn){this.cut=true;return}}const D=hyp(this.x-cam.position.x,this.z-cam.position.z);if(D>48||this.lt>(this.dead?50:25)){this.fa-=dt/1.6;if(this.fa<=0)this.cut=true}}
  /* 앞이 막혔으면 길을 찾아 돌아간다 */
  nav(q,dt){if(this.ap){let a=this.ap[this.ai];while(a&&hyp(a[0]-this.x,a[1]-this.z)<.75)a=this.ap[++this.ai];if(!a){this.ap=null;if(hyp(q[0]-this.x,q[1]-this.z)<4.5)this.nr=true}else if(hyp(q[0]-this.aq[0],q[1]-this.aq[1])>5)this.ap=null;else return a}
    if((this.ct-=dt)<0){this.ct=R(.16,.28);const dx=q[0]-this.x,dz=q[1]-this.z,D=hyp(dx,dz)||1,m=Math.min(D,3.4);let bad=this.sk>.45;for(let t=.9;t<=m&&!bad;t+=.8){const c=W.cost[W.cell(this.x+dx/D*t,this.z+dz/D*t)];if(!c||c>7.5)bad=true}if(bad&&CR.pb>0){CR.pb--;this.ap=W.path(this.x,this.z,q[0],q[1],this.sk>.45?6000:2400);this.ai=0;this.aq=[q[0],q[1]];if(this.sk>.45){this.sn_=(this.sn_||0)+1;this.jt=R(.4,.9);this.ja=(this.sn_&1?1:-1)*R(.8,1.3)}this.sk=0;return this.ap[0]||q}}return q}
  way(){const p=this.pa;if(p&&this.wi<p.length){const q=p[this.wi],s=this.g.lane??5;return[q[0]+this.off*s*(q[2]??1),q[1]+this.off*2]}return this.goal}
  update(dt){const g=this.g;if(this.dead){this.dt+=dt;if(this.dt<2){const p=_w1.set(this.x+this.fx*Math.exp(-3*this.dt)*dt,0,this.z+this.fz*Math.exp(-3*this.dt)*dt);W.push(p,.3,this.y,1,.5);this.x=p.x;this.z=p.z;if(this.vy){this.vy-=14*dt;this.y+=this.vy*dt;const f=W.ground(this.x,this.z);if(this.y<f){this.y=f;this.vy=0}}else this.y=damp(this.y,W.floor(this.x,this.z,this.y+.2),9,dt)}if(this.bt<1)this.bt=Math.min(1,this.bt+dt/this.bT);this.fr=CLIP['d'+this.dk][0]+Math.min(29,this.dt/1.25*29);return}
    if(this.st==='ride')return this.ride(dt);this.t-=dt;let n='idle',sp=0;const s=this.st;this.cr=false;
    if(s==='run'){const q0=this.way();if(!q0){this.st='hold';return}if(hyp(q0[0]-this.x,q0[1]-this.z)<(this.end||g.style==='hold'?.6:1.5)||this.nr){this.nr=false;if(this.pa&&this.wi<this.pa.length)this.wi++;else if(g.style==='march'){this.arrive(q0)}else{this.st=this.end||g.end||'hold';this.t=R(1,3)}}
      else{const q=this.nav(q0,dt),dx=q[0]-this.x,dz=q[1]-this.z,D=hyp(dx,dz)||1;let ux=dx/D,uz=dz/D;if(this.jt>0){this.jt-=dt;const a=this.ja;[ux,uz]=[ux*.25-uz*a,uz*.25+ux*a]}const deep=W.wat!==undefined&&this.y<W.wat-.15;this.ac=Math.min(1,this.ac+dt*3.2);sp=this.sp*(deep?.55:1)*(.25+.75*this.ac);const gy_=W.ground(this.x+ux,this.z+uz)-W.ground(this.x,this.z);sp/=1+Math.max(0,gy_)*.7;if(this.px_){ux+=this.px_;uz+=this.pz_}{const a=this.x-P.x,b=this.z-P.z,q=hyp(a,b);if(q<.95&&q>.01){ux+=a/q*(.95-q)*2;uz+=b/q*(.95-q)*2}}const ox=this.x,oz=this.z;W.step(this,ux*sp*dt,uz*sp*dt,.3,dt);const mv=hyp(this.x-ox,this.z-oz);this.vm=damp(this.vm??sp,mv/dt,6,dt);this.gv=mv/dt;this.gx=(this.x-ox)/(mv||1);this.gz=(this.z-oz)/(mv||1);this.sk=mv<sp*dt*.3?(this.sk||0)+dt:Math.max(0,(this.sk||0)-dt*2);this.yaw+=angd(this.yaw,Math.atan2(ux,uz))*Math.min(1,dt*8);n=this.vm<.4?'idle':g.speed<2.2?'walk':g.low?'low':'run'}
      if(this.t<0&&this.w&&g.stop!==0&&g.style!=='march'&&g.style!=='charge'){this.t=R(1.6,4.2)*(g.stop||1);this.st='fire';this.kn=Math.random()<.6;this.aimAt()}}
    else if(s==='fire'||s==='hold'){this.cr=this.kn;if(!this.w||g.quiet)n=this.kn?'duck':'idle';else{if(this.hide>0){this.hide-=dt;n='duck';this.cr=true}else{n=this.kn?'cfire':'fire';if(this.tg){const a=Math.atan2(this.tg.x-this.x,this.tg.z-this.z);this.yaw+=angd(this.yaw,a)*Math.min(1,dt*6)}if((this.ft=(this.ft??R(.3,1.4))-dt)<0)this.shot()}if((this.rt=(this.rt??R(3))-dt)<0){this.rt=R(2,4.5);this.aimAt();if(Math.random()<.4)this.hide=R(.6,1.8)}}
      if(s==='fire'&&this.t<0){this.st='run';this.t=R(1.6,4)}}
    else if(s==='cheer'){n='cheer';if(g.face)this.yaw+=angd(this.yaw,Math.atan2(g.face[0]-this.x,g.face[1]-this.z))*Math.min(1,dt*4)}else if(s==='stand'&&g.face)this.yaw+=angd(this.yaw,Math.atan2(g.face[0]-this.x,g.face[1]-this.z))*Math.min(1,dt*3);
    if(s!=='run'){this.ac=0;if(this.gv>.08){/* 달리던 몸은 한 걸음 미끄러지며 선다 */this.gv*=Math.exp(-8*dt);W.step(this,this.gx*this.gv*dt,this.gz*this.gv*dt,.3,dt)}let a=this.x-P.x,b=this.z-P.z;const q=hyp(a,b),k=q<.7&&q>.01&&!P.mount&&!P.lock?(.7-q)*6*dt/q:0;W.step(this,a*k,b*k,.3,dt)}
    if(n==='idle'&&LOCO[this.cn]&&this.st==='run'&&(this.wt_=(this.wt_||0)+dt)<.25)n=this.cn;else if(n!=='idle')this.wt_=0;this.anim(n,dt,sp);
    /* 전투의 소모: 어디선가 날아온 탄에 쓰러진다 */if(g.attr&&!g.god&&Math.random()<g.attr*dt){const d=new V3(Math.sin(this.yaw),0,Math.cos(this.yaw)).negate();FX.blood(new V3(this.x,this.y+1.2,this.z),d);this.die(d,null,false)}}
  anim(n,dt,sp=0){if(n==='idle')n=IDC[this.iv??(this.iv=Math.random()*3|0)];this.to(n);if(this.bt<1)this.bt=Math.min(1,this.bt+dt/this.bT);const c=CLIP[n];let d=0;
    if(LOCO[n]){d=dt*(n==='walk'?Math.max(.5,this.vm??sp):sp)/STR[n]/((this.sc||1)*(this.wd||1));this.f=(this.f+d)%1;this.fr=c[0]+this.f*c[1]}
    else if(n==='fire'||n==='cfire'){this.rc=Math.max(0,(this.rc||0)-dt*15);this.fr=c[0]+7-this.rc}
    else{d=n==='cheer'?dt*1.17*this.sc:dt/(n==='duck'?7:10);this.fi=(this.fi+d)%1;this.fr=c[0]+this.fi*c[1]}this.df=d}
  /* 줄지어 가던 사람이 끝에 닿았다: 보이면 계속 걷고, 안 보이면 사라진다 */
  arrive(q){if(!SEE.at(this.x,this.z,this.y)){this.cut=true;return}if(this.g.loop){this.pa=null;this.back=!this.back;this.goal=this.back?[this.x0+R(-2,2),this.z0]:this.g.goal(this);return}const lx=W.w/2-4,lz=W.d/2-4,k=hyp(this.x-this.x0,this.z-this.z0)||1,X=clamp(this.x+(this.x-this.x0)/k*22,-lx,lx),Z=clamp(this.z+(this.z-this.z0)/k*22,-lz,lz);this.pa=null;if(hyp(X-this.x,Z-this.z)<6||!W.cost[W.cell(X,Z)]){this.bye=1;this.st='stand';return}this.goal=[X,Z];this.bye=1}
  /* 상륙정에 탄 채로 */
  ride(dt){const b=this.bo.b,n=this.kn?'duck':'idle';this.x=b.position.x+this.bx;this.z=b.position.z+this.bz;this.y=b.position.y-.24;this.yaw=PI+this.off*.4;this.anim(n,dt);if(b.ramp.rotation.x<-1.4&&(this.dl-=dt)<0){this.st='run';this.pa=typeof this.g.path==='function'?this.g.path(this):this.g.path;this.wi=0;this.pa=[[b.position.x+this.bx*.7,b.position.z-8.5,0],...this.pa];this.goal=this.g.goal(this)}}
  aimAt(){const L=this.side==='E'?CR.A:CR.E,g=this.g;let b=null,bs=1e9;for(let i=0;i<7&&L.length;i++){const u=L[Math.random()*L.length|0];if(u.dead||!u.w)continue;const d=hyp(u.x-this.x,u.z-this.z);if(d<bs&&d<130){bs=d;b=u}}
    if(this.side==='E'&&!P.dead&&!P.hidden&&!Lv.cine&&CR.nP<DIFF().ex&&Math.random()<.13){const d=hyp(P.x-this.x,P.z-this.z);if(d<62){b=P;CR.nP++}}else if(this.side==='A'&&Math.random()<.3){const m=men.length&&pick(men);if(m&&m.side==='E'&&!m.dead)b=m}
    this.tg=b||(g.aim?{x:g.aim[0]+R(-30,30),z:g.aim[1]+R(-6,6),y:0,nul:1}:{x:this.x+R(-20,20),z:this.z+(this.side==='E'?50:-50),y:this.y,nul:1})}
  shot(){const w=this.w,T_=this.tg;if(!T_)return;this.bn=(this.bn||0)-1;if(this.bn<=0){this.bn=Math.round(R(...w.b));this.ft=R(...w.gap)*1.2}else this.ft=Math.max(w.cad,.08);this.rc=7;const s=Math.sin(this.yaw),c=Math.cos(this.yaw),o=_xo.set(this.x+s*.85,this.y+(this.kn?1:1.44),this.z+c*.85);const near=CR.n1>0;
    const ty=T_.nul?W.ground(T_.x,T_.z)+1:T_===P?P.y+P.eyeH-.25:T_.y+1;_xd.set(T_.x-o.x,ty-o.y,T_.z-o.z).normalize();const sp=T_===P?.05*DIFF().spr:.045;_xd.x+=gauss()*sp;_xd.y+=gauss()*sp*.6;_xd.z+=gauss()*sp;_xd.normalize();
    const D=hyp(this.x-cam.position.x,this.z-cam.position.z);if(near){CR.n1--;FX.muzzle(o,_xd,1);if(D<90)A.play(w.snd,{p:o,g:.5,ref:11})}
    if(T_===P){hitscan(o,_xd,Math.min(12,w.dmg*.5),this,true);return}if(Math.random()<.4){_xe.copy(o).addScaledVector(_xd,Math.min(120,W.ray(o,_xd,120).t));TR.put(o,_xe,this.side==='E'?[1.6,3.4,1.3]:[4,1.7,.6],.02)}
    if(T_.ex&&!T_.g.god&&Math.random()<(this.side==='E'?.045:.07)*(T_.g.vul??1)){FX.blood(_xe.set(T_.x,T_.y+1.2,T_.z),_xd);T_.hurt(100,_xd.clone(),null,false)}}
}
const _xo=new V3(),_xd=new V3(),_xe=new V3(),_xm=new M4(),_xq=new Q4(),_xs=new V3(),_xp=new V3();
const CR={nP:0,pb:1,u:[],gs:[],A:[],E:[],n1:0,mx:()=>[130,190,270][OPT.q],vis(u,D){const m=this.mx();return u.fa*smooth(m,m*.84,D)},k:()=>[.42,.8,1.15][OPT.q],
  clear(){this.u.length=this.gs.length=this.A.length=this.E.length=0;for(const t in VATS)for(const m of VATS[t].m){m.count=0;m.parent&&m.parent.remove(m)}},
  /* o: side,types,n(동시에 살아 있는 수),at()→[x,z],goal(u)→[x,z],path,lane,style,speed,total,gap,attr,face,god,quiet,fill(처음부터 채움) */
  add(o){const g=Object.assign({lost:0,made:0,t:0,on:true,style:'assault'},o);g.max=Math.max(1,Math.round(o.n*this.k()));g.left=o.total===undefined?1e9:Math.round(o.total*this.k());for(const t of g.types)for(const m of cmesh(t).m)if(!m.parent)scene.add(m);this.gs.push(g);if(g.fill&&SEE.off())for(let i=0;i<g.max&&g.left>0;i++)this.spawn(g);return g},
  /* 장면이 바뀔 때: 앞 장면의 사람들을 새 무리로 이어받는다 */
  set(cont,...L){for(const g of this.gs)g.on=false;if(!cont&&!SEE.off())cont=true;if(!cont){for(const u of this.u)u.cut=true;this.u=[]}else this.gs=this.gs.filter(g=>this.u.some(u=>u.g===g&&!u.dead));return L.map(o=>{const g=this.add({...o,fill:0});if(cont){for(const u of this.u){if(g.made>=g.max)break;if(u.dead||u.g.on||u.bye||u.st==='ride'||u.side!==g.side||!g.types.includes(u.type))continue;u.g=g;u.ap=null;u.end=null;g.made++;g.left--;u.wi=0;u.pa=typeof g.path==='function'?g.path(u):g.path;if(u.pa)while(u.wi<u.pa.length&&(u.side==='A'?u.pa[u.wi][1]>u.z:u.pa[u.wi][1]<u.z))u.wi++;u.goal=g.goal?g.goal(u):null;u.sp=(g.speed||4.3)*R(.86,1.12);if(!u.goal){const p=g.at(g.made);u.goal=W.clear(p[0],p[1]);u.end=g.style==='assault'||g.style==='charge'||g.style==='march'?null:g.style}u.st='run'}}else if(o.fill!==0)for(let i=0;i<g.max&&g.left>0;i++)this.spawn(g);return g})},
  spawn(g){const p=g.at(g.made),c=W.clear(p[0],p[1]);const u=new Extra(g,c[0],c[1]);g.made++;g.left--;this.u.push(u);return u},
  /* 싸움 도중에 채우는 사람: 안 보이는 자리에서만 */
  fresh(g){const nr=Math.max(g.near??26,8);let c=null,b=null;for(let k=0;k<6;k++){const p=g.at(g.made+k),q=W.clear(p[0],p[1]),D=hyp(q[0]-P.x,q[1]-P.z);if(D<nr)continue;if(!SEE.near(q[0],q[1])){c=q;b=null;break}if(!b||D>b[2])b=[q[0],q[1],D]}
    let fa=1;if(!c&&b){g.miss=(g.miss||0)+1;const h=g.miss%2?hide(b[0],b[1],g.side,26):null,a=h||away(b[0],b[1]);if(h||a[2])c=a;else if(hyp(a[0]-P.x,a[1]-P.z)>85){c=a;fa=0}}if(!c)return null;
    const u=new Extra(g,c[0],c[1]);u.fa=fa;if(b){const st=u.st;if(st!=='run'){u.st='run';u.pa=null;u.goal=[b[0],b[1]];u.end=st}}g.made++;g.left--;return u},
  /* 상륙정마다 태운다 */
  board(g,boats,n){for(const f of boats)for(let i=0;i<Math.max(3,Math.round(n*this.k()));i++){const u=this.spawn(g);u.st='ride';u.bo=f;u.bx=[-.95,0,.95][i%3]+R(-.12,.12);u.bz=-3.5+(i/3|0)*1.45+R(-.15,.15);u.dl=.1+(i/3|0)*.5+R(.3);u.ride(0)}return g},
  stop(g){if(g)g.on=false},cut(g){if(g){g.on=false;for(const u of this.u)if(u.g===g)u.cut=true}},all(side,f){for(const u of this.u)if(!u.dead&&(!side||u.side===side))f(u)},
  rout(z){for(const g of this.gs)if(g.side==='E')g.on=false;this.all('E',u=>{u.st='run';if(u.st==='ride')return;u.g={...u.g,style:'march',speed:5,attr:.05};u.pa=null;u.ap=null;u.end=null;u.goal=[u.x+R(-10,10),z];u.sp=R(4.4,5.6)})},
  tick(dt){this.n1=2;this.pb=[1,1,2][OPT.q];const L=this.u;let j=0,np=0;this.A.length=this.E.length=0;let corp=0;
    const fr=this.fr=(this.fr||0)+1;for(let i=0;i<L.length;i++){const u=L[i];/* 겹치지 않게 이웃과 떨어진다 */if(!u.dead&&u.st==='run'&&(i+fr)%3===0){let a=0,b=0;for(let k=1;k<10;k++){const v=L[(i+k)%L.length];if(v===u||v.dead)continue;const dx=u.x-v.x,dz=u.z-v.z,q=dx*dx+dz*dz;if(q<1.4&&q>1e-4){const s=(1.2-Math.sqrt(q))/Math.sqrt(q)*.9;a+=dx*s;b+=dz*s}}u.px_=a;u.pz_=b}
      /* 멀리 있는 사람은 두 번에 한 번만 셈한다 */if(!u.dead&&hyp(u.x-P.x,u.z-P.z)>70){if((i+fr)&1){const x=u.x,y=u.y,z=u.z;u.update(dt*2);u.hx=x-u.x;u.hy=y-u.y;u.hz=z-u.z;u.hf=.5}else u.hf=0}else{u.hf=0;u.update(dt)}if(u.dead?u.dt>9&&(u.dt>26||L.length>[90,160,240][OPT.q]||hyp(u.x-P.x,u.z-P.z)>45):u.bye)u.leave(dt);else if(u.fa<1)u.fa=Math.min(1,u.fa+dt/2);if(u.cut||u.rm)continue;if(!u.dead){(u.side==='A'?this.A:this.E).push(u);if(u.tg===P)np++}L[j++]=u}L.length=j;this.nP=np;
    for(const g of this.gs){if(!g.on||g.left<=0)continue;let n=0;for(const u of L)if(u.g===g&&!u.dead)n++;if(n<g.max&&(g.t-=dt)<0){g.t=(g.gap??.35)*R(.6,1.4);const u=this.fresh(g);if(u)L.push(u);else g.t=Math.max(g.t,.3)}}},
  draw(){const cp=cam.position,nr=[7,10,16][OPT.q],mx=this.mx();cam.getWorldDirection(SEE.f);const fl=hyp(SEE.f.x,SEE.f.z)||1,fx=SEE.f.x/fl,fz=SEE.f.z/fl;
    for(const t in VATS)for(const m of VATS[t].m)m.count=0;DYN.n=0;
    for(const u of this.u){u.seen=false;if(!u.cn)continue;const dx=u.x-cp.x,dz=u.z-cp.z,D=hyp(dx,dz);if(D>mx)continue;if(D>14&&(dx*fx+dz*fz)/D<.25)continue;const V=VATS[u.type].m;let l=D<nr&&V[0].count<V[0].cap?0:D<[26,36,48][OPT.q]&&V[1].count<V[1].cap?1:2;const m=V[l];if(m.count>=m.cap)continue;const i=m.count++;u.seen=D<95;const hf=u.hf||0;
      if(u.dead){const n=W.slope(u.x,u.z,_n),k=smooth(.3,1,u.dt);_xq.setFromUnitVectors(_xs.set(0,1,0),_xp.set(lerp(0,n.x,k),1,lerp(0,n.z,k)).normalize());_xq.multiply(_q1.setFromAxisAngle(_xs.set(0,1,0),u.yaw))}else _xq.setFromAxisAngle(_xs.set(0,1,0),u.yaw);
      _xm.compose(_xp.set(u.x+hf*(u.hx||0),u.y-(u.dead?.03:0)+hf*(u.hy||0),u.z+hf*(u.hz||0)),_xq,_xs.set(u.sc*(u.wd??(u.wd=R(.92,1.03))),u.sc,u.sc*u.wd));_xm.toArray(m.instanceMatrix.array,i*16);let fr=u.fr||0;if(u.bt<1&&u.seen&&DYN.n<DYN.R){const L=u.now(_np);if(L){packPose(L,DYN.d,DYN.n*VW*4);fr=-(++DYN.n)}}else if(hf&&LOCO[u.cn]&&u.df){const c=CLIP[u.cn];fr=c[0]+((u.f-u.df*.5+1)%1)*c[1]}m.ai.array[i*4]=fr;m.ai.array[i*4+1]=u.tint;m.ai.array[i*4+2]=this.vis(u,D);m.ai.array[i*4+3]=u.fc}
    for(const t in VATS)for(const m of VATS[t].m)if(m.parent){m.visible=m.count>0;m.castShadow=m!==VATS[t].m[2]&&(OPT.q>0||m===VATS[t].m[0]);if(m.count){m.instanceMatrix.needsUpdate=true;m.ai.needsUpdate=true}}if(DYN.n)DYN.t.needsUpdate=true}
};
