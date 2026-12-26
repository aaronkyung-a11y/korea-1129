/* ───────── 병사: 뼈대에 붙는 한 덩어리 메시 ───────── */
const BONES=[['hips',-1,0,.95,0],['spine',0,0,.13,0],['chest',1,0,.2,0],['neck',2,0,.215,.0],['head',3,0,.085,.012],
 ['uaL',2,.185,.135,0],['laL',5,0,-.275,0],['haL',6,0,-.245,0],['uaR',2,-.185,.135,0],['laR',8,0,-.275,0],['haR',9,0,-.245,0],
 ['thL',0,.092,-.04,0],['shL',11,0,-.42,0],['ftL',12,0,-.41,0],['thR',0,-.092,-.04,0],['shR',14,0,-.42,0],['ftR',15,0,-.41,0],['gun',2,0,0,.3]];
const BI={};BONES.forEach((b,i)=>BI[b[0]]=i);
const BW=[];BONES.forEach((b,i)=>{const p=b[1]<0?[0,0,0]:BW[b[1]];BW.push([p[0]+b[2],p[1]+b[3],p[2]+b[4]])});
class Skin{constructor(){this.p=[];this.c=[];this.u=[];this.si=[];this.sw=[];this.i=[];this.nf=[]}
  vert(x,y,z,c,w,u,v){const k=this.p.length/3;this.p.push(x,y,z);this.c.push(...c);this.u.push(u,v);const s=[0,0,0,0],q=[0,0,0,0];w.forEach((a,j)=>{s[j]=a[0];q[j]=a[1]});this.si.push(...s);this.sw.push(...q);return k}
  /* 고리를 이어 붙인 몸통. 고리: {c:[x,y,z],a,b(반지름),col,w,e(모서리),f(모양 함수)} */
  loft(rs,n=12,o={}){if(this.lod){n=Math.max(5,Math.round(n*.5));if(rs.length>6)rs=rs.filter((r,i)=>i===0||i===rs.length-1||i%2===0)}const ax=o.ax||'y',rows=[];rs.forEach((r,ri)=>{const row=[];for(let i=0;i<=n;i++){const t=i/n*TAU,e=r.e||1,ct=Math.cos(t),st=Math.sin(t);let x=Math.sign(ct)*Math.pow(Math.abs(ct),e)*r.a,z=Math.sign(st)*Math.pow(Math.abs(st),e)*r.b;let col=r.col,dy=0;if(r.f){const q=r.f(t,x,z);if(q){x=q[0];z=q[1];if(q[2])col=q[2];dy=q[3]||0}}
      const P=ax==='y'?[r.c[0]+x,r.c[1]+dy,r.c[2]+z]:ax==='z'?[r.c[0]+x,r.c[1]+z,r.c[2]+dy]:[r.c[0]+dy,r.c[1]+x,r.c[2]+z];
      const uv=o.face?[.5+(i/n)*.5,(r.v??ri/(rs.length-1))]:[Math.abs(((i/n*2.4+ri*.03)%1)*2-1)*.46+.02,Math.abs(((ri*.21+(o.uo||0))%1)*2-1)*.96+.02];
      row.push(this.vert(...P,col,r.w,uv[0],uv[1]))}rows.push(row)});
    const flip=ax==='y'?1:ax==='z'?-1:1;for(let r=0;r<rows.length-1;r++)for(let i=0;i<n;i++){const a=rows[r][i],b=rows[r][i+1],c=rows[r+1][i],d=rows[r+1][i+1];const up=(ax==='y'?rs[r+1].c[1]-rs[r].c[1]:ax==='z'?rs[r+1].c[2]-rs[r].c[2]:rs[r+1].c[0]-rs[r].c[0])>=0?1:-1;if(flip*up>0)this.i.push(a,c,b,b,c,d);else this.i.push(a,b,c,b,d,c)}
    const cap=(row,r,dir)=>{const m=this.vert(...r.c,r.col,r.w,.2,.5);for(let i=0;i<n;i++)dir*flip>0?this.i.push(m,row[i+1],row[i]):this.i.push(m,row[i],row[i+1])};
    const up=(ax==='y'?rs.at(-1).c[1]-rs[0].c[1]:ax==='z'?rs.at(-1).c[2]-rs[0].c[2]:rs.at(-1).c[0]-rs[0].c[0])>=0?1:-1;if(o.c0!==false)cap(rows[0],rs[0],-up);if(o.c1!==false)cap(rows.at(-1),rs.at(-1),up)}
  /* 일반 지오메트리를 뼈 하나에 붙인다 */
  geo(g,m,col,bone){if(this.lod&&g.attributes.position.count>62)return;const P=g.attributes.position,b=this.p.length/3,v=new V3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.vert(v.x,v.y,v.z,col,[[bone,1]],.1+hash(i,3)*.3,.1+hash(i,7)*.8)}if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(b+g.index.getX(i));else for(let i=0;i<P.count;i++)this.i.push(b+i)}
  tube(pts,r,col,wf,n=6){if(this.lod)n=4;const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p)),true),N=pts.length*(this.lod?1:3),fr=c.computeFrenetFrames(N,true),rows=[];for(let k=0;k<=N;k++){const p=c.getPointAt((k%N)/N),nn=fr.normals[k%N],bb=fr.binormals[k%N],row=[];for(let i=0;i<=n;i++){const t=i/n*TAU,x=Math.cos(t)*r,y=Math.sin(t)*r;row.push(this.vert(p.x+nn.x*x+bb.x*y,p.y+nn.y*x+bb.y*y,p.z+nn.z*x+bb.z*y,col,wf(p.y),Math.abs((k*.13%1)*2-1)*.4+.03,i/n*.3+.1))}rows.push(row)}
    for(let k=0;k<N;k++)for(let i=0;i<n;i++){const a=rows[k][i],b=rows[k][i+1],d=rows[k+1][i],e=rows[k+1][i+1];this.i.push(a,d,b,b,d,e)}}
  done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(this.sw,4));g.setIndex(this.i);g.computeVertexNormals();
    /* 이음매(같은 자리의 정점) 법선을 맞춘다 */const P=g.attributes.position,N=g.attributes.normal,M=new Map();for(let i=0;i<P.count;i++){const k=(P.getX(i)*2e3|0)+','+(P.getY(i)*2e3|0)+','+(P.getZ(i)*2e3|0);let a=M.get(k);if(!a)M.set(k,a=[]);a.push(i)}
    for(const a of M.values())if(a.length===2){const x=N.getX(a[0])+N.getX(a[1]),y=N.getY(a[0])+N.getY(a[1]),z=N.getZ(a[0])+N.getZ(a[1]),l=hyp(x,y,z);if(l>.9)for(const i of a)N.setXYZ(i,x/l,y/l,z/l)}return g}}
/* 천 무늬(왼쪽 절반)와 얼굴(오른쪽 절반)을 한 장에 */
T.body=canTex(512,256,(g,w,h)=>{const im=g.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const n=fbm(x/256*7,y/256*7,5),f=fbm(x/256*3+7,y/256*22,3),t=((x+y)&3)<2?.96:1;const v=clamp((.66+n*.36+(f-.5)*.22)*t)*255,i=(y*256+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0);
  /* 얼굴: u는 둘레(앞이 1/4 지점), v는 턱→정수리 */g.save();g.translate(256,0);g.fillStyle='#f2ece6';g.fillRect(0,0,256,256);const X=u=>u*256,Y=v=>256-v*256,cx=.25;
  const sh=(u,v,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(X(u),Y(v),a,b,0,0,TAU);g.fill()},so=(u,v,a,b,c,k)=>{g.save();g.translate(X(u),Y(v));g.scale(1,b/a);const q=g.createRadialGradient(0,0,0,0,0,a);q.addColorStop(0,`rgba(${c},${k})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(-a,-a,a*2,a*2);g.restore()};
  for(let i=0;i<9;i++)so(hash(i,1),.2+hash(i,2)*.5,40,34,'110,60,42',.12);
  for(const s of[-1,1]){so(cx+s*.05,.495,19,15,'60,28,20',.62);sh(cx+s*.05,.488,6.4,2.9,'#e6dfd4');sh(cx+s*.049,.488,2.9,2.9,'#1a100b');g.strokeStyle='#1c110c';g.lineWidth=1.8;g.beginPath();g.moveTo(X(cx+s*.024),Y(.492));g.quadraticCurveTo(X(cx+s*.05),Y(.512),X(cx+s*.077),Y(.488));g.stroke();g.lineWidth=4.2;g.strokeStyle='rgba(26,16,11,.82)';g.beginPath();g.moveTo(X(cx+s*.02),Y(.535));g.quadraticCurveTo(X(cx+s*.048),Y(.556),X(cx+s*.084),Y(.53));g.stroke();so(cx+s*.09,.36,26,30,'120,58,42',.32);so(cx+s*.026,.4,10,16,'90,45,32',.35)}
  so(cx,.385,12,6,'70,34,26',.6);so(cx,.31,20,9,'130,62,54',.75);g.strokeStyle='rgba(60,25,20,.85)';g.lineWidth=1.6;g.beginPath();g.moveTo(X(cx-.034),Y(.315));g.quadraticCurveTo(X(cx),Y(.308),X(cx+.034),Y(.315));g.stroke();so(cx,.265,20,8,'70,40,32',.4);so(cx,.22,44,20,'66,48,42',.35);so(cx,.1,120,30,'50,28,20',.6);g.fillStyle='#1b1512';g.fillRect(0,0,256,Y(.7));for(const[u0,u1]of[[0,.075],[.425,1]]){for(let i=0;i<(u1-u0)*256;i++)g.fillRect(X(u0)+i,0,1.5,Y(.4+hash(i,u0*9|0)*.05+(u0?.1*(1-smooth(0,.12,i/256)):.1*smooth((u1-u0)-.06,u1-u0,i/256))))}g.restore()});
const bodyMat=mat('cloth',{map:T.body,roughness:.94}),bodyMats={};
function gunLow(S,kind){const b=BI.gun,W0=BW[b],wd=C('#5d3d24'),mt=C('#26282a'),B=(w,h,d,x,y,z,c,rx=0)=>S.geo(G.box,TM(W0[0]+x,W0[1]+y,W0[2]+z,rx,0,0,w,h,d),c,b),Cz=(r,z1,z2,y,c,x=0)=>S.geo(cylZ(r,r,z1,z2,7),TM(W0[0]+x,W0[1]+y,W0[2]),c,b);
  if(kind==='none')return;
  if(kind==='garand'||kind==='mosin'||kind==='carbine'){const L=kind==='mosin'?.86:kind==='carbine'?.6:.74;B(.036,.075,.22,0,-.045,-.22,wd,.12);B(.034,.05,.12,0,-.022,-.07,wd,.3);B(.04,.045,L*.72,0,-.012,L*.33,wd);B(.03,.036,.2,0,.018,.06,mt);Cz(.011,.1,L,.012,mt);B(.006,.02,.012,0,.034,L-.03,mt);if(kind!=='garand')Cz(.007,-.02,.05,.028,mt,-.03);if(kind==='carbine')B(.02,.09,.035,0,-.06,.1,mt);if(kind==='mosin'){Cz(.004,L,L+.3,.0,C('#8b8d90'))}}
  else if(kind==='bayo'){B(.036,.075,.22,0,-.045,-.22,wd,.12);B(.034,.05,.12,0,-.022,-.07,wd,.3);B(.04,.045,.53,0,-.012,.25,wd);B(.03,.036,.2,0,.018,.06,mt);Cz(.011,.1,.74,.012,mt);S.geo(G.box,TM(W0[0],W0[1]-.012,W0[2]+.86,0,0,0,.006,.022,.26),C('#9a9da0'),b)}
  else if(kind==='ppsh'){B(.036,.08,.24,0,-.045,-.2,wd,.12);B(.036,.05,.3,0,-.012,.05,wd);Cz(.021,.1,.44,.016,mt);S.geo(cylZ(.075,.075,.11,.15,14),TM(W0[0],W0[1]-.075,W0[2]),mt,b)}
  else if(kind==='thomp'){B(.036,.08,.22,0,-.05,-.2,wd,.14);B(.034,.05,.26,0,.012,.04,mt);Cz(.012,.15,.44,.018,mt);B(.022,.14,.04,0,-.085,.1,mt);B(.03,.04,.14,0,-.018,.27,wd)}
  else if(kind==='dp'){B(.034,.075,.2,0,-.045,-.22,wd,.12);B(.04,.055,.3,0,.0,.06,mt);Cz(.016,.2,.8,.012,mt);S.geo(new THREE.CylinderGeometry(.13,.13,.035,16),TM(W0[0],W0[1]+.055,W0[2]+.1),mt,b)}
  else if(kind==='bar'){B(.036,.08,.24,0,-.04,-.22,wd,.1);B(.042,.075,.3,0,.0,.05,mt);B(.046,.05,.24,0,-.004,.32,wd);Cz(.013,.4,.82,.016,mt);B(.024,.11,.06,0,-.08,.12,mt)}
  else if(kind==='jige'){/* 지게 작대기 */Cz(.016,-.6,.6,0,wd)}}
function skinSoldier(o,lod){const S=new Skin();S.lod=lod;const w1=b=>[[BI[b],1]],w2=(a,b,t)=>[[BI[a],1-t],[BI[b],t]],J=o.jacket,Q=o.pants,sk=o.skin||C('#bd8e6c'),bt=o.boot||C('#2c2018'),web=o.web||C('#6d6847'),k=v=>v.map(x=>x*.72);
  const pad=o.pad||1,Y=n=>BW[BI[n]][1];
  /* 몸통: 허리띠·가슴·어깨 */
  const hy=Y('hips'),cy=Y('chest');
  const fold=(a)=>(t,x,z)=>{const q=1+a*Math.sin(t*7+x*40)*.5+a*Math.sin(t*11)*.4;return[x*q,z*q]};
  S.loft([{c:[0,hy-.17,0],a:.15*pad,b:.115*pad,col:k(o.long?J:Q),w:w1('hips'),e:.8,f:fold(.05)},{c:[0,hy-.08,-.005],a:.166*pad,b:.125*pad,col:o.long?J:Q,w:w1('hips'),e:.82,f:fold(.04)},{c:[0,hy+.02,0],a:.156*pad,b:.112*pad,col:J,w:w1('hips'),e:.82,f:fold(.05)},{c:[0,hy+.055,.0],a:.147*pad,b:.108*pad,col:k(J),w:w2('hips','spine',.4),e:.84},
    {c:[0,hy+.1,.002],a:.152*pad,b:.112*pad,col:J,w:w2('hips','spine',.8),e:.84,f:fold(.05)},{c:[0,hy+.2,.006],a:.162*pad,b:.12*pad,col:J,w:w2('spine','chest',.3),e:.82,f:fold(.03)},{c:[0,cy+.02,.01],a:.176*pad,b:.127*pad,col:J,w:w1('chest'),e:.8,f:fold(.02)},{c:[0,cy+.1,.004],a:.186*pad,b:.122*pad,col:J,w:w1('chest'),e:.82},{c:[0,cy+.165,-.004],a:.16*pad,b:.098*pad,col:J,w:w1('chest'),e:.9},{c:[0,cy+.2,-.006],a:.095*pad,b:.074*pad,col:J,w:w2('chest','neck',.3)},{c:[0,cy+.232,-.002],a:.066,b:.062,col:k(J),w:w1('neck')}],16,{c1:false});
  S.loft([{c:[0,cy+.19,0],a:.052,b:.055,col:sk,w:w1('neck')},{c:[0,cy+.3,.008],a:.05,b:.056,col:sk,w:w2('neck','head',.6)}],10,{c0:false,c1:false});
  /* 머리 */
  const hd=BW[BI.head],hW=w1('head'),H=(y,z,a,b,v,f)=>({c:[hd[0],hd[1]+y,hd[2]+z],a,b,col:sk,w:hW,v,f});
  const nose=(amt)=>(t,x,z)=>{const d=Math.abs(angd(t,PI/2));return d<.36?[x*(1-.2*amt),z+amt*.03*(1-d/.36)]:null};
  S.loft([H(-.028,.022,.026,.03,.12),H(-.018,.014,.05,.06,.2),H(.0,.01,.062,.076,.27),H(.024,.008,.069,.084,.34),H(.046,.007,.072,.086,.41,nose(1)),H(.066,.006,.074,.085,.48,nose(.75)),H(.086,.004,.075,.083,.545,nose(.28)),H(.108,.002,.076,.086,.62,nose(.14)),H(.14,-.004,.074,.084,.75),H(.166,-.01,.056,.066,.88),H(.18,-.012,.02,.024,1)],20,{face:1});
  for(const s of[1,-1])S.geo(G.sph,TM(hd[0]+s*.077,hd[1]+.058,hd[2]-.004,0,0,0,.012,.028,.018),sk,BI.head);
  /* 팔 */
  for(const[s,L]of[[1,'L'],[-1,'R']]){const a=BW[BI['ua'+L]],b=BW[BI['la'+L]],c=BW[BI['ha'+L]],x=a[0],U_=w1('ua'+L),F=w1('la'+L);
    S.loft([{c:[x-s*.07,a[1]+.022,0],a:.03*pad,b:.05*pad,col:J,w:w2('chest','ua'+L,.15)},{c:[x-s*.03,a[1]+.026,0],a:.05*pad,b:.062*pad,col:J,w:w2('chest','ua'+L,.45)},{c:[x,a[1]-.004,0],a:.06*pad,b:.066*pad,col:J,w:w2('chest','ua'+L,.8)},{c:[x+s*.006,a[1]-.06,0],a:.056*pad,b:.06*pad,col:J,w:U_,f:fold(.05)},{c:[x,a[1]-.18,0],a:.049*pad,b:.052*pad,col:J,w:U_,f:fold(.06)},{c:[x,b[1]+.04,0],a:.046*pad,b:.049*pad,col:J,w:w2('ua'+L,'la'+L,.25)},{c:[x,b[1],0],a:.046*pad,b:.05*pad,col:k(J),w:w2('ua'+L,'la'+L,.5)},{c:[x,b[1]-.04,0],a:.045*pad,b:.047*pad,col:J,w:w2('ua'+L,'la'+L,.8)},{c:[x,b[1]-.13,0],a:.041*pad,b:.043*pad,col:J,w:F,f:fold(.05)},{c:[x,c[1]+.035,0],a:.034*pad,b:.036*pad,col:J,w:F},{c:[x,c[1]+.012,0],a:.036*pad,b:.038*pad,col:k(J),w:F}],10);
    const hs=o.glove||sk;S.loft([{c:[x,c[1]+.02,0],a:.022,b:.026,col:hs,w:w2('la'+L,'ha'+L,.5)},{c:[x,c[1]-.02,.003],a:.02,b:.04,col:hs,w:w1('ha'+L)},{c:[x,c[1]-.06,.01],a:.021,b:.043,col:hs,w:w1('ha'+L)},{c:[x-s*.008,c[1]-.095,.016],a:.024,b:.038,col:hs,w:w1('ha'+L)},{c:[x-s*.022,c[1]-.11,.016],a:.016,b:.03,col:hs,w:w1('ha'+L)}],8);S.geo(G.sph,TM(x-s*.012,c[1]-.05,.05,.5,0,0,.012,.034,.012),hs,BI['ha'+L]);
    /* 다리와 군화 */
    const t=BW[BI['th'+L]],n=BW[BI['sh'+L]],f=BW[BI['ft'+L]],X=t[0],lp=o.pad?1.12:1,leg=o.legging;
    S.loft([{c:[X-s*.01,t[1]+.05,0],a:.074*lp,b:.09*lp,col:Q,w:w2('hips','th'+L,.45)},{c:[X,t[1]-.05,.003],a:.083*lp,b:.092*lp,col:Q,w:w1('th'+L),f:fold(.04)},{c:[X,t[1]-.2,.003],a:.073*lp*(o.breech?1.14:1),b:.08*lp,col:Q,w:w1('th'+L),f:fold(.05)},{c:[X,n[1]+.06,.005],a:.058*lp,b:.064*lp,col:Q,w:w2('th'+L,'sh'+L,.25),f:fold(.05)},{c:[X,n[1],.008],a:.055*lp,b:.063*lp,col:k(Q),w:w2('th'+L,'sh'+L,.5)},{c:[X,n[1]-.06,.0],a:.053*lp,b:.06*lp,col:leg||Q,w:w2('th'+L,'sh'+L,.8)},{c:[X,n[1]-.17,-.008],a:.051*lp,b:.06*lp,col:leg||Q,w:w1('sh'+L),f:fold(leg?.02:.05)},{c:[X,f[1]+.1,-.004],a:.044*lp,b:.048*lp,col:leg||Q,w:w1('sh'+L),f:fold(leg?0:.07)},{c:[X,f[1]+.045,0],a:.046*lp,b:.05*lp,col:leg?k(leg):k(Q),w:w2('sh'+L,'ft'+L,.4)}],12);
    S.loft([{c:[X,f[1]-.02,-.085],a:.026,b:.03,col:bt,w:w1('ft'+L)},{c:[X,f[1]-.012,-.06],a:.038,b:.055,col:bt,w:w1('ft'+L),e:.8},{c:[X,f[1]+.0,.0],a:.044,b:.07,col:bt,w:w1('ft'+L),e:.8},{c:[X,f[1]-.022,.07],a:.045,b:.045,col:bt,w:w1('ft'+L),e:.75},{c:[X,f[1]-.036,.13],a:.046,b:.032,col:bt,w:w1('ft'+L),e:.75},{c:[X,f[1]-.042,.17],a:.03,b:.02,col:bt,w:w1('ft'+L)}],10,{ax:'z'});}
  if(o.skirt){const D=y=>[[BI.hips,.46],[BI.thL,.27],[BI.thR,.27]],kc=o.skirt;S.loft([{c:[0,cy-.03,0],a:.168,b:.13,col:kc,w:w1('spine')},{c:[0,hy+.02,0],a:.19,b:.16,col:kc,w:w1('hips'),f:fold(.04)},{c:[0,hy-.2,0],a:.235,b:.215,col:kc,w:D(),f:fold(.07)},{c:[0,hy-.45,0],a:.265,b:.255,col:k(kc),w:D(),f:fold(.09)},{c:[0,hy-.68,0],a:.285,b:.28,col:kc,w:D(),f:fold(.1)}],16,{c0:false})}
  /* 허리띠와 장구 */
  S.loft([{c:[0,hy+.03,0],a:.163*pad,b:.12*pad,col:web,w:w1('hips'),e:.82},{c:[0,hy+.075,0],a:.161*pad,b:.119*pad,col:web,w:w1('hips'),e:.82}],16,{c0:false,c1:false});
  const Bx=(w,h,d,x,y,z,c,b='hips',ry=0)=>lod?(w>.2&&S.geo(G.box,TM(x,y,z,0,ry,0,w,h,d),c,BI[b])):S.geo(bev(w,h,d,.012),TM(x,y,z,0,ry,0),c,BI[b]);
  if(o.pouch)for(const a of o.pouch){const t=a*PI/180;Bx(.062,.085,.04,Math.sin(t)*.162*pad,hy+.045,Math.cos(t)*.128*pad,o.pouchC||web,'hips',t)}
  if(o.canteen)S.geo(G.sph,TM(-.1,hy-.03,-.12*pad,0,.5,0,.055,.085,.04),o.canteen,BI.hips);
  if(o.pack){Bx(.27,.3,.13,0,cy+.02,-.19*pad,o.pack,'chest');S.geo(new THREE.CapsuleGeometry(.055,.26,4,8),TM(0,cy+.2,-.18*pad,0,0,PI/2),o.pack.map(x=>x*.85),BI.chest)}
  if(o.straps)for(const s of[1,-1])S.loft([{c:[s*.075,hy+.07,.122*pad],a:.017,b:.004,col:web,w:w2('hips','spine',.5)},{c:[s*.082,cy+.02,.138*pad],a:.017,b:.004,col:web,w:w1('chest')},{c:[s*.085,cy+.12,.124*pad],a:.017,b:.004,col:web,w:w1('chest')},{c:[s*.08,cy+.195,.03],a:.017,b:.006,col:web,w:w1('chest')}],4);
  if(o.roll){const p=[];for(let i=0;i<9;i++){const t=i/9*TAU,sx=Math.cos(t),sz=Math.sin(t);p.push([sx*.185*pad,cy+.02+sx*.2,sz*.155*pad])}S.tube(p,o.rollR||.042,o.roll,y=>y>cy-.02?w1('chest'):y>cy-.12?w1('spine'):w1('hips'))}
  if(o.a_frame){/* 지게와 짐 */for(const s of[1,-1]){S.geo(cylZ(.016,.016,-.5,.5,6),TM(s*.13,cy-.1,-.17,PI/2-.08,0,s*.08),C('#6b4a2c'),BI.chest);S.geo(cylZ(.013,.013,0,.42,6),TM(s*.1,cy-.18,-.17,-.35,PI,0),C('#6b4a2c'),BI.chest)}Bx(.42,.24,.3,0,cy-.02,-.36,C('#5c5d3b'),'chest');Bx(.36,.2,.26,0,cy+.2,-.35,C('#66653f'),'chest')}
  /* 머리에 쓰는 것 */
  const hh=o.hat,hx=hd[0],hyy=hd[1],hz=hd[2],R_=(y,z,a,b,c,f)=>({c:[hx,hyy+y+(hh==='m1'||hh==='ssh'?.012:hh==='cap'?.006:0),hz+z],a,b,col:c,w:hW,f});
  if(hh==='m1'){const c=o.hatC||C('#5f5f42'),net=(t,x,z)=>[x,z,c.map(v=>v*(.82+.3*hash(Math.round(t*9),Math.round(z*90))))];S.loft([R_(.083,.012,.121,.142,c,(t,x,z)=>[x,z,c,-.012*Math.abs(Math.cos(t))+(Math.sin(t)>.6?.012:0)]),R_(.1,.004,.112,.13,c),R_(.14,-.002,.107,.124,c,net),R_(.178,-.006,.09,.105,c,net),R_(.206,-.008,.055,.066,c,net),R_(.216,-.008,.01,.012,c)],18,{c0:true});S.loft([R_(-.034,.03,.06,.062,web),R_(-.026,.03,.061,.063,web)],10,{c0:false,c1:false});
    if(o.mark)S.geo(G.box,TM(hx,hyy+.142,hz+.123,-.12,0,0,.03,.03,.004),o.mark,BI.head)}
  else if(hh==='ssh'){const c=o.hatC||C('#626444');S.loft([R_(.07,.006,.125,.146,c),R_(.1,.002,.114,.132,c),R_(.145,-.003,.108,.124,c),R_(.185,-.007,.09,.103,c),R_(.216,-.01,.05,.058,c),R_(.225,-.01,.008,.01,c)],18);S.geo(G.sph,TM(hx,hyy+.14,hz+.124,0,0,0,.016,.016,.005),C('#9e1f18'),BI.head)}
  else if(hh==='cap'){const c=o.hatC||J;S.loft([R_(.1,.0,.086,.097,c),R_(.15,-.004,.09,.1,c,fold(.03)),R_(.176,-.008,.086,.096,c),R_(.19,-.01,.03,.04,c)],16);S.geo(bev(.14,.008,.075,.003),TM(hx,hyy+.104,hz+.115,.28,0,0),c.map(v=>v*.7),BI.head);S.geo(G.sph,TM(hx,hyy+.138,hz+.1,0,0,0,.013,.013,.004),C('#a3231a'),BI.head)}
  else if(hh==='ush'){const c=o.hatC||J,fur=o.fur||C('#5b4632');S.loft([R_(.085,.0,.094,.106,fur),R_(.13,-.002,.1,.112,fur,fold(.03)),R_(.135,-.003,.09,.1,c),R_(.19,-.008,.083,.093,c),R_(.21,-.01,.03,.034,c)],16);for(const s of[1,-1])S.loft([R_(-.03,-.005,.012,.035,fur),R_(.03,-.005,.018,.05,fur),R_(.1,-.005,.02,.055,fur)].map(r=>({...r,c:[r.c[0]+s*.083,r.c[1],r.c[2]]})),8)}
  else if(hh==='hood'){const c=J;S.loft([R_(-.06,-.02,.115,.115,c),R_(.03,-.022,.112,.118,c,(t,x,z)=>z>.03?[x,z*.35,C('#a08a68')]:null),R_(.12,-.02,.112,.122,c,(t,x,z)=>z>.05?[x,z*.72,C('#a08a68')]:null),R_(.19,-.016,.09,.104,c),R_(.23,-.016,.02,.02,c)],16)}
  else if(hh==='band'){S.loft([R_(.1,.0,.08,.09,C('#e4ded0')),R_(.135,-.003,.081,.091,C('#e4ded0'))],14,{c0:false,c1:false});S.loft([R_(.1,-.004,.078,.088,C('#17120f')),R_(.16,-.008,.074,.084,C('#17120f')),R_(.19,-.012,.02,.03,C('#17120f'))],14)}
  else if(hh==='bun'){S.loft([R_(.08,-.012,.081,.09,C('#17120f'),(t,x,z)=>z>.04?[x,z*.86]:null),R_(.15,-.008,.079,.09,C('#17120f')),R_(.185,-.012,.05,.06,C('#17120f')),R_(.195,-.012,.01,.01,C('#17120f'))],14);S.geo(G.sph,TM(hx,hyy+.04,hz-.1,0,0,0,.045,.036,.034),C('#17120f'),BI.head)}
  else S.loft([R_(.09,-.006,.079,.087,C('#17120f'),(t,x,z)=>z>.05?[x,z*.9]:null),R_(.15,-.008,.079,.09,C('#17120f')),R_(.185,-.012,.05,.06,C('#17120f')),R_(.195,-.012,.01,.01,C('#17120f'))],14);
  gunLow(S,o.gun||'garand');return S.done()}
const OD=C('#6a6644'),KH=C('#94834f'),KP=C('#7f754a'),WQ=C('#b9b5a4'),MQ=C('#857445'),PK=C('#5b5d42');
const TYPES={
  rok:{jacket:OD,pants:C('#625e40'),hat:'m1',gun:'garand',pouch:[-60,-32,32,60],canteen:C('#4a4b30'),straps:1,legging:C('#6b6646')},
  rok2:{jacket:C('#63603d'),pants:C('#5b5738'),hat:'m1',gun:'carbine',pouch:[-40,40],canteen:C('#4a4b30'),pack:C('#5d5a3c'),straps:1,legging:C('#6b6646')},
  rokbar:{jacket:OD,pants:C('#625e40'),hat:'m1',gun:'bar',pouch:[-70,-42,-16,16,42,70],canteen:C('#4a4b30'),straps:1,legging:C('#6b6646')},
  rokofc:{jacket:C('#65623f'),pants:C('#5b5738'),hat:'m1',mark:C('#d8d4c4'),gun:'carbine',pouch:[-40],canteen:C('#4a4b30'),straps:1,legging:C('#6b6646')},
  hakdo:{jacket:C('#5f5c3d'),pants:C('#57543a'),hat:'band',gun:'garand',pouch:[-40,40],boot:C('#3a322a')},
  mar:{jacket:C('#7a7a58'),pants:C('#72724f'),hat:'m1',hatC:C('#5b5740'),gun:'garand',pouch:[-60,-32,32,60],canteen:C('#4e5236'),pack:C('#6a6446'),straps:1,legging:C('#8a8060')},
  marT:{jacket:C('#7a7a58'),pants:C('#72724f'),hat:'m1',hatC:C('#5b5740'),gun:'thomp',pouch:[-60,-32,32,60],canteen:C('#4e5236'),straps:1,legging:C('#8a8060')},
  usw:{jacket:C('#6a6746'),pants:C('#5d5b41'),hat:'hood',gun:'garand',pad:1.16,long:1,pouch:[-50,50],pack:C('#5c593d'),skin:C('#c99a7c'),glove:C('#4e452f')},
  polw:{jacket:C('#6a6746'),pants:C('#5d5b41'),hat:'m1',gun:'carbine',pad:1.14,long:1,pouch:[-50,50],glove:C('#4e452f')},
  porter:{jacket:C('#cfc9ba'),pants:C('#c6c0b0'),hat:'band',gun:'none',a_frame:1,boot:C('#8a7550'),web:C('#b7b09c')},
  civw:{jacket:C('#d6d0c2'),pants:C('#3d4358'),hat:'bun',gun:'none',skirt:C('#434a63'),boot:C('#8a7550'),web:C('#c9c2b2')},
  civb:{jacket:C('#6f7480'),pants:C('#4a4a50'),hat:'none',gun:'none',boot:C('#3a322a'),web:C('#3a322a')},
  civs:{jacket:C('#26272c'),pants:C('#2b2c31'),hat:'cap',hatC:C('#26272c'),gun:'none',boot:C('#2b241d'),web:C('#2b241d')},
  usm:{jacket:C('#74775a'),pants:C('#6c6f50'),hat:'m1',hatC:C('#5b5740'),gun:'garand',pouch:[-60,-32,32,60],canteen:C('#4e5236'),pack:C('#6a6446'),straps:1,legging:C('#8a8060'),skin:C('#c99a7c')},
  civ:{jacket:C('#cfc9ba'),pants:C('#c2bcab'),hat:'none',gun:'none',boot:C('#8a7550'),web:C('#b7b09c')},
  kpa:{jacket:KH,pants:C('#887849'),hat:'cap',gun:'mosin',breech:1,pouch:[-38,38],pouchC:C('#4a3422'),boot:C('#1d1916'),roll:C('#8a7d55'),web:C('#4b3524')},
  kpah:{jacket:KP,pants:C('#666240'),hat:'ssh',gun:'mosin',breech:1,pouch:[-38,38],pouchC:C('#4a3422'),boot:C('#1d1916'),web:C('#4b3524'),pack:C('#6b6544')},
  kpas:{jacket:KH,pants:C('#887849'),hat:'cap',gun:'ppsh',breech:1,pouch:[-50],boot:C('#1d1916'),web:C('#4b3524')},
  kpam:{jacket:KP,pants:C('#666240'),hat:'ssh',gun:'dp',breech:1,pouch:[-50,50],boot:C('#1d1916'),web:C('#4b3524')},
  pvaw:{jacket:WQ,pants:C('#aeaa9a'),hat:'ush',hatC:C('#a9a592'),gun:'mosin',pad:1.17,long:1,boot:C('#4a4336'),roll:C('#99927a'),rollR:.034,web:C('#5c4a34')},
  pvaws:{jacket:C('#a9a48f'),pants:C('#9d9885'),hat:'ush',hatC:MQ,gun:'thomp',pad:1.17,long:1,boot:C('#4a4336'),roll:C('#99927a'),rollR:.03,web:C('#5c4a34')},
  pva:{jacket:MQ,pants:C('#7b6a3f'),hat:'cap',gun:'mosin',pad:1.08,boot:C('#3b352b'),roll:C('#9a8c62'),rollR:.032,web:C('#5c4a34')},
  pvas:{jacket:C('#7b7145'),pants:C('#73663e'),hat:'cap',gun:'ppsh',pad:1.08,boot:C('#3b352b'),roll:C('#9a8c62'),rollR:.03,web:C('#5c4a34')},
  pvam:{jacket:MQ,pants:C('#7b6a3f'),hat:'cap',gun:'dp',pad:1.08,boot:C('#3b352b'),web:C('#5c4a34')},
};
const skinCache={};const soldierGeo=t=>skinCache[t]||(skinCache[t]=skinSoldier(TYPES[t]));
/* 총 자세: 가슴 기준 [x,y,z, 피치,요,롤] */
const GP={aim:[-.115,.185,.2,0,0,0],low:[-.1,.03,.16,.5,.72,.12],run:[-.03,.0,.21,-.55,1.05,.25],crouch:[-.1,.09,.15,.18,.45,0],up:[-.1,.05,.18,-.9,.3,0],thrust:[-.1,.09,.5,.02,0,0]};
const DOWN=new V3(0,-1,0),_a=new V3(),_b=new V3(),_c=new V3(),_d=new V3(),_q1=new Q4(),_q2=new Q4(),_q3=new Q4(),_m=new M4();
function ik2(up,lo,T,pole,L1,L2){/* up의 부모 공간에서 목표 T까지 두 마디를 편다 */_a.copy(T).sub(up.position);let d=_a.length();d=clamp(d,.06,(L1+L2)*.998);_a.normalize();const ca=clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),sa=Math.sqrt(1-ca*ca);
  _b.copy(pole).addScaledVector(_a,-pole.dot(_a)).normalize();_c.copy(_a).multiplyScalar(ca*L1).addScaledVector(_b,sa*L1);_d.copy(_a).multiplyScalar(d).sub(_c).normalize();_c.normalize();
  /* 비틀림이 없도록 축을 직접 세운다: 마디의 아래(-y)=방향, 앞(+z)=굽힘 반대쪽 */
  const set=(q,dir,ref)=>{const y=_e1.copy(dir).negate(),x=_e2.crossVectors(y,ref).normalize(),z=_e3.crossVectors(x,y);_m.makeBasis(x,y,z);return q.setFromRotationMatrix(_m)};
  set(_q1,_c,_b);set(_q2,_d,_b);up.quaternion.copy(_q1);lo.quaternion.copy(_q1).invert().multiply(_q2)}
const _e1=new V3(),_e2=new V3(),_e3=new V3(),_t1=new V3(),_t2=new V3(),_po=new V3(),_g1=new V3();
class Rig{constructor(type){this.type=type;const g=soldierGeo(type);this.b=BONES.map(b=>{const o=new THREE.Bone();o.position.set(b[2],b[3],b[4]);return o});BONES.forEach((b,i)=>{if(b[1]>=0)this.b[b[1]].add(this.b[i])});this.B={};BONES.forEach((b,i)=>this.B[b[0]]=this.b[i]);
    this.mesh=new THREE.SkinnedMesh(g,bodyMat);this.mesh.add(this.b[0]);this.mesh.bind(new THREE.Skeleton(this.b));this.mesh.castShadow=true;this.mesh.receiveShadow=true;this.mesh.frustumCulled=true;this.mesh.boundingSphere=new THREE.Sphere(new V3(0,.95,0),1.9);
    this.root=new THREE.Group();this.tilt=new THREE.Group();this.root.add(this.tilt);this.tilt.add(this.mesh);this.ph=Math.random();this.cr=0;this.aim=0;this.run=0;this.fl=0;this.rec=0;this.sp=0;this.gp=[...GP.low];this.br=Math.random()*9;this.long=TYPES[type].gun==='mosin'||TYPES[type].gun==='bar'||TYPES[type].gun==='dp'?.33:.3;this.th=-1;this.th2=0;this.rel=-1;this.reach=0;this.hy=0;this.hands=TYPES[type].gun!=='none';this.dx=0;this.dz=1;this.dk=0}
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
    if(this.hands){B.gun.updateMatrix();_t1.set(-.005,-.05,-.03).applyMatrix4(B.gun.matrix);_po.set(-.75,-1,-.25);ik2(B.uaR,B.laR,_t1,_po,.275,.27);
      if(this.th>=0){/* 수류탄 던지기(왼손은 총, 오른손이 던진다) */this.th+=dt/1.05;const k=this.th,a=smooth(0,.45,k),b=smooth(.5,.72,k);_t1.set(lerp(-.2,-.3,a),lerp(lerp(.05,.42,a),.2,b),lerp(lerp(.2,-.3,a),.5,b));_po.set(-1,-.2,-.3);ik2(B.uaR,B.laR,_t1,_po,.275,.27);B.chest.rotation.y+=-.5*a+1*b;if(k>1)this.th=-1}
      B.haR.rotation.set(-.5,0,.2);let lx=.012,lz=this.long;if(this.rel>=0){const k=Math.sin(PI*clamp(this.rel*1.2));lz=lerp(lz,.1,k);lx-=.03*k}_t1.set(lx,-.045,lz).applyMatrix4(B.gun.matrix);_po.set(.7,-1,-.1);ik2(B.uaL,B.laL,_t1,_po,.275,.27);B.haL.rotation.set(-1.2,0,-.3)}
    else{const w=Math.sin(this.ph*TAU)*mv*(.4+run*.5);B.uaL.rotation.set(-w,0,.1);B.uaR.rotation.set(w,0,-.1);B.laL.rotation.set(-.25-run*1.1-(TYPES[this.type].a_frame?1:0),0,0);B.laR.rotation.set(-.25-run*1.1-(TYPES[this.type].a_frame?1:0),0,0);if(TYPES[this.type].a_frame)B.chest.rotation.x+=.22}
    B.neck.rotation.set(-lean*.5+(s.pitch||0)*-.15,0,0);B.head.rotation.set(-lean*.35+aim*.1+(s.nod||0),clamp((s.look||0),-1.1,1.1)*(1-aim)+aim*.36,aim*-.14,'YXZ')}
  die(kind,dir){this.dk=0;this.dKind=kind;this.dDir=dir;this.g0=[...this.gp]}
  /* 쓰러짐: 관절이 풀리면서 몸 전체가 넘어간다 */
  dead(t,dt){const B=this.B,k=this.dKind,f=clamp(t/(k===1?1:.72)),e=f<1?f*f*(2.1-1.1*f):1,bo=f>=1?Math.exp(-(t-.72)*7)*Math.sin((t-.72)*18)*.02:0,l=smooth(0,.5,t);
    if(k===1){/* 무릎부터 꺾여 앞으로 */const a=smooth(0,.45,t),b=smooth(.35,1.05,t);B.hips.position.set(0,lerp(lerp(.93,.5,a),.13,b),lerp(0,.28,b));B.hips.rotation.set(lerp(lerp(.1,.25,a),1.5,b),.15*b,.1*b,'YXZ');B.spine.rotation.set(.35*a*(1-b),0,.08*b);B.chest.rotation.set(.35*a*(1-b)-.06*b,.2*b,0);
      for(const[L,s]of[['L',1],['R',-1]]){B['th'+L].rotation.set(lerp(-1.15*a,.06*s-.05,b),0,s*.12*b);B['sh'+L].rotation.set(lerp(1.9*a,.25+.2*s,b),0,0);B['ft'+L].rotation.set(.6*b,0,0);B['ua'+L].rotation.set(lerp(-.5,-2.2+.5*s,b)*l,0,s*(.25+.5*b)*l);B['la'+L].rotation.set(lerp(-.9,-.55,b)*l,0,0)}B.neck.rotation.set(.3*a*(1-b),.5*b,0);B.head.rotation.set(.2*a,.5*b,.15*b)}
    else{const s2=k===2?1:0;B.hips.position.set(0,lerp(.93,.14,e)+bo,lerp(0,k===3?-.1:-.55,e));B.hips.rotation.set(lerp(0,-1.5+(s2?.25:0),e),lerp(0,s2?.9:.2,e),lerp(0,s2?.35:.08,e),'YXZ');B.spine.rotation.set(-.12*l+.1*e,.1*e,0);B.chest.rotation.set(-.2*l+.16*e,-.15*e,0);
      for(const[L,s]of[['L',1],['R',-1]]){B['th'+L].rotation.set(lerp(-.5*l,s>0?-.42:-.08,e),0,s*.16*e);B['sh'+L].rotation.set(lerp(.5*l,s>0?.75:.18,e),0,0);B['ft'+L].rotation.set(.5*e,0,0);B['ua'+L].rotation.set(lerp(-1.1*l,-.25-.5*(s>0?1:0),e),0,s*(.5*l+.55*e));B['la'+L].rotation.set(lerp(-.7*l,-.5,e),0,0)}B.neck.rotation.set(-.25*l+.2*e,.3*e*(s2?-1:1),0);B.head.rotation.set(-.1,.35*e*(s2?-1:1),0)}
    /* 총은 옆에 떨어진다 */
    const gk=smooth(.1,.8,t);B.gun.position.set(lerp(this.g0[0],-.42,gk),lerp(this.g0[1],k===1?.05:-.1,gk),lerp(this.g0[2],k===1?.12:-.1,gk));B.gun.rotation.set(lerp(this.g0[3],k===1?-1.4:1.35,gk),lerp(this.g0[4],.5,gk),lerp(this.g0[5],1.4,gk),'YXZ')}
}
