/* =====================================================================
   THREE SPELLS FOR A LONG TABLE. Each fills the lane, and each has one good answer:
   Blades are sent back one at a time, the Lash is rolled through or caught, the Wyrm is met with a wall, a parry or the beam.
   ===================================================================== */
const aimQ=d=>qyp(Math.atan2(d[0],-d[2]),Math.asin(clamp(d[1],-1,1)));
M.asword=mesh(m=>{const W=.060,H=.020,P=[[-.02,1],[-.80,.82],[-1.18,0]];m.tx=4;m.gl=0;const ring=([z,k])=>[[W*k,0,z],[0,H*k+.002,z],[-W*k,0,z],[0,-H*k-.002,z]];
  for(let j=0;j<2;j++){const a=ring(P[j]),b=ring(P[j+1]);for(let i=0;i<4;i++){const n=(i+1)%4;m.quad(a[i],a[n],b[n],b[i],i%2?[.060,.064,.075]:[.095,.10,.115])}}
  m.gl=1;for(const s of[-1,1]){m.tube([s*W,0,-.02],[s*W*.82,0,-.80],.0085,.0075,[1,1,1],5,0,0,false);m.tube([s*W*.82,0,-.80],[0,0,-1.20],.0075,.003,[1,1,1],5,0,0,false)}for(const s of[-1,1])for(let i=0;i<6;i++)m.box([(i%2-.5)*.012,s*(H*.86),-.12-i*.105],[.010+.012*(i%3==0),.004,.062],[1,1,1])
  m.gl=0;m.tx=4;m.tube([-.17,0,-.01],[0,0,.02],.016,.028,[.16,.13,.10],8);m.tube([0,0,.02],[.17,0,-.01],.028,.016,[.16,.13,.10],8);for(const s of[-1,1])m.ball([s*.175,0,-.012],[.026,.026,.026],[.16,.13,.10],8,6);m.tx=2;m.tube([0,0,.03],[0,0,.21],.019,.022,[.05,.03,.03],8);m.tx=4;m.ball([0,0,.235],[.034,.034,.030],[.16,.13,.10],9,7)});
// the wyrm is melted like the wizards are, then laid out along its own flight
const melted=(L,h,paint,more)=>{const b=new Beast({root:['',0,0,0]});b.body(L,h,paint,7);for(let i=0;i<b.n;i++)b.v[i*12+3]=0;b.vert=(p,n,c)=>Mesh.prototype.vert.call(b,p,n,c,0);more?.(b);return b.done()};
{const D=[.030,.031,.038],E=[1,1,1],horn=[.16,.145,.125];
M.whead=melted([Eq('root',[0,.06,.12],[.27,.24,.34],D,.10),Cp('root',[0,.06,-.10],[0,.00,-.66],.22,.115,D,.10),...both(s=>[Eq('root',[s*.15,.20,-.08],[.10,.075,.17],D,.06),Eq('root',[s*.075,.075,-.70],[.055,.050,.065],D,.04),Eq('root',[s*.235,.0,.16],[.09,.14,.16],D,.07)]),Cp('root',[0,.20,.10],[0,.12,-.50],.060,.035,D,.05)],.048,(p,n,c)=>p[1]<-.03&&n[1]<-.1&&p[2]<-.05?[1,.9,.8,1]:abs(p[0])>.10&&abs(sin(p[2]*26))<.16&&p[2]>-.1?[1,1,1,.7]:mul(c,.6+.9*max(0,n[1])),m=>{
  for(const s of[-1,1]){m.tx=7;let q=[s*.15,.24,.16];for(const[x,y,z,r]of[[.25,.42,.42,.052],[.33,.50,.74,.036],[.30,.62,1.04,.016]]){const p=[s*x,y,z];m.tube(q,p,r+.018,r,horn,8,0,0,false);q=p}spike(m,q,[s*.24,.76,1.20],.016,horn);
    spike(m,[s*.29,.04,.18],[s*.52,.12,.56],.050,horn);spike(m,[s*.26,-.10,.16],[s*.44,-.16,.50],.042,horn);for(let i=0;i<4;i++)spike(m,[s*(.135-.012*i),-.05,-.24-.13*i],[s*(.140-.012*i),-.19+.012*i,-.25-.13*i],.028,[.50,.47,.40]);
    m.tx=0;m.gl=1;m.ball([s*.196,.150,-.175],[.034,.026,.062],[1.6,1.6,1.6],9,7);m.gl=0}
  m.tx=7;for(let i=0;i<4;i++)spike(m,[0,.27-.02*i,.02+.14*i],[0,.46-.03*i,.20+.15*i],.036,horn)});
M.wjaw=melted([Cp('root',[0,-.03,.02],[0,-.03,-.56],.13,.075,D,.08),...both(s=>[Eq('root',[s*.13,.0,.04],[.07,.08,.12],D,.05)])],.050,(p,n,c)=>n[1]>.35?[1,.9,.8,1]:c,m=>{m.tx=7;for(const s of[-1,1])for(let i=0;i<3;i++)spike(m,[s*(.095-.012*i),.03,-.24-.14*i],[s*(.100-.012*i),.15,-.25-.14*i],.024,[.50,.47,.40]);spike(m,[0,-.09,-.42],[0,-.27,-.36],.030,horn)});
M.wseg=mesh(m=>{m.tx=7;m.ball([0,0,0],[.31,.29,.30],D,14,9,d=>1+.06*max(0,d[2]));m.tx=0;m.gl=.55;m.ball([0,-.155,0],[.150,.160,.29],E,10,7);for(const s of[-1,1])m.ball([s*.225,-.02,.02],[.085,.030,.20],E,8,5);m.gl=0;m.tx=7;for(let i=0;i<5;i++){const a=(i-2)*.52;m.ball([sin(a)*.25,cos(a)*.235,.10],[.095,.055,.20],mul(D,1.9),8,5)}spike(m,[0,.24,-.06],[0,.58,.26],.075,horn);for(const s of[-1,1])spike(m,[s*.25,.10,-.02],[s*.44,.20,.24],.046,horn)})}

// one link of the lash, and the hook at the end of it
M.wlink=mesh(m=>{const D=[.040,.040,.048],hn=[.13,.12,.11];m.tx=7;m.ball([0,0,.04],[.135,.115,.21],D,10,7,d=>1-.30*max(0,-d[2]));m.tx=0;m.gl=.95;m.ball([0,0,-.17],[.075,.070,.11],[1,1,1],8,6);m.gl=0;for(const s of[-1,1])spike(m,[s*.09,.03,.02],[s*.30,.09,.24],.050,hn);spike(m,[0,.08,.02],[0,.27,.22],.044,hn)});
M.whook=mesh(m=>{const hn=[.22,.21,.20];m.tx=7;m.ball([0,0,.05],[.19,.16,.25],[.040,.040,.048],11,8);m.tx=0;m.gl=.9;m.ball([0,0,-.12],[.12,.10,.12],[1,1,1],9,7);m.gl=0;m.tx=7;spike(m,[0,0,-.12],[0,-.02,-.86],.115,hn);for(const s of[-1,1]){spike(m,[s*.12,0,-.02],[s*.46,.04,-.34],.080,hn);spike(m,[s*.13,.02,.10],[s*.42,.10,.36],.060,hn)}});

/* ---------- blades ---------- */
const BLN=5,BLT=i=>.50+i*.29,bladeAt=(f,i)=>{const b=f.bl,sd=-sign(f.z0),a=(i-2)*.50*sd,u=ss(0,.20,b.t-i*.05),k=u*(1+.10*sin(min(1,(b.t-i*.05)/.3)*PI));return[f.q[0]+sin(a)*1.45*k,f.q[1]+1.15+cos(a)*1.22*k+.04*sin(T*3+i),f.q[2]+sd*.75]};
const bladeDir=(f,i)=>{const b=f.bl,o=other(f),sd=-sign(f.z0),a=(i-2)*.50*sd,p=bladeAt(f,i),r=[sin(a),cos(a),-.15*sd],v=norm(sub([o.q[0],FL+1.2,o.q[2]],p)),u=ss(BLT(i)*f.bg-.22,BLT(i)*f.bg-.03,b.t);return norm(mixV(r,v,u))};
function throwBlade(f,i,x,id){if(!f.bl)f.bl={t:9,L:[]};const p=bladeAt(f,i),L=f.bl.L,j=L.indexOf(i);if(j>=0)L.splice(j,1);SND('sting',.8,{n:2,at:f.q,r:.94+.05*i});shoot(f,'blade',x,{id,p});if(f==me)kick(.35);if(i==BLN-1||!L.length)f.bl=null}
function stepBlades(f,dt){const b=f.bl;if(!b)return;b.t+=dt;if(f.net){if(b.t>4)f.bl=null;return}if(f.stun>0||f.hp<=0)return dropArts(f);
  while(f.bl&&b.L.length&&b.t>=BLT(b.L[0])*f.bg){const i=b.L[0],id=nid_(),o=other(f),x=o.q[0]+(f==me?0:(f.K.boss?o.v[0]*.20:0)+rnd(.30));if(f==me)ev('b',[i,x,id]);throwBlade(f,i,x,id)}}
function dropArts(f){if(f.bl)for(const i of f.bl.L)sparksQ(W3(bladeAt(f,i)),kOf(f),5,[0,1,0],2,2.5);const had=f.bl||f.ls;f.bl=f.ls=null;if(had&&f==me)ev('lx')}

/* ---------- the lash ---------- */
const LA_=5.1,LS1=.50,LSG=.20,LS2=.42,lashX=(l,t)=>{const a=t-l.w;if(a<=0)return l.sd*LA_;if(a<LS1)return l.sd*LA_*(1-2*(a/LS1));if(a<LS1+LSG)return-l.sd*LA_;if(a<LS1+LSG+LS2)return-l.sd*LA_*(1-2*((a-LS1-LSG)/LS2));return l.sd*LA_};
const lashOn=l=>{const a=l.t-l.w;return a>0&&a<LS1?1:a>LS1+LSG&&a<LS1+LSG+LS2?2:0};
// when it will reach somebody: seconds, or nine
const lashEta=(l,x)=>{let m=9;for(const[t0,d,s]of[[l.w,LS1,l.sd],[l.w+LS1+LSG,LS2,-l.sd]]){const e=t0+d*(1-s*x/LA_)/2-l.t;if(e>-.02)m=min(m,e)}return m};
function castLash(by,x){const mine=by==me||by.net;by.ls={t:0,w:mine?.44:.78,sd:x>=0?-1:1,p:0,r:[0,1,2].map(i=>({P:[],w:[.13,.06,.06][i],life:.5,c:VC[kOf(by)],sd:random()}))};for(const r of by.ls.r)trails.push(r);SND('ignite',.6,{at:by.q,r:1.2});dance(by,[[0,'h1',620],[by.ls.w-.10,'q0',900],[by.ls.w,'c0',900,.3],[by.ls.w+LS1+LSG*.5,'c1',900,.4]])}
function stepLash(f,dt){const l=f.ls;if(!l)return;const o=other(f),x0=lashX(l,l.t),was=l.t;l.t+=dt;const x1=lashX(l,l.t),k=lashOn(l),a=l.t-l.w;if(f.hp<=0||f.stun>.2&&!f.net)return dropArts(f);
  for(const e of[l.w,l.w+LS1+LSG])if(was<e&&l.t>=e){SND('lash',1,{at:f.q,r:e==l.w?1:1.12});if(f==me)kick(1.1);FEEL.tr=min(1,FEEL.tr+.2)}
  for(const e of[l.w+LS1*.94,l.w+LS1+LSG+LS2*.94])if(was<e&&l.t>=e){const q=W3([lashX(l,e),FL+.6,o.z0]);SND('crack',1,{at:o.q,gap:0});flare(q,1.0,kOf(f),.10,0,5);sparksQ(q,kOf(f),LOW?8:14,[0,1,0],4,6);burstS(q,.7,kOf(f))}
  if(k){const q=W3([x1,FL+.95,o.z0]);if(l.tk!=k){l.tk=k;l.tr=[trailQ(kOf(f),.30,.30),trailQ(kOf(f),.10,.42)]}for(let i=1;i<=3;i++){const x=x0+(x1-x0)*i/3;mark(l.tr[0],W3([x,FL+.95,o.z0-sign(f.z0)*-.2]));mark(l.tr[1],W3([x,FL+.45+.2*sin(x*3),o.z0+sign(f.z0)*.3]))}if((l.e=(l.e||0)+dt)>.022){l.e=0;sparksQ(add(q,R3(.3)),kOf(f),LOW?1:3,V3([sign(x1-x0),.3,0]),7,3);}if((l.m=(l.m||0)+dt)>.055){l.m=0;mark_(W3([x1,FL+.02,o.z0]),.42,0,5)}}
  if(!o.net&&o!=me&&k&&l.ai!=k){const e=lashEta(l,o.q[0]);if(e<.17){l.ai=k;const r=random(),K=o.K;if(r<K.dod+.16){o.dash=.34;o.v[0]=-sign(x1-x0)*9;pose(o,'roll',.26,900,.8);o.roll=.34;o.rd=[-sign(x1-x0),0,0];sfx.whoosh(.6)}else if(r<K.dod+.16+K.blk){o.guard=.45;o.par_=0;pose(o,'guard',.45,800)}else if(r<K.dod+.16+K.blk+K.par*.6){o.guard=.36;o.par_=1;pose(o,'guard',.36,900)}}}
  if(k&&!o.net&&o.hp>0&&(x0-o.q[0])*(x1-o.q[0])<=0&&x0!=x1&&l.p!=k){l.p=k;lashMeet(f,o,sign(x1-x0))}
  if(a>LS1+LSG+LS2+.16)f.ls=null}
function lashMeet(f,o,s){const d=[s*.8,0,-sign(f.z0)*.6],w=o.wl;if(w&&w.y>.5&&abs(o.q[0]-w.x)<1.5){hitWall(o,26);const q=W3([w.x,FL+1.1,wallZ(o)]);sparksQ(q,kOf(f),12,[0,1,0],4,6);SND('crack',.8,{gap:0});return}
  if(o==me){if(phase!='run'||S.cin)return;if(S.roll>0){focus_(.4);SND('focus',.5,{r:1.3});OPT.k_dodge=1;return}if(S.guard>0){if(T-S.gt<PARW){ev('lc');perfect_();return caughtBy(f,me)}S.gr=1;S.gd=mul(d,-1)}}else if(o.dash>0)return;
  if(o==me?S.guard>0:o.guard>0){if(o!=me&&o.par_){o.guard=0;return caughtBy(f,o)}o.shh=1;o.shd=mul(d,-1);sfx.ward();sparksQ(W3(chest(o)),kOf(f),10,V3(d),6,4);o.v[0]+=s*2.5;return drain(o,.42,d)}
  hurt(o,f==me||f.net?11:12,d,{heavy:1,bal:20,kind:'lash'});if(kOf(f)==0)o.burn=1.2;SND('hitH',.7,{gap:0});flare(W3(chest(o)),o==me?.5:1.1,kOf(f),.12,0,6)}
// somebody has hold of the other end
function caughtBy(f,o){const c=W3(chest(o));f.ls=null;SND('parry',1);SND('crack',.8,{gap:0,r:.8});flare(c,1.4,kOf(o),.16,0,6);sparksQ(c,kOf(o),LOW?9:16,V3([0,0,sign(f.z0)]),12,4,5);dance(o,[[0,'pull',1300,.35]]);kick(o==me?-1.4:.6);buzz([15,10,30]);say('Caught');if(f.net)return;const d=[0,0,-sign(f.z0)];hurt(f,9,d,{heavy:1,bal:42,kind:'lash'});if(f.hp>0&&!(f.open>0)){f.stun=max(f.stun,.6);f.v=[0,2.2,d[2]*6.5]}}

/* ---------- the wyrm ---------- */
const WL=17,WST=.36,wyPath=(s,u)=>{const e=ss(0,5,s.go)*clamp((s.L-s.go)/4.2,0,1),A=s.go*.78+s.ph;return[2.05*sin(A)*e,(.55+.50*sin(A*1.3+1))*e,0]};
function castWyrm(by,x,id){const mine=by==me,t=mine||by.net?.50:.66;dance(by,[[0,'h0',760],[.18,'h1',900,.2],[t-.06,'s0',1200],[t,'s1',1300,.45]]);if(mine)S.lash=t+.12;SND('gather',.8,{at:by.q,r:.7});SND('ignite',.8,{at:by.q,r:.7});swirl_(by,kOf(by),t);
  after(t,()=>{if(by.hp<=0||by.stun>0)return;SND('roar',1,{at:by.q});const s=shoot(by,'wyrm',x,{id});billow(W3(s.p),.7,s.k,false,{d:.5});if(mine){kick(1.6);FEEL.fv+=1.2;S.wyT=T+.85}})}
// the body goes where the head has been
function wyBody(s){const H=s.H,O=[];if(!H||H.length<2)return O;let i=0,a=H[0],left=.30;while(O.length<WL&&i<H.length-1){const b=H[i+1],l=dist(a,b);if(l>=left){a=mixV(a,b,left/l);O.push(a);left=WST*(1-.022*O.length)}else{left-=l;a=b;i++}}return O}
const wySize=i=>(i<3?.74+.09*i:1-.055*(i-3))*.92;

/* ---------- drawing them ---------- */
function drawNew(f){const c=VC[kOf(f)],o=other(f);
  if(f.bl)for(const i of f.bl.L){const u=ss(0,.16,f.bl.t-i*.05);if(u<=0)continue;const p=W3(bladeAt(f,i)),d=V3(bladeDir(f,i));I('asword',p,.74*u,aimQ(d),c,1.25);const e=add(p,d,.45);lamp(e,2.6,mul(c,.5));if(flN<44&&u<1)flA.set([e[0],e[1],e[2],.5*(1-u)+.1,.2,i,4,0,...c,0],flN++*12);if(random()<.10)sp(3,add(p,d,random()),[0,.4,0],.45,.06,1,0,c)}
  const l=f.ls;if(l){const tp=L3(tipW(f)),g=ss(l.w-.12,l.w+.05,l.t),born=ss(0,.22,l.t),fade=1-ss(l.w+LS1+LSG+LS2,l.w+LS1+LSG+LS2+.15,l.t),N=40,P=[],sd=-sign(f.z0),spin=f==me||f.net?17:13;
    // round and round overhead like a rope, then out along the whole lane
    for(let i=0;i<=N;i++){const s=i/N,x=lashX(l,l.t-.14*s*s),A=l.t*spin*l.sd-s*7.4*l.sd,R=(.45+.95*s)*born,h=ss(0,.14,s),co=[mix(tp[0],f.q[0]+cos(A)*R,h),mix(tp[1],f.q[1]+2.55+.20*s+.10*sin(A),h),mix(tp[2],f.q[2]+sin(A)*R+sd*.3,h)],go=[tp[0]+(x-tp[0])*s**1.3,tp[1]+(FL+1.0-tp[1])*s+sin(PI*s)*.55+.13*s*sin(s*13-T*24),tp[2]+(o.z0+sd*.30-tp[2])*s**.94];P.push(mixV(co,go,g))}
    const Wd=P.map(W3),r=l.r[0];r.w=.17*(.5+.5*g)*fade;r.P=Wd.map((p,i)=>[p[0],p[1],p[2],T-r.life*.30*(i/N)**2]);if(!trails.includes(r))trails.push(r);
    // links lie at even steps, however far it is stretched
    let left=.16,k=0;const len_=Wd.reduce((a,p,i)=>i?a+dist(p,Wd[i-1]):0,0),st=max(.20,len_/46),tint=c;let run=0;for(let i=1;i<=N;i++){const a=Wd[i-1],b=Wd[i],L=dist(a,b);if(L<1e-4)continue;const d=mul(sub(b,a),1/L);while(left<=L){const u=(run+left)/max(.1,len_),z=(.44+.40*sin(PI*min(1,u*.8+.1)))*fade*born;if(k<48)I('wlink',add(a,d,left),z,qm(aimQ(d),qa(0,0,1,k*.9+T*3)),tint,1.35);k++;left+=st*(.85+.3*z)}left-=L;run+=L}
    const e=Wd[N],d=norm(sub(e,Wd[N-1]));I('whook',e,1.25*fade*born,aimQ(d),tint,1.5);
    if(g>.5)for(let i=0;i<4;i++)I('billow',add(Wd[N-i*2],[0,.10,0]),(.24-.03*i)*fade,[cos(T*9+i)*.4,.3,sin(T*8+i)*.4,0],[.74,-.3,md(i*.23+T*.9,1),.5],1,[0,.55+.12*i,kOf(f),-99]);
    lamp(Wd[N>>1],6,mul(c,.8));lamp(e,7,mul(c,1.7));if(flN<45)flA.set([e[0],e[1],e[2],.20+.34*g*fade,.12,T*8,5,0,...c,0],flN++*12)}}
function drawWyrm(s){const c=VC[s.k],B_=wyBody(s),w=W3(s.p),n=B_.length?norm(sub(w,W3(B_[min(1,B_.length-1)]))):norm(V3(s.v)),q=aimQ(n),K=1.12*(s.R/.62),tint=c,near_z=abs(s.to.q[2]-s.p[2]),open=.30+.55*ss(5,1.2,near_z)+.08*sin(T*17);
  I('whead',w,K,q,tint,1.3);I('wjaw',add(w,qv(q,[0,-.13*K,-.02])),K,qm(q,qa(1,0,0,-open)),tint,1.3);const m=add(w,qv(q,[0,-.10*K,-.42*K]));I('billow',m,.17*K,[0,0,0,0],[.74,-.3,md(T,1),.5],1,[0,.05,s.k,-99]);
  for(let i=0;i<B_.length;i++){const p=W3(B_[i]),a=i?W3(B_[i-1]):w,d=norm(sub(a,p)),z=wySize(i)*K*.92;I('wseg',p,z,aimQ(d),tint,1.2);if(i%2==1)I('billow',add(p,[0,.10,0]),.27*z,[sin(T*7+i)*.4,.3,cos(T*6+i)*.4,0],[.74,-.3,md(i*.23+T*.8,1),.5],1,[0,.22+.02*i,s.k,-99]);if(random()<.05)sp(0,add(p,R3(.2)),[rnd(.5),1.2,rnd(.5)],.5,.20*z,1.5,-1.2,mul(c,.7))}
  lamp(w,8,mul(c,2));if(B_[7])lamp(W3(B_[7]),6,c)}
