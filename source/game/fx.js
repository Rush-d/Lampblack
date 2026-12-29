/* =====================================================================
   SPARKS, RIBBONS, CIRCLES. Small things, made with care, and never many at once.
   ===================================================================== */
const LOW=(navigator.deviceMemory||8)<=3;let T=0;
const VC=[[.10,.62,2.5],[2.6,.46,.06],[1.05,.16,2.6],[.22,2.0,.42],[2.4,1.20,.16]],WHT=[1.8,1.9,2.0];
const NBIT=LOW?900:1400,bitA=new Float32Array(NBIT*16);let sHead=0,sNew=0;for(let i=0;i<NBIT;i++)bitA[i*16+3]=-99;
/* kinds: 0 glow 1 streak 2 star 3 bubble 4,5 smoke 6 wisp 7 shard 8-11 letters 12 ring 13 drop 14 flame 15 flare */
function bit(k,p,v,l,s,c,o){const i=sHead*16,A=bitA,g=o?.gr||0;A[i]=p[0];A[i+1]=p[1];A[i+2]=p[2];A[i+3]=T+(o?.w||0);A[i+4]=v[0];A[i+5]=v[1];A[i+6]=v[2];A[i+7]=l;A[i+8]=c[0];A[i+9]=c[1];A[i+10]=c[2];A[i+11]=s;A[i+12]=o?.dr??1.5;A[i+13]=o?.g||0;A[i+14]=k+min(.98,g*.1)+.0001;A[i+15]=random();sHead=(sHead+1)%NBIT;sNew=min(NBIT,sNew+1)}
const R3=k=>[rnd(k??1),rnd(k??1),rnd(k??1)],mixV=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)],dirR=()=>norm([rnd(1),rnd(1),rnd(1)]),many=n=>max(1,round(n*(LOW?.6:1)));
const pale=(c,k=.45)=>mixV(c,mul([1,1,1],max(...c)),k);
const sparks=(p,d,c,n,v,spr,o={})=>{for(let i=many(n);i--;)bit(1,p,add(mul(d,v*(.35+random()*.9)),R3(spr)),.18+random()*.28,(.020+random()*.022)*(o.s||1),pale(c,.3),{dr:o.dr??3,g:o.g??9})};
const bubbles=(p,n,r,c=[.3,.5,.5],v=.6)=>{for(let i=many(n);i--;)bit(3,add(p,R3(r)),[rnd(v),.3+random()*v,rnd(v)],.7+random()*1.1,.018+random()*.045,mul(c,.35),{dr:1.6,g:-1.3})};
const wisps=(p,n,r,c,v,l=.5,s=.22)=>{for(let i=many(n);i--;)bit(6,add(p,R3(r)),add(v,R3(.8)),l*(.7+random()*.6),s*(.6+random()*.8),mul(c,.55),{dr:2.2,g:-.6,gr:.9})};
const puffs=(p,n,r,c,v,l=.7,s=.3)=>{for(let i=many(n);i--;)bit(4+(random()<.5?1:0),add(p,R3(r)),[rnd(v),random()*v*.5,rnd(v)],l*(.7+random()*.6),s*(.6+random()*.7),c,{dr:2.6,g:-.25,gr:1.5})};
const letters=(p,n,c,v)=>{for(let i=many(n);i--;){const d=dirR();bit(8+(random()*4|0),add(p,d,.25),mul(d,v*(.5+random())),.45+random()*.4,.055+random()*.045,pale(c,.2),{dr:3.2,g:-.8})}};
const dust=(p,n,s=1)=>{for(let i=many(n);i--;){const a=random()*TAU,v=1.2+random()*1.8;bit(4,add(p,[cos(a)*.15,.05,sin(a)*.15]),[cos(a)*v*s,.25,sin(a)*v*s],.5+random()*.4,.16*s,[.10,.15,.15],{dr:3.5,gr:1.6})}};
/* ---------- ribbons ---------- */
const NSEG=640,RBV=NSEG*4,rbA=new Float32Array(RBV*12),RBI=(()=>{const q=new Uint16Array(NSEG*6);for(let i=0;i<NSEG;i++)q.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);return q})();let rbN=0,rbI=0,trails=[];
const trail=(c,w,life)=>{const r={P:[],w,life,c};if(trails.length>30)trails.shift();trails.push(r);return r},mark=(r,p)=>{r.P.unshift([p[0],p[1],p[2],T]);if(r.P.length>40)r.P.pop()};
function drawTrails(){rbN=rbI=0;let s=0;for(const r of trails){while(r.P.length&&T-r.P.at(-1)[3]>r.life)r.P.pop();const P=r.P,n=P.length;if(n<2)continue;let L=0,pv=null;for(let i=0;i<n-1&&s<NSEG;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n-1,i+2)],l=dist(b,c),k=min(4,max(1,Math.ceil(l/.22)));for(let j=0;j<k&&s<NSEG;j++){const out=[];for(const t of[j/k,(j+1)/k]){const q=[0,0,0,0],e=[0,0,0];for(let m=0;m<4;m++)q[m]=.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t);for(let m=0;m<3;m++)e[m]=(c[m]-a[m])*(1-t)+(d[m]-b[m])*t;out.push([q,norm(e)])}const l_=dist(out[0][0],out[1][0]);for(let h=0;h<2;h++){const[q,e]=out[h],u=clamp((T-q[3])/r.life,0,1),D=L+h*l_,w=r.w*min(1,sqrt(D/(r.w*4)+.03))*(1-.55*u);for(const sd of[1,-1]){const o=rbN++*12;rbA[o]=q[0];rbA[o+1]=q[1];rbA[o+2]=q[2];rbA[o+3]=w*sd;rbA[o+4]=e[0];rbA[o+5]=e[1];rbA[o+6]=e[2];rbA[o+7]=u;rbA[o+8]=r.c[0];rbA[o+9]=r.c[1];rbA[o+10]=r.c[2];rbA[o+11]=D+q[3]*3}}L+=l_;s++}}}rbI=s*6;trails=trails.filter(r=>r.P.length>1||T-(r.b??=T)<.25)}
/* ---------- circles: drawn in the air, or on the ground ---------- */
const ciA=new Float32Array(16*20);let ciN=0,circles=[];
const basis=n=>{n=norm(n);const u=norm(abs(n[1])>.95?cross([0,0,1],n):cross([0,1,0],n));return[u,cross(n,u)]};
function circle(p,R,n,c,k,o={}){const q={p:p.slice(),R,n,c,k,t:0,in:o.in??.16,hold:o.hold??.35,out:o.out??.28,spin:o.spin??2.4,pw:o.pw??1,at:o.at,s:random(),a:o.a??random()*6};if(circles.length>13)circles.shift();circles.push(q);return q}
const endCircle=q=>{if(q&&q.t<q.in+q.hold)q.t=q.in+q.hold};
function stepCircles(dt){for(const q of circles){q.t+=dt;q.a+=q.spin*dt*(1+2.5*exp(-q.t*7));if(q.at){const a=q.at(q);if(a){q.p=a[0];if(a[1])q.n=a[1]}}}circles=circles.filter(q=>q.t<q.in+q.hold+q.out)}
function drawCircles(){ciN=0;for(const q of circles){if(ciN>=16)break;const[u,v]=basis(q.n),go=clamp((q.t-q.in-q.hold)/q.out,0,1),dr=min(1,q.t/q.in),R=q.R*(1-.25*pow(1-dr,3));ciA.set([...q.p,R,...u,dr,...v,go,...q.c,q.k,q.a,q.pw,q.s,0],ciN++*20)}}
/* ---------- flashes and lamps ---------- */
const flA=new Float32Array(40*12);let flN=0,fls=[],lamps=[],glows=[];
const flare=(p,R,c,d=.13,kind=0,n=4)=>{if(fls.length<34)fls.push({p:p.slice(),R,c,d,t:0,kind,n,a:random()*6.3})},lamp=(p,r,c)=>{lamps.push([p,r,c])},glow=(p,r,c,d=.25)=>{glows.push({p,r,c,d,t:0})},spot=(p,R,c,u=.1,kind=2,n=4,a=0)=>{if(flN<40)flA.set([...p,R,u,a,n,kind,...c,0],flN++*12)};
function drawFlashes(){for(const f of fls)spot(f.p,f.R,f.c,f.t/f.d,f.kind,f.n,f.a);for(const l of glows){const u=1-l.t/l.d;lamp(l.p,l.r,mul(l.c,u*u))}}
/* ---------- shapes that live for a while ---------- */
let SHAPES=[],fxs=[];const shape=(k,a,b,d,c)=>{if(SHAPES.length<26)SHAPES.push({k,a,b,d,c})},live=(d,f)=>{fxs.push({t:0,d,f})};
const shockwave=(p,R,c,d=.45,h=.10)=>live(d,u=>{const e=1-(1-u)**2.4;shape(3,[p[0],p[1],p[2],R*(.15+.85*e)],[.55+.25*u,h*(1-u),u,0],[0,0,0,0],[...c,1])});
function stepFx(dt){for(const f of fls)f.t+=dt;fls=fls.filter(f=>f.t<f.d);for(const f of glows)f.t+=dt;glows=glows.filter(f=>f.t<f.d);for(const f of fxs)f.t+=dt;fxs=fxs.filter(f=>f.t<f.d);stepCircles(dt)}
function drawFx(){for(const f of fxs)f.f(f.t/f.d,f.t);drawCircles();drawTrails();drawFlashes()}
const clearFx=()=>{trails=[];circles=[];fls=[];glows=[];fxs=[];for(let i=0;i<NBIT;i++)bitA[i*16+3]=-99;sNew=NBIT};
/* ---------- things that happen a lot, each made once and made well ---------- */
const muzzle=(p,d,c,k,R=.30)=>{circle(add(p,d,.10),R,d,c,k,{in:.05,hold:.03,out:.20,spin:7,pw:1.15});flare(p,R*1.3,c,.10,0,4);sparks(p,d,c,5,8,1.6,{g:2});glow(p,5,mul(c,1.6),.18)};
const impact=(p,d,c,R=1)=>{flare(p,.85*R,c,.14,0,R>1?6:4);flare(p,.75*R,c,.24,1);sparks(p,mul(d,-1),c,9*R,6,4.5*R);bubbles(p,5*R,.12,c,1.4);wisps(p,3*R,.12,c,mul(d,-.8),.42,.24*R);glow(p,7,mul(c,2.2*R),.26)};
const breakup=(p,c,R=1)=>{for(let i=many(10*R);i--;){const d=dirR();bit(7,add(p,d,.12*R),mul(d,2+random()*4),.35+random()*.35,.035+random()*.05,pale(c,.4),{dr:2.4,g:4})}letters(p,5*R,c,2.6)};
