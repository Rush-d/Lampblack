/* =====================================================================
   REAL FACES. Heads, skin, eyes, brows, lashes and hair by the MakeHuman
   community (CC0), shaped, aged and fitted to these duellists.
   ===================================================================== */
const LAY=ASSETS.layers.length,b64=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
const real_=o=>{const p=b64(o.p,Int16Array),q=b64(o.q,Int8Array),u=b64(o.u,Uint16Array),i=b64(o.i,Uint16Array),P=[],N=[],T_=[];for(let k=0;k<o.n;k++){P.push([p[k*3]/32767*.8,1.5+p[k*3+1]/32767*.8,p[k*3+2]/32767*.8]);N.push([q[k*3]/127,q[k*3+1]/127,q[k*3+2]/127]);T_.push([u[k*2]/65535,u[k*2+1]/65535])}return{P,N,T:T_,i,layer:o.layer,kind:o.kind}};
const HEADS=Object.fromEntries(ASSETS.heads.map(h=>[h.name,{...real_({...h.mesh,layer:h.layer}),tab:b64(h.tab,Uint16Array),eyes:h.eyes,bits:h.bits.map(real_)}])),HAIRS=ASSETS.hairs.map(real_);ASSETS.heads=ASSETS.hairs=null;
let HD=HEADS.man;
// a colour folded into one number, so that a photograph can be tinted. Nothing at all means: leave it as it was taken
const ink_=c=>c?c.reduce((a,v)=>a*256+max(1,round(sqrt(clamp(v,0,1))*255)),0):1;
const lay_=(m,o,layer,kind,tint,W,F)=>{const k=m.n;for(let i=0;i<o.P.length;i++){let p=o.P[i];if(F)p=F(p,i);m.v.push(p[0],p[1],p[2],W(p),...o.N[i],kind,o.T[i][0],o.T[i][1],layer,tint)}for(const i of o.i)m.i.push(k+i)};
// where the skin is, asked by everything that is worn on it
headP=(a,Y,fe=0,off=0)=>{const x=(wrap(a)+PI)/(2*PI)*72,y=clamp((Y+.006)/.2325,0,.9999)*43,i=floor(x),j=floor(y),t=HD.tab,g=(i,j)=>t[j*72+(i+72)%72]/400000,u=x-i,v=y-j,r=mix(mix(g(i,j),g(i+1,j),u),mix(g(i,j+1),g(i+1,j+1),u),v)+off;return[sin(a)*r,CHN+Y,.008-cos(a)*r]};
headM=(m,S0_,o={})=>{const S_=mul(S0_,.46);const W=p=>wt_(m,'head','torso',ss(1.62,1.72,p[1])),H=o.hair||[.05,.04,.04],id=WHOLE_(m.id.head);
  lay_(m,HD,HD.layer,12,ink_(S_),W);const w=()=>id;
  for(const b of HD.bits){if(b.kind=='eyes'){if(!o.dark)lay_(m,b,ASSETS.bits,12,1,w)}else lay_(m,b,ASSETS.bits,14,ink_(b.kind=='eyebrows'?mul(o.brow||H,.8).map(v=>v+.012):[.012,.010,.010]),w)}
  m.bn='head';if(o.glow||o.dark)for(const E of HD.eyes){m.tx=0;if(o.dark){m.ball(E,[E[3]*1.02,E[3]*1.02,E[3]*1.02],[.012,.010,.012],10,8)}m.gl=o.glow||.9;m.ball([E[0],E[1],E[2]-E[3]*.80],[.0050,.0050,E[3]*.30],o.eye,9,6);m.gl=0}
  m.tx=0;pipe(m,bend_([[0,1.575,.036],[0,1.640,.026],[0,1.700,.016],[0,1.760,.010]],9),t=>[(.054+.010*(1-t)**3)*(o.fe?.88:1),(.056+.012*(1-t)**3)*(o.fe?.9:1)],(u,v)=>mul(S_,1.0-.55*ss(.45,.95,v)),W,18,{f:(a,v)=>.004*gs_(abs(wrap(a+PI/2))-.70-.35*v,.20)+.006*gs_(wrap(a+PI/2),.35)*gs_(v-.55,.13)*(o.fe?0:1)})};
const WHOLE_=id=>id*17+256*63,HMAP=[0,1,2,3,4,5,6,-1,7];
hairM=(m,k,H,o={})=>{const h=HAIRS[HMAP[k]];if(!h)return;const low=m.id.hair,far=k==1||k==3||k==8,W=p=>bcode(m.id.head,low,far?ss(1.58,1.76,p[1]):1),sc=HD==HEADS.man?1:1.012;
  lay_(m,h,h.layer,14,ink_(mul(H,.66)),W,p=>{let q=[p[0]*sc,1.82+(p[1]-1.82)*sc,.01+(p[2]-.01)*sc];if(o.flat&&q[1]>1.755){const u=ss(1.755,1.84,q[1]),r=hypot(q[0],q[2]-.012),R=mix(.125,.080,u);if(r>R){q[0]*=R/r;q[2]=.012+(q[2]-.012)*R/r}q[1]=min(q[1],1.86)}return q})};
// something scanned, worn: which, where, which way, how big, and on what bone
const wornScan=(m,k,p,q,s,b,tone=1)=>{const o=M[k],K=m.n,w=WHOLE_(m.id[b]);for(let i=0;i<o.v.length;i+=12){const a=add(p,qv(q,mul([o.v[i],o.v[i+1],o.v[i+2]],s))),n=qv(q,[o.v[i+4],o.v[i+5],o.v[i+6]]);m.v.push(a[0],a[1],a[2],w,n[0],n[1],n[2],12,o.v[i+8],o.v[i+9],o.v[i+10],1+tone/100)}for(const i of o.i)m.i.push(K+i)};

// a beard is hair too: narrow slips of the same photograph, laid over one another
beardM=(m,k,H)=>{const r=rng(77+k),L=HAIRS[1].layer,id=WHOLE_(m.id.head),slip=(a,Y,d,l,w,o={})=>{const n=o.n||3,k0=m.n,tint=ink_(mul(H,.62+.35*r())),u0=.05+.17*r()+(r()<.5?0:.29),side=norm(cross(d,headP(a,Y).map((v,i)=>i==1?0:v)));let p=headP(a,Y,0,.001+(o.off||0)),q=norm(d);for(let i=0;i<=n;i++){const t=i/n,W_=w*(1-.35*t);for(const e of[-1,1]){const g=add(p,side,e*W_);const N=norm([g[0],.09,g[2]-.02]);m.v.push(g[0],g[1],g[2],id,N[0],N[1],N[2],14,u0+(e+1)*.028,mix(o.v0??.62,.995,t),L,tint)}if(i<n){m.i.push(k0+i*2,k0+i*2+1,k0+i*2+2,k0+i*2+1,k0+i*2+3,k0+i*2+2);q=norm(add(q,[0,-1,0],o.gr??.35));if(o.pull)q=norm(add(q,[-p[0]*o.pull,0,0]));p=add(p,q,l/n);const c=hypot(p[0],p[2]-.008);if(p[1]>CHN){const R=hypot(...[headP(Math.atan2(p[0],-(p[2]-.008)),p[1]-CHN,0,.002)].map(v=>[v[0],v[2]-.008])[0]);if(c<R){p[0]*=R/c;p[2]=.008+(p[2]-.008)*R/c}}}}};
  const rows=(n,A,Y0,Y1,l,o={})=>{for(let j=0;j<n;j++){const t=j/(n-1||1);const c=o.c||26;for(let i=0;i<c;i++){const u=(i+r())/c*2-1,a=u*A,s=sin(a);slip(a,mix(Y1,Y0,t)+(o.up??.055)*pow(abs(u),2.3),[s*.5,-1,-cos(a)*.5],l*(.75+.5*r())*(1-(o.sh??.6)*pow(abs(u),1.5)),.0085,o)}}},mo=(l,up=0)=>{for(const s of[-1,1])for(let i=0;i<13;i++)slip(s*(.02+i*.030),.066-.0006*i,[s*1.0,up-.42,-.3+.5*i/13],l*(1-.03*i),.0052,{n:3,gr:up?-.10:.22,v0:.55,off:.001})};
  if(k==1){rows(5,1.35,-.002,.040,.026,{c:30,up:.060,sh:.3,v0:.72});mo(.030)}if(k==2){rows(6,1.35,-.003,.040,.20,{c:26,up:.060,sh:.80,n:6,gr:.5,pull:3,v0:.35});mo(.050)}if(k==3)mo(.060,.10);if(k==4){rows(6,.30,-.003,.036,.060,{c:9,up:.004,sh:.3,n:4,pull:4,v0:.5});mo(.030)}};
