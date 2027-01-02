/* ───────── 렌더러 ───────── */
const canvas=$('#gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.autoClear=false;renderer.info.autoReset=false;
const scene=new THREE.Scene(),vmScene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(68,16/9,.08,1400),vmCam=new THREE.PerspectiveCamera(52,16/9,.008,6);cam.fd=0;{const f=cam.lookAt.bind(cam);cam.lookAt=(x,y,z)=>{const p=cam.position;cam.fd=x.isVector3?x.distanceTo(p):Math.hypot(x-p.x,y-p.y,z-p.z);f(x,y,z)}}
cam.rotation.order='YXZ';
const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xffffff,0x444444,.6);scene.add(hemi);
const vmSun=new THREE.DirectionalLight(0xffffff,2),vmHemi=new THREE.HemisphereLight(0xffffff,0x444444,.6),vmFlash=new THREE.PointLight(0xffc070,0,3,1.5);
vmFlash.position.set(.05,.05,-1);/* 밤이나 그늘에서도 손과 총의 모양은 보이게, 왼 어깨 너머에서 드는 여린 빛. 재장전할 때 조금 밝아진다 */const vmFill=new THREE.DirectionalLight(0xffffff,0);vmFill.position.set(-.75,.85,.9);vmScene.add(vmSun,vmSun.target,vmHemi,vmFlash,vmFill,vmFill.target);
/* 손에 든 총에도 그림자가 진다: 가늠자가 몸통에, 손이 개머리판에 */vmSun.castShadow=true;vmSun.target.position.set(.05,-.10,-.40);{const s=vmSun.shadow,c=s.camera;s.mapSize.set(1024,1024);c.left=c.bottom=-.62;c.right=c.top=.62;c.near=.2;c.far=4;s.bias=-.0006;s.normalBias=.0012;s.radius=2.2}
/* 개수를 바꾸면 셰이더를 다시 컴파일하므로 점광원은 네 개를 돌려 쓴다 */
const flashL=[0,1].map(()=>{const l=new THREE.PointLight(0xffa050,0,40,1.6);scene.add(l);return{l,t:0,d:1,i:0}}),fireL=[0,1].map(()=>{const l=new THREE.PointLight(0xff8a3c,0,16,1.5);scene.add(l);return l});
let flashI=0;const flash=(p,i,col=0xffa050,d=.12,dist=40)=>{const f=flashL[flashI++%2];f.l.position.copy(p);f.l.color.set(col);f.l.distance=dist;f.i=i;f.d=d;f.t=d};
scene.fog=new THREE.FogExp2(0x888888,.01);

/* 보이는 결과는 거의 같게 두고 픽셀마다 드는 셈을 줄인다 */
{const C_=THREE.ShaderChunk,rp=(k,a,b)=>{const q=C_[k].replace(a,b);if(q===C_[k])throw Error('엔진 셰이더가 바뀌었다: '+k);C_[k]=q};
  /* 꺼져 있거나 닿지 않는 불빛은 건너뛴다 */rp('lights_fragment_begin',/(getPointLightInfo\( pointLight[\s\S]*?#endif\s*)(RE_Direct\([^;]*;)/,'$1if(directLight.visible){$2}');
  /* 거친 면의 반사는 이미 구한 둘레 빛으로 대신한다 */rp('lights_fragment_maps','radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );','if(material.roughness>.72)radiance+=iblIrradiance*RECIPROCAL_PI;else radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);');
  /* 거친 것은 해를 마주 볼 때 허옇게 번들거리지 않는다. 셈도 던다 */rp('lights_physical_pars_fragment','reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );','if(material.roughness<.93)reflectedLight.directSpecular+=irradiance*BRDF_GGX(directLight.direction,geometryViewDir,geometryNormal,material)*smoothstep(.93,.55,material.roughness);');
  /* 그림자: 보통 화질까지는 네 점만 읽어 부드럽게 잇는다 */rp('shadowmap_pars_fragment','#ifdef USE_SHADOWMAP','#ifdef USE_SHADOWMAP\nuniform float uSQ;');
  rp('shadowmap_pars_fragment',/#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)([\s\S]*?)#elif defined\( SHADOWMAP_TYPE_VSM \)/,'#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\nif(uSQ<.5){vec2 q=shadowCoord.xy*shadowMapSize-.5,w=fract(q),o=(floor(q)+.5)/shadowMapSize,e=1./shadowMapSize;w=w*w*(3.-2.*w);shadow=mix(mix(texture2DCompare(shadowMap,o,shadowCoord.z),texture2DCompare(shadowMap,o+vec2(e.x,0.),shadowCoord.z),w.x),mix(texture2DCompare(shadowMap,o+vec2(0.,e.y),shadowCoord.z),texture2DCompare(shadowMap,o+e,shadowCoord.z),w.x),w.y);}else{$1}\n#elif defined( SHADOWMAP_TYPE_VSM )')}
const U={uRain:{value:0},uAmb:{value:.5},uDst:{value:new THREE.Vector4(.3,.25,.18,1)},uScN:{value:null},uGC:{value:null},uGN:{value:null},uPat:{value:new V3(0,0,-9)},uSQ:{value:0},uSun:{value:new V3(0,1,0)},uSunFog:{value:new Col(1,1,1)},uFogH:{value:new THREE.Vector2(0,.03)},uCamW:{value:cam.matrixWorld},uTime:{value:0},uWet:{value:0},uSnow:{value:0},uWind:{value:.5},uNoise:{value:null},uNorm:{value:null},uBoat:{value:new THREE.Vector2(0,-999)},uSwell:{value:1},uShore:{value:20},uFlow:{value:new THREE.Vector2()},uPC:{value:null},uPN:{value:null},uGL:{value:new THREE.Vector4(0,1,4,5)},uFill:{value:new Col(0,0,0)},uFS:{value:null},uFM:{value:new M4()},uFk:{value:0},uFP:{value:new THREE.Vector4(1,1,1,1)},uMtn:{value:null},uMtA:{value:.12},uMtS:{value:0},uMtR:{value:.3}};
/* v3.0 산줄기 그림: 철마다 한 장. 거울처럼 이어 붙여 둘레를 돈다 */
const MTN={c:{},k:'',blank:null,H:{summer:[.70,-38],autumn:[.60,-42],winter:[.60,-42],bare:[.52,-42]},
  kind(id){const c=CH[id];if(!c)return'summer';const p=c.pic||PICS[id]||[],m=+((/(\d+)월/.exec(c.d)||[0,0])[1]),y=+((/(\d{4})년/.exec(c.d)||[0,1950])[1]);if(p.includes('g_snw.webp'))return'winter';if(p[0]==='g_ash.webp'||y>1950&&p.includes('g_ash.webp'))return'bare';return m===0||m>=10||m<=3?'autumn':'summer'},
  month(id){const c=CH[id];return c?+((/(\d+)월/.exec(c.d)||[0,12])[1]):8},file(id){return'm_'+this.kind(id)+'.webp'},
  set(k){this.k=k;let t=this.c[k];if(!t){const im=PIC.im('m_'+k+'.webp');if(!im)return U.uMtn.value=this.blank;for(const q in this.c)if(!window.__TEST){this.c[q].dispose();delete this.c[q]}t=this.c[k]=new THREE.Texture(im);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.MirroredRepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;t.needsUpdate=true;t.userData={a:im.height/im.width}}this.t=t;U.uMtR.value=t.userData.a;U.uMtA.value={summer:.115,autumn:.115,winter:.16,bare:.095}[k];return U.uMtn.value=t}};
{const t=MTN.blank=new THREE.DataTexture(new Uint8Array([96,100,84,0]),1,1);t.needsUpdate=true;U.uMtn.value=t}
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
  soot:canTex(128,256,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w*2-1,v=1-y/h,n=fbm(x/w*5+3,y/h*7+1,4),e=.42+.45*Math.sqrt(v),a=smooth(1,.15,Math.abs(u)/e+(n-.5)*.9)*smooth(1,.25,v+(n-.5)*.55)*smooth(0,.04,v)*(.55+.6*n),i=(y*w+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=clamp(a)*235}g.putImageData(im,0,0)}),
  fx:canTex(512,256,(g,w,h)=>{const im=g.createImageData(w,h),S=128;for(let k=0;k<8;k++)for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=(x+.5)/S*2-1,v=(y+.5)/S*2-1,r=hyp(u,v),a=Math.atan2(v,u);let c=1,al=0;
      if(k<5){const n=fbm(u*2.1+k*9,v*2.1+k*5,5),e=smooth(1,.15,r+(n-.5)*1.15);al=e*clamp(n*1.5);c=.55+.5*clamp((n-.2)*1.3-v*.28)}
      else if(k===5){al=Math.pow(clamp(1-r),2.2);c=1}
      else if(k===6){const n=fbm(u*5+3,v*5,3);al=smooth(.78,.42,r+(n-.5)*1.1);c=.5+n*.6}
      else{const wx=u+(fbm(u*3+4,v*3+1,3)-.5)*.5,wy=v+(fbm(u*3+14,v*3+7,3)-.5)*.5,R_=hyp(wx,wy),A_=Math.atan2(wy,wx),s=.26+.5*Math.pow(fbm(Math.cos(A_)*1.9+5,Math.sin(A_)*1.9+2,3),1.6)+.16*Math.pow(Math.abs(Math.cos(A_*1.5+.5)),5);al=Math.pow(clamp(1-R_/s),1.25)*(.6+.8*fbm(u*7+2,v*7+5,3));c=1}
      const X=(k%4)*S+x,Y=(k>>2)*S+y,i=(Y*w+X)*4;im.data[i]=im.data[i+1]=im.data[i+2]=clamp(c)*255;im.data[i+3]=clamp(al*smooth(1,.86,Math.max(Math.abs(u),Math.abs(v))))*255}g.putImageData(im,0,0)},false)
};
/* 사진 스무 장을 겹겹이 쌓은 질감(4×5칸 → 배열). 색은 평균을 1로 맞춰 두어 정점 색이 바탕색이 된다 */
function arrTex(k){const t=new THREE.DataArrayTexture(new Uint8Array(4*20).fill(128),1,1,20);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;AX.job(new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const n=OPT.q===0?256:512,S=im.width/4,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(n*n*4*20);for(let i=0;i<20;i++){g.drawImage(im,(i&3)*S,(i>>2)*S,S,S,0,0,n,n);d.set(g.getImageData(0,0,n,n).data,i*n*n*4)}t.dispose();t.image={data:d,width:n,height:n,depth:20};t.generateMipmaps=true;t.anisotropy=OPT.q===2?8:4;t.needsUpdate=true;ok()};im.onerror=()=>no(Error(k));im.src=AX.url(k)}));return t}
U.uPC.value=arrTex('wcol.webp');U.uPN.value=arrTex('wnrm.jpg');
/* 땅: 장마다 네 겹(바탕·풀·비탈·길)만 큰 그림으로 올린다. 법선 그림의 파랑은 높이 */
const GND={key:'',set(L){const key=L.join()+OPT.q;if(this.key===key)return;this.key=key;const n=OPT.q===0?512:1024;for(const[u,p]of[['uGC','g_'],['uGN','n_']]){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(n*n*16);L.forEach((k,i)=>{g.drawImage(PIC.im(p+k+'.webp'),0,0,n,n);d.set(g.getImageData(0,0,n,n).data,i*n*n*4)});U[u].value?.dispose();const t=U[u].value=new THREE.DataArrayTexture(d,n,n,4);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=[1,2,6][OPT.q];t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null}}}};
T.fx.premultiplyAlpha=false;for(const k of['grass','pine'])T[k].wrapS=T[k].wrapT=THREE.ClampToEdgeWrapping;
{/* 높이 무늬에서 법선 무늬를 뽑는다 */const n=256,s=U.uNoise.value.image.data,h=(x,y)=>{const i=(((y+n)%n)*n+(x+n)%n)*4;return s[i]*.7+s[i+2]*.3};
  U.uNorm.value=dataTex(n,(u,v,x,y)=>[clamp(128+(h(x-1,y)-h(x+1,y))*2.4,0,255),clamp(128+(h(x,y-1)-h(x,y+1))*2.4,0,255),255])}

/* ───────── 재질: 안개(높이·해 방향)와 표면 결을 공통으로 끼워 넣는다 ───────── */
const FOGF=`#ifdef USE_FOG
 {float fd=length(vWP-cameraPosition);float hf=exp(-max(vWP.y-uFogH.x,0.)*uFogH.y);float ff=(1.-exp(-fogDensity*fogDensity*fd*fd*(.35+.65*hf)))*fcap;
 vec3 vd=(vWP-cameraPosition)/max(fd,.001);float sc=pow(max(dot(vd,uSun),0.),7.);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,uSunFog,sc),ff);}
#endif`;
/* 연기·폭발·불길·흙기둥은 미리 셈한 유체 그림책(fx.webp)에서 꺼내 해의 방향대로 빛을 입힌다 */
T.fb=AX.tex('fx.webp',{clamp:true,small:1,an:2,fill:'rgba(0,0,0,0)'});
const FLAME=`vec3 flm(float e){return vec3(2.6*e,1.25*e*e+.16*e,.55*e*e*e)*e;}vec4 fcell(sampler2D t,vec2 o,vec2 n,vec2 z,vec2 u,float f){f=mod(f,n.x*n.y);float r=floor(f/n.x),c=f-r*n.x;return texture2D(t,vec2(o.x+(floor(c+.01)+u.x)*z.x,o.y+(r+1.-u.y)*z.y));}`;
const GLSL=FLAME+`float fcap=1.;precision highp sampler2DArray;uniform sampler2DArray uPC;uniform sampler2DArray uPN;uniform sampler2DArray uGC;uniform sampler2DArray uGN;uniform sampler2D uScN;uniform sampler2D uWv;uniform sampler2D uPo;uniform float uRain;uniform float uAmb;uniform vec4 uDst;uniform vec4 uGL;
#ifndef USE_SHADOWMAP
uniform float uSQ;
#endif
uniform vec3 uFill;varying vec3 vOP;varying vec3 vON;varying vec2 vLy;varying vec3 vWP;uniform vec3 uSun;uniform vec3 uSunFog;uniform vec2 uFogH;uniform float uTime;uniform float uWet;uniform float uSnow;uniform sampler2D uNoise;uniform sampler2D uNorm;
/* 빗방울이 그리는 동그라미 */
vec2 ripl(vec2 p){vec2 o=vec2(0.);for(int i=0;i<2;i++){vec2 q=p*(i==0?1.7:2.9)+float(i)*7.3,c=floor(q),f=fract(q)-.5;float h=fract(sin(dot(c,vec2(41.3,289.1)))*4375.5),t=fract(uTime*1.05+h);vec2 e=f-(vec2(fract(h*57.3),fract(h*131.7))-.5)*.44;float r=length(e),w=r-t*.40;o+=e/max(r,.01)*sin(w*62.)*exp(-w*w*820.)*(1.-t)*smoothstep(0.,.06,t);}return o;}
vec3 bumpN(vec3 P,vec3 N,float h,float k){vec3 sx=dFdx(P),sy=dFdy(P);vec3 r1=cross(sy,N),r2=cross(N,sx);float dt=dot(sx,r1);vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2)*k;return normalize(abs(dt)*N-g);}
vec3 gc(vec2 u,float l,vec2 a,vec2 b){vec3 c=texture(uGC,vec3(u,l)).rgb;return c*c*4.;}
vec3 gn_(vec2 u,float l,vec2 a,vec2 b){vec3 c=texture(uGN,vec3(u,l)).rgb;return vec3(c.x*2.-1.,1.-c.y*2.,c.z);}
float hbl(float w,float a,float b){float m=max(a+1.-w,b+w)-.24,x=max(a+1.-w-m,0.),y=max(b+w-m,0.);return y/(x+y);}
vec3 pc(vec2 u,float l,vec2 a,vec2 b){vec3 c=textureGrad(uPC,vec3(u,l),a,b).rgb;return c*c*4.;}
vec3 tc(vec2 u,float l){vec3 c=texture(uPC,vec3(u,l)).rgb;return c*c*4.;}
vec3 tn(vec2 u,float l){vec3 c=texture(uPN,vec3(u,l)).rgb;return vec3(c.x*2.-1.,1.-c.y*2.,c.z);}
vec3 pn(vec2 u,float l,vec2 a,vec2 b){vec3 c=textureGrad(uPN,vec3(u,l),a,b).rgb;return vec3(c.x*2.-1.,1.-c.y*2.,c.z);}
mat3 tfr(vec3 p,vec3 N,vec2 a,vec2 b,float fd){vec3 q0=dFdx(p),q1=dFdy(p),q1p=cross(q1,N),q0p=cross(N,q0),T=q1p*a.x+q0p*b.x,B=q1p*a.y+q0p*b.y;float d=max(dot(T,T),dot(B,B)),k=d==0.?0.:fd*inversesqrt(d);return mat3(T*k,B*k,N);}\n`;
/* 군복 천의 결: 오늬무늬 능직. 한 판이 4.8cm */
const WEAVE=(()=>{const n=256,h=new Float32Array(n*n),d=new Uint8Array(n*n*4);let r=7;const rn=()=>(r=(r*16807)%2147483647)/2147483647;const jx=Array.from({length:32},rn),jy=Array.from({length:32},rn);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const c=x>>6,u=x&63,s=c&1?1:-1,p=((y+s*u+256)&7)/8,t=((x+(y>>2)*0)&3)/4;h[y*n+x]=Math.pow(Math.sin(PI*p),.7)*(.8+.35*jx[(x>>2)&31]*jy[(y>>3)&31])+.16*Math.sin(PI*2*t)-(u<2||u>61?.35:0)}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const g=(a,b)=>h[((b+n)%n)*n+(a+n)%n],i=(y*n+x)*4;d[i]=clamp(128-(g(x+1,y)-g(x-1,y))*95,0,255);d[i+1]=clamp(128-(g(x,y+1)-g(x,y-1))*95,0,255);d[i+2]=clamp(128+(h[y*n+x]-.62)*95+(rn()-.5)*26,0,255);d[i+3]=255}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();U.uWv={value:WEAVE};
/* 살갗의 결: 잔금으로 나뉜 살결과 모공. 한 판이 4cm */
const PORE=(()=>{const n=256,g=36,h=new Float32Array(n*n),d=new Uint8Array(n*n*4);let r=11;const rn=()=>(r=(r*16807)%2147483647)/2147483647;const px=[],py=[],pd=[],ph=[];for(let i=0;i<g*g;i++){px.push(rn());py.push(rn());pd.push(rn());ph.push(rn())}const s=n/g;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const cx=Math.floor(x/s),cy=Math.floor(y/s);let a=99,b=99,k=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=((cy+j+g)%g)*g+(cx+i+g)%g,dx=(cx+i+px[q])*s-x,dy=((cy+j+py[q])*s-y)*1.15,e=Math.sqrt(dx*dx+dy*dy);if(e<a){b=a;a=e;k=q}else if(e<b)b=e}
    h[y*n+x]=.55*Math.min(1,(b-a)/2.6)+.18*ph[k]-(pd[k]>.45?.85*Math.exp(-a*a/(1.1+2.2*pd[k])):0)}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const G=(a,b)=>h[((b+n)%n)*n+(a+n)%n],i=(y*n+x)*4;d[i]=clamp(128-(G(x+1,y)-G(x-1,y))*105,0,255);d[i+1]=clamp(128-(G(x,y+1)-G(x,y-1))*105,0,255);d[i+2]=clamp(128+(h[y*n+x]-.42)*120,0,255);d[i+3]=255}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();U.uPo={value:PORE};
const KIND={
  /* 땅: 바탕·풀·비탈·길 네 겹을 정점의 무게로 섞는다. 가까이는 촘촘히, 멀리는 크게 */
  ground:{vert:`
    #ifndef PATCH
    {vec2 q=abs(position.xz-uPat.xy);if(max(q.x,q.y)<uPat.z)transformed.y-=.7;}
    #endif
    `,map:`vec2 gp=vWP.xz;float gD=length(vWP-cameraPosition);vec3 wN=normalize(vNormal*mat3(viewMatrix));float gn=texture2D(uNoise,gp*.31).r,gm=texture2D(uNoise,gp*.047+.3).g;vec3 dX=dFdx(vWP),dY=dFdy(vWP);vec2 aX=dX.xz,aY=dY.xz;/* 자리값은 갈래 밖에서 셈해 두어야 비스듬한 면에서도 선명하다 */vec2 u1=gp*.46+.2,u2=gp*.37+.6,u3=vec2(vWP.z,-vWP.y)*.42,u4=vec2(vWP.x,-vWP.y)*.42+.37,u5=gp*1.73;
    vec3 fN=cross(dX,dY);float fY=abs(fN.y)/max(length(fN),1e-9);/* 매끈하게 이은 법선만 보면 급한 턱이 평지로 잡혀 결이 늘어난다. 면의 실제 기울기도 함께 본다 */float wY=min(wN.y,mix(wN.y,fY,.62));float sW=smoothstep(.90,.68,wY+(gn-.5)*.24),kF=smoothstep(8.,46.,gD),near=1.-smoothstep(20.,32.,gD);bool nr=near>0.;
    /* 바탕: 두 크기를 섞어 되풀이를 감춘다 */vec2 u0=gp*.40;vec3 gC=vec3(1.),gQ=vec3(0.,0.,.5);bool fl_=sW<.97;if(fl_){gC=gc(u0,0.,aX,aY);if(kF>.02)gC=mix(gC,gc(gp.yx*.083+.31,0.,aX,aY),.8*kF);if(nr)gQ=gn_(u0,0.,aX,aY);}float gH=gQ.z;
    float w1=clamp(vLy.y*1.25-.1+(gn-.5)*.5,0.,1.)*step(.02,vLy.y),w2=clamp(vLy.x*1.25-.1+(gn-.5)*.5,0.,1.)*step(.02,vLy.x);
    if(fl_&&w1>.05){vec2 u=u1;vec3 q=vec3(0.,0.,.5);if(nr)q=gn_(u,1.,aX*.46,aY*.46);float k=hbl(w1,gH,q.z);vec3 c1=gc(u,1.,aX,aY);if(kF>.02)c1=mix(c1,gc(gp.yx*.11+.7,1.,aX,aY),.7*kF);gC=mix(gC,c1,k);gQ=mix(gQ,q,k);gH=gQ.z;}
    if(fl_&&w2>.05){vec2 u=u2;vec3 q=vec3(0.,0.,.5);if(nr)q=gn_(u,3.,aX*.37,aY*.37);float k=hbl(w2,gH,q.z);gC=mix(gC,gc(u,3.,aX*.37,aY*.37),k);gQ=mix(gQ,q,k);gH=gQ.z;}
    /* 비탈과 참호 벽: 두 옆면에서 따로 입혀 늘어나지 않게 한다 */vec3 gA=vec3(gQ.x,0.,gQ.y)*(1.-sW);
    if(sW>.03){vec2 b=pow(abs(mix(wN.xz,fN.xz/max(length(fN),1e-9)*sign(fN.y+1e-9),.7)),vec2(3.))+1e-6;b/=b.x+b.y;if(uSQ<.5)b=b.x>.5+(gn-.5)*.9?vec2(1.,0.):vec2(0.,1.);vec3 cS=vec3(0.),nS=vec3(0.);float hS=0.;
      if(b.x>.10){vec2 u=u3,a=vec2(dX.z,-dX.y)*.42,d=vec2(dY.z,-dY.y)*.42;cS+=b.x*gc(u,2.,a,d);vec3 q=vec3(0.,0.,.5);if(nr)q=gn_(u,2.,a,d);hS+=b.x*q.z;nS+=b.x*vec3(0.,-q.y,q.x);}
      if(b.y>.10){vec2 u=u4,a=vec2(dX.x,-dX.y)*.42,d=vec2(dY.x,-dY.y)*.42;cS+=b.y*gc(u,2.,a,d);vec3 q=vec3(0.,0.,.5);if(nr)q=gn_(u,2.,a,d);hS+=b.y*q.z;nS+=b.y*vec3(q.x,-q.y,0.);}
      float k=hbl(sW,gH,hS);gC=mix(gC,cS,k);gA=mix(vec3(gQ.x,0.,gQ.y),nS,k);gH=mix(gH,hS,k);sW=k;}
    /* 발치의 잔결 */float gf=1.-smoothstep(2.5,7.,gD);if(gf>.01&&sW<.9){vec2 u=u5;vec3 d=gc(u,0.,aX*1.73,aY*1.73);gC*=mix(1.,clamp(dot(d,vec3(.333)),.45,1.7),gf*.42*(1.-sW));vec3 q=gn_(u,0.,aX*1.73,aY*1.73);gA+=vec3(q.x,0.,q.y)*gf*.45*(1.-sW);}
    diffuseColor.rgb*=gC*mix(.78,1.22,gm)*mix(.9,1.1,gn)*mix(1.,mix(.62,1.12,gH),near);
    /* 먼 산: 골짜기와 숲의 얼룩, 안개 속에서도 남는 산줄기의 결 */float mt_=smoothstep(110.,240.,gD);vec2 mN_=vec2(0.);if(mt_>.01){vec2 m1=gp*.0061,m2=gp*.021+.4;float a=texture2D(uNoise,m1).r,b=texture2D(uNoise,m2).g,cv=a*.62+b*.38;mN_=vec2(texture2D(uNoise,m1+vec2(.018,0.)).r-a,texture2D(uNoise,m1+vec2(0.,.018)).r-a)*4.2+vec2(texture2D(uNoise,m2+vec2(.018,0.)).g-b,texture2D(uNoise,m2+vec2(0.,.018)).g-b)*2.;diffuseColor.rgb*=mix(1.,mix(.48,1.12,smoothstep(.34,.66,cv)),mt_);mN_*=.6;}fcap=mix(1.,(1.-exp(-fogDensity*92.))*(1.-.12*smoothstep(20.,90.,vWP.y)),smoothstep(45.,190.,gD));
    /* v3.0 비탈에는 사진에서 온 골짜기와 바위, 마른 흙을 드리운다 */{float md_=smoothstep(48.,125.,gD)*smoothstep(.012,.10,1.-wN.y);if(md_>.01){vec2 q=pow(abs(wN.xz),vec2(3.))+1e-6;q/=q.x+q.y;float mv=vWP.y/(360.*uMtR);mv=.34+.58*abs(fract(mv+.5)*2.-1.);vec3 mc=vec3(0.);if(q.x>.04)mc+=q.x*texture2D(uMtn,vec2(vWP.z/300.+.13,mv)).rgb;if(q.y>.04)mc+=q.y*texture2D(uMtn,vec2(vWP.x/300.+.61,mv)).rgb;float bl_=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,mc*mix(1.,bl_/uMtA,.45),md_*.78);}}
    /* 풀빛이 형광처럼 뜨지 않게 마른 올리브로 눌러 준다 */{float gx=clamp((diffuseColor.g-max(diffuseColor.r,diffuseColor.b))/max(diffuseColor.g,.01)*3.2,0.,1.);float l_=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,l_*vec3(1.16,1.03,.62),gx*.55);diffuseColor.rgb*=1.-.10*gx;}
    /* 물은 낮은 데부터 고인다 */float pud=smoothstep(.10,-.06,gH*.34+gm+gn*.16-.62)*uWet*(1.-sW)*smoothstep(.93,.985,wN.y);diffuseColor.rgb*=1.-.5*uWet*(1.-pud*.1)-pud*.12;`,
    rough:`roughnessFactor=mix(.97,.80,gH*near);roughnessFactor=mix(mix(roughnessFactor,.5-.12*gH,uWet*.75),.04,pud);`,
    norm:`{vec2 e=(texture2D(uNorm,gp*.13).xy*2.-1.)*.3*(1.-pud);e-=mN_*mt_;vec3 q=gA*mix(1.35,.0,1.-near)*(1.-pud);q.xz+=e;normal=normalize(normal+(viewMatrix*vec4(q,0.)).xyz);if(pud>.01){vec2 r=(texture2D(uNorm,gp*1.1+uTime*.05).xy+texture2D(uNorm,gp*.83-uTime*.06).xy-1.)*.05*uWet;if(uRain>0.&&gD<18.)r+=ripl(gp)*.20*uRain*(1.-smoothstep(9.,18.,gD));normal=normalize(mix(normal,(viewMatrix*vec4(r.x,1.,r.y,0.)).xyz,pud));}}`},
  /* 소품: 물체 좌표에서 면이 보는 쪽으로 사진을 입힌다. 정점의 uv.x가 겹 번호, uv.y가 크기 */
  /* 칠한 쇠: 볕에 바랜 도료, 빗물 자국, 모서리가 벗겨져 드러난 쇠, 아래에서 튀어 오른 흙, 위에 앉은 먼지. vLy=(모서리, 땅에서의 높이) */
  paint:{obj:1,map:`float pM=0.,pR=.62,pH=0.;{float wr=vLy.x>5.?0.:fract(min(vLy.x,vLy.x>1.5?2.98:.98)),hy=vLy.x>5.?vOP.y:vLy.y,mD=length(vViewPosition);bool shp=vLy.x>1.5&&vLy.x<5.;vec3 aN=abs(vON);vec2 mu=aN.y>max(aN.x,aN.z)?vOP.xz:aN.x>aN.z?vec2(vOP.z,vOP.y):vec2(vOP.x,vOP.y);
    vec3 A=texture2D(uNoise,mu*.21+.13).rgb,B=texture2D(uNoise,mu*1.15+.37).rgb;float n1=A.r,n2=B.r,n3=texture2D(uNoise,mu*4.7).g,n4=mD<9.?texture2D(uNoise,mu*17.).r:.5,vt=1.-smoothstep(.35,.8,aN.y);
    vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(L)*vec3(1.06,1.02,.90),smoothstep(.3,.95,vON.y)*.30+.12*n1);c*=mix(.80,1.16,n1)*mix(.90,1.10,n2)*mix(.95,1.05,n4);
    /* 빗물과 기름이 흘러내린 자국 */float hx=aN.x>aN.z?vOP.z:vOP.x,st=texture2D(uNoise,vec2(hx*.83,vOP.y*.045+.2)).g*.62+texture2D(uNoise,vec2(hx*2.9,vOP.y*.11)).r*.38;c*=mix(1.,.70,smoothstep(.50,.70,st)*vt*.55);
    if(shp){/* 뱃전: 철판 이음매와 녹물 */vec2 q=vec2(hx/6.1,vOP.y/2.05);vec2 f=abs(fract(q)-.5);float w=max(smoothstep(.488,.497,f.x),smoothstep(.476,.492,f.y));c*=1.-.28*w*vt;float r=smoothstep(.56,.72,st+(n2-.5)*.16)*vt;c=mix(c,vec3(.16,.066,.028)*(.7+.7*n3),r*.62);c*=mix(.93,1.05,step(.5,fract((floor(q.x+.5)+floor(q.y+.5))*.5)));}
    /* 벗겨진 자리 */float e=wr*.31+n3*.44+n2*.22+n4*.10,ch=smoothstep(.735,.775,e),rm=smoothstep(.66,.745,e)*(1.-ch);float fl=smoothstep(.735,.765,n3*.62+B.b*.38)*(1.-wr);
    #ifdef BURNT
    /* 불탄 쇠: 그을음과 녹 */float rs=smoothstep(.38,.70,A.g*.40+n2*.26+n3*.22+n4*.12);c=mix(vec3(.026,.022,.019)*(.6+.9*n2),vec3(.105,.052,.028)*(.5+.9*n3),rs*.85);c=mix(c,vec3(.15,.135,.12),smoothstep(.56,.80,A.b*.5+n3*.3+n4*.2)*.38);c*=mix(1.,.55,smoothstep(.45,.62,st)*vt);pR=.95;ch=0.;
    #else
    c=mix(c,vec3(.115,.055,.028),rm*.55);c=mix(c,vec3(.105,.100,.092)*(.6+.7*n4),ch*.80);c=mix(c,c*.45,fl*.6);pM=ch*.45;pR=mix(.60+.18*(1.-n2)-.10*wr,.44,ch);
    #endif
    /* 흙과 먼지 */float du=smoothstep(.45,.95,vON.y)*(.18+.42*n2)*(1.-ch*.6),md=shp?0.:smoothstep(1.05,.02,hy+(n1-.5)*.7+(n2-.5)*.5)*(.30+.70*smoothstep(.40,.62,n3*.5+n2*.2+n4*.3)),sp=shp?0.:smoothstep(.66,.72,n3*.55+B.g*.45)*smoothstep(2.1,.5,hy)*.55;float g=clamp(max(max(du,md*.42),sp)*uDst.w,0.,.80);c=mix(c,uDst.rgb*(.66+.55*n3),g);pM*=1.-g;pR=mix(pR,.96,g);
    pH=(n3*.5+n4*.35)*.0016-ch*.0010+md*n3*.004;
    float up=(normalize(vNormal)*mat3(viewMatrix)).y;float s=smoothstep(.45,.8,up+(n1-.5)*.4+(n3-.5)*.25)*uSnow;c=mix(c,vec3(.8,.84,.9),s);pM*=1.-s;pR=mix(pR,.95,s);diffuseColor.rgb=c*(1.-.28*uWet);}`,
    rough:`roughnessFactor=mix(pR,min(pR,.34),uWet*.7);`,norm:`metalnessFactor=pM;if(length(vViewPosition)<16.)normal=bumpN(-vViewPosition,normal,pH,1.);`},
  matte:{obj:1,map:`
    #ifdef UVL
    float ly=UVL;vec2 mu=vLy;vec2 mX=dFdx(mu),mY=dFdy(mu);
    #else
    float ly=floor(vLy.x+.5);vec3 oN=abs(vON);vec3 oX=dFdx(vOP),oY=dFdy(vOP);vec2 mu,mX,mY;
    if(oN.y>max(oN.x,oN.z)){mu=vOP.xz;mX=oX.xz;mY=oY.xz;}else if(ly==4.||ly==8.||ly==13.||ly==5.||ly==16.){if(oN.x>oN.z){mu=vec2(vOP.z,-vOP.y);mX=vec2(oX.z,-oX.y);mY=vec2(oY.z,-oY.y);}else{mu=vec2(vOP.x,-vOP.y);mX=vec2(oX.x,-oX.y);mY=vec2(oY.x,-oY.y);}}
    else{vec2 t=normalize(vec2(-vON.z,vON.x)+1e-5);t=floor(t*64.+.5)/64.;mu=vec2(dot(vOP.xz,t),-vOP.y);mX=vec2(dot(oX.xz,t),-oX.y);mY=vec2(dot(oY.xz,t),-oY.y);}
    mu*=vLy.y;mX*=vLy.y;mY*=vLy.y;
    #endif
    float mn=texture2D(uNoise,vOP.xz*.21+vOP.y*.17).r,ms=texture2D(uNoise,vec2((vOP.x+vOP.z)*.33,vOP.y*.05)).g;vec3 mC=tc(mu,ly),mQ=vec3(0.,0.,.85);float mD=length(vViewPosition);/* 멀리서는 색 그림만 */bool mr=mD<30.;if(mr)mQ=mix(pn(mu,ly,mX,mY),mQ,smoothstep(20.,30.,mD));
    #ifndef UVL
    if(ly==8.){vec2 su=mu/vLy.y;float ff=1.-smoothstep(5.,13.,mD);vec3 w8=vec3(.5);if(ff>0.)w8=texture2D(uWv,su*17.).xyz;float lu=dot(mC,vec3(.333));mC=mix(mC,vec3(lu)*vec3(1.06,1.,.86),.35);mC=mix(vec3(dot(mC,vec3(.333)))*vec3(1.06,1.,.88),mC,.75)*mix(1.,.70+.60*w8.z,ff);mQ.xy=mQ.xy*.6+(w8.xy*2.-1.)*.40*ff+(texture2D(uNorm,su*1.9+vOP.y*.7).xy*2.-1.)*.62;float d1=texture2D(uNoise,su*.83+.3).r,d2=texture2D(uNoise,su*3.1).g;mC*=mix(.56,1.12,smoothstep(.30,.66,d1*.65+d2*.35));mQ.z=.95;}
    if(fract(vLy.x+.5)>.6&&abs(vON.y)<.5){/* 낡은 벽: 빗물 자국, 떨어져 나간 회벽, 그을음, 총알 자국 */vec2 wu=mu/vLy.y;float n1=texture2D(uNoise,wu*.043+.17).r,n2=texture2D(uNoise,wu*.21).g,n3=texture2D(uNoise,wu*.77+.4).r,st=texture2D(uNoise,vec2(wu.x*.42,wu.y*.022)).g*.6+texture2D(uNoise,vec2(wu.x*1.3,wu.y*.05)).r*.4;
      float pf=n1*.58+n2*.30+n3*.12,k=smoothstep(.555,.572,pf),rim=smoothstep(.525,.555,pf)*(1.-k);bool bk=ly==11.||ly==19.;
      if(k>.01){vec3 b=tc(wu*.52,11.);mC=mix(mC,bk?mC*vec3(.60,.62,.64):b*vec3(1.02,.74,.60),k);mQ.z=mix(mQ.z,.62,k);}
      mC*=1.-.45*rim;float gr=smoothstep(.44,.66,st);mC*=mix(vec3(1.),vec3(.52,.50,.47),gr*.75);mC*=mix(vec3(.62,.60,.57),vec3(1.),smoothstep(.30,.52,n1*.7+n3*.3));
      if(mD<34.){vec2 g=wu*2.6,c=floor(g),f=fract(g)-.5;float h=fract(sin(dot(c,vec2(41.3,289.1)))*4375.5),h2=fract(h*57.3),q=smoothstep(.50,.62,texture2D(uNoise,c*.037).r);if(h<.30*q){vec2 o=(vec2(h2,fract(h2*31.))-.5)*.6;float r=length(f-o),R=.045+.07*fract(h2*9.);mC*=mix(1.,mix(.30,1.35,smoothstep(R*.7,R*1.25,r)),1.-smoothstep(R*1.3,R*1.9,r));}}}
    #endif
    diffuseColor.rgb*=mC*mix(.74,1.24,mn)*mix(.86,1.12,ms);
    #ifdef SNOWY
    {float up=(normalize(vNormal)*mat3(viewMatrix)).y;float s=smoothstep(.45,.8,up+(mn-.5)*.4+mQ.x*.3)*uSnow;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.9),s);}
    #endif
    diffuseColor.rgb*=1.-.3*uWet;`,rough:`roughnessFactor=clamp(roughnessFactor*(.55+mQ.z*.65),.12,1.);roughnessFactor=mix(roughnessFactor,.42,uWet*.6);`,norm:`if(mr){mat3 tf=tfr(-vViewPosition,normal,mX,mY,faceDirection);normal=normalize(tf*vec3(mQ.xy*1.3,1.));}`},
  water:{map:`
    #ifdef SEA
    if(abs(vWP.x-uBoat.x)<1.58&&abs(vWP.z-uBoat.y-.1)<5.05)discard;
    #endif
    `,post:`{/* 낮게 비치는 데에는 하늘이 아니라 산이 비친다 */vec3 rw=(inverse(viewMatrix)*vec4(reflect(-normalize(vViewPosition),normal),0.)).xyz;float up=smoothstep(.12,.33,rw.y+(texture2D(uNoise,vec2(atan(rw.x,rw.z)*.9,.3)).r-.5)*.20);reflectedLight.indirectSpecular*=mix(vec3(.30,.345,.375),vec3(1.),up);}`,rough:``,norm:`{
    #ifdef PAD
    /* 논물: 두렁으로 갈수록 얕아져 흙이 비친다 */{float dp=vLy.x+(texture2D(uNoise,vWP.xz*.9).r-.5)*.035,fr_=pow(1.-max(normalize(cameraPosition-vWP).y,0.),3.);diffuseColor.a=smoothstep(.004,.052,dp)*mix(.58,.97,max(fr_,smoothstep(.05,.24,dp)*.7));}
    #endif
    vec2 w=vWP.xz;float wk=.42;
    #ifdef SEA
    w+=uFlow;
    #endif
    #ifdef PAD
    wk=.11;
    #endif
    vec3 a=texture2D(uNorm,w*.045+uTime*vec2(.011,.006)).xyz*2.-1.,b=texture2D(uNorm,w*.13-uTime*vec2(.013,-.021)).xyz*2.-1.,c=texture2D(uNorm,w*.42+uTime*vec2(-.03,.034)).xyz*2.-1.;
    vec2 q=a.xy*.5+b.xy*.42+c.xy*.3;float fd=clamp(1.-length(vWP-cameraPosition)/150.,.18,1.);normal=normalize((viewMatrix*vec4(normalize(vec3(q.x*wk*fd,1.,q.y*wk*fd)),0.)).xyz);
    float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),4.);diffuseColor.rgb=mix(diffuseColor.rgb*1.35,diffuseColor.rgb*.5,fr);
    #ifndef SEA
    if(uRain>0.){float rd=length(vWP-cameraPosition);if(rd<20.)normal=normalize(normal+(viewMatrix*vec4(ripl(w)*.26*uRain*(1.-smoothstep(9.,20.,rd)),0.,0.).xzyw).xyz);}
    #endif
    #ifdef SEA
    float cr=smoothstep(.45,1.05,vCrest+(texture2D(uNoise,w*.16+uTime*.012).r-.5)*1.5);/* 물마루의 거품은 바람결을 따라 늘어진다 */float fo=cr*smoothstep(.40,.72,texture2D(uNoise,w*vec2(.20,.52)-uTime*.02).b*.5+texture2D(uNoise,w*vec2(.9,1.9)+vec2(uTime*.05,-uTime*.03)).r*.32+texture2D(uNoise,w*vec2(3.1,5.2)).b*.18);
    float wl=uShore+1.2*sin(uTime*.55+w.x*.05)+1.6*(texture2D(uNoise,w*vec2(.03,.0)+.2).r-.5);float sb=vWP.z-wl;float br=texture2D(uNoise,w*.35+vec2(0.,uTime*.05)).r*.62+texture2D(uNoise,w*1.7-vec2(uTime*.03,uTime*.09)).g*.38;/* 잔거품의 성긴 구멍 */br-=.16*smoothstep(.45,.75,texture2D(uNoise,w*4.3+uTime*.06).r);fo=max(fo,smoothstep(3.4,.2,abs(sb-1.))*smoothstep(.34,.62,br)*1.25);fo=max(fo,smoothstep(1.1,.0,abs(sb-8.-1.6*sin(uTime*.4+w.x*.07)))*smoothstep(.42,.66,br));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.66),fo*.7);roughnessFactor=mix(roughnessFactor,.8,fo);
    #endif
    }`},
  leaf:{map:`{vec2 a=dFdx(vMapUv)*2048.,b=dFdy(vMapUv)*2048.;float lo=.5*log2(max(max(dot(a,a),dot(b,b)),1.));/* 멀어져도 잎이 성기어 보이지 않게 */diffuseColor.a*=1.+min(lo,5.)*.3;vec3 vd=normalize(vWP-cameraPosition);diffuseColor.rgb*=1.+.35*pow(max(dot(vd,uSun),0.),4.);diffuseColor.rgb*=1.-.18*uWet;
    #ifdef TILE
    /* 포기 밑동은 서로 가려 어둡고, 낮은 해에는 잎이 하얗게 뜨지 않게 누른다 */if(vLy.x<.5){/* 그림 아래쪽의 네모난 흙덩이를 풀잎 모양으로 헐어 낸다 */float n=texture2D(uNoise,vMapUv*vec2(38.,9.)).r*.6+texture2D(uNoise,vMapUv*vec2(90.,22.)).g*.4;diffuseColor.a*=smoothstep(-.03,.05,vLy.y-.14-n*.20);}diffuseColor.rgb*=mix(.72,1.,smoothstep(.2,.7,vLy.y))*mix(.84,1.,smoothstep(.08,.40,uSun.y));
    #endif

    #ifdef TREE
    {/* 솔잎: 뭉개진 어둠을 펴고, 가장자리와 속을 바늘잎 결로 성글게 헌다 */float L=max(dot(diffuseColor.rgb,vec3(.333)),.004);diffuseColor.rgb*=.17*pow(L/.17,.52)/L*vec3(1.02,1.06,.84);float nl=1.-smoothstep(3.6,5.2,lo);vec2 w=vMapUv*2048.*exp2(-floor(max(lo-.3,0.)));float a1=texture2D(uNoise,vec2(w.x*.047+w.y*.014,w.y*.0085-w.x*.0025)).r,a2=texture2D(uNoise,vec2(w.y*.049-w.x*.012,w.x*.0088)).g,nd=max(a1,a2);diffuseColor.a*=mix(1.,.24+1.05*smoothstep(.44,.66,nd),nl);diffuseColor.rgb*=mix(1.,.62+.85*smoothstep(.34,.72,nd),nl*.8);}
    {/* 가지 위에만 얹힌 눈: 잎 사이로 어두운 솔잎이 비친다 */float s=uSnow*smoothstep(.30,.95,normalize(vON).y+(texture2D(uNoise,vWP.xz*.9+vWP.y*.4).r-.5)*1.5+(texture2D(uNoise,vMapUv*31.).g-.5)*.9);diffuseColor.rgb=mix(diffuseColor.rgb*.8,vec3(.62,.67,.75),s*.8);}
    #endif
    }`,rough:``,norm:`normal=normalize(vNormal);`,vert:`{vec4 wp=modelMatrix*vec4(position,1.);
    #ifdef USE_INSTANCING
    wp=modelMatrix*instanceMatrix*vec4(position,1.);
    #endif
    float k=max(position.y,0.);transformed.x+=sin(uTime*1.7+wp.x*.6+wp.z*.4)*.05*k*uWind;transformed.z+=cos(uTime*1.3+wp.x*.5)*.035*k*uWind;}`},
  /* 잎 하나하나를 세운 풀. 해를 마주 보면 잎이 비친다 */
  blade:{map:`{vec3 vd=normalize(vWP-cameraPosition);diffuseColor.rgb*=1.+.9*pow(max(dot(vd,uSun),0.),3.)*vLy.y;diffuseColor.rgb*=1.-.22*uWet;float s=uSnow*smoothstep(.45,1.,vLy.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.77,.85),s*.8);}`,rough:`roughnessFactor=mix(.95,.62,vLy.y);`,norm:`normal=normalize(vNormal);`,vert:`{vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);float k=uv.y*uv.y;transformed.x+=(sin(uTime*1.9+wp.x*.7+wp.z*.4)+.5*sin(uTime*4.3+wp.x*2.+uv.x*9.))*.045*k*uWind;transformed.z+=cos(uTime*1.5+wp.x*.5+uv.x*6.)*.035*k*uWind;}`},
  plain:{map:``,rough:``,norm:``},
  /* v3.0 둘레를 두른 먼 산: 거리 대신 정해 둔 만큼만 안개에 묻힌다 */
  ring:{map:`{vec2 d=normalize(vWP.xz);diffuseColor.a*=mix(1.,smoothstep(.16,-.22,d.y),uMtS);diffuseColor.rgb*=1.15;fcap=1.-exp(-fogDensity*float(RK));fcap=mix(fcap,1.,.60*smoothstep(RH,-20.,vWP.y));/* 짙은 안개에서는 안개 빛 벽이 되지 않고 뒤의 하늘로 스며든다 */diffuseColor.a*=1.-.92*smoothstep(.66,.95,1.-exp(-fogDensity*float(RK)))*smoothstep(-10.,RH*.6,vWP.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.65,.73),uSnow*.10);}`,rough:``,norm:`normal=normalize(vNormal);`},
  /* v3.0 나무: 사진 한 장을 늘 보는 쪽으로 세운다. 빛은 둥근 수관처럼 받는다 */
  tree:{map:`{vec2 a=dFdx(vMapUv)*2048.,b=dFdy(vMapUv)*2048.;float lo=.5*log2(max(max(dot(a,a),dot(b,b)),1.));diffuseColor.a*=1.+min(lo,5.)*.32;vec3 vd=normalize(vWP-cameraPosition);float L=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb*=.58+.50*pow(max(dot(vd,uSun),0.),4.);{float tD=length(vWP-cameraPosition);fcap=mix(1.,1.-exp(-fogDensity*92.),smoothstep(45.,190.,tD));}diffuseColor.rgb*=mix(.62,1.,smoothstep(.0,.16,vTy));diffuseColor.rgb*=1.-.22*uWet;
    float n=texture2D(uNoise,vMapUv*23.).r*.6+texture2D(uNoise,vMapUv*71.).g*.4,s=uSnow*smoothstep(.02,.16,L*(.55+n))*smoothstep(.10,.45,vTy);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.71,.79),s*.72);}`,rough:``,norm:`normal=normalize(vNormal);`,
    vert:`{vec3 o_=instanceMatrix[3].xyz,c_=cameraPosition-o_;vec2 f_=normalize(c_.xz+vec2(1e-4));vec3 r_=vec3(f_.y,0.,-f_.x);float u_=(position.x-aS.z);float sw=(sin(uTime*1.3+o_.x*.5+o_.z*.3)+.5*sin(uTime*2.9+o_.x))*.012*uWind*position.y*position.y*aS.y;transformed=r_*(u_*aS.x+sw)+vec3(0.,position.y*aS.y,0.);vTy=position.y;
      vec3 n_=normalize(r_*u_*1.5+vec3(0.,.55+.35*position.y,0.)+vec3(f_.x,0.,f_.y)*.75);vNormal=normalize((viewMatrix*vec4(n_,0.)).xyz);}`},
  /* 스캔한 바위·소품. 법선 그림의 파랑은 거칠기 */
  scan:{map:`vec3 sQ=vec3(0.,0.,.85);float mD=length(vViewPosition);bool mr=mD<34.;if(mr){vec3 q=texture2D(uScN,vMapUv).xyz;sQ=mix(vec3(q.x*2.-1.,1.-q.y*2.,q.z),sQ,smoothstep(24.,34.,mD));}
    {float up=(normalize(vNormal)*mat3(viewMatrix)).y,mn=texture2D(uNoise,vOP.xz*.31+vOP.y*.17).r;diffuseColor.rgb*=mix(.82,1.16,mn);float s=smoothstep(.35,.7,up+(mn-.5)*.5+sQ.y*.2)*uSnow;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.83,.9),s);sQ.z=mix(sQ.z,.95,s);}
    diffuseColor.rgb*=1.-.35*uWet;`,rough:`roughnessFactor=clamp(sQ.z,.1,1.);roughnessFactor=mix(roughnessFactor,.35,uWet*.6);`,norm:`if(mr){vec2 a=dFdx(vMapUv),b=dFdy(vMapUv);mat3 tf=tfr(-vViewPosition,normal,a,b,faceDirection);normal=normalize(tf*vec3(sQ.xy*1.25,1.));}`},
  cloth:{map:`diffuseColor.rgb*=1.-.25*uWet;`,rough:``,norm:``},
  /* 사람: 한 장짜리 그림. 법선 그림의 파랑에 거칠기를 담았다. 살은 빛이 살짝 스며든다 */
/* 창: 벽에서 한 뼘 들어간 창틀과 유리, 깨진 유리 너머의 어둠을 시선 방향으로 셈해 깊이를 낸다. FIRE면 방 안에서 불길이 넘실거린다 */
  win:{map:`vec3 emw=vec3(0.);float wR=.9;{vec2 w2=vMapUv*2.,L=fract(w2);vec3 cw=floor(vWP*.31+.05);float hs=fract(sin(dot(floor(w2),vec2(12.7,7.1))+dot(cw,vec3(3.1,17.7,9.3)))*437.5);vec3 nW=normalize(vON);vec2 S=vec2(1.15,1.95),p=L*S;vec3 vv=normalize(vWP-cameraPosition),tg=normalize(vec3(nW.z,0.,-nW.x));vec3 q=vec3(dot(vv,tg),vv.y,max(-dot(vv,nW),.02));float De=.30;
    float tx=q.x>0.?(S.x-p.x)/q.x:p.x/max(-q.x,1e-4),ty=q.y>0.?(S.y-p.y)/q.y:p.y/max(-q.y,1e-4),tz=De/q.z,tm=min(tx,ty);vec3 wl=vColor;
    if(abs(nW.y)>.5||tm<tz){float dp=clamp(tm*q.z/De,0.,1.);diffuseColor.rgb=wl*(tx<ty?.62:q.y>0.?.34:.95)*mix(1.,.42,dp);}
    else{L=(p+q.xy*tz)/S;float mu=min(min(abs(L.x-.5)-.026,abs(L.y-.64)-.016),min(min(L.x,1.-L.x)-.045,min(L.y,1.-L.y)-.028));vec2 pn=vec2(step(.5,L.x),step(.64,L.y));float br=fract(sin(dot(pn,vec2(5.1,9.7))+hs*91.)*431.);vec2 pc=(L-vec2(pn.x>.5?.75:.25,pn.y>.5?.82:.32));float a=atan(pc.y*1.7,pc.x),hole=length(pc*vec2(1.,1.6))-(.05+.13*br)*(.75+.35*sin(a*5.+hs*20.)+.25*sin(a*11.+br*9.));
      bool gs=mu>0.&&hole>0.&&br<
    #ifdef FIRE
      .18
    #else
      .62
    #endif
      ;vec3 rm=vec3(.012,.011,.010);
    #ifdef FIRE
      float fk=.72+.28*sin(uTime*(7.+hs*5.)+hs*40.)*sin(uTime*3.7+hs*9.);/* 방 안쪽 벽에 어룽지는 빛 */vec2 D=(p+q.xy*(De+1.6)/q.z)/S;vec3 ro=mix(vec3(.010,.004,.002),vec3(.85,.24,.045),pow(clamp(1.05-D.y*.7,0.,1.),1.9)*fk*(.5+.6*hs))*(.45+1.1*texture2D(uNoise,D*.22+hs*3.+vec2(0.,-uTime*.05)).r);
      vec3 fl=vec3(0.);float ft=uTime*17.;for(int i=0;i<2;i++){float k=float(i);vec2 E=(p+q.xy*(De+.35+.7*k)/q.z)/S;float x=(E.x-(.30+.4*k)-(hs-.5)*.3)/(1.05-.2*k)+.5,y=E.y*(.50+.22*k)+.02;if(x>.02&&x<.98&&y>.0&&y<.98)fl+=flm(fcell(map,vec2(0.,.5),vec2(8.,4.),vec2(.0625,.125),vec2(k>0.?1.-x:x,y),ft+k*13.+hs*31.).r)*(1.1-.3*k);}
      emw=(ro+fl*fk*1.25)*smoothstep(-.004,.010,mu);
    #endif
      diffuseColor.rgb=mu<=0.?
    #ifdef FIRE
      vec3(.03,.022,.018)
    #else
      vec3(.17,.135,.10)*(.7+.5*hs)
    #endif
      :gs?vec3(.020,.024,.024):rm;wR=gs&&mu>0.?.07:.9;}}`,rough:`roughnessFactor=wR;`,norm:`totalEmissiveRadiance+=emw;`},
  body:{map:`vec3 bnT=texture2D(normalMap,vNormalMapUv).xyz;vec2 bu=vMapUv;skG=(bu.x<.5||(bu.x>.75&&bu.x<.875&&bu.y>.5&&bu.y<.625))?1.:0.;float stl=(bu.x>.9375&&bu.y>.625&&bu.y<.75)?1.:0.;diffuseColor.rgb*=1.-.20*uWet*(1.-skG*.6);if(bu.x<.5){skG=smoothstep(.02,.085,dot(sampledDiffuseColor.rgb,vec3(.333)));/* 머리카락에는 빛이 스며들지 않는다 */vec2 eE=vec2(fract(bu.x*8.),fract(bu.y*4.));if(!(eE.x>.866&&eE.y>.866)){float l_=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=max(mix(vec3(l_),diffuseColor.rgb,1.08),0.)*.575;}else{diffuseColor.rgb*=.80;skE=1.;}}bool pan_=bu.x>.5&&!(bu.x>.75&&bu.y>.5);if(pan_){/* 천에 그려진 주름이 얼룩처럼 보이지 않게 눌러 준다. 주름은 빛이 만든다 */float tl=max(dot(sampledDiffuseColor.rgb,vec3(.333)),.04);diffuseColor.rgb*=mix(.62,tl,.85)/tl;}bool hnd_=bu.x>.75&&bu.x<.875&&bu.y>.5&&bu.y<.625;if(hnd_)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.333)))*vec3(1.22,.94,.74),.45)*.56;{/* 발에서 무릎으로 오르는 흙먼지와 무릎·팔꿈치의 때 */float h=vOP.y,gn_=texture2D(uNoise,vOP.xy*2.3+vOP.z*1.7).r,g=smoothstep(.58,.0,h+(gn_-.5)*.40)*.27+smoothstep(.06,.0,abs(h-.50)+(gn_-.5)*.05)*step(0.,vOP.z)*.22;g*=(1.-skG)*step(vOP.y,.95)*uDst.w;float lm=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,uDst.rgb*(.55+.6*gn_),g);}float vD_=length(vViewPosition);bool cl_=bu.x>.5&&!(bu.x>.75&&bu.y>.5)&&vD_<7.;vec3 wv=vec3(.5);if(cl_){wv=mix(texture2D(uWv,bu*vec2(133.,66.5)).xyz,wv,smoothstep(2.5,7.,vD_));diffuseColor.rgb*=.80+wv.z*.40;}
    float pz=0.;vec3 pd=vec3(.5);{vec3 aN=abs(normalize(vON));bool ac_=bu.x>.75&&bu.y>.5&&!hnd_;
    if(ac_&&vD_<6.){/* 무명 띠와 모자에는 실의 결, 철모에는 거친 도료의 알갱이 */vec2 cc=floor((bu-vec2(.75,.5))*vec2(16.,8.)),q=aN.x>max(aN.y,aN.z)?vOP.zy:aN.y>aN.z?vOP.xz:vOP.xy;float fd=smoothstep(2.2,6.,vD_);
      if(cc.y==2.&&cc.x==1.||cc.y==3.&&cc.x==2.){cl_=true;wv=mix(texture2D(uWv,q*(cc.x==1.?25.:13.)).xyz,wv,fd);diffuseColor.rgb*=.78+wv.z*.44;}
      else if(cc.y==2.&&cc.x>1.5){cl_=true;wv=mix(texture2D(uPo,q*15.).xyz,wv,smoothstep(1.2,4.,vD_));wv.xy=mix(vec2(.5),wv.xy,.8);diffuseColor.rgb*=.90+wv.z*.20;}}
    else if((bu.x<.5&&skE<.5||hnd_)&&vD_<3.){pz=smoothstep(3.,.8,vD_)*skG;pd=mix(texture2D(uPo,vOP.xy*25.).xyz,texture2D(uPo,vOP.zy*25.).xyz,smoothstep(.45,.8,aN.x));diffuseColor.rgb*=1.+(pd.z-.5)*.34*pz;}}`,
    rough:`roughnessFactor=clamp(bnT.b-.16*uWet*(1.-skG*.4),stl>.5||bu.x<.5?.06:.42,1.);if((bu.x>.875&&bu.x<.9375&&bu.y>.5&&bu.y<.625)||(bu.x>.75&&bu.x<.8125&&bu.y>.75&&bu.y<.875))roughnessFactor=max(roughnessFactor,.74);`,
    norm:`{vec3 mN=normalize(vec3((bnT.xy*2.-1.)*normalScale*(pan_?.74:hnd_?.32:1.)+(cl_?(wv.xy*2.-1.)*.55:vec2(0.))+(pd.xy*2.-1.)*.42*pz,1.));skN=normal;normal=normalize(tbn*mN);}metalnessFactor=stl*.7;if(bu.x<.5){vec2 eL=vec2(fract(bu.x*8.),fract(bu.y*4.));if(eL.x>.868&&eL.y>.868&&eL.x<.985){/* 눈의 젖은 빛 */vec3 rf=reflect(-normalize(vViewPosition),normal),hl=normalize((viewMatrix*vec4(uSun.x*.45+.12,.86,uSun.z*.45,0.)).xyz);totalEmissiveRadiance+=vec3(uAmb)*vColor.rgb*(smoothstep(.978,.994,dot(rf,hl))*1.15+.012*smoothstep(.2,.9,dot(rf,hl)));}}totalEmissiveRadiance+=diffuseColor.rgb*uFill*(.25+.75*max(dot(normal,normalize(vViewPosition)),0.));if(skG>.1&&bu.x<.5&&skE<.5){/* 뺨과 턱의 가장자리에 도는 솜털의 빛 */float fr=1.-max(dot(normal,normalize(vViewPosition)),0.);/* 아래를 보는 살(턱 밑)은 하늘빛을 받지 않는다 */fr*=smoothstep(-.25,.45,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz));totalEmissiveRadiance+=vec3(.95,.86,.78)*vColor.rgb*uAmb*fr*fr*fr*fr*.10*skG;}
    #ifndef FLATB
    {float up=(inverse(viewMatrix)*vec4(normalize(vNormal),0.)).y;/* 눈은 어깨와 모자 위에만 쌓이고, 움직여도 옷 위에서 흐르지 않는다 */float s=smoothstep(.45,.9,normalize(vON).y)*smoothstep(-.2,.5,up)*uSnow*.5*(1.-skG)*smoothstep(.12,.24,vOP.y)*smoothstep(.35,.6,texture2D(uNoise,vOP.xz*1.7+vOP.y).b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.82,.88),s);}
    #endif`,sss:1}
};
/* 가까운 그림자의 테두리에서 먼 그림자로 넘어간다 */
const FSL=(()=>{const a=THREE.ShaderChunk.lights_fragment_begin,k='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow(',i=a.indexOf(k),j=a.indexOf(') : 1.0;',i);if(i<0||j<0)throw Error('그림자 셰이더가 바뀌었다');
  /* 첫 번째(방향 빛)만 바꾼다 */const d=a.indexOf('NUM_DIR_LIGHTS'),i2=a.indexOf(k,d),j2=a.indexOf(') : 1.0;',i2);return a.slice(0,i2)+'directLight.color *= ( directLight.visible && receiveShadow ) ? farSh(getShadow('+a.slice(i2+k.length,j2)+'), vDirectionalShadowCoord[ i ].xyz / vDirectionalShadowCoord[ i ].w) : 1.0;'+a.slice(j2+8)})();
const FSF=`uniform sampler2D uFS;uniform mat4 uFM;uniform float uFk;uniform vec4 uFP;
#ifdef USE_SHADOWMAP
float farSh(float n,vec3 c){if(uFk<.5)return n;vec2 e=abs(c.xy-.5)*2.;float k=smoothstep(.84,.98,max(e.x,e.y));if(k<=0.)return n;vec3 gn=normalize(cross(dFdx(vWP),dFdy(vWP)));if(dot(gn,cameraPosition-vWP)<0.)gn=-gn;/* 비스듬한 비탈에 줄무늬가 지지 않게 면의 바깥으로 물린다 */vec4 q=uFM*vec4(vWP+vec3(0.,.35,0.)+uSun*.55+gn*uFP.w*2.4*(1.-abs(dot(gn,uSun))),1.);if(q.x<.005||q.y<.005||q.x>.995||q.y>.995||q.z>1.)return mix(n,1.,k);
 vec2 u=q.xy/uFP.xy-.5,w=fract(u),o=(floor(u)+.5)*uFP.xy;float z=q.z-.25*uFP.z;w=w*w*(3.-2.*w);
 float a=step(z,unpackRGBAToDepth(texture2D(uFS,o))),b=step(z,unpackRGBAToDepth(texture2D(uFS,o+vec2(uFP.x,0.)))),d=step(z,unpackRGBAToDepth(texture2D(uFS,o+vec2(0.,uFP.y)))),f=step(z,unpackRGBAToDepth(texture2D(uFS,o+uFP.xy)));return mix(n,mix(mix(a,b,w.x),mix(d,f,w.x),w.y),k);}
#endif
`;
const LPP=(()=>{const a=THREE.ShaderChunk.lights_physical_pars_fragment,k='reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',b=a.replace(k,'{/* 붉은 빛은 살 속에서 멀리 번지고 푸른 빛은 겉에 머문다 */float d0=dot(geometryNormal,directLight.direction),d1=dot(skN,directLight.direction);vec3 wr=clamp((mix(vec3(d0),vec3(d1),vec3(.62,.30,.12))+vec3(.20,.075,.04))/vec3(1.20,1.075,1.04),0.,1.);reflectedLight.directDiffuse+=mix(irradiance,wr*directLight.color*.92,skG)*BRDF_Lambert(material.diffuseColor);}');if(a===b)throw Error('빛 셰이더가 바뀌었다');return'float skG=0.;float skE=0.;vec3 skN=vec3(0.,0.,1.);\n'+b})();
function mat(kind,p={},def={}){const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.92,metalness:0,vertexColors:true},p)),k=KIND[kind];m.defines=Object.assign(m.defines||{},def);
  m.onBeforeCompile=s=>{for(const n in U)s.uniforms[n]=U[n];
    s.vertexShader=s.vertexShader.replace('#include <fog_pars_vertex>',(def.TILE?'attribute vec4 aU;':'')+(def.BILL?'attribute vec3 aS;uniform vec3 uSun;':'')+'varying vec3 vWP;varying vec3 vOP;varying vec3 vON;varying vec2 vLy;'+(kind==='tree'?'varying float vTy;':'')+'uniform mat4 uCamW;uniform float uTime;uniform float uWind;uniform vec3 uPat;\n#ifdef SEA\nuniform float uShore;uniform float uSwell;uniform vec2 uFlow;varying float vCrest;\n#endif\n#include <fog_pars_vertex>')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(k.vert||'')+(def.SEA?`{float x=transformed.x+uFlow.x,z=transformed.z+uFlow.y,h=0.;float f=smoothstep(uShore,uShore+34.,transformed.z);
        h+=sin(x*.11+uTime*1.05)*.3+sin(z*.15-uTime*1.3+x*.04)*.34+sin(x*.31-z*.23+uTime*1.9)*.13+sin(z*.52+x*.2+uTime*2.6)*.07;vCrest=h*1.4*sqrt(uSwell);h*=uSwell*(.12+.88*f);if(uSwell>1.01&&h<0.){/* 얕은 데서 골이 바닥을 드러내지 않게 */float q=.08+.024*max(0.,transformed.z-uShore);h=-q*(1.-exp(h/q));}transformed.y+=h;}`:''))
      .replace('#include <uv_vertex>','#include <uv_vertex>\n'+(def.TILE?'vMapUv=vec2(aU.x+uv.x*aU.z,aU.y+(1.-uv.y)*aU.w);':'')).replace('#include <fog_vertex>','vWP=(uCamW*mvPosition).xyz;'+(kind==='body'?'vOP=position;':'vOP=transformed;')+'vON=normal;vLy=uv;'+(def.TILE?'vLy.x=aU.z<0.?1.:0.;':'')+'\n#include <fog_vertex>');
    s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>',(kind==='tree'?'varying float vTy;':'')+(kind==='ring'?'uniform float uMtS;':'')+(kind==='ground'?'uniform sampler2D uMtn;uniform float uMtA;uniform float uMtR;':'')+GLSL+FSF+(def.SEA?'varying float vCrest;uniform vec2 uBoat;uniform vec2 uFlow;uniform float uShore;\n':'')+'#include <fog_pars_fragment>')
      .replace('#include <color_fragment>','#include <color_fragment>\n'+k.map).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+k.rough)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+k.norm).replace('#include <fog_fragment>',FOGF);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',FSL);if(k.post&&!def.SEA)s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>',k.post+'\n#include <aomap_fragment>');if(k.sss)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>\n','').replace('#include <aomap_fragment>','/* 가려진 자리에는 하늘이 비치지 않는다 */reflectedLight.indirectSpecular*=mix(smoothstep(.25,.95,dot(vColor.rgb,vec3(.333))),.30,skE);\n#include <aomap_fragment>'),s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',LPP)};
  m.customProgramCacheKey=()=>kind+JSON.stringify(def);return m}
const MAT={
  ground:mat('ground',{roughness:.96}),patch:mat('ground',{roughness:.96,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1},{PATCH:1}),matte:mat('matte',{},{SNOWY:1}),wood:mat('matte',{roughness:.95},{SNOWY:1,UVL:'12.'}),bark:mat('matte',{},{SNOWY:1,UVL:'13.'}),tile:mat('matte',{roughness:.9},{SNOWY:1,UVL:'14.'}),
  metal:mat('matte',{roughness:.68,metalness:.5},{SNOWY:1}),veh:mat('paint',{roughness:.7,metalness:.1}),glass:mat('plain',{roughness:.12,metalness:.3}),glow:new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),
  win:mat('win',{map:T.fb},{FIRE:1}),pane:mat('win',{map:T.fb}),soot:new THREE.MeshBasicMaterial({map:T.soot,color:0x0b0907,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,fog:true}),
  water:mat('water',{roughness:.07,metalness:.02,transparent:false}),pad:mat('water',{roughness:.05,metalness:.02,transparent:true},{PAD:1}),sea:mat('water',{roughness:.12},{SEA:1}),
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
  add(key,geo,m,col=[1,1,1],o={}){const b=this.g[key]||(this.g[key]={p:[],n:[],u:[],c:[],i:[],l:[]}),P=geo.attributes.position,N=geo.attributes.normal,UV=geo.attributes.uv,Cc=geo.attributes.color,v=_v,n=_n,base=b.p.length/3;_nm.getNormalMatrix(m);if(key==='brick'){throw Error('brick')}const me=m.elements,ts=key==='matte'||key==='metal',pv=key==='veh',ed=pv&&geo.userData.edge,ly=ts?LY[o.ly]??(key==='matte'?10:16):0,lk=o.ls||LS[ly]||.5,wd=key==='wood';let wa=0,wb=1,wc=2,wl=null;if(wd){if(!geo.boundingBox)geo.computeBoundingBox();const q=geo.boundingBox,z=[hyp(me[0],me[1],me[2]),hyp(me[4],me[5],me[6]),hyp(me[8],me[9],me[10])];wl=[z[0],z[1],z[2]];const e=[(q.max.x-q.min.x)*z[0],(q.max.y-q.min.y)*z[1],(q.max.z-q.min.z)*z[2]];wa=e[0]>=e[1]&&e[0]>=e[2]?0:e[1]>=e[2]?1:2;wb=(wa+1)%3;wc=(wa+2)%3}const ofs=wd?hash(Math.round(me[12]*7+me[13]*31),Math.round(me[14]*7)):0;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);n.fromBufferAttribute(N,i).applyMatrix3(_nm).normalize();b.p.push(v.x,v.y,v.z);b.n.push(n.x,n.y,n.z);if(ts)b.u.push(ly+(o.old?.25:0),lk);else if(pv)b.u.push((o.sh?2:0)+(ed?ed[i]*.97:0),v.y+(o.hy||0));else if(wd&&o.hull)/* 배 바닥처럼 굽은 판: 널은 길이 방향으로, 결은 둘레를 따라 */b.u.push(P.getZ(i)*.42+ofs*3,(P.getY(i)+Math.abs(P.getX(i))*.75)*1.05+ofs);else if(wd){const q=[P.getX(i)*wl[0],P.getY(i)*wl[1],P.getZ(i)*wl[2]],r=[Math.abs(N.getX(i)),Math.abs(N.getY(i)),Math.abs(N.getZ(i))];b.u.push(q[wa]*.55+ofs*3,(r[wb]>r[wc]?q[wc]:q[wb]+.31)*.9+ofs)}else if(key==='win'||key==='pane'){b.u.push((UV.getX(i)+(o.wn&1))*.5,(UV.getY(i)+(o.wn>>1&1))*.5)}else if(key==='bark')b.u.push(UV.getY(i),UV.getX(i)*5);else b.u.push(UV?UV.getX(i)*(o.us||1):0,UV?UV.getY(i)*(o.vs||o.us||1):0);
      let k=1;if(o.ao!==undefined)k=lerp(.52,1,smooth(o.ao-.05,o.ao+(o.aoh||.9),v.y));if(o.jit)k*=1-o.jit/2+hash(Math.round(v.x*9),Math.round(v.y*9+v.z*31))*o.jit;
      const c0=Cc?Cc.getX(i):1,c1=Cc?Cc.getY(i):1,c2=Cc?Cc.getZ(i):1;b.c.push(col[0]*k*c0,col[1]*k*c1,col[2]*k*c2)}
    if(geo.index)for(let i=0;i<geo.index.count;i++)b.i.push(base+geo.index.getX(i));else for(let i=0;i<P.count;i++)b.i.push(base+i);const lo=geo.userData.lo;if(lo)for(const i of lo)b.l.push(base+i);else for(let i=b.i.length-(geo.index?geo.index.count:P.count);i<b.i.length;i++)b.l.push(b.i[i])}
  geo(key){const b=this.g[key],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setIndex(b.i);if(b.l.length<b.i.length*.8){const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(b.l);g.userData.far=h}return g}
  build(parent,o={}){const out=[];for(const k in this.g){const g=this.geo(k),m=new THREE.Mesh(g,o.mats?.[k]||MAT[k]);m.castShadow=k!=='glass'&&k!=='glow'&&k!=='win'&&k!=='pane'&&k!=='soot'&&o.cast!==false;m.receiveShadow=k!=='glow';g.computeBoundingSphere();if(g.userData.far){g.userData.far.boundingSphere=g.boundingSphere;m.userData.hi=g;m.userData.lo=g.userData.far}parent.add(m);out.push(m)}this.g={};return out}}
/* 자리별로 나눠 담는 묶음: 화면 밖 구역은 통째로 건너뛴다 */
class CBatch{constructor(){this.c=new Map()}add(key,geo,m,col,o){const e=m.elements;const k=Math.floor(e[12]/62)*4096+Math.floor(e[14]/62);let b=this.c.get(k);if(!b)this.c.set(k,b=new Batch());b.add(key,geo,m,col,o)}build(p,o){const out=[];for(const b of this.c.values())for(const m of b.build(p,o))if(m.material!==MAT.glow)out.push(m);this.c.clear();return out}}
const _v=new V3(),_n=new V3(),_nm=new THREE.Matrix3(),_q=new Q4(),_s=new V3(),_e=new THREE.Euler();
const TM=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new M4().compose(new V3(x,y,z),new Q4().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new V3(sx,sy,sz));
const G={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,14),cylLo:new THREE.CylinderGeometry(1,1,1,8),sph:new THREE.SphereGeometry(1,14,10),cone:new THREE.ConeGeometry(1,1,12),ico:new THREE.IcosahedronGeometry(1,1),plane:new THREE.PlaneGeometry(1,1),tor:new THREE.TorusGeometry(1,.16,8,20)};
hullLo(G.cyl,HDC);hullLo(G.sph,HD14);hullLo(G.ico,HD14);G.tor.userData.lo=[];/* 가까이서만 보이는 잔 조각: 멀거나 그림자를 그릴 때는 뺀다 */G.bit=new THREE.BoxGeometry(1,1,1);G.bit.userData.lo=[];G.dot=new THREE.SphereGeometry(1,6,4);G.dot.userData.lo=[];
/* 모서리를 깎은 상자 */
function bev(w,h,d,b=.02){const g=new THREE.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const f=(a,s)=>{const t=a/(s/2);return Math.abs(t)>.9?Math.sign(a)*s/2:Math.sign(a)*(s/2-b)};
    let x=f(v.x,w),y=f(v.y,h),z=f(v.z,d);const ex=Math.abs(x)>w/2-1e-6,ey=Math.abs(y)>h/2-1e-6,ez=Math.abs(z)>d/2-1e-6,n=ex+ey+ez;if(n>1){const k=n===2?.3:.42;if(ex)x-=Math.sign(x)*b*k;if(ey)y-=Math.sign(y)*b*k;if(ez)z-=Math.sign(z)*b*k}p.setXYZ(i,x,y,z)}
  g.computeVertexNormals();{const U_=g.attributes.uv,e=g.userData.edge=new Float32Array(p.count);for(let i=0;i<p.count;i++){const a=U_.getX(i),c=U_.getY(i);e[i]=a<.01||a>.99||c<.01||c>.99?1:0}}return g}
/* 옆모습(폴리곤)을 두께만큼 밀어낸 덩어리. 점은 [앞뒤, 위아래], 앞이 -z */
function ext(pts,w,b=.004,seg=2){const s=new THREE.Shape();s.moveTo(-pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const q=pts[i];q.length>2?s.quadraticCurveTo(-q[2],q[3],-q[0],q[1]):s.lineTo(-q[0],q[1])}
  const g=new THREE.ExtrudeGeometry(s,{depth:w-b*2,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:seg,curveSegments:8});g.translate(0,0,-w/2+b);g.rotateY(PI/2);
  const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getZ(i)*1.6+p.getX(i)*.3,p.getY(i)*3+p.getX(i)*2);if(b>0){const N=g.attributes.normal,e=g.userData.edge=new Float32Array(p.count);for(let i=0;i<p.count;i++){const a=Math.abs(N.getX(i));e[i]=a>.12&&a<.97?1:0}}return g}
function cylZ(r1,r2,z1,z2,seg=14){const g=new THREE.CylinderGeometry(r2,r1,z1-z2,seg);if(z1-z2<1.5){const p=g.attributes.position,N=g.attributes.normal,e=g.userData.edge=new Float32Array(p.count);for(let i=0;i<p.count;i++)e[i]=Math.abs(N.getY(i))<.9?.55:.35}g.rotateX(-PI/2);g.translate(0,0,(z1+z2)/2);return g}
/* 점들을 잇는 관 */
function tube(pts,r,seg=8,n=0,closed=false){const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p)),closed);return new THREE.TubeGeometry(c,n||pts.length*4,r,seg,closed)}

/* ───────── 하늘 ───────── */
/* 실제 하늘 사진(위 반구). [해가 있는 가로 자리, 해 높이] */
const SKI={over:[.469,34.7],belf:[.6047,2.4],indu:[.6011,4.2],kl06:[.6072,7.8],kloo:[.582,23]};
const SKT={c:{},get(k){let t=this.c[k];if(!t){for(const q in this.c)if(q!==k&&!window.__TEST){this.c[q].dispose();delete this.c[q]}t=this.c[k]=new THREE.Texture(PIC.im('s_'+k+'.webp'));t.flipY=false;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true}return t}};
const SKY={uImg:{value:null},uIm:{value:new THREE.Vector4(0,1,1,0)},uImT:{value:new Col(1,1,1)},uImB:{value:new Col(1,1,1)},uTop:{value:new Col()},uHor:{value:new Col()},uGlow:{value:new Col()},uCl:{value:new Col()},uSun:U.uSun,uTime:U.uTime,uNoise:U.uNoise,uCov:{value:.5},uStar:{value:0},uDisc:{value:1},uFl:{value:0}};
const skyMat=new THREE.ShaderMaterial({uniforms:SKY,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`varying vec3 vD;uniform sampler2D uImg;uniform vec4 uIm;uniform vec3 uImT,uImB;uniform vec3 uTop,uHor,uGlow,uCl,uSun;uniform float uTime,uCov,uStar,uDisc,uFl;uniform sampler2D uNoise;
  void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(y,.52));float s=max(dot(d,normalize(uSun)),0.);
   c+=uGlow*(pow(s,5.)*.35+pow(s,40.)*.7)*(1.-y*.4);c+=uGlow*smoothstep(.9994,.9998,s)*9.*uDisc;
   if(uStar>0.){vec3 g=d*64.;vec3 i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec3(127.1,311.7,74.7)))*43758.5);c+=step(.972,h)*smoothstep(.2,.04,length(f))*uStar*(.25+.75*fract(h*917.))*smoothstep(.03,.25,d.y);}
   if(uIm.x>.5){float el=asin(clamp(d.y,-1.,1.)),az=atan(d.x,-d.z)/6.28318+uIm.w+uTime*.00003;vec3 e=texture2D(uImg,vec2(az,clamp((1.5708-el)/1.64061,.001,.999))).rgb;e=e*e;e=e/max(1.-e,.02)*2.38;float l=dot(e,vec3(.3,.59,.11));e=mix(vec3(l),e,uIm.z)*mix(uImB,uImT,smoothstep(.0,.55,y))*uIm.y;
    /* 별은 구름 사이 어두운 데서만 */vec3 st=c-mix(uHor,uTop,pow(y,.52))-uGlow*(pow(s,5.)*.35+pow(s,40.)*.7)*(1.-y*.4);e+=max(st,0.)*(uStar>0.?smoothstep(1.1,.5,l):1.)+uGlow*(pow(s,8.)*.16+pow(s,60.)*.5);c=mix(uHor,e,smoothstep(-.02,.05,d.y));}
   else if(d.y>.005){vec2 p=d.xz/(d.y+.16);float a=texture2D(uNoise,p*.055+uTime*.0011).r,b=texture2D(uNoise,p*.17-uTime*.0017).r,e=texture2D(uNoise,p*.5+uTime*.002).b;float n=a*.58+b*.29+e*.13;
    float m=smoothstep(1.-uCov,1.-uCov+.24,n)*smoothstep(.0,.16,d.y);float lit=clamp((texture2D(uNoise,p*.055+normalize(uSun).xz*.02+uTime*.0011).r-a)*-3.+.62,0.,1.);
    c=mix(c,uCl*(.5+.75*lit)+uGlow*pow(s,6.)*.7,m*.9);}
   c+=uFl*vec3(1.,.55,.25)*exp(-y*9.);gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),skyMat);sky.frustumCulled=false;/* 하늘은 맨 나중에: 가려진 데는 셈하지 않는다 */sky.renderOrder=90;scene.add(sky);
const pmrem=new THREE.PMREMGenerator(renderer);let envRT=null;
const _cw_=new Col(1,1,1),envGround=new THREE.Mesh(new THREE.CircleGeometry(60,20),new THREE.MeshBasicMaterial({color:0x333333,side:THREE.DoubleSide}));envGround.rotation.x=-PI/2;envGround.position.y=-1.5;
/* 빛의 짜임새: 고른 빛은 줄이고 하늘 사진과 해에서 오는 빛을 키운다 */const LK={a:.3,s:2.7,e:.8,x:.70};const ENV={};/* 현재 하늘 설정 */
function setSky(o,rebuild=true){Object.assign(ENV,o);SKY.uTop.value.set(o.top);SKY.uHor.value.set(o.hor);SKY.uGlow.value.set(o.glow).multiplyScalar(o.glowK??1);SKY.uCl.value.set(o.cloud);SKY.uCov.value=o.cov??.5;{const k=o.img;SKY.uIm.value.x=k?1:0;if(k){SKY.uImg.value=SKT.get(k);const az=Math.atan2(o.sun[0],-o.sun[2])/TAU;SKY.uIm.value.set(1,o.ik??1,o.is??1,SKI[k][0]-az+(o.ir||0));SKY.uImT.value.set(o.it||'#ffffff');SKY.uImB.value.set(o.ib||o.it||'#ffffff')}}SKY.uStar.value=o.star||0;SKY.uDisc.value=o.disc??1;
  U.uSun.value.set(...o.sun).normalize();sun.color.set(o.sunC);sun.intensity=o.sunI;hemi.color.set(o.amb);hemi.groundColor.set(o.gnd);{/* 밤, 흐린 날, 해 난 날의 짜임새가 다르다 */const n=o.img&&(o.ik??1)<.5,d=!n&&o.disc===0&&o.sunI<1.6;ENV.lk=n?[.95,o.snow?1.35:2.5,1.3,o.snow?.80:1.22]:d?[.52,1.9,1.25,.80]:[LK.a,LK.s*(o.snow?.75:1),LK.e,LK.x];hemi.intensity=o.ambI*ENV.lk[0];sun.intensity*=ENV.lk[1]}
  scene.fog.color.set(o.fog);scene.fog.density=o.fogD;U.uSunFog.value.set(o.fogSun??o.fog);U.uFogH.value.set(o.fogY??0,o.fogK??.02);
  POST.u.uExp.value=(o.exp??1)*1.75*ENV.lk[3];POST.u.uTint.value.set(...(o.tint||[1,1,1]));POST.u.uSat.value=o.sat??1;POST.u.uCon.value=o.con??1;POST.u.uLift.value.set(...(o.lift||[0,0,0]));POST.u.uBloom.value=o.bloom??.5;U.uWet.value=o.wet||0;U.uSnow.value=o.snow||0;U.uWind.value=o.wind??.6;
  vmHemi.color.copy(hemi.color);vmFill.color.copy(hemi.color).lerp(_cw_,.35);vmHemi.groundColor.copy(hemi.groundColor);
  if(rebuild){const s=new THREE.Scene();const sk=new THREE.Mesh(sky.geometry,skyMat);s.add(sk);envGround.material.color.set(o.gnd).multiplyScalar(.8);s.add(envGround);if(envRT)envRT.dispose();envRT=pmrem.fromScene(s,0,.1,1000);scene.environment=envRT.texture;vmScene.environment=envRT.texture;s.remove(envGround)}
  for(const k in MAT)if(MAT[k].envMapIntensity!==undefined)MAT[k].envMapIntensity=(o.envI??.5)*ENV.lk[2];MAT.water.envMapIntensity=MAT.sea.envMapIntensity=MAT.pad.envMapIntensity=o.waterI??1}

/* ───────── 후처리: 번짐 + 필름 색보정 + 피격·폭발 효과 ───────── */
const POST={u:{t:{value:null},b1:{value:null},b2:{value:null},uExp:{value:1},uTint:{value:new V3(1,1,1)},uSat:{value:1},uCon:{value:1},uLift:{value:new V3()},uBloom:{value:.5},uHurt:{value:0},uSup:{value:0},uWhite:{value:0},uFade:{value:0},uT:{value:0},uSunP:{value:new THREE.Vector3(0,0,0)},uCold:{value:0},uAsp:{value:1.7},uAO:{value:null},uDz:{value:null},uAk:{value:1},uDof:{value:new THREE.Vector3()},uLm:{value:null},uLe:{value:0},uShp:{value:.2},uPx:{value:new THREE.Vector2()}}};
{const vs=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,q=new THREE.PlaneGeometry(2,2);POST.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);POST.mesh=new THREE.Mesh(q);POST.mesh.frustumCulled=false;POST.sc=new THREE.Scene();POST.sc.add(POST.mesh);
 const sm=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 v;\n'+f,depthTest:false,depthWrite:false});
 POST.bright=sm({t:{value:null},d:{value:new THREE.Vector2()},uExp:POST.u.uExp},`uniform sampler2D t;uniform vec2 d;uniform float uExp;void main(){vec3 c=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)c+=min(texture2D(t,v+vec2(x,y)*d*1.4).rgb,vec3(14.));c/=9.;float l=max(c.r,max(c.g,c.b))*uExp;gl_FragColor=vec4(c*smoothstep(.75,1.7,l),1.);}`);
 POST.blur=sm({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`);
 /* 구석 그늘: 깊이에서 둘레의 가려짐을 셈한다(반 크기) */
 POST.ao=sm({t:{value:null},d:{value:new THREE.Vector2()},uP:{value:new THREE.Vector4()},uR:{value:1}},`uniform sampler2D t;uniform vec2 d;uniform vec4 uP;uniform float uR;
  float zv(vec2 u){float z=texture2D(t,u).r;return uP.x*uP.y/(uP.y-z*(uP.y-uP.x));}
  vec3 pv(vec2 u,float z){return vec3((u*2.-1.)*uP.zw*z,-z);}
  void main(){/* 깊이 칸의 한가운데에 맞춘다: 칸 모서리에 걸치면 비탈에 줄무늬가 진다 */vec2 c0=(floor(v/d+.25)+.5)*d;float z=zv(c0);if(z>90.){gl_FragColor=vec4(1.,1.,0.,1.);return;}vec3 p=pv(c0,z);vec2 e=d*1.;
   float zr=zv(c0+vec2(e.x,0.)),zl=zv(c0-vec2(e.x,0.)),zu=zv(c0+vec2(0.,e.y)),zd=zv(c0-vec2(0.,e.y));
   vec3 dx=abs(zr-z)<abs(z-zl)?pv(c0+vec2(e.x,0.),zr)-p:p-pv(c0-vec2(e.x,0.),zl),dy=abs(zu-z)<abs(z-zd)?pv(c0+vec2(0.,e.y),zu)-p:p-pv(c0-vec2(0.,e.y),zd);vec3 n=normalize(cross(dx,dy));
   float R=mix(.55,1.5,clamp(z/30.,0.,1.));vec2 rs=min(vec2(R)/(z*uP.zw)*.5,vec2(.16,.3));if(rs.y<d.y*1.5){gl_FragColor=vec4(1.,z/90.,0.,1.);return;}
   float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.28318,o=0.;
   for(int i=0;i<SMP;i++){float k=(float(i)+.5)/float(SMP),g=a+float(i)*2.39996;vec2 u=c0+vec2(cos(g),sin(g))*rs*(k*.94+.06);u=(floor(u/d)+.5)*d;float q=zv(u);vec3 w=pv(u,q)-p;float l=dot(w,w);o+=max(dot(w,n)-.012-.0022*z,0.)/(l+.012)*smoothstep(R*R*1.6,R*R*.25,l)*sqrt(l+.0001);}
   gl_FragColor=vec4(clamp(1.-o*2.1/float(SMP),0.,1.),z/90.,0.,1.);}`);POST.ao.defines={SMP:OPT.q>1?14:9};
 POST.aob=sm({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec2 c=texture2D(t,v).rg;float s=c.r*.3,w=.3;for(int i=1;i<4;i++)for(int j=-1;j<2;j+=2){vec2 q=texture2D(t,v+d*float(i*j)).rg;float k=(i==1?.24:i==2?.16:.08)*max(0.,1.-abs(q.g-c.g)*90./(.12+c.g*4.));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`);
 /* 눈이 적응하듯: 화면을 크게 흐린 밝기를 얻어, 하늘은 눌러 주고 그늘은 살짝 들어 올린다 */
 POST.lum=sm({t:{value:null},d:{value:new THREE.Vector2()},uExp:POST.u.uExp},`uniform sampler2D t;uniform vec2 d;uniform float uExp;void main(){float s=0.,w=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec3 c=min(texture2D(t,v+vec2(x,y)*d).rgb,vec3(20.));s+=log2(dot(c,vec3(.3,.59,.11))*uExp+.004);w+=1.;}gl_FragColor=vec4((s/w+8.)/12.,0.,0.,1.);}`);
 POST.lb=sm({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){float s=texture2D(t,v).r*.2,w=.2;for(int i=1;i<6;i++){float k=exp(-float(i*i)*.085)*.2;s+=(texture2D(t,v+d*float(i)).r+texture2D(t,v-d*float(i)).r)*k;w+=2.*k;}gl_FragColor=vec4(s/w,0.,0.,1.);}`);
 POST.final=sm(POST.u,`uniform sampler2D t,b1,b2,uAO,uDz,uLm;uniform float uLe;uniform float uAk,uShp;uniform vec2 uPx;uniform float uExp,uSat,uCon,uBloom,uHurt,uSup,uWhite,uFade,uT,uCold,uAsp;uniform vec3 uTint,uLift,uSunP,uDof;
  /* 초점에서 벗어난 정도: 뒤는 천천히, 바로 앞은 빠르게 흐려진다 */float coc(vec2 u){float z=texture2D(uAO,u).g*90.;return uDof.x*max(smoothstep(uDof.y*1.18+.6,uDof.y*3.6+7.,z),.62*smoothstep(uDof.y*.42,uDof.y*.14,z));}
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
  void main(){vec2 c=v-.5;float r=dot(c*vec2(uAsp*.62,1.),c*vec2(uAsp*.62,1.));float sp=uSup*r*.004+uHurt*r*.012;vec3 a=sp>.0004?vec3(texture2D(t,v+c*sp).r,texture2D(t,v).g,texture2D(t,v-c*sp).b):texture2D(t,v).rgb;
   if(uDof.x>.02){/* 영화 장면: 렌즈의 얕은 초점. 밝은 점은 동그랗게 번진다 */float k0=coc(v),W0=1.;vec3 S=a;float an=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*.9;for(int i=1;i<27;i++){float f=sqrt(float(i)/26.),g=float(i)*2.39996+an;vec2 u=v+vec2(cos(g)/uAsp,sin(g))*f*uDof.z;float k=coc(u),w=smoothstep(f-.18,f+.06,min(k,max(k0,k*.35)));vec3 q=min(texture2D(t,u).rgb,vec3(9.));w*=1.+.35*max(q.r,q.g);S+=q*w;W0+=w;}a=S/W0;}
   if(uShp>.01&&uDof.x<.02){/* 결을 또렷하게: 이웃 네 점과의 차이를 조금 키운다. 밝은 테가 생기지 않게 묶는다 */vec3 n=texture2D(t,v+vec2(0.,uPx.y)).rgb,s=texture2D(t,v-vec2(0.,uPx.y)).rgb,e=texture2D(t,v+vec2(uPx.x,0.)).rgb,w=texture2D(t,v-vec2(uPx.x,0.)).rgb;vec3 lo=min(a,min(min(n,s),min(e,w))),hi=max(a,max(max(n,s),max(e,w)));a=clamp(a+(a*4.-n-s-e-w)*uShp,lo*.92,hi*1.08);}
   if(r>.2&&uHurt>.3){vec3 s=a;float k=(uHurt-.3)*.35*smoothstep(.2,.45,r);for(int i=1;i<4;i++)s+=texture2D(t,v-c*float(i)*.012*k).rgb;a=s/4.;}
   if(uAk>.01&&texture2D(uDz,v).r>=.99999){float o=texture2D(uAO,v).r,l0=dot(a,vec3(.3,.59,.11))*uExp;a*=mix(vec3(1.),mix(vec3(.10,.085,.08),vec3(1.),pow(o,1.6)),uAk*mix(1.,.72,smoothstep(.3,1.6,l0)));}
   if(uLe>.01){float q=texture2D(uLm,v).r*12.-8.;a*=exp2(clamp((-1.35-q)*uLe,-.85,.55));}vec3 g=texture2D(b1,v).rgb,w=texture2D(b2,v).rgb;w=w/(1.+w*.45);a+=g*uBloom*.55+w*uBloom*.60;
   if(uSunP.z>.01){vec2 d=(uSunP.xy-v)/14.;vec2 p=v;vec3 s=vec3(0.);for(int i=0;i<14;i++){p+=d;s+=min(texture2D(b1,p).rgb,vec3(2.2))*(1.-float(i)/14.);}a+=s*uSunP.z*.045;}
   a=aces(a*uExp*uTint);a=pow(a,vec3(1./2.2));
   float l=dot(a,vec3(.3,.59,.11));a=mix(vec3(l),a,uSat*(1.-uHurt*.55)*(1.-uCold*.5));{/* 필름처럼: 지나치게 짙은 빛깔만 누른다. 불길처럼 밝은 것은 그대로 */float mx=max(a.r,max(a.g,a.b)),mn=min(a.r,min(a.g,a.b)),s=(mx-mn)/max(mx,.02);a=mix(a,vec3(l),.42*smoothstep(.30,.85,s)*(1.-smoothstep(.62,.95,mx)));}a=(a-.5)*uCon+.5;a+=uLift*(1.-l);
   {/* 필름의 응답: 어두운 데는 더 가라앉고 밝은 데는 부드럽게 눕는다. 그늘은 차갑게, 볕은 따뜻하게 */a=clamp(a,0.,1.);float m0=dot(a,vec3(.3,.59,.11)),m1=m0*m0*(3.-2.*m0);vec3 s=a*a*(3.-2.*a);a=mix(a,mix(a*(m1/max(m0,.004)),s,.30),.50);float m=dot(a,vec3(.3,.59,.11));a=mix(vec3(m),a,.88);a*=mix(vec3(.945,1.,1.055),vec3(1.012,1.002,.978),smoothstep(.06,.62,m));}
   a*=1.-r*(.50+.35*uSup);a=mix(a,vec3(.34,.02,.01)*(.35+l),smoothstep(.10,.52,r)*uHurt*.85);
   if(uCold>.02){float n=fract(sin(dot(floor(v*vec2(uAsp,1.)*130.),vec2(12.9,78.2)))*4375.5);a=mix(a,vec3(.82,.9,.98)*(.8+.2*n),smoothstep(.34-.2*uCold+n*.04,.55,r)*uCold*.8);}
   a+=(h(v*917.+fract(uT*7.3))-.5)*.032*(1.-l*.6);a=mix(a,vec3(1.,.97,.9),uWhite);a*=1.-uFade;gl_FragColor=vec4(a,1.);}`);
}
const rt=(w,h,s=0,d=false)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s,depthBuffer:d,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
const VIEW={w:0,h:0,k:1,tier:clamp(store.get('tier',0),0,4),/* 단계마다의 선명도 */scale(){return[1,.88,.78,.69,.6][this.tier]}};
function resize(){const pr=Math.min(window.devicePixelRatio||1,[1.25,1.6,2][OPT.q]);const r=$('#root').getBoundingClientRect(),rot=document.body.classList.contains('rot');const W=rot?r.height:r.width,H=rot?r.width:r.height;if(!W||!H)return;VIEW.w=W;VIEW.h=H;
  const w=Math.max(2,Math.round(W*pr*VIEW.scale())),h=Math.max(2,Math.round(H*pr*VIEW.scale()));renderer.setPixelRatio(1);renderer.setSize(w,h,false);
  for(const k of['m','a','b','c','e'])POST[k]?.dispose();POST.m=rt(w,h,OPT.q>0?VIEW.tier>1?2:4:0,true);{const D=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);D.minFilter=D.magFilter=THREE.NearestFilter;POST.m.depthTexture=D}for(const k of['o1','o2']){POST[k]?.dispose();POST[k]=new THREE.WebGLRenderTarget(Math.max(2,w>>1),Math.max(2,h>>1),{depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter})}const q=(d)=>[Math.max(2,w/d|0),Math.max(2,h/d|0)];POST.a=rt(...q(4));POST.b=rt(...q(4));POST.c=rt(...q(12));POST.e=rt(...q(12));for(const k of['l1','l2']){POST[k]?.dispose();POST[k]=new THREE.WebGLRenderTarget(...q(16),{depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter})}
  cam.aspect=vmCam.aspect=W/H;POST.u.uAsp.value=W/H;cam.updateProjectionMatrix();vmCam.updateProjectionMatrix()}
function blit(m,src,dst,dx,dy){POST.mesh.material=m;if(m.uniforms.t)m.uniforms.t.value=src;if(m.uniforms.d)m.uniforms.d.value.set(dx,dy);renderer.setRenderTarget(dst);renderer.render(POST.sc,POST.cam)}
function setQuality(){U.uSQ.value=OPT.q>0?1:0;const s=VIEW.tier>2?1024:[1024,1536,2048][OPT.q];if(sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}resize()}
const SH=44;{const c=sun.shadow.camera;c.left=c.bottom=-SH;c.right=c.top=SH;c.near=1;c.far=260;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05}
/* 먼 그림자: 장을 지을 때 온 지도의 그림자를 한 장 떠 둔다. 가까운 그림자(±44m)가 닿지 않는 건물·언덕·나무를 맡는다 */
const FSH={need:false,near:null,sh:null,make(){this.need=OPT.q>0},drop(){U.uFk.value=0},
  shoot(){this.need=false;if(!this.sh){this.sh=sun.shadow.clone();this.sh.map=null;this.sh.normalBias=0;this.sh.bias=0}const S=this.sh,c=S.camera,n=sun.shadow,d=(sunDir.y<.12?new V3(sunDir.x,.12,sunDir.z).normalize():sunDir.clone()),s=[1024,1536,2048][OPT.q];S.mapSize.set(s,s);if(S.map&&S.map.width!==s){S.map.dispose();S.map=null}
    /* 해가 보는 쪽에서 지도가 꼭 맞게 들어오도록 */const px=sun.position.clone(),tx=sun.target.position.clone();sun.target.position.set(0,0,0);sun.position.copy(d).multiplyScalar(300);const M=new M4().lookAt(sun.position,sun.target.position,new V3(0,1,0)).invert(),v=new V3();let a=[1e9,1e9,-1e9,-1e9,1e9,-1e9];const X=W.w/2-2,Z=W.d/2-2;for(const x of[-X,X])for(const z of[-Z,Z])for(const y of[-6,30]){v.set(x,y,z).applyMatrix4(M);a=[Math.min(a[0],v.x),Math.min(a[1],v.y),Math.max(a[2],v.x),Math.max(a[3],v.y),Math.min(a[4],v.z),Math.max(a[5],v.z)]}
    c.left=a[0];c.right=a[2];c.bottom=a[1];c.top=a[3];c.near=Math.max(1,300-a[5]-20);c.far=300-a[4]+20;c.updateProjectionMatrix();sun.target.updateMatrixWorld();sun.updateMatrixWorld();
    /* 사람과 움직이는 것은 빼고 뜬다 */const hid=[],off=m=>{if(m&&m.visible){m.visible=false;hid.push(m)}};for(const m of men)off(m.rig.root);for(const t in VATS)for(const m of VATS[t].m)off(m);
    if(!this.rt)this.rt=new THREE.WebGLRenderTarget(4,4);sun.shadow=S;U.uFk.value=0;const g=scene.matrixWorldAutoUpdate;renderer.setRenderTarget(this.rt);renderer.render(scene,cam);sun.shadow=n;for(const m of hid)m.visible=true;sun.position.copy(px);sun.target.position.copy(tx);sun.target.updateMatrixWorld();
    if(S.map){U.uFS.value=S.map.texture;U.uFM.value.copy(S.matrix);U.uFk.value=1;U.uFP.value.set(1/s,1/s,1/(c.far-c.near),(c.right-c.left)/s)}renderer.setRenderTarget(null)}};
const EMPTY=new THREE.Scene();EMPTY.matrixWorldAutoUpdate=false;
function render(){renderer.info.reset();if(FSH.need)FSH.shoot();
  /* 그림자는 보는 쪽 앞을 중심으로, 텍셀에 맞춰 옮겨 떨림을 막는다 */
  const f=new V3(-Math.sin(cam.rotation.y),0,-Math.cos(cam.rotation.y)).multiplyScalar(SH*.62).add(cam.position),tx=SH*2/sun.shadow.mapSize.x;
  const d=sunDir.y<.12?new V3(sunDir.x,.12,sunDir.z).normalize():sunDir;f.x=Math.round(f.x/tx)*tx;f.z=Math.round(f.z/tx)*tx;f.y=Math.round(cam.position.y);sun.target.position.copy(f);sun.position.copy(f).addScaledVector(d,130);sun.target.updateMatrixWorld();
  vmSun.color.copy(sun.color);vmSun.position.copy(sunDir).applyQuaternion(_q.copy(cam.quaternion).invert()).multiplyScalar(2).add(vmSun.target.position);vmHemi.intensity=hemi.intensity;
  sky.position.copy(cam.position);
  renderer.setRenderTarget(POST.m);renderer.clear();renderer.render(scene,cam);
  const ao=OPT.q>0&&VIEW.tier<3;POST.u.uAk.value=ao?1:0;POST.u.uDz.value=POST.m.depthTexture;if(ao){const w=POST.m.width,h=POST.m.height,t=Math.tan(cam.fov*PI/360);POST.ao.uniforms.uP.value.set(cam.near,cam.far,t*cam.aspect,t);blit(POST.ao,POST.m.depthTexture,POST.o1,1/w,1/h);blit(POST.aob,POST.o1.texture,POST.o2,2/w,0);blit(POST.aob,POST.o2.texture,POST.o1,0,2/h);POST.u.uAO.value=POST.o1.texture;renderer.setRenderTarget(POST.m)}
  renderer.setRenderTarget(POST.m);if(!vmRoot.visible&&ao){renderer.clearDepth();renderer.render(EMPTY,vmCam)}
  if(vmRoot.visible){renderer.clearDepth();const a=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=OPT.q>0&&VIEW.tier<3;renderer.render(vmScene,vmCam);renderer.shadowMap.autoUpdate=a}
  const w=POST.m.width,h=POST.m.height;blit(POST.bright,POST.m.texture,POST.a,1/w*2,1/h*2);blit(POST.blur,POST.a.texture,POST.b,4/w,0);blit(POST.blur,POST.b.texture,POST.a,0,4/h);
  blit(POST.blur,POST.a.texture,POST.c,10/w,0);blit(POST.blur,POST.c.texture,POST.e,0,14/h);blit(POST.blur,POST.e.texture,POST.c,22/w,0);blit(POST.blur,POST.c.texture,POST.e,0,22/h);
  const u=POST.u;u.b1.value=POST.a.texture;u.b2.value=POST.e.texture;if(OPT.q>0){blit(POST.lum,POST.m.texture,POST.l1,3/w,3/h);blit(POST.lb,POST.l1.texture,POST.l2,22/w,0);blit(POST.lb,POST.l2.texture,POST.l1,0,22/h);u.uLm.value=POST.l1.texture;u.uLe.value=ENV.lex??.30}else u.uLe.value=0;
  const sp=_v.copy(U.uSun.value).multiplyScalar(500).add(cam.position).project(cam);const on=OPT.q>0&&sp.z<1&&Math.abs(sp.x)<1.3&&Math.abs(sp.y)<1.4;u.uSunP.value.set(sp.x*.5+.5,sp.y*.5+.5,on?(ENV.rays??.6)*smooth(1.4,.6,Math.max(Math.abs(sp.x),Math.abs(sp.y))):0);
  {/* 초점은 카메라가 바라보는 점까지의 거리 */const on=ao&&Lv.cine&&Lv.camF&&cam.fd;const f=on?cam.fd:0;u.uDof.value.set(on?1-smooth(11,26,f)*.75:0,Math.max(1.2,f),.0085)}u.uPx.value.set(1/w,1/h);u.uShp.value=OPT.q>0?.16+.05*VIEW.tier:0;blit(POST.final,POST.m.texture,null,0,0)}
const sunDir=new V3(0,1,0);
/* 그림자 지도를 그릴 때만 가벼운 겉껍질로 바꿔 끼운다. 그림자 모양은 거의 같고 면은 훨씬 적다 */
{const R_=renderer.shadowMap.render;renderer.shadowMap.render=function(l,s,c){if(s!==scene||!this.autoUpdate&&!this.needsUpdate)return R_.call(this,l,s,c);const b=[];const sw=(m,g)=>{if(g&&m.geometry!==g){b.push(m,m.geometry);m.geometry=g}};
  for(const c of W.ch)if(c.m.visible)sw(c.m,c.m.userData.lo);for(const m of W.vh)sw(m,m.userData.lo);for(const t in VATS)for(const m of VATS[t].m)if(m.visible&&m.castShadow)sw(m,m.sg);for(const m of men){const r=m.rig;if(!r.mesh.geometry||!r.mesh.castShadow)continue;const L=r.L<1?2:Math.min(3,r.L+1);if(L>r.L){sw(r.mesh,bodyG(r.type,L));sw(r.hm,headGeo(r.face,L,TYPES[r.type].hat))}}
  R_.call(this,l,s,c);for(let i=0;i<b.length;i+=2)b[i].geometry=b[i+1]}}

/* ───────── 입자 ───────── */
const FBU={uSn:{value:new V3(1,1,1)},uSh:{value:new V3(1,1,1)},uCt:{value:1}};
/* k: 0~3은 연기 뭉치로 바뀐다. 4~7 불똥·돌조각 따위, 8 연기 9 폭발 10 불길 11 흙기둥(9~11은 바닥에 세운다. s는 높이) */
class PSys{constructor(n,add){this.n=n;this.a=[];this.im=[];this.add=add;const g=this.g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
    const mk=(k,s)=>{const b=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);return b};this.P=mk('iP',4);this.D=mk('iD',4);this.C=mk('iC',4);g.instanceCount=0;
    this.m=new THREE.ShaderMaterial({uniforms:{t:{value:T.fx},fb:{value:T.fb},uSun:U.uSun,...FBU,uFC:{value:scene.fog.color},uFD:{value:.01}},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:add?THREE.OneFactor:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,
      vertexShader:`attribute vec4 iP,iD,iC;uniform vec3 uSun;varying vec2 vU;varying vec4 vC;varying float vZ,vG;varying vec3 vK,vL;void main(){float k=iD.y,mr=iD.x<0.?-1.:1.;vC=iC;vG=9.;vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;vec4 m=viewMatrix*vec4(iP.xyz,1.);vec3 L=(viewMatrix*vec4(uSun,0.)).xyz;vL=L;
        if(k<8.5){float a=k<7.5?iD.x:iD.x*sign(iD.x),c=cos(a),s=sin(a);vec2 q=mat2(c,s,-s,c)*position.xy*iP.w;m.xy+=q;if(k>7.5){vL=vec3(vec2(c*L.x+s*L.y,-s*L.x+c*L.y)*vec2(mr,1.),L.z);vG=(iP.y+dot(vec3(q,0.),up)-iD.w)/(iP.w*.35+.05);}}
        else{float w=k>9.5?.25:.5;m.xyz+=vec3(position.x*w*iP.w,0.,0.)+up*(position.y*.5+.5)*iP.w;vL.x*=mr;}
        vZ=-m.z;gl_Position=projectionMatrix*m;vec2 uv=position.xy*.5+.5;if(k<7.5)vU=(vec2(mod(k,4.),1.-floor(k/4.))+uv)*vec2(.25,.5);else vU=vec2(mr>0.?uv.x:1.-uv.x,uv.y);vK=vec3(k,iD.z,0.);}`,
      fragmentShader:`uniform sampler2D t,fb;uniform vec3 uFC,uSn,uSh;uniform float uFD,uCt;varying vec2 vU;varying vec4 vC;varying float vZ,vG;varying vec3 vK,vL;${FLAME}
       vec4 two(vec2 o,vec2 n,vec2 z){float f=vK.y,i=floor(f);vec2 u=clamp(vU,vec2(.008),vec2(.992));vec4 c=fcell(fb,o,n,z,u,i);if(vZ<26.)c=mix(c,fcell(fb,o,n,z,u,min(i+1.,n.x*n.y-1.)),f-i);return c;}
       void main(){float f=exp(-uFD*uFD*vZ*vZ),nr=smoothstep(.1,1.2,vZ);
        if(vK.x<7.5){vec4 c=texture2D(t,vU);float a=c.a*vC.a*nr;${add?'gl_FragColor=vec4(c.rgb*vC.rgb*a*f,a);':'gl_FragColor=vec4(mix(uFC,c.rgb*vC.rgb,f)*a,a);'}return;}
        if(vK.x>9.5&&vK.x<10.5){vec4 c=two(vec2(0.,.5),vec2(8.,4.),vec2(.0625,.125));gl_FragColor=vec4(flm(c.r)*vC.rgb*vC.a*f*nr,0.);return;}
        bool sm=vK.x<8.5,bm=!sm&&vK.x<9.5;vec4 c=sm?two(vec2(0.),vec2(8.),vec2(.0625)):bm?two(vec2(.5,0.),vec2(8.),vec2(.0625)):two(vec2(.5),vec2(8.,4.),vec2(.0625,.125));
        float w=abs(vL.x)+abs(vL.y)+abs(vL.z),sd=bm?c.g:vL.x>0.?c.r:c.g,lt=(sd*abs(vL.x)+(vL.y>0.?c.b:1.-c.b)*abs(vL.y)+(vL.z>0.?.80:.30+.6*(1.-c.a))*abs(vL.z))/w;
        float a=c.a*vC.a*nr*smoothstep(0.,1.,vG);vec3 q=vC.rgb*mix(uSh*(.62+.35*c.b),uSn*(.30+1.25*lt),uCt);
        gl_FragColor=vec4(mix(uFC,q,f)*a+(bm?flm(c.r*1.15)*1.5*nr*f*min(vC.a*1.6,1.):vec3(0.)),a);}`});
    this.mesh=new THREE.Mesh(g,this.m);this.mesh.frustumCulled=false;this.mesh.renderOrder=add?6:5;scene.add(this.mesh)}
  /* o: p,v,life,s0,s1,col,a,k(무늬),rot,vr,grav,drag. f0→f1: 그림책의 처음과 끝 장 */
  put(o){if(this.a.length>=this.n)this.a.shift();if(!this.add&&o.k<4){o.k=8;o.f0=Math.random()*9;o.f1=o.f0+Math.min(52,14+(o.life||1)*9);o.s0*=1.1;o.s1*=1.12;o.gy=W.ground(o.x,o.z);o.fp=.7}o.t=0;o.rot=o.rot??(Math.random()*TAU+.01)*(o.k>7&&Math.random()<.5?-1:1);this.a.push(o)}
  /* 이번 한 장면만 그리는 것 */
  now(o){this.im.push(o)}
  tick(dt){const L=this.a;let j=0;for(let i=0;i<L.length;i++){const p=L[i];p.t+=dt;if(p.t>=p.life)continue;const d=Math.exp(-(p.drag??1)*dt);p.vx*=d;p.vy=p.vy*d-(p.grav||0)*dt;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=(p.vr||0)*dt*(p.rot<0?-1:1)*(p.k>7?.35:1);L[j++]=p}L.length=j;
    const P=this.P.array,D=this.D.array,C=this.C.array;for(let i=0;i<j;i++){const p=L[i],u=p.t/p.life,a=i*4;P[a]=p.x;P[a+1]=p.y;P[a+2]=p.z;P[a+3]=lerp(p.s0,p.s1,p.ease?1-Math.pow(1-u,3):u);D[a]=p.rot;D[a+1]=p.k;D[a+2]=p.f1?lerp(p.f0,p.f1,p.fp?Math.pow(u,p.fp):u):0;D[a+3]=p.gy??-99;
      const f=p.fi?Math.min(1,u/p.fi):1;C[a]=p.c[0];C[a+1]=p.c[1];C[a+2]=p.c[2];C[a+3]=p.a*f*Math.pow(1-u,p.fo??1.2)}
    for(const p of this.im){if(j>=this.n)break;const a=j++*4;P[a]=p.x;P[a+1]=p.y;P[a+2]=p.z;P[a+3]=p.s;D[a]=p.rot;D[a+1]=p.k;D[a+2]=p.f;D[a+3]=-99;C[a]=p.c[0];C[a+1]=p.c[1];C[a+2]=p.c[2];C[a+3]=p.a}this.im.length=0;
    this.g.instanceCount=j;for(const b of[this.P,this.D,this.C]){b.needsUpdate=true;b.clearUpdateRanges?.();b.addUpdateRange?.(0,j*4)}this.m.uniforms.uFD.value=scene.fog.density*.8;
    /* 해와 하늘의 빛깔(밝기는 입자 색에 이미 들어 있다) */if(!this.add){const n=(c,v)=>{const l=c.r*.3+c.g*.59+c.b*.11+1e-4;v.set(lerp(1,c.r/l,.7),lerp(1,c.g/l,.7),lerp(1,c.b/l,.7))};n(sun.color,FBU.uSn.value);n(hemi.color,FBU.uSh.value);const S=sun.intensity*(sun.color.r+sun.color.g+sun.color.b)/3;FBU.uCt.value=clamp(S/(S+hemi.intensity*1.1+.35),.25,.9)}}}
/* 불길 하나: 그림책을 돌려 그린다 */
const flameAt=(x,y,z,s,i=0,c=1,a=1)=>GLO.now({x,y,z,s,k:10,rot:i&1?-1:1,f:(U.uTime.value*(17+i%5)+i*7.3)%31,c:[c,c,c],a});
const SMK=new PSys(420,false),GLO=new PSys(360,true);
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
  boom(p,s=1,o={}){const L=amb(),n=fxk()*clamp(1.35-SMK.a.length/170,.3,1)/* 포탄이 잇따를 때는 한 발마다의 먼지를 줄인다 */,d=W.dust,wat=o.water;flash(_v.set(p.x,p.y+1.2,p.z),60*s,0xff9a48,.32,46*s);
    const c=wat?[.8,.86,.88]:d,big=s>=1.4,H=(o.lite?5.4:9.2)*s,Q=(x,y,z,vx,vy,vz,life,s0,s1,k,a,e={})=>SMK.put({x:p.x+x,y:p.y+y,z:p.z+z,vx,vy,vz,life,s0,s1,c:[c[0]*L*k,c[1]*L*k*.985,c[2]*L*k*.96],a,k:Math.random()*4|0,drag:1.6,ease:1,vr:(Math.random()-.5)*.8,...e}),r=k=>(Math.random()-.5)*k;
    /* 번쩍임과 불덩이 */if(!wat){GLO.put({x:p.x,y:p.y+.8,z:p.z,vx:0,vy:0,vz:0,life:.10,s0:3.4*s,s1:5.8*s,c:[5,3,1.5],a:1,k:5});FX.spark(p,22*n,{sp:20*s,life:.9,s:.055});
      SMK.put({x:p.x,y:p.y-.15,z:p.z,vx:0,vy:0,vz:0,life:big?2.6:1.15,s0:H*(big?.72:.47),s1:H*(big?.88:.60),c:[.17*L,.16*L,.15*L],a:.95,k:9,f0:big?0:1,f1:big?62:34,fp:.62,fo:.55,drag:0})}
    /* 치솟는 흙기둥: 굵기와 높이가 다른 것을 겹쳐 덩어리져 보이지 않게 */for(let i=0;i<(n>.7?3:n>.4?2:1);i++)SMK.put({x:p.x+r(1)*.9*s*i,y:p.y-.12*s,z:p.z+r(1)*.9*s*i,vx:0,vy:0,vz:0,life:(wat?1.7:2.3)+i*.45,s0:H*[1,.80,.60][i]*(.94+Math.random()*.14),s1:H*[1.14,.95,.76][i],c:[c[0]*L*(wat?1:.46+i*.14),c[1]*L*(wat?1:.44+i*.14),c[2]*L*(wat?1:.42+i*.14)],a:.98,k:11,f0:0,f1:31,fp:.68,fo:.62,drag:0});
    /* 줄기를 채우는 흙먼지: 솟았다가 무너져 내린다 */for(let i=0;i<7*n;i++){const h=i/7;Q(r(.8)*s,(.3+h*1.2)*s,r(.8)*s,r(2.2)*s,(4+h*10+Math.random()*2.5)*s,r(2.2)*s,2.1+Math.random()*1.4,.5*s,(1.8+h*2.2)*s,wat?1:.58+Math.random()*.25,.58,{grav:3.4,drag:1.5,fi:.04})}
    /* 땅을 따라 밀려 퍼지는 먼지 고리 */for(let i=0;i<9*n;i++){const a=i/9*TAU+Math.random()*.5,v=(7+Math.random()*6)*s;Q(Math.cos(a)*.4,.7*s,Math.sin(a)*.4,Math.cos(a)*v,1.1+Math.random()*.9,Math.sin(a)*v,2.4+Math.random()*2,.6*s,(3.6+Math.random()*1.6)*s,1.10+Math.random()*.25,.66,{drag:2.7,grav:.5,fi:.03})}
    /* 남아서 바람에 밀려가는 먼지 */for(let i=0;i<4*n;i++)Q(r(1.6)*s,(.8+Math.random()*2.6)*s,r(1.6)*s,.7+r(.8),(.5+Math.random()*.7)*s,.2+r(.8),4+Math.random()*3,1.3*s,(4.8+Math.random()*2.4)*s,1.0+Math.random()*.2,.42,{grav:wat?3:.10,drag:.8,fi:.2,vr:r(.25)});
    /* 튀어 오르는 흙덩이: 굵은 것은 느리게, 잔 것은 멀리 */for(let i=0;i<30*n;i++){const a=Math.random()*TAU,g=i%4===0,q=g?1+Math.random()*4:2+Math.random()*9,z=g?.10+Math.random()*.13:.025+Math.random()*.06;SMK.put({x:p.x,y:p.y+.3,z:p.z,vx:Math.cos(a)*q*s,vy:(5+Math.random()*(g?6:12))*s,vz:Math.sin(a)*q*s,life:1.5+Math.random()*1.1,s0:z,s1:z*.8,c:[c[0]*L*.32,c[1]*L*.31,c[2]*L*.30],a:1,k:6,grav:12,drag:g?.08:.3,vr:8,fo:.2})}
    if(!wat&&!o.lite)for(let i=0;i<3*n;i++)SMK.put({x:p.x+r(1.2)*s,y:p.y+(1.4+i*.5)*s,z:p.z+r(1.2)*s,vx:.6,vy:1.9+Math.random(),vz:.25,life:5+Math.random()*4,s0:1.3*s,s1:5.4*s,c:[.17*L,.16*L,.15*L],a:.42,k:i%4,vr:.2,drag:.5,ease:1,fi:.18});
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
  put(a,b,col,w=.013,sp=360){const o=this.a[this.i++%this.n];o.ax=a.x;o.ay=a.y;o.az=a.z;const L=hyp(b.x-a.x,b.y-a.y,b.z-a.z)||1;o.dx=(b.x-a.x)/L;o.dy=(b.y-a.y)/L;o.dz=(b.z-a.z)/L;o.L=L;o.t=0;o.c=col;o.w=w;o.sp=sp},
  tick(dt){const P=this.pos,C=this.c,cp=cam.position;for(let i=0;i<this.n;i++){const o=this.a[i],k=i*18;if(o.t*o.sp-9>o.L||!o.L){for(let j=0;j<18;j++)P[k+j]=0;continue}
      const h=Math.min(o.t*o.sp+3,o.L),t=Math.max(h-4.2,0);o.t+=dt;const ax=o.ax+o.dx*t,ay=o.ay+o.dy*t,az=o.az+o.dz*t,bx=o.ax+o.dx*h,by=o.ay+o.dy*h,bz=o.az+o.dz*h;
      let sx=o.dy*(bz-cp.z)-o.dz*(by-cp.y),sy=o.dz*(bx-cp.x)-o.dx*(bz-cp.z),sz=o.dx*(by-cp.y)-o.dy*(bx-cp.x);const D=hyp(bx-cp.x,by-cp.y,bz-cp.z),l=(hyp(sx,sy,sz)||1)/(o.w*(1+D*.022));sx/=l;sy/=l;sz/=l;
      const ka=.3*clamp(hyp(ax-cp.x,ay-cp.y,az-cp.z)/9,.04,1),kb=clamp(D/9,.05,1);const v=[ax-sx*ka,ay-sy*ka,az-sz*ka,bx-sx*kb,by-sy*kb,bz-sz*kb,bx+sx*kb,by+sy*kb,bz+sz*kb,ax-sx*ka,ay-sy*ka,az-sz*ka,bx+sx*kb,by+sy*kb,bz+sz*kb,ax+sx*ka,ay+sy*ka,az+sz*ka];for(let j=0;j<18;j++)P[k+j]=v[j];
      for(let j=0;j<6;j++){const f=(j===0||j===3||j===5)?0:1;C[k+j*3]=o.c[0]*f;C[k+j*3+1]=o.c[1]*f;C[k+j*3+2]=o.c[2]*f}}
    this.m.geometry.attributes.position.needsUpdate=true;this.m.geometry.attributes.color.needsUpdate=true}};TR.init();

/* ───────── 비·눈: 카메라 둘레 상자 안에서 되풀이 ───────── */
const WX={m:null,set(kind,k=1){if(this.m){scene.remove(this.m);this.m.geometry.dispose();this.m.material.dispose();this.m=null}U.uRain.value=kind==='rain'?1:0;if(!kind)return;const rain=kind==='rain',ash=kind==='ash',n=Math.floor((rain?2600:ash?420:2600)*k*[.5,.8,1][OPT.q]),p=[],o=[];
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
