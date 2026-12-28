/* =====================================================================
   THREE HEAVY THINGS, beside the beam. Each is one blow, seen coming, and each can be stopped or sent home.
   The Harrow is thrown flat and fast, and drags whoever it catches. The Verdict hangs overhead, and falls.
   The Comet is slow, high and enormous. They are all shots like any other: the shield and the parry know what to do.
   ===================================================================== */
const aimQ=d=>qyp(Math.atan2(d[0],-d[2]),Math.asin(clamp(d[1],-1,1)));
/* a judge's sword, longer than a man. Point is -z. Black steel, a channel of light down the middle, edges that burn */
M.asword=mesh(m=>{const S_=[.060,.063,.072],S2=[.115,.120,.135],B_=[.30,.215,.095],P=[[-.06,.098,.020],[-.30,.082,.019],[-1.02,.070,.015],[-1.24,.052,.011],[-1.44,0,0]];m.tx=4;
  for(let j=0;j<P.length-1;j++){const[a,w,h]=P[j],[b,x,k]=P[j+1];for(const t of[-1,1])for(const s of[-1,1]){const q=[[s*.018,t*h,a],[s*w*.80,t*h*.55,a],[s*x*.80,t*k*.55,b],[s*.018*(x?1:0),t*k,b]],e=[[s*w*.80,t*h*.55,a],[s*w,0,a],[s*x,0,b],[s*x*.80,t*k*.55,b]];const f=(Q,c)=>s*t>0?m.quad(...Q,c):m.quad(...Q.reverse(),c);f(q,S_);m.gl=j>2?.9:.55;f(e,[1,1,1]);m.gl=0}m.gl=.8;for(const t of[-1,1]){const Q=[[-.018,t*h*.94,a],[.018,t*h*.94,a],[.018*(x?1:0),t*k*.94,b],[-.018*(x?1:0),t*k*.94,b]];t<0?m.quad(...Q,[1,1,1]):m.quad(...Q.reverse(),[1,1,1])}m.gl=0}
  m.tx=4;for(const s of[-1,1]){let q=[0,0,-.03];for(const[x,z,r]of[[.10,-.035,.030],[.20,-.010,.024],[.27,-.060,.017],[.30,-.13,.004]]){const p=[s*x,0,z];m.tube(q,p,r+.006,r,B_,8,0,0,false);q=p}spike(m,[s*.075,0,-.05],[s*.115,0,-.21],.016,B_)}m.ball([0,0,-.03],[.050,.040,.055],B_,12,8);m.gl=.9;for(const t of[-1,1])m.ball([0,t*.036,-.03],[.022,.012,.026],[1,1,1],8,5);m.gl=0;
  m.tx=2;m.tube([0,0,.01],[0,0,.32],.021,.019,[.07,.035,.028],9);m.tx=4;for(let i=0;i<5;i++)m.tube([0,0,.05+i*.055],[0,0,.062+i*.055],.0235,.0235,B_,9);m.ball([0,0,.36],[.040,.040,.046],B_,10,8);spike(m,[0,0,.39],[0,0,.47],.018,B_)});
/* a harrow: a boat spear for something larger than whales */
M.aspear=mesh(m=>{const I_=[.070,.073,.082],E_=[1,1,1],B_=[.26,.19,.09];m.tx=2;m.tube([0,0,-.30],[0,0,1.25],.024,.016,[.075,.045,.032],9);m.tx=4;for(let i=0;i<4;i++)m.tube([0,0,.0+i*.30],[0,0,.035+i*.30],.030,.030,B_,9);m.tube([0,0,-.46],[0,0,-.22],.042,.030,I_,10);
  for(let k=0;k<4;k++){const a=k*PI/2+PI/4,u=[cos(a),sin(a),0],v=[-sin(a),cos(a),0],p=(r,z,t=0)=>[u[0]*r+v[0]*t,u[1]*r+v[1]*t,z];const L=[[.030,-.40],[.105,-.62],[.060,-1.0],[0,-1.42]];for(let j=0;j<3;j++){const[a0,z0]=L[j],[a1,z1]=L[j+1];m.gl=0;m.quad(p(.0,z0,.012),p(a0*.8,z0,.004),p(a1*.8,z1,.004),p(0,z1,.012*(j<2)),I_);m.quad(p(a0*.8,z0,-.004),p(.0,z0,-.012),p(0,z1,-.012*(j<2)),p(a1*.8,z1,-.004),I_);m.gl=.85;m.quad(p(a0*.78,z0,.004),p(a0,z0),p(a1,z1),p(a1*.78,z1,.004),E_);m.quad(p(a0,z0),p(a0*.78,z0,-.004),p(a1*.78,z1,-.004),p(a1,z1),E_)}m.gl=0;const c=p(.10,-.63),e=p(.205,-.36);m.tube(c,e,.020,.002,I_,6,0,0,false)}
  m.gl=.9;m.ball([0,0,-.40],[.036,.036,.060],E_,9,6);m.gl=0;m.tx=4;bandR(m,[0,0,1.27],[.030,.030],.008,I_,10)});
M.clink=mesh(m=>{m.tx=4;let q=null;for(let i=0;i<=12;i++){const a=i/12*6.283,p=[cos(a)*.040,0,sin(a)*.075];if(q)m.tube(q,p,.014,.014,[.13,.135,.15],6,0,0,false);q=p}});

/* ---------- making ready. What is coming can be read from what they are holding ---------- */
const HEFT={spear:{t:.36,ft:.74,h:0},sword:{t:.30,ft:.42,h:0},comet:{t:.50,ft:.92,h:0}},HANG=.62,DROP=.17;
function castHeavy(by,k,x,id){const mine=by==me,w=HEFT[k],t=mine||by.net?w.t:w.ft,ch=by.hv={k,t:0,w:t,s:random()*9};if(mine){S.lash=t+(k=='comet'?.22:.12);if(k=='comet'||k=='sword')S.cmt=T+t+1.1}
  if(k=='spear'){dance(by,[[0,'aim',620],[t,'s1',1700,.36]]);SND('draw',.95,{at:by.q})}
  else if(k=='sword'){dance(by,[[0,'h0',700],[t,'up',900,HANG],[t+HANG-.05,'smash',1500,.40]]);SND('gather',.9,{at:by.q,r:.8})}
  else{dance(by,[[0,'lift',420],[t-.06,'heave',900],[t,'smash',1300,.46]]);SND('charge',.8,{at:by.q,r:1.1})}
  // the other phone says when it leaves their hand, and where it is going
  if(by.net){after(2.2,()=>{if(by.hv===ch)by.hv=null});return}
  after(t,()=>{if(by.hv!==ch)return;by.hv=null;if(by.hp<=0||by.stun>0)return;const o=other(by),z=abs(o.q[2]-by.q[2]),x=clamp(o.q[0]+(o.v[0]||0)*(k=='spear'?z/46*(mine?.75:.35):k=='comet'&&mine?.25:0),-HX-.3,HX+.3);if(mine)ev('hs',[k,x,id]);letFly(by,k,x,id)})}
function letFly(by,k,x,id){const mine=by==me;by.hv=null;let o={id};if(k=='comet')o={id,up:1.75,p:add(L3(tipW(by)),[0,.9,-sign(by.z0)*.3])};shoot(by,k,x,o);
    if(k=='spear'){SND('sting',1,{n:2,at:by.q,r:.8,gap:0});SND('crack',.7,{at:by.q,gap:0});if(mine){kick(1.6);FEEL.fv+=2}}
    if(k=='comet'){SND('ignite',1,{at:by.q,gap:0});SND('castH',1,{at:by.q,gap:0});FEEL.tr=min(1,FEEL.tr+.3);if(mine){kick(2);FEEL.fv+=1.4}}
    if(k=='sword'){SND('ignite',.6,{at:by.q,r:1.4});if(mine)kick(.6)}}
function dropArts(f){const h=f.hv;f.hv=null;if(h){sparksQ(tipW(f),kOf(f),8,[0,1,0],3,3);if(f==me)ev('lx')}}
/* the sword that falls is not in flight; it has a clock instead */
const fallEta=s=>HANG+DROP-s.t,fallAt=s=>{const u=clamp((s.t-HANG)/DROP,0,1);return FL+mix(4.35+.35*ss(HANG-.22,HANG,s.t),1.55,u*u)};
function stepFall(s,dt){const f=s.to,t0=s.t;s.t+=dt;if(s.t<HANG-.10)s.p[0]+=clamp(f.q[0]-s.p[0],-1,1)*min(1,5.5*dt)*min(1,abs(f.q[0]-s.p[0])*1.2+.2);s.p[2]=f.q[2];s.p[1]=fallAt(s);
  if(t0<HANG&&s.t>=HANG)SND('lash',1,{at:f.q,r:.7,gap:0});if(s.t<HANG+DROP)return;if(s.past){if(s.t>HANG+DROP+.6){stick(s);s.x=1}return}s.past=1;s.v=[0,-20,-sign(s.by.z0)*2];
  if(abs(s.p[0]-f.q[0])<.98&&f.hp>0){if(f.net)return;meet(s,f);if(s.x||!s.F)return}stick(s);s.x=1}
/* it is still standing there afterwards */
let stuck=[];function stick(s){const p=[s.p[0],FL,s.p[2]];if(stuck.length>3)stuck.shift();stuck.push({p,t:0,k:s.k});slam(W3(p),s.k,.8)}
/* stone, water and air all hear about it */
function slam(w,k,R){const c=VC[k],g=[w[0],TO[1]+FL,w[2]];mark_(g,.9*R+.3,0,9);sfx.slam(R);SND('boom',.8,{n:2,gap:0});FEEL.tr=min(1,FEEL.tr+.35*R);kick(-1.4*R);buzz(40);lamp(add(g,[0,.6,0]),12,mul(c,4));
  for(let i=0;i<(LOW?9:16);i++){const a=i*.393+random()*.2,v=3.5+random()*3;puff(add(g,[cos(a)*.3,.1,sin(a)*.3]),(.20+random()*.20)*R,5,{v:[cos(a)*v,.7+random()*.8,sin(a)*v],cold:1,d:.7+random()*.5,dr:3.2,gr:1.3,min:1})}sparksQ(add(g,[0,.2,0]),k,LOW?10:20,[0,1,0],7,6,16);scrap({K:{st:1},rad:.4,size:[.8,.3,.8],c:[.8,.8,.8]},add(g,[0,.2,0]),[0,3,0],LOW?4:8)}

/* ---------- what each of them does to a body ---------- */
function strike_(s,f,d,w){const k=s.k,mine=f==me;
  if(s.kind=='comet'){boomC(w,k,1);if(f.hp>0&&!f.net){f.v=[d[0]*2,6.2,d[2]*5.5];f.thrown=1;f.stun=max(f.stun,.75);pose(f,'air',.7,260)}halt(.05)}
  else if(s.kind=='spear'){flare(w,1.7,k,.16,0,7);sparksQ(w,k,LOW?14:26,V3(d),11,6);billow(w,.55,k,false,{d:.35});SND('hitH',1,{gap:0});SND('crack',.8,{gap:0,r:.7});if(f.hp>0&&!f.net){f.v=[0,2.4,-d[2]*8.5];f.stun=max(f.stun,.62);pose(f,'yank',.55,520)}hooks.push({a:s.by,b:f,t:0,k});halt(.05);FEEL.tr=min(1,FEEL.tr+.3)}
  else if(s.kind=='sword'){stick(s);billow(w,.8,k,false,{d:.45});flare(w,2.0,k,.16,0,6);SND('hitH',1,{gap:0});if(f.hp>0&&!f.net){f.v=[0,0,0];f.stun=max(f.stun,.80);pose(f,'crush',.75,700)}halt(.055)}}
const boomC=(w,k,big)=>{const R=big?2.0:1.25;billow(w,R,k,big>0,{d:big?1.5:.8});FEEL.tr=min(1,FEEL.tr+(big?.6:.3));kick(big?-2:-1);SND('boom',1,{n:2,gap:0});if(big)SND('thunder',.55,{gap:0});buzz(big?70:35);lamp(w,18,mul(VC[k],7));const g=[w[0],TO[1]+FL,w[2]];mark_(g,R*.8,0,14);sparksQ(w,k,LOW?14:30,[0,1,0],6,11,12);
  for(let i=0;i<(big?(LOW?8:14):6);i++){const a=i*2.4,v=(5+random()*4)*(big?1:.7);puff(w,.12+random()*.16,k,{v:[cos(a)*v,2+random()*6,sin(a)*v],g:13,dr:.5,d:.6+random()*.5,gr:-.2,min:1})}if(big){shock.p=w;shock.t=0;shock.l=.42;shock.R=6;shock.s=.9}};
let hooks=[];
/* and what a shield does with them: it holds, but they are moved */
function turned(s,f,d){const w=W3(add(chest(f),mul(d,-.95))),k=s.k;
  if(s.kind=='comet'){boomC(w,k,0);f.v[2]+=d[2]*8;for(const e of[-1,1])for(let i=0;i<4;i++)puff(add(w,V3([e*.4,rnd(.4),0])),.34-.04*i,k,{v:V3([e*(7+i*1.5),1.2+random()*2,d[2]*(3+i)]),dr:2.6,d:.55,gr:.4,min:1})}
  else if(s.kind=='spear'){flare(w,1.5,k,.13,0,7);sparksQ(w,k,LOW?14:26,add(V3(mul(d,-1)),[0,.7,0]),9,5);flung.push({k:'aspear',p:w,v:V3([rnd(2.5),7.5,-d[2]*4]),w:14,t:0,c:VC[k],z:.9});f.v[2]+=d[2]*4;SND('block0',1,{gap:0});SND('crack',.6,{gap:0,r:1.3})}
  else if(s.kind=='sword'){const u=W3(add(chest(f),[0,1.15,0]));flare(u,1.8,k,.15,0,7);sparksQ(u,k,LOW?16:28,[0,.4,0],4,9);flung.push({k:'asword',p:u,v:V3([rnd(3),6.5,-d[2]*3.5]),w:-11,t:0,c:VC[k],z:1.9});SND('block1',1,{gap:0});SND('clash',.7,{gap:0});f.v[2]+=d[2]*2;kick(-1)}
  halt(.04);if(f==me)buzz([30,15,30])}
let flung=[];
function stepArts(dt){for(const h of hooks){h.t+=dt}hooks=hooks.filter(h=>h.t<.42);for(const s of stuck){const a=s.t;s.t+=dt;if(a<1.15&&s.t>=1.15){for(let i=0;i<8;i++)sparksQ(W3(add(s.p,[0,.3+i*.28,0])),s.k,2,[0,1,0],1.5,1.6,-1);SND('focus',.35,{r:.7})}}stuck=stuck.filter(s=>s.t<1.2);for(const f of flung){f.t+=dt;f.v[1]-=17*dt;f.p=add(f.p,f.v,dt)}flung=flung.filter(f=>f.t<.95);for(const f of[me,...foes])if(f?.hv)f.hv.t+=dt}
const clearArts=()=>{stuck=[];hooks=[];flung=[]};

/* ---------- drawing them ---------- */
const orb_=(w,R,k,v=[0,1,0],st=.35,h=1.25)=>{fireQ(w,R*1.45,k,.10,{v,st,h:h*.8,s:.21});fireQ(w,R*1.05,k,.02,{v,st:st*.6,h:h*1.15,s:.63})};
const chainQ=(a,b,sag=0)=>{const n=min(38,ceilQ(dist(a,b)/.15)),d=norm(sub(b,a));for(let i=0;i<n;i++){const u=(i+.5)/n,p=add(mixV(a,b,u),[0,-sag*sin(u*PI),0]);I('clink',p,1.25,qm(aimQ(d),qa(0,0,1,i%2*PI/2+.3)),[1.2,1.2,1.2],1)}};
function drawHeavy(){for(const f of[me,...foes]){const h=f.hv;if(!h)continue;const k=kOf(f),c=VC[k],u=min(1,h.t/h.w),tp=tipW(f),o=other(f);
    if(h.k=='comet'){const w=add(tp,[0,.62+.35*u,0]),R=.12+.34*ss(0,1,u);orb_(w,R,k,[0,1,0],.45,.8+.5*u);lamp(w,9,mul(c,1.2+2.6*u));for(let i=0;i<(LOW?1:2);i++){const q=norm(R3());sp(1,add(w,q,1.5+random()*.8),mul(q,-5.5),.26,.030,0,0,c,.7)}}
    if(h.k=='spear'){const d=V3(norm(sub([o.q[0],FL+1.2,o.q[2]],L3(tp)))),w=add(add(tp,d,-.10+.0*u),[0,.05,0]);I('aspear',w,1.05*ss(0,.45,u),aimQ(d),c,.5+1.2*u);lamp(w,5,mul(c,.8+u))}
    if(h.k=='sword'){lamp(tp,6,mul(c,1+2*u));if(random()<.6)sp(1,add(tp,mul(R3(),.5)),[0,5,0],.4,.028,1,0,c,.7)}}
  for(const s of stuck){const w=W3(add(s.p,[0,1.95,0])),u=1-ss(.95,1.2,s.t);I('asword',w,2.25*u,qm(qa(0,1,0,.5),qm(QF,qa(1,0,0,-PI/2))),VC[s.k],.9*u+.2);lamp(add(w,[0,-.8,0]),6,mul(VC[s.k],1.4*u))}
  for(const h of hooks){const a=tipW(h.a),b=W3(chest(h.b)),u=h.t/.42;if(u<.75)chainQ(a,b,.5*u);str(a,.03*(1-u),b,.05*(1-u),VC[h.k],1.3*(1-u),1,1,3,.3);I('aspear',add(b,norm(sub(a,b)),.5),.95*(1-ss(.7,1,u)),aimQ(norm(sub(b,a))),VC[h.k],1.4)}
  for(const f of flung)I(f.k,f.p,f.z*(1-ss(.7,.95,f.t)),qm(QF,qa(1,0,.2,f.t*f.w)),f.c,1)}
function drawShot3(s,w,c){const v=norm(V3(s.v));
  if(s.kind=='comet'){orb_(w,s.R*1.12,s.k,mul(v,-1),1.35,1.35);lamp(w,14,mul(c,4.2));if(flN<44)flA.set([w[0],w[1],w[2],s.R*2.5,.10,T*.5,5,3,...c,0],flN++*12);return}
  if(s.kind=='spear'){I('aspear',w,1.25,qm(aimQ(v),qa(0,0,1,s.t*16)),c,1.7);lamp(w,8,mul(c,2.4));chainQ(add(w,v,-1.5),add(w,v,-1.5-min(3.2,s.go*.5)),.06);return}
  if(s.F){const u=ss(0,.22,s.t),h=clamp((s.t-HANG)/DROP,0,1),q=qm(qa(0,1,0,(1-ss(0,.45,s.t))*2.6+.5),qm(QF,qa(1,0,0,-PI/2)));const p=add(w,[0,1.9*.45,0]);I('asword',p,2.25*u,q,c,.7+1.1*ss(HANG-.25,HANG,s.t));lamp(p,10,mul(c,1.4+2*h));
    // a thread from the point to the floor: where, and how soon
    const fl_=W3([s.p[0],FL+.02,s.p[2]]),pt=add(p,[0,-3.2*u,0]);if(!h)str(pt,.012,fl_,.022,c,.9+1.6*ss(HANG-.35,HANG,s.t),1,1,3,.2);if(random()<.5)sp(1,add(p,[rnd(.2),-random()*2.6,rnd(.2)]),[0,.6,0],.5,.024,1,0,c,.6);return}
  I('asword',w,1.9,qm(aimQ(v),qa(0,1,0,s.t*15)),c,1.5);lamp(w,8,mul(c,2.4))}
