/* ---------- fire and smoke: rolling masses, white, then crust with fire in its cracks, then smoke that eats itself away ----------
   Billow method adapted from Small Magic, Copyright (c) 2026 Patch (@BlendiByl), MIT License (full notice in the page source). */
M.billow=mesh(m=>{const t=(1+sqrt(5))/2,V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(norm),F=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],D=3,W=new Map,vt=p=>{const n=norm(p),k=n.map(v=>round(v*4000)).join();if(!W.has(k))W.set(k,m.vert(n,n,[1,1,1]));return W.get(k)};
  for(let f=0;f<60;f+=3){const[a,b,c]=[0,1,2].map(i=>V[F[f+i]]),P_=(i,j)=>add(add(mul(a,(D-i-j)/D),b,i/D),c,j/D);for(let i=0;i<D;i++)for(let j=0;j<D-i;j++){m.i.push(vt(P_(i,j)),vt(P_(i+1,j)),vt(P_(i,j+1)));if(i+j<D-1)m.i.push(vt(P_(i+1,j)),vt(P_(i+1,j+1)),vt(P_(i,j+1)))}}});
const pile=(CAP_,STEM,SKIRT,seed)=>{const R=rng(seed),L=[];for(let i=0;i<CAP_+STEM+SKIRT;i++){const kind=i<CAP_?0:i<CAP_+STEM?1:2,b=(i+R()*.6)/(kind?SKIRT:CAP_)*6.283*(kind?1:2.4);if(!kind){const y=-.45+1.45*R(),h=sqrt(max(0,1-min(1,abs(y))**2));L.push([[cos(b)*h,y,sin(b)*h,0],[.30+.20*R(),.26*R(),R(),R()]])}else if(kind==1)L.push([[R()*2-1,0,R()*2-1,1],[.17+.09*R(),.05+.25*R(),R(),.06+.78*(i-CAP_)/STEM]]);else L.push([[cos(b),0,sin(b),2],[.13+.10*R(),.18*R(),R(),R()]])}return L};
const PILE=[1,2,3].map(s=>pile(LOW?7:9,0,0,s*77)),PILEB=[pile(LOW?12:16,4,LOW?6:8,5)];let bil=[];
const palB=c=>typeof c=='number'?c:c[2]>max(c[0],c[1])*1.05?(c[0]>c[1]*1.02?2:1):c[1]>c[0]*1.1?3:c[1]>c[0]*.72?4:0;
function billow(p,R,c=FIRE,big=false,o={}){const mine=bil.filter(b=>b.big==big),cap=big?1:LOW?3:4;if(mine.length>=cap){const old=mine.reduce((a,b)=>a.t/a.d>b.t/b.d?a:b);bil.splice(bil.indexOf(old),1)}bil.push({p:p.slice(),R,k:palB(c),big,t:.045,d:o.d||(big?2.5:.78),up:o.up??(big?R*1.15:R*.5),L:big?PILEB[0]:pick(PILE),g:ground(p[0],p[2])})}
/* ---- fire, drawn as light and soot and not as a ball. One sheet for each tongue of it, torn by the same noise ----
   iA (place, size) iB (which way it streams, how much) iC (colour, heat) iM (age, seed, soot, strength) */
const FBN=230,fbA=new Float32Array(FBN*16);let fbL=[],fbN=0;
const fireQ=(p,R,k,age=0,o={})=>{if(fbL.length>=FBN||R<.01)return;const c=o.c||VC[k]||VC[0],d=o.v||[0,1,0];fbL.push([p[0],p[1],p[2],R,d[0],d[1],d[2],o.st||0,c[0],c[1],c[2],o.h??1,age,o.s??.37,o.soot??(k==5?1:0),o.a??1])};
const packFire=()=>{const E=view.E;fbL.sort((a,b)=>hypot(b[0]-E[0],b[1]-E[1],b[2]-E[2])-hypot(a[0]-E[0],a[1]-E[1],a[2]-E[2]));fbN=fbL.length;for(let i=0;i<fbN;i++)fbA.set(fbL[i],i*16);fbL=[]};
const LOBE=Array.from({length:14},(_,i)=>{const y=1-(i+.5)/14*1.55,a=i*2.39996,r=sqrt(max(0,1-y*y));return[cos(a)*r,y,sin(a)*r,md(i*.618,1)]});
function drawFire(){for(const b of bil){const k=b.t/b.d,n=b.big?14:7,g=1-exp(-b.t*(b.big?7:15)),up=b.up*(1-exp(-b.t*(b.big?1.3:2.4)));if(k<.30)fireQ(add(b.p,[0,up*.4,0]),b.R*(.75+.9*g),b.k,k*.8,{h:1.5*(1-k*2.6),s:.11,a:1-k*3.2});
    for(let i=0;i<n;i++){const[x,y,z,s]=LOBE[i],l=.62+.55*s,a=min(1,k*(1.05+.5*s)),R=b.R*(b.big?.62:.56)*(.55+.60*g+.35*k)*(.8+.5*s),q=add(b.p,[x*b.R*l*g,y*b.R*l*g*.85+up*(.5+.8*s),z*b.R*l*g]);if(a<1)fireQ(q,R,b.k,a,{v:[x*.5,1,z*.5],st:.25,h:1.15-.25*s,s})}
    lamp(add(b.p,[0,up,0]),b.R*5+3,mul(PALC[b.k],3.4*max(0,1-k*1.8)))}}
SH.fire={attr:[['iA','vec4',1],['iB','vec4',1],['iC','vec4',1],['iM','vec4',1]],vary:[['vQ','vec4'],['vC','vec4'],['vM','vec4'],['vP','vec3']],tex:['tN'],blend:1,strip:1,vs:`
void main_(){
  vec2 q=vec2(f_(VID&1)*2.-1.,f_(VID/2)*2.-1.);
  vec3 r=normalize(U.rt.xyz);
  vec3 u=normalize(U.up.xyz);
  // the sheet is turned so that it streams the way the fire does, as seen from here
  vec2 d=vec2(dot(iB.xyz,r),dot(iB.xyz,u));
  float l=length(d);
  d=mix(vec2(0.,1.),d/max(l,.001),step(.02,l));
  float st=iB.w*min(l*1.4,1.);
  vec2 o=vec2(q.x*1.45,q.y*(1.45+st*.95)+st*.80);
  vec2 s=vec2(o.x*d.y+o.y*d.x,-o.x*d.x+o.y*d.y);
  vec3 P=iA.xyz+(r*s.x+u*s.y)*iA.w;
  vQ=vec4(o,st,iB.w);
  vC=iC;
  vM=iM;
  vP=P;
  POS=U.vp*vec4(P,1.);
}`,fs:COMMON+`
void main_(){
  vec2 q=vQ.xy;
  float st=vQ.z;
  float age=vM.x;
  float seed=vM.y;
  float t=U.cam.w;
  // the head is round, the rest of it narrows as it streams away
  float y=max(q.y,0.);
  float w=mix(1.,1.-.62*ss(.0,2.4*max(st,.001),y),step(.02,st));
  vec2 p=vec2(q.x/max(w,.2),mix(q.y,q.y/(1.+st*1.35),step(0.,q.y)));
  float r=length(p);
  vec2 fl=vec2(0.,-t*(.38+.75*st)-age*.55);
  vec4 n1=S(tN,q*.155+vec2(seed*7.3,seed*3.1)+fl*.42);
  vec4 n2=S(tN,q*.36+vec2(n1.x-.5,n1.y-.5)*.32+vec2(seed*2.7,seed*9.7)+fl);
  vec4 n3=S(tN,q*.85+vec2(n2.x-.5,n2.y-.5)*.24+fl*1.9);
  float n=n1.w*.50+n2.w*.34+n3.w*.20-.52;
  float sharp=mix(.85,1.75,ss(.0,1.,r));
  float body=1.02-r+n*sharp*(.75+.55*st);
  float eat=age*age*1.05+.12*age;
  float d=body-eat;
  float al=ss(.0,.20+.24*age,d);
  if(al<.002){ discard; }
  float heat=vC.w*(1.-ss(.05,.78,age))*(1.-vM.z);
  float n4=S(tN,q*1.9+vec2(n3.x-.5,n3.y-.5)*.30+fl*3.1).w;
  float T_=max((d*1.15+n*.95+(n4-.5)*.45+.02)*heat,0.);
  vec3 c=vC.xyz;
  float top=max(c.x,max(c.y,c.z));
  vec3 hue=c/max(top,.01);
  float lit=clamp(.5+.5*(q.y*.55+q.x*.25)+n*1.6,0.,1.);
  vec3 soot=mix(vec3(.006,.007,.009),mix(vec3(.045,.062,.072),vec3(.17,.20,.21),vM.z),lit)*(1.-.45*min(U.misc.w,1.));
  // like a thing that is really burning: the hotter, the brighter, and only the heart of it pale
  float g1=T_*T_;
  vec3 em=hue*g1*1.75+(hue*.7+vec3(.55,.46,.32))*pow(max(T_-.70,0.),2.)*1.5;
  em+=hue*hue*.35*ss(.02,.30,T_);
  float cover=mix(.72,.60,vM.z)*(1.-ss(.55,1.,age));
  float hot=ss(.10,.60,T_);
  al*=mix(cover*ss(.0,.45,d+.12),.30+.45*hot,hot)*vM.w;
  // what is close to the eye thins out
  al*=ss(.7,2.2,length(U.cam.xyz-vP));
  float vis=ss(.0,.22+.2*age,d)*vM.w*ss(.7,2.2,length(U.cam.xyz-vP));
  OUT=vec4(soot*al*(1.-hot*.8)+em*vis,al);
}`};
SH.billow={...SH.solid,tex:[],vary:[['vW','vec3'],['vN','vec3'],['vQ','vec3'],['vK','vec4'],['vG','vec4'],['vU','vec3']],vs:`
float h3(vec3 p){ vec3 q=fract(p*.3183099+.1)*17.; return fract(q.x*q.y*q.z*(q.x+q.y+q.z)); }
float n3(vec3 x){ vec3 i=floor(x); vec3 f=x-i; f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z); }
float ss(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
void main_(){
  float R=iA.w;
  float H=iM.x;
  float age=iM.y;
  float kind=iQ.w;
  float seed=iC.z;
  float forth=ss(iC.y-.12,iC.y+.34,age);
  vec3 c=iA.xyz+vec3(0.,H,0.)+vec3(iQ.x,iQ.y*.72,iQ.z)*R*.68*forth;
  vec3 way=normalize(vec3(iQ.x,0.,iQ.z)+vec3(.001,0.,0.));
  if(kind>.5&&kind<1.5){ c=iA.xyz+vec3(iQ.x*R*.15,H*iC.w*forth,iQ.z*R*.15); way=vec3(cos(seed*40.),0.,sin(seed*40.)); }
  if(kind>1.5){ c=vec3(iA.x,iM.w,iA.z)+vec3(iQ.x,0.,iQ.z)*(R*(.55+.70*iC.w)*forth+age*R*.16)+vec3(0.,R*.08+age*R*.05,0.); }
  float rad=R*iC.x*(.34+.66*forth);
  vec3 n=normalize(aP.xyz);
  vec3 ax=vec3(-way.z,0.,way.x);
  float an=-age*(.9+.6*fract(seed*5.1));
  vec3 q=n*cos(an)+cross(ax,n)*sin(an)+ax*dot(ax,n)*(1.-cos(an));
  float lump=n3(q*1.9+vec3(seed*31.))*.62+n3(q*4.1+vec3(seed*17.+4.))*.38;
  vec3 w=c+n*rad*(.70+.60*lump);
  float mine=max(age-iC.y,0.);
  float kk=1.;
  if(kind>1.5){ kk=1.6; }
  vN=n;
  vQ=q;
  vW=w;
  vK=vec4(exp(-mine*(.50+.45*fract(seed*3.3))*kk),seed,kind,mine);
  vG=vec4(lump,age,iM.z,0.);
  vU=iA.xyz+vec3(0.,H*.6,0.);
  POS=U.vp*vec4(w,1.);
}`,fs:COMMON+`
float h3(vec3 p){ vec3 q=fract(p*.3183099+.1)*17.; return fract(q.x*q.y*q.z*(q.x+q.y+q.z)); }
float n3(vec3 x){ vec3 i=floor(x); vec3 f=x-i; f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z); }
void main_(){
  float heat=vK.x;
  float seed=vK.y;
  float kind=vK.z;
  float vL_=vG.x;
  float age=vG.y;
  vec3 N=normalize(vN);
  vec3 V=normalize(U.cam.xyz-vW);
  float a=n3(vQ*1.55+vec3(seed*23.));
  float b=n3(vQ*3.2+vec3(seed*11.,age*.12,3.));
  float inner=max(dot(N,normalize(vU-vW)),0.);
  float temp=heat*.80+.75*exp(-vK.w*5.)+.5*inner*heat;
  temp-=max(vL_-.42,0.)*2.6*(1.-.72*heat);
  temp+=max(.42-vL_,0.)*1.7*heat;
  float crack=1.-ss(.015,.06,abs(a-.5));
  crack=max(crack,.7*(1.-ss(.02,.07,abs(b-.5))));
  temp+=crack*heat*.8+(b-.5)*.4*heat;
  float e=fwidth(temp)*1.2+.006;
  float lo_=1.9;
  float hi_=4.6;
  if(kind>1.5){ lo_=1.; hi_=3.; }
  float gone=ss(lo_,hi_,age+(seed-.5)*1.2);
  if(b*.55+vL_*.45<gone*1.05){ discard; }
  vec3 hotc=vec3(3.8,2.5,1.0);
  vec3 mid=vec3(1.75,.40,.015);
  vec3 low=vec3(.50,.045,.006);
  if(vG.z>.5&&vG.z<1.5){ hotc=vec3(1.5,2.5,4.6); mid=vec3(.10,.50,2.9); low=vec3(.012,.035,.36); }
  if(vG.z>1.5&&vG.z<2.5){ hotc=vec3(3.0,1.3,4.6); mid=vec3(1.05,.10,2.6); low=vec3(.12,.006,.27); }
  if(vG.z>2.5&&vG.z<3.5){ hotc=vec3(1.9,3.5,.9); mid=vec3(.24,1.45,.05); low=vec3(.012,.17,.015); }
  if(vG.z>3.5){ hotc=vec3(3.8,2.9,1.3); mid=vec3(1.8,.78,.06); low=vec3(.42,.11,.008); }
  if(vG.z>4.5){ low=vec3(.17,.17,.19); }
  float lit=ss(.50,.55,N.y*.5+vL_*.45+.12);
  vec3 sky=vec3(.050,.056,.080);
  vec3 smoke=mix(vec3(.008,.008,.012),mix(low*.25+vec3(.022,.022,.030),sky*.8+vec3(.012),gone),lit);
  if(vG.z>4.5){ smoke=vec3(.120,.122,.135)*mix(mix(.46,.76,ss(-.4,.6,N.y)),1.,lit)*.80; }
  smoke=mix(smoke,low*.9,ss(.35,.5,inner)*ss(.05,.2,heat));
  vec3 c=mix(smoke,low,ss(.20-e,.20+e,temp));
  c=mix(c,mid,ss(.38-e,.38+e,temp));
  c=mix(c,mix(mid*1.1,hotc,.26),ss(.98-e*2.,.98+e*2.,temp));
  c=mix(c,hotc,ss(1.52-e*3.,1.52+e*3.,temp));
  float rim=dot(N,V);
  float hot_=ss(.12,.34,temp);
  float moon_=max(dot(N,U.sun.xyz),0.);
  c+=(vec3(.085,.11,.17)*moon_*moon_+low*(.10+.9*max(-N.y,0.)*exp(-vK.w*1.4))*(1.-step(4.5,vG.z)))*(1.-hot_)*(.5+.9*b);
  vec4 cp_=U.vp*vec4(vW,1.);
  vec2 px_=floor(cp_.xy/cp_.w*vec2(1./U.fw.w,1./(U.fw.w*U.misc.x)));
  float ig_=fract(52.9829189*fract(dot(px_,vec2(.06711056,.00583715))));
  float thin=ss(.02,.62,rim+(b-.5)*.55)*(1.-.75*ss(.3,1.7,vK.w))*ss(.8,3.2,length(U.cam.xyz-vW));
  if(ig_*.30+b*.62+a*.22>mix(thin*.90,1.2,hot_)){ discard; }
  float m=max(c.x,max(c.y,c.z));
  vec3 d=min(c,vec3(1.));
  OUT=vec4(mix(d,vec3(1.),ss(1.6,3.4,m)*.7)+c/max(m,.01)*min(max(m-1.,0.)*.55,1.4),1.);
}`};
