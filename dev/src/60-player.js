/* ───────── 주인공 ───────── */
const IN={mx:0,my:0,lx:0,ly:0,fire:false,fireP:false,ads:false,run:false,jump:false,crouch:false,reload:false,nade:false,melee:false,use:false,useP:false,heal:false,swap:-1,k:{}};
const later=(t,f)=>Lv.tm.push([t,f]);
const P={x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,hp:100,eyeH:1.62,dead:false,shake:0,sup:0,air:false,cr:false,inv:[],cur:0,nade:3,band:3,ads:0,st:'idle',stT:0,stD:1,cd:0,rk:0,ry:0,hurtV:0,bob:0,sway:[0,0],vmk:0,mount:null,use:null,tgt:null,tA:9,shots:0,hitsN:0,
  reset(x,z,yaw,o={}){Object.assign(this,{x,z,y:W.floor(x,z,W.ground(x,z)+.6),vx:0,vy:0,vz:0,yaw,pitch:o.pitch||0,hp:100,dead:false,shake:0,sup:0,air:false,cr:false,ads:0,st:'idle',cd:.2,hurtV:0,mount:null,hidden:false,use:null,lock:null,eyeH:1.62,cold:0,hold:false,spdK:1,mantle:null,tgt:null,noGun:false,tok:null});IN.ads=false;IN.fire=false;IN.crouch=false},
  arm(l,n=3,b){this.inv=l.map(id=>({id,mag:WPN[id].mag,res:WPN[id].res,heat:0}));this.cur=0;this.nade=n;this.band=b??DIFF().bd;this.show()},
  get w(){return this.inv[this.cur]},get W(){return this.mount?.type==='mg'?WPN.mg:WPN[this.w?.id]},
  show(){for(const k in gunCache)gunCache[k].visible=false;const d=this.mount?(this.mount.type==='mg'?WPN.mg:null):this.W;this.gun=null;if(d&&!this.noGun){this.gun=vmGun(d.vm);this.gun.visible=true;if(this.gun.clip)this.gun.clip.visible=false}this.nv=vmGun('gren');this.nv.visible=false;HUD.ammo()},
  give(id,o={}){const i=this.inv.findIndex(w=>w.id===id);if(i>=0){this.inv[i].res=WPN[id].res;this.inv[i].mag=WPN[id].mag;this.cur=i}else{const w={id,mag:WPN[id].mag,res:o.res??WPN[id].res,heat:0};if(this.inv.length>1&&!o.keep)this.inv[1]=w;else this.inv.push(w);this.cur=this.inv.indexOf(w)}this.st='swap';this.stT=0;this.stD=.5;this.show();A.play('bolt',{g:.6,rv:0})},
  take(k){if(k==='ammo'){const w=this.inv.find(w=>w.id!=='zooka'&&w.res<WPN[w.id].res*1.4);if(!w)return false;w.res+=WPN[w.id].mag*2;HUD.note(`${WPN[w.id].n} 탄약 +${WPN[w.id].mag*2}`);A.play('clipin',{g:.5,rv:0});HUD.ammo();return true}if(this.band>=5)return false;this.band++;HUD.note('구급낭 +1');A.play('cloth',{g:.8,rv:0});HUD.hp();return true},
  hurt(d,src,blast){if(this.dead||Lv.cine||OPT.inv||this.god)return;d*=DIFF().dmg;this.hp-=d;this.sinceHit=0;this.hurtV=Math.min(1,this.hurtV+d/38);this.shake=Math.max(this.shake,.12+d*.006);A.play('hurt',{g:.8,rv:0,pri:1});if(src)HUD.dir(src.x,src.z);HUD.hp();if(this.st==='heal'){this.st='idle'}if(this.hp<=0){this.hp=0;this.dead=true;this.dT=0;Lv.fail()}},
  sel(i){if(i===this.cur||!this.inv[i]||this.mount||this.st==='swap')return;this.nx=i;this.st='swap';this.stT=0;this.stD=.55;this.swd=false;IN.ads=false;A.play('cloth',{g:.7,rv:0})},
  startReload(){const w=this.w,d=this.W;if(this.mount||!w||this.st!=='idle'||w.mag>=d.mag||w.res<=0)return;this.st='rel';this.stT=0;this.stD=d.rel;this.rs=0;IN.ads=d.rocket?false:IN.ads},
  look(dt){const s=OPT.sens*(1-this.ads*.42)*(this.mount?.type==='at'?.35:1);let f=1;
    /* 조준 보조: 적 가까이에서 느려지고, 살짝 따라간다 */
    if(OPT.assist&&!this.lock){let b=null,ba=.19;const cp=cam.position,fx=-Math.sin(this.yaw)*Math.cos(this.pitch),fy=Math.sin(this.pitch),fz=-Math.cos(this.yaw)*Math.cos(this.pitch);for(const m of men){if(m.side!=='E'||m.dead)continue;const dx=m.x-cp.x,dy=m.y+m.h*.68-cp.y,dz=m.z-cp.z,L=hyp(dx,dy,dz);if(L>95||L<1)continue;const c=(dx*fx+dy*fy+dz*fz)/L;if(c<.97)continue;const a=Math.acos(Math.min(1,c));if(a*(1+L*.01)<ba){ba=a*(1+L*.01);b=m;this.tL=L}}
      if((this.losT=(this.losT||0)-dt)<0||b!==this.cand){this.losT=.12;this.cand=b;this.candOk=b?W.los(cp,_w1.set(b.x,b.y+b.h*.7,b.z)):false}this.tgt=this.candOk?b:null;this.tA=b?Math.acos(clamp(((b.x-cp.x)*fx+(b.y+b.h*.68-cp.y)*fy+(b.z-cp.z)*fz)/this.tL,-1,1)):9;
      if(this.tgt){const sz=Math.max(.018,.55/this.tL);f=lerp(.5,1,smooth(sz,sz*3.4,this.tA));const T_=this.tgt,wy=Math.atan2(-(T_.x-cp.x),-(T_.z-cp.z)),wp=Math.atan2(T_.y+T_.h*.7-cp.y,hyp(T_.x-cp.x,T_.z-cp.z));if(this.snap>0){this.snap-=dt;if(this.tA<.15){this.yaw+=angd(this.yaw,wy)*Math.min(1,dt*13);this.pitch+=(wp-this.pitch)*Math.min(1,dt*13)}}
        else if(this.tA<sz*2.6&&(hyp(IN.mx,IN.my)>.15||Math.abs(IN.lx)+Math.abs(IN.ly)>.2)){const k=(this.ads>.5?3.1:2)*dt;this.yaw+=angd(this.yaw,wy)*k;this.pitch+=(wp-this.pitch)*k*.8}}}else{this.tgt=null}
    this.yaw-=IN.lx*.0052*s*f;this.pitch=clamp(this.pitch-IN.ly*.0046*s*f,-1.35,1.35);this.sway[0]=damp(this.sway[0],clamp(IN.lx*.0012,-.05,.05),9,dt);this.sway[1]=damp(this.sway[1],clamp(IN.ly*.0012,-.04,.04),9,dt);
    const M_=this.mount;if(M_){this.yaw=M_.yaw+clamp(angd(M_.yaw,this.yaw),-M_.lim,M_.lim);this.pitch=clamp(this.pitch,M_.p0??-.4,M_.p1??.35)}if(this.lock?.lim){this.yaw=this.lock.yaw+clamp(angd(this.lock.yaw,this.yaw),-this.lock.lim,this.lock.lim)}IN.lx=IN.ly=0},
  update(dt){this.cd-=dt;this.hurtV=damp(this.hurtV,this.hp<30&&!this.dead?.28+.07*Math.sin(U.uTime.value*5):0,this.hurtV>.3?1.7:3,dt);this.sup=Math.max(0,this.sup-dt*.5);this.shake=Math.max(0,this.shake-dt*1.9);
    if(this.dead){this.dT+=dt;this.eyeH=damp(this.eyeH,.32,5,dt);this.vx=this.vz=0;this.camera(dt);return}
    if(!Lv.cine||this.lock?.look)this.look(dt);else IN.lx=IN.ly=0;
    this.sinceHit=(this.sinceHit||0)+dt;if(this.hp<35&&this.sinceHit>4.5){this.hp=Math.min(35,this.hp+dt*5);HUD.hp()}if(this.hp<30&&(this.hbT=(this.hbT||0)-dt)<0){this.hbT=1;A.play('heart',{g:.7,rv:0,v:0})}
    /* 이동 */
    let mx=IN.mx,my=IN.my,ml=hyp(mx,my);if(ml>1){mx/=ml;my/=ml;ml=1}if(Lv.cine||this.lock||this.mount){mx=my=ml=0}
    if(IN.crouch){IN.crouch=false;if(!this.mount&&!this.lock){this.cr=!this.cr;A.play('cloth',{g:.5,rv:0})}}
    const run=this.run=(IN.run||(this.tRun&&my>.8))&&my>.4&&!this.ads&&!this.hold&&ml>.7&&this.st!=='heal'&&!this.cr;if(IN.run&&my>.4&&this.cr)this.cr=false;
    if(run&&this.st==='rel'&&!TOUCH){/* 달리면서도 장전은 계속 */}
    const sp=(run?6:this.cr?2:3.9)*(1-this.ads*.42)*(this.st==='heal'?.6:1)*(this.spdK||1)*(1-(this.cold||0)*.25)*(this.W?.rocket?.88:1),s=Math.sin(this.yaw),c=Math.cos(this.yaw);
    const wx=(mx*c-my*s)*sp,wz=(-mx*s-my*c)*sp;const k=this.air?2.5:12;this.vx=damp(this.vx,wx,k,dt);this.vz=damp(this.vz,wz,k,dt);
    if(this.lock){const L=this.lock;if(L.at){const q=L.at();this.x=q[0];this.y=q[1];this.z=q[2];if(q[3]!==undefined)this.yaw+=angd(this.lyaw??q[3],q[3]);this.lyaw=q[3]}this.vy=0;this.air=false}
    else if(this.mount){const M_=this.mount;this.x=damp(this.x,M_.x,12,dt);this.z=damp(this.z,M_.z,12,dt);this.y=damp(this.y,M_.y??W.floor(M_.x,M_.z,this.y+.5),12,dt)}
    else if(this.mantle){const m=this.mantle;m.t+=dt/.42;const e=smooth(0,1,m.t);this.x=lerp(m.a[0],m.b[0],Math.max(0,e*1.5-.5));this.z=lerp(m.a[2],m.b[2],Math.max(0,e*1.5-.5));this.y=lerp(m.a[1],m.b[1],Math.min(1,e*1.45));if(m.t>=1){this.mantle=null;this.vy=0}}
    else{const n=W.slope(this.x,this.z,_n),v=hyp(this.vx,this.vz);let q=1;if(!this.air&&v>.1){const up=-(n.x*this.vx+n.z*this.vz)/Math.max(.25,n.y);q=1/(1+Math.max(0,up/v)*.55)}
      const st=v*q*dt,N=Math.max(1,Math.ceil(st/.22));let hit=null;for(let i=0;i<N;i++){const p=_w1.set(this.x+this.vx*q*dt/N,0,this.z+this.vz*q*dt/N);hit=W.push(p,.32,this.y,this.cr?1.15:1.72,.52)||hit;this.x=p.x;this.z=p.z}
      const B=Lv.bounds;if(B){this.x=clamp(this.x,B[0],B[1]);this.z=clamp(this.z,B[2],B[3])}
      /* 낮은 담과 모래주머니는 넘어간다 */
      if(IN.jump||(hit&&my>.75&&run)){const g=hit&&hit.y1-this.y;if(hit&&g>.5&&g<1.55&&!hit.veh){const fx=-s,fz=-c,tx=this.x+fx*1.05,tz=this.z+fz*1.05,ty=W.floor(tx,tz,hit.y1+.1);this.mantle={t:0,a:[this.x,this.y,this.z],b:[tx,Math.max(ty,this.y-.6),tz]};if(hit.y1>ty+.2)this.mantle.b[1]=hit.y1;A.play('cloth',{g:.8,rv:0});this.vmk=.35}else if(IN.jump&&!this.air){if(this.cr)this.cr=false;else{this.vy=4.5;this.air=true}}}
      const f=W.floor(this.x,this.z,this.y);if(this.air){this.vy-=13*dt;this.y+=this.vy*dt;if(this.y<=f&&this.vy<0){this.y=f;this.air=false;this.vmk=clamp(-this.vy*.05,.05,.4);A.play(W.stepSnd||'step',{g:.7,rv:0});if(this.vy<-9.5)this.hurt((-this.vy-9.5)*9)}}else if(f<this.y-.75){this.air=true;this.vy=0}else{const d=f-this.y;this.y=f;this.dy=(this.dy||0)+d}}
    IN.jump=false;this.dy=damp(this.dy||0,0,12,dt);
    const v=hyp(this.vx,this.vz);if(!this.air&&v>.6){const o=this.bob;this.bob+=dt*(run?2.55:this.cr?1.35:1.95)*Math.min(1,v/2.4);if(Math.floor(o*2)!==Math.floor(this.bob*2))A.play(W.stepSnd||'step',{g:run?.62:this.cr?.16:.38,rv:.06,v:.18})}
    const eh=this.mount?this.mount.eh||1.35:this.lock?.eh||(this.cr?1.06:1.62);this.eyeH=damp(this.eyeH,eh,10,dt);
    this.weapon(dt);this.camera(dt)},
  camera(dt){const v=clamp(hyp(this.vx,this.vz)/6),b=this.bob*TAU,sh=this.shake*this.shake,t=U.uTime.value;const j=(a)=>(Math.sin(t*47+a)+Math.sin(t*71+a*2.3))*.5*sh;
    if(Lv.camF){Lv.camF(cam,dt);cam.position.x+=j(1)*.1;cam.position.y+=j(2)*.1}else{cam.position.set(this.x+Math.cos(this.yaw)*Math.sin(b)*.03*v+j(1)*.12,this.y+this.eyeH-(this.dy||0)+Math.abs(Math.sin(b))*.055*v*(1-this.ads*.8)+j(2)*.12-this.vmk*.14,this.z-Math.sin(this.yaw)*Math.sin(b)*.03*v+j(3)*.1);
      cam.rotation.set(clamp(this.pitch+this.rk+j(4)*.03,-1.5,1.5),this.yaw+this.ry+j(5)*.03,Math.sin(b)*.006*v+j(6)*.05+(this.dead?Math.min(.9,this.dT*1.5):0)+(this.lock?.roll?.()||0))}
    this.rk=damp(this.rk,0,this.W?.auto?7:9,dt);this.ry=damp(this.ry,0,8,dt);this.vmk=damp(this.vmk,0,9,dt);
    const d=this.W,z=Lv.camF?Lv.fov||60:lerp(run_fov(this,dt),d&&d.zoom||50,this.mount?.type==='at'?this.ads*.6:this.ads);if(Math.abs(cam.fov-z)>.01){cam.fov=z;cam.updateProjectionMatrix()}},
  /* ── 무기 ── */
  weapon(dt){const w=this.w,d=this.W,g=this.gun;if(this.mount?.type==='at'){this.atgun(dt);return}if(!d||this.noGun){vmRoot.visible=false;IN.fireP=false;return}if(!g){this.show();vmRoot.visible=false;return}
    const M_=this.mount;if(IN.ads&&!this.wasAds&&(this.st==='idle'||this.st==='rel')){this.snap=OPT.assist?.2:0;A.play('cloth',{g:.35,rv:0})}this.wasAds=IN.ads;
    const canAds=IN.ads&&(this.st==='idle'||M_)&&!this.run&&!Lv.cine&&!this.mantle;this.ads=damp(this.ads,canAds?1:0,canAds?14:16,dt);if(this.ads<.003)this.ads=0;
    if(w){w.heat=Math.max(0,w.heat-dt*.1)}
    if(M_){M_.heat=Math.max(0,(M_.heat||0)-dt*(M_.over?.36:.13));if(M_.over&&M_.heat<.08)M_.over=false}
    /* 방아쇠 */
    let trig=IN.fire,press=IN.fireP;IN.fireP=false;
    if(OPT.auto&&this.tgt&&!trig&&(this.st==='idle'||M_)&&!Lv.cine&&!this.run){const sz=Math.max(.012,.3/this.tL)*(this.ads>.6?1:1.25);if(this.tA<sz&&this.tL<(this.ads>.5?95:38)&&!d.rocket){this.aT=(this.aT||0)+dt;if(this.aT>.09)trig=true}else this.aT=0}else this.aT=0;
    if(Lv.cine||this.hold||this.run&&!trig||this.mantle)trig=press=false;
    if((trig||press)&&this.st==='idle'&&this.cd<=0){if(M_){if(!M_.over)this.shoot(d,M_)}else if(w.mag<=0){if(press||trig){if(w.res>0)this.startReload();else if(press){A.play('dry',{g:.6,rv:0});this.cd=.3;const o=this.inv.findIndex(q=>q.mag+q.res>0);if(o>=0&&o!==this.cur)this.sel(o)}}}else if(d.auto||press||trig)this.shoot(d,w)}
    if(IN.reload){IN.reload=false;this.startReload()}
    if(IN.nade){IN.nade=false;if(this.nade>0&&this.st==='idle'&&!M_&&!Lv.cine&&!this.hold){this.st='nade';this.stT=0;this.stD=.95;this.rs=0;IN.ads=false;A.play('pin',{g:.7,rv:0})}}
    if(IN.melee){IN.melee=false;if(this.st==='idle'&&!M_&&!Lv.cine&&!this.hold){this.st='melee';this.stT=0;this.stD=.62;this.rs=0;A.play('cloth',{g:1,rv:0,r:1.3})}}
    if(IN.heal){IN.heal=false;if(this.band>0&&this.hp<96&&this.st==='idle'&&!Lv.cine){this.st='heal';this.stT=0;this.stD=1.7;this.rs=0;IN.ads=false;A.play('cloth',{g:1,rv:0})}}
    if(IN.swap>=0){this.sel(IN.swap%this.inv.length);IN.swap=-1}
    /* 동작 진행 */
    let tx=0,ty=0,tz=0,rx=0,ry=0,rz=0;const hl=g.handL,hr=g.handR;if(hl){hl.position.set(0,0,0);hl.rotation.set(0,0,0)}if(hr){hr.position.set(0,0,0);hr.visible=true}if(g.mag){g.mag.position.set(0,0,0);g.mag.visible=!(d.rocket&&w.mag<1&&this.st!=='rel')&&!(d.rocket&&this.st!=='rel')}if(g.clip)g.clip.visible=false;this.nv.visible=false;let bolt=0;
    if(this.st!=='idle'){this.stT+=dt/this.stD;const q=this.stT;const ev=(t,f)=>{const i=1<<Math.round(t*20);if(q>=t&&!(this.rs&i)){this.rs|=i;f()}};
      if(this.st==='rel'){const k=smooth(0,.14,q)*(1-smooth(.84,1,q));tx=-.02*k;ty=-.015*k;rx=.2*k;rz=(d.ping?-.3:.34)*k;ry=.16*k;
        if(d.ping){/* 개런드: 8발 클립을 위에서 눌러 넣는다 */bolt=q<.7?1:0;const a=smooth(.08,.32,q),b=smooth(.36,.58,q),e=smooth(.66,.86,q);if(hl){hl.position.set(lerp(lerp(0,-.06,a),.012,b)*(1-e),lerp(lerp(0,-.26,a),.122,b)*(1-e),lerp(lerp(0,.12,a),.21,b)*(1-e));hl.rotation.z=-.5*b*(1-e)}if(g.clip){g.clip.visible=q>.3&&q<.62;g.clip.position.set(lerp(-.05,0,b),lerp(-.2,.012-.045*smooth(.56,.62,q),b),lerp(.1,0,b))}ev(.45,()=>A.play('clipin',{g:.8,rv:.05}));ev(.7,()=>{A.play('bolt',{g:.9,rv:.05,r:1.1});this.vmk=.18});}
        else if(d.rocket){const a=smooth(.1,.35,q),b=smooth(.4,.72,q),e=smooth(.78,.95,q);tz=.04*k;ry=-.35*k;rz=0;if(g.mag){g.mag.visible=q>.3&&q<.78;g.mag.position.set(lerp(-.2,0,b),lerp(-.3,0,b),lerp(.5,-.25*smooth(.6,.78,q),b))}if(hl)hl.position.set(lerp(0,-.12,a)*(1-e),lerp(0,-.2,a)*(1-e),lerp(0,.5,a)*(1-e));ev(.55,()=>A.play('magin',{g:.9,rv:.05}));ev(.75,()=>A.play('bolt',{g:.8,rv:.05}))}
        else{const a=smooth(.1,.24,q),b=smooth(.26,.4,q),e=smooth(.42,.6,q),f=smooth(.74,.92,q);const my_=q<.4?b:1-e;if(g.mag){g.mag.position.y=-.26*my_;g.mag.position.x=-.05*my_;g.mag.visible=true}if(hl)hl.position.set((-.004-.05*my_)*a*(1-f),(-.09-.24*my_)*a*(1-f),lerp(0,.2,a)*(1-f));ev(.22,()=>A.play('magout',{g:.8,rv:.05}));ev(.6,()=>A.play('magin',{g:.9,rv:.05}));ev(.85,()=>{A.play('bolt',{g:.8,rv:.05});this.vmk=.1});bolt=q>.8&&q<.86?1:0}
        if(q>=1){const n=Math.min(d.mag-(d.ping?0:w.mag),w.res+(d.ping?w.mag:0));if(d.ping){w.res+=w.mag;w.mag=0}w.mag+=n;w.res-=n;this.st='idle';HUD.ammo()}}
      else if(this.st==='swap'){const k=q<.5?smooth(0,.5,q):1-smooth(.5,1,q);ty=-.34*k;rx=-.7*k;if(q>.5&&this.nx!==undefined&&!this.swd){this.swd=true;this.cur=this.nx;this.nx=undefined;this.show();A.play('bolt',{g:.4,rv:0,r:1.2});this.st='swap'}if(q>=1)this.st='idle'}
      else if(this.st==='nade'){const k=smooth(0,.15,q)*(1-smooth(.72,1,q));tx=-.12*k;ty=-.17*k;rz=.35*k;ry=.3*k;if(hr)hr.visible=q>.85;const a=smooth(.05,.4,q),b=smooth(.5,.7,q);this.nv.visible=q<.74;this.nv.position.set(lerp(.26,.2,a)-b*.14,lerp(-.42,-.075,a)+.14*b,lerp(-.42,-.4,a)-.4*b+.06*a*(1-b));this.nv.rotation.set(lerp(.4,.9,a)-2*b,.2,0);if(this.nv.ring)this.nv.ring.visible=q<.3;if(this.nv.g)this.nv.g.visible=true;ev(.6,()=>{this.nade--;HUD.ammo();const o=cam.position.clone(),v=new V3(-Math.sin(this.yaw)*Math.cos(this.pitch+.16),Math.sin(this.pitch+.16),-Math.cos(this.yaw)*Math.cos(this.pitch+.16)).multiplyScalar(16.5);v.x+=this.vx*.5;v.z+=this.vz*.5;throwNade(o.addScaledVector(v,.03),0,0,'A',v);nades.at(-1).pl=1;A.play('cloth',{g:1.2,rv:0,r:1.4});Lv.on('nade')});if(q>=1)this.st='idle'}
      else if(this.st==='melee'){const a=smooth(0,.22,q),b=smooth(.22,.4,q),e=smooth(.5,1,q);const k=b*(1-e);if(d.melee){tz=.1*a*(1-b)-.34*k;ty=.05*a*(1-e);tx=-.06*a*(1-e);rx=.04*k;ry=.12*a*(1-e)}else{tz=-.16*k;tx=-.12*k;ry=1*a*(1-e);rz=-.5*a*(1-e);ty=.04*a*(1-e)}
        ev(.35,()=>{let b_=null,bd=2.6;for(const m of men){if(m.side!=='E'||m.dead)continue;const dx=m.x-this.x,dz=m.z-this.z,D=hyp(dx,dz);if(D<bd&&Math.abs(m.y-this.y)<1.5&&(-dx*Math.sin(this.yaw)-dz*Math.cos(this.yaw))/Math.max(D,.1)>.6){bd=D;b_=m}}if(b_){const D=_dv.set(b_.x-this.x,0,b_.z-this.z).normalize();FX.blood(new V3(b_.x-D.x*.2,b_.y+1.2,b_.z-D.z*.2),D);b_.hurt(140,D,P,false);HUD.hit(false);A.play('flesh',{g:1.2,rv:0});this.shake=Math.max(this.shake,.3);Lv.on('melee')}});if(q>=1)this.st='idle'}
      else if(this.st==='heal'){const k=smooth(0,.15,q)*(1-smooth(.85,1,q));ty=-.2*k;rx=-.5*k;rz=.2*k;if(hl)hl.position.set(.08*k+Math.sin(q*22)*.02*k,.12*k,.12*k+Math.cos(q*22)*.02*k);ev(.3,()=>A.play('cloth',{g:1,rv:0}));ev(.6,()=>A.play('cloth',{g:1,rv:0,r:.8}));if(q>=1){this.hp=Math.min(100,this.hp+65);this.band--;this.st='idle';HUD.hp();Lv.on('heal')}}}
    if(!this.mount&&w&&w.mag===0&&w.res>0&&this.st==='idle'&&this.cd<-.12)this.startReload();
    /* 총 위치: 허리 → 가늠자 */
    const m=g.meta||g.userData.meta||g,H=m.hip,a=smooth(0,1,this.ads),v=clamp(hyp(this.vx,this.vz)/4),b=this.bob*TAU,t=U.uTime.value,rn=this.rnA=damp(this.rnA||0,this.run&&this.st==='idle'&&this.cd<0?1:0,9,dt),i1=1-a;this.kb=damp(this.kb||0,0,13,dt);this.kr=damp(this.kr||0,0,11,dt);
    const br=(1-v)*(1+this.sup*1.6+(this.cold||0)*2.4),sx=Math.sin(t*1.25)*.0016*br+Math.sin(t*.7)*.001*br,sy=Math.sin(t*1.7+1)*.0014*br;
    let x=lerp(H[0],-(m.sx||0),a)+Math.sin(b)*.009*v*(i1*.85+.15)+sx*(.4+i1),y=lerp(H[1],-m.sy,a)-Math.abs(Math.cos(b))*.011*v*(i1*.85+.15)+sy*(.4+i1)-this.vmk*.1,z=lerp(H[2],m.gz,a)+this.kb*(.55+.45*i1);
    const fit=lerp(1,clamp(1.05-(cam.aspect-1.6)*.12,.8,1.05),i1);x*=fit;
    g.position.set(x+tx-.1*rn-this.sway[0]*.55*i1,y+ty-.035*rn+this.sway[1]*.5*i1+(this.cr?.006:0)*i1,z+tz+.03*rn);
    g.rotation.set(rx+this.kr*(.4+.6*i1)-.28*rn-this.sway[1]*.8*(i1*.8+.2),ry+.6*rn-this.sway[0]*1.4*(i1*.8+.2)+.035*i1,rz+.12*rn+Math.sin(b)*.014*v*i1-.02*i1-this.sway[0]*1.2*i1,'YXZ');
    this.boltT=Math.max(0,(this.boltT||0)-dt);if(g.bolt)g.bolt.position.z=(bolt||(d.ping&&w&&w.mag===0&&!M_)?1:clamp(this.boltT/.05))*.07;if(g.belt)g.belt.position.x=Math.sin(t*50)*.002*(this.boltT>0?1:0);
    vmCam.fov=lerp(52,d.rocket?36:M_?44:38,a);vmCam.updateProjectionMatrix();vmFlash.intensity=this.fl>0?(this.fl-=dt,M_?.9:2.6):0;
    vmRoot.visible=!Lv.camF&&!(Lv.cine&&Lv.noVm)&&!this.dead&&!this.lock?.noVm;
    /* 그늘에 들어가면 총도 어두워진다 */if((this.shT=(this.shT||0)-dt)<0){this.shT=.25;const q=W.ray(cam.position,sunDir.y>.03?sunDir:_dv.set(0,1,0),60);this.lit=q.t>=59?1:.12}vmSun.intensity=damp(vmSun.intensity,sun.intensity*(this.lit??1),6,dt)},
  shoot(d,w){this.cd=60/d.rpm*(d.auto?1:TOUCH?1.12:1);this.shots++;if(!this.mount)w.mag--;if(d.heat&&this.mount){w.heat=(w.heat||0)+.0125;if(w.heat>=1){w.over=true;HUD.note('총열 과열');A.play('ric',{g:.3,r:.5})}}
    const mv=hyp(this.vx,this.vz)/4,sp=lerp(d.spr*(1+mv*.9+(this.air?1:0))*(this.cr?.7:1),d.ads*(1+mv*.6),this.ads)*(1+this.sup*.5),o=cam.position.clone();const pt=cam.rotation.x,yw=cam.rotation.y;
    _dv.set(-Math.sin(yw)*Math.cos(pt),Math.sin(pt),-Math.cos(yw)*Math.cos(pt));const rgt=_w1.set(Math.cos(yw),0,-Math.sin(yw)),up=_w2.crossVectors(rgt,_dv);const D=_dv.clone().addScaledVector(rgt,gauss()*sp).addScaledVector(up,gauss()*sp).normalize();
    /* 총구 위치(세계 좌표) */const m=this.gun.meta||this.gun,L=lerp(1,.9,this.ads),mz=o.clone().addScaledVector(D,L).addScaledVector(rgt,lerp(.1,.0,this.ads)).addScaledVector(up,lerp(-.1,-.045,this.ads));
    const jam=this.cold>.75&&Math.random()<.14&&!this.mount;
    if(jam){A.play('dry',{g:.9,rv:0});this.cd=.7;w.mag++;HUD.note('총이 얼었다 — 불 곁으로');return}
    if(d.rocket){fireRocket(mz,D,P,1);FX.smoke(o.clone().addScaledVector(D,-1.2),9,1.8,[.75,.74,.7],{sp:3,life:1.6,a:.5});A.play('cannon',{g:1,r:1.35,rv:.4,pri:1})}
    else{P.assistPad=OPT.assist?.05:.012;hitscan(o,D,d.dmg,P,Math.random()<(d.auto?.4:.55));A.play(d.snd,{g:1,rv:.4,pri:1});if(d.ping&&w.mag===0)A.play('ping',{g:.55,rv:.12,delay:.04,v:.02,pri:1})}
    FX.muzzle(mz,D,d.rocket?2:this.ads>.6?.5:.75);flash(mz,d.rocket?26:9,0xffb765,.055,17);this.fl=.045;this.boltT=.05;
    /* 탄피 */if(!d.rocket){const e=o.clone().addScaledVector(rgt,.2).addScaledVector(_dv.copy(D),.42);const l=amb();GLO.put({x:e.x,y:e.y-.1,z:e.z,vx:rgt.x*2.4+R(-.5,.5)+this.vx,vy:1.9+R(.8),vz:rgt.z*2.4+R(-.5,.5)+this.vz,life:.6,s0:.011,s1:.011,c:[1.3*l,.9*l,.35*l],a:1,k:5,grav:9.8,drag:.1,fo:.1})}
    const c=this.cr?.75:1,k=d.kick*c*(1-this.ads*.25);this.rk+=k;this.pitch+=k*.22;this.ry+=(Math.random()-.5)*k*.7;this.kb=Math.min(.09,this.kb+d.vk);this.kr=Math.min(.16,this.kr+d.vk*1.2);this.shake=Math.max(this.shake,d.rocket?.45:.1);HUD.ammo();HUD.spread=1;Lv.on('shot')},
  /* 대전차포 조준 */
  atgun(dt){vmRoot.visible=false;const M_=this.mount,T_=M_.gun;this.ads=damp(this.ads,1,6,dt);M_.t=(M_.t??0)-dt;if(T_){T_.gun.rotation.set(this.pitch,angd(M_.yaw,this.yaw),0,'YXZ');T_.gun.position.z=(M_.kb=damp(M_.kb||0,0,6,dt))}
    const go=(IN.fire||IN.fireP)&&!Lv.cine;IN.fireP=false;if(go&&M_.t<=0){M_.t=2.1;M_.kb=.5;const d=new V3(-Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),-Math.cos(this.yaw)*Math.cos(this.pitch)),o=cam.position.clone().addScaledVector(d,1.6);fireRocket(o,d,P,M_.pow||1,210);rockets.at(-1).sm=false;A.play('cannon',{g:1.25,rv:.6,pri:1});FX.muzzle(o,d,4);FX.smoke(o,12,2.6,[.66,.63,.58],{sp:5,life:1.4,a:.55});flash(o,50,0xffb060,.12,40);this.shake=.75;this.rk+=.03;A.muffle(.5);later(.7,()=>A.play('magin',{g:1,r:.7}));later(1.5,()=>A.play('bolt',{g:1,r:.7}))}
    HUD.at(clamp(1-M_.t/2.1))}
};
const run_fov=(p,dt)=>p.fv=damp(p.fv||68,p.run?73:68,6,dt);

/* ───────── 입력 ───────── */
const pad=$('#pad'),joy=$('#joy'),knob=$('#knob');let jid=null,jx=0,jy=0;const lk=new Map();
const map=e=>document.body.classList.contains('rot')?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
pad.addEventListener('pointerdown',e=>{if(!Lv.play)return;e.preventDefault();if(e.pointerType==='mouse'){if(document.pointerLockElement!==pad){try{const p=pad.requestPointerLock?.();p?.catch?.(()=>{})}catch(_){}}if(e.button===0){IN.fire=IN.fireP=true}if(e.button===2)IN.ads=!IN.ads;lk.set(e.pointerId,[e.clientX,e.clientY,1]);return}
  const[x,y]=map(e);if(x<VIEW.w*.42&&jid===null){jid=e.pointerId;const r=VIEW.h*.17;jx=clamp(x,r*.75,VIEW.w*.4);jy=clamp(y,r*.8,VIEW.h-r*.75);joy.style.left=jx+'px';joy.style.top=jy+'px';joy.classList.add('act');mvJoy(x,y)}else lk.set(e.pointerId,[x,y])});
function mvJoy(x,y){const r=VIEW.h*.125;let dx=(x-jx)/r,dy=(y-jy)/r;const l=hyp(dx,dy);P.tRun=l>1.32&&dy<-.9;if(l>1){/* 끌고 가는 스틱 */if(l>1.55){jx+=dx/l*(l-1.55)*r;jy+=dy/l*(l-1.55)*r;joy.style.left=jx+'px';joy.style.top=jy+'px'}dx/=l;dy/=l}const m=Math.min(1,l),k=m<.12?0:(m-.12)/.88;IN.mx=l?dx/Math.max(.001,Math.min(1,l))*k:0;IN.my=l?-dy/Math.max(.001,Math.min(1,l))*k:0;if(l<=1){IN.mx=dx*k/Math.max(m,.001);IN.my=-dy*k/Math.max(m,.001)}knob.style.transform=`translate(${dx*r*.8}px,${dy*r*.8}px)`;joy.classList.toggle('run',P.tRun)}
addEventListener('pointermove',e=>{if(e.pointerId===jid){const[x,y]=map(e);mvJoy(x,y);return}if(e.pointerType==='mouse'){if(document.pointerLockElement===pad){IN.lx+=e.movementX*.42;IN.ly+=e.movementY*.42}else if(lk.has(e.pointerId)){const q=lk.get(e.pointerId);IN.lx+=(e.clientX-q[0])*.8;IN.ly+=(e.clientY-q[1])*.8;q[0]=e.clientX;q[1]=e.clientY}return}
  const q=lk.get(e.pointerId);if(q){const[x,y]=map(e);let dx=x-q[0],dy=y-q[1];/* 빠르게 밀수록 더 돈다 */const v=hyp(dx,dy),a=1+clamp((v-3)*.05,0,.9);const s=390/Math.max(320,VIEW.h);IN.lx+=dx*a*s*1.06;IN.ly+=dy*a*s;q[0]=x;q[1]=y}},{passive:true});
const up_=e=>{if(e.pointerId===jid){jid=null;IN.mx=IN.my=0;P.tRun=false;joy.classList.remove('act','run');joy.style.left=joy.style.top='';knob.style.transform=''}if(e.pointerType==='mouse'&&e.button===0)IN.fire=false;lk.delete(e.pointerId);if(e.pointerId===fireId){fireId=null;IN.fire=false;$('#bFire').classList.remove('on')}};let fireId=null;
addEventListener('pointerup',up_);addEventListener('pointercancel',up_);addEventListener('contextmenu',e=>e.preventDefault());
const btn=(id,f)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();f(e,b)});return b};
btn('#bFire',(e,b)=>{fireId=e.pointerId;IN.fire=IN.fireP=true;b.classList.add('on');lk.set(e.pointerId,map(e))});btn('#bAds',()=>{IN.ads=!IN.ads});btn('#bRel',()=>IN.reload=true);btn('#bNade',()=>IN.nade=true);btn('#bJump',()=>IN.jump=true);btn('#bCr',()=>IN.crouch=true);btn('#bMel',()=>IN.melee=true);btn('#bHeal',()=>IN.heal=true);btn('#bUse',()=>IN.useP=true);btn('#bSwap',()=>IN.swap=P.cur+1);
addEventListener('keydown',e=>{if(!Lv.play||e.repeat)return;const k=e.code;IN.k[k]=1;if(k==='KeyR')IN.reload=true;else if(k==='KeyG')IN.nade=true;else if(k==='Space'){IN.jump=true;e.preventDefault()}else if(k==='KeyC'||k==='ControlLeft')IN.crouch=true;else if(k==='KeyV')IN.melee=true;else if(k==='KeyF')IN.heal=true;else if(k==='KeyE')IN.useP=true;else if(k==='Digit1')IN.swap=0;else if(k==='Digit2')IN.swap=1;else if(k==='KeyQ')IN.swap=P.cur+1;else if(k==='Escape'||k==='KeyP')UI.pause();key()});
addEventListener('keyup',e=>{delete IN.k[e.code];key()});
function key(){if(jid!==null)return;const k=IN.k;IN.mx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0);IN.my=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0);IN.run=!!(k.ShiftLeft||k.ShiftRight)}
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==pad&&Lv.play&&!TOUCH&&!Lv.over&&P.pl)UI.pause();P.pl=document.pointerLockElement===pad});
