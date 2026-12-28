/* =====================================================================
   TWO WIZARDS, TWO PHONES. Each plays its own duellist and is the only judge of what hits them:
   the caster says what was cast, the one it was cast at says what became of it. So a dodge you saw is a dodge you got.
   The host keeps the score when two beams meet, and when two shots touch.
   ===================================================================== */
KNOW.rival={id:'rival',n:'Rival',hp:150,c:[1.25,1.25,1.3],k:0,S:1,sp:5,atk:[],rest:[1,1]};wear('mage',LOOK0);wear('rival',[2,2,5,4,2,1,2,3,4,0,4,1]);
const NAP='lampblack-duel-',VER=4,SITE='https://rush-d.github.io/Lampblack/';let peer=null;
// signalling: PeerJS only introduces the two phones. After that they talk directly, or through its relay when a network will not allow it
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]};
const inClaude=()=>/claude/i.test(location.hostname)||window.top!==window&&/claude/i.test(document.referrer||'');
const awake_=()=>{try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}};
const seat=v=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem('lb-seat')||'null');v?sessionStorage.setItem('lb-seat',JSON.stringify(v)):sessionStorage.removeItem('lb-seat')}catch{}return null};
// these are about the match itself; everything else belongs to one round, and is ignored in any other
const OUT=new Set(['hi','go','en','p','aw','bk','by','m2','full','vr']);
function stepNet(f,dt){f.t+=dt;f.hit=damp(f.hit,0,9,dt);f.shh=damp(f.shh||0,0,4,dt);f.u.hurt=damp(f.u.hurt,0,12,dt);f.roll=max(0,(f.roll||0)-dt);
  const s=f.net;s.a+=dt;if(S.cin&&S.cin.f==f){}else if(f.hp>0){const a=min(.16,s.a),g=add(s.q,s.v,a);if(g[1]<FL)g[1]=FL;g[0]=clamp(g[0],-HX,HX);f.q=mixV(f.q,g,dist(f.q,g)>4?1:1-exp(-17*dt));f.v=s.v;f.yaw=turn(f.yaw,s.y,16,dt)}else{f.v[1]-=21*dt;f.q=add(f.q,f.v,dt);if(f.q[1]<FL){f.q[1]=FL;f.v=[0,0,0];if(f.pn!='down')pose(f,'down',99,200,.8)}}
  f.fl=FL;if(f.wl){f.wl.y=damp(f.wl.y,1,11,dt);f.wl.sh=damp(f.wl.sh,0,8,dt)}stepTk(f,dt);stepStill(f,dt);stepBeam(f,dt);if(f.pt&&T>f.pt){f.pt=0;if(f.hp>0)act(f.u)}bodyF(f,dt)}

/* ---------- the wire ---------- */
function wire(host,code,k){const F_=()=>{const f=foes[0];return f?.net?f:null},sh_=id=>shots.find(s=>s.id==id),N3=v=>Array.isArray(v)&&v.length==3&&v.every(Number.isFinite),NX=x=>clamp(+x||0,-6,6);
  let hb=0,seen=performance.now(),seq=0,last=0,since=0,pend=null,nextT=0;awake_();
  const put=(c,m)=>{try{if(c?.open)c.send(m)}catch{}},hold=(why,msg)=>{const n=NET;n.hold=why;since=performance.now();stopIn();holdUI(msg)},free_=()=>{if(!NET.hold)return;NET.hold='';$('find').hidden=true;seen=performance.now()};
  const me_=NET={host,code,k,sc:[0,0],rn:0,again:0,them:0,over:0,done:0,hold:'',c:null,f:null,send:m=>put(NET.c,[m[0],m[1]??0,NET.rn]),
    place(){const z=host?Z0:-Z0;me=Object.assign(mk('mage',0,z,host?0:PI),{K:{...KNOW.mage,hp:150},hp:150,max:150});view.mp=null;const f=mk('rival',0,-z,host?PI:0);f.net={q:[0,FL,-z],v:[0,0,0],y:f.yaw,a:0};foes=[f];S.lock=f;S.done=0;S.warn=null;S.walkin=1.1;S.foc=2;S.rd=2;NET.over=NET.tie=0;splash_(NET.sc[0]+NET.sc[1]?`${NET.sc[0]} : ${NET.sc[1]}`:KNOW.rival.n,'First to two')},
    tick(dt){if((hb-=dt)<0){hb=.045;const c=NET.f?.open?NET.f:NET.c;if((c?.dataChannel?.bufferedAmount||0)>6000)return;const r=v=>round(v*100)/100;put(c,['s',[me.q.map(r),me.v.map(r),r(me.yaw),round(me.hp),round(me.bal),me.open>0?1:0,S.guard>0?1:0,me.st=='down'?1:0,r(me.sh),me.wl?r(me.wl.hp):0],NET.rn,++seq])}},
    dead(){if(NET.over)return;NET.over=1;NET.sc[1]++;ev('d');say('Their round');round_()},
    // the thread broke: the score is kept, the guest rings again, and the host stays by the door
    drop(){if(NET!==me_||NET.hold=='re')return;const c=NET.c,f=NET.f;NET.c=NET.f=null;try{c?.close();f?.close()}catch{}hold('re','The connection dropped. Finding them again');if(!host)dial()},
    lost(m){if(NET!==me_)return;clearInterval(watch);hang();if(playing||phase=='end')toTitle();lobby(m||'Your rival has gone')},
    away(on){if(on)ev('aw');else{seen=since=performance.now();awake_();if(!NET.c?.open)NET.drop();else ev('bk')}},
    take(c){if(NET.c&&NET.c!==c)try{NET.c.close()}catch{}NET.c=c;last=0;seen=performance.now();hear(c);c.on('close',()=>{if(NET===me_&&NET.c===c)NET.drop()});c.on('error',()=>{});if(!host)put(c,['hi',[VER,OPT.name,OPT.look],0])},
    fast(c){NET.f=c;last=0;hear(c)}};
  const watch=setInterval(()=>{if(NET!==me_)return clearInterval(watch);const n=performance.now(),q=n-seen;ev('p');if(document.hidden)return;if(NET.hold){if(n-since>(NET.hold=='aw'?120000:90000))NET.lost('They did not come back');return}if(q>5000)NET.drop()},1000);
  const dial=()=>{if(NET!==me_||NET.hold!='re')return;const ring=()=>{if(NET!==me_||NET.hold!='re')return;try{pend?.close()}catch{}const c=pend=peer.connect(NAP+code,{reliable:true,serialization:'json',metadata:{k:NET.k}});c?.on('open',()=>{if(NET===me_&&NET.hold=='re')NET.take(c)})};try{if(!peer||peer.destroyed)peer=quiet_(null);else if(peer.disconnected)peer.reconnect();peer.open?ring():peer.once('open',ring)}catch{}setTimeout(dial,4000)};
  const quick=()=>{if(host||NET.f?.open||!peer?.open)return;const c=peer.connect(NAP+code,{reliable:false,label:'fast',serialization:'json',metadata:{k:NET.k,f:1}});c?.on('open',()=>{if(NET===me_)NET.fast(c)});c?.on('error',()=>{})};
  // only the host starts a round, and only the host's score counts
  const sync=()=>{free_();if(NET.done){ev('en',NET.sc);return}NET.rn++;put(NET.c,['go',[NET.sc[0],NET.sc[1],NET.k,OPT.name,OPT.look],NET.rn]);$('find').hidden=true;$('end').hidden=true;begin(2)};
  const round_=()=>{if(!host)return;clearTimeout(nextT);nextT=setTimeout(()=>{if(NET!==me_)return;if(NET.hold){NET.due=1;return}step_r()},2600)},step_r=()=>{NET.due=0;if(NET.sc[0]>1||NET.sc[1]>1){NET.done=1;ev('en',NET.sc);netEnd(NET.sc[0]>NET.sc[1])}else sync()};
  const tryAgain=()=>{if(host&&NET.again&&NET.them){NET.again=NET.them=NET.done=0;NET.sc=[0,0];sync()}};NET.rematch=()=>{NET.again=1;ev('m2');tryAgain()};
  const live=()=>{const f=F_();return f&&f.hp>0&&!S.cin?f:null};
  const H={hi(h){if(!host)return;const[v,nm,lk]=Array.isArray(h)?h:[h];if(v===VER)them_(nm,lk);if(v!==VER){ev('vr');return setTimeout(()=>me_===NET&&NET.lost('One of you has an older version. Both reload the page'),300)}if(NET.sc[0]>1||NET.sc[1]>1)NET.done=1;NET.due=0;clearTimeout(nextT);sync();if(NET.done&&phase!='end')netEnd(NET.sc[0]>NET.sc[1])},
    vr(){NET.lost('One of you has an older version. Both reload the page')},full(){NET.lost('That duel already has two')},by(){NET.lost(KNOW.rival.n+' has left')},p(){},
    go([a,b,t,nm,lk],rn){if(host)return;them_(nm,lk);NET.rn=rn;NET.sc=[+b||0,+a||0];NET.k=String(t);NET.done=NET.again=NET.them=0;seat({code,k:NET.k});free_();$('find').hidden=true;$('end').hidden=true;begin(2);setTimeout(quick,300)},
    en([a,b]){if(host)return;free_();NET.sc=[+b||0,+a||0];NET.done=1;if(phase!='end')netEnd(NET.sc[0]>NET.sc[1]);if(NET.again)ev('m2')},
    aw(){if(!NET.hold)hold('aw',KNOW.rival.n+' stepped away. The duel waits for them')},bk(){if(NET.hold=='aw'){free_();if(NET.due)step_r()}},
    s([q,v,y,hp,bal,op,g,dn,sh,wh]){const f=F_();if(!f||!N3(q)||!N3(v))return;Object.assign(f.net,{q,v,y:+y||0,a:0});if(f.hp>0)f.hp=max(1,+hp||1);f.bal=+bal||0;f.open=op?1.2:0;f.sh=clamp(+sh||0,0,1);if(f.wl){if(!wh)f.wlx=(f.wlx||0)+1;else{f.wlx=0;f.wl.hp=wh}}if(!g&&f.guard>0&&f.pn=='guard'){act(f.u);f.pt=0}if(g&&!(f.guard>0)){pose(f,'guard',9,700);SND('shield',.5)}f.guard=g?1:0;if(dn&&f.pn!='down')pose(f,'down',.6,240,.8)},
    t([n,x,id]){const f=live();if(f)tapBy(f,clamp(n|0,0,3),NX(x),String(id))},
    c([k,x,id]){const f=live();if(!f||!Object.hasOwn(SPL,k))return;if(k!='still')S.warn={k,t:0,w:k=='lance'?.42:.5,f};castBy(f,k,NX(x),String(id));if(k=='lance'&&f.bm)f.bm.x=me.q[0]},
    k([id,x]){const f=live();if(f)throwOne(f,String(id),NX(x))},
    wc(){const f=live();if(f)castBy(f,'wall',0)},wl(x){const f=live();if(f&&f.wl)launchWall(f,NX(x))},wd(){const f=F_();if(f?.wl)dropWall(f)},
    r([x,z]){const f=F_();if(!f)return;f.roll=.42;f.rd=[+x||0,0,+z||0];pose(f,'roll',.30,900,.8);sfx.whoosh(.6);dusty(W3(f.q),3,.4,2)},
    x([id,how,p,v,n]){const s=sh_(id),f=F_();if(!s||!f)return;if(how=='ref'){if(!N3(p)||!N3(v))return;const was=s.fz;s.p=p;turnBack(s,f,was?1.2:1.28);s.v=v;s.sp=len(v);s.n=n|0;s.past=0;s.b=p.slice();if(was){flash_(W3(p),kOf(f),.4,norm(V3(v)));SND('toss',.8,{gap:0})}else bounce(s,f)}else if(how=='stp'){if(N3(p))s.p=p;freeze(s,f)}else{if(how=='blk'){f.shh=1;f.shd=[0,0,-sign(f.z0)];sfx.ward()}if(how=='hit'){f.u.hurt=1;reel(f.u,V3([0,0,sign(f.z0)]),.8);combo();focus_(s.dmg*.016)}if(how=='stn'&&f.tk){f.tk.L.pop();if(!f.tk.L.length)f.tk=null}endShot(s)}},
    sl(){const f=F_();if(f)f.stl=null},cx([a,b]){const p=sh_(a),q=sh_(b);if(p&&q)clashShots(p,q)},
    cs(){const f=F_();if(!f)return;for(const o of[me,f])if(!o.bm)o.bm={t:.42,ch:.42,d:1.25,x:other(o).q[0],on:1,tk:0,pw:1};S.cl={c:0,t:0,v:0};clashIn()},cl(v){if(S.cl)S.cl.c=clamp(-(+v||0),-1,1)},m(){if(S.cl){S.cl.v-=.085}},ce(w){if(S.cl||me.bm)clashEnd(w?0:1)},mi(){const f=F_();if(f&&me.bm){f.mir=1;mirrorOn(f,me)}},
    h([d,k]){const f=F_();if(!f)return;if(d>=3)num(add(W3(chest(f)),[0,.8,0]),d|0,d>=16);f.u.hurt=1;if(k=='sun'||k=='rock'||k=='slab'||k=='needle'||k=='clash')pose(f,'fly',.42,300)},
    d(){const f=F_();if(!f)return;if(NET.over){if(me.hp<=0&&!NET.tie){NET.tie=1;NET.sc[1]--;say('Both down')}return}NET.over=1;NET.sc[0]++;say('Your round');f.hp=0;f.st='dead';f.t=0;f.tk=f.bm=f.stl=null;f.v=[0,6,sign(f.z0)*4];pose(f,'air',.6,200);kick(1);sfx.slam(.8);burstS(W3(chest(f)),1.0,1);S.done=T;round_()},
    m2(){NET.them=1;set($('et'),'Your rival wants another');tryAgain()}};
  const hear=c=>c.on('data',m=>{if(NET!==me_||c!==NET.c&&c!==NET.f||!Array.isArray(m)||!Object.hasOwn(H,m[0]))return;seen=performance.now();if(NET.hold=='re'&&m[0]!='hi'&&m[0]!='go'&&m[0]!='en')return;if(m[0]=='s'){if(!(m[3]>last))return;last=m[3]}if(!OUT.has(m[0])&&m[2]!==NET.rn)return;try{H[m[0]](m[1]??0,m[2])}catch(e){console.warn('net',m[0],e.message)}});
  return NET}
function holdUI(msg){const b=$('codes'),q=el('button','quiet','Leave the duel');q.onclick=()=>{hang();$('find').hidden=true;toTitle()};b.replaceChildren(el('p','lm',msg),q);$('find').hidden=false}
document.addEventListener('visibilitychange',()=>{if(NET)NET.away(document.hidden);else if(!document.hidden&&peer&&!peer.destroyed&&peer.disconnected)try{peer.reconnect()}catch{}if(!document.hidden&&peer)awake_()});
addEventListener('online',()=>{if(peer&&!peer.destroyed&&peer.disconnected)try{peer.reconnect()}catch{}});
function netEnd(w){phase='end';stopIn();SND(w?'win':'lose',.9);$('eh').textContent=w?'You win the duel':KNOW.rival.n+' wins the duel';$('es').replaceChildren();$('et').textContent=`${NET.sc[0]} : ${NET.sc[1]}. Longest combo ${S.best}.`;$('again').textContent='Again';$('again').onclick=()=>{$('again').textContent='Waiting for them';NET?.rematch()};$('home').onclick=()=>{hang();toTitle()};$('end').hidden=false}
const hang=()=>{const n=NET,p=peer;if(n)n.send(['by']);NET=null;peer=null;looking=0;seat(null);if(p){p.gone=1;setTimeout(()=>{try{p.destroy()}catch{}},n?250:0)}};let looking=0;

/* ---------- meeting ---------- */
// the door stays open: a phone that was put away, or changed network, comes back under the same name
const quiet_=id=>{const o=self.__peer||{debug:0,config:ICE},p=id?new Peer(id,o):new Peer(o);let w=600;p.on('open',()=>{w=600});p.on('error',()=>{});p.on('disconnected',()=>{const t=()=>{if(p.gone||p.destroyed||!p.disconnected)return;try{p.reconnect()}catch{}w=min(w*1.7,6000);setTimeout(t,w)};setTimeout(t,w)});return p};
const FAR='Could not reach the meeting place. Check your internet and try again';
// a friend's wizard arrives as a name and twelve small numbers, and nothing else is believed
const them_=(n,L)=>{KNOW.rival.n=okName(n)||'Rival';wear('rival',L)};
const mkPeer=(id,ok,bad)=>{const st=seat();hang();if(st)seat(st);if(inClaude()){lobby('Online duels do not work inside Claude. Open your game page in the browser');const a=el('a','btn pri','Open the game page');a.href=SITE;a.target='_blank';a.rel='noopener';$('codes').prepend(a);return}
  if(typeof Peer=='undefined'||typeof RTCPeerConnection=='undefined')return lobby('This browser cannot do online duels');const p=peer=quiet_(id);let up=0;const tm=setTimeout(()=>{if(!up&&peer==p){hang();lobby(FAR)}},12000);
  p.on('open',()=>{if(up||peer!=p)return;up=1;clearTimeout(tm);ok(p)});p.on('error',e=>{if(peer!=p||NET)return;if(bad&&bad(e,p))return;if(up&&!p.destroyed)return;clearTimeout(tm);hang();lobby(FAR)})};
const CODE_='BCDFGHJKLMNPRSTVWXZ';
function host_(code){if(typeof code!='string')code=Array.from(crypto.getRandomValues(new Uint8Array(4)),v=>CODE_[v%CODE_.length]).join('');const k=Array.from(crypto.getRandomValues(new Uint8Array(9)),v=>v.toString(36)).join('');lobby('Opening the gate',1);awake_();
  mkPeer(NAP+code,p=>{lobby('Keep this open. The duel starts when they join',1,code);p.on('connection',c=>c.on('open',()=>{const m=c.metadata||{};
    if(m.f){if(NET&&m.k===k)NET.fast(c);else c.close();return}
    if(NET){if(m.k===k)NET.take(c);else{c.send(['full',0,0]);setTimeout(()=>c.close(),500)}return}
    if(peer!==p)return;wire(true,code,k).take(c)}))},e=>{if(e.type=='unavailable-id'){host_();return 1}})}
function join_(code){code=code.toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!=4)return lobby('A code is four letters');lobby('Looking for them',1);const st=seat(),k=st?.code==code?st.k:'',t0=performance.now();let pend=null,tm=0;
  const none=()=>{if(NET)return;hang();lobby('Nobody answered. Check the code, and ask them to keep the game open. If it keeps failing, put both phones on Wi-Fi')};
  const ring=p=>{if(NET||peer!=p||!looking)return;if(performance.now()-t0>32000)return none();try{pend?.close()}catch{}clearTimeout(tm);tm=setTimeout(()=>ring(p),9000);if(!p.open)return;const c=pend=p.connect(NAP+code,{reliable:true,serialization:'json',metadata:{k}});c?.on('open',()=>{if(NET||peer!=p||c!==pend)return c.close();clearTimeout(tm);wire(false,code,k).take(c)})};
  mkPeer(null,p=>{looking=1;ring(p)},(e,p)=>{if(e.type=='peer-unavailable'){clearTimeout(tm);const m=$('codes').querySelector('.lm');if(m)m.textContent='Not there yet. Still looking';tm=setTimeout(()=>ring(p),2200);return 1}})}
function lobby(msg='',wait,code){const b=$('codes');$('find').hidden=false;b.replaceChildren();const m=el('p','lm',msg);if(code){const c=el('div','',code);c.id='code';b.append(el('p','lm','Give them this code'),c);const u=(location.protocol=='https:'&&!inClaude()?location.href.split('#')[0]:SITE)+'#'+code,x=el('button','btn pri',navigator.share?'Send the link':'Copy the link');x.onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Lampblack: Duel',url:u});else{await navigator.clipboard.writeText(u);x.textContent='Copied'}}catch{}};b.append(qrBox(u),x,m)}
  else if(wait)b.append(m);else{const h=el('button','btn pri','Open a duel'),f=el('form','jn'),i=el('input'),g=el('button','btn','Join');i.id='codein';i.maxLength=4;i.autocomplete='off';i.placeholder='CODE';i.autocapitalize='characters';i.spellcheck=false;i.setAttribute('aria-label','Their code');f.append(i,g);f.onsubmit=e=>{e.preventDefault();audio();join_(i.value)};h.onclick=()=>{audio();host_()};b.append(h,el('p','lm','or join one'),f);if(msg)b.append(m)}
  const q=el('button','quiet','Back');q.onclick=()=>{hang();$('find').hidden=true};b.append(q)}
