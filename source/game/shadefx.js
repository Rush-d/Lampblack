/* =====================================================================
   THE LIGHT. Everything here is laid over the picture. Alpha 0 adds light, alpha 1 covers.
   ===================================================================== */
/* one spark, one bubble, one wisp. Born once, and after that the card itself knows where each one is */
GL_.bits={v:HEAD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;
out vec2 U;out vec4 C;out vec3 G;flat out int K;
// a0 place, born   a1 speed, life   a2 colour, size   a3 drag, weight, kind+growth*.1, seed
void main(){float t=T-a0.w,u=t/a1.w;gl_Position=vec4(0.,0.,2.,1.);U=vec2(0.);C=vec4(0.);G=vec3(0.);K=0;if(t<0.||u>=1.)return;
  float k=max(a3.x,.001),e=exp(-k*t);vec3 v=a1.xyz*e-vec3(0.,a3.y*t,0.);vec3 p=a0.xyz+a1.xyz*(1.-e)/k-vec3(0.,.5*a3.y*t*t,0.);
  int kd=int(a3.z);float gr=(a3.z-float(kd))*10.;K=kd;
  if(kd==3||kd==6){float s=a3.w*40.;p+=vec3(sin(t*5.+s),0.,cos(t*4.3+s*1.7))*.05*min(t*3.,1.)*(kd==6?3.:1.);}
  if(p.y<.03){p.y=.03;}
  vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float s=a2.w*(1.+gr*u);
  if(kd==1||kd==7)s*=1.-u*u*.8;else if(kd==0||kd==2)s*=ss(0.,.10,u)*(1.-u);else s*=ss(-.1,.12,u);
  vec3 R=rt.xyz/rt.w,Y=up.xyz/up.w;vec3 q;
  if(kd==1||kd==13){vec3 d=v-fw.xyz*dot(v,fw.xyz);float l=length(d);d=l>.01?d/l:Y;vec3 sd=normalize(cross(d,fw.xyz));float st=min(s*(1.4+l*.55),l*.055+s*2.);q=p+sd*c.x*s*.42+d*c.y*st;}
  else{float an=a3.w*6.28+(kd==7||kd>=8&&kd<12?t*(a3.w-.5)*9.:t*(a3.w-.5)*1.4);if(kd>=8&&kd<12)an*=.12;if(kd==3||kd==12)an=0.;vec2 r=vec2(cos(an),sin(an));vec2 o=vec2(c.x*r.x-c.y*r.y,c.x*r.y+c.y*r.x)*s;q=p+R*o.x+Y*o.y;}
  gl_Position=vp*vec4(q,1.);U=(vec2(kd&3,kd>>2)+c*.48+.5)*.25;C=vec4(a2.rgb,u);G=vec3(a3.w,sat((length(p-cam.xyz)-.5)*1.2),0.);}`,
f:HEAD+`in vec2 U;in vec4 C;in vec3 G;flat in int K;uniform sampler2D tP;out vec4 O;
void main(){vec4 t=texture(tP,U);float u=C.w;
  if(K==4||K==5){float d=t.r*ss(u*1.05-.12,u*1.05+.22,t.g+.10)*(1.-u)*G.y;vec3 c=mix(C.rgb*.9,C.rgb*.16,ss(0.,.7,t.g+u*.4));O=vec4(c*d,d*.72);return;}
  if(K==6||K==14){float d=t.r*ss(u-.10,u+.18,t.g+.12);vec3 c=mix(C.rgb,vec3(1.)*max(C.r,max(C.g,C.b)),ss(.75,1.,t.r*(1.-u)));O=vec4(c*d*(1.-u*.6)*G.y,0.);return;}
  if(K==3){O=vec4((C.rgb*.35+vec3(.25,.42,.45))*t.r*(1.-ss(.85,1.,u))*G.y,0.);return;}
  float m=max(C.r,max(C.g,C.b));vec3 c=mix(C.rgb,vec3(m),ss(.62,1.,t.r)*(1.-u)*.85);O=vec4(c*t.r*(1.-u*u)*1.5*G.y,0.);}`};
/* circles. Three rings of drawing that turn against each other, drawn by a moving point, and blown away when done */
GL_.circle={v:HEAD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;layout(location=4)in vec4 a4;out vec2 U;out vec4 C;flat out vec4 G;flat out vec4 H;
// a0 centre, radius  a1 across, drawn 0..1  a2 upright, gone 0..1  a3 colour, design  a4 turn, power, seed
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;c*=1.12;vec3 p=a0.xyz+(a1.xyz*c.x+a2.xyz*c.y)*a0.w*(1.+a2.w*.22);gl_Position=vp*vec4(p,1.);U=c;C=a3;G=vec4(a1.w,a2.w,a4.xy);H=a4;}`,
f:HEAD+`in vec2 U;in vec4 C;flat in vec4 G;flat in vec4 H;uniform sampler2D tR;uniform sampler2D tN;out vec4 O;
float smp(vec2 p,float l){vec2 o=vec2(mod(C.w,2.),floor(C.w*.5))*.5;return texture(tR,o+(clamp(p,-1.,1.)*.244+.25),l).r;}
void main(){float r=length(U);if(r>1.11)discard;float an=atan(U.y,U.x);float b=r<.37?0.:r<.685?1.:2.;float tn=G.z*(b==0.?-1.9:b==1.?1.:-.55);float cs=cos(tn),sn=sin(tn);vec2 p=mat2(cs,sn,-sn,cs)*U;
  float dr=G.x*1.35-b*.17;float a=fract(an/6.2832+b*.33+tn*.16);float k=sat((dr-a)*14.);float tip=exp(-abs(dr-a)*26.)*step(a,dr+.02)*step(G.x,.999);
  float l=smp(p,0.),g=smp(p,3.2)*.75+smp(p,4.6)*.5;float n=texture(tN,U*.8+H.z).r;float go=ss(G.y*1.25-.20,G.y*1.25,n+.02);float ed=exp(-abs(n+.02-G.y*1.25+.05)*22.)*step(.001,G.y);
  vec3 col=C.rgb;float m=max(col.r,max(col.g,col.b));vec3 hot=mix(col,vec3(m),.30);
  vec3 c=(hot*l*.52+col*g*.13)*k*go+hot*(l+g*.30)*(tip*1.5+ed*1.1*l);c+=col*exp(-r*r*3.2)*.025*G.x*(1.-G.y);
  O=vec4(c*G.w*(1.-G.y*.35),0.);}`};
/* a ribbon: where a thing has been, torn at the edges by its own speed */
GL_.ribbon={v:HEAD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;out vec3 U;out vec3 C;
// a0 place, side*width  a1 along, age  a2 colour, length so far
void main(){vec3 s=cross(a1.xyz,cam.xyz-a0.xyz);s=normalize(s+vec3(0.,1e-5,0.));vec3 p=a0.xyz+s*a0.w;U=vec3(sign(a0.w),a1.w,a2.w);C=a2.rgb;gl_Position=vp*vec4(p,1.);}`,
f:HEAD+`in vec3 U;in vec3 C;uniform sampler2D tN;out vec4 O;
void main(){float x=abs(U.x),u=sat(U.y);float n=texture(tN,vec2(U.z*.34-T*1.1,U.x*.17+.5)).r,f=texture(tN,vec2(U.z*.95-T*1.7,U.x*.42)).g;
  float ed=1.-ss(.25,1.,x+u*.35+(n-.5)*.9*u);float core=ss(.38*(1.-u*.6),.0,x)*(1.-u);float fil=ss(.10,.0,abs(f-.5))*ed;
  float tear=ss(u*1.05-.10,u*1.05+.12,n+.12);float m=max(C.r,max(C.g,C.b));vec3 c=C*(ed*ed*.55+fil*.8)+mix(C,vec3(m),.6)*core*1.0;O=vec4(c*tear*(1.-u),0.);}`};
/* shapes with weight: a wave, a column, a shield, a ring on the floor, a beam, a fish made of light. One grid, bent six ways */
GL_.shape={v:HEAD+`layout(location=0)in vec2 aU;uniform vec4 p0;uniform vec4 p1;uniform vec4 p2;uniform int uK;uniform sampler2D tN;out vec2 U;out vec3 P;out vec3 N;
void main(){vec2 u=aU;U=u;vec3 p=vec3(0.),n=vec3(0.,1.,0.);
  if(uK==0){// the wave: p0 centre,width  p1 going,height  p2 (tilt, age, curl)
    float a=(u.x-.5)*2.,h=u.y;vec3 g=p1.xyz,s=normalize(cross(g,vec3(0.,1.,0.)));vec3 up_=vec3(0.,cos(p2.x),0.)+s*sin(p2.x);vec3 sd=s*cos(p2.x)-vec3(0.,1.,0.)*sin(p2.x);float w=p0.w;float tp=1.-a*a;
    float th=(h-.5)*p1.w*pow(max(tp,0.),.7);float bk=-a*a*w*.62-(1.-h)*(1.-h)*.0;float cr=sin(h*3.1416)*.30*tp;float ln=(1.-h)*.0;p=p0.xyz+sd*a*w+up_*th+g*(bk+cr*(.6+p2.z)-ln);n=normalize(-g*.2+up_*(h-.5)*2.+g*cr*3.);}
  if(uK==1){// the column: p0 foot,radius  p1 height, open, age
    float a=u.x*6.2832,h=u.y;float nz=texture(tN,vec2(u.x*2.,h*.7-T*2.2)).r-.5;float r=p0.w*(1.+.55*pow(max(1.-h,0.),5.)+h*h*p1.y)*(1.+nz*.5*h);p=p0.xyz+vec3(cos(a)*r,h*p1.x*(1.+nz*.30*step(.95,h)*3.),sin(a)*r);n=vec3(cos(a),.1,sin(a));}
  if(uK==2){// the shield: p0 centre,radius  p1 facing, open
    float a=u.x*6.2832,r=u.y;vec3 f=p1.xyz,s=normalize(cross(vec3(0.,1.,0.),f)),t=cross(f,s);float q=r*1.12*p1.w;vec3 d=f*cos(q)+(s*cos(a)+t*sin(a))*sin(q);p=p0.xyz+d*p0.w*vec3(1.,1.12,1.);n=d;}
  if(uK==3){float a=u.x*6.2832;float r=p0.w*mix(p1.x,1.,u.y);p=p0.xyz+vec3(cos(a)*r,p1.y*sin(u.y*3.1416),sin(a)*r);n=vec3(0.,1.,0.);}
  if(uK==4){// the beam: p0 from,width  p1 to,power
    vec3 d=p1.xyz-p0.xyz;vec3 q=p0.xyz+d*u.x;vec3 s=normalize(cross(d,cam.xyz-q));float l=u.x*length(d);float w=p0.w*(1.+.10*sin(T*47.+l*2.))*ss(-.05,.55/max(length(d),1.)*2.,u.x+.02);p=q+s*(u.y-.5)*2.*w;U.x=l;n=s;}
  if(uK==5){// a fish: p0 nose,size  p1 going, phase
    vec3 f=p1.xyz,s=normalize(cross(f,vec3(0.,1.,0.))),t=cross(s,f);float a=u.x*6.2832,h=u.y;float r=pow(max(sin(pow(h,.62)*3.1416),0.),.8)*.105;float fl=ss(.80,1.,h);r=mix(r,.03,fl);float w=sin(T*34.+p1.w-h*5.)*.16*h*h;vec2 e=vec2(cos(a)*r*(1.-fl*.6),sin(a)*(r*1.5+fl*.17*(h>.97?1.:0.)));p=p0.xyz+(-f*h*1.15+s*(e.x+w)+t*e.y)*p0.w;n=normalize(s*cos(a)+t*sin(a));}
  P=p;N=n;gl_Position=vp*vec4(p,1.);}`,
f:HEAD+`in vec2 U;in vec3 P;in vec3 N;uniform vec4 p0;uniform vec4 p1;uniform vec4 p2;uniform vec4 uC;uniform int uK;uniform sampler2D tN;uniform sampler2D tR;uniform sampler2D tC;out vec4 O;
void main(){vec3 V=normalize(cam.xyz-P);vec3 C=uC.rgb;float m=max(C.r,max(C.g,C.b));vec3 H=mix(C,vec3(m),.55);float nv=sat(abs(dot(normalize(N+vec3(1e-5)),V))),pw=uC.w;vec3 c=vec3(0.);float A=0.;
  if(uK==0){float a=abs(U.x-.5)*2.,h=U.y;float n=texture(tN,vec2(U.x*1.6,h*.55+T*1.5)).r,f=texture(tN,vec2(U.x*3.4+T*.4,h*.35+T*2.6)).g;float ld=ss(.40,.50,h)*ss(.60,.50,h);float bd=ss(1.,.55,a);float lin=pow(ss(.30,.0,abs(f-.5)),2.);float sh=abs(h-.5)*2.;float body=ss(1.,.15,sh+(n-.5)*.9);
    c=C*(body*.55+lin*body*1.4)+H*(ld*2.6*bd+ss(.86,1.,a)*0.);c*=ss(1.,.80,a);c+=H*pow(1.-nv,3.)*body*.5;}
  if(uK==1){float h=sat(U.y);float n=texture(tN,vec2(U.x*3.,h*.8-T*1.9)).r,f=texture(tN,vec2(U.x*6.,h*1.1-T*3.1)).g;float ca=texture(tC,vec2(U.x*3.,h*1.2-T*1.4)).r;float k=ss(h*.95+p1.z*1.1-.30,h*.95+p1.z*1.1,n+.05)*(1.-p1.z*p1.z);float rim=pow(1.-nv,1.6);
    c=(C*(.30+rim*1.0+ca*ca*2.2)+H*(ss(.62,.80,f)*1.2+pow(max(1.-h,0.),6.)*1.6+ss(.12,.0,abs(n+.05-h*.95-p1.z*1.1+.12))*.9))*k;A=.10*k;}
  if(uK==2){float a=U.x,r=U.y;vec3 f=p1.xyz,s=normalize(cross(vec3(0.,1.,0.),f)),t=cross(f,s);vec3 d=(P-p0.xyz)/p0.w;vec2 q=vec2(dot(d,s),dot(d,t))*.86;float tn=T*.5;float b=length(q)<.37?-1.7:length(q)<.685?1.:-.6;float cs=cos(tn*b),sn=sin(tn*b);vec2 g=mat2(cs,sn,-sn,cs)*q;vec2 o=vec2(.5,.5);float l=texture(tR,o+clamp(g,-1.,1.)*.244+.25).r,gl=texture(tR,o+clamp(g,-1.,1.)*.244+.25,3.4).r;
    float ca=texture(tC,q*.8+T*.05).r;float ed=ss(.80,.99,r)*ss(1.,.985,r);float hit=p2.w;float rp=0.;if(hit>0.){float dd=length(P-p2.xyz);float w=(1.-hit)*2.4;rp=exp(-abs(dd-w)*9.)*hit*2.2+exp(-dd*4.)*hit*1.5;}
    c=C*(pow(1.-nv,2.2)*.30+ca*ca*.22+gl*.28+.02)+H*(l*.60+ed*.95+rp*.8);c*=ss(1.01,.97,r);A=.06;}
  if(uK==3){float n=texture(tN,vec2(U.x*4.,U.y*.3-p1.z)).r;float k=ss(0.,.65,U.y)*ss(1.,.86,U.y);c=(C*.9+H*ss(.70,.95,U.y)*1.6)*k*ss(p1.z-.1,p1.z+.25,n+.2)*(1.-p1.z);}
  if(uK==4){float x=abs(U.y-.5)*2.,l=U.x;float n=texture(tN,vec2(l*.16-T*2.3,U.y*.35)).r,f=texture(tN,vec2(l*.42-T*4.4,U.y*.8+T*.3)).g;float h1=.42*sin(l*3.4-T*26.),h2=.42*sin(l*3.4-T*26.+3.1416);float y=(U.y-.5)*2.;float st=exp(-abs(y-h1)*13.)*(.55+.45*cos(l*3.4-T*26.))+exp(-abs(y-h2)*13.)*(.55-.45*cos(l*3.4-T*26.));
    float core=ss(.30+n*.10,.06,x);float bd=ss(1.,.1,x+(n-.5)*.7);c=C*(bd*bd*.55+ss(.18,.0,abs(f-.5))*bd*.8)+H*(core*1.6+st*.8);c*=p1.w;}
  if(uK==5){float rim=pow(1.-nv,1.8);float sc=texture(tC,vec2(U.x*2.,U.y*3.)).r;c=C*(.07+rim*.75+sc*sc*.45+ss(.45,1.,U.y)*.35)+H*(rim*.35+ss(.16,.0,U.y)*.5);A=.80;}
  O=vec4(c*pw,A*pw);}`};
/* flashes: a crisp star for a few frames */
GL_.flash={v:HEAD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;out vec2 U;flat out vec4 C;flat out vec4 G;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float s=a0.w;vec3 p=a0.xyz+rt.xyz/rt.w*c.x*s+up.xyz/up.w*c.y*s+normalize(cam.xyz-a0.xyz)*.25;U=c;C=a2;G=a1;gl_Position=vp*vec4(p,1.);}`,
f:HEAD+`in vec2 U;flat in vec4 C;flat in vec4 G;uniform sampler2D tN;out vec4 O;
// G = age, turn, points, kind   0 star  1 ring  2 soft
void main(){float r=length(U),u=G.x;if(r>1.)discard;float a=atan(U.y,U.x)+G.y;float m=max(C.r,max(C.g,C.b));vec3 H=mix(C.rgb,vec3(m),.8);vec3 c;
  if(G.w<.5){float n=texture(tN,vec2(a*.6,G.y)).r;float k=pow(abs(cos(a*G.z*.5)),18.)*(.6+.7*n)+.16*pow(abs(cos(a*G.z*.5+.9)),30.);float s=k*exp(-r*(3.2+u*5.))*(1.-r);float o=exp(-r*r*(18.+60.*u));c=C.rgb*(s*2.2+exp(-r*5.)*(1.-r)*.40)+H*(o*1.4+s*.8);}
  else if(G.w<1.5){float w=.045*(1.-u)+.008;float R=.18+.76*sqrt(u);float n=texture(tN,vec2(a*.8,G.y+u*.3)).r;c=(C.rgb+H*.2)*exp(-pow((r-R+(n-.5)*.03)/w,2.))*.75;}
  else c=C.rgb*(exp(-r*r*7.)*(1.-r))*.55+H*exp(-r*r*60.)*1.1;
  O=vec4(c*(1.-u*u)*(1.-r*r*.4),0.);}`};
/* ---------- the eye ---------- */
const FSV=HEAD+`out vec2 U;void main(){U=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(U*2.-1.,0.,1.);}`;
GL_.down={v:FSV,f:HEAD+`in vec2 U;uniform sampler2D tX;uniform vec4 uP;out vec4 O;void main(){vec2 d=uP.xy;vec3 c=(texture(tX,U+d*vec2(-1.,-1.)).rgb+texture(tX,U+d*vec2(1.,-1.)).rgb+texture(tX,U+d*vec2(-1.,1.)).rgb+texture(tX,U+d*vec2(1.,1.)).rgb)*.25;if(uP.z>0.){float m=max(c.r,max(c.g,c.b));c*=ss(.75,1.9,m);c=c/(1.+m*.35);}c=min(max(c,vec3(0.)),vec3(40.));O=vec4(c,1.);}`};
GL_.upb={v:FSV,f:HEAD+`in vec2 U;uniform sampler2D tX;uniform vec4 uP;out vec4 O;void main(){vec2 d=uP.xy;vec3 c=texture(tX,U).rgb*4.;c+=(texture(tX,U+vec2(d.x,0.)).rgb+texture(tX,U-vec2(d.x,0.)).rgb+texture(tX,U+vec2(0.,d.y)).rgb+texture(tX,U-vec2(0.,d.y)).rgb)*2.;c+=texture(tX,U+d).rgb+texture(tX,U-d).rgb+texture(tX,U+vec2(d.x,-d.y)).rgb+texture(tX,U+vec2(-d.x,d.y)).rgb;O=vec4(c/16.*uP.z,1.);}`};
GL_.last={v:FSV,f:HEAD+`in vec2 U;uniform sampler2D tX;uniform sampler2D tB;out vec4 O;
vec3 tm(vec3 x){x*=.94;return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(.4545));}
// bright light keeps its colour; only its heart goes pale
vec3 keepc(vec3 c){float m=max(c.r,max(c.g,c.b));if(m>.8){float k=.8+log(m/.8)*.42;c*=k/m;c=mix(c,vec3(k),sat((m-3.)*.075));}return c;}
void main(){vec2 u=U;if(sk.w>.001){vec2 d=(U-sk.xy)*vec2(fw.w,1.);float r=length(d);float k=exp(-pow((r-sk.z)*9.,2.))*sk.w;u-=d/max(r,.01)*k*.035/vec2(fw.w,1.);}
  vec2 px=1./vec2(textureSize(tX,0));vec3 c=texture(tX,u).rgb;vec3 b=(texture(tX,u+vec2(px.x,0.)).rgb+texture(tX,u-vec2(px.x,0.)).rgb+texture(tX,u+vec2(0.,px.y)).rgb+texture(tX,u-vec2(0.,px.y)).rgb)*.25;
  vec3 lo=c/(1.+c),lb=b/(1.+b);lo=max(lo+(lo-lb)*.45,0.);c=lo/max(1.-lo,.02);
  c+=texture(tB,u).rgb*.60;vec2 q=U-.5;c*=1.-dot(q,q)*.75;c=tm(keepc(c));c=mix(c,c*c*(3.-2.*c),.22);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.10);c+=ms.z*vec3(.9,.95,1.);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;O=vec4(c,1.);}`};
