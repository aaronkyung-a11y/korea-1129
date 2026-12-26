import fs from 'fs';import {MeshoptSimplifier as S} from '../mo/x/package/meshopt_simplifier.js';await S.ready;S.useExperimentalFeatures=true;
const J=JSON.parse(fs.readFileSync('work/g.json.fp','utf8')),out={};
for(const g of J){const P=new Float32Array(g.p),A=new Float32Array(g.a);let I=new Uint32Array(g.i);const L=[];for(const t of g.t){const[r,e]=S.simplifyWithAttributes(I,P,3,A,5,g.name==='head'?[.5,.5,.3,.3,.3]:[.35,.35,.3,.3,.3],null,t*3,1,[]);let q=r;if(q.length>t*3*1.35){const[b]=S.simplify(I,P,3,t*3,1,[]);if(b.length<q.length)q=b;if(q.length>t*3*1.35){const[c]=S.simplifySloppy(I,P,3,null,t*3,1);if(c.length>30&&t<300)q=c}}L.push(Array.from(q));I=q;console.log(g.name,t,q.length/3,e.toFixed(4))}out[g.name]=L}
fs.writeFileSync('work/lod.fp.json',JSON.stringify(out));
