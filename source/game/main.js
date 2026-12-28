/* ---------- uniforms and camera ---------- */
const U=new Float32Array(UFLOATS),view={cy:0,D:24,cc:[0,0,0],snap:1,eE:[0,0,0],eT:[0,0,0],tx:1,ty:.6,F:[0,0,-1],R:[1,0,0],U:[0,1,0],E:[0,3,46],q:[0,0,0,1],d:4.6,py:0};let shadeOn=true;const rrC=()=>LOW?9:12;
let posing=null,cpu=0;
function uniforms(asp,dt){
  const tall=asp<.8,s=view.shot;view.tall=tall;const tr=FEEL.tr**2*(OPT.steady?.25:1),n=(a,b)=>sin(T*a+b)*.6+sin(T*a*1.7+b*3)*.4;let c;
  if(posing){const u=posing,K=u.K,h=K.h*1.05,a=yawOf(BF)+.28,d=[sin(a),0,-cos(a)];c={E:add(add(u.p,d,-(1.6+h*K.S*1.45)),[0,h*K.S*.55,0]),T:add(u.p,[0,h*K.S*.52,0]),fv:.72,ty:.44/min(1,asp*1.27)}}
  else{c=fieldCam(tall,dt);view.snap=1}
  /* The camera is on a crane. It never cuts: it swings round what it looks at, and keeps the speed it had when somebody changes their mind */
  const of=sub(c.E,c.T),Lg=Math.log(len(of)),H_=[...c.T,Math.atan2(of[0],of[2]),Math.asin(clamp(of[1]/len(of),-1,1)),Lg,c.fv],r_=s?s.r:playing?6:4.2,w_=r_<=12?3.2+r_*.36:r_*1.1;let K_=view.cr;
  if(!K_||view.cut||view.snap||posing)K_=view.cr={x:H_,v:H_.map(()=>0)};else for(let i=0;i<7;i++){let e=K_.x[i]-H_[i];if(i==3)e=wrap(e);const w=i==6?min(w_,7):w_,t=(K_.v[i]+w*e)*dt,x=exp(-w*dt);K_.v[i]=(K_.v[i]-w*t)*x;K_.x[i]=H_[i]+(e+t)*x}
  const hard=view.cut||view.snap||posing;view.cut=view.snap=0;{const[x,y,z,a,p,l,f]=K_.x,L=exp(l);view.eT=[x,y,z];view.eE=[x+sin(a)*cos(p)*L,y+sin(p)*L,z+cos(a)*cos(p)*L];view.fv=f}
  const z=1-FEEL.fov*.10,ty=c.ty*view.fv,E=view.eE.slice();const dd=norm(sub(view.eT,E)),ya=Math.atan2(dd[0],-dd[2]),pa=Math.asin(dd[1]),far_=4.0*dt;
  // a head can only turn so fast; if something leaves in a hurry it gets a start
  if(hard||view.ly===undefined){view.ly=ya;view.lp=pa}else{const e=wrap(ya-view.ly),g=pa-view.lp,l=hypot(e,g),k=l>far_?far_/l:1;view.ly=wrap(view.ly+e*k);view.lp+=g*k}
  const sk_=view.fv*c.ty/.56,yaw=view.ly+n(31,1)*tr*.034*sk_,pit=view.lp+n(37,5)*tr*.034*sk_+FEEL.kick*.008*sk_,q=qyp(yaw,pit,n(29,9)*tr*.034);view.cc=W3([me.q[0]*.6,0,me.q[2]*.6-2]);view.D=dist(E,view.eT);
  const R=qv(q,[1,0,0]),V=qv(q,[0,1,0]),F=qv(q,[0,0,-1]),tyz=ty*z,tx=tyz*asp;Object.assign(view,{tx,ty:tyz,F,R,U:V,E,q});
  const nr=.12,f=700,zo=B.zo,a=zo?f/(nr-f):(f+nr)/(nr-f),b=zo?f*nr/(nr-f):2*f*nr/(nr-f),rows=[[...mul(R,1/tx),-dot(R,E)/tx],[...mul(V,1/view.ty),-dot(V,E)/view.ty],[...mul(F,-a),a*dot(F,E)+b],[...F,-dot(F,E)]];for(let c=0;c<4;c++)for(let r=0;r<4;r++)U[c*4+r]=rows[r][c];
  U.set([...E,T],16);U.set([...mul(R,tx),B.pw],20);U.set([...mul(V,view.ty),B.ph],24);U.set([...F,2/B.iw],28);
  const pj=p=>{const d=sub(p,E),z=dot(d,F);return z>.05?[dot(d,R)/z/tx*.5+.5,dot(d,V)/z/view.ty*.5+.5,z]:null},sd=dot(SUN,F),su=sd>.05?dot(SUN,R)/sd/tx*.5+.5:9,sv=sd>.05?dot(SUN,V)/sd/view.ty*.5+.5:9;
  U.set(SUN,32);let su_=su,sv_=sv;const ht=view.hit;if(ht&&ht.t>0){ht.t-=dt;const h=pj(ht.p);if(h&&!OPT.steady){su_=h[0];sv_=h[1]}}U.set([ht&&ht.t>0&&!OPT.steady?min(.045,ht.t*.12):0,0,su_,sv_],36);U.set([asp,0,0,gloom],40);
  const Q_=FEEL.q;if(Q_?.length){U[45]=Q_[0][0]+md(Q_.length*.317+.1,.9);if((Q_[0][1]-=dt)<=0)Q_.shift()}else U[45]=0;U[44]=FEEL.fl;U[46]=shadeOn?1:0;U[47]=FEEL.pal||0;
  // the sun's own camera follows the wizard, moving in whole texels so shadows never crawl
  const base=view.eT;const Lr=norm(cross(SUN,[0,1,0])),Lu=cross(Lr,SUN),rr=LOW?25:28,tx_=2*rr/SHM,C=view.cc,sn=v=>floor(dot(v,C)/tx_)*tx_,o=[-sn(Lr)/rr,-sn(Lu)/rr,dot(SUN,C)*.5/60+.5];[mul(Lr,1/rr),mul(Lu,1/rr),mul(SUN,-.5/60)].forEach((v,r)=>{for(let c=0;c<3;c++)U[48+c*4+r]=v[c];U[60+r]=o[r]});U[51]=U[55]=U[59]=0;U[63]=1;view.sc=C;view.sr=rr;
  U.set([P.p[0],P.p[1],P.p[2],20],64);const sk=shock.t<1?pj(shock.p):null;U.set(sk&&!OPT.steady?[sk[0],sk[1],shock.t*shock.R/max(sk[2],1.5)/view.ty*.42,shock.s*(1-shock.t)**1.5*ss(60,8,sk[2]-(playing?view.D-20:0))]:[.5,.5,0,0],68);U.set(shock.t<1?[shock.p[0],shock.p[2],shock.t*shock.R,shock.s*(1-shock.t)]:[0,0,0,0],72);
  MARKS.forEach((m,i)=>U.set([m.x,m.z,m.a>0?m.r:0,m.k+min(.99,ss(0,.35,m.a))],108+i*4))}
function lampU(){const L=lamps.map(l=>[l,(l[2][0]+l[2][1]+l[2][2])*l[1]*ss(75,6,dist(l[0],view.eT))]).sort((a,b)=>b[1]-a[1]);for(let i=0;i<4;i++){const l=L[i]?.[0];U.set(l?[...l[0],l[1]]:[0,-99,0,.1],76+i*4);U.set(l?[...l[2],0]:[0,0,0,0],92+i*4)}lamps=[]}

/* ---------- instances: 20 floats each, gathered per mesh every frame ---------- */
const CAP={tree:100,tree2:100,tree3:100,bush:150,boulder:60,menhir:60,drum:140,cap:40,chunk:170,ice:220,urn:30,flame:220,steps:5,lamp:9,glass:9,archway:5,moon:6,glob:40,hand:2,snuffer:1,jaw:2,ape:2,halo0:4,halo1:6,halo2:12,orb:4,whirl:12,gem:160,wiz:1,imp:110,bat:60,strider:40,lump:40,goose:16,gwing:32,lampion:12,wheel:2,ryu:5,ryus:110,perch:16,billow:2,bwood:170,bkeg:16,cw:620,cwin:60,kcrown:3,cdrum:90,cdrumw:30,ccrown:12,ctop:50,cquad:90,cbraz:8,cban:12,cdais:2,cfac:2,carc:10,cstat:4,ccand:16,cskull:6,cfolk:40,mage:1,rival:1,asword:10,aspear:8,clink:90,hexer:2,ashen:2,dame:1,ccone:12,cpyr:3,cgate:2,cdoor:3,chouse:8,cflag:14,guard:60},inst={};
const boot_=()=>{for(const k in M)if(k!='dome'&&k!='blade')inst[k]={a:new Float32Array((CAP[k]||2)*20),n:0,cap:CAP[k]||2}};boot_();
function I(k,p,s,q,c=[1,1,1],g=1,a=[0,0,0,0],d=[0,0,0]){const t=inst[k];if(t.n>=t.cap)return;t.a.set([p[0],p[1],p[2],s,q[0],q[1],q[2],q[3],c[0],c[1],c[2],g,a[0],a[1],a[2],a[3],d[0],d[1],d[2],d[3]||0],t.n++*20)}
const seen=(p,r,far)=>{const d=sub(p,view.E),z=dot(d,view.F);if(z<-r||z>far+r)return false;const m=r*1.5;return abs(dot(d,view.R))<z*view.tx+m+r&&abs(dot(d,view.U))<z*view.ty+m+r};
const near=(p,r)=>hypot(p[0]-view.sc[0],p[2]-view.sc[2])<view.sr+r+4;
const dot4=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];
const mul3=(a,b)=>[a[0]*b[0],a[1]*b[1],a[2]*b[2]];let boneRow=0;
// trees that come between you and the reader thin out
const veil=o=>{const a=view.E,b=P.p,hi=o.p[1]+(o.k=='tree'?8.5:5.5)*o.s,dx=b[0]-a[0],dz=b[2]-a[2],L=dx*dx+dz*dz,t=((o.p[0]-a[0])*dx+(o.p[2]-a[2])*dz)/L;return t>-.1&&t<.97&&a[1]+(b[1]+1-a[1])*t<hi&&hypot(o.p[0]-a[0]-dx*t,o.p[2]-a[2]-dz*t)<(o.k=='tree'?4.6:o.k=='archway'?3.6:1.3)*o.s};
const fade_=o=>{const w=0;o.fd=o.fd===undefined?w:o.fd+clamp(w-o.fd,-.05,.05);return o.fd};
let lodd=0;function gather(){boneRow=0;lodd=0;
  for(const k in inst)inst[k].n=0;sigs=[];blasts=[];wards=[];strs=0;const id=[0,0,0,1];
  if(0)for(const o of props)if(seen(o.p,o.R,o.far*(LOW?.8:1))||near(o.p,o.R*.4))I(o.k=='tree'?(d_=>d_-lodd>48?'tree3':d_-lodd>24?'tree2':'tree')(hypot(o.p[0]-view.E[0],o.p[2]-view.E[2])):o.k,o.p,o.s,o.q,o.c,o.k=='menhir'?.5+.35*sin(T*.8+o.p[0]):1,o.sw?[1,0,o.sw,0]:[0,0,0,0],[0,0,0,o.sw||o.k=='archway'||o.k=='menhir'||o.k=='boulder'?fade_(o):0]);
  const FO=view.eT,cb=sub(FO,view.E),shy=(p,r)=>{const e=sub(p,view.E),k=dot(e,cb)/dot(cb,cb);return k>-.1&&k<.94&&fdist(p,add(view.E,cb,clamp(k,0,1)))<r};for(const b of bodies)if(seen(b.p,1,130)||near(b.p,1))I(b.k,b.p,1,b.q,[1,1,1],1,[0,0,0,0],[0,0,0]);for(const u of urns)if(u.on&&seen(u.p,1,60))I('urn',u.p,u.s,u.q);
  for(const c of chunks)I(c.k,c.p,c.s,c.q,c.c,1,[0,0,0,0],[ss(c.l*.65,c.l,c.t),c.fr*.5,0]);
  if(0)SHRINES.forEach((s,i)=>{const y=ground(s.x,s.z),q=lampQ(i),p=[s.x,y,s.z],L=lampP(i);if(seen([s.x,y+2.5,s.z],4,240)){I('lamp',p,1.15,q);const on_=S.lit[i]||!playing;I('glass',p,1,q,on_?[1,1,1]:[.20,.22,.30],on_?.85+.15*sin(T*7+i):.02);if(on_){I('flame',add(L,[0,-.35,0]),3.2,id,[1,1,1],1,[7,i,.12,8]);lamp(L,20,mul(GOLD,2.4))}}if(S.lit[i])str(add(L,[0,1.6,0]),.05,[s.x,y+90,s.z],.9,GOLD,.16,3,0,3,i)});
  drawField();
  // daylight comes down between the trees
  const sh_=(1-gloom)**2;for(let i=0;i<0;i++){const g=ground_(add(add(P.p,BS,(i-3)*5.2+2*sin(i*2.4)),BF,3+((i*5)%7)*2.2)),w=1.2+.7*sin(i*3.7);str(g,w,add(g,SUN,40),w*2,[1.3,.70,.34],sh_*(.13+.05*sin(T*.4+i*1.9)),4,0,1,i*.37)}
  for(const f of fx)f.dr?.(f)}

/* ---------- drawing ---------- */
let B=null,buf,scale=1,ema=16,slow=0,fast=0,ceil=1,running=0,gen=0,fr=0,shown=0,texMips,mapMips,PW=6144,tris=0,before=0,lock=false,last=0;
const G=buildGround(),rq=rng(44),GRASS=LOW?13000:27000,disc=(()=>{const n=26,V=[],Q=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){V.push(i/n*2-1,j/n*2-1);if(i<n&&j<n){const a=j*(n+1)+i;Q.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}}return{v:new Float32Array(V),i:new Uint16Array(Q)}})();
const four=m=>{const n=m.v.length/12,a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set(m.v.subarray(i*12,i*12+4),i*4);return a};
const bladeV=(()=>{const m=M.blade,a=four(m);return a})();
async function boot(kind){
  const my=++gen;running=0;B?.kill();B=null;$('load').classList.remove('off');$('wax').style.height='100%';const cv=document.createElement('canvas');cv.setAttribute('aria-label','Duel');cv.tabIndex=0;$('stage').replaceChildren(cv);
  const b=await(kind=='gpu'?GPUBackend:GLBackend).make(cv);await b.programs(SH);if(my!=gen)return b.kill();
  b.tex('tN',512,texMips??=noiseTex());b.shadow();b.bones('tK',BW,BH);b.tex('tC',512,mapMips??=landMap());const w=min(PW,b.maxTex),h=w/6,N=w/64;b.pano(w,h);b.pw=w;b.ph=h;U.set([...SUN,0],32);
  for(let i=0;i<N;i++){U[41]=i/N;U[42]=(i+1)/N;b.bakeTile(i*64,64,U);await b.sync();if(i%4==3){$('wax').style.height=100-82*(i+1)/N+'%';await new Promise(r=>setTimeout(r))}if(my!=gen)return b.kill()}
  buf={g:G.all.map(c=>b.buf('v',c.v)),gh:b.buf('i',G.hi),gl:b.buf('i',G.lo),dv:b.buf('v',disc.v),di:b.buf('i',disc.i),bv:b.buf('v',bladeV),bi:b.buf('i',M.blade.i),wv:b.buf('v',four(M.dome)),wi:b.buf('i',M.dome.i),gr:b.buf('v',new Float32Array(Array.from({length:GRASS*4},()=>rq()))),spray:b.buf('d',sprayA),str:b.buf('d',strA.byteLength),cm:b.buf('d',cmA.byteLength),fb:b.buf('d',fbA.byteLength),fl:b.buf('d',flA.byteLength),bm:b.buf('d',bmA.byteLength),pn:b.buf('d',pnA.byteLength),sig:b.buf('d',72*64),sw:b.buf('d',swA.byteLength),si:b.buf('i',new Uint16Array(Array.from({length:SW*6},(_,i)=>(i/6|0)*4+[0,1,2,0,2,3][i%6]))),bl:b.buf('d',24*48),wd:b.buf('d',10*48),m:{}};
  for(const k in inst)buf.m[k]={v:b.buf('v',M[k].v),i:b.buf('i',M[k].i),d:b.buf('d',inst[k].a.byteLength)};B=b;size(true);sNew=0;
  cv.addEventListener('webglcontextlost',e=>{if(B==b){e.preventDefault();boot('gl').catch(fail)}});b.dev?.lost.then(()=>{if(B==b)boot('gl').catch(fail)});
  bind(cv);applyOpt();applyDetail();last=performance.now();running=1;$('load').classList.add('off')}
function size(force){const c=B.cv,d=min(devicePixelRatio||1,2),w=max(2,round(innerWidth*d)),h=max(2,round(innerHeight*d));if(c.width!=w||c.height!=h||force){c.width=w;c.height=h;const k=min(1,sqrt((LOW?1.05e6:2.0e6)/(w*h)))*scale;B.iw=max(2,round(w*k));B.ih=max(2,round(h*k));B.target(B.iw,B.ih)}}
function adapt(ms){if(ms>1000||lock)return;ms=min(ms,120);ema=mix(ema,ms,.06);if(ema>20.5){slow+=ms;fast=0}else{slow=0;fast=ema<17.8?fast+ms:0}
  if(slow>900){if(before&&ema>before*.95){lock=true;return}if(scale>.62){before=ema;ceil=min(ceil,scale-.01);scale=max(.62,scale*.86);slow=0;size(true)}}else if(fast>6000&&scale<ceil-.05){scale=min(ceil,scale*1.08);before=0;fast=0;size(true)}}
const MASON=new Set(['cw','cwin','kcrown','cdrum','cdrumw','ccrown','ctop','cquad','ccone','cpyr','cgate','chouse','cfac','carc','cdais']);
const BACK_=new Set(['cfac','carc','cdrum','cdrumw','ccrown','ccone','cpyr']);
const INK_=new Set(['asword','aspear','clink','menhir','boulder','urn','drum','ice','goose','lampion','moon','snuffer','hand','glob','item_stub','item_pull','item_bang','item_coin','lamp','chunk','orb','perch','bwood','bkeg','cdoor',...MASON]);
function draws(){
  const L=[],E=view.E;tris=0;for(const k in inst){const t=inst[k];if(!t.n)continue;B.write(buf.m[k].d,0,t.a.subarray(0,t.n*20));const INKED=0;if(INKED)L.push({p:RIG[k]?'ink':'inks',key:k,vb:[buf.m[k].v,buf.m[k].d],ib:buf.m[k].i,n:M[k].n,inst:t.n});L.push({p:RIG[k]?'beast':k=='billow'?'billow':MASON.has(k)?'mason':'solid',key:k,vb:[buf.m[k].v,buf.m[k].d],ib:buf.m[k].i,n:M[k].n,inst:t.n});tris+=t.n*M[k].n/3}
  // nearest things first, so whatever they cover is never painted
  const o_={beast:0,ink:1,billow:2,mason:3,solid:4,inks:5},far_=new Set(['cdrum','cdrumw','ccrown','ccone','cfac']),ord=d=>o_[d.p]+(far_.has(d.key)?d.key=='cfac'?.4:.6:0);L.sort((a,b)=>ord(a)-ord(b));
  const C=[];G.all.forEach((c,i)=>{if(seen(c.c,c.r,240))C.push([hypot(c.c[0]-E[0],c.c[2]-E[2]),i])});C.sort((a,b)=>a[0]-b[0]);for(const[d,i]of C){const hi=d-lodd<80;L.push({p:'ground',key:i+(hi?'h':'l'),vb:[buf.g[i]],ib:hi?buf.gh:buf.gl,n:(hi?G.hi:G.lo).length});tris+=(hi?G.hi:G.lo).length/3}
  const gn=0*(OPT.detail=='Light'?.5:1)*GRASS|0;L.push({p:'grass',key:'g',vb:[buf.bv,buf.gr],ib:buf.bi,n:M.blade.i.length,inst:gn});tris+=gn*M.blade.i.length/3;L.push({p:'sky',n:3});
  if(sigs.length){B.write(buf.sig,0,new Float32Array(sigs.flat()));L.push({p:'sigil',key:'s',vb:[buf.dv,buf.sig],ib:buf.di,n:disc.i.length,inst:sigs.length})}
  if(wards.length){B.write(buf.wd,0,new Float32Array(wards.slice(0,10).flat()));L.push({p:'ward',key:'w',vb:[buf.wv,buf.wd],ib:buf.wi,n:M.dome.i.length,inst:min(10,wards.length)})}
  if(strs){B.write(buf.str,0,strA.subarray(0,strs*16));L.push({p:'strand',key:'t',vb:[null,buf.str],n:4,inst:strs})}
  if(cmN){B.write(buf.cm,0,cmA.subarray(0,cmN*20));L.push({p:'comet',key:'c',vb:[null,buf.cm],n:4,inst:cmN})}if(pnN){B.write(buf.pn,0,pnA.subarray(0,pnN*16));L.push({p:'pane',key:'n',vb:[null,buf.pn],n:4,inst:pnN})}if(bmN){B.write(buf.bm,0,bmA.subarray(0,bmN*16));L.push({p:'beam',key:'m',vb:[null,buf.bm],n:4,inst:bmN})}if(flN){B.write(buf.fl,0,flA.subarray(0,flN*12));L.push({p:'flash',key:'f',vb:[null,buf.fl],n:4,inst:flN})}
  swarms=swarms.filter(s=>T-s[3]<s[7]*1.6);if(swarms.length){swarms.forEach((s,i)=>swA.set(s,i*20));B.write(buf.sw,0,swA.subarray(0,swarms.length*20));L.push({p:'swarm',key:'w',vb:[null,buf.sw],ib:buf.si,n:SW*6,inst:swarms.length})}
  if(blasts.length){const b=blasts.sort((a,b)=>dist(b,E)-dist(a,E)).slice(-(LOW?7:12));B.write(buf.bl,0,new Float32Array(b.flat()));L.push({p:'blast',key:'b',vb:[null,buf.bl],n:4,inst:b.length})}
  packFire();if(fbN){B.write(buf.fb,0,fbA.subarray(0,fbN*16));L.push({p:'fire',key:'e',vb:[null,buf.fb],n:4,inst:fbN})}
  if(sNew){const a=(sHead-sNew+NP)%NP;if(a+sNew<=NP)B.write(buf.spray,a*64,sprayA.subarray(a*16,(a+sNew)*16));else{B.write(buf.spray,a*64,sprayA.subarray(a*16));if(sHead)B.write(buf.spray,0,sprayA.subarray(0,sHead*16))}sNew=0}
  L.push({p:'spray',key:'p',vb:[null,buf.spray],n:4,inst:NP});return L}
function sim(dt){if(NET&&NET.hold)return;for(let t=min(dt,.1);t>1e-5;){const h=min(t,1/60);step(h);t-=h}}
function render(dt){uniforms(B.cv.width/B.cv.height,dt);gather();lampU();const L=draws();B.setBones('tK',boneA);const no=new Set(['flame','glass','glob','orb','gem','billow','handr','handl']);if(!B.skip)B.frame(U,L,shadeOn?L.filter(d=>(d.p=='solid'||d.p=='mason'||d.p=='beast')&&!no.has(d.key)).map(d=>({...d,p:d.p=='beast'?'shade':'depth'})):null)}
function loop(now){requestAnimationFrame(loop);if(!running)return;const ms=now-last;last=now;if(ms<=0)return;adapt(ms);size();const dt=min(ms/1000,.1),live=(!panel||NET)&&!NET?.hold;if(live)sim(dt);render(live?dt:0);hud(now);fr++;
  if(now-shown>1000){$('fps').textContent=`${round(fr*1000/(now-shown))} fps, ${B.iw}×${B.ih}, ${round(tris/1000)}k triangles`;shown=now;fr=0}}

