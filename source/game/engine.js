/* =====================================================================
   SHADERS. One source, two targets. Strict GLSL subset:
   toGLSL() wraps it for WebGL2, toWGSL() rewrites it for WebGPU.
   Rules: one declaration per statement, no ternaries, no swizzle writes,
   always brace ifs, S()/SL() for texture reads, FY() for render-target V.
   Blending is premultiplied: alpha 0 adds light, alpha 1 covers.
   ===================================================================== */
const UNI=[['vp','mat4'],['cam','vec4'],['rt','vec4'],['up','vec4'],['fw','vec4'],['sun','vec4'],['post','vec4'],['misc','vec4'],['fx','vec4'],['lv','mat4'],['hero','vec4'],['sk','vec4'],['wv','vec4'],
 ['l0','vec4'],['l1','vec4'],['l2','vec4'],['l3','vec4'],['c0','vec4'],['c1','vec4'],['c2','vec4'],['c3','vec4'],['m0','vec4'],['m1','vec4'],['m2','vec4'],['m3','vec4'],['m4','vec4'],['m5','vec4']];
// cam.w=time  post=(blur, hurt, sun u, sun v)  misc=(aspect, bake u0, bake u1, gloom)  fx=(white flash, two-tone instant, shadows on, colour split)
// sk=shock on screen (u, v, radius, strength)  wv=shock along the ground (x, z, radius, strength)
// l/c = the four strongest spell lights (position+reach, colour)   m = marks left on the ground (x, z, radius, kind+strength): 0 scorch 1 frost 2 gold
const COMMON=`
float sat(float x){ return clamp(x,0.,1.); }
float ss(float a,float b,float x){ float t=clamp((x-a)/(b-a),0.,1.); return t*t*(3.-2.*t); }
float md(float x,float y){ return x-y*floor(x/y); }
vec3 tone(vec3 c){ vec3 x=max(c,vec3(0.))*.92; vec3 y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return pow(clamp(y,vec3(0.),vec3(1.)),vec3(.4545)); }
// light laid over the picture: keeps its colour, only its heart goes white
vec3 glo(vec3 c){ vec3 x=max(c,vec3(0.)); float m=max(x.x,max(x.y,x.z)); vec3 y=vec3(1.)-exp(-x*.95); return y+x/max(m,.01)*min(max(m-1.1,0.)*.32,1.2)+vec3(.08)*ss(2.,6.,m); }
// what is brighter than the screen can show goes on into the glow
vec3 over(vec3 c){ float m=max(c.x,max(c.y,c.z)); return c/max(m,.01)*min(max(m-1.5,0.)*.30,2.); }
vec3 grain(vec3 c,vec3 p){ return max(c*(1.+(fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453)-.5)*.022),vec3(0.)); }
float endOn(vec3 d){ return abs(d.x*.9658+d.z*.2592); }
// the mist: pale at both ends of the lane where the light stands, blue at the sides, black overhead
vec3 mist(vec3 d){
  float e=endOn(normalize(vec3(d.x,.0001,d.z)));
  float y=max(d.y,0.);
  float g=pow(e,9.)*exp(-y*y*5.5);
  vec3 c=mix(vec3(.013,.024,.034),vec3(.036,.057,.069),pow(e,2.));
  c=mix(c,vec3(.010,.017,.026),ss(.05,.80,y));
  c+=vec3(.34,.375,.345)*g;
  c+=vec3(.30,.20,.10)*pow(e,16.)*exp(-y*y*40.)*.55;
  return c*(1.-.62*min(U.misc.w,1.));
}
vec3 skyBase(vec3 d,vec3 L){ return mist(d); }
vec3 haze(vec3 c,vec3 d,float dist,float h){
  float k=mix(.020,.030,exp(-max(h,0.)*.22));
  float f=1.-exp(-max(dist-5.5,0.)*k);
  f=max(f,(1.-exp(-max(dist-3.,0.)*.06))*.20*exp(-max(h,0.)*1.8));
  return mix(c,mist(d),sat(f)*.95);
}`;
const FULL=`void main_(){
  vec2 p=vec2(f_(VID&1)*4.-1.,f_(VID/2)*4.-1.);
  vQ=p*.5+.5;
  POS=vec4(p,0.,1.);
}`;

// Spell light falls on everything: ground, grass, stone, cloth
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
// Height of the land read from the map in a vertex shader (two bytes, four exact reads, blended)
const LAND=`
float hx(vec2 t){ vec4 c=SL(tC,(t+.5)/512.,0.); return (c.x*255.*256.+c.y*255.)/65535.*80.-20.; }
float landY(vec2 p){ vec2 q=(p/240.+.5)*512.-.5; vec2 b=floor(q); vec2 f=q-b; return mix(mix(hx(b),hx(b+vec2(1.,0.)),f.x),mix(hx(b+vec2(0.,1.)),hx(b+vec2(1.,1.)),f.x),f.y); }`;
const SHADE=`
float shade(vec3 P,vec3 N){
  float up=dot(N,U.sun.xyz);
  vec4 l=U.lv*vec4(P+N*sign(up)*(.03+.09*(1.-abs(up))),1.);
  float r=1.;
  float m=max(abs(l.x),abs(l.y));
  if(U.fx.z>.5&&m<.98&&abs(l.z-.5)<.49){
    vec2 q=(l.xy*.5+.5)*2048.-.5;
    vec2 b=floor(q);
    vec2 f=q-b;
    float s=0.;
    for(int j=0;j<3;j++){
      float wy=1.;
      if(j==0){ wy=1.-f.y; }
      if(j==2){ wy=f.y; }
      for(int i=0;i<3;i++){
        float wx=1.;
        if(i==0){ wx=1.-f.x; }
        if(i==2){ wx=f.x; }
        vec2 u=(b+vec2(f_(i),f_(j))+.5)/2048.;
        vec4 d=SL(tD,vec2(u.x,FY(u.y)),0.);
        s+=wx*wy*clamp((d.x+d.y/255.-l.z+.0010)*1100.,0.,1.);
      }
    }
    r=mix(s/4.,1.,ss(.80,.98,m));
  }
  return r;
}`;
const SH={};
const MV=[['aP','vec4',0],['aN','vec4',0],['aC','vec4',0]];
const INS=[['iA','vec4',1],['iQ','vec4',1],['iC','vec4',1],['iM','vec4',1],['iD','vec4',1]];

SH.ground={attr:MV,vary:[['vP','vec3'],['vN','vec3']],tex:['tN','tC','tD'],
vs:`void main_(){ vP=aP.xyz; vN=aN.xyz; POS=U.vp*vec4(aP.xyz,1.); }`,
fs:COMMON+LIT+SHADE+`
void main_(){
  vec3 V=U.cam.xyz-vP;
  float dist=length(V);
  V=V/dist;
  vec2 q=vP.xz;
  vec2 aq=q-vec2(-15.45,-22.15);
  // the court's own axes: x across it, y down the lane
  vec2 l=vec2(aq.x*.2592-aq.y*.9658,aq.x*.9658+aq.y*.2592);
  float n0=1.-.85*ss(14.,30.,dist);
  vec4 a=S(tN,q*.045);
  vec4 b=S(tN,q*.23);
  vec4 f=S(tN,l*.95);
  // great flags, laid straight, with narrow joints
  vec2 g=l/vec2(1.9,1.35);
  g.x+=.5*md(floor(g.y),2.);
  vec2 id=floor(g);
  vec2 e=min(fract(g),1.-fract(g))*vec2(1.9,1.35);
  float jt=1.-ss(.012,.050,min(e.x,e.y)+(f.w-.5)*.02);
  float r1=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453);
  vec3 alb=vec3(.105,.112,.118)*(.72+.5*r1)*(.62+.42*a.w+.42*f.w)*(1.-.72*jt*n0);
  alb=mix(alb,vec3(.060,.075,.050),ss(.52,.70,a.w*.6+b.w*.4)*.5);
  // black water stands down the middle, where the floor has sunk
  float w=ss(5.9,4.4,abs(l.x)+(a.w-.5)*2.2+(b.w-.5)*.9)*ss(4.15,3.35,abs(l.y)+(b.w-.5)*.5);
  w=max(w,ss(.555,.62,a.w*.62+b.w*.38)*.85);
  vec4 mm=marks(q,b.w*.6+f.w*.4);
  alb=mix(alb,vec3(.014,.012,.012),mm.x*.9*(1.-w));
  vec2 rp=(S(tN,q*.17+vec2(U.cam.w*.012,U.cam.w*.009)).xy+S(tN,q*.31-vec2(U.cam.w*.010,-U.cam.w*.014)).xy-1.)*.150;
  vec3 N=normalize(vec3((b.x-.5)*.35+(f.x-.5)*.55*n0,1.,(b.y-.5)*.35+(f.y-.5)*.55*n0));
  N=normalize(mix(N,vec3(rp.x,1.,rp.y),w));
  float sh=shade(vP,vec3(0.,1.,0.));
  vec3 sl=spellLight(vP,N);
  vec3 fr=fires(vP,N);
  vec3 col=alb*(dayLight(N,sh)*1.05+sl*1.05+fr*1.3)*(1.-.88*w);
  // what the wet gives back
  vec3 Rv=reflect(-V,N);
  Rv.y=abs(Rv.y)+.01;
  float fz=pow(1.-max(dot(N,V),0.),4.);
  float side=abs(Rv.x*.2592-Rv.z*.9658);
  vec3 sky=mist(Rv)*(1.-.62*ss(.35,.85,side))*mix(.75,1.,sh);
  col+=sky*mix(.10+.42*fz,.20+.80*fz,w)*mix(.55,1.,w);
  float pw=mix(26.,130.,w);
  vec3 sp=vec3(0.);
  vec3 d0=U.l0.xyz-vP;
  vec3 d1=U.l1.xyz-vP;
  vec3 d2=U.l2.xyz-vP;
  vec3 d3=U.l3.xyz-vP;
  // lights smear towards you on water
  vec3 Rs=normalize(vec3(Rv.x,Rv.y*.42,Rv.z));
  d0.y*=.42;
  d1.y*=.42;
  d2.y*=.42;
  d3.y*=.42;
  sp+=U.c0.xyz*pow(max(dot(Rs,normalize(d0)),0.),pw)*step(.2,U.l0.w)*sat(1.-length(d0)/20.);
  sp+=U.c1.xyz*pow(max(dot(Rs,normalize(d1)),0.),pw)*step(.2,U.l1.w)*sat(1.-length(d1)/20.);
  sp+=U.c2.xyz*pow(max(dot(Rs,normalize(d2)),0.),pw)*step(.2,U.l2.w)*sat(1.-length(d2)/20.);
  sp+=U.c3.xyz*pow(max(dot(Rs,normalize(d3)),0.),pw)*step(.2,U.l3.w)*sat(1.-length(d3)/20.);
  col+=sp/(vec3(1.)+sp*.5)*mix(.03,.26,w);
  col+=vec3(2.2,.55,.10)*mm.x*(1.-w)*ss(.60,.86,f.z*.5+b.z*.5)*ss(.35,.9,fract(U.m0.w)+.2)*.4;
  OUT=vec4(grain(tone(haze(col,-V,dist,0.)),vP*7.3),1.);
}`};

// Every solid thing. Motion in the vertex shader; per-instance dissolve, frost and hit-flash in iD.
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
SH.solid={attr:[...MV,...INS],vary:[['vP','vec3'],['vN','vec3'],['vC','vec4'],['vL','vec4'],['vD','vec4']],tex:['tN','tD'],
vs:SOLVS+`
void main_(){
  vec3 P=place();
  vP=P;
  vN=turn(aN.xyz,iQ);
  vC=vec4(aC.xyz*iC.xyz,aC.w*iC.w);
  vec3 lp=aP.xyz;
  if(iM.x>1.5&&iM.x<2.5){ lp+=sign(lp)*(iM.yzw*.5-.5)+iA.w*0.; }
  vL=vec4(lp,aN.w);
  vD=iD;
  POS=U.vp*vec4(P,1.);
}`,
fs:COMMON+LIT+SHADE+`
void main_(){
  // stepping aside for the camera: thinned out evenly, never burnt away
  if(vD.w>.002){
    vec4 cp=U.vp*vec4(vP,1.);
    vec2 px=floor(cp.xy/cp.w*vec2(1./U.fw.w,1./(U.fw.w*U.misc.x)));
    float ig=fract(52.9829189*fract(dot(px,vec2(.06711056,.00583715))));
    if(ig<vD.w){ discard; }
  }
  vec3 N=normalize(vN);
  vec3 V=U.cam.xyz-vP;
  float dist=length(V);
  V=V/dist;
  float back=step(dot(N,V),0.);
  N=N*(1.-2.*back);
  float mt=vL.w;
  // surface kinds: 0 smooth  1 stone  2 wood  3 cloth  4 iron  5 wax  6 leaf  7 ink
  float stone=step(.5,mt)*step(mt,1.5);
  float wood=step(1.5,mt)*step(mt,2.5);
  float cloth=step(2.5,mt)*step(mt,3.5);
  float iron=step(3.5,mt)*step(mt,4.5);
  float wax=step(4.5,mt)*step(mt,5.5);
  float leaf=step(5.5,mt)*step(mt,6.5);
  float ink=step(6.5,mt);
  vec4 a=S(tN,vec2(vL.x+vL.z*.7,vL.y+vL.z*.5)*.42);
  vec4 b=S(tN,vec2(vL.x-vL.z*.8,vL.y*.9+vL.x*.4)*1.7);
  vec4 g=S(tN,vec2(vL.x*5.+vL.z*4.,vL.y*.55));
  vec4 w=S(tN,vec2(vP.x+vP.z,vP.y)*.21);
  vec3 alb=vC.xyz;
  alb*=mix(1.,(.45+.75*a.w+.35*b.w)*(1.-.55*ss(.52,.82,b.z*.6+a.z*.4)),stone);
  alb=mix(alb,vec3(.045,.085,.040)*(.5+b.w),stone*ss(.45,.75,w.w*.6+N.y*.35)*.8);
  alb*=mix(1.,(.45+.9*g.w)*(1.-.5*ss(.6,.85,g.z)),wood);
  alb*=mix(1.,.72+.5*b.w,cloth);
  alb*=mix(1.,.55+.8*a.w,iron);
  alb=mix(alb,vC.xyz*(.55+.9*b.w),leaf);
  alb=mix(vec3(dot(alb,vec3(.33))),alb,.72)*vec3(.60,.61,.63);
  N=normalize(N+vec3(b.x-.5,b.y-.5,a.x-.5)*(stone*1.1+wax*.55+iron*.5+ink*.9+cloth*.5)+vec3(g.x-.5,0.,g.y-.5)*wood*.6);
  float frost=vD.y;
  alb=mix(alb,mix(vec3(.06,.18,.36),vec3(.46,.68,.86),ss(.35,.8,b.w*.5+b.z*.5)),frost*.88);
  float sh=shade(vP,normalize(vN)*(1.-2.*back));
  vec3 sl=spellLight(vP,N);
  vec3 fr=fires(vP,N);
  vec3 col=alb*(dayLight(N,sh)+sl*1.0+fr*1.3+vec3(.050,.056,.075));
  col+=alb*vec3(.20,.30,.55)*max(dot(-N,U.sun.xyz),0.)*sh*(leaf*1.5+cloth*.35);
  col+=alb*(spellLight(vP,-N))*(leaf+wax*.6);
  float nv=max(dot(N,V),0.);
  float rim=pow(1.-nv,3.);
  float bk=max(dot(-V,U.sun.xyz),0.);
  col+=vec3(.22,.32,.60)*rim*(.35+.65*bk)*(.35+.65*sh)*(1.-.7*leaf)+sl*rim*.55;
  float mxc=max(vC.x,max(vC.y,vC.z));
  vec3 hue_=vC.xyz/max(mxc,.001);
  float ridge=ss(.055,.0,abs(b.w-.5))*ss(.42,.62,a.w);
  float veins=(ridge*.9+ss(.016,.0,abs(a.z-.5))*.5)*mix(1.,.28,ss(4.,13.,dist));
  float pulse=.55+.45*sin(U.cam.w*7.+vP.x*2.+vP.z*2.);
  col=mix(col,alb*(dayLight(N,sh)*1.6+sl*.45+fr)+vec3(.30,.40,.62)*rim*(.12+.5*sh*max(dot(N,U.sun.xyz)+.4,0.))+sl*rim*.10+hue_*veins*pulse*2.1,ink);
  vec3 H=normalize(U.sun.xyz+V);
  col+=(vec3(.75,.95,1.4)*sh*pow(max(dot(N,H),0.),46.)+(sl*.8+fr*.45)*pow(nv,7.)*.55)*(iron*1.2+wax*.75+wood*.10+stone*.12+frost*1.8+ink*.10)*(.5+.9*b.w);
  col+=vec3(.25,.65,1.2)*frost*(rim*1.3+.10);
  col+=vC.xyz*vC.w*2.6;
  col=mix(col,vec3(2.6,2.2,1.7),vD.z*.85);
  // dissolving: eaten by noise, with a burning edge
  float n=a.w*.45+b.w*.40+b.z*.15;
  float cutv=vD.x*1.15-.06;
  if(vD.x>.001&&n<cutv){ discard; }
  col+=mix(vec3(3.,1.1,.25),vec3(.7,.5,3.),ink)*ss(.10,.0,n-cutv)*step(.001,vD.x)*1.4;
  OUT=vec4(tone(haze(col,-V,dist,vP.y-U.hero.y))+over(vC.xyz*vC.w*2.6),1.);
}`};
// Dressed stone, course by course, and roofs, tile by tile. Kinds: 8 flat wall, 9 round wall, 10 tiles, 11 plaster and beams
SH.mason={...SH.solid,vary:[['vP','vec3'],['vN','vec3'],['vC','vec4'],['vL','vec4'],['vD','vec4'],['vO','vec4']],vs:SOLVS+`
void main_(){
  vec3 P=place();
  vP=P;
  vN=turn(aN.xyz,iQ);
  vC=vec4(aC.xyz*iC.xyz,aC.w*iC.w);
  vec3 lp=aP.xyz;
  if(iM.x>1.5&&iM.x<2.5){ lp+=sign(lp)*(iM.yzw*.5-.5); }
  vL=vec4(lp*iA.w,aN.w);
  vD=iD;
  vO=vec4(aN.xyz,iC.w);
  POS=U.vp*vec4(P,1.);
}`,fs:COMMON+LIT+SHADE+`
float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main_(){
  vec3 N=normalize(vN);
  vec3 V=U.cam.xyz-vP;
  float dist=length(V);
  V=V/dist;
  vec3 o=abs(vO.xyz);
  float kd=vL.w;
  float round_=step(8.5,kd)*step(kd,9.5);
  float tile=step(9.5,kd)*step(kd,10.5);
  float half_=step(10.5,kd);
  float topf=step(.75,o.y)*(1.-tile);
  float r=length(vL.xz);
  vec2 q=vec2(vL.x,vL.y);
  if(o.x>o.z){ q=vec2(vL.z+.37,vL.y); }
  if(round_>.5||(tile>.5&&vC.w<-.5)){ q=vec2(atan2(vL.z,vL.x)*4.35,vL.y); }
  if(topf>.5){ q=vec2(vL.x,vL.z); }
  float fw=fwidth(q.x)+fwidth(q.y);
  vec4 a=S(tN,vec2(vP.x+vP.z*.6,vP.y+vP.z*.3)*.12);
  vec4 b=S(tN,vec2(vP.x-vP.z*.7,vP.y*1.1+vP.x*.3)*.55);
  vec4 st=a.wzyx;
  // the courses
  float ch=mix(1.12,.46,tile);
  float v=(q.y+30.)/ch+(b.x-.5)*.10*(1.-tile);
  float row=floor(v);
  float bl=mix(2.3,.50,tile);
  float u=q.x/bl+md(row,2.)*.5+hs(vec2(row,3.7))*.34*(1.-tile)+20.;
  float col_=floor(u);
  vec2 f=vec2(fract(u),fract(v));
  float id=hs(vec2(col_,row));
  float id2=hs(vec2(row,col_)+9.1);
  float ex=min(f.x,1.-f.x)*bl;
  float ey=min(f.y,1.-f.y)*ch;
  float keep_=1.-ss(.16,.55,fw);
  float mort=(1.-ss(.008,.045+.03*b.w,min(ex,ey)))*keep_;
  vec3 alb=vC.xyz*(.76+.42*mix(.5,id,keep_));
  alb*=mix(vec3(1.),mix(vec3(1.05,.99,.92),vec3(.94,.98,1.05),id2),.75*keep_);
  alb*=.60+.62*a.w+.22*b.w;
  alb*=1.-.55*mort;
  alb*=1.-.34*ss(.55,.80,st.w)*(1.-topf);
  // chipped lower edges and worn faces
  float chip=ss(.62,.78,b.z)*keep_;
  alb*=1.-.22*chip;
  vec3 up=vec3(0.,1.,0.);
  vec3 tg=normalize(cross(up,N)+vec3(.0001,0.,0.));
  vec2 tl=vec2(ss(.13,.0,f.x*bl)-ss(.13,.0,(1.-f.x)*bl),ss(.07,.0,f.y*ch)-ss(.07,.0,(1.-f.y)*ch))*keep_;
  vec3 N2=N+(-tg*tl.x*.55-up*tl.y*.60)*(1.-tile)*(1.-topf)+vec3(b.x-.5,b.y-.5,a.x-.5)*(.42+.3*chip);
  // tiles: each one overlaps the next and has a round lip
  float tc=length(vec2((f.x-.5)*1.05,f.y-.52));
  float lip=ss(.40,.54,tc)*step(f.y,.52)*keep_;
  alb=mix(alb,vC.xyz*(.50+.75*mix(.5,id,keep_))*(.70+.45*a.w)*(1.-.60*lip)*(.72+.42*f.y),tile);
  N2=mix(N2,N+up*(.35-.7*f.y)*keep_+tg*(f.x-.5)*.45*keep_+vec3(b.x-.5,b.y-.5,0.)*.2,tile);
  // plaster between dark beams
  alb=mix(alb,vC.xyz*(.72+.45*a.w)*(1.-.18*ss(.5,.8,st.w)),half_);
  N2=mix(N2,N+vec3(b.x-.5,b.y-.5,0.)*.25,half_);
  N=normalize(N2);
  // moss where the rain sits, damp at the foot, soot where it burned
  float hgt=vP.y-U.hero.y;
  float moss=ss(.50,.74,a.w*.6+b.w*.35+.20*N.y+.16*ss(4.,0.,hgt)-.10*tile);
  alb=mix(alb,vec3(.085,.125,.045)*(.55+b.w),moss*.72*(1.-half_));
  alb*=mix(.62,1.,ss(-.5,3.,hgt+a.w*1.2));
  alb=mix(alb,vec3(.018,.014,.016),clamp(vD.y,0.,1.)*ss(.25,.62,a.w*.5+b.w*.5+vD.y*.25)*.92);
  float glass_=step(.02,vC.w);
  alb=mix(vec3(dot(alb,vec3(.33))),alb,.18)*vec3(.135,.148,.158);
  // rain has run down everything here, and the soot with it
  float run_=S(tN,vec2(q.x*.55,q.y*.035)).w;
  alb*=1.-.50*ss(.50,.68,run_)*(1.-topf);
  float sh=shade(vP,normalize(vN));
  vec3 sl=spellLight(vP,N);
  vec3 fr=fires(vP,N);
  vec3 col=alb*(dayLight(N,sh)*mix(.75,1.,ss(0.,7.5,hgt))+sl*.85+fr*1.6);
  // light off the ground, warm from below
  float nv=max(dot(N,V),0.);
  col+=vec3(.18,.26,.48)*pow(1.-nv,3.)*sh*.30;
  vec3 H=normalize(U.sun.xyz+V);
  float wet=.25+.75*ss(.42,.62,run_);
  col+=vec3(.85,.95,1.)*sh*pow(max(dot(N,H),0.),38.)*.30*wet+mist(reflect(-V,N))*pow(1.-nv,4.)*.5*wet+(sl*.7+fr*.35)*pow(nv,8.)*.22*wet;
  // cracks that glow while the blow is still in them
  float cr=ss(.022,.0,abs(a.w-.5))*ss(.0,.25,vD.z);
  col+=vec3(3.,.95,.18)*cr*vD.z*2.2;
  col+=vC.xyz*max(vC.w,0.)*1.7*(.35+.9*b.w);
  OUT=vec4(grain(tone(haze(col,-V,dist,hgt)),vP*5.),1.);
}`};
SH.depth={dep:1,attr:SH.solid.attr,vary:[['vZ','float']],tex:[],
vs:SOLVS+`
void main_(){ vec4 l=U.lv*vec4(place(),1.); vZ=l.z+step(.6,iD.x); POS=vec4(l.xy,clamp(l.z,0.,1.),1.); }`,
fs:`void main_(){ float z=clamp(vZ,0.,.9999)*255.; OUT=vec4(floor(z)/255.,fract(z),0.,1.); }`};

// Skinned beasts: two bones a corner, read from a small picture that is redrawn every frame. iM.x is the row, iM.y how many rows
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
SH.beast={...SH.solid,tex:['tN','tD','tK'],vary:[...SH.solid.vary,['vA','vec3']],vs:SKINVS+`
void main_(){
  bones_();
  vec3 P=turn(bend(aP.xyz,1.)*iA.w,iQ)+iA.xyz;
  vP=P;
  vN=turn(normalize(bend(aN.xyz,0.)),iQ);
  vC=vec4(aC.xyz*iC.xyz,aC.w*iC.w);
  vL=vec4(aP.xyz,aN.w);
  vD=iD;
  vA=iM.yzw;
  POS=U.vp*vec4(P,1.);
}`,fs:COMMON+LIT+SHADE+`
void main_(){
  // stepping aside for the camera: thinned out evenly, never burnt away
  if(vD.w>.002){
    vec4 cp=U.vp*vec4(vP,1.);
    vec2 px=floor(cp.xy/cp.w*vec2(1./U.fw.w,1./(U.fw.w*U.misc.x)));
    float ig=fract(52.9829189*fract(dot(px,vec2(.06711056,.00583715))));
    if(ig<vD.w){ discard; }
  }
  vec3 N=normalize(vN);
  vec3 V=U.cam.xyz-vP;
  float dist=length(V);
  V=V/dist;
  N=N*(1.-2.*step(dot(N,V),0.));
  /* skin, hide, cloth, iron, bone and hair: each takes the light its own way */
  float en=step(1.5,vD.y);
  float frost=vD.y*(1.-en);
  float fl=S(tN,vec2(vP.x+vP.z*.4,vP.y*1.2-U.cam.w*.9)*.34).w*.55+S(tN,vec2(vP.z-vP.x*.3,vP.y*1.5-U.cam.w*1.4)*.62).w*.45;
  if(en>.5&&fl<.30&&dot(N,V)<.45){ discard; }
  float mt=vL.w;
  float skin=step(mt,.5);
  float hide=step(.5,mt)*step(mt,2.5);
  float cloth=step(2.5,mt)*step(mt,3.5);
  float iron=step(3.5,mt)*step(mt,4.5);
  float bone=step(4.5,mt)*step(mt,5.5);
  float hair=step(5.5,mt);
  float cls=ss(7.,2.5,dist);
  vec3 lp=vL.xyz;
  vec4 a=S(tN,vec2(lp.x+lp.z*.7,lp.y+lp.z*.3)*1.1);
  vec4 b=S(tN,vec2(lp.x-lp.z*.8,lp.y*.95+lp.x*.2)*6.5);
  // the weave: warp and weft, seen only from near
  float th=(.5+.5*sin((lp.x+lp.z)*900.))*(.5+.5*sin(lp.y*900.));
  vec3 alb=vC.xyz;
  alb*=mix(1.,(.74+.42*b.w+.16*(a.w-.5))*mix(1.,.95+.10*th,cls)*mix(.50,1.,ss(.0,.42,lp.y+(a.w-.5)*.35)),cloth);
  alb*=mix(1.,.52+.62*b.w+.42*a.w,hide);
  float worn=ss(.52,.74,b.w*.6+a.w*.4);
  alb*=mix(1.,  .80+.32*worn,iron);
  alb*=mix(1.,.62+.55*a.w+.20*b.w,bone);
  alb*=mix(1.,.93+.14*b.w,skin);
  alb=mix(alb,mix(vec3(.10,.22,.40),vec3(.60,.80,.95),b.w),frost*.8);
  N=normalize(N+vec3(b.x-.5,b.y-.5,a.x-.5)*(cloth*.34+hide*.62+iron*.30+bone*.42+skin*.05+hair*.10));
  float sh=shade(vP,normalize(vN));
  vec3 sl=spellLight(vP,N);
  vec3 fr=fires(vP,N);
  float nv=max(dot(N,V),0.);
  float dim=1.-.38*min(U.misc.w,1.);
  // a painter's light: warm from over your shoulder, cold from the mist all round, pale from behind
  vec3 K_=normalize(V*.62+vec3(U.rt.x,0.,U.rt.z)/max(length(U.rt.xz),.01)*-.50+vec3(0.,.72,0.));
  float w=dot(N,K_);
  float wrap_=mix(.12,.42,skin);
  float key=max((w+wrap_)/(1.+wrap_),0.);
  key*=key*.35+.65;
  vec3 col=alb*(mix(vec3(1.28,1.13,.96),vec3(1.12,1.08,1.02),skin)*key+vec3(.95,1.05,1.10)*max(dot(N,U.sun.xyz),0.)*sh*.85+vec3(.175,.235,.275)*(.68+.32*N.y))*dim;
  col+=alb*(sl*1.05+fr*1.2);
  // blood under the skin, where the light turns away
  col+=alb*skin*vec3(.07,.020,.014)*ss(-.35,.15,w)*ss(.55,.05,w)*dim;
  vec3 H2=normalize(K_+V);
  vec3 H=normalize(U.sun.xyz+V);
  float nh=max(dot(N,H2),0.);
  float nh1=max(dot(N,H),0.);
  col+=vec3(1.,.95,.86)*(pow(nh,28.)*(hide*.16+bone*.10+skin*.075)+pow(nh,90.)*(hide*.10+skin*.05))*dim*(.5+b.w);
  // iron has no colour of its own but what stands round it
  vec3 Rr=reflect(-V,N);
  vec3 env=mix(vec3(.022,.026,.030),mist(Rr)*1.5+vec3(.05),ss(-.18,.12,Rr.y))+vec3(1.5,1.32,1.08)*pow(nh,46.)+vec3(1.1,1.25,1.3)*sh*pow(nh1,60.)+sl*.50+fr*.5;
  col=mix(col,col*.30+env*dim*(alb*1.9+vec3(.02))*(.72+.42*worn),iron);
  // hair shines in a band, across the lock
  vec3 hd=normalize(cross(N,cross(vec3(0.,1.,.25),N))+vec3(0.,.0001,0.));
  float th1=dot(hd,H2)+(b.w-.5)*.22;
  float band=pow(max(1.-th1*th1,0.),34.);
  col+=hair*band*(alb*1.5+vec3(.045))*dim*ss(-.2,.5,w);
  // nap: cloth is lighter where you see along it
  col+=cloth*alb*pow(1.-nv,2.6)*vec3(1.05,1.15,1.2)*1.15*dim;
  float edge=pow(1.-nv,3.4);
  col+=(mist(-V)*1.25*(.35+.65*ss(-.5,.5,N.y+.3))*mix(1.,.45,skin)+sl*.34)*edge*(1.-.5*hair);
  col+=vA*edge*.12;
  col+=vC.xyz*vC.w*2.0;
  col=mix(col,vec3(2.4,2.2,1.9),vD.z*.92);
  float n=S(tN,vec2(vL.x-vL.z*.8,vL.y*.9+vL.x*.4)*.9).w;
  float cutv=vD.x*1.15-.06;
  if(vD.x>.001&&n<cutv){ discard; }
  col+=vec3(3.,1.1,.25)*step(n-cutv,.08)*step(.001,vD.x);
  float pale_=max(step(.80,min(vC.x,min(vC.y,vC.z))),step(max(vC.x,max(vC.y,vC.z)),.09));
  float yel=step(.55,vC.y/max(vC.x,.01));
  float hot=ss(.34,.70,fl)*.62+ss(.35,.85,1.-nv)*.45+yel*.22;
  vec3 ec=vA*mix(.16,1.5,ss(.0,.75,hot))+(vA*.5+vec3(.7,.62,.5))*ss(.70,1.25,hot)*1.3;
  ec*=mix(1.,.55,ss(.55,.15,1.-nv)*(1.-yel));
  ec=mix(ec,vec3(4.5,4.3,3.9),pale_);
  col=mix(col,ec,en);
  OUT=vec4(tone(haze(col,-V,dist*.30,vP.y-U.hero.y+2.))+over(vC.xyz*vC.w*2.0*(1.-en)+ec*.45*en),1.);
}`};
// the ink line: the same body a little fatter, keeping only the side that faces away
const INKFS=COMMON+LIT+`
void main_(){
  vec3 V=U.cam.xyz-vP;
  if(dot(vN,V)>0.){ discard; }
  if(vD.x>.45){ discard; }
  if(vD.y>1.5){ discard; }
  if(vD.w>.30){ discard; }
  float dist=length(V);
  if(dist>62.+U.hero.w){ discard; }
  vec3 k=haze(vec3(.004,.002,.010),-V/dist,dist,vP.y-U.hero.y);
  OUT=vec4(mix(tone(mix(k,vec3(.10,.07,.13),ss(26.,60.,dist)*.0)),vec3(1.),step(.5,vD.z)),1.);
}`;
SH.ink={...SH.solid,tex:['tK'],vary:[['vP','vec3'],['vN','vec3'],['vD','vec4']],vs:SKINVS+`
void main_(){
  bones_();
  vec3 P=turn(bend(aP.xyz,1.)*iA.w,iQ)+iA.xyz;
  vec3 N=turn(normalize(bend(aN.xyz,0.)),iQ);
  vN=N;
  vD=iD;
  P+=N*length(U.cam.xyz-P)*.0046*length(U.up.xyz)*(iC.w*0.+1.);
  vP=P;
  POS=U.vp*vec4(P,1.);
}`,fs:INKFS};
SH.inks={...SH.solid,tex:[],vary:[['vP','vec3'],['vN','vec3'],['vD','vec4']],vs:SOLVS+`
void main_(){
  vec3 P=place();
  vec3 N=turn(aN.xyz,iQ);
  vN=N;
  vD=iD;
  P+=N*length(U.cam.xyz-P)*.0036*length(U.up.xyz);
  vP=P;
  POS=U.vp*vec4(P,1.);
}`,fs:INKFS};
SH.slab={...SH.solid,vs:SOLVS+`
void main_(){
  vec3 P=turn(aP.xyz*iA.w,iQ)+iA.xyz;
  vP=P;
  vN=turn(aN.xyz,iQ);
  vC=vec4(aC.xyz*iC.xyz,aC.w*iC.w);
  vL=vec4(aP.xyz,aN.w);
  vD=iD;
  POS=U.vp*vec4(P,1.);
}`,fs:COMMON+LIT+SHADE+`
void main_(){
  vec3 N=normalize(vN);
  vec3 V=U.cam.xyz-vP;
  float dist=length(V);
  V=V/dist;
  float top=step(.5,N.y);
  vec4 b=S(tN,vP.xz*.24+vec2(vP.y*.3));
  vec4 c=S(tN,vec2(vP.x+vP.z*.4,vP.z-vP.y*.9)*.85);
  vec3 alb=vC.xyz*(.66+.40*b.w+.30*c.w)*(1.-.42*ss(.56,.72,b.z*.5+c.z*.5));
  vec4 mm=marks(vP.xz,b.w*.5+c.w*.5)*top;
  alb=mix(alb,vec3(.020,.015,.018)*(.6+c.w),mm.x*.88);
  alb=mix(alb,vec3(.34,.56,.76)*(.6+.6*c.w),mm.y*.85);
  N=normalize(N+vec3(c.x-.5,0.,c.y-.5)*.5);
  // the joints between stones never see the sun
  float open_=ss(.02,.98,normalize(vN).y)*ss(-.10,-.005,vL.y);
  float sh=shade(vP,normalize(vN))*open_;
  alb=alb*(.30+.70*open_);
  vec3 sl=spellLight(vP,N);
  vec3 col=alb*(dayLight(N,sh)*.88+sl*1.5+fires(vP,N)*1.2);
  float sp=pow(max(dot(N,normalize(U.sun.xyz+V)),0.),22.);
  col+=(vec3(1.3,.62,.3)*sh*(1.-.8*U.misc.w)+sl*.6)*sp*(.22+mm.y);
  col+=vec3(2.6,.60,.10)*mm.x*ss(.52,.78,c.z*.5+b.z*.5)*(.6+.4*sin(U.cam.w*2.+vP.x*3.+vP.z*2.))*.7;
  OUT=vec4(tone(haze(col,-V,dist,vP.y-U.hero.y)),1.);
}`};
SH.shade={...SH.depth,tex:['tK'],vs:SKINVS+`
void main_(){ bones_(); vec4 l=U.lv*vec4(turn(bend(aP.xyz,1.)*iA.w,iQ)+iA.xyz,1.); vZ=l.z+step(.6,iD.x); POS=vec4(l.xy,clamp(l.z,0.,1.),1.); }`};

// Grass wraps around the eye: no work on the CPU at all. It leans from wind, from the wizard, and flat from a blast.
SH.grass={attr:[['aP','vec4',0],['iA','vec4',1]],vary:[['vC','vec4'],['vP','vec3'],['vT','vec4']],tex:['tC','tN'],
vs:COMMON+LIT+LAND+`
void main_(){
  float play=step(.02,U.hero.w);
  float B=mix(56.,50.,play);
  vec2 o=mix(U.cam.xz+normalize(U.fw.xz)*15.,U.hero.xz+normalize(U.fw.xz)*2.,play);
  vec2 c=vec2(md(iA.x*B-o.x,B),md(iA.y*B-o.y,B))-B*.5+o;
  float r=length(c-o);
  vec4 k=SL(tC,c/240.+.5,0.);
  float lush=ss(.40,.12,k.z)*(.35+.65*k.w)*ss(B*.5,B*.33,r);
  float an=iA.z*6.283;
  vec2 cs=vec2(cos(an),sin(an));
  float ht=(.36+.70*iA.w)*lush;
  vec3 p=vec3(aP.x*cs.x-aP.z*cs.y,aP.y*ht,aP.x*cs.y+aP.z*cs.x);
  float t=aP.y;
  float T=U.cam.w;
  vec4 wn=SL(tN,c*.016+vec2(T*.030,T*.012),2.);
  vec2 bend=vec2(.75,.35)*(wn.w-.28)*1.15+vec2(sin(T*2.3+c.x*1.7),cos(T*2.1+c.y*1.9))*.05;
  vec2 h=c-U.hero.xz;
  float hd=length(h);
  bend+=h/max(hd,.05)*ss(1.1,.2,hd)*1.1;
  vec2 v=c-U.wv.xy;
  float vd=length(v);
  float push=U.wv.w*(ss(4.5,0.,abs(vd-U.wv.z))+.35*step(vd,U.wv.z)*ss(0.,1.,U.wv.w));
  bend+=v/max(vd,.05)*push*2.4;
  vec4 mm=marks(c,wn.w);
  ht=ht*(1.-.93*mm.x);
  float bl=length(bend);
  bend*=min(1.,1.15/max(bl,.01));
  float y=landY(c);
  float st=1./sqrt(1.+dot(bend,bend)*t*.9);
  vec3 P=vec3(c.x+p.x*(1.-.6*mm.x),y-.03+t*ht*st,c.y+p.z*(1.-.6*mm.x));
  P.x+=bend.x*t*t*ht*st;
  P.z+=bend.y*t*t*ht*st;
  float tint=SL(tN,c*.021,1.).w;
  vec3 low=vec3(.016,.048,.034);
  vec3 tip=mix(vec3(.09,.24,.075),vec3(.34,.30,.055),ss(.38,.60,tint));
  tip=mix(tip,vec3(.38,.10,.30),ss(.62,.80,SL(tN,c*.013+.3,1.).w)*.8);
  tip=mix(tip,vec3(.55,.80,1.),mm.y*.9);
  low=mix(low,vec3(.12,.25,.38),mm.y*.8);
  vec3 alb=mix(low,tip,t*t*.8+t*.2);
  vec3 N=normalize(vec3(-bend.x*.5,1.,-bend.y*.5));
  vec3 V=normalize(U.cam.xyz-P);
  float bk=pow(max(dot(-V,U.sun.xyz),0.),3.);
  vec3 col=alb*(dayLight(N,.55+.45*t)*(1.+.5*step(.02,U.hero.w))+spellLight(P,N)*1.9+vec3(2.2,.95,.36)*bk*t*1.3*(1.-.8*U.misc.w));
  // a few blades carry a glowing bud
  float bud=step(.955,iA.w)*step(.74,t)*(1.-mm.x);
  col+=mix(vec3(1.5,.62,.16),vec3(.45,.70,1.5),step(.978,iA.w))*bud*(.7+.3*sin(T*1.7+iA.z*40.));
  float dist=length(U.cam.xyz-P);
  vC=vec4(tone(haze(col,-V,dist,P.y-U.hero.y)),1.);
  vP=P;
  vT=vec4(aP.w,t,0.,0.);
  POS=U.vp*vec4(P,1.);
}`,
fs:`void main_(){ OUT=vec4(vC.xyz*(1.-.18*abs(vT.x)),1.); }`};

SH.sky={attr:[],vary:[['vD','vec3']],tex:['tN','tP'],
vs:`void main_(){
  vec2 p=vec2(f_(VID&1)*4.-1.,f_(VID/2)*4.-1.);
  vD=U.fw.xyz+U.rt.xyz*p.x+U.up.xyz*p.y;
  POS=vec4(p,1.,1.);
}`,
fs:COMMON+`
float spire(float az,float n,float seed,float hi){
  float c=az*n+seed;
  float i=floor(c);
  float f=fract(c);
  float h=fract(sin(i*91.7+seed*7.3)*4375.5);
  float h2=fract(sin(i*37.1+seed*3.1)*9871.3);
  float w=.10+.20*h2;
  float x=abs(f-.5);
  float body=step(x,w)*(.35+.50*h);
  float tip=step(x,w*1.12)*(.35+.50*h+(1.-x/(w*1.12))*(.22+.42*h2));
  float wall=.20+.10*fract(sin(floor(c*3.)*17.7+seed)*331.7);
  return max(wall,max(body,tip*step(.35,h)))*hi;
}
void main_(){
  vec3 d=normalize(vD);
  vec3 c=mist(d);
  float lx=d.x*.2592-d.z*.9658;
  float lz=d.x*.9658+d.z*.2592;
  float gl=1.-.45*min(U.misc.w,1.);
  // slow cloud, torn along the lane
  vec2 cq=vec2(lx,lz)/(max(d.y,0.)+.16);
  vec4 n1=S(tN,cq*.055+vec2(U.cam.w*.0012,0.));
  vec4 n2=S(tN,cq*.17-vec2(U.cam.w*.0020,0.));
  float cl=ss(.38,.72,n1.w*.65+n2.w*.35);
  c*=mix(1.22,.62,cl*ss(.03,.30,d.y));
  // a moon at each end, so that nobody has it in their eyes alone
  vec3 M=normalize(vec3(0.,.235,1.));
  vec3 e=vec3(lx,d.y,abs(lz));
  float mr=acos(clamp(dot(e,M),-1.,1.));
  vec2 mp=vec2(e.x,e.y-M.y)*6.;
  float disc=ss(.158,.153,mr);
  float sea=S(tN,mp*.16+.31).w*.6+S(tN,mp*.45).w*.4;
  vec3 moon=mix(vec3(.66,.66,.58),vec3(1.05,1.02,.90),ss(.32,.66,sea))*(1.-.35*ss(.4,.8,cl));
  c=mix(c,moon*gl,disc*.86);
  c+=vec3(.34,.36,.31)*exp(-max(mr-.15,0.)*7.)*gl*.62;
  // other roofs, further and further off
  float az=atan2(lx,abs(lz))+step(0.,lz)*5.3;
  float s1=ss(.004,-.004,d.y-spire(az,5.2,3.7,.27));
  float s2=ss(.004,-.004,d.y-spire(az,3.1,8.1,.30)*.86);
  vec3 low=mist(vec3(d.x,0.,d.z));
  c=mix(c,mix(c,low,.55)*.74,s1*ss(-.02,.02,d.y));
  c=mix(c,low*mix(.42,.66,ss(.25,.0,d.y)),s2*ss(-.02,.02,d.y));
  c=mix(c,low,ss(.055,-.01,d.y));
  OUT=vec4(grain(tone(c),d*913.7)+vec3(1.,.985,.94)*over(c).x*.6,1.);
}`};
SH.bake={attr:[],vary:[['vQ','vec2']],tex:[],
vs:`void main_(){
  vec2 p=vec2(f_(VID&1)*4.-1.,f_(VID/2)*4.-1.);
  vQ=p*.5+.5;
  POS=vec4(p,.5,1.);
}`,
fs:COMMON+`
float h3(vec3 p){ vec3 a=fract(p*.1031); a+=dot(a,a.zyx+31.32); return fract((a.x+a.y)*a.z); }
vec3 h33(vec3 p){ vec3 a=fract(p*vec3(.1031,.1030,.0973)); a+=dot(a,a.yxz+33.33); return fract((a.xxy+a.yxx)*a.zyx)*2.-1.; }
float n3(vec3 p){ // gradient noise: no visible lattice, unlike value noise
  vec3 i=floor(p);
  vec3 f=fract(p);
  vec3 u=f*f*f*(f*(f*6.-15.)+10.);
  float a=mix(mix(dot(h33(i),f),dot(h33(i+vec3(1.,0.,0.)),f-vec3(1.,0.,0.)),u.x),mix(dot(h33(i+vec3(0.,1.,0.)),f-vec3(0.,1.,0.)),dot(h33(i+vec3(1.,1.,0.)),f-vec3(1.,1.,0.)),u.x),u.y);
  float b=mix(mix(dot(h33(i+vec3(0.,0.,1.)),f-vec3(0.,0.,1.)),dot(h33(i+vec3(1.,0.,1.)),f-vec3(1.,0.,1.)),u.x),mix(dot(h33(i+vec3(0.,1.,1.)),f-vec3(0.,1.,1.)),dot(h33(i+vec3(1.,1.,1.)),f-vec3(1.,1.,1.)),u.x),u.y);
  return clamp(.5+mix(a,b,u.z)*.85,0.,1.);
}
float puff(vec3 p){ return 1.-abs(n3(p)*2.-1.)*1.6; }
float fb(vec3 p){ return puff(p)*.50+puff(p*2.13+7.)*.27+puff(p*4.4+3.)*.15+puff(p*9.1+9.)*.08; }
float cloud(vec3 p){
  float hh=(p.y-900.)/1900.;
  float far=length(p.xz);
  float m=n3(vec3(p.x*.00040+40.,3.5,p.z*.00040+17.))*.70+n3(vec3(p.x*.00135,9.5,p.z*.00135))*.30;
  float base=ss(.60,.78,m+.085*ss(9000.,23000.,far))*(1.-ss(.80,.93,dot(normalize(p),U.sun.xyz)));
  float d=base*1.10-hh*1.30-.20;
  if(d<-.34){ return 0.; }
  d+=(fb(p*.0019)-.62)*.95;
  return sat(d*5.)*ss(0.,.07,hh)*ss(.0,.06,base);
}
float ridge(float n){ float a=abs(n*2.-1.); return 1.-sqrt(a*a+.004)*1.7; }
float land(vec2 p){
  float r=length(p);
  float az=atan2(p.x,-p.y);
  float a=az;
  if(a<0.){ a+=6.28318; }
  float low=ss(1.28,1.45,a)*ss(2.10,1.75,a)*60.;
  float high=(.30+.70*ss(.15,1.0,a)*ss(6.15,5.2,a))*(.62+.38*sin(a*3.+1.))*640.;
  float wob=n3(vec3(p*.0019,2.));
  float rise=ss(1330.,2350.,r+(wob-.5)*620.);
  float rg=ridge(n3(vec3(p*.00125+wob*.35,1.)));
  float r2=ridge(n3(vec3(p*.0036+rg*.22,5.)));
  float r3=ridge(n3(vec3(p*.0095+r2*.18,8.)));
  float m=.34+rg*.44+r2*.20+r3*.055;
  return low*rise*(.72+.25*rg+.06*r2)+high*rise*m-4.;
}
void main_(){
  float az=(mix(U.misc.y,U.misc.z,vQ.x)-.5)*6.28318;
  float el=pow(vQ.y,1.5)*1.5708;
  vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
  vec3 L=U.sun.xyz;
  vec3 c=skyBase(d,L);
  // thin high streaks
  vec2 ci=d.xz/(d.y+.12);
  float cir=ss(.55,.95,n3(vec3(ci.x*1.2+ci.y*.4,ci.y*5.,1.))*.6+n3(vec3(ci.x*4.,ci.y*15.,4.))*.4);
  c=mix(c,vec3(.10,.13,.20),cir*.30*ss(.05,.3,d.y));
  float al=0.;
  float t0=900./max(d.y,.012);
  float t1=min(3000./max(d.y,.012),t0+26000.);
  if(d.y>.012){
    float dt=(t1-t0)/72.;
    float t=t0+dt*h3(vec3(vQ*4096.,1.));
    float tr=1.;
    vec3 acc=vec3(0.);
    for(int i=0;i<72;i++){
      vec3 p=d*t;
      float de=cloud(p);
      if(de>.01){
        float sh=cloud(p+L*110.)*.9+cloud(p+L*300.)*1.0+cloud(p+L*700.)*.8;
        float lum=exp(-sh*.95);
        float hh=sat((p.y-900.)/1600.);
        float g=max(dot(d,L),0.);
        vec3 lc=vec3(.010,.014,.026)*(.6+.8*hh)+vec3(.16,.21,.33)*lum*(.35+1.3*pow(g,4.));
        float ab=1.-exp(-de*dt*.02);
        acc+=lc*ab*tr;
        tr*=1.-ab;
      }
      if(tr<.02){ break; }
      t+=dt*(1.35-.6*step(.01,de));
    }
    float fade=exp(-t0*.000028);
    al=(1.-tr)*fade*ss(.012,.035,d.y);
    c=c*(1.-al)+acc*fade*ss(.012,.035,d.y);
  }
  // cliffs: march the height field, keep the closest miss so edges fade over one texel
  if(d.y<.45){
    float cl=length(d.xz);
    float t=1290.;
    float hit=0.;
    float gap=0.;
    float best=9.;
    float bt=1290.;
    for(int i=0;i<190;i++){
      vec2 p=d.xz/cl*t;
      gap=d.y/cl*t-land(p);
      if(gap<0.){ hit=1.; break; }
      if(gap/t<best){ best=gap/t; bt=t; }
      t+=max(gap*.30,2.+t*.0008);
      if(t>4400.){ break; }
    }
    float cov=max(hit,1.-sat(best/.0022));
    if(cov>.0){
      t=mix(bt,t+gap*.3,hit);
      vec2 p=d.xz/cl*t;
      float h=land(p);
      float w=5.;
      vec3 n=normalize(vec3(h-land(p+vec2(w,0.)),w,h-land(p+vec2(0.,w))));
      float veg=n3(vec3(p*.050,h*.04));
      float leaf=n3(vec3(p*.16,h*.12));
      n=normalize(n+(vec3(veg,leaf,n3(vec3(p*.11,h*.09+7.)))-.5)*.85);
      float hollow=h-(land(p+vec2(45.,0.))+land(p-vec2(45.,0.))+land(p+vec2(0.,45.))+land(p-vec2(0.,45.)))*.25;
      float ao=sat(.62+hollow*.016)*(.55+.75*leaf);
      float a=az;
      if(a<0.){ a+=6.28318; }
      vec3 alb=mix(vec3(.12,.085,.045),mix(vec3(.018,.050,.012),vec3(.100,.150,.022),sat(veg*1.5-.25)),1.);
      alb=mix(alb,vec3(.085,.075,.058),ss(.42,.20,n.y)*.45);
      float nl=sat(dot(n,L)*.9+.1);
      vec3 m=alb*(vec3(1.6,1.25,.80)*nl*1.55*sat(.45+ao)+vec3(.28,.40,.58)*(.4+.6*n.y)*ao*.85);
      float sw=pow(max(dot(d,L),0.),3.);
      vec3 air=mix(vec3(.022,.032,.060),vec3(.10,.12,.18),sw);
      float fog=(1.-exp(-(t-1000.)*.00024))*.85+exp(-h*.013)*.42*(.6+.8*n3(vec3(p*.006,h*.01)));
      m=mix(m,air*1.05,sat(fog));
      c=mix(c,m,cov);
      al=max(al*(1.-cov),cov);
    }
  }
  OUT=vec4(sqrt(clamp(c/1.3,vec3(0.),vec3(1.))),al);
}`};





/* ---- SPELLS ------------------------------------------------------- */
// Sparks, flames, smoke, star motes, ash, glows: each solved from its birth record; the CPU only uploads newborns.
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

// Strands: lightning, flame trails, silk and threads of light. Every piece is a view-facing slip between two points.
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

/* A comet: one clean ribbon of moving light. Three flat tones with crisp edges, the brightest at the front, and a tail that is eaten away by its own current.
   iA=(point, half width) iB=(next point, half width) iD=(way it runs there, age) iE=(the same, next) iC=(colour, seed) */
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
  float x=abs(vQ.x);
  float u=vQ.y;
  float t=U.cam.w;
  float sd=vQ.w*7.3;
  vec4 a=S(tN,vec2(u*.55-t*1.35+sd,vQ.x*.11+sd));
  vec4 b=S(tN,vec2(u*1.25-t*2.6+sd*1.7,vQ.x*.24-sd));
  float n=a.w*.62+b.w*.38;
  float px=max(fwidth(vQ.x),.02);
  float eat=(n-.40)*(.20+u*1.7)+u*u*.62;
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
  float al=rim*(1.-ss(.78,1.,u));
  OUT=vec4(glo(col)*al*mix(.55,1.,body),al*mix(.10,.72,body));
}`};
/* A beam: a rope of light under pressure. A white heart, a fast current, two strands wound round it, and a frayed skin. iA=(from, half width) iB=(to, power 0..1) iC=(colour, seed) iM=(length, kind, age, 0) kind 1 is only the line of sight before it */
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
/* The place where things stop. A pane of slow air: rings that hardly move, and a brighter one from wherever something was caught. iA=(centre, radius) iB=(right, age) iC=(colour, strength) iM=(caught x, caught y, since, 0) */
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
// A flash: a crisp star and ring that is gone before you can look at it. iB=(age 0..1, turn, points, kind)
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
  vec3 col=(c*1.35*st+(c*.6+vec3(1.9))*st2)*k0;
  float al=max(st*.85,ss(.30,.0,r/max(sz,.01)-.55)*.0)*k0;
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
  float ray=ss(.20+rn*1.15,.12,r);
  float ray2=ss(.10+rn*.55,.04,r);
  col+=(c*.95*ray+(c*.8+vec3(.75))*ray2)*k3;
  al+=ray*.8*k3;
  // the ring that closes on you: thin, and white when the moment has come
  float jag=(S(tN,vec2(a*.955+U.cam.w*.4,U.cam.w*.7)).w-.5)*.05;
  float tr=ss(t*.8+.022,t*.8,abs(r-.88+jag));
  float ti=ss(t*.45+.02,t*.45,abs(r-.88));
  float dk=ss(t+.07,t+.01,abs(r-.88+jag));
  col+=(c*1.15*tr+vec3(2.0)*ti*vB.y)*k2;
  al+=max(dk*.55,tr)*k2;
  OUT=vec4(glo(col),sat(al));
}`};

// A burning mass worked out through its whole depth along each line of sight, not a picture of one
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
  OUT=vec4((tone(acc)+over(acc)*1.3)*vC.w,a*vC.w*mix(.92,.55,glow*(1.-age)));
}`};

// Rose windows of light: the mark every spell writes. Laid over the land or hung in the air.
SH.sigil={attr:[['aG','vec2',0],['iA','vec4',1],['iQ','vec4',1],['iC','vec4',1],['iM','vec4',1]],vary:[['vQ','vec2'],['vC','vec4'],['vM','vec4']],tex:['tN','tC'],blend:1,
vs:COMMON+LAND+`
vec3 turn(vec3 v,vec4 q){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main_(){
  vec3 P=iA.xyz+turn(vec3(aG.x,0.,aG.y)*iA.w,iQ);
  float kind=floor(iM.x);
  float drape=step(.25,fract(iM.x));
  vec2 bq=P.xz-vec2(2.,-60.);
  float on_=step(abs(dot(bq,vec2(.3814,-.9244))),9.55)*step(abs(dot(bq,vec2(.9244,.3814))),6.05);
  P.y=mix(P.y,max(mix(landY(P.xz),11.12,on_)+.05+.012*length(P-U.cam.xyz)*.25,-50.),drape);
  vQ=aG;
  vC=iC;
  vM=vec4(kind,iM.y,iM.z,iM.w);
  POS=U.vp*vec4(P,1.);
}`,
fs:COMMON+`
float ln(float d,float w,float px){ return ss(w+px*1.4,w,abs(d))+.30*exp(-abs(d)*26.); }
void main_(){
  float r=length(vQ);
  float a=atan2(vQ.y,vQ.x);
  float px=max(fwidth(vQ.x)+fwidth(vQ.y),.001);
  float wr=vM.y;
  float turn_=vM.z;
  float N=max(vM.w,3.);
  float k=vM.x;
  vec4 nn=S(tN,vec2(a*.4775,r*.5-U.cam.w*.05));
  vec4 n2=S(tN,vQ*.55);
  float g=0.;
  float fill=0.;
  float w=.0065;
  // tracery: overlapping circles folded round the wheel, a pointed star, a lamp flame at the heart
  float s1=6.28318/N;
  float a1=md(a+turn_+s1*.5,s1)-s1*.5;
  vec2 p1=vec2(cos(a1),sin(a1))*r;
  float c1=length(p1-vec2(.56,0.))-.29;
  g+=ln(c1,w,px)*step(r,.88);
  g+=ln(length(p1-vec2(.56,0.))-.12,w*.8,px)*.8;
  fill+=ss(.0,-.06,c1)*.20;
  float a2=md(a-turn_*1.6,s1)-s1*.5;
  vec2 p2=vec2(cos(a2),sin(a2))*r;
  g+=ln(dot(p2,vec2(cos(s1*.92),sin(s1*.92)))-.31+abs(p2.y)*.35,w,px)*step(r,.60)*step(.20,r)*.8;
  g+=ln(r-.965,w*1.7,px)+ln(r-.885,w,px)+ln(r-.235,w,px);
  float tk=md(a*N*6./6.28318-turn_*4.,1.)-.5;
  g+=ss(.20,.12,abs(tk))*ss(.026,.018,abs(r-.925))*(.55+.45*step(.5,md(floor(a*N*6./6.28318-turn_*4.),2.)));
  vec2 fq=vec2(vQ.x,vQ.y);
  float fy=fq.y+.03;
  g+=ln(length(vec2(fq.x*(1.55+fy*4.),fy))-.105,w,px)*step(r,.21);
  // it is written: from the rim inward, chased by a bright point
  float ord=(1.-r)*.55+md(a/6.28318+turn_*.1,1.)*.45;
  float vis=ss(0.,.03,wr*1.08-ord);
  float tip=exp(-abs(wr*1.08-ord)*34.)*step(wr,.995)*step(r,1.);
  vec3 col=(vC.xyz*(g*1.25+fill*(.6+.8*nn.w))+vC.xyz*pow(sat(g*.72),4.)*.9)*vis+vC.xyz*tip*2.2*step(.2,r)*g;
  float rose=step(k,.5)*step(r,1.);
  col*=rose;
  float al=rose*fill*.10*vis;
  // 1 shock: a torn ring of force running outward. wr is its age
  float f1=step(.5,k)*step(k,1.5);
  float er=ss(.70+.30*wr,.99,r)*ss(1.,.97,r);
  col+=vC.xyz*(er*(.4+2.0*ss(.35,.75,nn.w*.6+n2.w*.4))+ss(.03,.0,abs(r-.97))*2.)*(1.-wr)*(1.-wr)*f1;
  // 2 frost: six-fold ferns that creep outward as wr grows
  float f2=step(1.5,k)*step(k,2.5);
  float af=abs(md(a+.5236,1.0472)-.5236);
  float br=abs(md(r*7.5-af*r*13.,1.)-.5);
  float fe=ss(.055,.0,af*r)+ss(.17,.05,br)*ss(.34,.02,af)*.9;
  fe=fe*ss(0.,.10,wr*1.05-r-(n2.w-.5)*.2);
  col+=vC.xyz*(fe*.85+.14*ss(0.,.25,wr-r)*(.4+n2.z))*step(r,1.)*f2;
  // 3 a warning: where the enemy is about to strike
  float f3=step(2.5,k)*step(k,3.5);
  col+=vC.xyz*(ln(r-.97,.014,px)*1.4+ss(wr,wr-.02,r)*(.13+.10*n2.w)+ss(.05,.0,abs(r-wr))*1.2)*step(r,1.)*f3;
  al+=ss(1.,.9,r)*.20*f3;
  // 4 a pool of light
  float f4=step(3.5,k)*step(k,4.5);
  col+=vC.xyz*pow(sat(1.-r),2.)*1.2*f4;
  // 5 a six-sided stone, lit from its edges. wr is how full it is
  float f6=step(4.5,k);
  float hx=max(abs(vQ.x),abs(vQ.x)*.5+abs(vQ.y)*.866)/.80;
  col+=vC.xyz*((ln(hx-.97,.022,px)*1.25+wr*(.30+.70*pow(sat(hx),4.))*(.75+.5*n2.w)))*step(hx,1.03)*f6;
  al+=ss(1.,.95,hx)*.22*f6*step(.01,wr);
  OUT=vec4(glo(col*vC.w),sat(al)*vC.w);
}`};

// The ward: a dome of leaded glass that rings where it is struck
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
// Swarms: one line of numbers from the game becomes hundreds of sparks here. Nothing about them is ever stored or updated.
// iB=(way they lean, life)  iK=(size, kind, drag, weight)  iC=(colour, share that is used)  iM=(speed, radius, shape, turn)
// shapes: 0 a burst, 1 a ring along the ground, 2 a rising whirl, 3 a line, 4 drawn inward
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
SH.rays={aux:1,attr:[],vary:[['vQ','vec2']],tex:['tS'],vs:FULL,
fs:COMMON+`
vec3 pick(vec2 p){ vec2 u=clamp(p,vec2(.003),vec2(.997)); vec3 c=SL(tS,vec2(u.x,FY(u.y)),0.).xyz; c=min(c,vec3(1.15)); return c*c*ss(.48,.96,dot(c,vec3(.33,.5,.17))); }
vec3 hotp(vec2 p){ vec2 u=clamp(p,vec2(.003),vec2(.997)); vec3 c=SL(tS,vec2(u.x,FY(u.y)),0.).xyz; float m=max(c.x,max(c.y,c.z)); return c/max(m,.01)*min(max(m-.88,0.)*1.1,2.2); }
void main_(){
  vec2 px=vec2(U.fw.w,U.fw.w*U.misc.x);
  vec3 c=(hotp(vQ+px*vec2(-1.,-1.))+hotp(vQ+px*vec2(1.,-1.))+hotp(vQ+px*vec2(-1.,1.))+hotp(vQ+px))*.25;
  vec2 st=(U.post.zw-vQ)*.075*step(U.post.z,5.);
  vec3 acc=vec3(0.);
  float w=1.;
  for(int i=1;i<11;i++){ acc+=pick(vQ+st*f_(i))*w; w*=.86; }
  OUT=vec4(c*.62+acc*.125*(1.-.72*min(U.post.x*1.8,1.))*step(U.post.z,5.),1.);
}`};

// The glow: a ladder of ever smaller pictures, down and back up, so it is tight at the heart and wide at the edge
SH.down={aux:1,attr:[],vary:[['vQ','vec2']],tex:['tX'],vs:FULL,
fs:COMMON+`
vec3 at(vec2 p){ vec2 u=clamp(p,vec2(.002),vec2(.998)); return SL(tX,vec2(u.x,FY(u.y)),0.).xyz; }
void main_(){
  vec2 t=vec2(fwidth(vQ.x),fwidth(vQ.y))*.5;
  vec3 c=at(vQ)*4.+at(vQ+t)+at(vQ-t)+at(vQ+vec2(t.x,-t.y))+at(vQ+vec2(-t.x,t.y));
  OUT=vec4(c*.125,1.);
}`};
SH.up={aux:1,blend:1,attr:[],vary:[['vQ','vec2']],tex:['tX'],vs:FULL,
fs:COMMON+`
vec3 at(vec2 p){ vec2 u=clamp(p,vec2(.002),vec2(.998)); return SL(tX,vec2(u.x,FY(u.y)),0.).xyz; }
void main_(){
  vec2 t=vec2(fwidth(vQ.x),fwidth(vQ.y))*1.6;
  vec3 c=at(vQ)*4.+(at(vQ+vec2(t.x,0.))+at(vQ-vec2(t.x,0.))+at(vQ+vec2(0.,t.y))+at(vQ-vec2(0.,t.y)))*2.+at(vQ+t)+at(vQ-t)+at(vQ+vec2(t.x,-t.y))+at(vQ+vec2(-t.x,t.y));
  OUT=vec4(c*.0625*.92,0.);
}`};

SH.post={attr:[],vary:[['vQ','vec2']],tex:['tS','tN','tB'],vs:FULL,
fs:COMMON+`
vec3 pic(vec2 q){ vec2 u=clamp(q,vec2(.001),vec2(.999)); return SL(tS,vec2(u.x,FY(u.y)),0.).xyz; }
void main_(){
  vec2 q=vQ;
  vec2 c=q-vec2(.5);
  float r2=dot(c,c);
  // a pressure wave: a lens of air that swells across the view and parts the colours at its lip
  vec2 sv=(q-U.sk.xy)*vec2(U.misc.x,1.);
  float sd=length(sv);
  vec2 sn=sv/max(sd,.0001)*vec2(1./U.misc.x,1.);
  float lip=ss(.16,.0,abs(sd-U.sk.z))*U.sk.w;
  q-=sn*lip*.085;
  float split=.0016*r2+lip*.006;
  vec2 dir=mix(c,sn,sat(lip*3.));
  float bl=max(U.post.x*.10,U.sun.w*.007)*ss(.10,.46,r2);
  vec3 col=vec3(pic(q+dir*split).x,pic(q).y,pic(q-dir*split).z);

  // brighter than white: keep the colour, and only the very heart burns out
  float top=max(col.x,max(col.y,col.z));
  // pale light burns to white; coloured light holds on to its colour
  float pale=1.-ss(.12,.55,1.-min(col.x,min(col.y,col.z))/max(top,.01));
  vec3 hue=pow(max(col/max(top,1.),vec3(0.)),vec3(1.+.75*ss(1.,3.2,top)));
  col=mix(min(col,vec3(1.)),hue,.86*(1.-pale));
  col=mix(col,vec3(1.,.985,.95),(1.-exp(-max(top-1.02,0.)*mix(.11,1.1,pale)))*mix(.72,1.,pale));
  vec3 gl=SL(tB,vec2(q.x,FY(q.y)),0.).xyz*.25;
  gl=vec3(1.)-exp(-gl);
  col=1.-(1.-col)*(1.-clamp(gl*vec3(.95,.86,.92),vec3(0.),vec3(1.)));
  col=mix(col,col*col*(3.-2.*col),.30);
  float lum=dot(col,vec3(.3,.55,.15));
  col=mix(vec3(lum),col,mix(1.,1.12,ss(.25,.8,max(col.x,max(col.y,col.z)))));
  col*=mix(vec3(.93,1.,1.06),vec3(1.03,1.,.95),ss(.05,.60,lum));
  col=max(col-vec3(.010),vec3(0.))*1.03;
  col*=1.-.62*ss(.14,.62,r2);
  col+=(fract(sin(dot(vQ*vec2(913.,701.)+fract(U.cam.w)*vec2(3.1,7.7),vec2(12.9898,78.233)))*43758.5453)-.5)*.008;
  // the instant of impact, cut like a woodblock: two inks and nothing between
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
  col=mix(col,vec3(1.,.95,.86),sat(U.fx.x));
  col=mix(col,vec3(.16,.04,.30),U.post.y*ss(.04,.42,r2)*.85);
  OUT=vec4(col,1.);
}`};

/* ---- source adapters ---- */
const WT={float:'f32',int:'i32',vec2:'vec2f',vec3:'vec3f',vec4:'vec4f',mat4:'mat4x4f',void:''};
const glSize={float:1,vec2:2,vec3:3,vec4:4};
function toGLSL(sh,stage){
  const v=stage=='vs';let i=0;
  return `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
layout(std140) uniform UB{${UNI.map(([n,t])=>t+' '+n+';').join('')}} U;
${sh.tex.map(n=>`uniform sampler2D ${n};`).join('')}
#define S(t,p) texture(t,p)
#define SL(t,p,l) textureLod(t,p,l)
#define FY(y) (y)
#define atan2 atan
#define f_(x) float(x)
${v?sh.attr.map(([n,t])=>`layout(location=${i++}) in ${t} ${n};`).join('')+'\n#define POS gl_Position\n#define VID gl_VertexID':'out vec4 OUT;'}
${sh.vary.map(([n,t])=>`${v?'out':'in'} ${t} ${n};`).join('')}
${sh[stage]}
void main(){main_();}`;
}
function toWGSL(sh,stage){
  const v=stage=='vs';let i=0;
  const body=sh[stage]
    .replace(/^(float|vec[234]|void) (\w+)\(([^)]*)\)\s*\{/gm,(_,t,n,a)=>`fn ${n}(${a.trim()?a.split(',').map(p=>{const[q,m]=p.trim().split(' ');return m+':'+WT[q]}).join(','):''})${t=='void'?'':'->'+WT[t]}{`)
    .replace(/\b(float|int|vec[234]) (\w+)\s*=/g,(_,t,n)=>`var ${n}:${WT[t]}=`)
    .replace(/\b(vec[234])\(/g,'$1f(').replace(/\bf_\(/g,'f32(')
    .replace(/\bSL\((\w+),/g,'textureSampleLevel($1,smp,').replace(/\bS\((\w+),/g,'textureSample($1,smp,')
    .replace(/\bFY\(/g,'fy_(').replace(/^vec4 (r[012]);/gm,'var<private> $1:vec4f;');
  const at=sh.attr.map(([n,t])=>[n,WT[t],i++]);
  const vy=sh.vary.map(([n,t],j)=>`@location(${j}) ${n}:${WT[t]},`).join('');
  return `struct UB{${UNI.map(([n,t])=>n+':'+WT[t]+',').join('')}}
@group(0) @binding(0) var<uniform> U:UB;
@group(0) @binding(1) var smp:sampler;
${sh.tex.map((n,j)=>`@group(0) @binding(${j+2}) var ${n}:texture_2d<f32>;`).join('')}
fn fy_(y:f32)->f32{return 1.-y;}
${sh.vary.map(([n,t])=>`var<private> ${n}:${WT[t]};`).join('')}
struct VO{@builtin(position) p:vec4f,${vy}}
${v?at.map(([n,t])=>`var<private> ${n}:${t};`).join('')+'var<private> POS:vec4f;var<private> VID:i32;':'var<private> OUT:vec4f;'}
${body}
${v?`@vertex fn main(@builtin(vertex_index) vi:u32${at.map(([n,t,l])=>`,@location(${l}) a_${n}:${t}`).join('')})->VO{
VID=i32(vi);${at.map(([n])=>`${n}=a_${n};`).join('')}main_();var o:VO;o.p=POS;${sh.vary.map(([n])=>`o.${n}=${n};`).join('')}return o;}`
:`@fragment fn main(o:VO)->@location(0) vec4f{${sh.vary.map(([n])=>`${n}=o.${n};`).join('')}main_();return OUT;}`}`;
}

/* =====================================================================
   BACKENDS. Same small interface: tex, target, vbuf, ibuf, write,
   programs, bakeTile, frame(list).
   ===================================================================== */
const max2=x=>Math.max(2,x);
const UFLOATS=UNI.reduce((a,[,t])=>a+(t=='mat4'?16:4),0),SHM=2048, MSAA=4;
function layouts(sh){ // attribute byte offsets per buffer slot
  const off=[0,0];
  const at=sh.attr.map(([n,t,b],i)=>{const o=off[b];off[b]+=glSize[t]*4;return{loc:i,size:glSize[t],slot:b,off:o}});
  return{at,stride:off};
}
class GLBackend{
  static async make(cv){
    const gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance',desynchronized:true});
    if(!gl)throw Error('WebGL2 is not available');
    const b=new GLBackend;b.gl=gl;b.cv=cv;b.name='WebGL2';b.zo=false;b.tx={};b.pr={};
    b.ub=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,b.ub);gl.bufferData(gl.UNIFORM_BUFFER,UFLOATS*4,gl.DYNAMIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,b.ub);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    b.hdr=gl.getExtension('EXT_color_buffer_float')?gl.R11F_G11F_B10F:gl.getExtension('EXT_color_buffer_half_float')?gl.RGBA16F:gl.RGBA8;b.tq=gl.getExtension('EXT_disjoint_timer_query_webgl2');b.ms_={};b.qs=[];
    b.maxTex=gl.getParameter(gl.MAX_TEXTURE_SIZE);b.ms=Math.min(MSAA,gl.getParameter(gl.MAX_SAMPLES));
    return b;
  }
  shadow(){const gl=this.gl;this.sd=this.rt(SHM,SHM,1);this.tx.tD=this.sd.t;const d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,SHM,SHM);gl.bindFramebuffer(gl.FRAMEBUFFER,this.sd.f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d)}
  async programs(shs){
    const gl=this.gl,par=gl.getExtension('KHR_parallel_shader_compile'),jobs=[];
    for(const n in shs){
      const sh=shs[n],p=gl.createProgram();
      const sd=['vs','fs'].map((s,i)=>{const o=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(o,toGLSL(sh,s));gl.compileShader(o);gl.attachShader(p,o);return o});
      gl.linkProgram(p);jobs.push({n,sh,p,sd});
    }
    for(const j of jobs){
      if(par)while(!gl.getProgramParameter(j.p,par.COMPLETION_STATUS_KHR)){if(gl.isContextLost())throw Error('context lost');await new Promise(r=>setTimeout(r,8))}
      if(!gl.getProgramParameter(j.p,gl.LINK_STATUS))throw Error(j.n+': '+j.sd.map(s=>gl.getShaderInfoLog(s)).join(' ')+gl.getProgramInfoLog(j.p));
      gl.useProgram(j.p);gl.uniformBlockBinding(j.p,gl.getUniformBlockIndex(j.p,'UB'),0);
      j.sh.tex.forEach((t,i)=>gl.uniform1i(gl.getUniformLocation(j.p,t),i));
      this.pr[j.n]={p:j.p,sh:j.sh,vao:new Map,...layouts(j.sh)};
    }
  }
  tex(name,size,mips){
    const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,mips.length,gl.RGBA8,size,size);
    mips.forEach((m,i)=>gl.texSubImage2D(gl.TEXTURE_2D,i,0,0,size>>i,size>>i,gl.RGBA,gl.UNSIGNED_BYTE,m));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);this.tx[name]=t;
  }
  rt(w,h,clamp,fmt=this.gl.RGBA8){
    const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,fmt,w,h);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    if(clamp){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
    return{t,f,w,h};
  }
  bones(name,w,h){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,w,h);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);this.tx[name]=t;this.bw=w;this.bh=h}
  setBones(name,a){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,this.tx[name]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,this.bw,this.bh,gl.RGBA,gl.HALF_FLOAT,a)}
  pano(w,h){this.pn=this.rt(w,h);this.tx.tP=this.pn.t}
  bakeTile(x,w,U){
    const gl=this.gl;this.uni(U);gl.bindFramebuffer(gl.FRAMEBUFFER,this.pn.f);gl.viewport(x,0,w,this.pn.h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    gl.useProgram(this.pr.bake.p);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);gl.flush();
  }
  async sync(){const gl=this.gl,s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();while(gl.clientWaitSync(s,0,0)==gl.TIMEOUT_EXPIRED)await new Promise(r=>setTimeout(r,4));gl.deleteSync(s)}
  target(w,h){
    const gl=this.gl;
    if(this.sc){for(const o of[this.sc,...this.lv]){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}gl.deleteFramebuffer(this.mf);gl.deleteRenderbuffer(this.cr);gl.deleteRenderbuffer(this.dr)}
    this.sc=this.rt(w,h,1,this.hdr);this.tx.tS=this.sc.t;this.lv=[2,3,4,5,6].map(k=>this.rt(max2(w>>k),max2(h>>k),1,this.hdr));this.tx.tB=this.lv[0].t;
    this.cr=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,this.cr);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,this.ms,this.hdr,w,h);
    this.dr=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,this.dr);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,this.ms,gl.DEPTH_COMPONENT24,w,h);
    this.mf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.mf);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,this.cr);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.dr);
  }
  buf(kind,data){const gl=this.gl,b=gl.createBuffer();gl.bindVertexArray(null);b.k=kind=='i'?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER;gl.bindBuffer(b.k,b);gl.bufferData(b.k,data,kind=='d'?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);return b}
  write(b,off,data){const gl=this.gl;gl.bindBuffer(b.k,b);gl.bufferSubData(b.k,off,data)}
  uni(U){const gl=this.gl;gl.bindBuffer(gl.UNIFORM_BUFFER,this.ub);gl.bufferSubData(gl.UNIFORM_BUFFER,0,U)}
  // how long the graphics chip spent on each part, when the browser will say
  clock(n){const gl=this.gl,q=this.tq;if(!this.meter||!q)return;if(this.cq){gl.endQuery(q.TIME_ELAPSED_EXT);this.cq=0}if(n&&this.qs.length<24){const o=gl.createQuery();gl.beginQuery(q.TIME_ELAPSED_EXT,o);this.cq=1;this.qs.push([n,o])}
    if(!n)while(this.qs.length&&gl.getQueryParameter(this.qs[0][1],gl.QUERY_RESULT_AVAILABLE)){const[k,o]=this.qs.shift();if(!gl.getParameter(q.GPU_DISJOINT_EXT))this.ms_[k]=(this.ms_[k]??0)*.9+gl.getQueryParameter(o,gl.QUERY_RESULT)/1e7;gl.deleteQuery(o)}}
  frame(U,list,cast){
    const gl=this.gl;this.uni(U);this.clock('Shadows');
    if(cast){gl.bindFramebuffer(gl.FRAMEBUFFER,this.sd.f);gl.viewport(0,0,SHM,SHM);gl.depthMask(true);gl.clearColor(1,1,1,1);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);gl.clearColor(0,0,0,1);for(const d of cast)this.draw(d)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.mf);gl.viewport(0,0,this.sc.w,this.sc.h);
    gl.depthMask(true);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);this.clock('World');let mg=0;
    for(const d of list){if(!mg&&this.pr[d.p].sh.blend){mg=1;this.clock('Magic')}this.draw(d)}this.clock('Glow');
    gl.depthMask(true);gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.mf);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.sc.f);
    gl.blitFramebuffer(0,0,this.sc.w,this.sc.h,0,0,this.sc.w,this.sc.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
    gl.disable(gl.DEPTH_TEST);const L=this.lv,to=(o,p,t)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.viewport(0,0,o.w,o.h);this.tx.tX=t;this.draw({p,n:3})};to(L[0],'rays');for(let i=1;i<L.length;i++)to(L[i],'down',L[i-1].t);for(let i=L.length-1;i>0;i--)to(L[i-1],'up',L[i].t);this.clock('Finish');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.cv.width,this.cv.height);
    this.draw({p:'post',n:3});gl.enable(gl.DEPTH_TEST);this.clock();
  }
  draw(d){
    const gl=this.gl,p=this.pr[d.p],m=p.sh.strip?gl.TRIANGLE_STRIP:gl.TRIANGLES;
    if(d.inst===0||!d.n)return;
    gl.useProgram(p.p);p.sh.tex.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.tx[t])});gl.activeTexture(gl.TEXTURE0);
    if(p.sh.blend){gl.enable(gl.BLEND);gl.depthMask(false)}else{gl.disable(gl.BLEND);gl.depthMask(true)}
    let va=p.vao.get(d.key||0);
    if(!va){
      va=gl.createVertexArray();gl.bindVertexArray(va);
      for(const a of p.at){gl.bindBuffer(gl.ARRAY_BUFFER,d.vb[a.slot]);gl.enableVertexAttribArray(a.loc);gl.vertexAttribPointer(a.loc,a.size,gl.FLOAT,false,p.stride[a.slot],a.off+(a.slot?(d.ioff||0):0));gl.vertexAttribDivisor(a.loc,a.slot)}
      if(d.ib)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,d.ib);p.vao.set(d.key||0,va);
    }else gl.bindVertexArray(va);
    if(d.ib)gl.drawElementsInstanced(m,d.n,gl.UNSIGNED_SHORT,0,d.inst||1);else gl.drawArraysInstanced(m,0,d.n,d.inst||1);
    gl.bindVertexArray(null);
  }
  kill(){this.gl.getExtension('WEBGL_lose_context')?.loseContext()}
}
class GPUBackend{
  static async make(cv){
    const ad=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'});
    if(!ad)throw Error('WebGPU is not available');
    const has=f=>ad.features.has(f),dev=await ad.requestDevice({requiredFeatures:['rg11b10ufloat-renderable','timestamp-query'].filter(has)}),b=new GPUBackend;b.hdr=has('rg11b10ufloat-renderable')?'rg11b10ufloat':'rgba16float';b.ms_={};if(has('timestamp-query')){b.qs=dev.createQuerySet({type:'timestamp',count:8});b.qb=dev.createBuffer({size:64,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC});b.qr=dev.createBuffer({size:64,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST})}
    b.dev=dev;b.cv=cv;b.name='WebGPU';b.zo=true;b.vw={};b.pr={};b.bg={};
    b.cx=cv.getContext('webgpu');if(!b.cx)throw Error('No WebGPU canvas');
    b.fmt=navigator.gpu.getPreferredCanvasFormat();b.cx.configure({device:dev,format:b.fmt,alphaMode:'opaque'});
    b.ub=dev.createBuffer({size:UFLOATS*4,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
    b.smp=dev.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear',addressModeU:'repeat',addressModeV:'repeat'});
    b.maxTex=dev.limits.maxTextureDimension2D;
    return b;
  }
  async programs(shs){
    const D=this.dev;
    await Promise.all(Object.entries(shs).map(async([n,sh])=>{
      const V=GPUShaderStage.VERTEX,F=GPUShaderStage.FRAGMENT;
      const bl=D.createBindGroupLayout({entries:[{binding:0,visibility:V|F,buffer:{}},{binding:1,visibility:V|F,sampler:{}},...sh.tex.map((_,i)=>({binding:i+2,visibility:V|F,texture:{}}))]});
      const{at,stride}=layouts(sh),scene=n!='post'&&n!='bake'&&!sh.aux,buffers=[0,1].map(s=>({arrayStride:stride[s],stepMode:s?'instance':'vertex',attributes:at.filter(a=>a.slot==s).map(a=>({shaderLocation:a.loc,offset:a.off,format:a.size>1?'float32x'+a.size:'float32'}))}));
      const mod=s=>D.createShaderModule({code:toWGSL(sh,s),label:n+'.'+s});
      const slots=[0,1].filter(s=>stride[s]);
      const pipe=await D.createRenderPipelineAsync({label:n,layout:D.createPipelineLayout({bindGroupLayouts:[bl]}),
        vertex:{module:mod('vs'),entryPoint:'main',buffers:slots.map(s=>buffers[s])},
        fragment:{module:mod('fs'),entryPoint:'main',targets:[{format:n=='post'?this.fmt:n=='bake'||sh.dep?'rgba8unorm':this.hdr,...(sh.blend?{blend:{color:{srcFactor:'one',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}}:{})}]},
        primitive:{topology:sh.strip?'triangle-strip':'triangle-list'},
        ...(sh.dep?{depthStencil:{format:'depth24plus',depthCompare:'less-equal',depthWriteEnabled:true}}:scene?{multisample:{count:MSAA},depthStencil:{format:'depth24plus',depthCompare:'less-equal',depthWriteEnabled:!sh.blend}}:{})});
      this.pr[n]={pipe,bl,sh,slots};
    }));
  }
  tex(name,size,mips){
    const t=this.dev.createTexture({size:[size,size],mipLevelCount:mips.length,format:'rgba8unorm',usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});
    mips.forEach((m,i)=>this.dev.queue.writeTexture({texture:t,mipLevel:i},m,{bytesPerRow:(size>>i)*4},[size>>i,size>>i]));this.vw[name]=t.createView();
  }
  shadow(){this.sd=this.rt(SHM,SHM);this.vw.tD=this.sd.createView();this.sz=this.dev.createTexture({size:[SHM,SHM],format:'depth24plus',usage:GPUTextureUsage.RENDER_ATTACHMENT}).createView()}
  rt(w,h,s=1,f='rgba8unorm'){return this.dev.createTexture({size:[w,h],sampleCount:s,format:f,usage:GPUTextureUsage.RENDER_ATTACHMENT|(s>1?0:GPUTextureUsage.TEXTURE_BINDING)})}
  bones(name,w,h){this.bt=this.dev.createTexture({size:[w,h],format:'rgba16float',usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});this.vw[name]=this.bt.createView();this.bw=w;this.bh=h}
  setBones(name,a){this.dev.queue.writeTexture({texture:this.bt},a,{bytesPerRow:this.bw*8},[this.bw,this.bh])}
  pano(w,h){this.pn=this.rt(w,h);this.pn.h=h;this.vw.tP=this.pn.createView()}
  bakeTile(x,w,U){
    const D=this.dev;D.queue.writeBuffer(this.ub,0,U);const e=D.createCommandEncoder(),p=e.beginRenderPass({colorAttachments:[{view:this.vw.tP,loadOp:'load',storeOp:'store'}]});
    p.setViewport(x,0,w,this.pn.h,0,1);p.setScissorRect(x,0,w,this.pn.h);this.draw(p,{p:'bake',n:3});p.end();D.queue.submit([e.finish()]);
  }
  sync(){return this.dev.queue.onSubmittedWorkDone()}
  target(w,h){
    this.sc?.destroy();this.lv?.forEach(t=>t.destroy());this.mc?.destroy();this.md?.destroy();
    this.sc=this.rt(w,h,1,this.hdr);this.mc=this.rt(w,h,MSAA,this.hdr);this.md=this.dev.createTexture({size:[w,h],sampleCount:MSAA,format:'depth24plus',usage:GPUTextureUsage.RENDER_ATTACHMENT});
    this.vw.tS=this.sc.createView();this.mcv=this.mc.createView();this.mdv=this.md.createView();
    this.lv=[2,3,4,5,6].map(k=>this.rt(max2(w>>k),max2(h>>k),1,this.hdr));this.lw=this.lv.map(t=>t.createView());this.vw.tB=this.lw[0];for(const k in this.bg)if(/^(rays|post|down|up)/.test(k))delete this.bg[k];
  }
  buf(kind,data){
    const size=typeof data=='number'?data:data.byteLength,b=this.dev.createBuffer({size:(size+3)&~3,usage:GPUBufferUsage.COPY_DST|(kind=='i'?GPUBufferUsage.INDEX:GPUBufferUsage.VERTEX)});
    if(typeof data!='number'){const n=new Uint8Array(size+3&~3);n.set(new Uint8Array(data.buffer,data.byteOffset,size));this.dev.queue.writeBuffer(b,0,n)}return b;
  }
  write(b,off,data){this.dev.queue.writeBuffer(b,off,data)}
  frame(U,list,cast){
    const D=this.dev;D.queue.writeBuffer(this.ub,0,U);const e=D.createCommandEncoder(),tm=this.meter&&this.qs&&!this.qw,tw=i=>tm?{timestampWrites:{querySet:this.qs,beginningOfPassWriteIndex:i*2,endOfPassWriteIndex:i*2+1}}:{};let p;
    if(cast){p=e.beginRenderPass({...tw(0),colorAttachments:[{view:this.vw.tD,loadOp:'clear',storeOp:'store',clearValue:[1,1,1,1]}],depthStencilAttachment:{view:this.sz,depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'discard'}});for(const d of cast)this.draw(p,d);p.end()}
    p=e.beginRenderPass({...tw(1),colorAttachments:[{view:this.mcv,resolveTarget:this.vw.tS,loadOp:'clear',storeOp:'discard',clearValue:[0,0,0,1]}],depthStencilAttachment:{view:this.mdv,depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'discard'}});
    for(const d of list)this.draw(p,d);p.end();
    const W_=this.lw,to=(i,n,j,t={})=>{p=e.beginRenderPass({...t,colorAttachments:[{view:W_[i],loadOp:n=='up'?'load':'clear',storeOp:'store'}]});this.vw.tX=W_[j];this.draw(p,{p:n,n:3,bk:n+j});p.end()};to(0,'rays',1,tw(2));for(let i=1;i<W_.length;i++)to(i,'down',i-1);for(let i=W_.length-1;i>0;i--)to(i-1,'up',i);
    p=e.beginRenderPass({...tw(3),colorAttachments:[{view:this.cx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store'}]});this.draw(p,{p:'post',n:3});p.end();
    if(tm){e.resolveQuerySet(this.qs,0,8,this.qb,0);e.copyBufferToBuffer(this.qb,0,this.qr,0,64);this.qw=1}D.queue.submit([e.finish()]);
    if(tm)this.qr.mapAsync(GPUMapMode.READ).then(()=>{const a=new BigInt64Array(this.qr.getMappedRange()),f=(n,i)=>{const v=Number(a[i*2+1]-a[i*2])/1e6;if(v>=0&&v<500)this.ms_[n]=(this.ms_[n]??v)*.9+v*.1};if(cast)f('Shadows',0);f('World and magic',1);f('Finish',3);const g=Number(a[6]-a[4])/1e6;if(g>=0&&g<500)this.ms_.Glow=(this.ms_.Glow??g)*.9+g*.1;this.qr.unmap();this.qw=0}).catch(()=>{});
  }
  draw(p,d){
    if(d.inst===0||!d.n)return;const r=this.pr[d.p];
    const bg=this.bg[d.bk||d.p]??=this.dev.createBindGroup({layout:r.bl,entries:[{binding:0,resource:{buffer:this.ub}},{binding:1,resource:this.smp},...r.sh.tex.map((t,i)=>({binding:i+2,resource:this.vw[t]}))]});
    p.setPipeline(r.pipe);p.setBindGroup(0,bg);r.slots.forEach((s,i)=>p.setVertexBuffer(i,d.vb[s],s?(d.ioff||0):0));
    if(d.ib){p.setIndexBuffer(d.ib,'uint16');p.drawIndexed(d.n,d.inst||1)}else p.draw(d.n,d.inst||1);
  }
  kill(){this.dev.destroy()}
}
