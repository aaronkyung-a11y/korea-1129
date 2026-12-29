/* ───────── 고리 ───────── */
let last=0;
/* 화면이 느리면 1초 안에 알아채 그림을 한 단계씩 가볍게 하고, 오래 넉넉하면 되돌린다. 전화기가 30장으로 묶어 둔 때는 그림을 망치지 않는다 */
const PACE={acc:0,n:0,slow:0,good:0,up:0,at:-99,w:30,base:0,bt:0,k:0,cap:false,ms:0,
  tier(t){t=clamp(t,0,4);if(t===VIEW.tier)return;const a=VIEW.tier;VIEW.tier=t;store.set('tier',t);if((a>2)!==(t>2))setQuality();else resize()},
  tick(raw,now){if(raw>.2||!Lv.play||Lv.t<1.2){this.acc=this.n=0;return}this.acc+=raw;if(++this.n<24)return;const ms=this.ms=this.acc/this.n*1000;this.acc=this.n=0;if(OPT.fps)$('#fps').textContent=`초당 ${Math.round(1000/ms)}장 · 선명도 ${Math.round(VIEW.scale()*100)}%`;
    if(this.cap){if(ms>39)this.cap=false;return}
    if(ms>21.5){this.good=0;const q=this.base>31&&this.base<36&&ms>31&&ms<36;if(VIEW.tier>=4){/* 끝까지 낮춰도 그대로 30장이면 기기가 묶어 둔 것이다. 그림을 되돌린다 */if(q&&this.k){this.cap=true;this.k=0;this.tier(this.bt)}}
      else if(++this.slow>=(ms>28?1:2)){this.slow=0;if(!this.k++){this.base=ms;this.bt=VIEW.tier}this.tier(VIEW.tier+(ms>36?2:1));/* 되돌렸다가 바로 다시 느려졌으면 다음에는 훨씬 나중에 해 본다 */if(now-this.at<6)this.w=Math.min(900,this.w*4);this.up=now+this.w}}
    else{this.slow=0;if(ms<17.6){this.k=0;if(VIEW.tier>0&&++this.good>14&&now>this.up){this.good=0;this.at=now;this.up=now+this.w;this.tier(VIEW.tier-1)}}}}};
function step(dt){U.uTime.value+=dt;U.uAmb.value=amb();{const d=W.dust;if(d)U.uDst.value.set(d[0]*.42,d[1]*.42,d[2]*.42,1)}{const f=ENV.fill||[0,0,0],k=Lv.cine?1.7:1;U.uFill.value.setRGB(f[0]*k,f[1]*k,f[2]*k)}if(Lv.play&&!Lv.paused){Lv.tick(dt);if(!Lv.play)return;P.update(dt);if(!Lv.still)combatTick(dt)}else if(Lv.camF)P.camera(dt);
  CR.draw();BLOB.draw();W.lod();W.dayFx(dt);SMK.tick(dt);GLO.tick(dt);TR.tick(dt);WX.tick();for(const f of flashL){f.t-=dt;f.l.intensity=f.t>0?f.i*f.t/f.d:0}
  const u=POST.u;u.uT.value=U.uTime.value%10;u.uHurt.value=clamp(P.hurtV+(P.dead?.6:0));u.uSup.value=P.sup;u.uCold.value=smooth(.35,1,P.cold||0);if(Lv.white>0)Lv.white-=dt;u.uWhite.value=damp(u.uWhite.value,0,Lv.white>0?.3:2.4,dt);if(Lv.play&&!Lv.paused)HUD.tick(dt)}
function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;if(document.hidden||raw<=0)return;const dt=Math.min(raw,.05);if(!W.grp)return;if(Lv.paused&&Lv.play){return}step(dt);render();
  PACE.tick(raw,t/1000)}
addEventListener('pointerdown',()=>{if(A.ctx&&A.ctx.state!=='running')A.ctx.resume()},true);
layout();setQuality();$('#fps').hidden=!OPT.fps;
/* 얼굴과 질감이 다 온 뒤에 시작한다 */
if(!window.__TEST){const ld=$('#ld'),t=setInterval(()=>{ld.textContent=`수첩을 펴는 중 ${Math.round(AX.n/AX.jobs.length*100)}%`},120);AX.wait().then(()=>{clearInterval(t);UI.menu();requestAnimationFrame(frame)},()=>{clearInterval(t);ld.innerHTML='그림을 받지 못했다. 인터넷을 확인하자.<br><button class="go" style="margin:18px auto 0">다시 받기</button>';ld.querySelector('button').onclick=()=>location.reload()})}
