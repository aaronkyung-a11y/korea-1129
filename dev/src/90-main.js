/* ───────── 고리 ───────── */
let last=0,acc=0,fr=0,slow=0;
function step(dt){U.uTime.value+=dt;if(Lv.play&&!Lv.paused){Lv.tick(dt);if(!Lv.play)return;P.update(dt);combatTick(dt)}else if(Lv.camF)P.camera(dt);
  CR.draw();W.lod();W.dayFx(dt);SMK.tick(dt);GLO.tick(dt);TR.tick(dt);WX.tick();for(const f of flashL){f.t-=dt;f.l.intensity=f.t>0?f.i*f.t/f.d:0}
  const u=POST.u;u.uT.value=U.uTime.value%10;u.uHurt.value=clamp(P.hurtV+(P.dead?.6:0));u.uSup.value=P.sup;u.uCold.value=smooth(.35,1,P.cold||0);if(Lv.white>0)Lv.white-=dt;u.uWhite.value=damp(u.uWhite.value,0,Lv.white>0?.3:2.4,dt);if(Lv.play&&!Lv.paused)HUD.tick(dt)}
function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;if(document.hidden||raw<=0)return;const dt=Math.min(raw,.05);if(!W.grp)return;if(Lv.paused&&Lv.play){return}step(dt);render();
  /* 느린 기기에서는 해상도를 조금씩 낮춘다 */if(Lv.play&&raw<.2){acc+=raw;fr++;if(fr>=50){const ms=acc/fr*1000;acc=fr=0;if(ms>27&&VIEW.scale>.55){if(++slow>1){slow=0;VIEW.scale=Math.max(.55,VIEW.scale-.12);resize()}}else if(ms<18&&VIEW.scale<1&&OPT.q>0){VIEW.scale=Math.min(1,VIEW.scale+.06);resize()}else slow=0}}}
addEventListener('pointerdown',()=>{if(A.ctx&&A.ctx.state!=='running')A.ctx.resume()},true);
layout();setQuality();
if(!window.__TEST){UI.menu();requestAnimationFrame(frame)}
