/* ---------- the magic. Sixteen moves, each a small film: gather, let go, strike, and what is left afterwards ---------- */
const MINE=[.22,.70,1.55],THEIRS=[1.75,.20,.12],CX=CROWN.x,CZ=CROWN.z;
const flat=(a,b)=>{const d=[b[0]-a[0],0,b[2]-a[2]],l=hypot(d[0],d[2])||1;return[d[0]/l,0,d[2]/l]},per=d=>[-d[2],0,d[0]],fdist=(a,b)=>hypot(a[0]-b[0],a[2]-b[2]),mixv=mixV,yawOf=d=>Math.atan2(d[0],-d[2]);
let hush=0,hushT=0,pops=[];const dim=(k,l)=>{hush=max(hush,k*.45);hushT=max(hushT,T+l)};
const pop_=(p,s,k='')=>{pops.push({p:p.slice(),s,k,t:0});if(pops.length>8)pops.shift()};
const topple=(p,R)=>{for(const o of bodies)if(o.st!=1){const d=dist(o.p,p);if(d<R)wake(o,add(mul(norm(sub(o.p,p)),5*(1-d/R)+2),[0,2.5,0]))}};
const star=(p,c,R,n=11,l=.26)=>{const A=Array.from({length:n},()=>{const d=norm(add(R3(),[0,.35,0]));return[d,.6+random()*.4]});run(l,null,f=>{const u=f.t/l,e=1-pow(1-u,3);for(const[d,k]of A)str(add(p,d,R*k*e*.55),.085*(1-u)*R*.6,add(p,d,R*k*e),.01,c,1.4*(1-u*u))})};
const rose=(p,r,c,l,n=8,s=1)=>run(l,null,f=>{const u=f.t/l;sig(p,r*(.55+.45*(1-exp(-u*9))),c,s*ss(1,.45,u),0,min(1,u*3.2),f.t*2.4,n)});
const wave=(p,r,c,l=.4)=>run(l,null,f=>{const u=f.t/l;sig(p,r*(.25+.75*sqrt(u)),c,1,1,u)});
const flash=(p,r,c,l=.3)=>run(l,null,f=>lamp(p,r,mul(c,2.6*(1-f.t/l)**2)));
const disc_=(p,d,r,c,s,w,t,n=7)=>sig(p,r,c,s,0,w,t,n,qm(qyp(yawOf(d)),qa(1,0,0,-PI/2)),0);
function trail(h,w,c,k){const n=h.length;for(let i=1;i<n;i++)str(h[i-1],w*(1-(i-1)/n)*(i>1?1:.6)*k,h[i],w*(1-i/n)*k,c,k,1,(i-1)/n,i/n,.3)}
const helix=(h,w,c,t,n=3,v=17,k=1)=>{for(let s=0;s<n;s++){let o=null;for(let i=0;i<h.length;i++){const A=t*v-i*.75+s*6.283/n,z=per(norm(sub(h[max(0,i-1)],h[min(h.length-1,i+1)]))),q=w*(.4+i/h.length)*(1-i/h.length*.5),e=add(add(h[i],z,cos(A)*q),[0,1,0],sin(A)*q);if(o)str(o,.045,e,.045,c,1.1*k*(1-i/h.length),0);o=e}}};
const bolt=(a,b,Z,w,c,k,rough=.16,n=5)=>{const L=crook(a,b,Z,rough,n);for(let j=1;j<L.length;j++)str(L[j-1],w,L[j],w,c,k);return L};
const forks=(L,Z,n,w,c,k,l=3)=>{for(let i=0;i<n;i++){const s=L[2+floor(Z()*(L.length-4))],q=crook(s,add(s,norm([rs(Z),-.45+rs(Z)*.6,rs(Z)]),l*(.5+Z())),Z,.28,3);for(let j=1;j<q.length;j++){const x=w*(1-j/q.length)+.008;str(q[j-1],x,q[j],x*.8,c,k)}}};
const roots=(g,Z,n,L_,u,c,k)=>{for(let i=0;i<n;i++){let s=g,A=i*6.283/n+Z();for(let j=0;j<L_;j++){A+=rs(Z)*.8;const q=G3(s[0]+cos(A)*.62,s[2]+sin(A)*.62,.12);if(j/L_<u*5+.3)str(s,.07*(1-j/(L_+1)),q,.07*(1-(j+1)/(L_+1)),c,k);s=q}}};
const dirt=(p,n,s=1)=>{shatter(add(p,[0,.3,0]),LOW?n>>1:n,'chunk',[0,4*s,0],[.07,.26*s],[.9,.82,1.05]);for(let i=0;i<(LOW?10:18);i++){const A=i/18*6.283*(LOW?1.8:1);sp(2,add(p,[cos(A)*.8,.25,sin(A)*.8]),[cos(A)*8*s,.9,sin(A)*8*s],1.3,.8*s,2.6,-.2,[.34,.28,.32],.5)}};

/* The instant of impact. A few drawn frames in place of the picture: ink, then speed lines, then ink the other way round. */
const PAL={sun:0,holy:0,doom:4,void:2,fire:0,gold:0,dark:0,ice:1,bolt:2,moon:2,bog:3};
function impact(p,k,hue='gold'){
  {const c=HUE[hue],h=mix3(c,.6);swarm(p,1900*k,h,{v:17,l:1.3,g:11,drag:1.5,s:.026,r:.4});swarm(p,1100*k,c,{k:1,v:7,l:2.2,g:.6,drag:1.9,s:.055,r:.8});swarm(C3(p),900*k,h,{shape:1,v:15,l:1.0,g:2,drag:2.2,s:.022,r:.8})}halt(.045+.085*k);FEEL.tr=min(1,FEEL.tr+.35+.6*k);kick(-2.6*k);FEEL.fv-=3.4*k;ring(p,.35+.4*k,9+6*k,.5);buzz(k>.7?[50,25,110]:35);topple(p,2+4.5*k);view.hit={p:p.slice(),t:.55*k};FEEL.pal=PAL[hue]||0;
  if(calm||OPT.steady||k<.99||abs(T-(FEEL.qT??-9))<1.1)return;FEEL.qT=T;FEEL.q=k>.88?[[4,.06],[3,.07]]:[[4,.05]]}

/* ---------- pieces that moves are made of ---------- */
const mix3=(c,k)=>c.map(v=>mix(v,max(...c),k*.35));
const mouth=u=>add(u.p,qv(qyp(u.face),[0,u.K.h*u.K.S*.62,-.75])),crownOf=u=>add(u.p,[0,u.K.h*u.K.S+.15,0]),mid=u=>add(u.p,[0,1.0,0]);
// power drawn up out of the ground and wound in to a point
function gather_(u,T_,hue,at=crownOf,big=1){const c=HUE[hue];sfx.wind(PAL[hue]);if(big)dim(.62,T_+.25);u.glow=1;swarm(at(u),big?1500:320,c,{shape:4,l:T_*1.0,r:big?4.2:2,w:5,s:.024,k:0});if(big)swarm(C3(u.p),900,c,{shape:2,k:1,l:T_*1.2,v:2.6,r:2.6,w:2.6,s:.05});run(T_+.4,(f,dt)=>{if(f.t>T_)return;u.cast=1;const p=at(u);for(let i=0;i<(big?4:2);i++){const e=norm(R3());sp(3,add(p,e,1.7),mul(e,-4.8),.32,.12,.2,0,c)}if(big){const A=random()*6.3,R=2.2;sp(3,add(C3(u.p),[cos(A)*R,.1,sin(A)*R]),[0,3+random()*2,0],.8,.10,.4,0,c);FEEL.tr=max(FEEL.tr,.20*f.t/T_)}},
  f=>{const k=min(1,f.t/T_),o=ss(T_+.4,T_,f.t),R=big?2.5:1.5;sig(C3(u.p),R,c,o,0,min(1,k*1.2),f.t*2.2,8);if(big){sig(C3(u.p),R*1.3,c,.7*o,1,.35+.6*k);sig(C3(u.p),R*.62,c,.8*o,0,min(1,k*1.6),-f.t*3,5)}lamp(at(u),12,mul(c,3.4*k*o));if(f.t>T_)return;const p=at(u);for(let i=0;i<(big?9:4);i++){const A=i*2.4+f.t*8;let q=null;for(let j=0;j<7;j++){const z=(j/6)*(1-k*.8)*(big?2.8:1.4),x=A+j*.32,e=add(p,[cos(x)*z,sin(i*1.7+j*.25)*z*.55,sin(x)*z]);if(q)str(q,.06*(1-j/8),e,.06*(1-(j+1)/8),c,1.1*(1-j/7)*min(1,k*4));q=e}}if(k>.3&&random()<.6)glow(p,(big?1.5:.8)*k,c,.10)})}
const loose=(u,hue,at=crownOf,k=1)=>{const p=at(u),c=HUE[hue];star(p,c,2.8*k,14,.30);glow(p,2.6*k,c,.2);sparks(p,14*k|0,c,8,.035);ring(p,.3*k,8,.35);swarm(p,900*k,c,{v:10*k+3,l:.8,g:5,drag:2.6,s:.022});kick(1.1*k);FEEL.fv+=1.8*k;buzz(25);dust(u.p,3,.5)};
// something thrown that curls in to where it is going
function dart_(p,to,v,o){const h=[];let end=0;const S=o.s||20;p=p.slice();run(3,(f,dt)=>{if(end){end+=dt;if(end>.3)f.t=99;return}const e=sub(to,p),l=len(e)||1,k=min(1,f.t*2.2+.10);v=v.map((x,j)=>damp(x,e[j]/l*S,(o.turn||7)*k,dt));if(l<len(v)*dt*1.2+.35||f.t>(o.max||1.6)){end=.001;o.hit(to,v)}else p=add(p,v,dt);h.unshift(p.slice());if(h.length>(o.n||15))h.pop();o.up?.(p,v,f)},f=>o.dr(h,end?1-end/.3:1,p,v,f))}
