/* ---------- helpers ---------- */
const $=i=>document.getElementById(i),{sin,cos,abs,min,max,PI,hypot,exp,pow,floor,sqrt,random,round,sign}=Math;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},md=(x,y)=>x-y*floor(x/y);
const wrap=a=>md(a+PI,2*PI)-PI,damp=(a,b,l,dt)=>mix(b,a,exp(-l*dt)),rnd=a=>(random()*2-1)*a,pick=a=>a[floor(random()*a.length)];
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qa=(x,y,z,a)=>{const s=sin(a/2);return[x*s,y*s,z*s,cos(a/2)]},qyp=(yaw,p=0,r=0)=>qm(qm(qa(0,1,0,-yaw),qa(1,0,0,p)),qa(0,0,1,r)),qv=(q,v)=>{const c=cross(q,v),d=add(c,v,q[3]),e=cross(q,d);return add(v,e,2)},qi=q=>[-q[0],-q[1],-q[2],q[3]];
const aim=(yaw,p)=>[sin(yaw)*cos(p),sin(p),-cos(yaw)*cos(p)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SUN=norm([.46,.24,-.86]);
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- the sea floor: one height array, used by the picture and by collisions ---------- */
