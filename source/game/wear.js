/* =====================================================================
   THE WARDROBE. Your own wizard: every choice is a number, twelve of them make a person, and those twelve
   are all that is sent to a friend's phone. The figure is melted and cut again whenever one of them changes.
   ===================================================================== */
const SKINS=[[.74,.56,.47],[.66,.46,.36],[.55,.36,.26],[.41,.255,.17],[.28,.165,.11],[.18,.105,.078],[.34,.40,.30],[.40,.40,.50]],
 HAIRC=[[.56,.55,.54],[.44,.30,.13],[.15,.078,.045],[.026,.023,.029],[.32,.080,.024],[.085,.13,.32],[.32,.09,.18],[.06,.16,.10]],
 DYES=[[.024,.032,.075],[.150,.013,.020],[.075,.020,.115],[.014,.072,.056],[.017,.017,.023],[.27,.245,.20],[.21,.070,.018],[.012,.085,.105]],
 TRIMS=[[.50,.33,.11],[.44,.47,.54],[.44,.20,.11],[.075,.075,.09]],
 LIGHTS=[1,0,2,3,4],
 WEAR=[['Face',1,['Clean','Short beard','Long beard','Moustache','Goatee'],[[0,SKINS]]],
  ['Hair',2,['Tousled','Long','Bob','Ponytail','Bun','Curls','Spikes','Shaved','Braids'],[[3,HAIRC]]],
  ['Robe',4,['Duel coat','Gown','Long robe','Battle coat','Scholar'],[[5,DYES],[6,TRIMS]]],
  ['Cape',7,['None','Cloak','Half cape','Torn','Fur','Tails'],[[8,DYES]]],
  ['Hat',9,['None','Pointed','Wide brim','Hood','Crown','Antlers','Circlet','Mask'],[]],
  ['Wand',10,['Plain','Vine','Bone','Crystal','Thorn','Gilded','Antler'],[[11,LIGHTS]]]],
 LMAX=[8,5,9,8,5,8,4,6,8,8,7,5],LOOK0=[1,0,0,3,3,4,1,3,1,0,4,0],NAMES=['Wren','Sorrel','Bram','Isolde','Corvin','Maren','Odile','Rook'];
let upMesh=()=>{};
const okLook=L=>LMAX.map((n,i)=>{const v=Array.isArray(L)?L[i]|0:LOOK0[i];return v>=0&&v<n?v:0}),okName=s=>String(s??'').replace(/[^\p{L}\p{N} .'-]/gu,'').trim().slice(0,12);
const WVMAX=16000,WIMAX=84000;
function fit(id,L){
  const[sk,bd,hr,hc,rb,rc,tr,cp,cc,ht,wd,lt]=okLook(L),C=DYES[rc],D=mul(C,.62),Q=DYES[cc],G=TRIMS[tr],S_=SKINS[sk],H=HAIRC[hc],B_=[.070,.045,.032],LC=VC[LIGHTS[lt]],hood=ht==3,mask=ht==7,sb=s=>s<0?['al','al2','ll','ll2']:['ar','ar2','lr','lr2'],cr=[.36,.33,.28];
  beast(id,MAGEB,m=>{
    const hem=[[Cp('hem',[0,1.0,.02],[0,.56,.07],.165,.245,C,.09),.60],[Cp('hem',[0,.98,.01],[0,.10,.04],.17,.40,C,.10),.10],[Cp('hem',[0,1.0,.02],[0,.20,.05],.170,.315,C,.09),.16],[Cp('hem',[0,1.0,.02],[0,.50,.08],.170,.270,C,.09),.55],[Cp('hem',[0,1.0,.02],[0,.80,.05],.165,.195,C,.07),.74]][rb];
    m.body([Eq('torso',[0,1.34,0],[.205,.175,.135],C,.08),Eq('torso',[0,1.12,0],[.160,.17,.115],C,.10),Eq('root',[0,.95,0],[.175,.12,.135],C,.08),...both(s=>[Eq('torso',[s*.19,1.455,0],[.085,.055,.082],D,.06)]),hem[0]],.034,(p,n,c)=>{
      if(rb!=1&&n[1]<-.45&&p[1]<hem[1]+.03)return mul(D,.7);const x=abs(p[0]);
      if(p[2]<0){if(rb==4){if(x<.075-(1.42-p[1])*.05&&p[1]>1.02&&p[1]<1.45)return x<.012?mul(G,.6):cr;if(x<.10&&p[1]>1.0&&p[1]<1.46)return mul(D,.6)}
        else if(rb==2){if(x<.052&&p[1]<1.42)return x>.036?mul(G,.7):mul(D,.5)}else if(rb==3){if(x<.02&&p[1]<1.42)return G}else if(x<.022&&p[1]<1.42)return G}return c});
    m.body(both(s=>{const[a,b,l,k]=sb(s),w=rb==2||rb==1;return[Cp(a,[s*.215,1.43,0],[s*.30,1.17,.02],.066,.052,C,.05),Cp(b,[s*.30,1.16,.02],[s*.335,w?.94:.91,-.03],.050,w?.108:.068,C,.05),Eq(b,[s*.340,.845,-.04],[.036,.056,.040],rb==3?B_:S_,.02),Cp(l,[s*.105,.88,0],[s*.12,.50,-.01],.076,.058,D,.05),Cp(k,[s*.12,.50,-.01],[s*.125,.12,.01],.064,.044,B_,.04),Eq(k,[s*.125,.045,-.060],[.046,.042,.125],B_,.04),Cp(k,[s*.125,.040,-.14],[s*.130,.050,-.235],.032,.010,B_,.03)]}),.036,(p,n,c)=>c,0);
    m.tx=4;for(const s of[-1,1]){m.bn=s<0?'al2':'ar2';bandR(m,[s*.335,rb==2||rb==1?.925:.905,-.03],rb==2||rb==1?[.110,.110]:[.080,.080],.008,G,14);
      if(rb==3){m.bn=s<0?'al':'ar';for(let i=0;i<3;i++){m.ball([s*(.225+i*.030),1.475-i*.050,0],[.110-i*.008,.040,.115-i*.008],mul(G,i%2?.8:.5),14,8);spike(m,[s*(.28+i*.03),1.48-i*.05,0],[s*(.44+i*.02),1.63-i*.075,.04],.036,G)}m.bn=s<0?'ll2':'lr2';m.ball([s*.12,.50,-.055],[.062,.075,.040],mul(G,.7),10,7)}
      if(rb==0){m.bn='torso';for(let i=0;i<3;i++)m.ball([s*.075,1.38-i*.085,-.125+i*.006],[.010,.010,.008],G,7,5)}}tatters(m,mul(C,.85),mul(D,.55),rb==4?7:12,[.74,.86,.80,.70,.42][rb],hr+3);
    if(rb==3){m.tx=2;m.bn='torso';let q=null;for(let i=0;i<=9;i++){const t=i/9,x=-.165+.30*t,y=1.44-.42*t,p=[x,y,-.150*Math.sqrt(max(.12,1-(x/.235)**2))-.004];if(q)m.tube(q,p,.021,.021,B_,6,0,0,false);q=p}m.tx=4;m.ball([-.03,1.25,-.165],[.034,.034,.014],G,9,6)}
    m.bn='root';m.tx=2;bandR(m,[0,1.0,0],[.176,.140],rb==2?.040:.030,rb==2?mul(D,.5):B_,20);m.tx=4;m.ball([0,1.0,-.145],[.028,.036,.016],G,9,7);if(rb==2){m.tx=3;m.bn='hem';m.tube([.05,.98,-.15],[.075,.62,-.23],.026,.034,mul(D,.5),7)}
    // the neck: a scarf in the cape's colour, or a proper collar
    m.tx=3;m.bn='torso';const sc=mul(mixV(Q,C,.4),.85);if(rb==4){bandR(m,[0,1.505,0],[.095,.090],.026,cr,16);m.ball([0,1.455,-.135],[.030,.045,.020],mul(G,.9),9,7)}else if(rb==1){for(let i=0;i<19;i++){const a=(i-9)/9*1.9,k=1-.30*abs(i-9)/9;m.tube([sin(a)*.120,1.46,cos(a)*.105],[sin(a)*(.12+.085*k),1.46+.21*k,cos(a)*(.105+.075*k)],.024,.020,C,6,0,0,i%1==0);}}else cowl(m,sc)
    // the head
    m.body([...FACE(S_),...(hr==7||hr==4||hr==3?both(s=>[Eq('head',[s*.100,1.655,.0],[.014,.030,.020],S_,.02)]):[])],.0225,(p,n,c)=>hr==7&&!hood&&p[1]>1.715+p[2]*-.35&&p[2]>-.09?mixV(S_,H,.45):flesh(p,c),0);
    if(mask){m.tx=5;m.bn='head';m.ball([0,1.668,-.040],[.107,.118,.102],[.40,.37,.32],16,12,d=>1-.10*max(0,-d[1])*abs(d[0]));m.tx=0;for(const s of[-1,1]){m.ball([s*.044,1.678,-.130],[.026,.017,.016],[.03,.02,.05],9,6);m.gl=1;m.ball([s*.044,1.677,-.141],[.012,.011,.008],LC,7,5);m.gl=0;m.tube([s*.058,1.655,-.128],[s*.074,1.575,-.100],.006,.003,G,5)}m.tube([0,1.76,-.118],[0,1.66,-.146],.007,.007,G,5)}
    else eyesM(m,LC,mul(H,.7));
    // beards
    const mo=both(s=>[Cp('head',[s*.010,1.622,-.132],[s*.062,1.602,-.112],.017,.008,H,.012)]);
    if(!mask){if(bd==1)m.body([Eq('head',[0,1.578,-.052],[.090,.062,.078],H,.03),...mo,...both(s=>[Cp('head',[s*.088,1.66,-.035],[s*.074,1.59,-.055],.024,.030,H,.03)])],.024,(p,n,c)=>c,0);
      else if(bd==2)m.body([Eq('head',[0,1.578,-.056],[.090,.062,.078],H,.03),...mo,...both(s=>[Cp('head',[s*.088,1.66,-.035],[s*.074,1.59,-.055],.024,.034,H,.03)]),Cp('head',[0,1.56,-.085],[.012,1.38,-.165],.078,.050,H,.05),Cp('head',[.012,1.38,-.165],[-.012,1.22,-.185],.050,.010,H,.05)],.025,(p,n,c)=>mul(c,.70+.36*(sin(p[0]*150+p[1]*22)*.5+.5)),2);
      else if(bd==3)m.body(both(s=>[Cp('head',[s*.008,1.624,-.134],[s*.058,1.606,-.118],.018,.012,H,.012),Cp('head',[s*.058,1.606,-.118],[s*.096,1.632,-.100],.011,.004,H,.012)]),.014,(p,n,c)=>c,0);
      else if(bd==4)m.body([Eq('head',[0,1.560,-.100],[.032,.034,.026],H,.02),Cp('head',[0,1.545,-.108],[0,1.480,-.122],.024,.006,H,.02),...mo],.017,(p,n,c)=>c,0)}
    // hair. A hood hides it, a hat only flattens it
    const flat=ht==1||ht==2,cap=[Eq('head',[0,1.735-(flat?.02:0),.022],[.126,flat?.085:.098,.130],H,.05)],face=Eq('head',[0,1.650,-.138],[.078,.092,.09],H,.03,{cut:1}),hx=(A,h=.026,f=1)=>m.body([...cap,...A,...(f?[face]:[])],h,(p,n,c)=>mul(c,.72+.36*(sin(p[0]*95+p[2]*70)*.5+.5)),2);
    if(!hood&&hr!=7){
      if(hr==0)hx([[-.09,1.76,-.07,-.12,1.70,-.10],[.02,1.80,-.09,.09,1.76,-.13],[-.03,1.80,-.08,-.06,1.745,-.135],[.10,1.74,-.03,.128,1.655,-.03],[-.10,1.74,-.02,-.128,1.655,-.02],[0,1.80,.06,.05,1.86,.12],[-.06,1.79,.08,-.10,1.80,.16],[.05,1.72,.12,.07,1.60,.13],[-.05,1.72,.12,-.06,1.60,.13]].filter(v=>!flat||v[4]<1.79).map(v=>Cp(v[2]>.05?'hair':'head',v.slice(0,3),v.slice(3),.046,.010,H,.035)),.026,0);
      if(hr==1)hx([Cp('hair',[0,1.72,.10],[0,1.20,.17],.105,.050,H,.07),...both(s=>[Cp('hair',[s*.095,1.70,.02],[s*.125,1.40,.05],.040,.018,H,.05)])]);
      if(hr==2)hx([Cp('head',[0,1.72,.05],[0,1.58,.06],.120,.112,H,.05),...both(s=>[Cp('head',[s*.105,1.72,-.02],[s*.118,1.555,-.035],.036,.034,H,.04)]),Cp('head',[-.07,1.785,-.09],[.07,1.765,-.115],.028,.024,H,.03)]);
      if(hr==3){hx([Cp('hair',[0,1.775,.12],[0,1.72,.225],.040,.058,H,.03),Cp('hair',[0,1.72,.225],[.01,1.32,.245],.060,.010,H,.04)]);m.tx=4;m.bn='hair';bandR(m,[0,1.765,.150],[.046,.030],.012,G,12)}
      if(hr==4){hx([Eq('head',[0,flat?1.70:1.885,flat?.175:.055],[.078,.070,.076],H,.02),...both(s=>[Cp('head',[s*.100,1.72,-.045],[s*.116,1.60,-.055],.014,.006,H,.02)])]);if(!flat){m.tx=4;m.bn='head';bandR(m,[0,1.835,.045],[.050,.050],.010,G,14);m.tube([-.13,1.93,.02],[.13,1.85,.09],.007,.007,G,6)}}
      if(hr==5){const r=rng(9),A=[];for(let i=0;i<26;i++){const a=i*2.4,y=1.62+.20*((i*7%26)/26),R=.135*Math.sqrt(max(.1,1-((y-1.72)/.16)**2));const p=[sin(a)*R,y,cos(a)*R*.95+.03];if(p[2]<-.045&&y<1.74)continue;if(flat&&y>1.75)continue;A.push(Eq('head',p,[.042+.012*r(),.040,.042],H,.014))}hx(A,.022)}
      if(hr==6)hx([[0,1.80,-.06,0,1.93,-.10],[-.05,1.80,0,-.09,1.96,-.01],[.05,1.80,0,.09,1.96,-.01],[0,1.81,.04,0,1.99,.09],[-.07,1.77,.07,-.15,1.88,.13],[.07,1.77,.07,.15,1.88,.13],[0,1.76,.10,0,1.84,.24],[-.05,1.70,.12,-.08,1.68,.23],[.05,1.70,.12,.08,1.68,.23]].filter(v=>!flat||v[4]<1.8).map(v=>Cp('head',v.slice(0,3),v.slice(3),.048,.004,H,.022)),.024,0);
      if(hr==8){hx([]);m.tx=3;for(const s of[-1,1]){for(let i=0;i<8;i++){const t=i/7;m.bn=i<2?'head':'hair';m.ball([s*(.112+.030*sin(t*2.6)),1.62-.40*t,-.02-.085*t],[.036-.012*t,.036,.034-.012*t],mul(H,i%2?.88:1.04),9,7)}m.bn='hair';m.tx=4;bandR(m,[s*.125,1.205,-.106],[.022,.022],.009,G,9);m.tx=3;m.tube([s*.125,1.20,-.106],[s*.125,1.14,-.110],.020,.003,H,7)}}}
    // hats
    m.bn='head';const HB=mixV(C,Q,.25);
    if(ht==1){m.body([Cp('head',[0,1.80,.015],[.01,1.95,.035],.128,.086,HB,.03),Cp('hair',[.01,1.95,.035],[.035,2.09,.085],.084,.046,HB,.04),Cp('hair',[.035,2.09,.085],[.02,2.16,.175],.045,.010,HB,.04)],.026,(p,n,c)=>c,3);brim(m,.265,1.800,HB,G,.035);m.tx=4;bandR(m,[0,1.835,.018],[.128,.128],.020,G,20);m.gl=.9;m.ball([0,1.838,-.118],[.022,.026,.014],LC,8,6);m.gl=0}
    if(ht==2){m.body([Eq('head',[0,1.845,.015],[.128,.085,.128],HB,.03)],.024,(p,n,c)=>c,3);brim(m,.315,1.800,HB,G,.060);m.tx=2;bandR(m,[0,1.828,.015],[.130,.130],.018,B_,20);m.tx=3;let q=[.115,1.83,.02];for(let i=1;i<=7;i++){const t=i/7,p=[.115+.075*t,1.83+.26*sin(t*2.0),.02+.27*t];m.tube(q,p,.010+.032*sin(t*2.6),.010+.032*sin((i+1)/7*2.6),mixV(G,[1,.95,.85],.35),7,0,0,i==7);q=p}}
    if(hood)m.body([Eq('head',[0,1.70,.035],[.165,.175,.160],C,.05),Eq('head',[0,1.665,-.125],[.105,.140,.13],C,.03,{cut:1}),Cp('hair',[0,1.80,.08],[0,1.76,.24],.095,.03,C,.07),Eq('torso',[0,1.47,.02],[.185,.085,.155],C,.06)],.032,(p,n,c)=>p[2]<-.085?mul(c,.45):c,3);
    if(ht==4){m.tx=4;bandR(m,[0,1.800,.005],[.126,.130],.017,G,20);for(let i=0;i<9;i++){const a=i/9*6.2832,x=sin(a)*.128,z=.005-cos(a)*.132;m.tube([x,1.805,z],[x*1.16,1.805+(i%2?.070:.115),z*1.16],.020,.003,G,6);if(!(i%2)){m.gl=.9;m.ball([x*1.05,1.822,z*1.06],[.012,.015,.012],LC,6,5);m.gl=0}}}
    if(ht==5){m.tx=4;bandR(m,[0,1.785,-.005],[.124,.128],.014,G,18);for(const s of[-1,1]){let q=[s*.10,1.79,0];const AN=[.80,.70,.54];for(const[x,y,z,w]of[[.17,1.92,.02,.020],[.20,2.06,0,.016],[.15,2.20,-.03,.011]]){const p=[s*x,y,z];m.tube(q,p,w+.004,w,AN,7,0,0,false);q=p}spike(m,[s*.17,1.92,.02],[s*.29,2.02,-.02],.014,AN);spike(m,[s*.20,2.06,0],[s*.31,2.17,.03],.011,AN)}}
    if(ht==6){m.tx=4;bandR(m,[0,1.755,-.005],[.128,.134],.010,G,22);m.gl=.95;m.ball([0,1.758,-.138],[.018,.026,.012],LC,8,6);m.gl=0;for(const s of[-1,1])m.ball([s*.040,1.757,-.133],[.010,.010,.008],G,6,5)}
    // capes
    const pane=(L_,w0,w1,x0,torn,cut)=>{const k=m.n,W_=18,H_=18;m.tx=3;for(let j=0;j<=H_;j++)for(let i=0;i<=W_;i++){const t=j/H_,u=i/W_*2-1,w=w0+w1*pow(t,.8),p=[x0*(1+.55*t)+u*w,1.485-L_*t,.125+(rb==1?.30:.27)*pow(t,.85)-u*u*(.07+.06*t)*(cut?.3:1)+(.012+.034*t)*sin(u*8.2+x0*20)*(.4+.6*t)],b=ss(.35,.62,t);
        Mesh.prototype.vert.call(m,p,norm([u*.55-.42*t*cos(u*8.2),.22,.85]),!torn&&(j==H_-2)?mul(G,.75):mixV(mul(Q,1.15),mul(Q,.42),t),bcode(m.id.cape2,m.id.cape,b))}
      for(let j=0;j<H_;j++)for(let i=0;i<W_;i++){if(torn?j>=H_-1-(i*7%5)-(i*5%7>4?3:0)&&i%4:j>=H_-1&&i*7%5>2)continue;const a=k+j*(W_+1)+i;m.i.push(a,a+W_+1,a+1,a+1,a+W_+1,a+W_+2)}};
    if(cp==1)pane(rb==1?1.28:.98,.155,.23,0);if(cp==2)pane(.56,.165,.17,0);if(cp==3)pane(1.10,.155,.23,0,1);if(cp==4)pane(1.12,.165,.26,0);if(cp==5)for(const s of[-1,1])pane(1.05,.070,.075,s*.082,0,1);
    if(cp){m.tx=4;m.bn='torso';for(const s of[-1,1])m.ball([s*.150,1.485,-.070],[.026,.026,.018],G,9,7)}
    if(cp==4){const r=rng(4),A=[],F=[.075,.066,.060];for(let i=0;i<17;i++){const a=(i/16-.5)*4.6;A.push(Eq('torso',[sin(a)*.200,1.475+.018*r(),cos(a)*.150+.010],[.066+.012*r(),.058,.060],F,.012))}m.body(A,.026,(p,n,c)=>mul(c,.80+.28*(sin(p[0]*130+p[1]*90)*sin(p[2]*120)*.5+.5)),0)}
    wandM(m,wd,LC,G)});
  const a=M[id],v=new Float32Array(WVMAX*12),i=new Uint16Array(WIMAX);if(a.v.length>v.length||a.i.length>i.length)throw Error('wardrobe');v.set(a.v);i.set(a.i);M[id]={v,i,n:a.n};
  upMesh(id,v,i)}
function brim(m,R,y,c,G,dip){const n=28,k=m.n;m.tx=3;m.bn='head';for(const sd of[1,-1])for(let j=0;j<=3;j++)for(let i=0;i<=n;i++){const a=i/n*6.2832,r=.10+(R-.10)*j/3,d=dip*(j/3)**2;m.vert([sin(a)*r,y-d*(.55+.75*cos(a*2))+(sd>0?.006:-.006),cos(a)*r+.012],[sin(a)*.2,sd,cos(a)*.2],j==3?mul(c,.7):sd>0?c:mul(c,.5))}for(let s=0;s<2;s++)for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=k+s*4*(n+1)+j*(n+1)+i,b=a+n+1;s?m.i.push(a,a+1,b,a+1,b+1,b):m.i.push(a,b,a+1,a+1,b,b+1)}}
// seven wands, all the same length, so none of them is an advantage
function wandM(m,w,LC,G){const at=t=>[.348+.005*sin(t*9),.80-.33*t,-.060-.05*t],wood=[[.16,.095,.055],[.12,.080,.048],[.52,.47,.38],[.085,.070,.095],[.030,.022,.026],[.50,.33,.11],[.42,.36,.27]][w];m.bn='ar2';m.tx=2;
  const shaft=(r0,r1,c,t1=1)=>{let q=at(0);for(let i=1;i<=6;i++){const t=i/6*t1,p=at(t);m.tube(q,p,mix(r0,r1,(i-1)/6),mix(r0,r1,i/6),c,8,0,0,i==6);q=p}};
  m.tube([.345,.90,-.045],at(0),.021,.018,mul(wood,w==2?.8:.55),8);
  if(w==0){shaft(.0165,.008,wood);m.tx=4;for(const t of[0,.12])m.ball(at(t),[.024,.010,.024],G,10,6);m.ball([.345,.905,-.045],[.024,.022,.024],G,10,7)}
  if(w==1){shaft(.014,.008,wood);for(const o of[0,3.14]){let q=null;for(let i=0;i<=26;i++){const t=i/26*.92,a=t*19+o,r=.024*(1-t*.55),c=at(t),p=[c[0]+cos(a)*r,c[1],c[2]+sin(a)*r];if(q)m.tube(q,p,.0068,.0068,mul(wood,o?1.5:1.15),6,0,0,false);q=p}}m.tx=3;for(let i=0;i<5;i++){const c=at(.12+i*.17),a=i*2.3;m.ball([c[0]+cos(a)*.038,c[1],c[2]+sin(a)*.038],[.020,.007,.013],[.05,.13,.045],7,5)}}
  if(w==2){m.tx=5;for(let i=0;i<=6;i++){const t=i/6,c=at(t*.97),k=1-t*.45;m.ball(c,[.026*k,.020*k,.026*k],wood,10,7);if(i<6)m.tube(c,at((i+1)/6*.97),.012*k,.011*k,mul(wood,.86),7)}m.ball([.345,.915,-.045],[.032,.036,.034],wood,11,8);for(const s of[-1,1])m.ball([.345+s*.013,.918,-.076],[.009,.010,.007],[.04,.03,.05],6,5)}
  if(w==3){shaft(.0165,.014,wood,.60);m.tx=4;const c=at(.60);m.ball(c,[.026,.014,.026],G,10,6);for(let i=0;i<4;i++){const a=i*1.571+.4;m.tube([c[0]+cos(a)*.020,c[1],c[2]+sin(a)*.020],[c[0]+cos(a)*.030,c[1]-.060,c[2]+sin(a)*.030],.006,.003,G,5)}m.tx=0;m.gl=.55;const e=at(1.02);m.tube(c,mixV(c,e,.35),.013,.027,LC,6);m.tube(mixV(c,e,.35),e,.027,.002,LC,6);for(const[x,z,l]of[[.024,.012,.55],[-.022,-.014,.46]])m.tube([c[0]+x*.5,c[1],c[2]+z*.5],add(mixV(c,e,l),[x,0,z]),.012,.002,LC,5);m.gl=0}
  if(w==4){shaft(.017,.007,wood);for(let i=0;i<9;i++){const c=at(.06+i*.10),a=i*2.4;spike(m,c,[c[0]+cos(a)*.046*(1-i*.05),c[1]-.026,c[2]+sin(a)*.046*(1-i*.05)],.009,mul(wood,2.2))}m.gl=.4;for(const t of[.2,.45,.7])m.ball(at(t),[.0195,.006,.0195],LC,9,5);m.gl=0}
  if(w==5){m.tx=4;shaft(.0155,.007,G);let q=null;for(let i=0;i<=22;i++){const t=i/22*.85,a=t*24,r=.0165*(1-t*.5),c=at(t),p=[c[0]+cos(a)*r,c[1],c[2]+sin(a)*r];if(q)m.tube(q,p,.0046,.0046,[1,.96,.88],5,0,0,false);q=p}const g=at(.02);for(const s of[-1,1]){m.tube(g,[g[0]+s*.055,g[1]-.012,g[2]],.010,.006,G,7);m.ball([g[0]+s*.058,g[1]-.014,g[2]],[.010,.010,.010],G,7,5)}m.gl=.8;m.ball([.345,.912,-.045],[.024,.026,.024],LC,10,7);m.gl=0}
  if(w==6){m.tx=5;shaft(.018,.009,wood);for(const[t,a,l]of[[.22,.4,.080],[.42,3.4,.072],[.64,.9,.058]]){const c=at(t),e=[c[0]+cos(a)*l*.6,c[1]-l,c[2]+sin(a)*l*.6];m.tube(c,add(c,sub(e,c),.5),.011,.009,wood,6);spike(m,add(c,sub(e,c),.5),add(e,[-cos(a)*.012,0,-sin(a)*.012]),.009,mul(wood,1.1))}m.tx=2;bandR(m,at(.02),[.020,.020],.007,[.36,.16,.10],10)}
  m.gl=.9;m.tx=0;m.ball([.350,.465,-.111],[.015,.017,.015],LC,8,6);m.gl=0}
let studio=-1;const THC=8,THR=5,worn={};
// a rival never carries the same light as you do, or you could not tell whose shot it is
const wear=(id,L)=>{L=okLook(L);const k=L.join();if(worn[id]!==k){worn[id]=k;fit(id,L)}KNOW[id].k=LIGHTS[L[11]]};
