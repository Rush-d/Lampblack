/* ---------- state ---------- */
let T=0,playing=false,panel=null,stop=0,gloom=0;
const inp={x:0,y:0};
// a duelling wizard. D[0] is always you and always stands on the near side; D[1] is the other one, bot or human.
const wizard=()=>({p:[0,0,0],v:[0,0,0],yaw:0,pitch:.02,face:0,hp:100,step:0,cast:0,hurt:0,dash:0,inv:0,wind:null,bend:[0,0],bv:[0,0],dead:0,st:null,air:0,cd_:0,gap:0,hand:[],slick:0,safe:0,spin:0,seq:0,name:''});
const P=wizard(),ME=P,AR=11.5;
const R3=(k=1)=>[rnd(k),rnd(k),rnd(k)],G3=(x,z,h=0)=>[x,ground(x,z)+h,z],C3=v=>[v[0],ground(v[0],v[2]),v[2]];

/* ---------- things that stand on the moor ---------- */
const props=[],solid=[],bodies=[],urns=[];
(()=>{const r=rng(77),free_=(x,z,d)=>roadAt(x,z)<.05&&SHRINES.every(s=>hypot(x-s.x,z-s.z)>d+9)&&hypot(x-CROWN.x,z-CROWN.z)>d+29&&hypot(x-START.x,z-START.z)>d+4;
  const put=(k,x,z,s,o={})=>{const[u_,d_]=laneD(x,z);if(d_>-60&&d_<62&&abs(u_)<(d_>-9?(k=='tree'?36:32):k=='tree'?15:k=='bush'?8:11))return;const p=[x,ground(x,z)+(o.y||0),z];props.push({k,p,s,q:o.q||qa(0,1,0,r()*6.3),c:o.c||[1,1,1],R:o.R||s*2,sw:o.sw||0,g:o.g??1,far:o.far||120});if(o.r)solid.push({x,z,r:o.r,h:p[1]+(o.h||3)})};
  for(let i=0,n=0;i<900&&n<78;i++){const x=rs(r)*98,z=-18+rs(r)*92;if(hypot(x,z+18)>104||!free_(x,z,3)||slopeN(x,z)[1]<.80)continue;if(props.some(o=>o.k=='tree'&&hypot(o.p[0]-x,o.p[2]-z)<7))continue;const s=.9+r()*.75;put('tree',x,z,s,{sw:.16,R:s*5.5,r:.42*s,h:5,far:170,y:-.1,c:[.8+r()*.5,.8+r()*.4,.9+r()*.3]});n++}
  for(let i=0,n=0;i<900&&n<120;i++){const x=rs(r)*96,z=-18+rs(r)*90;if(!free_(x,z,1)||hypot(x,z+18)>100)continue;put('bush',x,z,.7+r()*.9,{sw:.10,R:1.4,far:62});n++}
  for(let i=0,n=0;i<900&&n<56;i++){const x=rs(r)*100,z=-18+rs(r)*94;if(!free_(x,z,2)||hypot(x,z+18)>106)continue;const s=.4+r()*r()*2.6;put('boulder',x,z,s,{y:-s*.15,R:s*1.3,r:s*.85,h:s*.7,far:s>1.2?170:70,q:qyp(r()*6.3,rs(r)*.4)});n++}
  // a ring of old trees watches the duelling ground
  for(let i=0;i<20;i++){const a=(i/19-.5)*4.3+rs(r)*.07,d=26+r()*9,x=CROWN.x+sin(a)*d,z=CROWN.z-cos(a)*d;if(cos(a)<-.35||abs(wrap(a-.49))<.62)continue;const s=.72+r()*.5;put('tree',x,z,s,{sw:.16,R:s*5.5,r:.42*s,h:5,far:170,y:-.15,c:[.9+r()*.5,.8+r()*.4,.9+r()*.3]})}
  for(let i=0;i<26;i++){const a=rs(r)*2.3,d=20.5+r()*10;put('bush',CROWN.x+sin(a)*d,CROWN.z-cos(a)*d,.6+r()*.8,{sw:.1,R:1.4,far:62})}
  // standing stones keep the road, their marks still warm
  for(const[a,b]of ROADS){const L=hypot(b.x-a.x,b.z-a.z);for(let t=9;t<L-9;t+=9){for(const s of[-1,1]){if(r()<.35)continue;const k=t/L,nx=-(b.z-a.z)/L,nz=(b.x-a.x)/L,x=mix(a.x,b.x,k)+nx*s*(4.4+r()*1.6)-P2(mix(a.x,b.x,k)*.05,mix(a.z,b.z,k)*.05)*6,z=mix(a.z,b.z,k)+nz*s*(4.4+r()*1.6);if(roadAt(x,z)>.4)continue;const d=[x-(-nx*s*0)-mix(a.x,b.x,k),0,z-mix(a.z,b.z,k)];put('menhir',x,z,.75+r()*.6,{y:-.25,R:3,r:.55,h:2.8,q:qm(qyp(Math.atan2(-d[0],d[2]),0),qa(rs(r),0,rs(r),.10)),far:110})}}}
  SHRINES.forEach((s,i)=>{const y=ground(s.x,s.z);props.push({k:'steps',p:[s.x,y,s.z],s:1,q:qa(0,1,0,i),c:[1,1,1],R:6,g:1,far:200});solid.push({x:s.x,z:s.z,r:.62,h:y+5});
    const n=7;for(let j=0;j<n;j++){const a=j/n*2*PI+i*1.3,x=s.x+cos(a)*8.6,z=s.z+sin(a)*8.6;if(roadAt(x+cos(a)*3,z+sin(a)*3)>.5)continue;column(x,z,2+floor(r()*4),r)}
    for(let j=0;j<0;j++){const a=r()*6.3;urns.push({p:G3(s.x+cos(a)*6.8,s.z+sin(a)*6.8),s:.8+r()*.5,q:qa(0,1,0,r()*6),on:1})}});
  const toSun=(x,z)=>abs(wrap(Math.atan2(x-CROWN.x,-(z-CROWN.z))-.49))<.62;for(let j=0;j<18;j++){const a=j/18*2*PI+.17,x=CROWN.x+cos(a)*18.4,z=CROWN.z+sin(a)*18.4;if(!toSun(x,z)&&z<CROWN.z+9)column(x,z,2+(j*7%4),r)}
  for(let u=-46,i=0;u<48;u+=4.6+r()*3,i++){const p=laneXZ(u,9+r()*22),s=1.0+r()*.6;put('tree',p.x,p.z,s,{sw:.16,R:s*5.5,far:170,y:-.1,c:[.85+r()*.5,.8+r()*.4,.9+r()*.3]});const q=laneXZ(u+2.6,-2+r()*12);put(r()<.6?'menhir':'boulder',q.x,q.z,.6+r()*.8,{y:-.25,R:3,far:110,q:qm(qa(0,1,0,r()*6),qa(rs(r),0,rs(r),.14))});const b=laneXZ(u+1.2,-10+r()*16);put('bush',b.x,b.z,.6+r()*.6,{sw:.1,R:1.4,far:62})}
  function column(x,z,n,r){{const[u_,d_]=laneD(x,z);if(d_>-60&&d_<62&&abs(u_)<(d_>-9?33:12))return}const c={x,z,parts:[]},y=ground(x,z)-.06;for(let i=0;i<n;i++)c.parts.push({k:'drum',p:[x+rs(r)*.03,y+.5+i,z+rs(r)*.03],q:qa(0,1,0,r()*6),v:[0,0,0],w:[0,0,0],r:.47,st:0,c});if(n>3)c.parts.push({k:'cap',p:[x,y+n+.15,z],q:qa(0,1,0,r()*.2),v:[0,0,0],w:[0,0,0],r:.42,st:0,c});bodies.push(...c.parts);solid.push({x,z,r:.52,h:y+n,col:c})}
})();
const cols=bodies.filter(b=>b.c.parts[0]==b).map(b=>b.c);
function wake(b,v){if(b.st==1){b.v=add(b.v,v);return}const i=b.c.parts.indexOf(b);b.st=1;b.v=v.slice();b.w=R3(4);b.t=T;for(const o of b.c.parts.slice(i+1))if(!o.st){o.st=1;o.t=T;o.v=add(mul(v,.45),R3(.6));o.w=R3(1.6)}}
function stepBody(b,dt){
  b.v[1]-=20*dt;b.p=add(b.p,b.v,dt);const a=len(b.w);if(a>.01)b.q=qm(qa(b.w[0]/a,b.w[1]/a,b.w[2]/a,a*dt),b.q);
  const g=ground(b.p[0],b.p[2])+b.r;if(b.p[1]<g){b.p[1]=g;const n=slopeN(b.p[0],b.p[2]),d=dot(b.v,n);if(d<0){if(d<-3.5){thump(b.p,-d);dust(b.p,3,b.r*1.6)}b.v=add(b.v,n,-d*1.32)}const f=exp(-2.6*dt);b.v[0]*=f;b.v[2]*=f;b.w=add(mul(b.w,f),[b.v[2]/b.r,0,-b.v[0]/b.r],1-f);if(len(b.v)<.45&&T-b.t>.8)b.st=2}
  for(const o of bodies){if(o==b||abs(o.p[0]-b.p[0])>1||abs(o.p[2]-b.p[2])>1)continue;const d=sub(b.p,o.p),l=len(d),R=b.r+o.r;if(l<R&&l>.01){const n=mul(d,1/l);b.p=add(b.p,n,(R-l)*.5);const k=dot(b.v,n);if(k<0){if(k<-3&&o.st==0)wake(o,mul(n,k*.5));b.v=add(b.v,n,-k*1.2)}}}}
let chunks=[];
function shatter(p,n,k,v,s=[.12,.4],c=[1,1,1],fr=0){for(let i=0;i<n;i++){if(chunks.length>150)chunks.shift();chunks.push({k,p:add(p,R3(.4)),v:add(mul(v,.5+random()*.8),[rnd(4),2+random()*5,rnd(4)]),q:qyp(random()*6,random()*6),w:R3(9),s:mix(s[0],s[1],random()*random()),t:0,l:2.2+random()*2.4,c,fr})}}

/* ---------- light in the air: sparks, smoke, strands, marks and lamps ---------- */
const NP=3400,sprayA=new Float32Array(NP*16);let sHead=0,sNew=0;for(let i=0;i<NP;i++)sprayA[i*16+7]=.01,sprayA[i*16+3]=-99;
function sp(k,p,v,life,size,drag,grav,c,w=1){const o=sHead*16;sprayA.set([p[0],p[1],p[2],T,v[0],v[1],v[2],life,size,k+random()*.99,drag,grav,c[0],c[1],c[2],w],o);sHead=(sHead+1)%NP;sNew=min(NP,sNew+1)}
// A swarm: n sparks for the price of a few numbers. Whatever is finished drops off the list
const SW=256,SWN=200;let swarms=[];const swA=new Float32Array(SWN*20);
function swarm(p,n,c,o={}){n=round(n*(OPT.detail=='Light'?.4:LOW?.75:1));for(;n>0;n-=SW){if(swarms.length>=SWN)swarms.shift();const l=o.l??1.2,d=o.d||[0,0,0];swarms.push([p[0],p[1],p[2],T-random()*.004,d[0],d[1],d[2],l,o.s??.022,o.k??0,o.drag??1.6,o.g??6,c[0],c[1],c[2],min(1,n/SW),o.v??9,o.r??.2,o.shape??0,o.w??0])}}
const FIRE=[1.6,.46,.07],GOLD=[1.3,.72,.22],COLD=[.45,.85,1.4],VIO=[.48,.34,1.5],ASH=[.10,.085,.09];
const sparks=(p,n,c,v=9,s=.035,g=14)=>{for(let i=0;i<n;i++){const d=norm(add(R3(),[0,.5,0]));sp(1,p,mul(d,v*(.3+random())),.35+random()*.7,s*(.6+random()*.8),1.4,g,c)}};
const flames=(p,n,r,c=FIRE,s=.3)=>{for(let i=0;i<n;i++)sp(0,add(p,R3(r)),[rnd(.5),.8+random()*1.8,rnd(.5)],.35+random()*.5,s*(.6+random()*.7),1.2,-2,c)};
const smoke=(p,n,r,s=.9,c=ASH,a=.55)=>{for(let i=0;i<n;i++)sp(2,add(p,R3(r)),[rnd(1.6),.7+random()*1.6,rnd(1.6)],1.3+random()*1.6,s*(.7+random()*.7),1.5,-.5,c,a)};
const motes=(p,n,c,r=.5,v=1.5,s=.09)=>{for(let i=0;i<n;i++)sp(3,add(p,R3(r)),add(R3(v),[0,v*.6,0]),.7+random()*1.4,s*(.5+random()),1.6,-.6,c)};
const dust=(p,n,s=.8)=>{for(let i=0;i<n;i++){const a=random()*6.3;sp(2,add(p,[cos(a)*.3,-.2,sin(a)*.3]),[cos(a)*2.4,.5+random(),sin(a)*2.4],.8+random()*.9,s*(.6+random()*.6),2.6,0,[.30,.26,.24],.40)}};
const ink=(p,n,v=6)=>{for(let i=0;i<n;i++)sp(6,p,add(R3(v),[0,v*.4,0]),.5+random()*.6,.07+random()*.13,.8,15,[0,0,0])};
const glow=(p,s,c,l=.3)=>sp(5,p,[0,0,0],l,s,1,0,c,1);
const MARKS=Array.from({length:6},()=>({x:0,z:0,r:0,k:0,a:0,l:1}));let mkI=0;function mark_(p,r,k,l=14){MARKS[mkI]={x:p[0],z:p[2],r,k,a:1,l};mkI=(mkI+1)%6}
let lamps=[];const lamp=(p,r,c)=>lamps.push([p,r,c]);
const shock={p:[0,0,0],t:9,s:0,R:1,l:1},ring=(p,s=1,R=18,l=.7)=>Object.assign(shock,{p,t:0,s:playing?s*.75:s,R,l});
let sigs=[],strs=0,blasts=[],wards=[];const STR=1700,strA=new Float32Array(STR*16);
const sig=(p,r,c,w,k,wr,turn=0,n=8,q=[0,0,0,1],drape=1)=>{if(sigs.length<72)sigs.push([p[0],p[1],p[2],r,...q,c[0],c[1],c[2],playing&&c!=THEIRS?w*(r>4.2?.75:.95):w,k+(drape?.5:0),wr,turn,n])};
const str=(a,wa,b,wb,c,s,k=0,u0=0,u1=1,sd=0)=>{if(strs<STR)strA.set([a[0],a[1],a[2],wa,b[0],b[1],b[2],wb,c[0],c[1],c[2],s,k,u0,u1,sd],strs++*16)};
// a jagged way between two points: big turns first, then smaller ones inside them
function crook(a,b,r,rough=.20,n=5){let L=[a,b];for(let i=0;i<n;i++){const M_=[L[0]];for(let j=1;j<L.length;j++){const d=dist(L[j-1],L[j])*rough;M_.push(add(mul(add(L[j-1],L[j]),.5),[rs(r)*d,rs(r)*d,rs(r)*d]),L[j])}L=M_}return L}
let CUR=null,fx=[],later=[];const run=(life,up,dr)=>{const f={t:0,life,up,dr,src:CUR};fx.push(f);return f},after=(t,f)=>later.push({t:T+t,f,src:CUR});

/* ---------- weight ---------- */
const FEEL={tr:0,kick:0,kv:0,fl:0,duo:0,duoT:0,split:0,blur:0,fov:0,fv:0};
const quake=(p,k)=>{const d=dist(p,P.p);FEEL.tr=min(1,FEEL.tr+k*ss(46,4,d))};
const kick=k=>FEEL.kv+=k*.7,halt=t=>{if(t<.05||abs(T-(FEEL.hT??-9))<.4)return;FEEL.hT=T;stop=max(stop,min(t,.10))},cut=(t=.05)=>{if(!calm&&!OPT.steady){FEEL.duo=1;FEEL.duoT=t}},white=k=>{if(!calm)FEEL.fl=max(FEEL.fl,k*(OPT.steady?.1:.6))};

const lampQ=i=>qa(0,1,0,-LA+(i%2?PI:0)),lampP=i=>{const s=SHRINES[i],v=qv(lampQ(i),[1.56,2.5,0]);return[s.x+v[0],ground(s.x,s.z)+v[1]+.05,s.z+v[2]]};
