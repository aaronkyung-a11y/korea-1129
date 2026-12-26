/* ───────── 고리 ───────── */
let last=0,acc=0,fr=0,slow=0;
function step(dt){U.uTime.value+=dt;{const f=ENV.fill||[0,0,0],k=Lv.cine?1.7:1;U.uFill.value.setRGB(f[0]*k,f[1]*k,f[2]*k)}if(Lv.play&&!Lv.paused){Lv.tick(dt);if(!Lv.play)return;P.update(dt);combatTick(dt)}else if(Lv.camF)P.camera(dt);
  CR.draw();BLOB.draw();W.lod();W.dayFx(dt);SMK.tick(dt);GLO.tick(dt);TR.tick(dt);WX.tick();for(const f of flashL){f.t-=dt;f.l.intensity=f.t>0?f.i*f.t/f.d:0}
  const u=POST.u;u.uT.value=U.uTime.value%10;u.uHurt.value=clamp(P.hurtV+(P.dead?.6:0));u.uSup.value=P.sup;u.uCold.value=smooth(.35,1,P.cold||0);if(Lv.white>0)Lv.white-=dt;u.uWhite.value=damp(u.uWhite.value,0,Lv.white>0?.3:2.4,dt);if(Lv.play&&!Lv.paused)HUD.tick(dt)}
function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;if(document.hidden||raw<=0)return;const dt=Math.min(raw,.05);if(!W.grp)return;if(Lv.paused&&Lv.play){return}step(dt);render();
  /* 느린 기기에서는 해상도를 조금씩 낮춘다 */if(Lv.play&&raw<.2){acc+=raw;fr++;if(fr>=50){const ms=acc/fr*1000;acc=fr=0;if(ms>27&&VIEW.scale>.55){if(++slow>1){slow=0;VIEW.scale=Math.max(.55,VIEW.scale-.12);resize()}}else if(ms<18&&VIEW.scale<1&&OPT.q>0){VIEW.scale=Math.min(1,VIEW.scale+.06);resize()}else slow=0}}}
addEventListener('pointerdown',()=>{if(A.ctx&&A.ctx.state!=='running')A.ctx.resume()},true);
layout();setQuality();
/* 얼굴과 질감이 다 온 뒤에 시작한다 */
if(!window.__TEST){const ld=$('#ld'),t=setInterval(()=>{ld.textContent=`수첩을 펴는 중 ${Math.round(AX.n/AX.jobs.length*100)}%`},120);AX.wait().then(()=>{clearInterval(t);UI.menu();requestAnimationFrame(frame)},()=>{clearInterval(t);ld.innerHTML='그림을 받지 못했다. 인터넷을 확인하자.<br><button class="go" style="margin:18px auto 0">다시 받기</button>';ld.querySelector('button').onclick=()=>location.reload()})}
