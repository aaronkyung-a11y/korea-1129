/* ───────── 렌더러 ───────── */
const canvas=$('#gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.autoClear=false;renderer.info.autoReset=false;
const scene=new THREE.Scene(),vmScene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(68,16/9,.08,1400),vmCam=new THREE.PerspectiveCamera(52,16/9,.008,6);
cam.rotation.order='YXZ';
const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xffffff,0x444444,.6);scene.add(hemi);
const vmSun=new THREE.DirectionalLight(0xffffff,2),vmHemi=new THREE.HemisphereLight(0xffffff,0x444444,.6),vmFlash=new THREE.PointLight(0xffc070,0,3,1.5);
vmFlash.position.set(.05,.05,-1);vmScene.add(vmSun,vmSun.target,vmHemi,vmFlash);
/* 개수를 바꾸면 셰이더를 다시 컴파일하므로 점광원은 네 개를 돌려 쓴다 */
const flashL=[0,1].map(()=>{const l=new THREE.PointLight(0xffa050,0,40,1.6);scene.add(l);return{l,t:0,d:1,i:0}}),fireL=[0,1].map(()=>{const l=new THREE.PointLight(0xff8a3c,0,16,1.5);scene.add(l);return l});
let flashI=0;const flash=(p,i,col=0xffa050,d=.12,dist=40)=>{const f=flashL[flashI++%2];f.l.position.copy(p);f.l.color.set(col);f.l.distance=dist;f.i=i;f.d=d;f.t=d};
scene.fog=new THREE.FogExp2(0x888888,.01);

/* 보이는 결과는 거의 같게 두고 픽셀마다 드는 셈을 줄인다 */
{const C_=THREE.ShaderChunk,rp=(k,a,b)=>{const q=C_[k].replace(a,b);if(q===C_[k])throw Error('엔진 셰이더가 바뀌었다: '+k);C_[k]=q};
  /* 꺼져 있거나 닿지 않는 불빛은 건너뛴다 */rp('lights_fragment_begin',/(getPointLightInfo\( pointLight[\s\S]*?#endif\s*)(RE_Direct\([^;]*;)/,'$1if(directLight.visible){$2}');
  /* 거친 면의 반사는 이미 구한 둘레 빛으로 대신한다 */rp('lights_fragment_maps','radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );','if(material.roughness>.72)radiance+=iblIrradiance*RECIPROCAL_PI;else radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);');
  /* 그림자: 보통 화질까지는 네 점만 읽어 부드럽게 잇는다 */rp('shadowmap_pars_fragment','#ifdef USE_SHADOWMAP','#ifdef USE_SHADOWMAP\nuniform float uSQ;');
  rp('shadowmap_pars_fragment',/#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)([\s\S]*?)#elif defined\( SHADOWMAP_TYPE_VSM \)/,'#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\nif(uSQ<.5){vec2 q=shadowCoord.xy*shadowMapSize-.5,w=fract(q),o=(floor(q)+.5)/shadowMapSize,e=1./shadowMapSize;w=w*w*(3.-2.*w);shadow=mix(mix(texture2DCompare(shadowMap,o,shadowCoord.z),texture2DCompare(shadowMap,o+vec2(e.x,0.),shadowCoord.z),w.x),mix(texture2DCompare(shadowMap,o+vec2(0.,e.y),shadowCoord.z),texture2DCompare(shadowMap,o+e,shadowCoord.z),w.x),w.y);}else{$1}\n#elif defined( SHADOWMAP_TYPE_VSM )')}
const U={uSQ:{value:0},uSun:{value:new V3(0,1,0)},uSunFog:{value:new Col(1,1,1)},uFogH:{value:new THREE.Vector2(0,.03)},uCamW:{value:cam.matrixWorld},uTime:{value:0},uWet:{value:0},uSnow:{value:0},uWind:{value:.5},uNoise:{value:null},uNorm:{value:null},uBoat:{value:new THREE.Vector2(0,-999)},uShore:{value:20},uPC:{value:null},uPN:{value:null},uGL:{value:new THREE.Vector4(0,1,4,5)},uFill:{value:new Col(0,0,0)}};
const LY={soil:0,grass:1,sand:2,snow:3,rock:4,rubble:5,asphalt:6,cobble:7,sack:8,plaster:9,conc:10,brick:11,plank:12,bark:13,giwa:14,straw:15,paint:16,leaf:17,iron:18,brick2:19};

/* ───────── 무늬 ───────── */
function dataTex(n,f,opt={}){const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const c=f(x/n,y/n,x,y),i=(y*n+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=c[3]??255}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(opt.srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t}
function canTex(w,h,f,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
U.uNoise.value=dataTex(256,(u,v)=>[fbm(u*8,v*8,5,8)*255,fbm(u*5+9,v*5,4,5)*255,fbm(u*32,v*32,3,32)*255,255]);
const T={
  /* 불길이 비치는 창: 안쪽의 불빛, 그을음, 창살 */win:canTex(256,256,(g,w,h)=>{for(let k=0;k<4;k++){const X=(k&1)*128,Y=(k>>1)*128;g.save();g.beginPath();g.rect(X,Y,128,128);g.clip();const G=g.createLinearGradient(0,Y,0,Y+128);G.addColorStop(0,'#2a0c03');G.addColorStop(.45,'#7a2a08');G.addColorStop(1,'#e88a2c');g.fillStyle=G;g.fillRect(X,Y,128,128);for(let i=0;i<26;i++){const x=X+hash(i,k)*128,y=Y+60+hash(i,k+4)*80,r=10+hash(i,k+8)*30,q=g.createRadialGradient(x,y,0,x,y,r),c=hash(i,k+2);q.addColorStop(0,`rgba(255,${170+c*70|0},${70+c*80|0},.55)`);q.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=q;g.fillRect(x-r,y-r*1.6,r*2,r*3.2)}g.fillStyle='rgba(14,5,2,.8)';for(let i=0;i<5;i++){const a=hash(i,k+20);g.fillRect(X+a*120,Y+70+hash(i,k+30)*30,4+hash(i,k+31)*18,60)}g.fillStyle='#0c0604';g.fillRect(X+60,Y,7,128);g.fillRect(X,Y+44,128,6);g.fillRect(X,Y+90,128,4);if(k%2)g.fillRect(X+4,Y+50,54,42);g.restore()}}),
  grass:canTex(512,256,(g,w,h)=>{g.fillStyle='rgba(150,150,130,.004)';g.fillRect(0,0,w,h);for(let i=0;i<330;i++){const x=14+hash(i,1)*484,l=50+Math.pow(hash(i,2),1.4)*195,b=(hash(i,3)-.5)*150*(l/245),dry=hash(i,6)<.24,k=120+hash(i,4)*110,t=1.1+hash(i,5)*1.9,G=g.createLinearGradient(0,h,0,h-l),c=q=>dry?`rgb(${k*q*1.12|0},${k*q*.93|0},${k*q*.62|0})`:`rgb(${k*q*.92|0},${k*q|0},${k*q*.72|0})`;G.addColorStop(0,c(.45));G.addColorStop(.5,c(.9));G.addColorStop(1,c(1.18));g.fillStyle=G;g.beginPath();g.moveTo(x-t,h);g.quadraticCurveTo(x+b*.12-t,h-l*.62,x+b,h-l*(1-Math.abs(b)/600));g.quadraticCurveTo(x+b*.12+t,h-l*.6,x+t,h);g.fill();if(dry&&l>150){g.fillStyle=c(1.2);for(let j=0;j<7;j++){g.beginPath();g.ellipse(x+b*(1-j*.035)+((j&1)*2-1)*2.2,h-l*(1-Math.abs(b)/600)+j*5,1.6,4,.3*((j&1)*2-1),0,TAU);g.fill()}}}}),
  pine:canTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<340;i++){const a=hash(i,1)*TAU,r=Math.sqrt(hash(i,2))*50,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r*.62,k=110+hash(i,3)*140|0;g.strokeStyle=`rgb(${k},${k},${k*.92|0})`;g.lineWidth=1.3;for(let j=0;j<5;j++){const b=-PI/2+(j-2)*.45+(hash(i,7)-.5);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(b)*11,y+Math.sin(b)*11);g.stroke()}}}),
  wire:canTex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#8b8078';g.lineWidth=1.8;for(let k=0;k<3;k++){g.beginPath();for(let x=0;x<=w;x+=2){const p=x/w*TAU*4+k*2,X=x+Math.sin(p)*14,Y=32+Math.cos(p)*24;x?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()}for(let i=0;i<46;i++){const x=hash(i,3)*w,y=32+(hash(i,4)-.5)*46;g.beginPath();g.moveTo(x-3,y-3);g.lineTo(x+3,y+3);g.moveTo(x+3,y-3);g.lineTo(x-3,y+3);g.stroke()}}),
  /* 입자: 위 줄 연기 4, 아래 줄 화염·빛·흙·총구화염 */
  fx:canTex(512,256,(g,w,h)=>{const im=g.createImageData(w,h),S=128;for(let k=0;k<8;k++)for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=(x+.5)/S*2-1,v=(y+.5)/S*2-1,r=hyp(u,v),a=Math.atan2(v,u);let c=1,al=0;
      if(k<5){const n=fbm(u*2.1+k*9,v*2.1+k*5,5),e=smooth(1,.15,r+(n-.5)*1.15);al=e*clamp(n*1.5);c=.55+.5*clamp((n-.2)*1.3-v*.28)}
      else if(k===5){al=Math.pow(clamp(1-r),2.2);c=1}
      else if(k===6){const n=fbm(u*5+3,v*5,3);al=smooth(.78,.42,r+(n-.5)*1.1);c=.5+n*.6}
      else{const s=Math.pow(Math.abs(Math.cos(a*2.5+.4)),7)*.62+.2+fbm(a*2+9,1,2)*.16;al=Math.pow(clamp(1-r/s),.8);c=1}
      const X=(k%4)*S+x,Y=(k>>2)*S+y,i=(Y*w+X)*4;im.data[i]=im.data[i+1]=im.data[i+2]=clamp(c)*255;im.data[i+3]=clamp(al*smooth(1,.86,Math.max(Math.abs(u),Math.abs(v))))*255}g.putImageData(im,0,0)},false)
};
/* 사진 스무 장을 겹겹이 쌓은 질감(4×5칸 → 배열). 색은 평균을 1로 맞춰 두어 정점 색이 바탕색이 된다 */
function arrTex(k){const t=new THREE.DataArrayTexture(new Uint8Array(4*20).fill(128),1,1,20);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;AX.job(new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const n=OPT.q===0?256:512,S=im.width/4,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(n*n*4*20);for(let i=0;i<20;i++){g.drawImage(im,(i&3)*S,(i>>2)*S,S,S,0,0,n,n);d.set(g.getImageData(0,0,n,n).data,i*n*n*4)}t.dispose();t.image={data:d,width:n,height:n,depth:20};t.generateMipmaps=true;t.anisotropy=OPT.q===2?8:4;t.needsUpdate=true;ok()};im.onerror=()=>no(Error(k));im.src=AX.url(k)}));return t}
U.uPC.value=arrTex('wcol.webp');U.uPN.value=arrTex('wnrm.jpg');
T.fx.premultiplyAlpha=false;for(const k of['grass','pine'])T[k].wrapS=T[k].wrapT=THREE.ClampToEdgeWrapping;
{/* 높이 무늬에서 법선 무늬를 뽑는다 */const n=256,s=U.uNoise.value.image.data,h=(x,y)=>{const i=(((y+n)%n)*n+(x+n)%n)*4;return s[i]*.7+s[i+2]*.3};
  U.uNorm.value=dataTex(n,(u,v,x,y)=>[clamp(128+(h(x-1,y)-h(x+1,y))*2.4,0,255),clamp(128+(h(x,y-1)-h(x,y+1))*2.4,0,255),255])}

/* ───────── 재질: 안개(높이·해 방향)와 표면 결을 공통으로 끼워 넣는다 ───────── */
const FOGF=`#ifdef USE_FOG
 {float fd=length(vWP-cameraPosition);float hf=exp(-max(vWP.y-uFogH.x,0.)*uFogH.y);float ff=1.-exp(-fogDensity*fogDensity*fd*fd*(.35+.65*hf));
 vec3 vd=(vWP-cameraPosition)/max(fd,.001);float sc=pow(max(dot(vd,uSun),0.),7.);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,uSunFog,sc),ff);}
#endif`;
const GLSL=`precision highp sampler2DArray;uniform sampler2DArray uPC;uniform sampler2DArray uPN;uniform vec4 uGL;uniform vec3 uFill;varying vec3 vOP;varying vec3 vON;varying vec2 vLy;varying vec3 vWP;uniform vec3 uSun;uniform vec3 uSunFog;uniform vec2 uFogH;uniform float uTime;uniform float uWet;uniform float uSnow;uniform sampler2D uNoise;uniform sampler2D uNorm;
vec3 bumpN(vec3 P,vec3 N,float h,float k){vec3 sx=dFdx(P),sy=dFdy(P);vec3 r1=cross(sy,N),r2=cross(N,sx);float dt=dot(sx,r1);vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2)*k;return normalize(abs(dt)*N-g);}
vec3 pc(vec2 u,float l,vec2 a,vec2 b){vec3 c=textureGrad(uPC,vec3(u,l),a,b).rgb;return c*c*4.;}
vec3 tc(vec2 u,float l){vec3 c=texture(uPC,vec3(u,l)).rgb;return c*c*4.;}
vec3 tn(vec2 u,float l){vec3 c=texture(uPN,vec3(u,l)).rgb;return vec3(c.x*2.-1.,1.-c.y*2.,c.z);}
vec3 pn(vec2 u,float l,vec2 a,vec2 b){vec3 c=textureGrad(uPN,vec3(u,l),a,b).rgb;return vec3(c.x*2.-1.,1.-c.y*2.,c.z);}
mat3 tfr(vec3 p,vec3 N,vec2 a,vec2 b,float fd){vec3 q0=dFdx(p),q1=dFdy(p),q1p=cross(q1,N),q0p=cross(N,q0),T=q1p*a.x+q0p*b.x,B=q1p*a.y+q0p*b.y;float d=max(dot(T,T),dot(B,B)),k=d==0.?0.:fd*inversesqrt(d);return mat3(T*k,B*k,N);}\n`;
const KIND={
  /* 땅: 바탕·풀·비탈·길 네 겹을 정점의 무게로 섞는다. 가까이는 촘촘히, 멀리는 크게 */
  ground:{map:`vec2 gp=vWP.xz;float gD=length(vWP-cameraPosition);vec3 wN=normalize(vNormal*mat3(viewMatrix));float gn=texture2D(uNoise,gp*.31).r,gm=texture2D(uNoise,gp*.047+.3).g;
    float sW=smoothstep(.84,.64,wN.y+(gn-.5)*.22),kF=smoothstep(9.,42.,gD);vec2 su=(abs(wN.x)>abs(wN.z)?vec2(vWP.z,-vWP.y):vec2(vWP.x,-vWP.y))*.45;vec3 dX=dFdx(vWP),dY=dFdy(vWP);vec2 aX=dX.xz,aY=dY.xz,sX=(abs(wN.x)>abs(wN.z)?vec2(dX.z,-dX.y):vec2(dX.x,-dX.y))*.45,sY=(abs(wN.x)>abs(wN.z)?vec2(dY.z,-dY.y):vec2(dY.x,-dY.y))*.45;
    vec3 c0=mix(tc(gp*.36,uGL.x),tc(gp.yx*.071+.31,uGL.x),.22+.5*kF);float l0=dot(c0,vec3(.333));vec3 gC=c0;bool nr=gD<34.;vec3 gQ=vec3(0.,0.,.88);if(nr)gQ=mix(tn(gp*.36,uGL.x),gQ,smoothstep(20.,34.,gD));
    float w1=clamp(vLy.y*1.5-.25+(gn-.5)*.9+(1.-l0)*.3,0.,1.)*step(.02,vLy.y),w2=clamp(vLy.x*1.5-.25+(gn-.5)*.7,0.,1.)*step(.02,vLy.x);
    if(w1>.01){gC=mix(gC,pc(gp*.47+.2,uGL.y,aX*.47,aY*.47),w1);if(nr)gQ=mix(gQ,mix(pn(gp*.47+.2,uGL.y,aX*.47,aY*.47),vec3(0.,0.,.88),smoothstep(20.,34.,gD)),w1);}
    if(w2>.01){gC=mix(gC,pc(gp*.33+.6,uGL.w,aX*.33,aY*.33),w2);if(nr)gQ=mix(gQ,mix(pn(gp*.33+.6,uGL.w,aX*.33,aY*.33),vec3(0.,0.,.88),smoothstep(20.,34.,gD)),w2);}
    vec3 gS=vec3(0.);if(sW>.01){gC=mix(gC,pc(su,uGL.z,sX,sY),sW);gS=vec3(0.,0.,.88);if(gD<70.)gS=mix(pn(su,uGL.z,sX,sY),gS,smoothstep(45.,70.,gD));}
    diffuseColor.rgb*=gC*mix(.80,1.20,gm)*mix(.9,1.1,gn);float pud=smoothstep(.5,.36,gm+gn*.18)*uWet*(1.-sW);diffuseColor.rgb*=1.-.45*uWet*(1.-pud*.2);`,
    rough:`roughnessFactor=mix(gQ.z,gS.z,sW)*.5+.48;roughnessFactor=mix(mix(roughnessFactor,.55,uWet*.7),.05,pud);`,
    norm:`{float f=mix(1.,.45,kF);vec3 a=vec3(gQ.x,0.,gQ.y)*(1.-sW),b=(abs(wN.x)>abs(wN.z)?vec3(0.,-gS.y,gS.x):vec3(gS.x,-gS.y,0.))*sW;vec3 q=(a+b)*f*1.25*(1.-pud*.97);vec2 e=(texture2D(uNorm,gp*.13).xy*2.-1.)*.35*(1.-pud);q.xz+=e;normal=normalize(normal+(viewMatrix*vec4(q,0.)).xyz);if(pud>.01)normal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,pud*.9));}`},
  /* 소품: 물체 좌표에서 면이 보는 쪽으로 사진을 입힌다. 정점의 uv.x가 겹 번호, uv.y가 크기 */
  matte:{obj:1,map:`
    #ifdef UVL
    float ly=UVL;vec2 mu=vLy;vec2 mX=dFdx(mu),mY=dFdy(mu);
    #else
    float ly=floor(vLy.x+.5);vec3 oN=abs(vON);vec3 oX=dFdx(vOP),oY=dFdy(vOP);vec2 mu,mX,mY;
    if(oN.y>max(oN.x,oN.z)){mu=vOP.xz;mX=oX.xz;mY=oY.xz;}else if(ly==4.||ly==8.||ly==13.||ly==5.||ly==16.){if(oN.x>oN.z){mu=vec2(vOP.z,-vOP.y);mX=vec2(oX.z,-oX.y);mY=vec2(oY.z,-oY.y);}else{mu=vec2(vOP.x,-vOP.y);mX=vec2(oX.x,-oX.y);mY=vec2(oY.x,-oY.y);}}
    else{vec2 t=normalize(vec2(-vON.z,vON.x)+1e-5);t=floor(t*64.+.5)/64.;mu=vec2(dot(vOP.xz,t),-vOP.y);mX=vec2(dot(oX.xz,t),-oX.y);mY=vec2(dot(oY.xz,t),-oY.y);}
    mu*=vLy.y;mX*=vLy.y;mY*=vLy.y;
    #endif
    float mn=texture2D(uNoise,vOP.xz*.21+vOP.y*.17).r,ms=texture2D(uNoise,vec2((vOP.x+vOP.z)*.33,vOP.y*.05)).g;vec3 mC=tc(mu,ly),mQ=vec3(0.,0.,.85);float mD=length(vViewPosition);/* 멀리서는 색 그림만 */bool mr=mD<30.;if(mr)mQ=mix(pn(mu,ly,mX,mY),mQ,smoothstep(20.,30.,mD));diffuseColor.rgb*=mC*mix(.74,1.24,mn)*mix(.86,1.12,ms);
    #ifdef SNOWY
    {float up=(normalize(vNormal)*mat3(viewMatrix)).y;float s=smoothstep(.45,.8,up+(mn-.5)*.4+mQ.x*.3)*uSnow;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.9),s);}
    #endif
    diffuseColor.rgb*=1.-.3*uWet;`,rough:`roughnessFactor=clamp(roughnessFactor*(.55+mQ.z*.65),.12,1.);roughnessFactor=mix(roughnessFactor,.42,uWet*.6);`,norm:`if(mr){mat3 tf=tfr(-vViewPosition,normal,mX,mY,faceDirection);normal=normalize(tf*vec3(mQ.xy*1.3,1.));}`},
  water:{map:`
    #ifdef SEA
    if(abs(vWP.x-uBoat.x)<1.58&&abs(vWP.z-uBoat.y-.1)<5.05)discard;
    #endif
    `,rough:``,norm:`{vec2 w=vWP.xz;vec3 a=texture2D(uNorm,w*.045+uTime*vec2(.011,.006)).xyz*2.-1.,b=texture2D(uNorm,w*.13-uTime*vec2(.013,-.021)).xyz*2.-1.,c=texture2D(uNorm,w*.42+uTime*vec2(-.03,.034)).xyz*2.-1.;
    vec2 q=a.xy*.5+b.xy*.42+c.xy*.3;float fd=clamp(1.-length(vWP-cameraPosition)/150.,.18,1.);normal=normalize((viewMatrix*vec4(normalize(vec3(q.x*.42*fd,1.,q.y*.42*fd)),0.)).xyz);
    float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),4.);diffuseColor.rgb=mix(diffuseColor.rgb*1.35,diffuseColor.rgb*.5,fr);
    #ifdef SEA
    float cr=smoothstep(.45,1.05,vCrest+(texture2D(uNoise,w*.16+uTime*.012).r-.5)*1.5);float fo=cr*smoothstep(.42,.75,texture2D(uNoise,w*.55-uTime*.02).b);
    float wl=uShore+1.2*sin(uTime*.55+w.x*.05)+1.6*(texture2D(uNoise,w*vec2(.03,.0)+.2).r-.5);float sb=w.y-wl;float br=texture2D(uNoise,w*.35+vec2(0.,uTime*.05)).r;fo=max(fo,smoothstep(3.4,.2,abs(sb-1.))*smoothstep(.34,.62,br)*1.25);fo=max(fo,smoothstep(1.1,.0,abs(sb-8.-1.6*sin(uTime*.4+w.x*.07)))*smoothstep(.42,.66,br));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.66),fo*.7);roughnessFactor=mix(roughnessFactor,.8,fo);
    #endif
    }`},
  leaf:{map:``,rough:``,norm:`normal=normalize(vNormal);`,vert:`{vec4 wp=modelMatrix*vec4(position,1.);
    #ifdef USE_INSTANCING
    wp=modelMatrix*instanceMatrix*vec4(position,1.);
    #endif
    float k=max(position.y,0.);transformed.x+=sin(uTime*1.7+wp.x*.6+wp.z*.4)*.05*k*uWind;transformed.z+=cos(uTime*1.3+wp.x*.5)*.035*k*uWind;}`},
  plain:{map:``,rough:``,norm:``},
  cloth:{map:`diffuseColor.rgb*=1.-.25*uWet;`,rough:``,norm:``},
  /* 사람: 한 장짜리 그림. 법선 그림의 파랑에 거칠기를 담았다. 살은 빛이 살짝 스며든다 */
  body:{map:`vec3 bnT=texture2D(normalMap,vNormalMapUv).xyz;vec2 bu=vMapUv;skG=(bu.x<.5||(bu.x>.75&&bu.x<.875&&bu.y>.5&&bu.y<.625))?1.:0.;float stl=(bu.x>.9375&&bu.y>.625&&bu.y<.75)?1.:0.;diffuseColor.rgb*=1.-.28*uWet*(1.-skG*.6);`,
    rough:`roughnessFactor=clamp(bnT.b-.30*uWet*(1.-skG*.4),.06,1.);`,
    norm:`{vec3 mN=normalize(vec3((bnT.xy*2.-1.)*normalScale,1.));normal=normalize(tbn*mN);}metalnessFactor=stl*.7;totalEmissiveRadiance+=diffuseColor.rgb*uFill*(.25+.75*max(dot(normal,normalize(vViewPosition)),0.));
    #ifndef FLATB
    {float up=(inverse(viewMatrix)*vec4(normalize(vNormal),0.)).y;/* 눈은 어깨와 모자 위에만 쌓이고, 움직여도 옷 위에서 흐르지 않는다 */float s=smoothstep(.45,.9,normalize(vON).y)*smoothstep(-.2,.5,up)*uSnow*.5*(1.-skG)*smoothstep(.35,.6,texture2D(uNoise,vOP.xz*1.7+vOP.y).b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.82,.88),s);}
    #endif`,sss:1}
};
const LPP=(()=>{const a=THREE.ShaderChunk.lights_physical_pars_fragment,k='reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',b=a.replace(k,'{vec3 wr=clamp((vec3(dot(geometryNormal,directLight.direction))+vec3(.34,.13,.07))/vec3(1.34,1.13,1.07),0.,1.);reflectedLight.directDiffuse+=mix(irradiance,wr*directLight.color,skG)*BRDF_Lambert(material.diffuseColor);}');if(a===b)throw Error('빛 셰이더가 바뀌었다');return'float skG=0.;\n'+b})();
function mat(kind,p={},def={}){const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.92,metalness:0,vertexColors:true},p)),k=KIND[kind];m.defines=Object.assign(m.defines||{},def);
  m.onBeforeCompile=s=>{for(const n in U)s.uniforms[n]=U[n];
    s.vertexShader=s.vertexShader.replace('#include <fog_pars_vertex>','varying vec3 vWP;varying vec3 vOP;varying vec3 vON;varying vec2 vLy;uniform mat4 uCamW;uniform float uTime;uniform float uWind;\n#ifdef SEA\nuniform float uShore;varying float vCrest;\n#endif\n#include <fog_pars_vertex>')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(k.vert||'')+(def.SEA?`{float x=transformed.x,z=transformed.z,h=0.;float f=smoothstep(uShore,uShore+34.,z);
        h+=sin(x*.11+uTime*1.05)*.3+sin(z*.15-uTime*1.3+x*.04)*.34+sin(x*.31-z*.23+uTime*1.9)*.13+sin(z*.52+x*.2+uTime*2.6)*.07;vCrest=h*1.4;transformed.y+=h*(.12+.88*f);}`:''))
      .replace('#include <fog_vertex>','vWP=(uCamW*mvPosition).xyz;'+(kind==='body'?'vOP=position;':'vOP=transformed;')+'vON=normal;vLy=uv;\n#include <fog_vertex>');
    s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>',GLSL+(def.SEA?'varying float vCrest;uniform vec2 uBoat;uniform float uShore;\n':'')+'#include <fog_pars_fragment>')
      .replace('#include <color_fragment>','#include <color_fragment>\n'+k.map).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+k.rough)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+k.norm).replace('#include <fog_fragment>',FOGF);if(k.sss)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>\n',''),s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',LPP)};
  m.customProgramCacheKey=()=>kind+JSON.stringify(def);return m}
const MAT={
  ground:mat('ground',{roughness:.96}),matte:mat('matte',{},{SNOWY:1}),wood:mat('matte',{roughness:.95},{SNOWY:1,UVL:'12.'}),bark:mat('matte',{},{SNOWY:1,UVL:'13.'}),tile:mat('matte',{roughness:.9},{SNOWY:1,UVL:'14.'}),
  metal:mat('matte',{roughness:.68,metalness:.5},{SNOWY:1}),veh:mat('matte',{roughness:.86,metalness:.28},{SNOWY:1}),glass:mat('plain',{roughness:.12,metalness:.3}),glow:new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),
  win:new THREE.MeshBasicMaterial({map:T.win,vertexColors:true,fog:true}),
  water:mat('water',{roughness:.07,metalness:.02,transparent:false}),sea:mat('water',{roughness:.12},{SEA:1}),
  grass:mat('leaf',{map:T.grass,alphaTest:.3,alphaToCoverage:true,side:THREE.DoubleSide,roughness:1}),pine:mat('leaf',{map:T.pine,alphaTest:.3,alphaToCoverage:true,side:THREE.DoubleSide,roughness:1}),wire:mat('plain',{map:T.wire,alphaTest:.3,side:THREE.DoubleSide,metalness:.4,roughness:.6}),
};

/* 겹마다 1m에 몇 번 되풀이하는가 */const LS=[.45,.5,.4,.3,.5,.4,.3,.35,3.2,.33,.36,.5,.6,.8,.5,.9,.7,.5,.5,.6];
/* ───────── 정점 모으기: 정적인 소품을 재질별로 한 덩어리로 합친다 ───────── */
/* 둥근 덩어리의 거친 겉껍질: 제 꼭짓점 몇 개만 골라 잇는다(멀리서, 그리고 그림자용) */
function hullLo(g,dirs){const P=g.attributes.position,v=[],ids=[];for(const d of dirs){let b=-1e9,k=0;for(let i=0;i<P.count;i++){const q=P.getX(i)*d[0]+P.getY(i)*d[1]+P.getZ(i)*d[2];if(q>b+1e-6){b=q;k=i}}const p=[P.getX(k),P.getY(k),P.getZ(k)];if(!v.some(a=>hyp(a[0]-p[0],a[1]-p[1],a[2]-p[2])<1e-4)){v.push(p);ids.push(k)}}
  const w=v.map((p,i)=>p.map((x,j)=>x*(1+1e-4*((i*7+j*3)%5)))),n=w.length,o=[];for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)for(let c=b+1;c<n;c++){const A=w[a],B=w[b],C_=w[c],u=[0,1,2].map(i=>B[i]-A[i]),t=[0,1,2].map(i=>C_[i]-A[i]),N=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]];let p=0,m=0;for(let k=0;k<n;k++)if(k!==a&&k!==b&&k!==c){const d=N[0]*(w[k][0]-A[0])+N[1]*(w[k][1]-A[1])+N[2]*(w[k][2]-A[2]);d>0?p++:m++}if(!p)o.push(ids[a],ids[b],ids[c]);else if(!m)o.push(ids[a],ids[c],ids[b])}
  g.userData.lo=o;return g}
const HD8=[];for(const x of[1,-1])for(const y of[1,-1])for(const z of[1,-1])HD8.push([x,y,z]);const HD14=[...HD8,[2,0,0],[-2,0,0],[0,2,0],[0,-2,0],[0,0,2],[0,0,-2]],HDC=[];for(let i=0;i<7;i++)for(const y of[1,-1])HDC.push([Math.cos(i/7*TAU),y,Math.sin(i/7*TAU)]);
class Batch{constructor(){this.g={}}
  add(key,geo,m,col=[1,1,1],o={}){const b=this.g[key]||(this.g[key]={p:[],n:[],u:[],c:[],i:[],l:[]}),P=geo.attributes.position,N=geo.attributes.normal,UV=geo.attributes.uv,Cc=geo.attributes.color,v=_v,n=_n,base=b.p.length/3;_nm.getNormalMatrix(m);if(key==='brick'){throw Error('brick')}const me=m.elements,ts=key==='matte'||key==='metal'||key==='veh',ly=ts?LY[o.ly]??(key==='matte'?10:16):0,lk=o.ls||LS[ly]||.5,wd=key==='wood';let wa=0,wb=1,wc=2,wl=null;if(wd){if(!geo.boundingBox)geo.computeBoundingBox();const q=geo.boundingBox,z=[hyp(me[0],me[1],me[2]),hyp(me[4],me[5],me[6]),hyp(me[8],me[9],me[10])];wl=[z[0],z[1],z[2]];const e=[(q.max.x-q.min.x)*z[0],(q.max.y-q.min.y)*z[1],(q.max.z-q.min.z)*z[2]];wa=e[0]>=e[1]&&e[0]>=e[2]?0:e[1]>=e[2]?1:2;wb=(wa+1)%3;wc=(wa+2)%3}const ofs=wd?hash(Math.round(me[12]*7+me[13]*31),Math.round(me[14]*7)):0;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);n.fromBufferAttribute(N,i).applyMatrix3(_nm).normalize();b.p.push(v.x,v.y,v.z);b.n.push(n.x,n.y,n.z);if(ts)b.u.push(ly,lk);else if(wd){const q=[P.getX(i)*wl[0],P.getY(i)*wl[1],P.getZ(i)*wl[2]],r=[Math.abs(N.getX(i)),Math.abs(N.getY(i)),Math.abs(N.getZ(i))];b.u.push(q[wa]*.55+ofs*3,(r[wb]>r[wc]?q[wc]:q[wb]+.31)*.9+ofs)}else if(key==='win'){b.u.push((UV.getX(i)+(o.wn&1))*.5,(UV.getY(i)+(o.wn>>1&1))*.5)}else if(key==='bark')b.u.push(UV.getY(i),UV.getX(i)*5);else b.u.push(UV?UV.getX(i)*(o.us||1):0,UV?UV.getY(i)*(o.vs||o.us||1):0);
      let k=1;if(o.ao!==undefined)k=lerp(.52,1,smooth(o.ao-.05,o.ao+(o.aoh||.9),v.y));if(o.jit)k*=1-o.jit/2+hash(Math.round(v.x*9),Math.round(v.y*9+v.z*31))*o.jit;
      const c0=Cc?Cc.getX(i):1,c1=Cc?Cc.getY(i):1,c2=Cc?Cc.getZ(i):1;b.c.push(col[0]*k*c0,col[1]*k*c1,col[2]*k*c2)}
    if(geo.index)for(let i=0;i<geo.index.count;i++)b.i.push(base+geo.index.getX(i));else for(let i=0;i<P.count;i++)b.i.push(base+i);const lo=geo.userData.lo;if(lo)for(const i of lo)b.l.push(base+i);else for(let i=b.i.length-(geo.index?geo.index.count:P.count);i<b.i.length;i++)b.l.push(b.i[i])}
  geo(key){const b=this.g[key],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setIndex(b.i);if(b.l.length<b.i.length*.8){const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(b.l);g.userData.far=h}return g}
  build(parent,o={}){const out=[];for(const k in this.g){const g=this.geo(k),m=new THREE.Mesh(g,o.mats?.[k]||MAT[k]);m.castShadow=k!=='glass'&&k!=='glow'&&k!=='win'&&o.cast!==false;m.receiveShadow=k!=='glow';g.computeBoundingSphere();if(g.userData.far){g.userData.far.boundingSphere=g.boundingSphere;m.userData.hi=g;m.userData.lo=g.userData.far}parent.add(m);out.push(m)}this.g={};return out}}
/* 자리별로 나눠 담는 묶음: 화면 밖 구역은 통째로 건너뛴다 */
class CBatch{constructor(){this.c=new Map()}add(key,geo,m,col,o){const e=m.elements;const k=Math.floor(e[12]/62)*4096+Math.floor(e[14]/62);let b=this.c.get(k);if(!b)this.c.set(k,b=new Batch());b.add(key,geo,m,col,o)}build(p,o){const out=[];for(const b of this.c.values())for(const m of b.build(p,o))if(m.material!==MAT.glow)out.push(m);this.c.clear();return out}}
const _v=new V3(),_n=new V3(),_nm=new THREE.Matrix3(),_q=new Q4(),_s=new V3(),_e=new THREE.Euler();
const TM=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new M4().compose(new V3(x,y,z),new Q4().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new V3(sx,sy,sz));
const G={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,14),cylLo:new THREE.CylinderGeometry(1,1,1,8),sph:new THREE.SphereGeometry(1,14,10),cone:new THREE.ConeGeometry(1,1,12),ico:new THREE.IcosahedronGeometry(1,1),plane:new THREE.PlaneGeometry(1,1),tor:new THREE.TorusGeometry(1,.16,8,20)};
hullLo(G.cyl,HDC);hullLo(G.sph,HD14);hullLo(G.ico,HD14);G.tor.userData.lo=[];
/* 모서리를 깎은 상자 */
function bev(w,h,d,b=.02){const g=new THREE.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const f=(a,s)=>{const t=a/(s/2);return Math.abs(t)>.9?Math.sign(a)*s/2:Math.sign(a)*(s/2-b)};
    let x=f(v.x,w),y=f(v.y,h),z=f(v.z,d);const ex=Math.abs(x)>w/2-1e-6,ey=Math.abs(y)>h/2-1e-6,ez=Math.abs(z)>d/2-1e-6,n=ex+ey+ez;if(n>1){const k=n===2?.3:.42;if(ex)x-=Math.sign(x)*b*k;if(ey)y-=Math.sign(y)*b*k;if(ez)z-=Math.sign(z)*b*k}p.setXYZ(i,x,y,z)}
  g.computeVertexNormals();return g}
/* 옆모습(폴리곤)을 두께만큼 밀어낸 덩어리. 점은 [앞뒤, 위아래], 앞이 -z */
function ext(pts,w,b=.004,seg=2){const s=new THREE.Shape();s.moveTo(-pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const q=pts[i];q.length>2?s.quadraticCurveTo(-q[2],q[3],-q[0],q[1]):s.lineTo(-q[0],q[1])}
  const g=new THREE.ExtrudeGeometry(s,{depth:w-b*2,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:seg,curveSegments:8});g.translate(0,0,-w/2+b);g.rotateY(PI/2);
  const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getZ(i)*1.6+p.getX(i)*.3,p.getY(i)*3+p.getX(i)*2);return g}
function cylZ(r1,r2,z1,z2,seg=14){const g=new THREE.CylinderGeometry(r2,r1,z1-z2,seg);g.rotateX(-PI/2);g.translate(0,0,(z1+z2)/2);return g}
/* 점들을 잇는 관 */
function tube(pts,r,seg=8,n=0,closed=false){const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p)),closed);return new THREE.TubeGeometry(c,n||pts.length*4,r,seg,closed)}

/* ───────── 하늘 ───────── */
const SKY={uTop:{value:new Col()},uHor:{value:new Col()},uGlow:{value:new Col()},uCl:{value:new Col()},uSun:U.uSun,uTime:U.uTime,uNoise:U.uNoise,uCov:{value:.5},uStar:{value:0},uDisc:{value:1},uFl:{value:0}};
const skyMat=new THREE.ShaderMaterial({uniforms:SKY,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`varying vec3 vD;uniform vec3 uTop,uHor,uGlow,uCl,uSun;uniform float uTime,uCov,uStar,uDisc,uFl;uniform sampler2D uNoise;
  void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(y,.52));float s=max(dot(d,normalize(uSun)),0.);
   c+=uGlow*(pow(s,5.)*.35+pow(s,40.)*.7)*(1.-y*.4);c+=uGlow*smoothstep(.9994,.9998,s)*9.*uDisc;
   if(uStar>0.){vec3 g=d*64.;vec3 i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec3(127.1,311.7,74.7)))*43758.5);c+=step(.972,h)*smoothstep(.2,.04,length(f))*uStar*(.25+.75*fract(h*917.))*smoothstep(.03,.25,d.y);}
   if(d.y>.005){vec2 p=d.xz/(d.y+.16);float a=texture2D(uNoise,p*.055+uTime*.0011).r,b=texture2D(uNoise,p*.17-uTime*.0017).r,e=texture2D(uNoise,p*.5+uTime*.002).b;float n=a*.58+b*.29+e*.13;
    float m=smoothstep(1.-uCov,1.-uCov+.24,n)*smoothstep(.0,.16,d.y);float lit=clamp((texture2D(uNoise,p*.055+normalize(uSun).xz*.02+uTime*.0011).r-a)*-3.+.62,0.,1.);
    c=mix(c,uCl*(.5+.75*lit)+uGlow*pow(s,6.)*.7,m*.9);}
   c+=uFl*vec3(1.,.55,.25)*exp(-y*9.);gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),skyMat);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const pmrem=new THREE.PMREMGenerator(renderer);let envRT=null;
const envGround=new THREE.Mesh(new THREE.CircleGeometry(60,20),new THREE.MeshBasicMaterial({color:0x333333,side:THREE.DoubleSide}));envGround.rotation.x=-PI/2;envGround.position.y=-1.5;
const ENV={};/* 현재 하늘 설정 */
function setSky(o,rebuild=true){Object.assign(ENV,o);SKY.uTop.value.set(o.top);SKY.uHor.value.set(o.hor);SKY.uGlow.value.set(o.glow).multiplyScalar(o.glowK??1);SKY.uCl.value.set(o.cloud);SKY.uCov.value=o.cov??.5;SKY.uStar.value=o.star||0;SKY.uDisc.value=o.disc??1;
  U.uSun.value.set(...o.sun).normalize();sun.color.set(o.sunC);sun.intensity=o.sunI;hemi.color.set(o.amb);hemi.groundColor.set(o.gnd);hemi.intensity=o.ambI;
  scene.fog.color.set(o.fog);scene.fog.density=o.fogD;U.uSunFog.value.set(o.fogSun??o.fog);U.uFogH.value.set(o.fogY??0,o.fogK??.02);
  POST.u.uExp.value=(o.exp??1)*1.75;POST.u.uTint.value.set(...(o.tint||[1,1,1]));POST.u.uSat.value=o.sat??1;POST.u.uCon.value=o.con??1;POST.u.uLift.value.set(...(o.lift||[0,0,0]));POST.u.uBloom.value=o.bloom??.5;U.uWet.value=o.wet||0;U.uSnow.value=o.snow||0;U.uWind.value=o.wind??.6;
  vmHemi.color.copy(hemi.color);vmHemi.groundColor.copy(hemi.groundColor);
  if(rebuild){const s=new THREE.Scene();const sk=new THREE.Mesh(sky.geometry,skyMat);s.add(sk);envGround.material.color.set(o.gnd).multiplyScalar(.8);s.add(envGround);if(envRT)envRT.dispose();envRT=pmrem.fromScene(s,0,.1,1000);scene.environment=envRT.texture;vmScene.environment=envRT.texture;s.remove(envGround)}
  for(const k in MAT)if(MAT[k].envMapIntensity!==undefined)MAT[k].envMapIntensity=o.envI??.5;MAT.water.envMapIntensity=MAT.sea.envMapIntensity=o.waterI??1}

/* ───────── 후처리: 번짐 + 필름 색보정 + 피격·폭발 효과 ───────── */
const POST={u:{t:{value:null},b1:{value:null},b2:{value:null},uExp:{value:1},uTint:{value:new V3(1,1,1)},uSat:{value:1},uCon:{value:1},uLift:{value:new V3()},uBloom:{value:.5},uHurt:{value:0},uSup:{value:0},uWhite:{value:0},uFade:{value:0},uT:{value:0},uSunP:{value:new THREE.Vector3(0,0,0)},uCold:{value:0},uAsp:{value:1.7}}};
{const vs=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,q=new THREE.PlaneGeometry(2,2);POST.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);POST.mesh=new THREE.Mesh(q);POST.mesh.frustumCulled=false;POST.sc=new THREE.Scene();POST.sc.add(POST.mesh);
 const sm=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 v;\n'+f,depthTest:false,depthWrite:false});
 POST.bright=sm({t:{value:null},d:{value:new THREE.Vector2()},uExp:POST.u.uExp},`uniform sampler2D t;uniform vec2 d;uniform float uExp;void main(){vec3 c=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)c+=min(texture2D(t,v+vec2(x,y)*d*1.4).rgb,vec3(14.));c/=9.;float l=max(c.r,max(c.g,c.b))*uExp;gl_FragColor=vec4(c*smoothstep(.75,1.7,l),1.);}`);
 POST.blur=sm({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`);
 POST.final=sm(POST.u,`uniform sampler2D t,b1,b2;uniform float uExp,uSat,uCon,uBloom,uHurt,uSup,uWhite,uFade,uT,uCold,uAsp;uniform vec3 uTint,uLift,uSunP;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
  void main(){vec2 c=v-.5;float r=dot(c*vec2(uAsp*.62,1.),c*vec2(uAsp*.62,1.));float sp=uSup*r*.02+uHurt*r*.012;vec3 a=sp>.0004?vec3(texture2D(t,v+c*sp).r,texture2D(t,v).g,texture2D(t,v-c*sp).b):texture2D(t,v).rgb;
   if(uSup>.05||uHurt>.05){vec3 s=a;float k=(uSup*.9+uHurt*.5)*smoothstep(.06,.34,r);for(int i=1;i<5;i++)s+=texture2D(t,v-c*float(i)*.016*k).rgb;a=s/5.;}
   vec3 g=texture2D(b1,v).rgb,w=texture2D(b2,v).rgb;a+=g*uBloom*.55+w*uBloom*.75;
   if(uSunP.z>.01){vec2 d=(uSunP.xy-v)/14.;vec2 p=v;vec3 s=vec3(0.);for(int i=0;i<14;i++){p+=d;s+=texture2D(b1,p).rgb*(1.-float(i)/14.);}a+=s*uSunP.z*.075;}
   a=aces(a*uExp*uTint);a=pow(a,vec3(1./2.2));
   float l=dot(a,vec3(.3,.59,.11));a=mix(vec3(l),a,uSat*(1.-uHurt*.55)*(1.-uCold*.5));a=(a-.5)*uCon+.5;a+=uLift*(1.-l);
   a*=1.-r*.62;a=mix(a,vec3(.34,.02,.01)*(.35+l),smoothstep(.10,.52,r)*uHurt*.85);
   if(uCold>.02){float n=fract(sin(dot(floor(v*vec2(uAsp,1.)*130.),vec2(12.9,78.2)))*4375.5);a=mix(a,vec3(.82,.9,.98)*(.8+.2*n),smoothstep(.34-.2*uCold+n*.04,.55,r)*uCold*.8);}
   a+=(h(v*917.+fract(uT*7.3))-.5)*.032*(1.-l*.6);a=mix(a,vec3(1.,.97,.9),uWhite);a*=1.-uFade;gl_FragColor=vec4(a,1.);}`);
}
const rt=(w,h,s=0,d=false)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s,depthBuffer:d,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
const VIEW={w:0,h:0,k:1,tier:clamp(store.get('tier',0),0,4),/* 단계마다의 선명도 */scale(){return[1,.88,.78,.69,.6][this.tier]}};
function resize(){const pr=Math.min(window.devicePixelRatio||1,[1.25,1.6,2][OPT.q]);const r=$('#root').getBoundingClientRect(),rot=document.body.classList.contains('rot');const W=rot?r.height:r.width,H=rot?r.width:r.height;if(!W||!H)return;VIEW.w=W;VIEW.h=H;
  const w=Math.max(2,Math.round(W*pr*VIEW.scale())),h=Math.max(2,Math.round(H*pr*VIEW.scale()));renderer.setPixelRatio(1);renderer.setSize(w,h,false);
  for(const k of['m','a','b','c','e'])POST[k]?.dispose();POST.m=rt(w,h,OPT.q>0?VIEW.tier>1?2:4:0,true);const q=(d)=>[Math.max(2,w/d|0),Math.max(2,h/d|0)];POST.a=rt(...q(4));POST.b=rt(...q(4));POST.c=rt(...q(12));POST.e=rt(...q(12));
  cam.aspect=vmCam.aspect=W/H;POST.u.uAsp.value=W/H;cam.updateProjectionMatrix();vmCam.updateProjectionMatrix()}
function blit(m,src,dst,dx,dy){POST.mesh.material=m;if(m.uniforms.t)m.uniforms.t.value=src;if(m.uniforms.d)m.uniforms.d.value.set(dx,dy);renderer.setRenderTarget(dst);renderer.render(POST.sc,POST.cam)}
function setQuality(){U.uSQ.value=OPT.q>1?1:0;const s=VIEW.tier>2?1024:[1024,1536,2048][OPT.q];if(sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}resize()}
const SH=44;{const c=sun.shadow.camera;c.left=c.bottom=-SH;c.right=c.top=SH;c.near=1;c.far=260;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05}
function render(){renderer.info.reset();
  /* 그림자는 보는 쪽 앞을 중심으로, 텍셀에 맞춰 옮겨 떨림을 막는다 */
  const f=new V3(-Math.sin(cam.rotation.y),0,-Math.cos(cam.rotation.y)).multiplyScalar(SH*.62).add(cam.position),tx=SH*2/sun.shadow.mapSize.x;
  const d=sunDir.y<.12?new V3(sunDir.x,.12,sunDir.z).normalize():sunDir;f.x=Math.round(f.x/tx)*tx;f.z=Math.round(f.z/tx)*tx;f.y=Math.round(cam.position.y);sun.target.position.copy(f);sun.position.copy(f).addScaledVector(d,130);sun.target.updateMatrixWorld();
  vmSun.color.copy(sun.color);vmSun.position.copy(sunDir).applyQuaternion(_q.copy(cam.quaternion).invert());vmHemi.intensity=hemi.intensity;
  sky.position.copy(cam.position);
  renderer.setRenderTarget(POST.m);renderer.clear();renderer.render(scene,cam);
  if(vmRoot.visible){renderer.clearDepth();const a=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.render(vmScene,vmCam);renderer.shadowMap.autoUpdate=a}
  const w=POST.m.width,h=POST.m.height;blit(POST.bright,POST.m.texture,POST.a,1/w*2,1/h*2);blit(POST.blur,POST.a.texture,POST.b,4/w,0);blit(POST.blur,POST.b.texture,POST.a,0,4/h);
  blit(POST.blur,POST.a.texture,POST.c,10/w,0);blit(POST.blur,POST.c.texture,POST.e,0,14/h);blit(POST.blur,POST.e.texture,POST.c,22/w,0);blit(POST.blur,POST.c.texture,POST.e,0,22/h);
  const u=POST.u;u.b1.value=POST.a.texture;u.b2.value=POST.e.texture;
  const sp=_v.copy(U.uSun.value).multiplyScalar(500).add(cam.position).project(cam);const on=OPT.q>0&&sp.z<1&&Math.abs(sp.x)<1.3&&Math.abs(sp.y)<1.4;u.uSunP.value.set(sp.x*.5+.5,sp.y*.5+.5,on?(ENV.rays??.6)*smooth(1.4,.6,Math.max(Math.abs(sp.x),Math.abs(sp.y))):0);
  blit(POST.final,POST.m.texture,null,0,0)}
const sunDir=new V3(0,1,0);
/* 그림자 지도를 그릴 때만 가벼운 겉껍질로 바꿔 끼운다. 그림자 모양은 거의 같고 면은 훨씬 적다 */
{const R_=renderer.shadowMap.render;renderer.shadowMap.render=function(l,s,c){if(s!==scene||!this.autoUpdate&&!this.needsUpdate)return R_.call(this,l,s,c);const b=[];const sw=(m,g)=>{if(g&&m.geometry!==g){b.push(m,m.geometry);m.geometry=g}};
  for(const c of W.ch)if(c.m.visible)sw(c.m,c.m.userData.lo);for(const t in VATS)for(const m of VATS[t].m)if(m.visible&&m.castShadow)sw(m,m.sg);for(const m of men){const r=m.rig;if(!r.mesh.geometry||!r.mesh.castShadow)continue;const L=r.L<1?2:Math.min(3,r.L+1);if(L>r.L){sw(r.mesh,bodyG(r.type,L));sw(r.hm,headGeo(r.face,L))}}
  R_.call(this,l,s,c);for(let i=0;i<b.length;i+=2)b[i].geometry=b[i+1]}}

/* ───────── 입자 ───────── */
class PSys{constructor(n,add){this.n=n;this.a=[];this.add=add;const g=this.g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
    const mk=(k,s)=>{const b=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);return b};this.P=mk('iP',4);this.D=mk('iD',4);this.C=mk('iC',4);g.instanceCount=0;
    this.m=new THREE.ShaderMaterial({uniforms:{t:{value:T.fx},uSun:U.uSun,uSunFog:U.uSunFog,uFC:{value:scene.fog.color},uFD:{value:.01}},transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,
      vertexShader:`attribute vec4 iP,iD,iC;varying vec2 vU;varying vec4 vC;varying float vZ;void main(){float c=cos(iD.x),s=sin(iD.x);vec2 q=mat2(c,s,-s,c)*position.xy*iP.w;vec4 m=viewMatrix*vec4(iP.xyz,1.);
        m.xy+=q;vZ=-m.z;gl_Position=projectionMatrix*m;float k=iD.y;vec2 uv=position.xy*.5+.5;vU=(vec2(mod(k,4.),1.-floor(k/4.))+uv)*vec2(.25,.5);vC=iC;}`,
      fragmentShader:`uniform sampler2D t;uniform vec3 uFC;uniform float uFD;varying vec2 vU;varying vec4 vC;varying float vZ;void main(){vec4 c=texture2D(t,vU);float f=exp(-uFD*uFD*vZ*vZ);float a=c.a*vC.a*smoothstep(.1,1.2,vZ);
        ${add?'gl_FragColor=vec4(c.rgb*vC.rgb*a*f,a);':'gl_FragColor=vec4(mix(uFC,c.rgb*vC.rgb,f),a);'}}`});
    this.mesh=new THREE.Mesh(g,this.m);this.mesh.frustumCulled=false;this.mesh.renderOrder=add?6:5;scene.add(this.mesh)}
  /* o: p,v,life,s0,s1,col,a,k(무늬),rot,vr,grav,drag */
  put(o){if(this.a.length>=this.n)this.a.shift();o.t=0;o.rot=o.rot??Math.random()*TAU;this.a.push(o)}
  tick(dt){const L=this.a;let j=0;for(let i=0;i<L.length;i++){const p=L[i];p.t+=dt;if(p.t>=p.life)continue;const d=Math.exp(-(p.drag??1)*dt);p.vx*=d;p.vy=p.vy*d-(p.grav||0)*dt;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=(p.vr||0)*dt;L[j++]=p}L.length=j;
    const P=this.P.array,D=this.D.array,C=this.C.array;for(let i=0;i<j;i++){const p=L[i],u=p.t/p.life,a=i*4;P[a]=p.x;P[a+1]=p.y;P[a+2]=p.z;P[a+3]=lerp(p.s0,p.s1,p.ease?1-Math.pow(1-u,3):u);D[a]=p.rot;D[a+1]=p.k;D[a+2]=0;
      const f=p.fi?Math.min(1,u/p.fi):1;C[a]=p.c[0];C[a+1]=p.c[1];C[a+2]=p.c[2];C[a+3]=p.a*f*Math.pow(1-u,p.fo??1.2)}
    this.g.instanceCount=j;for(const b of[this.P,this.D,this.C]){b.needsUpdate=true;b.clearUpdateRanges?.();b.addUpdateRange?.(0,j*4)}this.m.uniforms.uFD.value=scene.fog.density*.8}}
const SMK=new PSys(420,false),GLO=new PSys(300,true);
const fxk=()=>[.55,.8,1][OPT.q];
const amb=()=>{const l=Math.max(.05,(hemi.intensity*(hemi.color.r+hemi.color.g+hemi.color.b)/3)*.55+sun.intensity*Math.max(sunDir.y,.15)*(sun.color.g)*.22);return Math.min(l,1.4)};
const FX={
  smoke(p,n,s,col,o={}){const L=amb();n=Math.ceil(n*fxk());for(let i=0;i<n;i++){const a=Math.random()*TAU,r=Math.random()*(o.sp??1);SMK.put({x:p.x+Math.cos(a)*r*.4,y:p.y+Math.random()*.3,z:p.z+Math.sin(a)*r*.4,vx:Math.cos(a)*r+(o.wx||0),vy:(o.up??1)*(.5+Math.random()),vz:Math.sin(a)*r+(o.wz||0),life:(o.life??2)*(.7+Math.random()*.6),s0:s*(o.g0??.35),s1:s*(.8+Math.random()*.5),c:[col[0]*L,col[1]*L,col[2]*L],a:o.a??.5,k:Math.floor(Math.random()*4),vr:(Math.random()-.5)*.7,grav:o.grav||0,drag:o.drag??1.4,ease:1,fi:o.fi??.06})}},
  spark(p,n,o={}){for(let i=0;i<n;i++){const a=Math.random()*TAU,e=Math.random()*1.4,s=(o.sp??7)*(.3+Math.random());GLO.put({x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*Math.cos(e)*s,vy:Math.sin(e)*s,vz:Math.sin(a)*Math.cos(e)*s,life:(o.life??.4)*(.4+Math.random()),s0:o.s??.05,s1:.01,c:o.c||[4,2.1,.7],a:1,k:5,grav:9,drag:.8})}},
  impact(p,n,kind){const c=kind==='wood'?[.45,.33,.2]:kind==='metal'?[.4,.4,.4]:kind==='stone'?[.62,.6,.56]:W.dust;if(kind==='metal'||(kind==='stone'&&Math.random()<.4))FX.spark(p,5,{sp:5,life:.25});
    const L=amb();for(let i=0;i<3;i++)SMK.put({x:p.x+n.x*.05,y:p.y+n.y*.05,z:p.z+n.z*.05,vx:n.x*1.6+(Math.random()-.5)*1.4,vy:n.y*1.8+Math.random()*1.5,vz:n.z*1.6+(Math.random()-.5)*1.4,life:.5+Math.random()*.4,s0:.06,s1:.4+Math.random()*.3,c:[c[0]*L,c[1]*L,c[2]*L],a:.5,k:i,drag:3,ease:1});
    for(let i=0;i<3;i++)SMK.put({x:p.x,y:p.y,z:p.z,vx:n.x*2+(Math.random()-.5)*3,vy:n.y*2+Math.random()*3,vz:n.z*2+(Math.random()-.5)*3,life:.5,s0:.035,s1:.03,c:[c[0]*L*.5,c[1]*L*.5,c[2]*L*.5],a:1,k:6,grav:9.8,drag:.3,fo:.3})},
  muzzle(p,d,s=1){for(let i=0;i<2;i++)GLO.put({x:p.x+d.x*i*.12*s,y:p.y+d.y*i*.12*s,z:p.z+d.z*i*.12*s,vx:0,vy:0,vz:0,life:.05,s0:.28*s*(1-i*.25),s1:.4*s*(1-i*.25),c:[5,3,1.2],a:1,k:7,fo:.4});
    const L=amb();SMK.put({x:p.x+d.x*.2,y:p.y,z:p.z+d.z*.2,vx:d.x*2.2,vy:.35,vz:d.z*2.2,life:.7,s0:.08*s,s1:.55*s,c:[.75*L,.74*L,.7*L],a:.18,k:Math.floor(Math.random()*4),drag:4,ease:1})},
  blood(p,d){const L=amb();for(let i=0;i<3;i++)SMK.put({x:p.x,y:p.y,z:p.z,vx:d.x*1.8+(Math.random()-.5),vy:d.y+Math.random()*.7,vz:d.z*1.8+(Math.random()-.5),life:.35+Math.random()*.2,s0:.05,s1:.26,c:[.24*L,.05*L,.035*L],a:.55,k:i,drag:4,ease:1})},
  boom(p,s=1,o={}){const L=amb(),n=fxk(),d=W.dust,wat=o.water;flash(_v.set(p.x,p.y+1.2,p.z),60*s,0xff9a48,.32,46*s);
    if(!wat){for(let i=0;i<9*n;i++){const a=Math.random()*TAU,r=Math.random()*2.4*s;GLO.put({x:p.x,y:p.y+.4,z:p.z,vx:Math.cos(a)*r*2,vy:2+Math.random()*5*s,vz:Math.sin(a)*r*2,life:.22+Math.random()*.32,s0:.7*s,s1:2.3*s,c:[3.6,1.45,.42],a:.9,k:4,drag:3.5,ease:1})}GLO.put({x:p.x,y:p.y+.8,z:p.z,vx:0,vy:0,vz:0,life:.12,s0:4*s,s1:6*s,c:[5,3,1.5],a:1,k:5});FX.spark(p,16*n,{sp:17*s,life:.8,s:.07})}
    const c=wat?[.8,.86,.88]:d;
    for(let i=0;i<15*n;i++){const a=Math.random()*TAU,r=Math.random();SMK.put({x:p.x+Math.cos(a)*r*.7*s,y:p.y+.2,z:p.z+Math.sin(a)*r*.7*s,vx:Math.cos(a)*r*3.4*s,vy:(5+Math.random()*(wat?14:10))*s,vz:Math.sin(a)*r*3.4*s,life:wat?1.5+Math.random():2+Math.random()*2.2,s0:.6*s,s1:(2.6+Math.random()*2.2)*s,c:[c[0]*L*.8,c[1]*L*.8,c[2]*L*.8],a:.74,k:i%4,vr:(Math.random()-.5),grav:wat?12:5.5,drag:1.5,ease:1,fi:.03})}
    for(let i=0;i<9*n;i++){const a=i/9*TAU+Math.random();SMK.put({x:p.x,y:p.y+.25,z:p.z,vx:Math.cos(a)*7.5*s,vy:.6,vz:Math.sin(a)*7.5*s,life:1.4+Math.random(),s0:.6*s,s1:2.7*s,c:[c[0]*L,c[1]*L,c[2]*L],a:.42,k:i%4,drag:3,ease:1})}
    for(let i=0;i<20*n;i++){const a=Math.random()*TAU,r=2+Math.random()*7;SMK.put({x:p.x,y:p.y+.3,z:p.z,vx:Math.cos(a)*r*s,vy:(5+Math.random()*10)*s,vz:Math.sin(a)*r*s,life:1.4+Math.random(),s0:.07+Math.random()*.11,s1:.06,c:[c[0]*L*.34,c[1]*L*.34,c[2]*L*.34],a:1,k:6,grav:12,drag:.15,vr:8,fo:.2})}
    if(!wat&&!o.lite)for(let i=0;i<4*n;i++)SMK.put({x:p.x+(Math.random()-.5)*s,y:p.y+1,z:p.z+(Math.random()-.5)*s,vx:.4,vy:1.7+Math.random(),vz:.2,life:4+Math.random()*3,s0:1.2*s,s1:4.6*s,c:[.2*L,.19*L,.18*L],a:.42,k:i%4,vr:.2,drag:.5,ease:1,fi:.12});
  }
};
/* 예광탄 */
/* 사람 발밑의 그늘: 흐린 날에도 땅에 발이 붙어 보이게 한다 */
const BLOB={n:180,I:null,init(){const g=new THREE.PlaneGeometry(1,1);g.rotateX(-PI/2);const t=canTex(64,64,(c,w)=>{const q=c.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(0,0,0,.92)');q.addColorStop(.35,'rgba(0,0,0,.55)');q.addColorStop(.7,'rgba(0,0,0,.16)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,64,64)},false);
    this.I=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:t,color:0,transparent:true,opacity:.62,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}),this.n);this.I.frustumCulled=false;this.I.renderOrder=1;this.I.count=0;scene.add(this.I)},
  put(x,y,z,sx,sz,yaw){const i=this.I.count;if(i>=this.n)return;const n=W.slope(x,z,_n);_q.setFromUnitVectors(_s.set(0,1,0),n);_e.set(0,yaw,0);_q.multiply(_q9.setFromEuler(_e));_m9.compose(_v.set(x,y+.025,z),_q,_s.set(sx,1,sz));this.I.setMatrixAt(i,_m9);this.I.count=i+1},
  draw(){if(!this.I)this.init();const c=cam.position,I=this.I;I.count=0;const far=[24,34,46][OPT.q],one=(u,y,dead,cr)=>{const D=hyp(u.x-c.x,u.z-c.z);if(D>far)return;const g=W.stand(u.x,u.z);if(Math.abs(g-y)>.5)return;dead?this.put(u.x,g,u.z,.95,1.75,u.yaw):this.put(u.x,g,u.z,cr?1:.82,cr?1.05:.74,u.yaw)};
    for(const m of men)if(!m.gone&&m.rig.root.visible)one(m,m.y,m.dead,m.rig.cr>.5);for(const u of CR.u)if(u.st!=='ride'&&u.fa>.6)one(u,u.y,u.dead,u.cr);I.visible=I.count>0;I.instanceMatrix.needsUpdate=true}};
const _q9=new Q4(),_m9=new M4();
/* 새 떼: 날갯짓과 맴도는 길을 모두 그래픽 장치가 셈한다 */
const BIRD={m:null,set(o){if(this.m){scene.remove(this.m);this.m.geometry.dispose();this.m.material.dispose();this.m=null}if(!o)return;const[k,n,x,y,z,r]=o,p=[],s=[],w=[];for(let i=0;i<n;i++){const S=[Math.random(),Math.random(),Math.random(),Math.random()];for(const[a,b,c,f]of[[0,0,.3,0],[.07,0,-.1,0],[-.07,0,-.1,0],[-.07,0,-.1,0],[.07,0,-.1,0],[0,0,-.38,0],[.05,0,.1,0],[.62,0,-.06,1],[.05,0,-.12,0],[-.05,0,.1,0],[-.05,0,-.12,0],[-.62,0,-.06,1]]){p.push(a,b,c);s.push(...S);w.push(f)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('s',new THREE.Float32BufferAttribute(s,4));g.setAttribute('f',new THREE.Float32BufferAttribute(w,1));
    this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uTime:U.uTime,C:{value:new V3(x,y,z)},R:{value:r},c:{value:new Col(k==='gull'?'#a9aaa6':'#15161a')},fc:{value:scene.fog.color},fd:{value:scene.fog.density}},vertexShader:`attribute vec4 s;attribute float f;uniform float uTime,R;uniform vec3 C;varying float d;void main(){float a=uTime*(.10+.07*s.x)*(s.w<.5?1.:-1.)+s.y*6.283,r=R*(.35+.75*s.z);vec3 o=C+vec3(cos(a)*r,(s.x-.5)*R*.35+sin(uTime*.4+s.y*9.)*2.,sin(a)*r*.8);float h=-a+(s.w<.5?0.:3.1416);vec3 p=position*(.9+s.z*.5);float g=sin(uTime*(7.+s.x*4.)+s.y*20.);g=mix(g,.25,smoothstep(.2,.8,sin(uTime*.7+s.z*12.)));p.y+=f*abs(p.x)*.75*g;p=vec3(p.x*cos(h)-p.z*sin(h),p.y,p.x*sin(h)+p.z*cos(h));vec4 m=viewMatrix*vec4(o+p,1.);d=length(m.xyz);gl_Position=projectionMatrix*m;}`,fragmentShader:`uniform vec3 c,fc;uniform float fd;varying float d;void main(){float k=1.-exp(-fd*fd*d*d*.6);gl_FragColor=vec4(mix(c,fc,k),1.);}`}));this.m.frustumCulled=false;scene.add(this.m)}};
const TR={n:110,i:0,a:[],m:null,init(){const g=new THREE.BufferGeometry();this.pos=new Float32Array(this.n*18);this.c=new Float32Array(this.n*18);g.setAttribute('position',new THREE.BufferAttribute(this.pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(this.c,3).setUsage(THREE.DynamicDrawUsage));
    this.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide}));this.m.frustumCulled=false;this.m.renderOrder=7;scene.add(this.m);for(let i=0;i<this.n;i++)this.a.push({t:9,L:0})},
  put(a,b,col,w=.022,sp=330){const o=this.a[this.i++%this.n];o.ax=a.x;o.ay=a.y;o.az=a.z;const L=hyp(b.x-a.x,b.y-a.y,b.z-a.z)||1;o.dx=(b.x-a.x)/L;o.dy=(b.y-a.y)/L;o.dz=(b.z-a.z)/L;o.L=L;o.t=0;o.c=col;o.w=w;o.sp=sp},
  tick(dt){const P=this.pos,C=this.c,cp=cam.position;for(let i=0;i<this.n;i++){const o=this.a[i],k=i*18;if(o.t*o.sp-9>o.L||!o.L){for(let j=0;j<18;j++)P[k+j]=0;continue}
      const h=Math.min(o.t*o.sp+3,o.L),t=Math.max(h-7,0);o.t+=dt;const ax=o.ax+o.dx*t,ay=o.ay+o.dy*t,az=o.az+o.dz*t,bx=o.ax+o.dx*h,by=o.ay+o.dy*h,bz=o.az+o.dz*h;
      let sx=o.dy*(bz-cp.z)-o.dz*(by-cp.y),sy=o.dz*(bx-cp.x)-o.dx*(bz-cp.z),sz=o.dx*(by-cp.y)-o.dy*(bx-cp.x);const D=hyp(bx-cp.x,by-cp.y,bz-cp.z),l=(hyp(sx,sy,sz)||1)/(o.w*(1+D*.03));sx/=l;sy/=l;sz/=l;
      const ka=.3*clamp(hyp(ax-cp.x,ay-cp.y,az-cp.z)/9,.04,1),kb=clamp(D/9,.05,1);const v=[ax-sx*ka,ay-sy*ka,az-sz*ka,bx-sx*kb,by-sy*kb,bz-sz*kb,bx+sx*kb,by+sy*kb,bz+sz*kb,ax-sx*ka,ay-sy*ka,az-sz*ka,bx+sx*kb,by+sy*kb,bz+sz*kb,ax+sx*ka,ay+sy*ka,az+sz*ka];for(let j=0;j<18;j++)P[k+j]=v[j];
      for(let j=0;j<6;j++){const f=(j===0||j===3||j===5)?0:1;C[k+j*3]=o.c[0]*f;C[k+j*3+1]=o.c[1]*f;C[k+j*3+2]=o.c[2]*f}}
    this.m.geometry.attributes.position.needsUpdate=true;this.m.geometry.attributes.color.needsUpdate=true}};TR.init();

/* ───────── 비·눈: 카메라 둘레 상자 안에서 되풀이 ───────── */
const WX={m:null,set(kind,k=1){if(this.m){scene.remove(this.m);this.m.geometry.dispose();this.m.material.dispose();this.m=null}if(!kind)return;const rain=kind==='rain',ash=kind==='ash',n=Math.floor((rain?2600:ash?420:2600)*k*[.5,.8,1][OPT.q]),p=[],o=[];
    for(let i=0;i<n;i++){const x=Math.random(),y=Math.random(),z=Math.random(),r=Math.random();for(const q of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){p.push(x,y,z);o.push(q[0],q[1],r)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('o',new THREE.Float32BufferAttribute(o,3));
    this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:U.uTime,uCP:{value:cam.position},c:{value:new Col()},uV:{value:rain?new V3(3,-26,2):ash?new V3(1.2,.5,.4):new V3(9,-3.4,4)}},defines:rain?{RAIN:1}:{},
      vertexShader:`attribute vec3 o;uniform float uTime;uniform vec3 uCP,uV;varying vec2 q;varying float a;void main(){vec3 B=vec3(34.,22.,34.);vec3 p=position*B+uV*uTime*(.8+.4*o.z);
       #ifndef RAIN
       p.x+=sin(uTime*1.3+o.z*40.)*.6;p.z+=cos(uTime*1.1+o.z*30.)*.6;
       #endif
       p=mod(p-uCP+B*.5,B)-B*.5;vec4 m=viewMatrix*vec4(p+uCP,1.);
       #ifdef RAIN
       vec3 d=normalize((viewMatrix*vec4(uV,0.)).xyz);m.xyz+=d*o.y*.34;m.x+=o.x*max(.004,-m.z*.0019);
       #else
       m.xy+=o.xy*(.012+.022*o.z);
       #endif
       q=o.xy;a=smoothstep(17.,9.,length(p))*smoothstep(.4,1.6,-m.z);gl_Position=projectionMatrix*m;}`,
      fragmentShader:`varying vec2 q;varying float a;uniform vec3 c;void main(){
       #ifdef RAIN
       gl_FragColor=vec4(c,a*.42*(1.-q.y*q.y));
       #else
       gl_FragColor=vec4(c,a*.85*smoothstep(1.,.3,length(q)));
       #endif
       }`}));this.m.frustumCulled=false;this.m.renderOrder=8;this.kind=kind;scene.add(this.m)},
  tick(){if(this.m){const l=amb();this.kind==='ash'?this.m.material.uniforms.c.value.setRGB(1.5,.6,.2):this.m.material.uniforms.c.value.setRGB(l*1.5,l*1.56,l*1.66)}}};
