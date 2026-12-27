/* ───────── 스캔한 나무·풀·바위·소품 (Poly Haven, CC0) ───────── */
T.flora=AX.tex('flora.webp',{small:1,srgb:true,clamp:true,an:4});T.scan=AX.tex('scan.webp',{small:1,srgb:true,clamp:true,an:6});T.scann=AX.tex('scann.webp',{small:2,clamp:true,an:4,fill:'#8080c0'});
U.uScN.value=T.scann;
MAT.flora=mat('leaf',{map:T.flora,alphaTest:.34,alphaToCoverage:true,side:THREE.DoubleSide,roughness:1},{TREE:1});
MAT.tuft=mat('leaf',{map:T.flora,alphaTest:.34,alphaToCoverage:true,side:THREE.DoubleSide,roughness:1},{TILE:1});
MAT.scan=mat('scan',{map:T.scan,roughness:1},{SNOWY:1});
const GS={},FL={uv:{},pine:[],far:[]};
AX.job(Promise.all([AX.bin('scan.bin'),AX.bin('scan.json')]).then(([b,j])=>{const J=JSON.parse(new TextDecoder().decode(j));FL.uv=J.uv;
  for(const k in J.m){const m=J.m[k],p=new Int16Array(b,m.o[0],m.n*3),n=new Int8Array(b,m.o[1],m.n*4),u=new Uint16Array(b,m.o[2],m.n*2),g=new THREE.BufferGeometry(),P=new Float32Array(m.n*3),N=new Float32Array(m.n*3),U_=new Float32Array(m.n*2);for(let i=0;i<m.n*3;i++)P[i]=p[i]/32767*m.s;for(let i=0;i<m.n;i++)for(let q=0;q<3;q++)N[i*3+q]=n[i*4+q]/127;for(let i=0;i<m.n*2;i++)U_[i]=u[i]/65535;
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U_,2));const ix=q=>[...new Uint16Array(b,m.i[q][0],m.i[q][1])];g.setIndex(ix(0));g.userData.lo=ix(1);g.keep=1;g.computeBoundingBox();const s=g.boundingBox.getSize(new V3());g.userData.sz=[s.x,s.y,s.z];g.userData.c=[(g.boundingBox.min.x+g.boundingBox.max.x)/2,g.boundingBox.min.y,(g.boundingBox.min.z+g.boundingBox.max.z)/2];GS[k]=g}
  /* 나무: 가지 뭉치마다 사진 두 장을 엇갈려 세운다 */
  J.pine.forEach((t,j)=>{const mk=(L,pre,far)=>{const p=[],n=[],u=[],c=[],ix=[];L.forEach((q,i)=>{const v=J.uv[pre+j+'_'+i],b=p.length/3;for(const[a,d]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const x=q[0]+q[3]*a+q[6]*d,y=q[1]+q[4]*a+q[7]*d,z=q[2]+q[5]*a+q[8]*d;p.push(x,y,z);const w=new V3(x-t.c[0],(y-t.c[1]*.86)*.75,z-t.c[2]).normalize();if(far)w.set(w.x*.7,.6,w.z*.7).normalize();n.push(w.x,w.y,w.z);u.push(a<0?v[0]:v[2],d<0?v[3]:v[1]);c.push(1,1,1)}ix.push(b,b+1,b+2,b,b+2,b+3)});
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.keep=1;return g};
    const w=GS['pine'+j],P=w.attributes.position,q=w.attributes.uv,K=new Float32Array(P.count*3),lo=C('#5b4a3c'),hi=C('#a4623a');for(let i=0;i<P.count;i++){const y=P.getY(i),k=smooth(.25,.7,y/t.h),r=.75+hash(i,5)*.35;K[i*3]=lerp(lo[0],hi[0],k)*r;K[i*3+1]=lerp(lo[1],hi[1],k)*r;K[i*3+2]=lerp(lo[2],hi[2],k)*r;q.setXY(i,q.getX(i)*2,y*.55)}w.setAttribute('color',new THREE.BufferAttribute(K,3));
    FL.pine.push({h:t.h,crown:mk(t.t,'p'),wood:w,far:mk(t.f,'f',1)})})}));
/* 스캔 소품을 정적인 묶음에 넣는다. 크기를 주면 그 크기에 맞춘다 */
function putScan(k,x,y,z,ry,sz,col=[1,1,1],o={}){const g=GS[k],s=g.userData.sz,c=g.userData.c;let sx,sy,sz_;if(Array.isArray(sz)){sx=sz[0]/s[0];sy=sz[1]/s[1];sz_=sz[2]/s[2]}else sx=sy=sz_=sz;const m=TM(x,y,z,o.rx||0,ry,o.rz||0,sx,sy,sz_).multiply(TM(-c[0],-c[1],-c[2]));W.B.add('scan',g,m,col,{ao:o.ao??y-.02,aoh:o.aoh||.5,jit:0})}
const tintOf=(c,k=.6,b=1)=>{const a=(c[0]+c[1]+c[2])/3||1;return c.map(v=>lerp(1,v/a,k)*b)};
/* 풀 한 포기: 세 장을 엇갈려 세우고, 자리마다 다른 풀 그림을 고른다 */
const tuftG=(()=>{const p=[],n=[],u=[],c=[],ix=[];for(let i=0;i<3;i++){const a=i*PI/3+.2,x=Math.cos(a),z=Math.sin(a),b=p.length/3;for(const[s,h]of[[-.5,0],[.5,0],[.5,1],[-.5,1]]){p.push(x*s,h*.62-.03,z*s);n.push(z*.25,.95,-x*.25);u.push(s+.5,h);const k=h?1.12:.5;c.push(k,k,k)}ix.push(b,b+1,b+2,b,b+2,b+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.keep=1;return g})();
const tileOf=k=>{const v=FL.uv[k];return[v[0],v[1],v[2]-v[0],v[3]-v[1]]};
/* 마른 정도에 맞는 풀 그림 */
const TK_=['g0','g1','g2','g3','g_w'],TD_=['d0','d1','d2'];
const tuftKind=(c,r)=>{const dry=clamp((c[0]/Math.max(c[1],.001)-.88)/.24);return r<dry*.85?TD_[(r*97|0)%3]:TK_[(r*131|0)%(r>.93?5:4)]};
function tuftMesh(n){const g=tuftG.clone();g.keep=0;const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);g.setAttribute('aU',a);const I=new THREE.InstancedMesh(g,MAT.tuft,n);I.uT=a;I.receiveShadow=true;I.castShadow=false;I.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);return I}
