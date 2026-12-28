/* ---------- the dressing room, and who you are ---------- */
upMesh=(id,v,i)=>{if(B&&buf?.m[id]){B.write(buf.m[id].v,0,v);B.write(buf.m[id].i,0,i)}};
OPT.look=okLook(OPT.look);OPT.name=okName(OPT.name)||NAMES[random()*NAMES.length|0];
let sYaw=.35,sVel=0,sDrag=null,dressT=0;
const CSSC=c=>`rgb(${c.map(v=>round(255*Math.pow(clamp(v,0,1),.45))).join(' ')})`,LCSS=['#ff4d12','#2f7dff','#8d2bff','#46c81e','#f0a21a'],LGNAME=['Azure','Ember','Violet','Moss','Gold'],SWNAME={0:'Skin',3:'Hair colour',5:'Cloth',6:'Trim',8:'Cloth',11:'Spell light'};
const paintTag=()=>{set($('tagn'),OPT.name)},dressMe=()=>{wear('mage',OPT.look);if(me)me.K={...KNOW.mage,...(NET?{hp:150}:{})}};
function setLook(i,v){if(OPT.look[i]===v)return;OPT.look[i]=v;keep();dressMe();sfx.tick();buzz(6);if(i==11){flare(tipW(me),.9,LIGHTS[v],.3,0,8);sparksQ(tipW(me),LIGHTS[v],12,[0,1,0],2.5,2,4)}roomUI(studio)}
function roomUI(tab){const was=studio;studio=tab;$('dress').hidden=false;$('title').hidden=true;$('dname').value=OPT.name;const[n,slot,names,cols]=WEAR[tab],L=OPT.look;
  $('dtabs').replaceChildren(...WEAR.map((w,i)=>{const b=el('button','',w[0]);b.setAttribute('aria-pressed',i==tab);b.onclick=()=>{sfx.tick();roomUI(i)};return b}));
  const keepS=was==tab?$('dgrid').scrollLeft:0;let base=0;for(let i=0;i<tab;i++)base+=WEAR[i][2].length;
  $('dgrid').replaceChildren(...names.map((t,i)=>{const b=el('button','dt'),p=el('i'),k=base+i;p.style.backgroundPosition=`${(k%THC)/(THC-1)*100}% ${(k/THC|0)/(THR-1)*100}%`;b.append(p,el('span','',t));b.setAttribute('aria-pressed',L[slot]==i);b.onclick=()=>setLook(slot,i);return b}));$('dgrid').scrollLeft=keepS;
  if(was!=tab)$('dgrid').children[L[slot]]?.scrollIntoView({inline:'center',block:'nearest'});
  $('dcol').replaceChildren(...cols.map(([s,C])=>{const r=el('div','sw');r.append(el('span','',SWNAME[s]));const g=el('div');C.forEach((c,i)=>{const b=el('button');b.style.setProperty('--c',s==11?LCSS[c]:CSSC(s==5||s==8?mul(c,2.2):c));b.setAttribute('aria-label',s==11?LGNAME[i]:SWNAME[s]+' '+(i+1));b.setAttribute('aria-pressed',L[s]==i);b.onclick=()=>setLook(s,i);g.append(b)});r.append(g);return r}));
  if(was!=tab)view.wx=view.wy=view.wz=undefined;if(was!=tab&&me)pose(me,tab==5?'show':'stand',9e9,130,.8)}
function closeRoom(){studio=-1;okDone();$('dress').hidden=true;$('title').hidden=false;view.snap2=1;if(me){act(me.u);me.pt=0}}
const okDone=()=>{OPT.name=okName($('dname').value)||OPT.name;keep();paintTag()};
// where the camera stands in the room: how tall a piece of the wizard it must hold, and how high that is
function roomCam(dt){const tall=innerWidth/innerHeight<1.05,m=me.q,F=[[1.76,.80],[1.78,.92],[1.05,2.35],[1.05,2.35],[1.86,1.12],[1.45,.86]][studio],hat=OPT.look[9];if(!sDrag){sYaw+=sVel*dt;sVel*=exp(-3*dt)}
  let[y,h]=F;if(studio==4&&(hat==1||hat==5))h=1.45;if(studio==1)h=1.12;const face=studio==3?PI:0,a=sYaw+face+(studio==5?.15:studio==1?.75:0),g=view.rm||=[y,h,a];g[0]=damp(g[0],y,7,dt);g[1]=damp(g[1],h,7,dt);g[2]=damp(g[2],a,sDrag?30:7,dt);
  const r=4.4,free=tall?$('dsheet').offsetTop/innerHeight:1,top=66/innerHeight,band=max(.25,free-top),H=g[1]/band*(tall?1.0:1.12),off=(.5-(top+free)/2)*H,asp=innerWidth/innerHeight,sx=tall?0:-H*asp*.25;
  const R=[cos(g[2]),0,sin(g[2])],D=[sin(g[2]),0,-cos(g[2])],w=studio==5?L3(on(me.u,'ar2',[.348,.725,-.08])):0,c=w?[view.wx=damp(view.wx??w[0],w[0],9,dt),(view.wy=damp(view.wy??w[1],w[1],9,dt))-off,view.wz=damp(view.wz??w[2],w[2],9,dt)]:[m[0],FL+g[0]-off,m[2]],s=add(c,R,sx);return{E:add(s,D,r),T:s,ty:H/2/r}}
{const s=$('dview');s.onpointerdown=e=>{sDrag={x:e.clientX,id:e.pointerId};sVel=0;s.setPointerCapture?.(e.pointerId)};s.onpointermove=e=>{if(!sDrag||sDrag.id!=e.pointerId)return;const d=(e.clientX-sDrag.x)*.011;sDrag.x=e.clientX;sYaw+=d;sVel=d*50};s.onpointerup=s.onpointercancel=()=>{sDrag=null}}
$('ddone').onclick=()=>{sfx.tick();closeRoom()};$('ddice').onclick=()=>{const L=LMAX.map(n=>random()*n|0);if(random()<.5)L[1]=0;OPT.look=L;keep();dressMe();buzz(10);sfx.twinkle();if(me)dance(me,[[0,'show']],1,.5);roomUI(studio);if(studio!=5&&me)after(.5,()=>{if(studio>=0&&studio!=5)pose(me,'stand',9e9,130,.8)})};
$('dname').onchange=okDone;$('dname').onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')e.target.blur()};
$('dressb').onclick=$('tag').onclick=()=>{audio();sYaw=.35;view.rm=null;view.snap2=1;roomUI(studio<0?2:studio)};
paintTag();keep();dressMe();
// the code, as something to point a camera at
function qrBox(t){const b=el('div','qr');try{const q=QR(t),n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;b.innerHTML=`<svg viewBox="-2 -2 ${n+4} ${n+4}" shape-rendering="crispEdges" role="img" aria-label="Code to scan"><path d="${d}" style="fill:#1b1233;stroke:none"/></svg>`}catch{b.hidden=true}return b}

// the room the first screen leaves between its name and its buttons
function titleBand(){const h=innerHeight,a=document.querySelector('#title h1').getBoundingClientRect(),b=document.querySelector('#title .go').getBoundingClientRect(),k=h+innerWidth*9999;return a.height?[a.bottom/h,b.top/h,k]:[.17,.70,0]}
document.fonts?.ready.then(()=>{view.tb=null});
