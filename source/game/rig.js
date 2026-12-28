/* ---------- the board you can feel. Every slab sits on its own spring ---------- */
const HS_=1.72,HW=HS_*sqrt(3),SUNA=Math.atan2(SUN[0],-SUN[2]),BF=LF,BS=[-BF[2],0,BF[0]],CELLS=[],G0=TOP;

const at_=(X,R)=>{const p=add(add([CROWN.x,0,CROWN.z],BS,X*HW/2),BF,R*1.5*HS_);p[1]=G0;return p};for(const c of CELLS)c.p=at_(c.X,c.R);
const slabAt=p=>{let b=null,m=HS_*1.1;for(const c of CELLS){const d=hypot(c.p[0]-p[0],c.p[2]-p[2]);if(d<m){m=d;b=c}}return b};
// something heavy lands: the slab under it drops, and a wave runs out through the rest
function quake_(p,k,far=9){for(const c of CELLS){const d=hypot(c.p[0]-p[0],c.p[2]-p[2]);if(d>far)continue;const a=k*(d<1.2?1:.75*(1-d/far));later.push({t:T+d*.038,f:()=>{c.v-=a*(d<1.2?5.2:3.0);for(const u of units)if(!u.dead&&u.X==c.X&&u.R==c.R&&d>1.2&&!u.held&&!u.go)u.v.y+=a*4.2}})}}
function stepBoard(dt){for(const c of CELLS){c.v+=((c.up-c.y)*150-c.v*8.5)*dt;c.y=clamp(c.y+c.v*dt,-.75,.6)}}

/* ---------- skeletons. A move says where a body should be; springs decide how it gets there, so everything has weight ---------- */
const BW=48,BH=64,boneA=new Uint16Array(BW*BH*4),ROOT=['lun','y','pit','yaw','rol','sq'];
function rigUp(u){const R=RIG[u.K.id],n=R.N.length;u.rig=R;u.a=new Float32Array(n*3);u.av=new Float32Array(n*3);u.at=new Float32Array(n*3);u.s=new Float32Array(n).fill(1);u.sv=new Float32Array(n);u.st=new Float32Array(n).fill(1);u.bq=[];u.bp=[];u.gait=0;u.mv=0;u.wob=0;u.clip={};u.ck=150;for(const k of ROOT){u[k]=0;u.v[k]=0}}
// take up a pose. b: turns of each bone, s: sizes, the rest moves the whole body. k is how hard the muscles pull
const act=(u,p={},k=150,damp_=.74)=>{u.clip=p;u.ck=k*.62;u.cd_=max(.70,damp_)};
function stepRig(u,dt){
  const R=u.rig,I_=R.I,at=u.at,K=u.K;at.fill(0);u.st.fill(1);const set=(b,x=0,y=0,z=0)=>{const i=I_[b];if(i===undefined)return;at[i*3]+=x;at[i*3+1]+=y;at[i*3+2]+=z},frozen=u.ice>0;
  const w=u.mv=damp(u.mv,u.go&&!u.go.spin?1:0,10,dt),c=u.clip;if(!frozen){K.idle(u,set,T*.9+u.ph,1-w);if(w>.02)K.walk(u,set,u.gait,w)}
  if(!c.b&&!u.dead&&watch&&watch!=u&&I_.head!==undefined){const e=wrap(Math.atan2(watch.p[0]-u.p[0],-(watch.p[2]-u.p[2]))-u.face);set('head',0,-clamp(e,-.7,.7)*.7,0)}
  if(c.b)for(const b in c.b)set(b,...c.b[b]);if(c.s)for(const b in c.s)if(I_[b]!==undefined)u.st[I_[b]]=c.s[b];if(u.wob>.01)for(let i=0;i<at.length;i++)at[i]+=sin(T*21+i*2.3)*u.wob*.10;u.wob=damp(u.wob,0,2.4,dt);
  const h=min(dt,.02),n=Math.ceil(dt/h);for(let e=0;e<n;e++){const d=dt/n;for(let i=0;i<R.N.length;i++){const deep=R.P[i]<0?1:R.P[R.P[i]]===-1?.85:.62,k=u.ck*deep,z=2*(u.cd_||.52)*sqrt(k);for(let j=i*3;j<i*3+3;j++){u.av[j]+=((at[j]-u.a[j])*k-u.av[j]*z)*d;u.a[j]+=u.av[j]*d}u.sv[i]+=((u.st[i]-u.s[i])*190-u.sv[i]*19)*d;u.s[i]+=u.sv[i]*d}
    for(const q of ROOT){const k=q=='sq'?230:q=='y'?170:u.ck,t=q=='sq'&&u.flat?u.flat:c[q]||0;u.v[q]+=((t-u[q])*k-u.v[q]*(q=='sq'?16:q=='y'?17:2*.78*sqrt(k)))*d;u[q]+=u.v[q]*d}}}
// where the skeleton is now, written out for the graphics chip and kept for anything that needs to hold on to a hand or a jaw
function solve(u,row){
  const R=u.rig,n=R.N.length;for(let i=0;i<n;i++){const a=u.a,j=i*3;let q=qm(qm(qa(0,1,0,a[j+1]),qa(1,0,0,a[j]+(i?0:u.pit))),qa(0,0,1,a[j+2]+(i?0:u.rol)));const p=R.P[i],V=R.V[i];if(p<0){u.bq[i]=q;u.bp[i]=V;u.s_=u.s_||[];u.s_[i]=u.s[i]}else{u.bq[i]=qm(u.bq[p],q);u.bp[i]=add(u.bp[p],qv(u.bq[p],mul(sub(V,R.V[p]),u.s_[p])));u.s_[i]=u.s_[p]*u.s[i]}}
  if(row<0)return;const sy=max(.10,1-u.sq),sx=1+(1-sy)*.75;for(let i=0;i<n;i++){const q=u.bq[i],s=u.s_[i],X=qv(q,[s,0,0]),Y=qv(q,[0,s,0]),Z=qv(q,[0,0,s]),V=R.V[i],P=u.bp[i];for(let r=0;r<3;r++){const m=r==1?sy:sx,o=(row*BW+i*3+r)*4,t=P[r]-(X[r]*V[0]+Y[r]*V[1]+Z[r]*V[2]);boneA[o]=half(X[r]*m);boneA[o+1]=half(Y[r]*m);boneA[o+2]=half(Z[r]*m);boneA[o+3]=half(t*m)}}}
// the whole body in the world: standing, thrown, or held in somebody's mouth
function stand0(u){
  const S=u.K.S*(.35+.65*u.in),c=u.K.h*.46*S,f=[sin(u.face),0,-cos(u.face)];if(u.held){const h=u.held();return{p:sub(h.p,qv(h.q,[0,c,0])),q:h.q,S}}
  const q=qyp(u.face+u.yaw+(u.twirl||0)),fl=u.K.fly?.30+.13*sin(T*2.2+u.ph):0,s=slabAt(u.p),p=add(add(u.p,f,u.lun),[0,max(-3.5,u.y)+fl+(s&&!u.go?.spin&&u.p[1]<G0+1?s.y:0),0]);if(u.fq){const C=[0,c,0];return{p:sub(add(p,C),qv(u.fq,C)),q:qm(u.fq,q),S}}return{p,q,S}}
/* Being grabbed, thrown, dropped or turned about never snaps: whatever is left over between the old pose and the new one drains away */
const qlean=(q,k)=>{const s=q[3]<0?-1:1,r=[q[0]*s*k,q[1]*s*k,q[2]*s*k,mix(1,q[3]*s,k)],l=hypot(...r)||1;return r.map(v=>v/l)};
const stand=u=>{const w=stand0(u);if(!u.op)return w;const c=[0,u.K.h*.46*w.S,0],m=add(add(w.p,qv(w.q,c)),u.op),q=qm(u.oq,w.q);return{p:sub(m,qv(q,c)),q,S:w.S}};
function settle(u,dt){const r=stand0(u),c=[0,u.K.h*.46*r.S,0],m=add(r.p,qv(r.q,c)),L=u.last,key=(u.held?1:0)+(u.fq?2:0)+(u.twirl?4:0);
  if(u.hide){u.last=u.op=null;return}if(L&&(key!=L.key||u.go!==L.go||!u.dead&&abs(dot4(r.q,L.rq))<.92||abs(wrap(u.face-L.f))>.5)){const d=sub(L.m,m);if(len(d)<4.5){u.op=d;u.oq=qm(L.q,qi(r.q))}}
  if(u.op){const k=exp(-11*dt);u.op=mul(u.op,k);u.oq=qlean(u.oq,k);if(len(u.op)<.004&&abs(u.oq[3])>.99999)u.op=null}const w=stand(u);u.last={m:add(w.p,qv(w.q,c)),q:w.q,rq:r.q,key,f:u.face,go:u.go}}
const on=(u,b,v)=>{const w=stand(u),i=u.rig.I[b];solve(u,-1);const V=u.rig.V[i],m=add(u.bp[i],qv(u.bq[i],mul(sub(v,V),u.s_[i]))),sy=max(.1,1-u.sq);return add(w.p,qv(w.q,[m[0]*w.S,m[1]*sy*w.S,m[2]*w.S]))};
let watch=null,slowR=1,slowT=0;const slowmo=(r,t)=>{slowR=r;slowT=t};

/* ---------- getting about ---------- */
const leap=(u,b,h,T_,o={})=>{u.go={a:u.p.slice(),b:b.slice(),t:0,T:T_,h,...o}};
// sent flying: over and over, a bounce, and then the indignity of getting up
function fling(t,h=2,T_=.72,n=1,dir=null){t.held=null;const b=at_(t.X,t.R),d=dir||flat(t.p,b);if(t.hp<=0)return ko(t,dir||d);t.wob=1.2;const ax=norm([-d[2]||1,.15,d[0]]);leap(t,b,h,T_,{spin:mul(ax,-1),n,end(){thud(t,.8);leap(t,b,h*.20,T_*.42,{spin:mul(ax,-1),n:n%1?0:0,end(){thud(t,.3);t.fq=null;t.sq=.35}})}})}
// beaten: out of the ring, out of the valley, and a small light in the sky where they went
function ko(t,d){if(t.ko)return;t.held=null;t.flat=0;t.ko=1;t.dead=T||.001;t.hp=0;const D=norm(add(mul(d,.8),BF,.55)),b=add(add(t.p,D,52),[0,30,0]),ax=norm([-D[2],.3,D[0]]);sfx.launch();slowmo(.35,.16);swarm(mid(t),1800,HUE[t.K.hue],{v:9,l:1.3,s:.026,g:4});ring(mid(t),.6,14,.5);smoke(mid(t),9,.5,.9,[.40,.36,.46],.55);
  if(view.shot&&T>(view.lock||0))after(.20,()=>{const e=flat([CX,0,CZ],b);view.solo=0;view.keep=0;view.shot={t:0,r:9,f:()=>({E:add([CX,G0+1.5,CZ],e,-13),T:mixv(t.p,b,.35),fv:1.05})};view.lock=T+1.45});
  leap(t,b,2,1.05,{spin:ax,n:4.5,up(){if(random()<.8)sp(2,t.p,R3(.5),1.4,.55,1,-.3,[.5,.45,.55],.45);swarm(t.p,24,HUE[t.K.hue],{v:1.5,l:1.1,s:.03,k:1,g:1})},end(){t.gone=1;const c=[1.6,1.5,1.2];sfx.twinkle();run(.9,null,f=>{const k=1-f.t/.9,e=3.2*sin(min(1,f.t*5)*PI/2)*k;for(let i=0;i<4;i++){const A=i*PI/4+.2,r=e*(i%2?.45:1.4),o=add(mul(view.R,cos(A)*r),view.U,sin(A)*r);str(add(b,o,-1),.02,add(b,o),.02,c,1.8*k)}glow(b,3*k,c,.06)})}})}
const thud=(u,k)=>{const w=u.K.wt*k;quake_(u.p,.5*w,5);sfx.thud(w);dust(u.p,round(3+5*w),.4+.4*w);FEEL.tr=min(1,FEEL.tr+.22*w);u.sq+=.10*w;u.v.sq+=2.2*w;if(w>.6)buzz(20)};
const reel=(t,d,k)=>{const f=[sin(t.face),0,-cos(t.face)],a=dot(d,f),s=dot(d,per(f));t.wob=max(t.wob,.8*k);t.v.pit+=a*-7*k;t.v.rol+=s*8*k;t.v.lun+=a*7*k;t.v.sq+=3*k};
/* One walk, however many stones: a single curve through all of them, gathering speed and losing it, with the feet kept in step */
const stride=(u,P_)=>{const n=P_.length-1,K=u.K;u.go={P:P_,n,t:0,T:n*K.T*1.12+.16,i:0};return u.go.T};
function stepStride(u,dt){const g=u.go,n=g.n,P_=g.P;g.t+=dt;const k=min(1,g.t/g.T),e=mix(k,k*k*(3-2*k),n>1?.75:.9)*n,i=min(n-1,floor(e)),f=e-i,A=P_[i],B_=P_[i+1],Z=P_[i-1]||sub(mul(A,2),B_),W=P_[i+2]||sub(mul(B_,2),A),h=u.K.hop,q=[0,1,2].map(j=>.5*(2*A[j]+(B_[j]-Z[j])*f+(2*Z[j]-5*A[j]+4*B_[j]-W[j])*f*f+(3*A[j]-Z[j]-3*B_[j]+W[j])*f*f*f)),d=sub(q,u.p);
  if(hypot(d[0],d[2])>.004)u.want=yawOf(flat(u.p,q));u.gait+=(e-(g.e||0))*PI;g.e=e;u.p=[q[0],G0+4*h*f*(1-f),q[2]];if(i>g.i||k>=1){g.i=i;thud(u,u.K.fly?0:.36);if(!u.K.fly&&h>.2)dust(u.p,2,.35)}if(k>=1){u.p=P_[n].slice();u.go=null}}
function stepGo(u,dt){if(u.go.P)return stepStride(u,dt);const g=u.go;g.t+=dt;const k=min(1,max(0,g.t/g.T)),e=g.ease?g.ease(k):k;u.p=add(mixv(g.a,g.b,e),[0,4*g.h*k*(1-k),0]);if(!g.spin)u.gait+=dt*(PI/g.T);else {u.fq=qa(...g.spin,g.n*2*PI*k)}g.up?.();if(k>=1&&u.go==g){u.go=null;if(!g.end)u.fq=null;g.end?.()}}

/* ---------- how each of them breathes, waits and walks ---------- */
const legs4=(set,ph,w,A=.62,K_=.9)=>{for(const[a,o]of[['fl',0],['fr',PI],['bl',PI],['br',0]]){const s=sin(ph+o),c=cos(ph+o);set(a,s*A*w);set(a+'2',a[0]=='f'?-max(0,c)*K_*w:max(0,c)*K_*w)}};
const MOTION={
jaw:{wt:1.0,T:.27,hop:.30,idle(u,s,t,w){const b=sin(t*2.1);s('root',.02*b,0,.015*sin(t));s('head',.05*b+.03*sin(t*.7),.10*sin(t*.53)*w);s('jaw',-.16-.07*sin(t*2.1+.8));s('tail',.1+.05*b,.35*sin(t*1.7));s('tip',0,.35*sin(t*1.7-.9))},
  walk(u,s,p,w){const a=sin(p);s('root',-.16*a*w);s('fl',(.75*a)*w);s('fr',(.75*sin(p+.5))*w);s('bl',-.75*a*w);s('br',-.75*sin(p+.5)*w);for(const l of['fl2','fr2'])s(l,-max(0,cos(p))*.9*w);for(const l of['bl2','br2'])s(l,max(0,cos(p))*.8*w);s('jaw',-.25*abs(a)*w);s('tail',.3*a*w)}},
ape:{wt:1.35,T:.33,hop:.24,idle(u,s,t,w){const b=sin(t*1.5);s('chest',.03*b,.05*sin(t*.6));s('head',-.05*b,.16*sin(t*.45)*w);s('al',.05*b,0,-.03*b);s('ar',.05*b,0,.03*b);s('al2',.08+.04*b);s('ar2',.08+.04*b)},
  walk(u,s,p,w){const a=sin(p);s('root',0,0,.10*cos(p)*w);s('chest',-.10*w,.16*a*w);s('al',.70*a*w);s('ar',-.70*a*w);s('al2',max(0,cos(p))*.5*w);s('ar2',max(0,-cos(p))*.5*w);s('ll',-.55*a*w);s('lr',.55*a*w);s('ll2',-max(0,-cos(p))*.7*w);s('lr2',-max(0,cos(p))*.7*w)}},
hart:{wt:.65,T:.28,hop:.75,idle(u,s,t,w){const b=sin(t*1.7),n=pow(max(0,sin(t*.37)),8);s('neck',.03*b-.18*n,.07*sin(t*.5));s('head',-.03*b+.25*n,.15*sin(t*.61)*w);s('tail',.3*sin(t*3)*max(0,sin(t*.9)));s('fl',.45*n);s('fl2',-.9*n)},
  walk(u,s,p,w){const a=sin(p),c=cos(p);s('root',.22*c*w);s('neck',-.20*c*w);s('fl',(.95*a+.2)*w);s('fr',(.80*a+.3)*w);s('fl2',-1.1*a*a*w);s('fr2',-.9*a*a*w);s('bl',(-.85*a)*w);s('br',(-1.0*a)*w);s('bl2',.5*a*w);s('br2',.6*a*w)}},
wyrm:{wt:.9,T:.34,hop:.02,idle(u,s,t,w){s('n1',.05*sin(t*1.3),.10*sin(t*.8),.05*sin(t));s('n2',.07*sin(t*1.3-.7),.12*sin(t*.8-.6));s('n3',.09*sin(t*1.3-1.4),.14*sin(t*.8-1.2));s('head',-.10*sin(t*1.3-1.6),.16*sin(t*.8-1.9)*w);s('jaw',-.08-.06*sin(t*1.3));for(let i=1;i<6;i++)s('t'+i,0,.07*sin(t*1.1-i*.7))},
  walk(u,s,p,w){s('root',0,.30*sin(p)*w);for(let i=1;i<4;i++)s('n'+i,-.10*w,.35*sin(p-i*.7)*w);for(let i=1;i<6;i++)s('t'+i,0,.38*sin(p-i*.9)*w)}},
moth:{wt:.3,T:.24,hop:.10,idle(u,s,t,w){const f=u.flap??1,a=sin(t*(6+6*(u.cast>.3)))*.52*f;s('wl',.10,a,.10*sin(t));s('wr',.10,-a,-.10*sin(t));s('wl2',0,.45*sin(t*(6+6*(u.cast>.3))-.8)*f);s('wr2',0,-.45*sin(t*(6+6*(u.cast>.3))-.8)*f);s('hl',0,a*.8);s('hr',0,-a*.8);s('abd',.12*sin(t*1.9),.05*sin(t));s('abd2',.16*sin(t*1.9-.6));s('head',.06*sin(t*1.9),.14*sin(t*.6)*w)},
  walk(u,s,p,w){s('root',-.35*w);s('abd',.4*w);const a=sin(p*4)*.5*w;s('wl',0,a);s('wr',0,-a)}},
toad:{wt:1.25,T:.36,hop:.95,idle(u,s,t,w){const b=sin(t*2.4);s('lid',.035*max(0,b),0,0);u.st[u.rig.I.sac]=1+.16*max(0,b)+.45*pow(max(0,sin(t*.41)),14);s('fl',.02*b);s('fr',.02*b)},
  walk(u,s,p,w){const a=sin(p);s('root',(.30*cos(p))*w);s('fl',(1.1*a)*w);s('fr',(1.1*a)*w);s('bl',-1.2*a*w);s('br',-1.2*a*w);s('lid',.10*a*w)}},
lion:{wt:1.0,T:.42,hop:.32,idle(u,s,t,w){const b=sin(t*1.4);s('root',.012*b);s('head',.05*b,.16*sin(t*.43)*w,.03*sin(t*.6));s('jaw',-.05-.04*b);s('tail',.1*b,.4*sin(t*1.1));s('tip',.15*sin(t*1.1-1),.4*sin(t*1.1-.9));s('fl',.02*b);s('fr',.02*b)},
  walk(u,s,p,w){const a=sin(p);s('root',-.10*a*w);legs4(s,p,w,.75,1);s('head',.10*a*w);s('tail',.25*a*w)}},
raven:{wt:.35,T:.36,hop:.05,fly:1,idle(u,s,t,w){const b=sin(t*1.1);s('chest',.03*b,.06*sin(t*.5));s('head',-.04*b,.22*sin(t*.37)*w,.08*sin(t*.29));s('wl',.03*b,.28,.10+.05*b);s('wr',.03*b,-.28,-.10-.05*b);s('wl2',0,.35+.05*sin(t*1.1-.8),.12);s('wr2',0,-.35-.05*sin(t*1.1-.8),-.12);s('hem',.10*sin(t*1.3),0,.08*sin(t*.9))},
  walk(u,s,p,w){s('root',-.30*w);s('hem',.55*w);s('wl',0,.5*w);s('wr',0,-.5*w)}},
drake:{wt:1.2,T:.48,hop:.95,idle(u,s,t,w){const b=sin(t*1.25);s('n1',.04*b,.08*sin(t*.5));s('n2',-.05*b+.03,.10*sin(t*.5-.7));s('head',.03*b,.15*sin(t*.5-1.3)*w);s('jaw',-.05-.04*b);s('wl',0,.32,.42+.05*b);s('wr',0,-.32,-.42-.05*b);s('wl2',0,.55,.30+.05*sin(t*1.25-.6));s('wr2',0,-.55,-.30-.05*sin(t*1.25-.6));s('t1',0,.16*sin(t*.8));s('t2',0,.26*sin(t*.8-.9))},
  walk(u,s,p,w){const a=sin(p*2);s('wl',0,-.3*w,(-.45+.8*a)*w);s('wr',0,.3*w,(.45-.8*a)*w);s('root',-.15*w);s('fl',.8*w);s('fr',.8*w);s('bl',-.7*w);s('br',-.7*w);s('n1',-.2*w)}},
wheel:{wt:.4,T:.36,hop:.04,fly:1,idle(u,s,t,w){s('eye',.10*sin(t*.7),.28*sin(t*.43)*w);s('r1',t*.55,0,t*.30);s('r2',.5+.25*sin(t*.4),t*.42);s('r3',.12*sin(t*.35),.30*sin(t*.3),t*.16);const b=.16*sin(t*1.5);s('wa',0,.12,-b);s('wb',0,-.12,b);s('wc',0,.12,b*.8);s('wd',0,-.12,-b*.8)},
  walk(u,s,p,w){s('wa',0,0,-.5*sin(p*2)*w);s('wb',0,0,.5*sin(p*2)*w);s('wc',0,0,.4*sin(p*2)*w);s('wd',0,0,-.4*sin(p*2)*w)}}};

/* ---------- who they are ---------- */
const FI=[1.6,.46,.07],HUE={fire:FI,moon:[.85,.52,1.2],bolt:[.50,.60,1.75],ice:[.45,.85,1.4],gold:[1.3,.72,.22],bog:[.4,1.3,.25],dark:[1.5,.62,.14],sun:[1.6,.88,.28],doom:[1.7,.12,.22],void:[.80,.28,1.7],holy:[1.5,1.18,.62]};
const KINDS=[
 {id:'jaw',n:'Cinderjaw',w:'Walking furnace',hue:'fire',g:'#d9571c',hp:6,mv:2,S:.98,h:2.25,f:['tip',[0,1.72,2.0]],halo:[0,'head',[0,1.95,.15],1.15],moves:[{n:'Chomp',r:1,d:3,x:'Bites, shakes, and throws away what is left.'},{n:'Wildfire',r:3,d:3,shape:'line',burn:1,x:'Breathes in, and breathes out a fire that stands up and walks.'},{n:'Devour the Day',r:4,d:3,wrath:1,shape:'splash',s:1,x:'A mouth the size of the sky closes.'}]},
 {id:'ape',n:'Moonback',w:'Moon carrier',hue:'moon',g:'#8a5cc0',hp:6,mv:2,S:.90,h:2.75,f:['chest',[0,2.86,.30]],halo:[1,'head',[0,2.30,.10],1.05],moves:[{n:'Flatten',r:1,d:3,x:'Both fists. They will be a pancake for a moment.'},{n:'Moon Dunk',r:4,d:3,shape:'splash',s:1,x:'Jumps up, takes the moon, and dunks it.'},{n:'Moon King',r:4,d:4,wrath:1,shape:'splash',s:1,x:'The fists come down from very high up.'}]},
 {id:'hart',n:'Stormhart',w:'Weather with antlers',hue:'bolt',g:'#4f66e0',hp:6,mv:3,S:.80,h:3.45,f:['head',[0,2.86,-.80]],halo:[2,'head',[0,3.10,-.55],.95],moves:[{n:'Flashstep',r:3,d:2,x:'Goes through them. They find out a moment later.'},{n:'Thunder Court',r:4,d:3,chain:1,x:'Stamps, and the sky answers. Jumps to whoever is beside them.'},{n:'Storm Crown',r:4,d:3,wrath:1,shape:'splash',s:2,x:'Every cloud answers at once.'}]},
 {id:'wyrm',n:'Rimewyrm',w:'Frozen river',hue:'ice',g:'#2fa3bd',hp:6,mv:2,S:.86,h:3.05,f:['head',[0,2.86,-.36]],halo:[2,'head',[0,2.75,-.05],1.0],moves:[{n:'Whipcrack',r:2,d:2,push:1,x:'A crack of the tail that sends them spinning.'},{n:'Glasswinter',r:4,d:2,ice:1,x:'Dives under. A wave of ice races across the stones and stands them on a spike. Frozen for a turn.'},{n:'Endless Winter',r:4,d:2,wrath:1,shape:'splash',s:2,ice:1,x:'It leans down out of the sky and breathes. Freezes.'}]},
 {id:'moth',n:'Gloamwing',w:'Eater of light',hue:'dark',g:'#cf7a24',hp:5,mv:4,fly:1,S:.92,h:2.55,f:['abd2',[0,.46,.44]],halo:[0,'head',[0,2.25,.12],.95],moves:[{n:'Dust Devil',r:3,d:2,x:'Winds them up in a whirlwind and drops them.'},{n:'Thousand Wicks',r:3,d:2,shape:'near',x:'Puts out the daylight. A thousand small flames go looking for every rival in reach.'},{n:'Mother Night',r:4,d:2,wrath:1,shape:'near',x:'One beat of the great wings. Hits every rival in reach.'}]},
 {id:'toad',n:'Bogbelly',w:'Bottomless toad',hue:'bog',g:'#4f9a35',hp:6,mv:2,S:.92,h:2.35,f:['lid',[.08,2.26,.38]],halo:[1,'lid',[0,1.75,.70],1.35],moves:[{n:'Gulp',r:2,d:2,pull:1,spit:1,x:'Swallows them, chews, and spits them at a friend.'},{n:'Belly Flop',r:2,d:3,shape:'splash',s:1,x:'Goes up. Comes down. The whole board feels it.'},{n:'The Bog God',r:4,d:4,wrath:1,shape:'splash',s:1,x:'The old one sits up, and then sits down.'}]},
 {id:'lion',n:'Solgrave',w:'Lion of the last sun',hue:'sun',g:'#d6902a',hp:6,mv:3,S:.98,h:2.75,f:['head',[0,2.5,-.7]],moves:[{n:'Sun Pounce',r:2,d:2,push:1,x:'Comes down on them like noon.'},{n:'Dawnlance',r:4,d:3,shape:'line',x:'Opens its mouth and the sunrise leaves in a straight line.'},{n:'Second Sunrise',r:4,d:3,wrath:1,shape:'splash',s:1,x:'There are briefly two suns. Then one of them falls.'}]},
 {id:'raven',n:'Morrigar',w:'Keeper of the list',hue:'doom',g:'#b3203a',hp:6,mv:3,fly:1,S:.88,h:3.2,f:['head',[0,3.0,-.1]],halo:[1,'head',[0,2.75,.22],1.0],moves:[{n:'Black Feathers',r:3,d:2,x:'Eleven of them. Each one knows where it is going.'},{n:'Reap',r:1,d:4,x:'One long red swing.'},{n:'Murder',r:4,d:4,wrath:1,shape:'splash',s:2,x:'The other meaning of the word. Then the first one.'}]},
 {id:'drake',n:'Vael',w:'The only dragon',hue:'void',g:'#6b3fd0',hp:5,mv:3,S:.98,h:2.8,f:['head',[0,2.45,-1.3]],halo:[2,'n2',[0,2.35,-1.0],1.05],moves:[{n:'Talon Dive',r:3,d:2,x:'Goes up. You will hear it before you see it.'},{n:'Void Breath',r:3,d:3,shape:'line',burn:1,x:'Fire from before there was light. Burns.'},{n:'World Eater',r:4,d:3,wrath:1,shape:'splash',s:1,x:'Opens a hole in the evening and feeds it.'}]},
 {id:'wheel',n:'Ophan',w:'Wheel of eyes',hue:'holy',g:'#c9a24a',hp:5,mv:3,fly:1,S:.82,h:3.3,f:['eye',[0,1.9,-.4]],moves:[{n:'Judgement',r:4,d:2,x:'Three spears, from quite far up.'},{n:'Halo Saw',r:3,d:2,shape:'line',x:'Sends its outer ring to them and back.'},{n:'Gate of Heaven',r:9,d:2,wrath:1,shape:'near',x:'The sky opens. Every rival on the board is seen.'}]}];
for(const K of KINDS)Object.assign(K,MOTION[K.id]);
