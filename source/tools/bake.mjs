// bakes CC0 bodies, clothes, hair and clips into one small binary + two texture strips
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptSimplifier as S} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';import zlib from 'zlib';
await S.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),Q='/home/claude/q/git/t1/models/quaternius/',OUT='/home/claude/lb/';
const read=f=>io.read(Q+f);
// [name, file, material filter, triangles wanted, skin, texture slot]
const P='parts/',H='hair/',B='base/';const L=[];
for(const [g,G,b] of [['m','Male','Superhero_Male'],['f','Female','Superhero_Female']]){
 const bt=g=='m'?'Male_Ranger_Feet_Boots':'Female_Ranger_Feet';
 L.push([g+'_rb',P+G+'_Ranger_Body.gltf',null,3700,'r'],[g+'_ra',P+G+'_Ranger_Arms.gltf',/Ranger/,g=='m'?1700:2700,'r'],[g+'_rh',P+G+'_Ranger_Arms.gltf',/Regular/,1100,'h'+g],[g+'_rl',P+G+'_Ranger_Legs.gltf',null,900,'r'],[g+'_rf',P+bt+'.gltf',null,2600,'r'],[g+'_hood',P+G+'_Ranger_Head_Hood.gltf',null,1300,'r'],[g+'_pau',P+G+'_Ranger_Acc_Pauldron'+(g=='f'?'s':'')+'.gltf',null,800,'r'],
 [g+'_pb',P+G+'_Peasant_Body.gltf',null,2300,'p'],[g+'_pa',P+G+'_Peasant_Arms.gltf',/Peasant/,g=='m'?1300:3000,'p'],[g+'_pl',P+G+'_Peasant_Legs.gltf',null,1100,'p'],[g+'_pf',P+G+'_Peasant_Feet.gltf',null,1500,'p'],
 [g+'_head',B+b+'_FullBody.gltf',/Superhero/,3000,'b'+g,'head'],[g+'_eyes',B+b+'_FullBody.gltf',/Eyes/,500,'e'],[g+'_brow',B+b+'_FullBody.gltf',/Hair/,360,'x']);
 if(g=='m')L.push(['m_ph',P+'Male_Peasant_Arms.gltf',/Regular/,1700,'hm'])}
for(const [n,f,t] of [['h_part','Hair_SimpleParted',1900],['h_long','Hair_Long',9999],['h_buns','Hair_Buns',9999],['h_buzz','Hair_Buzzed',900],['h_buzzf','Hair_BuzzedFemale',900],['h_beard','Hair_Beard',1300]])L.push([n,H+f+'.gltf',null,t,'x']);
const box={},tx={};const pieces=[];
for(const [name,file,mat,want,slot,cut] of L){const d=await read(file),r=d.getRoot(),pos=[],nor=[],uv=[],jn=[],wt=[],idx=[];let tslot=slot;
 for(const n of r.listNodes()){const m=n.getMesh();if(!m)continue;for(const p of m.listPrimitives()){const mn=p.getMaterial().getName();if(mat&&!mat.test(mn))continue;if(slot=='x')tslot=/Hair_1/.test(mn)?'x1':'x2';
  const A=k=>p.getAttribute(k),a=A('POSITION'),nn=A('NORMAL'),u=A('TEXCOORD_0'),j=A('JOINTS_0'),w=A('WEIGHTS_0'),k=pos.length/3,c=a.getCount();const e=[];for(let i=0;i<c;i++){a.getElement(i,e);pos.push(e[0],e[1],e[2]);nn.getElement(i,e);nor.push(e[0],e[1],e[2]);u.getElement(i,e);uv.push(e[0],e[1]);j.getElement(i,e);jn.push(e[0],e[1],e[2],e[3]);w.getElement(i,e);const s=e[0]+e[1]+e[2]+e[3]||1;wt.push(e[0]/s,e[1]/s,e[2]/s,e[3]/s)}
  const I=p.getIndices().getArray();for(let i=0;i<I.length;i+=3){const t=[I[i]+k,I[i+1]+k,I[i+2]+k];if(cut=='head'){const lo=name[0]=='m'?1.475:1.40;if(!t.every(v=>pos[v*3+1]>lo&&Math.abs(pos[v*3])<.125))continue}idx.push(...t)}}}
 let I=new Uint32Array(idx);const V=new Float32Array(pos),attr=new Float32Array(pos.length/3*5);for(let i=0;i<pos.length/3;i++){attr[i*5]=nor[i*3];attr[i*5+1]=nor[i*3+1];attr[i*5+2]=nor[i*3+2];attr[i*5+3]=uv[i*2]*2;attr[i*5+4]=uv[i*2+1]*2}
 const n0=I.length/3;if(n0>want){const[o,er]=S.simplifyWithAttributes(I,V,3,attr,5,[.35,.35,.35,.6,.6],null,want*3,.05,['LockBorder']);I=o}
 const re=new Map,out=[];for(const i of I){if(!re.has(i))re.set(i,re.size);out.push(re.get(i))}const N=re.size;
 const u0=[9,9,-9,-9];for(const i of re.keys()){const a=uv[i*2],b=uv[i*2+1];u0[0]=Math.min(u0[0],a);u0[1]=Math.min(u0[1],b);u0[2]=Math.max(u0[2],a);u0[3]=Math.max(u0[3],b)}
 const bb=box[tslot]??=[9,9,-9,-9];bb[0]=Math.min(bb[0],u0[0]);bb[1]=Math.min(bb[1],u0[1]);bb[2]=Math.max(bb[2],u0[2]);bb[3]=Math.max(bb[3],u0[3]);
 pieces.push({name,tslot,N,keys:[...re.keys()],pos,nor,uv,jn,wt,out});console.log(name,tslot,n0,'->',I.length/3,N,u0.map(v=>v.toFixed(2)).join(' '))}
console.log(Object.fromEntries(Object.entries(box).map(([k,v])=>[k,v.map(x=>+x.toFixed(3))])));
// atlas: layer, x, y, size in layer units; source box
const SL={r:[0,0,0,1],p:[1,0,0,1],bm:[2,0,0,.5],bf:[2,.5,0,.5],x1:[2,0,.5,.5],x2:[2,.5,.5,.5],hm:[3,0,0,.5],hf:[3,.5,0,.5],e:[3,0,.5,.5]};
const src={r:['parts/T_Ranger_BaseColor','parts/T_Ranger_Normal','parts/T_Ranger_ORM'],p:['parts/T_Peasant_BaseColor','parts/T_Peasant_Normal','parts/T_Peasant_ORM'],bm:['base/T_Superhero_Male_Dark','base/T_Superhero_Male_Normal','base/T_Superhero_Male_Roughness'],bf:['base/T_Superhero_Female_Dark_BaseColor','base/T_Superhero_Female_Normal','base/T_Superhero_Female_Roughness'],hm:['parts/T_Regular_Male_Dark_BaseColor','parts/T_Regular_Male_Normal','parts/T_Regular_Male_Roughness'],hf:['parts/T_Regular_Female_Dark_BaseColor','parts/T_Regular_Female_Normal','parts/T_Regular_Female_Roughness'],x1:['hair/T_Hair_1_BaseColor','hair/T_Hair_1_Normal'],x2:['hair/T_Hair_2_BaseColor','hair/T_Hair_2_Normal'],e:['base/T_Eye_Brown','base/T_Eye_Normal']};
const T=1024,col=Buffer.alloc(T*T*4*4),nrm=Buffer.alloc(T*T*4*3),mean={};
for(const k in SL){const[ly,ox,oy,sz]=SL[k],b=sz==1?[0,0,1,1]:(()=>{const v=box[k],p=.02*(v[2]-v[0]);const c=[Math.max(0,v[0]-p),Math.max(0,v[1]-p),Math.min(1,v[2]+p),Math.min(1,v[3]+p)];return c})();SL[k].b=b;const px=sz*T;
 const get=async f=>{const im=sharp(Q+f+'.png'),m=await im.metadata(),x=Math.floor(b[0]*m.width),y=Math.floor(b[1]*m.height),w=Math.min(m.width-x,Math.ceil((b[2]-b[0])*m.width)),h=Math.min(m.height-y,Math.ceil((b[3]-b[1])*m.height));return sharp(Q+f+'.png').removeAlpha().toColourspace('srgb').extract({left:x,top:y,width:w,height:h}).resize(px,px,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer()};
 const[a,n,o]=await Promise.all(src[k].map(get));const mm=[0,0,0,0];
 for(let y=0;y<px;y++)for(let x=0;x<px;x++){const i=(y*px+x)*3,q=((ly*T+oy*T+y)*T+ox*T+x);let[R,G,B]=[a[i],a[i+1],a[i+2]];let mask=0;const mx=Math.max(R,G,B),mn=Math.min(R,G,B),sa=mx?(mx-mn)/mx:0;let ao=1,ro=.7,me=0;if(o){if(k=='r'||k=='p'){ao=o[i]/255;ro=o[i+1]/255;me=o[i+2]/255}else ro=o[i]/255}
  if(k=='r'){const g=G-Math.max(R,B);mask=Math.min(1,Math.max(0,(g-3)/9)*(sa>.25?1:0));if(mask>0){const v=G*1.15;R=R+(v-R)*mask;G=G+(v-G)*mask;B=B+(v-B)*mask}}
  if(k=='p'){mask=mx>120&&sa<.40&&R>=G&&G>=B&&me<.4?Math.min(1,(mx-120)/30):0;if(mask>0){const v=(R+G)/2*.95;R=R+(v-R)*mask;G=G+(v-G)*mask;B=B+(v-B)*mask}}
  if(k=='x1'||k=='x2')mask=1;ao=.35+.65*ao;R*=ao;G*=ao;B*=ao;
  col[q*4]=R;col[q*4+1]=G;col[q*4+2]=B;col[q*4+3]=255-Math.round(mask*127);nrm[q*3]=n[i];nrm[q*3+1]=n[i+1];nrm[q*3+2]=Math.round(255*(me>.5?.04+.2*ro:.28+.72*ro));mm[0]+=R;mm[1]+=G;mm[2]+=B;mm[3]++}
 mean[k]=mm.slice(0,3).map(v=>+(v/mm[3]/255).toFixed(3))}
console.log('mean',mean);
await sharp(col,{raw:{width:T,height:T*4,channels:4}}).webp({quality:82,alphaQuality:90,effort:6,exact:true}).toFile(OUT+'col.webp');await sharp(nrm,{raw:{width:T,height:T*4,channels:3}}).webp({quality:80,effort:6}).toFile(OUT+'nrm.webp');
// geometry: 24 bytes a corner
const chunks=[],J=[];let off=0;const push=b=>{const o=off;const pad=(4-b.length%4)%4;chunks.push(b,Buffer.alloc(pad));off+=b.length+pad;return o};
for(const p of pieces){const b=Buffer.alloc(p.N*24),[ly,ox,oy,sz]=SL[p.tslot],bx=SL[p.tslot].b;p.keys.forEach((i,k)=>{const o=k*24;for(let c=0;c<3;c++)b.writeInt16LE(Math.round(p.pos[i*3+c]*12000),o+c*2);b.writeInt16LE(ly,o+6);for(let c=0;c<3;c++)b.writeInt8(Math.round(Math.max(-1,Math.min(1,p.nor[i*3+c]))*127),o+8+c);
  const u=ox+(p.uv[i*2]-bx[0])/(bx[2]-bx[0])*sz,v=oy+(p.uv[i*2+1]-bx[1])/(bx[3]-bx[1])*sz;b.writeUInt16LE(Math.round(Math.max(0,Math.min(1,u))*65535),o+12);b.writeUInt16LE(Math.round(Math.max(0,Math.min(1,v))*65535),o+14);
  for(let c=0;c<4;c++)b[o+16+c]=p.jn[i*4+c];let s=0;const w=[0,1,2,3].map(c=>Math.round(p.wt[i*4+c]*255));s=w.reduce((a,b)=>a+b);w[w.indexOf(Math.max(...w))]+=255-s;for(let c=0;c<4;c++)b[o+20+c]=w[c]});
  J.push([p.name,push(b),p.N,push(Buffer.from(new Uint16Array(p.out).buffer)),p.out.length])}
// skeletons
const skel={};for(const[g,f]of[['m','parts/Male_Ranger_Body.gltf'],['f','parts/Female_Ranger_Body.gltf']]){const d=await read(f),s=d.getRoot().listSkins()[0],js=s.listJoints(),ibm=s.getInverseBindMatrices().getArray();skel[g]={t:js.map(j=>j.getTranslation().map(v=>+v.toFixed(5))),r:js.map(j=>j.getRotation().map(v=>+v.toFixed(5))),b:push(Buffer.from(new Float32Array(ibm).buffer))};skel.n=js.map(j=>j.getName());skel.p=js.map(j=>js.indexOf(j.getParentNode()))}
// clips at 30 a second
const CL=JSON.parse(fs.readFileSync(OUT+'clips.json')),clips={};for(const[f,pk]of[['anim_lib/UAL1_Standard.glb',CL.a],['anim_lib/UAL2_Standard.glb',CL.b]]){const d=await read(f);for(const a of d.getRoot().listAnimations()){if(!pk.includes(a.getName()))continue;const ch={};let dur=0;for(const c of a.listChannels()){const t=c.getSampler().getInput().getArray();dur=Math.max(dur,t[t.length-1]);(ch[c.getTargetNode().getName()]??={})[c.getTargetPath()]=[t,c.getSampler().getOutput()]}
  const n=Math.max(2,Math.round(dur*30)+1),nb=skel.n.length,b=Buffer.alloc(n*(nb*6+6));let prev={};for(let i=0;i<n;i++){const t=i/(n-1)*dur,o=i*(nb*6+6);const at=(c,k)=>{const[ts,out]=c;let j=0;while(j<ts.length-2&&ts[j+1]<t)j++;const u=Math.max(0,Math.min(1,(t-ts[j])/((ts[j+1]-ts[j])||1))),A=out.getElement(j,[]),B=out.getElement(Math.min(j+1,ts.length-1),[]);let s=1;if(k==4&&A[0]*B[0]+A[1]*B[1]+A[2]*B[2]+A[3]*B[3]<0)s=-1;const r=A.map((v,q)=>v+(B[q]*s-v)*u);if(k==4){const l=Math.hypot(...r)*(r[3]<0?-1:1);return r.map(v=>v/l)}return r};
   skel.n.forEach((nm,j)=>{const r=at(ch[nm].rotation,4);for(let c=0;c<3;c++)b.writeInt16LE(Math.round(r[c]*32767),o+j*6+c*2)});const p=at(ch.pelvis.translation,3);for(let c=0;c<3;c++)b.writeInt16LE(Math.round(p[c]*8000),o+nb*6+c*2)}
  clips[a.getName()]=[push(b),n,+dur.toFixed(3)]}}
const bin=Buffer.concat(chunks),gz=zlib.gzipSync(bin,{level:9});fs.writeFileSync(OUT+'pack.gz',gz);fs.writeFileSync(OUT+'pack.json',JSON.stringify({pieces:J,skel,clips,mean}));console.log('bin',bin.length,'gz',gz.length,'webp',fs.statSync(OUT+'col.webp').size,fs.statSync(OUT+'nrm.webp').size);
