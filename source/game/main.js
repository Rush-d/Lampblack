/* ---------- the eye ---------- */
const UF=new Float32Array(92),view={cy:0,E:[0,3,12],R:[1,0,0],U:[0,1,0],F:[0,0,-1],tx:1,ty:.6,asp:1,eT:[0,0,0]};let gloom=0,NOF=0;const shock={t:1,p:[0,0,0],l:.4,s:0,R:5};
const FEEL={tr:0,kick:0,kv:0,fov:0,fv:0,fl:0};const kick=k=>{FEEL.kv+=k*3.2};
function uniforms(asp,dt){const c=fieldCam(asp<.8,dt),tr=FEEL.tr**2*(OPT.steady?.2:1),n=(a,b)=>sin(T*a+b)*.6+sin(T*a*1.7+b*3)*.4;const E=c.E.slice(),d0=norm(sub(c.T,E)),yaw=Math.atan2(d0[0],-d0[2])+n(31,1)*tr*.030,pit=Math.asin(d0[1])+n(37,5)*tr*.030+FEEL.kick*.008,q=qyp(yaw,pit,n(29,9)*tr*.03);
  const R=qv(q,[1,0,0]),V=qv(q,[0,1,0]),F=qv(q,[0,0,-1]),ty=c.ty*(1-FEEL.fov*.10),tx=ty*asp;Object.assign(view,{E,R,U:V,F,tx,ty,asp,eT:c.T});
  const nr=.10,f=140,a=(f+nr)/(nr-f),b=2*f*nr/(nr-f),rows=[[...mul(R,1/tx),-dot(R,E)/tx],[...mul(V,1/ty),-dot(V,E)/ty],[...mul(F,-a),a*dot(F,E)+b],[...F,-dot(F,E)]];for(let k=0;k<4;k++)for(let r=0;r<4;r++)UF[k*4+r]=rows[r][k];
  UF.set([...E,T],16);UF.set([...mul(R,tx),tx],20);UF.set([...mul(V,ty),ty],24);UF.set([...F,asp],28);UF.set([...SUN,0],32);
  const L=lamps.map(l=>[l,(l[2][0]+l[2][1]+l[2][2])*l[1]]).sort((a,b)=>b[1]-a[1]);for(let i=0;i<4;i++){const l=L[i]?.[0];UF.set(l?[...l[0],l[1]]:[0,-99,0,.1],36+i*4);UF.set(l?[...l[2],0]:[0,0,0,0],52+i*4)}lamps=[];
  /* the light's own eye: just wide enough for the two tables */
  const Lr=norm(cross(SUN,[0,0,1])),Lu=cross(Lr,SUN),rx=5.6,ry=8.9,rz=14,C=[0,FL+.4,0];[[...mul(Lr,1/rx),-dot(Lr,C)/rx],[...mul(Lu,1/ry),-dot(Lu,C)/ry],[...mul(SUN,-1/rz),dot(SUN,C)/rz],[0,0,0,1]].forEach((r,j)=>{for(let k=0;k<4;k++)UF[68+k*4+j]=r[k]});
  UF.set([gloom,1/B.ih,FEEL.fl,0],84);const pj=p=>{const d=sub(p,E),z=dot(d,F);return z>.05?[dot(d,R)/z/tx*.5+.5,dot(d,V)/z/ty*.5+.5,z]:null},sk=shock.t<1?pj(shock.p):null;UF.set(sk&&!OPT.steady?[sk[0],sk[1],shock.t*shock.R/max(sk[2],1.5)/ty*.5,shock.s*(1-shock.t)**1.5]:[.5,.5,0,0],88)}
/* ---------- drawing ---------- */
let B=null,scale=1,ema=16,slow=0,fast=0,ceil=1,running=0,gen=0,fr=0,shown=0,before=0,lock=false,last=0;
const canvas_=()=>{const cv=document.createElement('canvas');cv.setAttribute('aria-label','Duel');cv.tabIndex=0;$('stage').replaceChildren(cv);return cv};
async function boot(){const my=++gen;running=0;B?.kill();B=null;$('load').classList.remove('off');const wax=v=>$('wax').style.setProperty('--p',v);wax(0);await new Promise(r=>setTimeout(r));if(!PACK.v){await PACK.open();bonesReady();ready_()}wax(.1);const b=await Lean.make(canvas_(),wax);if(my!=gen)return b.kill();B=b;sNew=NBIT;size(true);
  b.cv.addEventListener('webglcontextlost',e=>{if(B==b){e.preventDefault();boot().catch(fail)}});bind(b.cv);applyOpt();applyDetail();last=performance.now();running=1;$('load').classList.add('off')}
function size(force){const c=B.cv,d=min(devicePixelRatio||1,2),w=max(2,round(innerWidth*d)),h=max(2,round(innerHeight*d));if(c.width!=w||c.height!=h||force){c.width=w;c.height=h;const k=min(1,sqrt((LOW?.80e6:1.25e6)/(w*h)))*scale;B.iw=max(2,round(w*k));B.ih=max(2,round(h*k));B.target(B.iw,B.ih)}}
function adapt(ms){if(ms>1000||lock)return;ms=min(ms,120);ema=mix(ema,ms,.06);if(ema>19.5){slow+=ms;fast=0}else{slow=0;fast=ema<17.6?fast+ms:0}
  if(slow>700){slow=0;if((B.thrift||0)<1){B.thrift=1;size(true);return}if(before&&ema>before*.96){lock=true;return}if(scale>.60){before=ema;ceil=min(ceil,scale-.01);scale=max(.60,scale*.85);size(true)}else if(B.thrift<2){B.thrift=2;before=0;size(true)}}else if(fast>8000&&scale<ceil-.05){scale=min(ceil,scale*1.08);before=0;fast=0;size(true)}}
function sim(dt){if(NET&&NET.hold)return;for(let t=min(dt,.1);t>1e-5;){const h=min(t,1/60);step(h);t-=h}}
function render(dt){flN=0;SHAPES=[];gather(dt);drawFx();uniforms(B.cv.width/B.cv.height,dt);if(B.skip)return;B.frame()}
function loop(now){requestAnimationFrame(loop);if(!running)return;const ms=now-last;last=now;if(ms<=0)return;adapt(ms);size();const dt=min(ms/1000,.1),live_=(!panel||NET)&&!NET?.hold;if(live_)sim(dt);render(live_?dt:0);hud(now);fr++;if(now-shown>1000){$('fps').textContent=`${round(fr*1000/(now-shown))} frames a second, ${B.iw}×${B.ih}, ${round(B.tris/1000)}k triangles`;shown=now;fr=0}}
const fail=e=>{console.error(e);$('load').classList.remove('off');$('msg').textContent='This browser could not start WebGL2. Try a current Chrome, Edge, Safari or Firefox.'};
