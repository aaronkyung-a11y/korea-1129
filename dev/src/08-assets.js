/* ───────── 사진 질감과 사람 자료 ─────────
   사람: MakeHuman(CC0) 인체로 만든 얼굴 16명·옷·손. 질감·하늘·식물·바위: Poly Haven, ambientCG(CC0) 사진과 스캔.
   걸음과 자세: CMU 모션 캡처(mocap.cs.cmu.edu, 자유 이용). 재장전·폭발 소리: OpenGameArt의 CC0 녹음. */
const AXD=/*AXD*/{};
const AX={jobs:[],n:0,
  url:k=>AXD[k]||'assets/'+k,
  bin(k){const u=this.url(k);if(u.startsWith('data:')){const b=atob(u.slice(u.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return Promise.resolve(a.buffer)}return fetch(u).then(r=>{if(!r.ok)throw Error(k);return r.arrayBuffer()})},
  wait(){return Promise.all(this.jobs)},
  job(p){this.jobs.push(p.then(()=>{this.n++}));return p},
  /* 그림은 뒤늦게 채워진다. 채워지기 전에는 회색 한 점 */
  tex(k,o={}){const c=document.createElement('canvas');c.width=c.height=4;const g=c.getContext('2d');g.fillStyle=o.fill||'#999';g.fillRect(0,0,4,4);const t=new THREE.Texture(c);t.flipY=o.flip===true;t.wrapS=t.wrapT=o.clamp?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.anisotropy=o.an||4;if(o.srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;
    this.job(new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const d=im.decode?im.decode().catch(()=>{}):Promise.resolve();d.then(()=>{t.dispose();t.image=o.small&&OPT.q<o.small?shrink(im,.5):im;t.needsUpdate=true;ok()})};im.onerror=()=>no(Error(k));im.src=this.url(k)}));return t}};
/* 장이 시작될 때 필요한 그림만 풀어 둔다 */
const PIC={c:new Map(),get(k){let q=this.c.get(k);if(!q){q={im:null};q.p=new Promise((ok,no)=>{const im=new Image();im.onload=()=>{(im.decode?im.decode().catch(()=>{}):Promise.resolve()).then(()=>{q.im=im;ok(im)})};im.onerror=()=>{this.c.delete(k);no(Error(k))};im.src=AX.url(k)});this.c.set(k,q)}return q.p},
  need(L){for(const k of[...this.c.keys()])if(!L.includes(k)&&!window.__TEST)this.c.delete(k);return Promise.all(L.map(k=>this.get(k)))},im(k){return this.c.get(k)?.im}};
const shrink=(im,k)=>{const c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c};
