/* ---------- shader pieces ---------- */
const UNI=[['vp','mat4'],['cam','vec4'],['rt','vec4'],['up','vec4'],['fw','vec4'],['sun','vec4'],['post','vec4'],['misc','vec4'],['fx','vec4'],['lv','mat4'],['hero','vec4'],['sk','vec4'],['wv','vec4'],
 ['l0','vec4'],['l1','vec4'],['l2','vec4'],['l3','vec4'],['c0','vec4'],['c1','vec4'],['c2','vec4'],['c3','vec4'],['m0','vec4'],['m1','vec4'],['m2','vec4'],['m3','vec4'],['m4','vec4'],['m5','vec4']];
// cam.w=time  post=(blur, hurt, sun u, sun v)  misc=(aspect, bake u0, bake u1, gloom)  fx=(white flash, two-tone instant, shadows on, colour split)
// sk=shock on screen (u, v, radius, strength)  wv=shock along the ground (x, z, radius, strength)
// l/c = the four strongest spell lights (position+reach, colour)   m = marks left on the ground (x, z, radius, kind+strength): 0 scorch 1 frost 2 gold
const COMMON=`
float sat(float x){ return clamp(x,0.,1.); }
float ss(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
float md(float x,float y){ return x-y*floor(x/y); }
vec3 tone(vec3 c){ return max(c,vec3(0.)); }
vec3 aces(vec3 c){ vec3 x=max(c,vec3(0.))*.92; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),vec3(0.),vec3(1.)); }
// light keeps its colour: soft at its edge, and past white at its heart so that the lens blooms
vec3 glo(vec3 c){ vec3 x=max(c,vec3(0.)); float m=max(x.x,max(x.y,x.z)); vec3 y=vec3(1.)-exp(-x*.95); return y*y*1.15+x*ss(.7,2.4,m)*1.25; }
vec3 over(vec3 c){ return vec3(0.); }
vec3 grain(vec3 c,vec3 p){ return c; }
float endOn(vec3 d){ return abs(d.x*.9658+d.z*.2592); }
// the mist: pale at both ends of the lane where the light stands, blue at the sides, black overhead
vec3 mist(vec3 d){
  float e=endOn(normalize(vec3(d.x,.0001,d.z)));
  float y=max(d.y,0.);
  vec3 c=mix(vec3(.0060,.0125,.0185),vec3(.018,.040,.054),pow(e,2.));
  c=mix(c,vec3(.0050,.0095,.0150),ss(.02,.70,y));
  c+=vec3(.040,.074,.092)*pow(e,14.)*exp(-y*y*9.);
  c+=vec3(.034,.056,.066)*pow(e,60.)*exp(-y*y*22.);
  return c*(1.-.50*min(U.misc.w,1.));
}
vec3 skyBase(vec3 d,vec3 L){ return mist(d); }
vec3 haze(vec3 c,vec3 d,float dist,float h){
  float k=mix(.0100,.0190,exp(-max(h,0.)*.22));
  float f=1.-exp(-max(dist-5.5,0.)*k);
  f=max(f,(1.-exp(-max(dist-3.,0.)*.06))*.20*exp(-max(h,0.)*1.8));
  return mix(c,mist(d),sat(f)*.95);
}
float airl(vec4 L,vec3 o,vec3 d,float D){ if(L.w<.2){ return 0.; } vec3 q=o-L.xyz; float b=dot(q,d); float s=1./sqrt(max(dot(q,q)-b*b,.05)); return s*(atan((D+b)*s)-atan(b*s))*min(L.w*.09,1.); }
vec3 lair(vec3 o,vec3 d,float D){ return (U.c0.xyz*airl(U.l0,o,d,D)+U.c1.xyz*airl(U.l1,o,d,D)+U.c2.xyz*airl(U.l2,o,d,D)+U.c3.xyz*airl(U.l3,o,d,D))*.0042; }
`;
const LIT=`
vec3 pl(vec4 L,vec3 C,vec3 P,vec3 N){ if(L.w<.2){ return vec3(0.); } vec3 v=L.xyz-P; float d=length(v); float a=sat(1.-d/max(L.w,.01)); return C*(a*a*(.25+.75*max(dot(N,v/max(d,.01)),0.))/(1.+d*d*.045))*.80; }
vec3 spellLight(vec3 P,vec3 N){ return pl(U.l0,U.c0.xyz,P,N)+pl(U.l1,U.c1.xyz,P,N)+pl(U.l2,U.c2.xyz,P,N)+pl(U.l3,U.c3.xyz,P,N); }
vec3 fires(vec3 P,vec3 N){
  vec2 w=P.xz-vec2(-15.45,-22.15);
  vec3 L=vec3(w.x*.2592-w.y*.9658,P.y-U.hero.y,w.x*.9658+w.y*.2592);
  vec3 M=vec3(N.x*.2592-N.z*.9658,N.y,N.x*.9658+N.z*.2592);
  vec3 s=vec3(sign(L.x+.0001),1.,sign(L.z+.0001));
  L=L*s;
  M=M*s;
  vec3 a=vec3(14.6,2.6,5.2)-L;
  vec3 b=vec3(5.4,2.6,15.2)-L;
  float da=dot(a,a);
  float db=dot(b,b);
  float fa=(.35+.65*max(dot(M,a)/sqrt(da+.01),0.))/(1.+da*.16)*ss(110.,20.,da);
  float fb=(.35+.65*max(dot(M,b)/sqrt(db+.01),0.))/(1.+db*.16)*ss(110.,20.,db);
  float fl=.88+.08*sin(U.cam.w*11.+s.x*3.+s.z)+.06*sin(U.cam.w*17.3+s.z*5.);
  return vec3(2.6,1.05,.36)*(fa+fb)*fl*.62;
}
vec3 dayLight(vec3 N,float sh){
  float e=N.x*.9658+N.z*.2592;
  vec3 c=vec3(.92,1.02,1.08)*max(dot(N,U.sun.xyz),0.)*sh+vec3(.150,.195,.225)*(.62+.38*N.y)+vec3(.30,.31,.28)*abs(e)*(.6+.4*max(N.y+.3,0.));
  return c*(1.-.50*min(U.misc.w,1.));
}
vec4 mk(vec4 m,vec2 q,float n){ float k=floor(m.w); float s=fract(m.w)*step(.01,m.z); float r=length(q-m.xy)/max(m.z,.01); float a=ss(1.,.35,r+(n-.5)*.75)*s; return vec4(a*step(k,.5),a*step(.5,k)*step(k,1.5),a*step(1.5,k),0.); }
vec4 marks(vec2 q,float n){ return min(mk(U.m0,q,n)+mk(U.m1,q,n)+mk(U.m2,q,n)+mk(U.m3,q,n)+mk(U.m4,q,n)+mk(U.m5,q,n),vec4(1.)); }`;
const SH={};
const SOLVS=`
float ss(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
vec3 turn(vec3 v,vec4 q){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
vec3 place(){
  vec3 p=aP.xyz;
  float k=iM.x;
  float w=aP.w;
  float t=U.cam.w;
  if(k>5.5&&k<6.5){ float g=w*w; p.x+=(iM.y+sin(t*6.+p.y*5.+iM.w)*.035)*g; p.z+=(iM.z+cos(t*5.3+p.x*6.+iM.w)*.035)*g; }
  if(k>6.5&&k<7.5){ float g=w; p.x*=1.+sin(t*iM.w+iM.y)*iM.z; p.z*=1.+sin(t*iM.w+iM.y)*iM.z; p.y*=1.-sin(t*iM.w+iM.y)*iM.z*1.2; p.x+=sin(t*7.+p.y*9.+iM.y)*.05*g; p.z+=cos(t*6.+p.y*8.+iM.y)*.05*g; }
  if(k>1.5&&k<2.5){ p+=sign(p)*(iM.yzw*.5-.5); }
  vec3 P=turn(p*iA.w,iQ)+iA.xyz;
  if(k>.5&&k<1.5){ float g=w*w*iM.z; float gust=.6+.4*sin(t*.5+iA.x*.05); P.x+=(sin(t*1.3+iA.x+P.y*.4)+.8)*g*gust; P.z+=cos(t*1.1+iA.z+P.x*.3)*g*gust*.7; vec2 o=P.xz-U.wv.xy; float d=length(o); float s=U.wv.w*ss(5.,0.,abs(d-U.wv.z))*g*7.; P.x+=o.x/max(d,.1)*s; P.z+=o.y/max(d,.1)*s; }
  return P;
}`;
const SKINVS=SOLVS.slice(0,SOLVS.indexOf('vec3 place(){'))+`
vec4 bx(float b,float r){ return SL(tK,vec2((b*3.+r+.5)/48.,(iM.x+.5)/64.),0.); }
vec4 r0;
vec4 r1;
vec4 r2;
void bones_(){
  float c=aP.w;
  float wt=floor(c/256.);
  c-=wt*256.;
  float b1=floor(c/16.);
  float b0=c-b1*16.;
  wt/=63.;
  r0=mix(bx(b1,0.),bx(b0,0.),wt);
  r1=mix(bx(b1,1.),bx(b0,1.),wt);
  r2=mix(bx(b1,2.),bx(b0,2.),wt);
}
vec3 bend(vec3 p,float w0){ vec4 v=vec4(p,w0); return vec3(dot(r0,v),dot(r1,v),dot(r2,v)); }
`;
SH.spray={attr:[['iP','vec4',1],['iV','vec4',1],['iK','vec4',1],['iC','vec4',1]],vary:[['vQ','vec2'],['vR','vec4'],['vC','vec4'],['vP','vec3']],tex:['tN'],blend:1,strip:1,
vs:`void main_(){
  float age=U.cam.w-iP.w;
  float u=age/max(iV.w,.01);
  vec2 q=vec2(f_(VID&1)*2.-1.,f_(VID/2)*2.-1.);
  float kind=floor(iK.y);
  float seed=fract(iK.y);
  float dr=max(iK.z,.01);
  float ed=exp(-dr*age);
  float td=(1.-ed)/dr;
  vec3 c=iP.xyz+iV.xyz*td-vec3(0.,1.,0.)*iK.w*(age-td)/dr;
  vec3 vel=iV.xyz*ed-vec3(0.,1.,0.)*iK.w*td;
  float curl=step(1.5,kind)*step(kind,3.5);
  c+=vec3(sin(age*2.6+seed*40.),sin(age*2.1+seed*70.)*.6,cos(age*2.3+seed*50.))*.16*curl*min(age,1.5);
  float grow=mix(1.,.35+1.25*sqrt(clamp(u,0.,1.)),step(1.5,kind)*step(kind,2.5));
  float far=length(c-U.cam.xyz);
  // nothing in the air may cover more than a fair part of the view
  float sz=min(iK.x*grow,far*.34)*(1.-step(.5,kind)*step(kind,1.5)*u*.6);
  vec3 r=normalize(U.rt.xyz);
  vec3 up=normalize(U.up.xyz);
  vec2 sv=vec2(dot(vel,r),dot(vel,up));
  float sl=length(sv);
  float spk=step(.5,kind)*step(kind,1.5);
  float an=seed*6.283+age*(seed-.5)*(2.+step(3.5,kind)*step(kind,4.5)*14.);
  vec2 dir=mix(vec2(cos(an),sin(an)),sv/max(sl,.001),spk*step(.05,sl));
  dir=mix(dir,vec2(1.,0.),step(kind,.5)+step(4.5,kind));
  float ln=1.+spk*min(sl*.10*iC.w,9.);
  float flat_=mix(1.,abs(cos(age*(5.+seed*7.)+seed*9.))*.9+.1,step(3.5,kind)*step(kind,4.5));
  vec2 o=dir*q.x*ln+vec2(-dir.y,dir.x)*q.y*flat_;
  vP=c+(r*o.x+up*o.y)*sz;
  vQ=q;
  vR=vec4(u,seed,kind,clamp((far-.5)*.7,0.,1.));
  vC=iC;
  POS=U.vp*vec4(vP,1.);
  if(u>=1.||u<0.){ POS=vec4(2.,2.,2.,1.); }
}`,
fs:COMMON+LIT+`
void main_(){
  float r=dot(vQ,vQ);
  float u=vR.x;
  float k=vR.z;
  float sd=vR.y;
  vec4 n=S(tN,vQ*vec2(.16,.13)+vec2(sd*7.3,sd*3.1-u*.32));
  vec4 m=S(tN,vQ*.36+vec2(sd*2.3,sd*9.1-u*.18));
  vec3 col=vec3(0.);
  float al=0.;
  // 0 flame: a tongue that narrows upward, eaten from its rim, hot in the middle
  float y=vQ.y*.5+.5;
  float w=abs(vQ.x+(n.w-.5)*1.1*y)/max(.62*(1.-y*.85),.05);
  float fl=sat(1.15-w-(m.w*.5+n.z*.5)*(.35+u*1.5)-y*.25)*ss(0.,.16,y);
  vec3 hot=mix(vC.xyz*.9,vC.xyz*1.7+vec3(.62,.50,.34),ss(.30,.80,fl));
  float f0=step(k,.5);
  col+=hot*ss(.02,.16,fl)*(1.-u*u)*f0*1.5;
  al+=ss(.05,.35,fl)*.35*f0*(1.-u);
  // 1 spark: a white-hot line inside its own colour
  float f1=step(.5,k)*step(k,1.5);
  float ln=ss(1.,.0,abs(vQ.y))*ss(1.,.35,abs(vQ.x));
  col+=(vC.xyz*ln*ln*1.8+vec3(2.6)*pow(ln,7.))*(1.-u)*f1;
  // 2 smoke: ragged, lit by the low sun and by whatever spell is near
  float f2=step(1.5,k)*step(k,2.5);
  float bd=sat(1.-r);
  float kk=n.w*.6+m.w*.4;
  float sm=ss(.30+u*.30,.80+u*.20,kk*.8+bd*.5)*sat(bd*1.8)*ss(1.,.45,u)*ss(0.,.08,u);
  vec3 lit=vC.xyz*(vec3(.12,.16,.26)*(.3+.8*sat(vQ.y*.4+.5+(kk-.5)))+vec3(.03,.035,.055)+spellLight(vP,vec3(0.,1.,0.))*1.1);
  col+=lit*f2;
  al+=sm*vC.w*f2;
  // 3 mote: a four-pointed star that twinkles
  float f3=step(2.5,k)*step(k,3.5);
  float st=exp(-r*14.)*1.5+.22*exp(-r*4.)*ss(1.,.6,r);
  col+=(vC.xyz*st*1.6+vec3(2.)*exp(-r*40.))*(1.-u)*ss(0.,.12,u)*(.65+.35*sin(U.cam.w*13.+sd*60.))*f3;
  // 4 flake: ash, petal, shard
  float f4=step(3.5,k)*step(k,4.5);
  float pk=ss(1.,.75,abs(vQ.x)+abs(vQ.y)*1.15);
  col+=vC.xyz*(vec3(.9,.45,.25)+vec3(.2,.2,.4)+spellLight(vP,vec3(0.,1.,0.)))*f4;
  al+=pk*ss(1.,.7,u)*f4;
  // 5 glow: light with no edge
  float f5=step(4.5,k)*step(k,5.5);
  col+=vC.xyz*pow(sat(1.-sqrt(r)),2.4)*(1.-u)*(1.-u)*vC.w*f5;
  // 6 droplet of ink
  float f6=step(5.5,k);
  float ik=ss(1.,.7,r+(n.w-.5)*.9+u*.7);
  col+=vec3(.10,.06,.26)*ss(.35,.9,r)*f6;
  al+=ik*f6;
  float mat=sat(f2+f4+f6);
  OUT=vec4(mix(glo(col),tone(col)*sat(al),mat)*vR.w,sat(al)*vR.w);
}`};

SH.strand={attr:[['iA','vec4',1],['iB','vec4',1],['iC','vec4',1],['iM','vec4',1]],vary:[['vQ','vec4'],['vC','vec4'],['vP','vec3']],tex:['tN'],blend:1,strip:1,
vs:`void main_(){
  float e=f_(VID/2);
  float s=f_(VID&1)*2.-1.;
  vec3 ax=iB.xyz-iA.xyz;
  vec3 P=mix(iA.xyz,iB.xyz,e);
  vec3 v=normalize(P-U.cam.xyz);
  vec3 n=cross(ax,v);
  n=n/max(length(n),.0001);
  float d=length(P-U.cam.xyz);
  float w=max(mix(iA.w,iB.w,e),d*.0016*step(iM.x,.5)*min(1.,length(U.up.xyz)*1.9));
  P+=n*s*w+ax*(e-.5)*.05;
  vP=P;
  vQ=vec4(s,mix(iM.y,iM.z,e),iM.x,iM.w);
  vC=iC;
  POS=U.vp*vec4(P,1.);
}`,
fs:COMMON+LIT+`
void main_(){
  float a=abs(vQ.x);
  vec4 n=S(tN,vec2(vQ.y*.9+vQ.w,vQ.x*.10+vQ.w*3.));
  vec4 m=S(tN,vec2(vQ.y*2.3-U.cam.w*1.6,vQ.x*.22+vQ.w));
  vec3 col=vec3(0.);
  float al=0.;
  float k=vQ.z;
  float f0=step(k,.5); // lightning
  col+=(vec3(5.)*ss(.30,.08,a)+vC.xyz*(ss(.55,.1,a)*1.5+pow(sat(1.-a),2.5)*.85))*vC.w*f0;
  float f1=step(.5,k)*step(k,1.5); // flame ribbon: u runs 0 at its head to 1 at its tail
  float b=sat(1.1-a*1.15-(n.w*.6+m.w*.4)*(.35+vQ.y*1.15)-vQ.y*.35);
  col+=mix(vC.xyz,vC.xyz*1.7+vec3(.70,.58,.42),ss(.35,.85,b))*ss(.02,.20,b)*1.7*vC.w*f1;
  al+=ss(.05,.4,b)*.3*vC.w*f1;
  float f2=step(1.5,k)*step(k,2.5); // cloth
  col+=vC.xyz*(vec3(1.0,.52,.28)*(1.-.8*U.misc.w)*(.75+.35*vQ.x)+vec3(.16,.17,.36)+spellLight(vP,vec3(0.,1.,0.)))*(.75+.4*n.w)*f2;
  al+=f2;
  float f5=step(3.5,k); // a shaft of sun with dust turning in it
  vec4 du=S(tN,vec2(vQ.y*.55-U.cam.w*.012+vQ.w,vQ.x*.16+vQ.w*2.+U.cam.w*.006));
  col+=vC.xyz*pow(sat(1.-a*a),2.)*(.35+1.1*du.w*du.w+.3*n.w)*ss(0.,.10,vQ.y)*ss(1.,.35,vQ.y)*vC.w*f5;
  float f3=step(2.5,k)*step(k,3.5); // thread of light with beads running along it
  col+=vC.xyz*(pow(sat(1.-a),3.)*1.2+ss(.5,.0,a)*ss(.55,.9,sin(vQ.y*18.-U.cam.w*14.)*.5+.5)*2.)*vC.w*f3;
  OUT=vec4(mix(glo(col),tone(col),f2),sat(al));
}`};

SH.comet={attr:[['iA','vec4',1],['iB','vec4',1],['iD','vec4',1],['iE','vec4',1],['iC','vec4',1]],vary:[['vQ','vec4'],['vC','vec4']],tex:['tN'],blend:1,strip:1,
vs:`void main_(){
  float e=f_(VID/2);
  float s=f_(VID&1)*2.-1.;
  vec3 P=mix(iA.xyz,iB.xyz,e);
  vec3 D=mix(iD.xyz,iE.xyz,e);
  vec3 v=normalize(P-U.cam.xyz);
  vec3 n=cross(D,v);
  float ln=length(n);
  n=n/max(ln,.05);
  float w=mix(iA.w,iB.w,e);
  P+=n*s*w;
  vQ=vec4(s,mix(iD.w,iE.w,e),w,iC.w);
  vC=iC;
  POS=U.vp*vec4(P,1.);
}`,
fs:COMMON+`
void main_(){
  float x=abs(vQ.x)/max(1.-.72*vQ.y,.06);
  float u=vQ.y;
  float t=U.cam.w;
  float sd=vQ.w*7.3;
  vec4 a=S(tN,vec2(u*.34-t*.95+sd,vQ.x*.19+sd));
  vec4 b=S(tN,vec2(u*.80-t*2.1+sd*1.7,vQ.x*.52-sd));
  float n=a.w*.62+b.w*.38;
  float px=max(fwidth(vQ.x),.02);
  float eat=(n-.42)*(.30+u*1.35)+u*u*.40;
  float d=1.-x-max(eat,0.);
  float rim=ss(0.,px*1.6+.02,d);
  float body=ss(.0,px*2.+.06,d-.20-u*.10);
  float core=ss(.0,px*2.+.10,d-.62-u*.40);
  vec3 c=vC.xyz;
  vec3 deep=c*.045;
  float lip=ss(.0,.10,d)*ss(.30,.12,d);
  vec3 lite=mix(c,vec3(max(c.x,max(c.y,c.z))),.16)*1.35;
  vec3 col=mix(deep+c*lip*.9,mix(c*.95,lite,ss(.45,.95,d)),body);
  col=mix(col,vec3(2.6,2.7,2.8),core);
  float al=rim*(1.-ss(.42,1.,u))*ss(0.,.035,u+.01);
  OUT=vec4(glo(col)*al*mix(.55,1.,body),al*mix(.10,.72,body));
}`};
SH.beam={attr:[['iA','vec4',1],['iB','vec4',1],['iC','vec4',1],['iM','vec4',1]],vary:[['vQ','vec4'],['vC','vec4'],['vM','vec4']],tex:['tN'],blend:1,strip:1,
vs:`void main_(){
  float e=f_(VID/2);
  float s=f_(VID&1)*2.-1.;
  float flat_=step(1.5,iM.y);
  vec3 ax=iB.xyz-iA.xyz;
  vec3 P=mix(iA.xyz,iB.xyz,e);
  vec3 v=normalize(P-U.cam.xyz);
  vec3 n=cross(normalize(ax),v);
  n=n/max(length(n),.02);
  n=mix(n,normalize(cross(ax,vec3(0.,1.,0.))+vec3(1e-4,0.,0.)),flat_);
  P+=n*s*iA.w*2.;
  vQ=vec4(s*2.,e*iM.x,e,iB.w);
  vC=iC;
  vM=iM;
  POS=U.vp*vec4(P,1.);
}`,
fs:COMMON+`
void main_(){
  float t=U.cam.w;
  float x=vQ.x;
  float m=vQ.y;
  float pw=vQ.w;
  vec3 c=vC.xyz;
  float left=vM.x-m;
  vec4 a=S(tN,vec2(m*.030-t*1.5+vC.w,x*.17+vC.w));
  vec4 b=S(tN,vec2(m*.075-t*3.6,x*.34-vC.w));
  vec4 g=S(tN,vec2(m*.10-t*.7,vC.w+floor(t*17.)*.137));
  float mouth=ss(0.,1.5,m);
  float knot=fract(m*.30-t*2.6);
  knot=ss(.0,.07,knot)*ss(.50,.07,knot);
  float w=(.30+.16*mouth)*(1.+.26*knot+.07*sin(t*52.-m*2.3)+.55*ss(1.1,.0,left)+.9*exp(-vM.z*13.))*pw;
  float wob=((a.x-.5)*.30+.06*sin(m*1.1-t*19.))*mouth;
  float r=abs(x+wob)/max(w,.01);
  float grow=.34+.66*ss(.0,1.6,m);
  float rr=r/grow;
  float heart=ss(.30,.16,rr+(b.w-.5)*.16);
  float hot=ss(.62,.26,rr+(b.w-.5)*.42);
  float flesh_=ss(1.05,.60,rr+(a.w-.5)*.75+(b.w-.5)*.30);
  float skin=ss(1.34,1.10,rr+(a.w-.5)*.95+(b.w-.5)*.45);
  float strk=ss(.50,.72,S(tN,vec2(m*.052-t*5.2,x*.62+vC.w)).w);
  float q=m*1.45-t*26.;
  float R0=.42*grow*(.7+.3*pw);
  float w1=ss(.045,.0,abs(x-sin(q)*R0-(a.x-.5)*.20))*(.45+.55*cos(q));
  float w2=ss(.045,.0,abs(x-sin(q+3.14)*R0-(a.y-.5)*.20))*(.45+.55*cos(q+3.14));
  float bolt=ss(.030,.0,abs(x-(g.x-.5)*2.6*mouth))*step(.62,fract(sin(floor(t*17.)*12.99+vC.w)*437.5));
  float halo=exp(-rr*rr*.55)*ss(2.,1.1,abs(x));
  vec3 col=c*.015*skin;
  col=mix(col,c*(.62+.75*strk),flesh_);
  col=mix(col,c*1.7+vec3(.35),hot);
  col=mix(col,vec3(3.1,3.1,3.),heart);
  col+=(c*1.2+vec3(.5))*max(w1,w2)*(1.-heart)*1.3;
  col+=(c*.9+vec3(.3))*knot*hot;
  col+=(c*1.3+vec3(.8))*bolt*(1.-heart);
  col+=c*halo*.30;
  float al=sat(max(skin*.55,flesh_*.95)+heart+bolt*.3);
  float sight=step(.5,vM.y)*step(vM.y,1.5);
  float ln=ss(.60,.0,abs(x));
  float dash=.35+.65*step(.45,fract(m*1.1-t*3.2));
  col=mix(col,c*1.4*ln*dash,sight);
  al=mix(al,ln*dash*.5,sight);
  float pool=step(1.5,vM.y);
  float ends=ss(0.,1.2,m)*ss(0.,1.2,left);
  float wet=exp(-x*x*1.7)*ss(2.,1.3,abs(x))*ends;
  col=mix(col,c*wet*(.42+.55*knot+.5*ss(.45,.75,a.w)),pool);
  al=mix(al,0.,pool);
  float fade=pw*mix(1.,.75,sight)*mix(ss(-.02,.42-.20*min(r,2.),left),1.,step(.5,vM.y));
  OUT=vec4(glo(col)*fade,al*fade);
}`};
SH.pane={attr:[['iA','vec4',1],['iB','vec4',1],['iC','vec4',1],['iM','vec4',1]],vary:[['vQ','vec2'],['vB','vec4'],['vC','vec4'],['vM','vec4']],tex:['tN'],blend:1,strip:1,
vs:`void main_(){
  vec2 q=vec2(f_(VID&1)*2.-1.,f_(VID/2)*2.-1.);
  vQ=q;
  vB=iB;
  vC=iC;
  vM=iM;
  POS=U.vp*vec4(iA.xyz+(iB.xyz*q.x+vec3(0.,1.,0.)*q.y*.82)*iA.w,1.);
}`,
fs:COMMON+`
void main_(){
  float t=U.cam.w;
  float r=length(vQ);
  float a=atan2(vQ.y,vQ.x);
  float born=ss(0.,.16,vB.w);
  vec4 n=S(tN,vQ*.20+vec2(t*.012,-t*.018));
  vec4 k=S(tN,vQ*.46+vec2(n.x-.5,n.y-.5)*.30);
  float edge=ss(1.,.975,r/born);
  float rim=edge*ss(.90,.995,r/born);
  float web=ss(.045,.0,abs(k.w-.5))*.55+ss(.02,.0,abs(k.w-.5));
  float slow=ss(.93,1.,sin((r+(n.w-.5)*.10)*26.-t*1.1)*.5+.5);
  float d=length(vQ-vM.xy);
  float hit=ss(.05,.0,abs(d-vM.z*1.1))*ss(.9,.0,vM.z);
  vec3 c=vC.xyz;
  vec3 col=c*(.10+.45*web*ss(.1,1.,r)+.35*slow)+c*1.7*rim+(c+vec3(1.))*hit*1.4;
  col+=vec3(1.4)*rim*ss(.6,1.,sin(a*3.+t*1.6)*.5+.5)*.6;
  float al=(.10+.10*web+rim*.5+hit*.5)*edge;
  OUT=vec4(glo(col)*edge*vC.w,al*vC.w);
}`};
SH.flash={attr:[['iA','vec4',1],['iB','vec4',1],['iC','vec4',1]],vary:[['vQ','vec2'],['vB','vec4'],['vC','vec4']],tex:['tN'],blend:1,strip:1,
vs:`void main_(){
  vec2 q=vec2(f_(VID&1)*2.-1.,f_(VID/2)*2.-1.);
  vec3 r=normalize(U.rt.xyz);
  vec3 u=normalize(U.up.xyz);
  float c=cos(iB.y);
  float s=sin(iB.y);
  vec2 o=vec2(q.x*c-q.y*s,q.x*s+q.y*c);
  vec3 f=normalize(U.cam.xyz-iA.xyz);
  vQ=q;
  vB=iB;
  vC=iC;
  POS=U.vp*vec4(iA.xyz+f*.25+(r*o.x+u*o.y)*iA.w,1.);
}`,
fs:COMMON+`
void main_(){
  float r=length(vQ);
  float a=atan2(vQ.y,vQ.x);
  float t=vB.x;
  float N=vB.z;
  vec3 c=vC.xyz;
  float k0=step(vB.w,.5);
  float cells=N*3.+5.;
  float qa_=(a*.1591549+.5)*cells;
  float id=floor(qa_);
  float r1=S(tN,vec2(id*.137+vC.w*3.1,vC.w*7.7)).z;
  float r2=S(tN,vec2(id*.211+vC.w*5.3,vC.w*2.9+.4)).x;
  float sz=mix(.45,1.,ss(0.,.18,t))*(1.-t*t*t);
  float len_=(.16+1.15*ss(.38,.70,r1))*sz;
  float off=abs(fract(qa_)-.5-(r2-.5)*.4);
  float need=ss(.02,.12,t)*.35*r;
  float st=ss(.0,.06,(.46*(1.-r/max(len_,.01)))-off)*step(need,r+.001);
  float st2=ss(.0,.05,(.27*(1.-r/max(len_*.80,.01)))-off);
  float hub=ss(.17*sz,.08*sz,r);
  st=max(st,hub);
  st2=max(st2,hub);
  float tw=1.-t;
  vec2 os=vec2(vQ.x*cos(vB.y)-vQ.y*sin(vB.y),vQ.x*sin(vB.y)+vQ.y*cos(vB.y));
  float core=exp(-r*r*110.)*tw;
  float halo=exp(-r*4.4)*ss(1.,.35,r)*tw*tw;
  float rayn=S(tN,vec2(a*.955+vC.w*3.1,vC.w*7.7+t*.25)).w*.6+S(tN,vec2(a*2.865-vC.w,vC.w*3.3)).w*.4;
  float raye=pow(rayn,6.)*17.*exp(-r*(4.6+3.*t))*ss(1.,.55,r)*tw;
  float stk=exp(-abs(os.y)*70.)*exp(-abs(os.x)*4.2)*ss(1.,.7,r)*tw;
  vec3 col=(c*(halo*1.15+raye*1.25+stk*.8)+(c*.5+vec3(1.1))*core*2.3)*k0;
  float al=core*.35*k0;
  float k2=step(1.5,vB.w);
  float k1=(1.-k0)*(1.-k2);
  float e=1.-(1.-t)*(1.-t)*(1.-t);
  float n=S(tN,vec2(a*.477+vC.w,t*.3+vC.w)).w;
  float R=.34+.60*e;
  float th=.075*(1.-t)+.004;
  float rg=ss(.018,-.004,abs(r-R+th*.4)-th*.5);
  float ri=ss(.018,-.004,abs(r-R+th*.2)-th*.18);
  col+=(c*1.1*rg+vec3(1.8)*ri)*k1*(1.-t*t);
  al+=rg*.75*k1*(1.-t*t);
  // a small sun: rays that boil outward from a hard edge
  float k3=step(2.5,vB.w);
  k2=k2*(1.-k3);
  float rn=S(tN,vec2(a*.955+t*.7,r*.35-U.cam.w*.9+vC.w)).w*.6+S(tN,vec2(a*1.91-t,r*.8-U.cam.w*1.7)).w*.4;
  float ray=exp(-r*(2.2+rn*2.6))*ss(1.,.45,r);
  float ray2=exp(-r*r*(46.+rn*40.));
  col+=(c*.60*ray+(c*.7+vec3(.7))*ray2*1.4)*k3;
  al+=ray2*.35*k3;
  // the ring that closes on you: thin, and white when the moment has come
  float jag=(S(tN,vec2(a*.955+U.cam.w*.4,U.cam.w*.7)).w-.5)*.05;
  float tr=ss(t*.8+.022,t*.8,abs(r-.88+jag));
  float ti=ss(t*.45+.02,t*.45,abs(r-.88));
  float dk=ss(t+.07,t+.01,abs(r-.88+jag));
  col+=(c*1.15*tr+vec3(2.0)*ti*vB.y)*k2;
  al+=max(dk*.55,tr)*k2;
  OUT=vec4(glo(col),sat(al));
}`};

SH.blast={attr:[['iA','vec4',1],['iB','vec4',1],['iC','vec4',1]],vary:[['vP','vec3'],['vA','vec4'],['vB','vec4'],['vC','vec4']],tex:['tN'],blend:1,strip:1,
vs:`void main_(){
  vec2 q=vec2(f_(VID&1)*2.-1.,f_(VID/2)*2.-1.);
  vec3 f=normalize(iA.xyz-U.cam.xyz);
  float d=length(iA.xyz-U.cam.xyz);
  float R=iA.w*1.25;
  vec3 c=iA.xyz-f*min(R*.75,max(d-.6,0.));
  vP=c+(normalize(U.rt.xyz)*q.x+normalize(U.up.xyz)*q.y)*R*1.12;
  vA=iA;
  vB=iB;
  vC=iC;
  POS=U.vp*vec4(vP,1.);
}`,
fs:COMMON+`
float nz(vec3 p){ return SL(tN,p.xy*.23+p.z*.071,0.).w*.5+SL(tN,p.zy*.23+vec2(.37,.11)+p.x*.063,0.).w*.5; }
void main_(){
  float age=vB.x;
  float sd=vB.y;
  vec3 ro=(U.cam.xyz-vA.xyz)/vA.w;
  vec3 rd=normalize(vP-U.cam.xyz);
  float b=dot(ro,rd);
  float q=b*b-dot(ro,ro)+1.56;
  vec3 acc=vec3(0.);
  float tr=1.;
  if(q>0.){
    float h=sqrt(q);
    float t0=max(-b-h,.02);
    float dt=(-b+h-t0)/17.;
    float t=t0+dt*(.40+.2*fract(sin(dot(vP.xy+vP.z,vec2(127.1,311.7)))*43758.5));
    for(int i=0;i<17;i++){
      vec3 p=ro+rd*t;
      float r=length(p*vec3(1.,1.+.35*age,1.));
      vec3 sp=p*2.3+vec3(sd*9.,-age*2.6-sd,sd*5.);
      float n=nz(sp)*.62+nz(sp*2.7+3.)*.38;
      float de=sat((.80-r+(n-.5)*(1.0+.9*age))*5.-age*age*2.4);
      if(de>.01){
        float heat=(1.05-r)*1.15+(n-.45)*1.5-age*1.55+.25;
        float st=ss(.02,.12,heat)*.28+ss(.22,.32,heat)*.30+ss(.44,.56,heat)*.42;
        vec3 fire=mix(vC.xyz*.55,vC.xyz*2.2,st)*step(.02,heat);
        fire=mix(fire,vC.xyz*1.9+vec3(.75,.62,.30),ss(.70,1.15,heat));
        vec3 smoke=vB.www*vec3(.055,.050,.075)*(1.+1.6*sat(p.y))+vC.xyz*.05*(1.-age);
        vec3 c=mix(smoke,fire,ss(-.02,.12,heat));
        float ab=1.-exp(-de*dt*7.5);
        acc+=c*ab*tr;
        tr*=1.-ab;
      }
      if(tr<.03){ break; }
      t+=dt;
    }
  }
  float a=(1.-tr);
  float glow=1.-ss(.55,1.,age);
  OUT=vec4(acc*1.6*vC.w,a*vC.w*mix(.92,.55,glow*(1.-age)));
}`};

SH.ward={attr:[['aP','vec4',0],['iA','vec4',1],['iC','vec4',1],['iM','vec4',1]],vary:[['vP','vec3'],['vN','vec3'],['vC','vec4'],['vM','vec4']],tex:['tN'],blend:1,
vs:`void main_(){ vP=iA.xyz+aP.xyz*iA.w; vN=aP.xyz; vC=iC; vM=iM; POS=U.vp*vec4(vP,1.); }`,
fs:COMMON+`
void main_(){
  // a shield in the shape of one: flat across the top, pointed below, bent round whoever is behind it
  vec3 N=normalize(vN);
  vec3 h=normalize(vec3(vM.x,.0001,vM.z));
  vec3 sd_=vec3(h.z,0.,-h.x);
  float f=dot(N,h);
  if(f<.05){ discard; }
  float x=dot(N,sd_);
  float y=N.y;
  float t=U.cam.w;
  float top=.70+.07*ss(.0,.5,abs(x));
  float w=.56*sqrt(max(0.,ss(-1.02,.05,y)));
  float d=min(top-y,(w-abs(x))*1.1);
  float px=max(fwidth(d),.004);
  float in_=ss(-px,px,d);
  if(in_<.01){ discard; }
  vec4 n=S(tN,vec2(x*.34+.2,y*.30-t*.10));
  vec4 k=S(tN,vec2(x*.9+n.x*.2,y*.9-t*.22));
  float now=step(.999,vC.w);
  float rim=ss(.035+px,.008,d);
  float in2=ss(.012+px,.0,abs(d-.085));
  float ridge=ss(.012+px,.0,abs(x))*ss(-.9,-.3,y);
  float veil=.10+.30*ss(.46,.72,n.w*.6+k.w*.4)+.35*ss(.30,.0,d);
  float q=length(vec2(x,y+.05));
  float rip=ss(.10,.0,abs(q-(1.-vM.w)*1.3))*vM.w;
  vec3 c=vC.xyz;
  float top_=max(c.x,max(c.y,c.z));
  vec3 col=c*veil+(c*1.8+vec3(top_*.35))*rim+c*1.1*in2+c*.9*ridge+(c+vec3(1.4))*rip*1.4;
  float al=(.10+.16*veil+.55*rim)*in_;
  OUT=vec4(glo(col)*in_,al*(1.-.4*now));
}`};
SH.swarm={attr:[['iA','vec4',1],['iB','vec4',1],['iK','vec4',1],['iC','vec4',1],['iM','vec4',1]],vary:[['vQ','vec4'],['vC','vec3']],tex:['tN'],blend:1,
vs:COMMON+`
float hh(float n){ return fract(sin(n)*43758.5453); }
void main_(){
  int id=VID/4;
  int cr=VID-id*4;
  float fi=f_(id);
  float sd=fract(iA.w*7.31+iA.x*3.7+iA.z*1.9)*97.;
  float a=hh(fi*1.137+sd);
  float b=hh(fi*2.711+sd+3.1);
  float c=hh(fi*3.917+sd+7.7);
  float e=hh(fi*5.231+sd+1.3);
  float shp=iM.z;
  float s2=step(1.5,shp)*step(shp,2.5);
  float s3=step(2.5,shp)*step(shp,3.5);
  float s4=step(3.5,shp);
  float s1=step(.5,shp)*step(shp,1.5);
  float s0=step(shp,.5);
  float life=iB.w*(.45+.55*e);
  float age=U.cam.w-iA.w-(s2+s3*.35+s4)*a*iB.w*.55;
  float u=age/life;
  float an=b*6.28318;
  float z=c*2.-1.;
  float q=sqrt(max(1.-z*z,0.));
  vec3 dir=vec3(cos(an)*q,z,sin(an)*q);
  float dr=max(iK.z,.01);
  float ed=exp(-dr*max(age,0.));
  float td=(1.-ed)/dr;
  float sp=iM.x*(.18+.82*a*a+.25*e);
  vec3 v0=dir*sp*s0+iB.xyz*(s0+s1);
  v0+=vec3(cos(an),.10+.22*c*c,sin(an))*sp*s1;
  v0+=(vec3(dir.x,abs(dir.y)*1.6,dir.z)*sp)*s3;
  vec3 p=iA.xyz+dir*iM.y*sqrt(a)*(s0+s1*.4)+iB.xyz*a*s3+dir*iM.y*s3;
  p+=v0*td-vec3(0.,1.,0.)*iK.w*(max(age,0.)-td)/dr;
  vec3 vel=v0*ed-vec3(0.,1.,0.)*iK.w*td;
  // a whirl climbs and tightens; what is drawn in falls to the middle on a curl
  float w=an+iM.w*age+u*2.;
  float rr=iM.y*(1.-.55*sat(u))*(.55+.45*c);
  vec3 p2=iA.xyz+vec3(cos(w)*rr,iM.x*age*(.5+.5*e),sin(w)*rr);
  float ii=pow(1.-sat(u),1.6);
  float w4=an+iM.w*sat(u)*sat(u);
  vec3 p4=iA.xyz+vec3(cos(w4)*q,z*.7,sin(w4)*q)*iM.y*ii;
  p=p*(s0+s1+s3)+p2*s2+p4*s4;
  vel=vel*(s0+s1+s3)+vec3(-sin(w)*rr*iM.w,iM.x,cos(w)*rr*iM.w)*s2+(iA.xyz-p4)*2.2*s4;
  p+=vec3(sin(age*3.1+c*40.),sin(age*2.3+a*50.),cos(age*2.7+b*60.))*.10*min(max(age,0.),1.)*iC.w;
  // sparks bounce once or twice on the stones
  float g=U.hero.y+.06;
  float un=max(g-p.y,0.);
  p.y=mix(p.y,g+abs(sin(un*1.4))*.35*exp(-un*.5),step(.001,un)*(1.-s4));
  float d=length(p-U.cam.xyz);
  float px=d*length(U.up.xyz)*2./max(U.misc.x*900.,500.);
  float size=iK.x*mix(1.,1.5,step(.02,U.hero.w))*(.45+.9*e*e)*(1.-.7*sat(u));
  float ws=clamp(size,px,d*.05);
  float dim_=min(size/max(ws,.00001),1.);
  vec3 r=normalize(U.rt.xyz);
  vec3 y=normalize(U.up.xyz);
  vec2 sv=vec2(dot(vel,r),dot(vel,y));
  float sl=length(sv);
  float ln=1.+step(iK.y,.5)*min(sl*.034/max(ws,.004),13.);
  vec2 dd=mix(vec2(1.,0.),sv/max(sl,.001),step(.01,sl));
  float qx=step(.5,f_(cr))*step(f_(cr),2.5)*2.-1.;
  float qy=step(1.5,f_(cr))*2.-1.;
  vec2 o=dd*qx*ln+vec2(-dd.y,dd.x)*qy;
  float tw=.62+.38*sin(U.cam.w*(9.+a*14.)+b*40.);
  float fade=(1.-sat(u)*sat(u))*ss(0.,.05,u)*dim_*sat((d-.7)*.8);
  vC=iC.xyz*fade*mix(1.,tw*1.5,step(.5,iK.y));
  vQ=vec4(qx,qy,iK.y,u);
  POS=U.vp*vec4(p+(r*o.x+y*o.y)*ws,1.);
  if(u>=1.||u<0.||fi>=iC.w*256.){ POS=vec4(2.,2.,2.,1.); }
}`,
fs:COMMON+`
void main_(){
  float r=dot(vQ.xy,vQ.xy);
  float ln=ss(1.,.0,abs(vQ.y))*ss(1.,.25,abs(vQ.x));
  float st=exp(-r*5.)*1.2+ss(1.,0.,abs(vQ.x)*abs(vQ.y)*30.+r)*.8;
  float k=step(.5,vQ.z);
  float g=mix(ln*ln,st*ss(1.,.6,r),k);
  vec3 hot=mix(vC*2.6,vec3(2.6,2.4,2.1)*max(vC.x,max(vC.y,vC.z))*.8,pow(g,4.)*.35*(1.-vQ.w));
  OUT=vec4(glo(hot*g),0.);
}`};
SH.rain={attr:[['iA','vec4',1]],vary:[['vQ','vec2'],['vC','vec4']],tex:[],vs:COMMON+LIT+`
float hr(float n){ return fract(sin(n)*43758.5453); }
void main_(){
  int id=VID/4; int cr=VID-id*4; float n=f_(id)+1.;
  vec3 B=vec3(17.,11.,17.);
  vec3 lk=vec3(.9658,0.,.2592)*sign(dot(U.fw.xyz,vec3(.9658,0.,.2592)));
  vec3 C=U.cam.xyz+normalize(vec3(U.fw.x,.0001,U.fw.z))*7.+vec3(0.,1.5,0.);
  float sp=11.+4.*hr(n*3.1);
  vec3 way=vec3(-.13,-1.,-.07);
  vec3 p=vec3(hr(n*1.7+.3),hr(n*2.3+1.1),hr(n*4.1+2.7))*B+way*sp*U.cam.w;
  p=mod(p-C,B)-B*.5+C;
  vec3 e=p-U.cam.xyz; float d=length(e); e/=d;
  vec3 ax=normalize(way); vec3 sd=normalize(cross(ax,e));
  float qx=step(.5,f_(cr))*step(f_(cr),2.5)*2.-1.; float qy=step(1.5,f_(cr));
  vec3 P=p+sd*qx*max(.0024,d*.00070)+ax*qy*(.26+.22*hr(n*5.3));
  vQ=vec2(qx,qy);
  float back=pow(max(dot(e,normalize(lk+vec3(0.,.2,0.))),0.),5.);
  vC=vec4(vec3(.10,.145,.165)*(.35+1.6*back)+spellLight(p,vec3(0.,1.,0.))*.30+fires(p,vec3(0.,1.,0.))*.10,ss(1.2,3.,d)*ss(15.,9.,d)*step(U.hero.y,p.y+.2));
  POS=U.vp*vec4(P,1.);
}`,fs:COMMON+`void main_(){ vec2 q=vec2(min(abs(vQ.x),1.),clamp(vQ.y,0.,1.)); float a=(1.-q.x*q.x)*q.y*(1.-q.y)*4.*clamp(vC.w,0.,1.); OUT=vec4(vC.xyz*a,a*.05); }`};
const SKYF=`
float cl_(vec2 q){ vec4 a=S(tN,q*.050+vec2(U.cam.w*.0016,0.)); vec4 b=S(tN,q*.13+vec2(a.x-.5,a.y-.5)*.10-vec2(U.cam.w*.0025,.0)); vec4 c=S(tN,q*.37+vec2(b.x-.5,b.y-.5)*.06); return a.w*.52+b.w*.31+c.w*.17; }
vec3 skyC(vec3 d){
  float lx=d.x*.2592-d.z*.9658; float lz=d.x*.9658+d.z*.2592; float gl=1.-.45*min(U.misc.w,1.);
  vec3 c=mist(d);
  vec3 e=vec3(lx,d.y,abs(lz)); vec3 M=normalize(vec3(-.03,.215,1.));
  float mr=acos(clamp(dot(e,M),-1.,1.));
  vec2 q=vec2(lx,lz*.8+step(0.,lz)*7.)/(max(d.y,0.)+.13);
  float n=cl_(q); float n2=cl_(q+normalize(vec2(lx,lz)+1e-4)*-.35+vec2(.02,.0));
  float cv=ss(.40,.66,n)*ss(.05,.34,d.y);
  float near=exp(-mr*3.2); float edge=clamp((n-n2)*3.2+.35,0.,1.);
  // the moon, scarred, and the ring of lit air round it
  float disc=ss(.1035,.1005,mr); vec2 mp=vec2(e.x-M.x,e.y-M.y)*9.;
  float sea=S(tN,mp*.13+.31).w*.6+S(tN,mp*.40).w*.4;
  vec3 moon=mix(vec3(.40,.50,.55),vec3(1.22,1.27,1.22),ss(.34,.62,sea))*(1.-.35*ss(.070,.102,mr))*1.12;
  c+=vec3(.13,.21,.25)*exp(-max(mr-.10,0.)*11.)*gl+vec3(.018,.040,.054)*exp(-mr*2.6)*gl;
  c=mix(c,moon*gl,disc);
  // torn cloud in front of it, silver where it is thin
  vec3 dark=vec3(.0040,.0075,.0110)*(.7+.9*n)+vec3(.030,.055,.070)*near;
  vec3 lin_=vec3(.24,.36,.41)*near*near*pow(edge,2.)*1.7;
  float thin=mix(1.,.62,disc);
  c=mix(c,dark+lin_*(1.-cv*.55),cv*.93*thin);
  c+=vec3(.55,.62,.70)*step(.9965,S(tN,q*.9).x*S(tN,q*.71+.3).y*4.)*0.;
  vec3 low=mist(vec3(d.x,0.,d.z)); c=mix(c,low,ss(.045,-.01,d.y));
  return c;
}`;
const POSTCUT=`  // the instant of impact, cut like a woodblock: two inks and nothing between
  float md_=floor(U.fx.y);
  float lum2=ss(.30,.46,lum+(SL(tN,q*vec2(3.,2.),0.).w-.5)*.22);
  vec3 cutc=mix(vec3(.05,.03,.12),vec3(1.,.90,.66),abs(step(1.5,md_)-lum2));
  // speed lines, drawn from the place that was struck, in the colour of whatever struck it
  vec3 pa=vec3(.86,.33,.07);
  float pi_=U.fx.w;
  pa=mix(pa,vec3(.16,.50,.80),step(.5,pi_));
  pa=mix(pa,vec3(.36,.22,.78),step(1.5,pi_));
  pa=mix(pa,vec3(.22,.58,.20),step(2.5,pi_));
  pa=mix(pa,vec3(1.,.10,.16),step(3.5,pi_));
  vec2 lp=(vQ-U.sk.xy)*vec2(U.misc.x,1.);
  float lr=length(lp);
  float la=atan2(lp.y,lp.x)*.1591549;
  float sd2=fract(U.fx.y);
  float nl=SL(tN,vec2(la*3.,sd2*7.1),0.).w*.55+SL(tN,vec2(la*9.,sd2*3.7+.4),0.).w*.45;
  float lines=ss(.425,.465,nl+ss(.10,.80,lr)*.16-ss(.26,.04,lr)*.5);
  vec3 dk=vec3(.045,.02,.09);
  vec3 a3=mix(mix(vec3(1.,.95,.84),pa,ss(.06,.50,lr)),dk,max(lines,(1.-ss(.42,.60,lum))*.96));
  vec3 a4=mix(dk,mix(vec3(1.,.97,.88),pa,ss(.0,.45,lr)),max(lines*ss(.05,.16,lr),max(lum2,ss(.13,.10,lr+(nl-.5)*.22))));
  cutc=mix(cutc,a3,step(2.5,md_));
  cutc=mix(cutc,a4,step(3.5,md_));
  col=mix(col,cutc,step(.5,md_));
  col=mix(col,vec3(1.,.95,.86),sat(U.fx.x)*.35);
  col=mix(col,vec3(.16,.04,.30),U.post.y*ss(.04,.42,r2)*.85);
`;
const UFLOATS=UNI.reduce((a,[,t])=>a+(t=='mat4'?16:4),0),SHM=2048;
