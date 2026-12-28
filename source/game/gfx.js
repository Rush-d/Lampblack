/* =====================================================================
   THE PICTURE. three.js draws it: physically based stone, cloth, leather
   and iron, lit by one moon, eight braziers and four spell lights, mirrored
   in the black water, and developed at the end like a photograph.
   ===================================================================== */
const T3=THREE,MSAA=4;
const UB=`struct UB{${UNI.map(([n,t])=>t+' '+n+';').join('')}};uniform UB U;
#define S(t,p) texture(t,p)
#define SL(t,p,l) textureLod(t,p,l)
#define FY(y) (y)
#define atan2 atan
#define f_(x) float(x)
`,UU={value:{}};{let o=0;for(const[n,t]of UNI){const k=t=='mat4'?16:4;UU.value[n]=U.subarray(o,o+k);o+=k}}

/* ---- the one surface shader, in three cuts: SKIN (two bones a corner), MASON (walls), and all the rest ---- */
const VHEAD=(sk,pass)=>`
in vec4 aP;in vec4 aN;in vec4 aC;${sk=='g'?'':'in vec4 iA;in vec4 iQ;in vec4 iC;in vec4 iM;in vec4 iD;'}
uniform sampler2D tK;${UB}
${sk=='s'?SKINVS:SOLVS.slice(0,sk=='g'?SOLVS.indexOf('vec3 place(){'):undefined)}
${pass?'':'out vec3 vWP;out vec3 vWN;out vec3 vMN;out vec4 vC;out vec4 vL;out vec4 vD;out vec4 vA;flat out float vTone;flat out float vPk;'}`;
const VBODY=sk=>sk=='g'?'vec3 P_=aP.xyz;vec3 N_=aN.xyz;':sk=='s'?'bones_();vec3 P_=turn(bend(aP.xyz,1.)*iA.w,iQ)+iA.xyz;vec3 N_=turn(normalize(bend(aN.xyz,0.)),iQ);':'vec3 P_=place();vec3 N_=turn(aN.xyz,iQ);';
const VOUT=sk=>sk=='g'?'vWP=P_;vWN=N_;vMN=N_;vC=vec4(1.);vL=vec4(P_,0.);vD=vec4(0.);vA=vec4(0.);vTone=1.;vPk=0.;':`vWP=P_;vWN=N_;vMN=aN.xyz;
  vC=aN.w>11.5?vec4(aC.xyz,0.):vec4(aC.xyz*iC.xyz,aC.w*iC.w);vTone=iC.x;vPk=aC.w;
  vec3 lp=aP.xyz;${sk=='s'?'':'if(iM.x>1.5&&iM.x<2.5){ lp+=sign(lp)*(iM.yzw*.5-.5); }'}
  vL=vec4(lp${sk=='m'?'*iA.w':''},aN.w);vD=iD;vA=vec4(iM.yzw,iA.w);`;
const FHEAD=`
precision highp sampler2DArray;
in vec3 vWP;in vec3 vWN;in vec3 vMN;in vec4 vC;in vec4 vL;in vec4 vD;in vec4 vA;flat in float vTone;flat in float vPk;
uniform sampler2D tN;uniform sampler2DArray tA;uniform sampler2DArray tB;uniform sampler2D tR;uniform vec3 avg[${LAY}];
${UB}${COMMON}${LIT}
float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 lin(vec3 c){ return c*(c*(c*.305306+.682171)+.012523); }
vec3 bumpN(vec3 p,vec3 N,vec2 dh){ vec3 a=dFdx(p);vec3 b=dFdy(p);vec3 r1=cross(b,N);vec3 r2=cross(N,a);float d=dot(a,r1);return normalize(abs(d)*N-sign(d)*(dh.x*r1+dh.y*r2)); }
// a photograph laid on from three sides. Gives colour against its own average, and slope and roughness
void tri(float l,vec3 p,vec3 n,float s,out vec3 col,out vec3 slope,out float ro){
  vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;p*=s;vec3 dx=dFdx(p);vec3 dy=dFdy(p);col=vec3(0.);slope=vec3(0.);ro=0.;vec3 t;
  if(w.x>.06){ col+=w.x*lin(textureGrad(tA,vec3(p.zy,l),dx.zy,dy.zy).xyz);t=textureGrad(tB,vec3(p.zy,l),dx.zy,dy.zy).xyz;slope.zy-=w.x*(t.xy-.5)*2.;ro+=w.x*t.z; }
  if(w.y>.06){ col+=w.y*lin(textureGrad(tA,vec3(p.xz,l),dx.xz,dy.xz).xyz);t=textureGrad(tB,vec3(p.xz,l),dx.xz,dy.xz).xyz;slope.xz-=w.y*(t.xy-.5)*2.;ro+=w.y*t.z; }
  if(w.z>.06){ col+=w.z*lin(textureGrad(tA,vec3(p.xy,l),dx.xy,dy.xy).xyz);t=textureGrad(tB,vec3(p.xy,l),dx.xy,dy.xy).xyz;slope.xy-=w.z*(t.xy-.5)*2.;ro+=w.z*t.z; }
  col/=avg[int(l)];
}
`;
// kinds in vL.w: 0 skin 1 stone 2 leather or wood 3 cloth 4 iron 5 bone or wax 6 hair or leaf 7 black glass, 8 to 11 masonry, 12 a scan, 13 a flame
const FSURF=v=>`
  vec3 w_N=normalize(vWN);vec3 w_V=U.cam.xyz-vWP;float w_d=length(w_V);w_V/=w_d;
  w_N*=1.-2.*step(dot(w_N,w_V),0.);vec3 g_N=w_N;
  if(vD.w>.002){ if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vD.w){ discard; } }
  float kd=floor(vL.w+.5);vec3 alb=vC.xyz;float ro=.62;float me=0.;vec3 em=vec3(0.);float nap=0.;float hair=0.;float card=1.;float skin=0.;float occ=1.;float refl_=0.;float wat=0.;vec3 tc=vec3(1.);vec3 ts=vec3(0.);float tr_=.5;
  float hgt=vWP.y-U.hero.y;
`+{s:`
  float en=step(1.5,vD.y);float fl=0.;
  if(en>.5){ fl=S(tN,vec2(vWP.x+vWP.z*.4,vWP.y*1.2-U.cam.w*.9)*.34).w*.55+S(tN,vec2(vWP.z-vWP.x*.3,vWP.y*1.5-U.cam.w*1.4)*.62).w*.45;if(fl<.30&&dot(w_N,w_V)<.45){ discard; } }
  vec4 a=S(tN,vec2(vL.x+vL.z*.7,vL.y+vL.z*.3)*1.1);vec4 b=S(tN,vec2(vL.x-vL.z*.8,vL.y*.95+vL.x*.2)*6.5);float amt=0.;
  if(kd>11.5){
    vec3 q=vec3(vC.xy,floor(vC.z+.5));vec3 t=S(tB,q).xyz;vec3 cc=lin(S(tA,q).xyz);
    vec3 ti=floor(mod(vec3(vPk/65536.,vPk/256.,vPk),256.))/255.;ti*=ti;
    if(kd>13.5){ card=clamp((t.z-(abs(q.z-${ASSETS.bits}.)<.5?.30:.42))/max(fwidth(t.z),.001)+.5,0.,1.);if(card<.05){ discard; } hair=.35;ro=.70;alb=abs(q.z-${ASSETS.bits}.)<.5?ti:ti*cc/avg[int(q.z)]*(.75+.35*b.w); }
    else if(vPk<1.5){ if(abs(q.z-${ASSETS.bits}.)<.5){ alb=cc*.85;ro=.06; } else { alb=cc*(vPk-1.)*100.;ro=clamp(t.z,.2,1.);vec3 e1=dFdx(vWP);vec3 e2=dFdy(vWP);vec2 u1=dFdx(vC.xy);vec2 u2=dFdy(vC.xy);vec3 p1=cross(w_N,e1);vec3 p2=cross(e2,w_N);vec3 T_=p2*u1.x+p1*u2.x;vec3 B_=p2*u1.y+p1*u2.y;float mx=max(dot(T_,T_),dot(B_,B_));
    if(mx>0.){ mx=inversesqrt(mx);w_N=normalize(T_*mx*(t.x-.5)*2.+B_*mx*(t.y-.5)*2.+w_N*max(sqrt(max(1.-dot(t.xy-.5,t.xy-.5)*4.,0.)),.25)); } } }
    else { skin=1.;alb=ti*cc/avg[int(q.z)];ro=t.z;vec3 e1=dFdx(vWP);vec3 e2=dFdy(vWP);vec2 u1=dFdx(vC.xy);vec2 u2=dFdy(vC.xy);vec3 p1=cross(w_N,e1);vec3 p2=cross(e2,w_N);vec3 T_=p2*u1.x+p1*u2.x;vec3 B_=p2*u1.y+p1*u2.y;float mx=max(dot(T_,T_),dot(B_,B_));
    if(mx>0.){ mx=inversesqrt(mx);w_N=normalize(T_*mx*(t.x-.5)*2.+B_*mx*(t.y-.5)*2.+w_N*max(sqrt(max(1.-dot(t.xy-.5,t.xy-.5)*4.,0.)),.25)); } }
  }
  else if(kd<.5){ skin=1.;ro=.50+.12*b.w;alb*=.93+.14*b.w;vec2 pr=vec2(b.x-.5,b.y-.5);w_N=normalize(w_N+vec3(pr.x,pr.y,a.x-.5)*.05); }
  else if(kd<2.5){ tri(4.,vL.xyz,vMN,2.6,tc,ts,tr_);alb*=mix(vec3(1.),tc,.85)*(.66+.55*a.w);ro=.34+.42*tr_;amt=.0042; }
  else if(kd<3.5){ tri(3.,vL.xyz,vMN,3.4,tc,ts,tr_);alb*=mix(vec3(1.),tc,.75)*(.72+.44*a.w)*mix(.50,1.,ss(.0,.42,vL.y+(a.w-.5)*.35));ro=.90;amt=.0060;nap=.45;alb=mix(vec3(dot(alb,vec3(.33))),alb,.78)*.85;ts+=vec3(a.x-.5,(a.y-.5)*.3,a.z-.5)*.30; }
  else if(kd<4.5){ tri(5.,vL.xyz,vMN,1.9,tc,ts,tr_);float worn=ss(.30,.70,b.w*.75+a.w*.25);alb=mix(alb*1.55+vec3(.05),alb*tc*vec3(.95,.82,.72),(1.-worn)*.35);me=1.;ro=mix(.46,.25,worn);amt=.0014; }
  else if(kd<5.5){ alb*=.62+.55*a.w+.20*b.w;ro=.48;w_N=normalize(w_N+vec3(b.x-.5,b.y-.5,a.x-.5)*.34); }
  else if(kd<6.5){ alb*=.93+.14*b.w;ro=.50;hair=1.;w_N=normalize(w_N+vec3(b.x-.5,b.y-.5,a.x-.5)*.10); }
  else { ro=.12;alb*=.4; }
  if(amt>0.){ w_N=bumpN(vWP,w_N,-vec2(dot(ts,dFdx(vL.xyz)),dot(ts,dFdy(vL.xyz)))*vA.w*amt*180.*ss(13.,3.,w_d)); }
  float frost=vD.y*(1.-en);alb=mix(alb,mix(vec3(.10,.22,.40),vec3(.60,.80,.95),b.w),frost*.8);ro=mix(ro,.2,frost);
`,o:`
  vec4 a=S(tN,vec2(vL.x+vL.z*.7,vL.y+vL.z*.5)*.42);vec4 b=S(tN,vec2(vL.x-vL.z*.8,vL.y*.9+vL.x*.4)*1.7);float amt=0.;float sc=1.;
  if(kd>12.5){ em=vec3(3.4,1.5,.42)*1.5*(.85+.15*sin(U.cam.w*13.+vWP.x*9.));alb=vec3(.1); }
  else if(kd>11.5){
    vec3 q=vec3(vC.xy,vC.z+.01);alb=lin(S(tA,q).xyz)*vTone;vec3 t=S(tB,q).xyz;ro=clamp(t.z*.95+.05,.12,1.);
    vec3 e1=dFdx(vWP);vec3 e2=dFdy(vWP);vec2 u1=dFdx(vC.xy);vec2 u2=dFdy(vC.xy);vec3 p1=cross(w_N,e1);vec3 p2=cross(e2,w_N);vec3 T_=p2*u1.x+p1*u2.x;vec3 B_=p2*u1.y+p1*u2.y;float mx=max(dot(T_,T_),dot(B_,B_));
    if(mx>0.){ mx=inversesqrt(mx);w_N=normalize(T_*mx*(t.x-.5)*2.+B_*mx*(t.y-.5)*2.+w_N*max(sqrt(max(1.-dot(t.xy-.5,t.xy-.5)*4.,0.)),.25)); }
    if(vC.z>7.5&&vC.z<8.5){ me=step(.15,alb.x-alb.z)*.9; } if(vC.z>9.5&&vC.z<10.5){ me=.92;alb=alb*1.25+vec3(.02);ro*=.72; }
    // rain has stood on everything here
    ro=mix(ro,.22,ss(.45,.7,a.w)*(1.-me)*.6);
  }
  else if(kd<.5){ ro=.55; }
  else if(kd<1.5){ tri(0.,vL.xyz,vMN,.55,tc,ts,tr_);alb*=tc*(.55+.75*a.w);ro=.45+.45*tr_;amt=.02;sc=.55; }
  else if(kd<2.5){ vec4 g=S(tN,vec2(vL.x*5.+vL.z*4.,vL.y*.55));alb*=(.45+.9*g.w)*(1.-.5*ss(.6,.85,g.z));ro=.7;w_N=normalize(w_N+vec3(g.x-.5,0.,g.y-.5)*.6); }
  else if(kd<3.5){ tri(3.,vL.xyz,vMN,1.4,tc,ts,tr_);alb*=mix(vec3(1.),tc,.8)*(.6+.6*a.w);ro=.88;amt=.008;nap=.6; }
  else if(kd<4.5){ tri(5.,vL.xyz,vMN,.9,tc,ts,tr_);float worn=ss(.45,.7,b.w*.5+a.w*.5);alb=mix(alb*1.7+vec3(.03),alb*tc*vec3(.9,.7,.55),(1.-worn)*.6);me=mix(.6,1.,worn);ro=mix(.62,.30,worn);amt=.004; }
  else if(kd<5.5){ alb*=.7+.5*b.w;ro=.42;w_N=normalize(w_N+vec3(b.x-.5,b.y-.5,a.x-.5)*.4); }
  else if(kd<6.5){ alb*=.55+.9*b.w;ro=.6; }
  else { ro=.10;float rg=ss(.055,.0,abs(b.w-.5))*ss(.42,.62,a.w);em=alb/max(max(alb.x,max(alb.y,alb.z)),.001)*rg*(.55+.45*sin(U.cam.w*7.+vWP.x*2.))*2.4;alb*=.25; }
  if(amt>0.){ w_N=bumpN(vWP,w_N,-vec2(dot(ts,dFdx(vL.xyz)),dot(ts,dFdy(vL.xyz)))*vA.w*amt*90.*ss(40.,6.,w_d)); }
  float frost=vD.y;alb=mix(alb,mix(vec3(.06,.18,.36),vec3(.46,.68,.86),ss(.35,.8,b.w)),frost*.88);ro=mix(ro,.15,frost);
`,m:`
  vec3 o=abs(vMN);float tile=step(9.5,kd)*step(kd,10.5);float half_=step(10.5,kd);float round_=step(8.5,kd)*step(kd,9.5);float topf=step(.75,o.y)*(1.-tile);
  vec2 q=vL.xy;if(o.x>o.z){ q=vec2(vL.z+.37,vL.y); } if(round_>.5||(tile>.5&&vC.w<-.5)){ q=vec2(atan(vL.z,vL.x)*4.35,vL.y); } if(topf>.5){ q=vL.xz; }
  vec4 a=S(tN,vec2(vWP.x+vWP.z*.6,vWP.y+vWP.z*.3)*.12);vec4 b=S(tN,vec2(vWP.x-vWP.z*.7,vWP.y*1.1+vWP.x*.3)*.55);
  float l=topf>.5?2.:0.;vec2 uq=q*(topf>.5?.42:.30)+a.xy*.05;vec3 cc=lin(S(tA,vec3(uq,l)).xyz)/avg[int(l)];vec3 t=S(tB,vec3(uq,l)).xyz;
  float lum=dot(vC.xyz,vec3(.33));vec3 base=mix(vec3(lum),vC.xyz,.30)*vec3(.150,.162,.170);
  alb=base*cc*(.55+.85*a.w);ro=.40+.5*t.z;vec2 sl2=-(t.xy-.5)*2.;
  if(tile>.5){ vec2 c=vec2(q.x/.5+md(floor(q.y/.46),2.)*.5+20.,q.y/.46+30.);vec2 f=fract(c);alb=base*(.5+.75*hs(floor(c)))*(.70+.45*a.w)*(.55+.55*f.y);sl2=vec2((f.x-.5)*.7,.5-f.y);ro=.42; }
  if(half_>.5){ alb=base*(.72+.45*a.w)*mix(vec3(1.),cc,.35);sl2*=.3; }
  float run_=S(tN,vec2(q.x*.55,q.y*.035)).w;float wet=ss(.42,.62,run_);
  alb*=1.-.45*ss(.50,.68,run_)*(1.-topf);ro=mix(ro,.24,wet*.55*(1.-topf)+topf*ss(.5,.66,b.w)*.8);
  float moss=ss(.50,.74,a.w*.6+b.w*.35+.20*w_N.y+.16*ss(4.,0.,hgt)-.10*tile);alb=mix(alb,vec3(.020,.028,.012)*(.6+b.w),moss*.55);ro=mix(ro,.9,moss*.6);
  alb*=mix(.55,1.,ss(-.3,2.2,hgt+a.w*1.2));alb=mix(alb,vec3(.018,.014,.016),clamp(vD.y,0.,1.)*ss(.25,.62,a.w*.5+b.w*.5+vD.y*.25)*.92);
  w_N=bumpN(vWP,w_N,-clamp(vec2(dot(sl2,dFdx(q)),dot(sl2,dFdy(q))),-.5,.5)*.95*ss(75.,18.,w_d));
  float cr=ss(.022,.0,abs(a.w-.5))*ss(.0,.25,vD.z);em=vec3(3.,.95,.18)*cr*vD.z*2.2+vC.xyz*max(vC.w,0.)*1.9*(.35+.9*b.w);
`,g:`
  vec2 aq=vWP.xz-vec2(-15.45,-22.15);vec2 l=vec2(aq.x*.2592-aq.y*.9658,aq.x*.9658+aq.y*.2592);
  vec4 a=S(tN,vWP.xz*.045);vec4 b=S(tN,vWP.xz*.23);
  vec2 uq=l*.34+(a.xy-.5)*.25;vec3 cc=lin(S(tA,vec3(uq,1.)).xyz);vec3 t=S(tB,vec3(uq,1.)).xyz;
  alb=cc/avg[1]*vec3(.058,.062,.066)*(.55+.9*a.w);ro=.30+.55*t.z;
  float low=dot(cc,vec3(.33))/dot(avg[1],vec3(.33));
  // black water stands down the middle where the floor has sunk, and in every hollow beyond
  float w=ss(5.9,4.4,abs(l.x)+(a.w-.5)*2.2+(b.w-.5)*.9)*ss(4.15,3.35,abs(l.y)+(b.w-.5)*.5);
  w=max(w,ss(.52,.60,a.w*.62+b.w*.38+(1.-min(low,1.4))*.05));
  w=max(w,ss(24.,31.,length(l*vec2(1.25,1.))+(a.w-.5)*7.));float damp_=max(w,ss(.40,.56,a.w*.62+b.w*.38));
  alb=mix(alb,vec3(.024,.030,.014)*(.6+b.w),ss(.50,.70,b.w*.7+a.x*.3)*(1.-damp_)*.55);
  vec4 mm=marks(vWP.xz,b.w*.6+b.x*.4);alb=mix(alb,vec3(.010,.009,.009),mm.x*.9*(1.-w));
  em=vec3(2.6,.62,.10)*mm.x*(1.-w)*ss(.62,.88,b.z)*ss(.35,.9,fract(U.m0.w)+.2)*.55;
  vec2 tn=(t.xy-.5)*2.;vec3 nn=vec3(tn.x*.2592+tn.y*.9658,0.,-tn.x*.9658+tn.y*.2592);
  vec2 rp=(S(tN,vWP.xz*.17+vec2(U.cam.w*.012,U.cam.w*.009)).xy+S(tN,vWP.xz*.31-vec2(U.cam.w*.010,-U.cam.w*.014)).xy-1.);
  vec2 od=vWP.xz-U.wv.xy;float ol=length(od);float rg=sin((ol-U.wv.z)*7.)*exp(-abs(ol-U.wv.z)*1.6)*min(U.wv.w,1.4);rp+=od/max(ol,.1)*rg*1.2;
  // rain, falling into it
  if(damp_>.02&&w_d<26.) for(int k=0;k<2;k++){ vec2 g=l*(2.1+1.1*float(k))+float(k)*7.3;vec2 id=floor(g);float h=hs(id+float(k)*31.);float ph=fract(U.cam.w*(.9+.5*h)+h*7.);vec2 o=fract(g)-.5-(vec2(hs(id+3.1),hs(id+8.7))-.5)*.5;float r_=length(o);float rw=sin((r_-ph*.42)*62.)*exp(-abs(r_-ph*.42)*22.)*(1.-ph)*(1.-ph)*ss(26.,8.,w_d);rp+=o/max(r_,.02)*rw*1.5; }
  w_N=normalize(mix(normalize(vec3(nn.x*.85,1.,nn.z*.85)*vec3(ss(50.,12.,w_d),1.,ss(50.,12.,w_d))),vec3(rp.x*.10,1.,rp.y*.10),w));
  alb=mix(alb,vec3(.006,.008,.009),w);ro=mix(mix(ro,.24,damp_*.8),.07,w);wat=w;refl_=mix(.25+.55*damp_,1.,w);
`}[v];
// after three.js has done the moon and the sky: the four spells and the braziers, each as a real lamp with its own glint
const FLIT=v=>`
  {
    vec3 wp=vWP;IncidentLight k_;k_.visible=true;
    vec4 LP[4];vec3 LC[4];LP[0]=U.l0;LP[1]=U.l1;LP[2]=U.l2;LP[3]=U.l3;LC[0]=U.c0.xyz;LC[1]=U.c1.xyz;LC[2]=U.c2.xyz;LC[3]=U.c3.xyz;
    for(int i=0;i<4;i++){ if(LP[i].w>.2){ vec3 e=LP[i].xyz-wp;float d=length(e);if(d<LP[i].w){ float at=1.-d/LP[i].w;vec3 c=LC[i];c=mix(vec3(dot(c,vec3(.34))),c,.55)*(at*at/(1.+d*d*.045));
      k_.color=c*1.05;k_.direction=normalize(mat3(viewMatrix)*e);RE_Direct(k_,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
      reflectedLight.directDiffuse+=c*.09*material.diffuseColor; } } }
    vec2 r=wp.xz-vec2(-15.45,-22.15);vec3 p=vec3(r.x*.2592-r.y*.9658,hgt,r.x*.9658+r.y*.2592);vec3 sg=vec3(sign(p.x+.0001),1.,sign(p.z+.0001));
    for(int i=0;i<2;i++){ vec3 b=i==0?vec3(14.6,2.9,5.2):vec3(5.4,2.9,15.2);vec3 e=b*sg-p;float d2=dot(e,e);if(d2<130.){
      float fk=.88+.08*sin(U.cam.w*11.+sg.x*3.+sg.z)+.06*sin(U.cam.w*17.3+sg.z*5.);vec3 c=vec3(3.3,1.18,.30)*fk*ss(130.,20.,d2)/(1.+d2*.085);
      vec3 we=vec3(e.x*.2592+e.z*.9658,e.y,-e.x*.9658+e.z*.2592);k_.color=c*3.0;k_.direction=normalize(mat3(viewMatrix)*we);RE_Direct(k_,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
      reflectedLight.directDiffuse+=c*.22*material.diffuseColor; } }
    float dim=1.-.42*min(U.misc.w,1.);float e_=abs(w_N.x*.9658+w_N.z*.2592);
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-metalnessFactor)*(vec3(.060,.098,.128)*(.62+.38*w_N.y)+vec3(.060,.085,.098)*e_*(.6+.4*max(w_N.y+.3,0.)))*dim;
    { vec3 Lm=vec3(.9658,.0,.2592)*sign(dot(U.fw.xyz,vec3(.9658,0.,.2592)));k_.color=vec3(.62,.88,1.02)*${v=='s'?'3.4':'1.25'}*dim*ss(-.6,3.,hgt+2.);k_.direction=normalize(mat3(viewMatrix)*normalize(Lm+vec3(0.,.42,0.)));RE_Direct(k_,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); }
    ${v=='s'?`// a painter's light over your shoulder, so that a face is always a face
    vec3 K_=normalize(w_V*.62+vec3(U.rt.x,0.,U.rt.z)/max(length(U.rt.xz),.01)*-.62+vec3(0.,.78,0.));k_.color=vec3(1.18,1.04,.88)*2.1*dim*(1.-.55*ss(5.,14.,w_d));k_.direction=normalize(mat3(viewMatrix)*K_);
    RE_Direct(k_,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
    float wl=dot(w_N,K_);totalEmissiveRadiance+=alb*skin*vec3(.16,.035,.020)*ss(-.35,.15,wl)*ss(.55,.05,wl)*dim;
    vec3 hd=normalize(cross(w_N,cross(vec3(0.,1.,.25),w_N))+vec3(0.,.0001,0.));vec3 hh=normalize(K_+w_V);float th=dot(hd,hh)+(b.w-.5)*.22;
    totalEmissiveRadiance+=hair*(alb*1.6+vec3(.05))*pow(max(1.-th*th,0.),34.)*dim*ss(-.2,.5,wl);`:''}
    float nv=max(dot(g_N,w_V),0.);
    totalEmissiveRadiance+=nap*alb*pow(1.-nv,2.6)*vec3(1.05,1.15,1.2)*.9*dim;
    ${v=='s'?`float eg=pow(1.-nv,3.6);totalEmissiveRadiance+=(mist(-w_V)*.95*(.3+.7*ss(-.5,.5,w_N.y+.3))*mix(1.,.4,skin)+min(spellLight(vWP,w_N)*.30,vec3(.42)))*eg*(1.-.8*hair)*(1.-.75*nap)+vA.xyz*eg*.16;`:''}
  }`;
const FEND=v=>`
  ${v=='g'?`{ // what stands in the water is really there: the court drawn again, upside down
    vec2 px=vec2(U.rt.w,U.up.w);vec2 sc_=gl_FragCoord.xy/px;vec2 off=(w_N.xz-g_N.xz)*vec2(1.,.6);off=vec2(dot(off,normalize(U.rt.xz+1e-5)),dot(off,normalize(U.fw.xz+1e-5)));
    vec2 uv=clamp(sc_+off*(wat>.5?.20:.10)/(1.+w_d*.05),.002,.998);float lod=mix(3.6*ro+.6,.0,wat);vec3 R=textureLod(tR,uv,lod).xyz;
    if(wat<.99){ R=R*.5+textureLod(tR,clamp(uv+vec2(0.,.02),.002,.998),lod+.6).xyz*.25+textureLod(tR,clamp(uv-vec2(0.,.02),.002,.998),lod+.6).xyz*.25; }
    float nv=max(dot(w_N,w_V),0.);float F=mix(.035+.75*pow(1.-nv,4.)*(1.-ro),.10+.90*pow(1.-nv,3.),wat);outgoingLight-=reflectedLight.indirectSpecular*refl_*U.wv.w*0.;outgoingLight+=R*F*refl_*1.1; }`:''}
  ${v=='s'?`
  outgoingLight+=vC.xyz*vC.w*2.6;outgoingLight=mix(outgoingLight,vec3(1.5,1.45,1.35)*(.35+.65*pow(1.-max(dot(g_N,w_V),0.),1.5)),vD.z*.75);
  float n=S(tN,vec2(vL.x-vL.z*.8,vL.y*.9+vL.x*.4)*.9).w;float cutv=vD.x*1.15-.06;if(vD.x>.001&&n<cutv){ discard; }
  outgoingLight+=vec3(4.5,1.5,.30)*step(n-cutv,.08)*step(.001,vD.x);
  if(en>.5){ float nv=max(dot(g_N,w_V),0.);float hot=ss(.34,.70,fl)*.62+ss(.35,.85,1.-nv)*.45;outgoingLight=vA.xyz*mix(.16,1.8,ss(.0,.75,hot))+(vA.xyz*.6+vec3(.7,.62,.5))*ss(.70,1.25,hot)*1.8; }`
  :v=='o'?`outgoingLight+=vC.xyz*(kd<11.5?max(vC.w,0.)*step(1.001,vC.w+1.)*2.4:0.);outgoingLight=mix(outgoingLight,vec3(2.6,2.4,2.1),clamp(vD.z,0.,1.)*.9);
  if(vD.x>.001){ float n=S(tN,vec2(vL.x-vL.z*.8,vL.y*.9+vL.x*.4)*.9).w;float cv=vD.x*1.15-.06;if(n<cv){ discard; } outgoingLight+=vec3(4.,1.5,.3)*step(n-cv,.06); }`:''}
  outgoingLight=haze(outgoingLight,-w_V,w_d*${v=='s'?'.45':'1.'},hgt${v=='s'?'+1.2':''})+lair(U.cam.xyz,-w_V,w_d);
`;
function surfMat(v){const m=new T3.MeshStandardMaterial({side:T3.DoubleSide,envMapIntensity:1.5,alphaToCoverage:v=='s'});m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{U:UU,...B_TEX});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+VHEAD(v)).replace('#include <beginnormal_vertex>',VBODY(v)+VOUT(v)+'vec3 objectNormal=N_;').replace('#include <begin_vertex>','vec3 transformed=P_;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+FHEAD).replace('#include <map_fragment>',FSURF(v)+'diffuseColor.rgb=alb;').replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(ro,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=me;')
      .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(mat3(viewMatrix)*w_N);vec3 nonPerturbedNormal=normal;').replace('#include <normal_fragment_maps>','').replace('#include <emissivemap_fragment>','totalEmissiveRadiance=em;')
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+FLIT(v)).replace('#include <opaque_fragment>',FEND(v)+'gl_FragColor=vec4(max(outgoingLight,vec3(0.)),card);').replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','').replace('#include <fog_fragment>','').replace('#include <dithering_fragment>','')};
  m.customProgramCacheKey=()=>'lb-'+v;return m}
function shadeMat(v){const m=new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking,side:T3.DoubleSide});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{U:UU,...B_TEX});sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+VHEAD(v,1)).replace('#include <begin_vertex>',VBODY(v)+'vec3 transformed=P_;')};m.customProgramCacheKey=()=>'lbd-'+v;return m}
let B_TEX={};
const RAWH='precision highp float;precision highp int;precision highp sampler2D;\n';
function rawMat(sh,o={}){return new T3.RawShaderMaterial({glslVersion:T3.GLSL3,uniforms:{U:UU,...B_TEX,...o.u},side:T3.DoubleSide,depthTest:o.depthTest??true,depthWrite:false,transparent:true,blending:o.solid?T3.NoBlending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,blendSrcAlpha:T3.OneFactor,blendDstAlpha:T3.OneMinusSrcAlphaFactor,
  vertexShader:RAWH+UB+'#define POS gl_Position\n#define VID gl_VertexID\n'+sh.tex.map(n=>`uniform sampler2D ${n};`).join('')+sh.attr.map(([n,t])=>`in ${t} ${n};`).join('')+sh.vary.map(([n,t])=>`out ${t} ${n};`).join('')+sh.vs+'\nvoid main(){main_();}',
  fragmentShader:RAWH+UB+'out vec4 OUT;\n'+sh.tex.map(n=>`uniform sampler2D ${n};`).join('')+sh.vary.map(([n,t])=>`in ${t} ${n};`).join('')+sh.fs+'\nvoid main(){main_();}'})}
const FULLV='out vec2 vQ;void main(){vec2 p=vec2(float(gl_VertexID&1)*4.-1.,float(gl_VertexID/2)*4.-1.);vQ=p*.5+.5;gl_Position=vec4(p,1.,1.);}';
const fullMat=(fs,u,b)=>new T3.RawShaderMaterial({glslVersion:T3.GLSL3,uniforms:u,depthTest:false,depthWrite:false,transparent:!!b,blending:b?T3.CustomBlending:T3.NoBlending,blendSrc:T3.OneFactor,blendDst:T3.OneFactor,blendSrcAlpha:T3.OneFactor,blendDstAlpha:T3.OneFactor,vertexShader:RAWH+FULLV,fragmentShader:RAWH+'in vec2 vQ;out vec4 OUT;'+fs});

const pics=async L=>{const S_=512,c=document.createElement('canvas');c.width=c.height=S_;const x=c.getContext('2d',{willReadFrequently:true}),D=new Uint8Array(S_*S_*4*L.length);await Promise.all(L.map(s=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src='data:image/webp;base64,'+s}))).then(I=>I.forEach((im,k)=>{x.drawImage(im,0,0,S_,S_);D.set(x.getImageData(0,0,S_,S_).data,k*S_*S_*4)}));return D};
let PICS=null;
const FAR_=new Set(['cdrum','cdrumw','ccrown','ccone','cfac']),NOCAST=new Set(['ccand','ccrown','ccone','cdrumw','gcand','grock','gwolf','glant','cban','cplin','flame','glass','cfolk','clink']),NOMIRROR=new Set(['gestoc','gcand','cbraz','cdrumw','cban','grock','gwolf','cplin','cdais','cfolk','clink','ccand','cskull','cw']);
class Stage3{
  static async make(cv,wax){
    const b=new Stage3;b.cv=cv;b.name='three.js';b.zo=false;b.ms_={};b.mir=true;
    const r=b.r=new T3.WebGLRenderer({canvas:cv,antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'});r.outputColorSpace=T3.LinearSRGBColorSpace;r.toneMapping=T3.NoToneMapping;r.autoClear=false;r.shadowMap.enabled=true;r.shadowMap.type=LOW?T3.PCFShadowMap:T3.PCFSoftShadowMap;r.setPixelRatio(1);r.info.autoReset=false;r.debug.checkShaderErrors=!!self.__lb;
    const an=min(4,r.capabilities.getMaxAnisotropy());
    PICS??=await Promise.all([pics(ASSETS.layers.map(l=>l[0])),pics(ASSETS.layers.map(l=>l[1]))]);wax(.35);
    const arr=D=>{const t=new T3.DataArrayTexture(D,512,512,LAY);t.format=T3.RGBAFormat;t.wrapS=t.wrapT=T3.RepeatWrapping;t.minFilter=T3.LinearMipmapLinearFilter;t.magFilter=T3.LinearFilter;t.generateMipmaps=true;t.anisotropy=an;t.needsUpdate=true;return t};
    const avg=[],lin=v=>v*(v*(v*.305306+.682171)+.012523);for(let l=0;l<LAY;l++){const s=[0,0,0],o=l*512*512*4;for(let i=0;i<4096;i++)for(let k=0;k<3;k++)s[k]+=lin(PICS[0][o+i*64*4+k]/255)/4096;const fa=ASSETS.favg[l];avg.push(new T3.Vector3(...(fa||s).map(v=>max(v,.01))))}
    const tn=new T3.DataTexture(texMips[0],512,512,T3.RGBAFormat,T3.UnsignedByteType);tn.mipmaps=texMips.map((d,i)=>({data:d,width:512>>i,height:512>>i}));tn.wrapS=tn.wrapT=T3.RepeatWrapping;tn.minFilter=T3.LinearMipmapLinearFilter;tn.magFilter=T3.LinearFilter;tn.generateMipmaps=false;tn.needsUpdate=true;
    b.bt=new T3.DataTexture(boneA,BW,BH,T3.RGBAFormat,T3.HalfFloatType);b.bt.needsUpdate=true;
    b.tr={value:null};B_TEX={tN:{value:tn},tK:{value:b.bt},tA:{value:arr(PICS[0])},tB:{value:arr(PICS[1])},tR:b.tr,avg:{value:avg}};
    b.sc=new T3.Scene;b.sc.matrixWorldAutoUpdate=false;b.cam=new T3.PerspectiveCamera;b.cam.matrixAutoUpdate=b.cam.matrixWorldAutoUpdate=false;b.mc=b.cam.clone();b.mc.matrixAutoUpdate=b.mc.matrixWorldAutoUpdate=false;b.mc.layers.set(1);b.fc=new T3.OrthographicCamera;
    b.mat={s:surfMat('s'),o:surfMat('o'),m:surfMat('m'),g:surfMat('g')};b.sha={s:shadeMat('s'),o:shadeMat('o'),m:shadeMat('m')};b.ms={};b.fx={};
    const sun=b.sun=new T3.DirectionalLight(0xffffff,1);sun.color.setRGB(.70,.93,1.16);sun.intensity=3.6;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;const R_=LOW?25:28;Object.assign(sun.shadow.camera,{left:-R_,right:R_,top:R_,bottom:-R_,near:1,far:120});sun.shadow.camera.updateProjectionMatrix();sun.layers.enable(1);sun.matrixAutoUpdate=sun.target.matrixAutoUpdate=true;b.sc.add(sun,sun.target);
    // the sky, once as itself and once as the light that comes from everywhere
    const skF=COMMON+SKYF;b.add_('sky',new T3.Mesh(b.tri_(),rawMat({tex:['tN'],attr:[],vary:[['vD','vec3']],vs:'void main_(){ vec2 p=vec2(f_(VID&1)*4.-1.,f_(VID/2)*4.-1.);vD=U.fw.xyz+U.rt.xyz*p.x+U.up.xyz*p.y;POS=vec4(p,1.,1.); }',fs:skF+'void main_(){ vec3 d=normalize(vD);OUT=vec4(skyC(d)+lair(U.cam.xyz,d,90.),1.); }'},{solid:1})),50,1);
    {const s=new T3.Scene,m=new T3.Mesh(new T3.SphereGeometry(10,48,32),new T3.RawShaderMaterial({glslVersion:T3.GLSL3,side:T3.BackSide,depthWrite:false,uniforms:{U:UU,...B_TEX},vertexShader:RAWH+'in vec3 position;uniform mat4 modelViewMatrix;uniform mat4 projectionMatrix;out vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:RAWH+UB+'uniform sampler2D tN;in vec3 vD;out vec4 OUT;'+COMMON+SKYF+'void main(){vec3 d=normalize(vD);vec3 c=skyC(vec3(d.x,abs(d.y),d.z));OUT=vec4(d.y<0.?c*.35:c,1.);}'}));s.add(m);const p=new T3.PMREMGenerator(r);b.env=p.fromScene(s,.02).texture;p.dispose();b.sc.environment=b.env}wax(.55);
    b.gr=G.all.map(c=>{const g=new T3.BufferGeometry,ib=new T3.InterleavedBuffer(c.v,12);['aP','aN','aC'].forEach((n,i)=>g.setAttribute(n,new T3.InterleavedBufferAttribute(ib,4,i*4)));g.setIndex(new T3.BufferAttribute(G.hi,1));const m=new T3.Mesh(g,b.mat.g);m.receiveShadow=true;return b.add_(null,m,30)});
    const Q=(n,arr_,attrs,ord,o={})=>{const g=new T3.InstancedBufferGeometry,st=attrs.reduce((a,[,s])=>a+s,0),ib=new T3.InstancedInterleavedBuffer(arr_,st,1);ib.setUsage(T3.DynamicDrawUsage);let k=0;for(const[a,s]of attrs){g.setAttribute(a,new T3.InterleavedBufferAttribute(ib,s,k));k+=s}if(o.base)g.setAttribute('aP',new T3.BufferAttribute(o.base.v,4));g.setIndex(new T3.BufferAttribute(o.idx||new Uint16Array([0,1,2,2,1,3]),1));const m=new T3.Mesh(g,rawMat(SH[n]));b.add_(n,m,ord,1);m.ib=ib;m.st=st;return m},four_=(...a)=>a.map(n=>[n,4]);
    Q('ward',new Float32Array(120),four_('iA','iC','iM'),60,{base:{v:four(M.dome)},idx:new Uint16Array(M.dome.i)});Q('strand',strA,four_('iA','iB','iC','iM'),61);Q('comet',cmA,four_('iA','iB','iD','iE','iC'),62);Q('pane',pnA,four_('iA','iB','iC','iM'),63);Q('beam',bmA,four_('iA','iB','iC','iM'),64);Q('flash',flA,four_('iA','iB','iC'),65);
    Q('rain',new Float32Array(4),four_('iA'),59.5,{idx:new Uint16Array(Array.from({length:(LOW?320:520)*6},(_,i)=>(i/6|0)*4+[0,1,2,0,2,3][i%6]))});Q('swarm',swA,four_('iA','iB','iK','iC','iM'),66,{idx:new Uint16Array(Array.from({length:SW*6},(_,i)=>(i/6|0)*4+[0,1,2,0,2,3][i%6]))});Q('blast',new Float32Array(12*12),four_('iA','iB','iC'),67);Q('fire',fbA,four_('iA','iB','iC','iM'),68);Q('spray',sprayA,four_('iP','iV','iK','iC'),69);
    for(const k in inst)if(DUELK.has(k))b.mesh(k);
    // developing: down through five sizes for the glow, up again, then the print
    b.ps=new T3.Scene;b.pq=new T3.Mesh(b.tri_(),null);b.pq.frustumCulled=false;b.ps.add(b.pq);const t=()=>({value:null}),px=()=>({value:new T3.Vector2});
    b.pd=fullMat(`uniform sampler2D t;uniform vec2 px;uniform float first;vec3 g(vec2 o){ vec3 c=min(texture(t,vQ+o*px).xyz,vec3(24.));if(first>.5){ float m=max(c.x,max(c.y,c.z));c*=smoothstep(.55,1.9,m)/(1.+m*.10); } return c; }
      void main(){ vec3 c=g(vec2(0.))*.125+(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.125+(g(vec2(-2.,0.))+g(vec2(2.,0.))+g(vec2(0.,-2.))+g(vec2(0.,2.)))*.0625+(g(vec2(-2.,-2.))+g(vec2(2.,-2.))+g(vec2(-2.,2.))+g(vec2(2.,2.)))*.03125;OUT=vec4(c,1.); }`,{t:t(),px:px(),first:{value:0}});
    b.pu=fullMat(`uniform sampler2D t;uniform vec2 px;uniform float k;void main(){ vec3 c=texture(t,vQ).xyz*.25;for(int i=0;i<4;i++){ vec2 d=vec2(float(i&1)*2.-1.,float(i/2)*2.-1.);c+=texture(t,vQ+d*px).xyz*.0625+(texture(t,vQ+vec2(d.x,0.)*px*1.2).xyz+texture(t,vQ+vec2(0.,d.y)*px*1.2).xyz)*.0625; }OUT=vec4(c*k,1.); }`,{t:t(),px:px(),k:{value:1}},1);
    b.pp=fullMat(UB+COMMON+`uniform sampler2D tS;uniform sampler2D tB;uniform sampler2D tN;
      vec3 pic(vec2 q){ return textureLod(tS,clamp(q,vec2(.001),vec2(.999)),0.).xyz; }
      void main(){ vec2 q=vQ;vec2 c=q-.5;float r2=dot(c,c);
        vec2 sv=(q-U.sk.xy)*vec2(U.misc.x,1.);float sd=length(sv);vec2 sn=sv/max(sd,.0001)*vec2(1./U.misc.x,1.);float lip=ss(.16,.0,abs(sd-U.sk.z))*U.sk.w;q-=sn*lip*.085;
        float split=.0016*r2+lip*.006+U.post.y*.006*ss(.05,.4,r2);vec2 dir=mix(c,sn,sat(lip*3.));
        vec3 col=vec3(pic(q+dir*split).x,pic(q).y,pic(q-dir*split).z);
        vec3 gl=texture(tB,q).xyz;
        // light that comes down the lane through the mist
        vec2 s=U.post.zw;vec3 ray=vec3(0.);if(abs(s.x-.5)<1.1&&abs(s.y-.5)<1.1){ vec2 st=(s-q)*.11;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<8;i++){ ray+=texture(tB,q+st*(float(i)+j)).xyz*(1.-float(i)*.10); } ray*=.125*ss(1.1,.2,length(s-.5)); }
        col+=gl*vec3(1.02,.96,1.)*.34+ray*.20;
        col=aces(col*1.12);
        // colour that burns keeps its colour: only the very heart goes white
        col=pow(col,vec3(1./2.2));
        float lum=dot(col,vec3(.3,.55,.15));col=mix(col,col*col*(3.-2.*col),.26);
        col=mix(vec3(lum),col,1.12);col*=mix(vec3(.93,1.,1.07),vec3(1.04,1.,.95),ss(.05,.60,lum));
        col*=1.-.55*ss(.14,.62,r2);
        ${POSTCUT.replace(/SL\(tN/g,'textureLod(tN')}
        col+=(fract(sin(dot(gl_FragCoord.xy+fract(U.cam.w)*vec2(31.,77.),vec2(12.9898,78.233)))*43758.5453)-.5)*.014;
        OUT=vec4(col,1.); }`,{U:UU,tS:t(),tB:t(),tN:{value:tn}});
    return b}
  tri_(){const g=new T3.BufferGeometry;g.setIndex(new T3.BufferAttribute(new Uint16Array([0,1,2]),1));return g}
  add_(k,m,ord,mir){m.frustumCulled=false;m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false;m.renderOrder=ord;m.geometry.boundingSphere={center:new T3.Vector3,radius:1e9,clone(){return this}};if(mir)m.layers.enable(1);this.sc.add(m);if(k)this.fx[k]=m;return m}
  // one mesh for each kind of thing, drawn as many times as it is asked for
  mesh(k){const o=M[k],v=RIG[k]?'s':MASON.has(k)?'m':'o',g=new T3.InstancedBufferGeometry,ib=new T3.InterleavedBuffer(o.v,12),q=inst[k],ii=new T3.InstancedInterleavedBuffer(q.a,20,1);ii.setUsage(T3.DynamicDrawUsage);['aP','aN','aC'].forEach((n,i)=>g.setAttribute(n,new T3.InterleavedBufferAttribute(ib,4,i*4)));['iA','iQ','iC','iM','iD'].forEach((n,i)=>g.setAttribute(n,new T3.InterleavedBufferAttribute(ii,4,i*4)));g.setIndex(new T3.BufferAttribute(o.i instanceof Uint16Array||o.i instanceof Uint32Array?o.i:new Uint16Array(o.i),1));
    const m=new T3.Mesh(g,this.mat[v]);m.customDepthMaterial=this.sha[v];m.castShadow=!NOCAST.has(k);m.receiveShadow=true;m.vb=ib;m.ib=ii;this.add_(null,m,FAR_.has(k)?20:v=='s'?0:v=='o'?5:10,!NOMIRROR.has(k));return this.ms[k]=m}
  recut(k,v,i){const m=this.ms[k];if(!m)return;m.vb.array.set(v);m.vb.needsUpdate=true;m.geometry.index.array.set(i);m.geometry.index.needsUpdate=true}
  async ready(){this.target(64,64);this.look(this.cam);for(const k in this.ms)this.ms[k].geometry.instanceCount=0;this.r.setRenderTarget(this.rt);await this.r.compileAsync(this.sc,this.cam);this.r.setRenderTarget(null)}
  target(w,h){for(const o of[this.rt,this.rr,...(this.lv||[])])o?.dispose();const R=(w,h,o={})=>new T3.WebGLRenderTarget(max(2,w|0),max(2,h|0),{type:T3.HalfFloatType,format:T3.RGBAFormat,minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,depthBuffer:false,generateMipmaps:false,...o});
    this.rt=R(w,h,{depthBuffer:true,samples:MSAA});this.lv=[1,2,3,4,5,6].map(k=>R(w>>k,h>>k));const m=LOW?.42:.5;this.rr=R(w*m,h*m,{depthBuffer:true,generateMipmaps:true,minFilter:T3.LinearMipmapLinearFilter});this.tr.value=this.rr.texture;this.r.setSize(this.cv.width,this.cv.height,false)}
  look(c,h){const{R,U:V,F,E,tx,ty}=view,s=h===undefined?1:-1,m=v=>[v[0],v[1]*s,v[2]],e=s>0?E:[E[0],2*h-E[1],E[2]],r=m(R),u=m(V),f=m(F),n=.12,a=700;c.matrixWorld.set(r[0],u[0],-f[0],e[0],r[1],u[1],-f[1],e[1],r[2],u[2],-f[2],e[2],0,0,0,1);c.matrixWorldInverse.copy(c.matrixWorld).invert();c.projectionMatrix.set(1/tx,0,0,0,0,1/ty,0,0,0,0,(a+n)/(n-a),2*a*n/(n-a),0,0,-1,0);c.projectionMatrixInverse.copy(c.projectionMatrix).invert()}
  pass(m,to,u){for(const k in u){const v=m.uniforms[k];if(v.value?.set&&Array.isArray(u[k]))v.value.set(...u[k]);else v.value=u[k]}this.pq.material=m;this.r.setRenderTarget(to);this.r.render(this.ps,this.fc)}
  frame(water){const r=this.r,s=this.sun,C=view.sc;r.info.reset();this.bt.needsUpdate=true;s.position.set(C[0]+SUN[0]*60,C[1]+SUN[1]*60,C[2]+SUN[2]*60);s.target.position.set(C[0],C[1],C[2]);s.updateMatrixWorld();s.target.updateMatrixWorld();
    // snap the moon's camera to its own grain, so that shadows never crawl
    {const k=s.shadow.camera;k.position.copy(s.position);k.lookAt(s.target.position);k.updateMatrixWorld();const g=2*k.right/2048,v=new T3.Vector3(0,0,0).applyMatrix4(k.matrixWorldInverse.copy(k.matrixWorld).invert()),dx=v.x-round(v.x/g)*g,dy=v.y-round(v.y/g)*g,e=k.matrixWorld.elements,o=new T3.Vector3(e[0]*dx+e[4]*dy,e[1]*dx+e[5]*dy,e[2]*dx+e[6]*dy);s.position.add(o);s.target.position.add(o);s.updateMatrixWorld();s.target.updateMatrixWorld()}
    s.castShadow=true;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=shadeOn&&!(this.thrift>1&&!this.odd);s.intensity=3.6*(1-.5*min(gloom,1));this.sc.environmentIntensity=1-.4*min(gloom,1);
    this.look(this.cam);r.setClearColor(0,1);
    this.odd=!this.odd;if(!(this.thrift>0&&this.odd)){const keep=U.slice(0,32),h=water,E=view.E,mm=(o)=>{U[o+1]*=-1};U[17]=2*h-E[1];mm(20);mm(24);mm(28);this.look(this.mc,h);{const p=this.mc.projectionMatrix.clone().multiply(this.mc.matrixWorldInverse);U.set(p.elements,0)}const sn=r.shadowMap.needsUpdate;r.shadowMap.needsUpdate=false;const tr=this.tr.value;this.tr.value=null;for(const g of this.gr)g.layers.disable(1);r.setRenderTarget(this.rr);r.clear();r.render(this.sc,this.mc);this.tr.value=tr;U.set(keep,0);r.shadowMap.needsUpdate=sn}
    r.setRenderTarget(this.rt);r.clear();r.render(this.sc,this.cam);this.tris=r.info.render.triangles;
    const L=this.lv;let src=this.rt;L.forEach((t,i)=>{this.pass(this.pd,t,{t:src.texture,px:[1/src.width,1/src.height],first:i?0:1});src=t});for(let i=L.length-1;i>0;i--)this.pass(this.pu,L[i-1],{t:L[i].texture,px:[1/L[i].width,1/L[i].height],k:[0,.55,.62,.70,.78,.85][i]*1.0});
    this.pass(this.pp,null,{tS:this.rt.texture,tB:L[0].texture});this.calls=r.info.render.calls}
  put(k,n,a){const m=this.fx[k];m.visible=n>0;if(!n)return;m.geometry.instanceCount=n;const ib=m.ib;if(a)ib.array.set(a);ib.clearUpdateRanges();ib.addUpdateRange(0,n*m.st);ib.needsUpdate=true}
  async sync(){this.r.getContext().finish()}
  kill(){this.dead=1;try{for(const o of[this.rt,this.rr,...(this.lv||[])])o?.dispose();this.r.dispose();this.r.forceContextLoss()}catch(e){}}
}
