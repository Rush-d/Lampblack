/* =====================================================================
   THE WARDROBE. Your own wizard: every choice is a number, twelve of them make a person, and those twelve
   are all that is sent to a friend's phone. The figure is melted and cut again whenever one of them changes.
   ===================================================================== */
const SKINS=[[.80,.60,.50],[.68,.47,.36],[.55,.36,.255],[.40,.245,.165],[.27,.158,.105],[.165,.095,.070],[.36,.43,.32],[.44,.44,.55]],
 HAIRC=[[.42,.41,.39],[.34,.235,.115],[.125,.068,.040],[.026,.023,.025],[.235,.072,.028],[.075,.105,.20],[.21,.075,.12],[.055,.115,.078]],
 DYES=[[.036,.050,.098],[.130,.018,.022],[.068,.030,.092],[.026,.072,.056],[.032,.032,.038],[.27,.245,.20],[.170,.066,.026],[.022,.076,.092]],
 TRIMS=[[.42,.29,.12],[.34,.35,.37],[.36,.19,.11],[.10,.10,.115]],
 LIGHTS=[1,0,2,3,4],
 WEAR=[['Face',1,['Clean','Short beard','Long beard','Moustache','Goatee','Fair','Weathered','Stern'],[[0,SKINS]]],
  ['Hair',2,['Tousled','Long','Bob','Ponytail','Swept','Curls','Cropped','Shaved','Braid'],[[3,HAIRC]]],
  ['Robe',4,['Duel coat','Gown','Long robe','Battle coat','Scholar'],[[5,DYES],[6,TRIMS]]],
  ['Cape',7,['None','Cloak','Half cape','Torn','Fur','Tails'],[[8,DYES]]],
  ['Hat',9,['None','Pointed','Wide brim','Hood','Crown','Antlers','Circlet','Mask'],[]],
  ['Wand',10,['Plain','Vine','Bone','Crystal','Thorn','Gilded','Antler'],[[11,LIGHTS]]]],
 LMAX=[8,8,9,8,5,8,4,6,8,8,7,5],LOOK0=[1,0,0,3,3,4,1,3,1,0,4,0],NAMES=['Wren','Sorrel','Bram','Isolde','Corvin','Maren','Odile','Rook'];
let upMesh=()=>{};
const okLook=L=>LMAX.map((n,i)=>{const v=Array.isArray(L)?L[i]|0:LOOK0[i];return v>=0&&v<n?v:0}),okName=s=>String(s??'').replace(/[^\p{L}\p{N} .'-]/gu,'').trim().slice(0,12);
const WVMAX=44000,WIMAX=180000;
function fit(id,L){
  const[sk,bd,hr,hc,rb,rc,tr,cp,cc,ht,wd,lt]=okLook(L),C=DYES[rc],Q=DYES[cc],G=TRIMS[tr],S_=SKINS[sk],H=HAIRC[hc],LC=VC[LIGHTS[lt]];
  beast(id,MAGEB,m=>dressUp(m,{S:S_,H,C,Q,G,LC,rb,cp,ht,hr,bd,wd,fe:bd==5||bd==7?1:0}));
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
let studio=-1;const THC=8,THR=6,worn={};
// a rival never carries the same light as you do, or you could not tell whose shot it is
const wear=(id,L)=>{L=okLook(L);const k=L.join();if(worn[id]!==k){worn[id]=k;fit(id,L)}KNOW[id].k=LIGHTS[L[11]]};
