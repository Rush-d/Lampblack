/* =====================================================================
   SHADERS. One light from the surface, light that dances, candles baked into the stone, four spell lights.
   ===================================================================== */
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;
layout(std140) uniform F{mat4 vp;vec4 cam;vec4 rt;vec4 up;vec4 fw;vec4 sun;vec4 lp[4];vec4 lc[4];mat4 sv;vec4 ms;vec4 sk;};
#define T cam.w
#define sat(x) clamp(x,0.,1.)
#define ss smoothstep
`;
// ms = (dim, pixel height, flash, 0)   sk = shock on screen (u,v,radius,strength)
const SEA=`
vec3 sea(vec3 d){float y=d.y;vec3 c=mix(vec3(.010,.062,.086),vec3(.040,.215,.240),ss(-.15,.55,y));c=mix(c,vec3(.13,.52,.52),ss(.45,1.,y)*.8);c=mix(c,vec3(.003,.022,.036),ss(-.02,-.55,y));float s=max(dot(d,sun.xyz),0.);c+=vec3(.20,.42,.36)*pow(s,5.)*.55+vec3(.6,.9,.75)*pow(s,28.)*.5;return c*(1.-.45*ms.x);}
vec3 fog(vec3 c,vec3 d,float r,float k){return mix(sea(normalize(vec3(d.x,d.y*.55+.02,d.z))),c,exp(-r*k));}
`;
const LIGHTS_=`
uniform sampler2D tC;uniform sampler2D tN;
float caus(vec2 p){float a=texture(tC,p*.115+vec2(T*.013,T*.009)).r,b=texture(tC,p*.097+vec2(-T*.011,T*.012)+.37).r;float m=min(a,b);return m*m*3.4;}
vec3 spell(vec3 P,vec3 N,float w){vec3 o=vec3(0.);for(int i=0;i<4;i++){vec3 v=lp[i].xyz-P;float d2=dot(v,v),r=lp[i].w;float a=sat(1.-d2/(r*r));if(a>0.){o+=lc[i].xyz*a*a*max((dot(N,v)/sqrt(d2+.01)+w)/(1.+w),0.)/(1.+d2*.16);}}return o;}
`;
const OUT_=`
out vec4 O;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
const GL_={};
/* ---------- the court and everything that never moves ---------- */
GL_.still={v:HEAD+`
layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 aL;
out vec3 P;out vec3 N;out vec4 C;out vec3 L;flat out int K;
void main(){P=aP;N=aN.xyz;C=aC;L=aL.xyz*aL.xyz*3.;K=int(aN.w*127.+.5);if(K==6){float h=aL.w;P.x+=sin(T*.6+P.x*.3+P.y*.25)*h*h*3.4;P.z+=cos(T*.47+P.z*.4+P.y*.2)*h*h*2.6;}gl_Position=vp*vec4(P,1.);}`,
f:HEAD+SEA+LIGHTS_+`
in vec3 P;in vec3 N;in vec4 C;in vec3 L;flat in int K;uniform sampler2D tI;uniform sampler2DShadow tS;`+OUT_+`
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec3 V=cam.xyz-P;float r=length(V);V/=r;vec3 n=normalize(N),a=C.rgb*C.rgb;if(K==0||K==2)a*=.78;float ao=C.a,rough=.75,met=0.,wet=0.;vec3 em=vec3(0.);
  if(K==5||K==6){vec3 l=a*(.35+.65*max(dot(n,sun.xyz),0.))*vec3(.5,1.05,1.)*1.5+a*caus(P.xz*.5)*max(n.y,0.)*.8;l+=L*a*0.;vec3 e=vec3(1.7,.95,.42)*step(.985,C.a)*step(C.a,.995);O=vec4(fog(l+e*.20,-V,r,.024),1.);return;}
  vec3 an=abs(n);vec2 q=an.y>.6?P.xz:(an.x>an.z?P.zy:P.xy);
  vec4 t0=texture(tN,q*.21),t1=texture(tN,q*.73+.3);
  if(K==3){O=vec4(C.rgb*C.rgb*C.a*9.*(.86+.14*sin(T*9.+P.x*7.+P.z*5.)),1.);return;}
  if(K==0||K==2){
    float big=K==2?0.:1.;vec2 b=K==2?vec2(1.55,1.55):vec2(1.7,.86);vec2 g=q/b;if(an.y<.6||K==0)g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g);vec2 e=min(f,1.-f)*b;float jd=min(e.x,e.y)+(t1.g-.5)*.018;float nr=1.-ss(10.,34.,r);
    float j=(1.-ss(.008,.030,jd))*nr;float rn=h1(id);a*=(.80+.40*mix(.5,rn,nr))*(.62+.55*t0.r+.22*t1.r)*(1.-.62*j);
    float ed=ss(.085,.025,jd)*nr;a*=1.+.35*ed*(1.-j);
    a=mix(a,vec3(.050,.105,.085)*(.6+t1.r),ss(.54,.74,t0.b*.7+t1.b*.3+(1.-ao)*.25)*.55);
    n=normalize(n+(vec3(t1.r-.5,0.,t1.g-.5)*.40+vec3(t0.g-.5,0.,t0.b-.5)*.35)*(an.y>.6?1.:.6)*nr+(an.y>.6?vec3(0.):vec3(0.,(t1.b-.5)*.4,0.)));
    rough=mix(.72,.40,t0.g);
    if(an.y>.6&&P.y<.2){wet=ss(.44,.60,t0.b*.55+t1.g*.25+.16*ss(5.,1.5,abs(P.z))+.10);wet*=ss(9.5,6.,length(P.xz));}
    vec2 iu=P.xz/15.2+.5;if(an.y>.6&&max(abs(iu.x-.5),abs(iu.y-.5))<.5){float in_=P.y<.2?texture(tI,iu*vec2(.5,1.)).r:0.;in_*=.55+.45*t0.r;a=mix(a,vec3(.52,.34,.13),in_*.85);met=in_*.9;rough=mix(rough,.34,in_);wet*=1.-in_*.4;}
    if(K==2){vec2 c=vec2(P.x/9.7+.5,(abs(P.z)-5.6)/4.5+.5);if(n.y>.5){float in_=texture(tI,vec2(.5+c.x*.5,c.y)).r;in_*=.6+.4*t1.r;a=mix(a,vec3(.60,.40,.16),in_*.9);met=max(met,in_*.9);rough=mix(rough,.30,in_);}}
  }
  if(K==1){met=1.;rough=.36+.3*t1.r;a*=.65+.6*t0.r;a=mix(a,vec3(.040,.085,.080),ss(.50,.74,t1.b*.6+t0.g*.4)*.65);n=normalize(n+vec3(t1.r-.5,t1.g-.5,t1.b-.5)*.25);}
  if(K==4){rough=.9;a*=.8+.4*t1.r;}
  float nl=max(dot(n,sun.xyz),0.),sh=1.;
  if(P.y<.70&&an.y>.5){vec4 s=sv*vec4(P,1.);vec3 u=s.xyz*.5+.5;if(all(lessThan(abs(u.xy-.5),vec2(.495)))){float z=u.z-.004;sh=(texture(tS,vec3(u.xy+vec2(-.0011,-.0006),z))+texture(tS,vec3(u.xy+vec2(.0011,-.0004),z))+texture(tS,vec3(u.xy+vec2(0.,.0012),z)))/3.;}}
  float cs=caus(P.xz+P.y*.4);vec3 key=vec3(.80,1.02,.92)*nl*sh*(.42+cs*1.25)*(1.-.35*ms.x);
  vec3 amb=mix(vec3(.040,.085,.100),vec3(.16,.30,.31),n.y*.5+.5)*ao*(.45+.55*sh);
  vec3 sp=spell(P,n,.15);vec3 dif=a*(1.-met*.75);vec3 c=dif*(key*1.25+amb*1.2+L*ao*(.92+.08*sin(T*7.+P.x))+sp*1.15);
  vec3 R=reflect(-V,n);R.y=abs(R.y);float fr=pow(1.-max(dot(n,V),0.),4.);
  vec3 env=sea(R)*(.55+.45*ao)+L*.35+sp*.30;vec3 f0=mix(vec3(.035),a*1.5,met);
  if(wet>0.){vec2 w=(texture(tN,P.xz*.23+T*.013).rg+texture(tN,P.xz*.31-T*.016).gb-1.)*.09;vec3 nw=normalize(vec3(w.x,1.,w.y));R=reflect(-V,nw);R.y=abs(R.y);fr=.04+.96*pow(1.-max(dot(nw,V),0.),5.);vec3 wl=vec3(0.);for(int i=0;i<4;i++){vec3 d=lp[i].xyz-P;float dl=length(d);d.y*=.45;wl+=lc[i].xyz*pow(max(dot(normalize(vec3(R.x,R.y*.45,R.z)),normalize(d)),0.),70.)*sat(1.-dl/14.);}c=mix(c,c*.42+sea(R)*fr*1.6+L*fr*.8+wl*.55,wet);}
  c+=env*(f0+(1.-f0)*fr*(1.-rough)*.8)*(met>0.?1.:.6)*(1.-wet);
  vec3 H=normalize(sun.xyz+V);c+=key*pow(max(dot(n,H),0.),mix(90.,12.,rough))*mix(.10,1.6,met)*(met>0.?a*2.:vec3(1.));
  O=vec4(fog(c,-V,r,.0068),1.);}`};
/* ---------- a body: 65 bones, painted textures, one key light and a rim ---------- */
const SKIN_=`
layout(location=0)in vec4 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in uvec4 aJ;layout(location=4)in vec4 aW;
uniform vec4 uB[195];
void sk_(out vec3 p,out vec3 n){vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int i=0;i<4;i++){int j=int(aJ[i])*3;float w=aW[i];r0+=uB[j]*w;r1+=uB[j+1]*w;r2+=uB[j+2]*w;}vec4 v=vec4(aP.xyz*2.7305833,1.);p=vec3(dot(r0,v),dot(r1,v),dot(r2,v));n=vec3(dot(r0.xyz,aN),dot(r1.xyz,aN),dot(r2.xyz,aN));}
`;
const BODY=SEA+LIGHTS_+`
uniform vec4 uFx;uniform vec4 uRim;`+OUT_+`
// uFx = (hit flash, dissolve, 0, fade to camera)
vec3 lit(vec3 P,vec3 N,vec3 V,vec3 a,float rough,float met,float skin,float cloth){
  float w=.22+.28*skin,nl=(dot(N,sun.xyz)+w)/(1.+w);nl=max(nl,0.);
  vec3 cr=cross(V,vec3(0.,1.,0.));vec3 K=normalize(V*.55+cr*.62+vec3(0.,.60,0.));float k=max((dot(N,K)+w)/(1.+w),0.);k=k*(.55+.45*k);
  float cs=caus(P.xz+P.y*.55);
  vec3 c=a*(vec3(.72,1.0,.95)*nl*(.62+cs*.75)+vec3(1.12,.92,.72)*k*.85+mix(vec3(.05,.095,.11),vec3(.17,.30,.32),N.y*.5+.5));
  c+=a*skin*vec3(.16,.035,.018)*ss(-.45,.1,dot(N,K))*ss(.55,.0,dot(N,K));
  vec3 s=spell(P,N,.25);c+=a*s*1.15;
  float nv=max(dot(N,V),0.),fr=pow(1.-nv,4.);vec3 H=normalize(K+V),H2=normalize(sun.xyz+V);float e=mix(120.,9.,rough),nm=(e+8.)/60.;
  vec3 f0=mix(vec3(.04),a*1.4+.05,met);float sp=pow(max(dot(N,H),0.),e)*nm;float s2=pow(max(dot(N,H2),0.),e)*nm;
  c=mix(c,c*.35,met);c+=f0*(vec3(1.1,.95,.8)*sp+vec3(.8,1.05,1.)*s2*(.5+cs))*(1.-.55*cloth);
  c+=mix(vec3(.30),a*2.,met)*sea(reflect(-V,N))*(met*1.5+fr*(1.-rough)*.6);
  float bk=ss(-.2,.7,N.y+.35);float edge=ss(.50,1.,1.-nv);c+=(vec3(.16,.52,.56)*bk*.75+s*.30+a*.25)*edge*edge*(1.-.35*ms.x);
  c+=uRim.rgb*(edge*uRim.a+pow(1.-nv,2.)*uRim.a*.6);return c;}
void fin(vec3 c,vec3 P,vec3 V,float r){float n=texture(tN,P.xy*.55+P.z*.3).r;if(uFx.y>0.){float k=n*.8+.1-uFx.y;if(k<0.)discard;c+=uRim.rgb*ss(.10,0.,k)*6.;}if(uFx.w>0.&&ign(gl_FragCoord.xy)<uFx.w)discard;c=mix(c,vec3(2.4,2.2,1.9),uFx.x);O=vec4(fog(c,-V,r,.0068),1.);}
`;
GL_.body={v:HEAD+SKIN_+`out vec3 P;out vec3 N;out vec3 U;flat out int S;
void main(){vec3 p,n;sk_(p,n);P=p;N=n;U=vec3(aU,aP.w*32767.);S=int(aP.w*32767.+.5);gl_Position=vp*vec4(p,1.);}`,
f:HEAD+BODY+`in vec3 P;in vec3 N;in vec3 U;flat in int S;uniform sampler2DArray tA;uniform sampler2DArray tM;uniform vec4 uT;uniform vec4 uT2;
// uT = cloth dye (rgb, strength)  uT2 = skin or hair multiplier (rgb, kind: 1 skin 2 hair 3 eye)
void main(){vec3 V=cam.xyz-P;float r=length(V);V/=r;vec4 t=texture(tA,U);vec3 m=texture(tM,U).xyz;vec3 a=t.rgb*t.rgb;float k=sat((1.-t.a)*2.05);
  vec3 dp=dFdx(P),dq=dFdy(P);vec2 du=dFdx(U.xy),dv=dFdy(U.xy);vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 q1=cross(dq,n),q2=cross(n,dp);vec3 tt=q1*du.x+q2*dv.x,bb=q1*du.y+q2*dv.y;float iv=inversesqrt(max(max(dot(tt,tt),dot(bb,bb)),1e-12));vec2 nm=(m.xy*2.-1.)*1.15;nm.y=-nm.y;
  vec3 N2=normalize(tt*iv*nm.x+bb*iv*nm.y+n*sqrt(max(.05,1.-dot(nm,nm))));if(!(N2.x==N2.x))N2=n;
  float met=step(m.z,.26),ro=met>.5?m.z*1.6+.12:sat((m.z-.28)/.72);
  float skin=step(.5,uT2.w)*step(uT2.w,1.5),hair=step(1.5,uT2.w)*step(uT2.w,2.5),eye=step(2.5,uT2.w);
  a=mix(a,uT.rgb*(t.g*t.g*2.6+t.g*.35),k*uT.a*(1.-hair));a=mix(a,a*uT2.rgb,skin);if(hair>.5){a=uT2.rgb*(t.g*t.g*1.9+.03);ro=.42;}if(eye>.5)ro=.08;
  O=vec4(0.);vec3 c=lit(P,N2,V,a,ro,met*(1.-skin)*(1.-hair)*(1.-eye),skin,k*(1.-hair));
  if(hair>.5){vec3 T_=normalize(cross(N2,vec3(1.,.2,0.)));float th=dot(T_,normalize(V+vec3(0.,.8,0.)));c+=a*pow(sqrt(max(0.,1.-th*th)),40.)*1.6;}
  fin(c,P,V,r);}`};
GL_.bodyS={v:HEAD+SKIN_+`void main(){vec3 p,n;sk_(p,n);gl_Position=sv*vec4(p,1.);}`,f:`#version 300 es
precision mediump float;void main(){}`};
/* ---------- cloth that is worked out each frame, and hard things held in a hand ---------- */
GL_.cloth={v:HEAD+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;out vec3 P;out vec3 N;out vec2 U;void main(){P=aP;N=aN;U=aU;gl_Position=vp*vec4(aP,1.);}`,
f:HEAD+BODY+`in vec3 P;in vec3 N;in vec2 U;uniform vec4 uT;uniform vec4 uT2;
// uT dye, uT.w pattern   uT2 trim
void main(){vec3 V=cam.xyz-P;float r=length(V);V/=r;vec3 n=normalize(N);float bk=gl_FrontFacing?0.:1.;if(bk>.5)n=-n;
  float ex=min(U.x,1.-U.x),ey=1.-U.y;vec4 t=texture(tN,U*vec2(2.1,3.7)),u=texture(tN,U*vec2(11.,3.));
  float fr_=ey+(t.r-.5)*.05-.012*step(.5,fract(U.x*37.+t.g));if(uT.w>1.5&&fr_<.035*ss(.35,.75,t.b)+.0)discard;
  vec3 a=uT.rgb*(.62+.5*t.r+.25*(u.r-.5));a*=mix(1.,.50,bk);
  float bd=min(ex*1.05,ey*1.25);float l1=ss(.012,.006,abs(bd-.055)),l2=ss(.007,.003,abs(bd-.085));
  float s=ex*1.05<ey*1.25?U.y*22.:U.x*17.;float w=abs(fract(s)-.5);float dm=ss(.016,.010,abs(bd-.027)+abs(w-.0)*.045);
  float em=(l1+l2*.8+dm*.9)*(1.-bk)*(uT.w>1.5?.35:1.);a=mix(a,uT2.rgb,sat(em));
  n=normalize(n+(vec3(u.r,u.g,u.b)-.5)*.16);vec3 c=lit(P,n,V,a,mix(.82,.38,sat(em)),sat(em)*.8,0.,1.-sat(em));c+=a*pow(1.-max(dot(n,V),0.),2.5)*.55;fin(c,P,V,r);}`};
GL_.clothS={v:HEAD+`layout(location=0)in vec3 aP;void main(){gl_Position=sv*vec4(aP,1.);}`,f:GL_.bodyS.f};
GL_.prop={v:HEAD+`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aC;uniform mat4 uM;out vec3 P;out vec3 N;out vec4 C;out vec3 L;flat out int K;void main(){L=aP;P=(uM*vec4(aP,1.)).xyz;N=mat3(uM)*aN.xyz;C=aC;K=int(aN.w*127.+.5);gl_Position=vp*vec4(P,1.);}`,
f:HEAD+BODY+`in vec3 P;in vec3 N;in vec4 C;in vec3 L;flat in int K;uniform vec4 uT;uniform vec4 uT2;uniform sampler2D tR;
// kinds: 1 metal  2 wood  3 glow  4 dyed cloth  5 bone  6 trim
void main(){vec3 V=cam.xyz-P;float r=length(V);V/=r;vec3 n=normalize(N);if(dot(n,V)<0.)n=-n;vec4 t=texture(tN,vec2(L.x*2.+L.z*1.3,L.y*1.5)*1.9);vec3 a=C.rgb*C.rgb;float ro=.55,m=0.,cl=0.;
  if(K==3){float g=.75+.25*sin(T*5.);vec3 c=uRim.rgb*(1.3+2.2*pow(max(dot(n,V),0.),1.5))*g*C.a*1.6;O=vec4(c,1.);return;}
  if(K==1){m=1.;ro=.32;}if(K==2){a*=.6+.8*texture(tN,vec2(L.x*9.+L.z*7.,L.y*1.3)).r;}if(K==4){a=uT.rgb*C.r*(.62+.6*t.r);ro=.85;cl=1.;n=normalize(n+(t.rgb-.5)*.22);}if(K==5){a*=.7+.5*t.r;ro=.5;}if(K==6){a=uT2.rgb;m=.85;ro=.35;}
  if(K==7){vec2 q=L.xy*vec2(.80,.88);vec2 e=vec2(.012,0.);vec2 o=vec2(.25,.75);
    float g=texture(tR,o+clamp(q,-1.,1.)*.244).r,gx=texture(tR,o+clamp(q+e.xy,-1.,1.)*.244).r-g,gy=texture(tR,o+clamp(q+e.yx,-1.,1.)*.244).r-g;vec4 u=texture(tN,L.xy*.9),w=texture(tN,L.xy*2.7);n=normalize(n+vec3(gx,gy,0.)*1.1+(vec3(u.r,u.g,u.b)-.5)*.7+(vec3(w.g,w.r,.5)-.5)*.45);a=C.rgb*C.rgb*(.45+.7*u.r+.35*w.g)*(1.-.6*g);a=mix(a,vec3(.05,.12,.09),ss(.5,.75,u.b)*.6);fin(lit(P,n,V,a,.8,0.,0.,0.)+uRim.rgb*g*(1.1+uRim.a*2.5),P,V,r);return;}
  fin(lit(P,n,V,a*C.a,ro,m,0.,cl),P,V,r);}`};
GL_.propS={v:HEAD+`layout(location=0)in vec3 aP;uniform mat4 uM;void main(){gl_Position=sv*uM*vec4(aP,1.);}`,f:GL_.bodyS.f};
/* ---------- the sea outside, with light coming down through it ---------- */
GL_.sky={v:HEAD+`out vec3 D;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;D=fw.xyz+rt.xyz*p.x+up.xyz*p.y;gl_Position=vec4(p,.99999,1.);}`,
f:HEAD+SEA+`in vec3 D;uniform sampler2D tN;uniform sampler2D tC;`+OUT_+`
void main(){vec3 d=normalize(D);vec3 c=sea(d);
  vec2 q=d.xz/(abs(d.y)+.35);float up_=ss(.10,.75,d.y);
  float w=min(texture(tC,q*.42+T*.010).r,texture(tC,q*.36-T*.012+.4).r);c+=vec3(.55,.95,.80)*w*w*up_*2.6*(1.-.5*ms.x);
  // shafts lean away from where the sun stands
  vec3 s=sun.xyz;vec3 a=normalize(cross(s,vec3(0.,0.,1.))),b=cross(a,s);float an=atan(dot(d,a),dot(d,b)),rr=acos(clamp(dot(d,s),-1.,1.));
  float f=texture(tN,vec2(an*.55+T*.004,.13+T*.0025)).r*.6+texture(tN,vec2(an*1.55-T*.006,.71)).r*.4;f=ss(.46,.78,f);c+=vec3(.16,.42,.38)*f*exp(-rr*1.15)*(1.-.5*ms.x)*1.25;
  O=vec4(c,1.);}`};
/* living things outside: fish and one very large animal */
GL_.swim={v:HEAD+`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 iA;layout(location=3)in vec4 iB;out vec3 P;out vec3 N;out float G;
// iA = how far out, how high, where on the round, size   iB = pace, phase, beat, drift
void main(){vec3 p=aP;float a=sin(T*iB.z+iB.y-p.z*3.2)*.16*(p.z<0.?(-p.z)*1.1+.08:.08);p.x+=a;p*=iA.w;float w=iA.z+T*iB.x,r=iA.x+sin(T*.3+iB.y)*iB.w;vec3 c=vec3(cos(w)*r,iA.y+sin(T*.23+iB.y*2.)*iB.w*.5,sin(w)*r);float s=sign(iB.x);vec3 f=vec3(-sin(w)*s,0.,cos(w)*s),q=vec3(f.z,0.,-f.x);P=c+f*p.z+q*p.x+vec3(0.,p.y,0.);vec3 n=aN.xyz;N=f*n.z+q*n.x+vec3(0.,n.y,0.);G=aN.w;gl_Position=vp*vec4(P,1.);}`,
f:HEAD+SEA+`in vec3 P;in vec3 N;in float G;`+OUT_+`void main(){vec3 V=cam.xyz-P;float r=length(V);V/=r;vec3 n=normalize(N);vec3 a=mix(vec3(.05,.12,.14),vec3(.35,.50,.48),ss(.15,-.4,n.y));vec3 c=a*(.4+1.2*max(dot(n,sun.xyz),0.))+vec3(.35,.8,.7)*pow(max(dot(n,normalize(sun.xyz+V)),0.),30.);O=vec4(fog(c,-V,r,.024),1.);}`};
