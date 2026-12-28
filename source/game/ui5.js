/* ---------- settings ---------- */
const SKEY='lampblack-line',OPT={sound:7,detail:'Auto',steady:calm,buzz:true,nums:true,light:0,far:0,st:{}};try{Object.assign(OPT,JSON.parse(localStorage.getItem(SKEY))||{})}catch{}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},keep=()=>{try{localStorage.setItem(SKEY,JSON.stringify(OPT))}catch{}};
function applyOpt(){keep();muted=OPT.sound==0;if(mst)mst.gain.value=OPT.sound/10}
function applyDetail(){if(!B)return;lock=OPT.detail!='Auto';scale=OPT.detail=='Light'?.72:1;ceil=1;before=0;ema=16;slow=fast=0;B.thrift=OPT.detail=='Light'?1:0;size(true)}
function settings(){
  const b=$('list');b.replaceChildren();$('pt').textContent=playing?'Paused':'Settings';$('close').textContent=playing?'Resume':'Done';
  const choose=(t,V,cur,fn)=>{const l=el('div','opt'),g=el('div','pick');l.append(el('span','',t),g);for(const v of V){const x=el('button','',v);x.setAttribute('aria-pressed',v==cur);x.onclick=()=>{fn(v);settings()};g.append(x)}b.append(l)},flip=(k,t)=>{const l=el('label','opt'),i=el('input');l.append(el('span','',t),i);i.type='checkbox';i.checked=OPT[k];i.onchange=()=>{OPT[k]=i.checked;applyOpt()};b.append(l)};
  const l=el('label','opt'),i=el('input');l.append(el('span','','Sound'),i);i.type='range';i.min=0;i.max=10;i.value=OPT.sound;i.oninput=()=>{OPT.sound=+i.value;applyOpt()};b.append(l);
  flip('steady','No shaking or flashes');flip('buzz','Vibration');choose('Picture',['Auto','Sharp','Light'],OPT.detail,v=>{OPT.detail=v;applyOpt();applyDetail()});
  if(playing){const x=el('button','btn','Leave the duel');x.onclick=()=>{close();toTitle()};b.append(x)}if(playing){const g=el('div','how');for(const[c,t,x]of[['ward','Shield','Hold the right side. It lasts one second'],['ward','Perfect parry','Raise the shield just as a spell lands, while it flashes white, and the spell goes back'],['dodge','Dodge','Flick either side'],['wall','Wall','Swipe up to raise it, again to send it down the lane'],...Object.keys(SPL).map(k=>[k,SPL[k].n,SPL[k].x])]){const r=el('div'),i=el('span','hi'),w=el('span');i.innerHTML=svg(c);i.style.setProperty('--g',HU[c]||{ward:'M20 4 33 9V19C33 28 27 33 20 36 13 33 7 28 7 19V9Z',dodge:'M3 20H37M3 20L10 13M3 20L10 27M37 20L30 13M37 20L30 27',wall:'#a39684'}[c]);w.append(el('b','',t),el('small','',x));r.append(i,w);g.append(r)}b.prepend(g)}b.append(el('p','fps',$('fps').textContent))}
const stopIn=()=>{inpD.x=inpD.y=0;inpD.s=null;for(const a of PT.values())clearTimeout(a.h);PT.clear();S.rq=null;keys={};if(me)guard_(0);$('stick').className=''};
function open(){panel='pause';stopIn();settings();$('panel').hidden=false;$('close').focus({preventScroll:true})}
function close(){panel=null;$('panel').hidden=true}
let sayT=0;function say(s){const e=$('say');e.textContent=s;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');sayT=performance.now()+800}
const set=(e,v)=>{if(e.textContent!==v)e.textContent=v},show=(e,on)=>{if(e.hidden===!!on)e.hidden=!on};

const inpD={x:0,y:0,s:null,a:null};let keys={},touchD=matchMedia('(pointer:coarse)').matches;
const ICO={lance:'M3 20H30M30 20L22 12M30 20L22 28M3 14V26M34 20H38',spear:'M8 32L32 8M32 8L31 18M32 8L22 9M8 32V25M8 32H15',sword:'M20 3V31M11 10H29M16 4H24M14 30L20 38L26 30',comet:'M26 19L34 23 35 31 28 37 20 34 18 27ZM20 22L5 7M25 17L16 8M17 30L7 20',storm:'M24 3 8 23H18L14 37 32 16H22Z',ward:'M20 4 33 9V19C33 28 27 33 20 36 13 33 7 28 7 19V9Z',dodge:'M12 10V16H28V10L38 20 28 30V24H12V30L2 20Z',wall:'M5 8H18V15H5ZM21 8H35V15H21ZM5 18H12V25H5ZM15 18H25V25H15ZM28 18H35V25H28ZM5 28H18V35H5ZM21 28H35V35H21Z',bolts:'M20 4 24 16 36 20 24 24 20 36 16 24 4 20 16 16Z'},HU={lance:'#d9cfba',spear:'#d9cfba',sword:'#d9cfba',comet:'#d9cfba'};
const svg=k=>`<svg class="gi${k=='wall'?' f':''}" viewBox="0 0 40 40" aria-hidden="true"><path d="${ICO[k]}"/></svg>`;
Object.keys(SPL).forEach((k,i)=>{const b=el('button');b.innerHTML='<span class="gem"></span>'+svg(k)+'<small></small>';b.style.setProperty('--g',HU[k]);b.setAttribute('aria-label',SPL[k].n+'. '+SPL[k].x);b.lastChild.textContent=SPL[k].n;b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();audio();if(!act_())return;if(e.pointerType=='mouse')spell(k);else press_(e,k)};b.onclick=e=>{if(e.detail===0&&playing&&!panel)spell(k)};$('tray').append(b)});
$('ult').innerHTML='<span class="gem"></span>'+svg('storm');$('ult').onpointerdown=e=>{e.preventDefault();e.stopPropagation();audio();if(!act_())return;if(e.pointerType=='mouse')storm_();else press_(e,'storm')};$('ult').onclick=e=>{if(e.detail===0)storm_()};
{const w=el('span');w.id='wp';w.innerHTML=svg('wall');w.setAttribute('aria-label','Wall. Swipe up');$('foc').append(w)}
let hintT=0;function hint(t,d=2){set($('teach'),t);hintT=performance.now()+d*1000}
let splT=0;function splash_(n,x){set($('sn'),n);set($('sx'),x||'');splT=performance.now()+1700}
const numE=Array.from({length:10},()=>{const e=el('b');$('nums').append(e);return{e,t:0}});function num(p,d,crit){if(!playing)return;const now=performance.now(),o=numE.find(o=>o.t<now);if(!o)return;const v=sub(p,view.E),z=dot(v,view.F);if(z<.2)return;const x=(dot(v,view.R)/z/view.tx*.5+.5)*innerWidth+rnd(18),y=(.5-dot(v,view.U)/z/view.ty*.5)*innerHeight;o.t=now+560;const e=o.e;e.textContent=d;e.className='';void e.offsetWidth;e.style.left=clamp(x,30,innerWidth-30)+'px';e.style.top=clamp(y,80,innerHeight-120)+'px';e.className=crit?'on crit':'on'}
let foeK='';function hud(now){if(now>sayT)$('say').classList.remove('on');$('splash').classList.toggle('on',now<splT);if(!playing)return;
  const key=foes.map(f=>f.K.n).join();if(key!=foeK){foeK=key;$('foes').replaceChildren(...foes.map(f=>{const d=el('div','foe');d.append(el('b','',f.K.n),el('i'),el('u'));return d}))}
  foes.forEach((f,i)=>{const d=$('foes').children[i];d.style.setProperty('--k',(max(0,f.hp)/f.max).toFixed(3));f.sl_=damp(f.sl_??1,max(0,f.hp)/f.max,3,.016);d.style.setProperty('--l',f.sl_.toFixed(3));d.style.setProperty('--b',(f.open>0?f.open/2.6:f.bal/100).toFixed(3));d.className='foe'+(f.open>0?' open':'')+(f==S.lock?' on':'')+(f.hp<=0?' out':'');d.style.setProperty('--c','#0000')});
  const T_=$('tray').children,ok=S.foc>=1;Object.keys(SPL).forEach((k,i)=>{const on_=k=='lance'&&me.bm||me.hv?.k==k;T_[i].className=on_?'want':!ok?'no':S.busy>0||me.bm?'wait':''});T_[0].parentNode.style.setProperty('--f',ok?1:S.foc.toFixed(3));$('clash').hidden=!S.cl;if(S.cl)$('clash').style.setProperty('--k',(50+S.cl.c*50).toFixed(1)+'%');
  const F_=$('foc').children;for(let i=0;i<3;i++){F_[i].style.setProperty('--k',clamp(S.foc-i,0,1).toFixed(3));F_[i].className=S.foc>=i+1?'on':''}$('foc').className=T-S.nof<.4?'nof':'';$('tray').classList.toggle('nof',T-S.nof<.4);const wl_=$('wp');wl_.style.setProperty('--f',(1-S.tcd/8).toFixed(3));wl_.className=(S.tcd<=0?'on':'')+(T-(S.now||-9)<.4?' nof':'');
  $('hp').style.setProperty('--k',(me.hp/me.max).toFixed(3));$('hp').classList.toggle('low',me.hp<30);show($('ult'),false);$('red').style.opacity=max(S.hit*.8,me.hp<30&&phase=='run'?.3+.1*sin(now*.006):0).toFixed(2);
  $('hud').classList.toggle('cine',!!S.cin);
  const free=!NET&&phase=='run'&&!S.cin&&!(S.walkin>0),L=now<hintT;let g='',t='';if(S.cl){t=touchD?'Tap as fast as you can':'Click as fast as you can';g='g-tap'}else if(free&&!L){const m=touchD,O=OPT;if((O.k_move||0)<1){t=m?'Drag here to slide along your table':'A and D to slide along your table';g='g-side l'}else if((O.k_tap||0)<4){t=m?'Tap this side to cast. It flies where they stand now':'Click to cast. It flies where they stand now';g='g-tap'}else if(!O.k_par&&S.inc<.9){t=m?'Tap the moment it flares white, and it goes back':'Right click the moment it flares white, and it goes back';g='g-tap'}else if((O.k_sp||0)<2&&S.foc>=1){t='A blue light is a spell. Try one'}else if(!O.k_thr&&S.t>26){t=m?'Swipe up to raise a wall. Swipe up again to send it':'E raises a wall. E again sends it';g='g-up'}}if(!L)set($('teach'),t);
  $('teach').style.opacity=phase=='run'&&!S.cin&&(L||t)?1:0;$('ghost').className=m_(g)}
const m_=g=>touchD?g:'';

/* ---------- hands on glass ---------- */
const act_=()=>playing&&!panel&&phase=='run';
function lockAt(x,y){let b=null,m=74;for(const f of foes)if(aliveF(f)){const v=sub(W3(chest(f)),view.E),z=dot(v,view.F);if(z<.2)continue;const d=hypot((dot(v,view.R)/z/view.tx*.5+.5)*innerWidth-x,(.5-dot(v,view.U)/z/view.ty*.5)*innerHeight-y);if(d<m){m=d;b=f}}if(b)S.lock=b}
/* Every finger on the right is followed on its own. A flick is read from where the finger was a moment ago, so it counts from a standstill, from a hold, from a spell button, and at the instant it lifts */
const PT=new Map,now_=()=>performance.now();
// anything that goes more up than sideways is the wall, never a dodge
const isUp=(x,y)=>-y>abs(x)*.7;
const flick=(a,x,y,up)=>{const l=hypot(x,y);if(l<20)return false;const thr=isUp(x,y);if(!up&&l<44&&-y>abs(x)*.35)return false;a.done=now_();clearTimeout(a.h);if(a.g){a.g=0;S.grel=0;guard_(0)}if(!act_())return true;if(thr)rampart();else roll_(x,y);return true};
const press_=(e,k)=>{const t=now_(),a={id:e.pointerId,x:e.clientX,y:e.clientY,ax:e.clientX,ay:e.clientY,t,k,H:[[t,e.clientX,e.clientY]]};PT.set(a.id,a);if(S.cl){a.done=t+1e6;push_();return}if(k)return;if(S.inc<.42&&t-(S.tapT||0)>300){a.g=a.par=1;guard_(1)}else a.h=setTimeout(()=>{if(PT.get(a.id)==a&&!a.done&&act_()){a.g=1;guard_(1)}},120)};
function bind(c){c.oncontextmenu=e=>e.preventDefault();c.onpointerdown=e=>{audio();touchD=e.pointerType!='mouse';if(!act_())return;e.preventDefault();
  if(!touchD){if(e.button==2)guard_(1);else{lockAt(e.clientX,e.clientY);tap()}return}
  if(e.clientX<innerWidth*.42&&!inpD.s){inpD.s={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:now_()};const k=$('stick');k.style.left=e.clientX+'px';k.style.top=e.clientY+'px';k.className='on';$('nub').style.transform=''}else press_(e)}}
addEventListener('pointermove',e=>{const s=inpD.s,a=PT.get(e.pointerId);if(s&&e.pointerId==s.id){let x=e.clientX-s.x,y=e.clientY-s.y;const l=hypot(x,y),R=46;if(l>R){s.x+=x*(1-R/l);s.y+=y*(1-R/l);x*=R/l;y*=R/l;$('stick').style.left=s.x+'px';$('stick').style.top=s.y+'px'}const d=min(1,l/R)<.16?0:1;inpD.x=x/R*d;inpD.y=y/R*d;$('nub').style.transform=`translate(${x*.6}px,${y*.6}px)`}
  if(a){const t=now_();a.H.push([t,e.clientX,e.clientY]);while(a.H.length>1&&t-a.H[1][0]>120)a.H.shift();const o=t-a.t<170?[0,a.x,a.y]:a.H[0];if(a.done){if(t-a.done>280){a.done=0;a.t=0;a.H=[[t,e.clientX,e.clientY]];a.old=1}return}flick(a,e.clientX-o[1],e.clientY-o[2])}});
// a swipe is read the way you see it: sideways is sideways, down is away from them
const roll_=(x,y)=>{const F=fdir(view.cy),R=[-F[2],0,F[0]],v=add(mul(R,x),F,-y);roll(v[0],v[2])};
const letGo=a=>{if(!a.g)return;a.g=0;if(T-S.gt<.46)S.grel=1;else guard_(0)};
const lift__=e=>{const s=inpD.s,a=PT.get(e.pointerId);
  if(s&&e.pointerId==s.id){inpD.s=null;inpD.x=inpD.y=0;$('stick').className='';const x=e.clientX-s.x0,y=e.clientY-s.y0;if(now_()-s.t<230&&hypot(x,y)>26&&act_()){if(isUp(x,y))rampart();else roll_(x,y)}}
  if(a){PT.delete(a.id);clearTimeout(a.h);const up=e.type=='pointerup';if(!a.done&&!a.old&&now_()-a.t<420&&flick(a,(up?e.clientX:a.H.at(-1)?.[1]??a.x)-a.x,(up?e.clientY:a.H.at(-1)?.[2]??a.y)-a.y,1))return;if(a.done||a.old||!up||!act_())return letGo(a);
    if(a.k){a.k=='storm'?storm_():spell(a.k);return}if(a.par)return letGo(a);if(a.g){const quick=now_()-a.t<230&&S.gr<.75&&!(me.stun>0);if(quick){a.g=0;S.grel=0;guard_(0)}else return letGo(a)}S.tapT=now_();lockAt(e.clientX,e.clientY);tap()}
  if(e.pointerType=='mouse'&&e.button==2)guard_(0)};addEventListener('pointerup',lift__);addEventListener('pointercancel',lift__);
const keyMove=()=>{const k=keys,x=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0),y=(k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0),l=hypot(x,y)||1;inpD.x=x/l;inpD.y=y/l};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k=='escape'){if(panel)close();else if(playing&&phase=='run')open();return}if(!act_()||e.repeat||e.target.closest?.('button,input'))return;touchD=false;keys[k]=1;keyMove();if(k==' '){e.preventDefault();inpD.x||inpD.y?roll_(inpD.x,inpD.y):roll_(0,1)}else if(k=='j')tap();else if(k=='shift'||k=='k')guard_(1);else if('1234'.includes(k))spell(Object.keys(SPL)[k-1]);else if(k=='e')rampart();});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=0;if(!inpD.s)keyMove();if(k=='shift'||k=='k')guard_(0)});
addEventListener('blur',()=>{if(me)stopIn()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&act_()&&!NET)open()});addEventListener('resize',()=>{view.snap2=1});

/* ---------- around the duel ---------- */
const stars=(n,c='')=>{const s=el('div','st '+c);s.setAttribute('role','img');s.setAttribute('aria-label',n+' of 3');for(let i=0;i<3;i++)s.append(el('i',i<n?'on':''));return s};
let tl=0;function begin(i=S.rd){playing=true;phase='run';view.snap=view.snap2=1;for(const q of['title','end'])$(q).hidden=true;$('hud').hidden=false;stopIn();S.next=0;S.lv=i;load(i)}
function ending(win){if(phase!='run'&&phase!='lost')return;phase='end';stopIn();const n=win?me.hp>60?3:me.hp>25?2:1:0;if(win){OPT.st[S.lv]=max(OPT.st[S.lv]||0,n);SND('win',.9)}OPT.far=max(OPT.far||0,win?2:S.rd);keep();
  $('eh').textContent=win?'The courtyard is yours':'Down you go';$('es').replaceChildren(...(win?[stars(n,'big')]:[]));$('et').textContent=win?`Longest combo ${S.best}. Parries ${S.par}.`:`${S.lock.K.n} still had ${round(max(1,S.lock.hp/S.lock.max*100))}% left. Longest combo ${S.best}.`;
  $('again').textContent=win?'Duel again':'Try again';$('again').onclick=()=>begin(win?S.lv:S.rd);$('home').onclick=toTitle;$('end').hidden=false;$('again').focus({preventScroll:true})}
function toTitle(){if(NET)hang();playing=false;phase='title';panel=null;for(const i of['hud','end','panel'])$(i).hidden=true;$('title').hidden=false;tl=min(tl,OPT.far);view.snap=view.snap2=1;titleLv();load(tl)}
function titleLv(){set($('nn'),BOUTS[tl].n);const far=min(OPT.far||0,BOUTS.length-1);for(const[b,off]of[['nl',!tl],['nr',tl>=far]]){$(b).disabled=off;show($(b),far>0)}}
$('nl').onclick=()=>{tl--;titleLv();load(tl)};$('nr').onclick=()=>{tl++;titleLv();load(tl)};$('play').onclick=()=>{audio();begin(tl)};$('duo').onclick=()=>{audio();lobby()};$('gear').onclick=open;$('close').onclick=close;$('pause').onclick=open;
toTitle();
if(/^#[A-Z0-9]{4}$/i.test(location.hash)&&!self.__lb?.manual)setTimeout(()=>{const c=location.hash.slice(1);history.replaceState(null,'',location.pathname+location.search);lobby('Tap to join '+c.toUpperCase(),1);const x=el('button','btn pri','Join the duel');x.onclick=()=>{audio();join_(c)};$('codes').prepend(x)},300);
