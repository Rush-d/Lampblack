/* ---------- weight. Boxes that stand on each other, lean, slide and come down. Written for this game: separating axes, clipped faces, impulses remembered from one step to the next ---------- */
const PH_=(()=>{
  let api=null;const G=16,bodies=[],SL=.012;let man=new Map,ids=1,hit=null,rank=[],AW=0;const Z6=new Float64Array(6);
  function body(o){const[w,h,d]=o.size,m=o.m||w*h*d*(o.den||1),b={id:ids++,x:o.p[0],y:o.p[1],z:o.p[2],q:o.q?o.q.slice():[0,0,0,1],vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,h:[w/2,h/2,d/2],size:o.size,rad:hypot(w,h,d)/2,m,im:1/m,il:[12/(m*(h*h+d*d)),12/(m*(w*w+d*d)),12/(m*(w*w+h*h))],r:new Float64Array(9),I:new Float64Array(6),mu:o.mu??.62};b.I0=b.I;b.on=1;b.ct=0;b.sup=null;turn(b);bodies.push(b);return b}
  function turn(b){if(!b.on)return;const[x,y,z,w]=b.q,r=b.r;r[0]=1-2*(y*y+z*z);r[3]=2*(x*y-w*z);r[6]=2*(x*z+w*y);r[1]=2*(x*y+w*z);r[4]=1-2*(x*x+z*z);r[7]=2*(y*z-w*x);r[2]=2*(x*z-w*y);r[5]=2*(y*z+w*x);r[8]=1-2*(x*x+y*y);
    const I=b.I,[a,c,d]=b.il;I[0]=a*r[0]*r[0]+c*r[3]*r[3]+d*r[6]*r[6];I[1]=a*r[1]*r[1]+c*r[4]*r[4]+d*r[7]*r[7];I[2]=a*r[2]*r[2]+c*r[5]*r[5]+d*r[8]*r[8];I[3]=a*r[0]*r[1]+c*r[3]*r[4]+d*r[6]*r[7];I[4]=a*r[0]*r[2]+c*r[3]*r[5]+d*r[6]*r[8];I[5]=a*r[1]*r[2]+c*r[4]*r[5]+d*r[7]*r[8]}
  // r holds the three axes one after another: axis i is r[i*3..i*3+2]
  /* A castle is mostly standing still. A stone takes part only from the moment it is disturbed until it has come to rest again */
  const wake=b=>{if(b.on||b.dead)return;b.on=1;b.ct=0;b.im=1/b.m;b.I=b.I0;turn(b);loosen(b)};
  const freeze=b=>{b.on=0;b.im=0;b.I=Z6;b.vx=b.vy=b.vz=b.wx=b.wy=b.wz=0};
  // whoever was resting on this one has to think again
  function loosen(b){if(!b.up)return;for(const o of b.up){if(o.on||!o.sup)continue;o.sup.delete(b);let a=0,x=0,z=0;for(const s of o.sup.values()){a+=s[0];x+=s[0]*s[1];z+=s[0]*s[2]}if(a<o.sa*.42||hypot(x/(a||1)-o.x,z/(a||1)-o.z)>min(o.h[0],o.h[2])*.62)rank.push([o,.05+random()*.12+min(.30,o.m*.0022)]),api.groan?.(o)}b.up=null}
  function footing(b,list){b.sup=new Map;b.sa=0;if(b.y-b.rad<SL*3){const f=floor_(b);if(f)b.sup.set(NO,[9,b.x,b.z]),b.sa+=9}for(const o of list){if(o==b||o.on||abs(o.x-b.x)>o.rad+b.rad||abs(o.z-b.z)>o.rad+b.rad||o.y>b.y+.05||b.y-o.y>o.rad+b.rad)continue;const m=o.id<b.id?pair(o,b):pair(b,o);if(!m)continue;const ny=o.id<b.id?m.n[1]:-m.n[1];if(ny<.55)continue;const X=m.P.map(p=>p[0]),Z=m.P.map(p=>p[2]),a=max(.05,(max(...X)-min(...X))*(max(...Z)-min(...Z)));b.sup.set(o,[a,X.reduce((u,v)=>u+v)/X.length,Z.reduce((u,v)=>u+v)/Z.length]);b.sa+=a;(o.up||(o.up=new Set)).add(b)}}
  const push=(b,ix,iy,iz,px,py,pz)=>{wake(b);b.vx+=ix*b.im;b.vy+=iy*b.im;b.vz+=iz*b.im;const x=py-b.y,y=pz-b.z,X=px-b.x,tx=x*iz-y*iy,ty=y*ix-X*iz,tz=X*iy-x*ix,I=b.I;b.wx+=I[0]*tx+I[3]*ty+I[4]*tz;b.wy+=I[3]*tx+I[1]*ty+I[5]*tz;b.wz+=I[4]*tx+I[5]*ty+I[2]*tz};
  function pair(A,B){
    const a=A.r,b=B.r,ha=A.h,hb=B.h,dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z,C=[],AC=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){const v=a[i*3]*b[j*3]+a[i*3+1]*b[j*3+1]+a[i*3+2]*b[j*3+2];C.push(v);AC.push(abs(v)+1e-7)}
    const da=[0,1,2].map(i=>dx*a[i*3]+dy*a[i*3+1]+dz*a[i*3+2]),db=[0,1,2].map(i=>dx*b[i*3]+dy*b[i*3+1]+dz*b[i*3+2]);let best=-1e9,ax=-1,M=SL;
    for(let i=0;i<3;i++){const s=abs(da[i])-ha[i]-(AC[i*3]*hb[0]+AC[i*3+1]*hb[1]+AC[i*3+2]*hb[2]);if(s>M)return null;if(s>best){best=s;ax=i}}
    for(let j=0;j<3;j++){const s=abs(db[j])-hb[j]-(AC[j]*ha[0]+AC[3+j]*ha[1]+AC[6+j]*ha[2]);if(s>M)return null;if(s>best+.004){best=s;ax=3+j}}
    let eb=-1e9,en=null,ei=0,ej=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++){const c=C[i*3+j],l2=1-c*c;if(l2<.02)continue;const l=1/sqrt(l2),i1=(i+1)%3,i2=(i+2)%3,j1=(j+1)%3,j2=(j+2)%3,t=da[i2]*C[i1*3+j]-da[i1]*C[i2*3+j],s=(abs(t)-(ha[i1]*AC[i2*3+j]+ha[i2]*AC[i1*3+j]+hb[j1]*AC[i*3+j2]+hb[j2]*AC[i*3+j1]))*l;if(s>M)return null;if(s>eb){eb=s;ei=i;ej=j;const x=a[i*3+1]*b[j*3+2]-a[i*3+2]*b[j*3+1],y=a[i*3+2]*b[j*3]-a[i*3]*b[j*3+2],z=a[i*3]*b[j*3+1]-a[i*3+1]*b[j*3];const g=(x*dx+y*dy+z*dz<0?-l:l);en=[x*g,y*g,z*g]}}
    const P=[];
    if(en&&eb>best*.9+.02){ // two edges
      const n=en,e=(o,h,r,k,s)=>{let x=o.x,y=o.y,z=o.z;for(let i=0;i<3;i++)if(i!=k){const g=(n[0]*r[i*3]+n[1]*r[i*3+1]+n[2]*r[i*3+2])*s>0?h[i]:-h[i];x+=r[i*3]*g;y+=r[i*3+1]*g;z+=r[i*3+2]*g}return[x,y,z]},p=e(A,ha,a,ei,1),q=e(B,hb,b,ej,-1),u=[a[ei*3],a[ei*3+1],a[ei*3+2]],v=[b[ej*3],b[ej*3+1],b[ej*3+2]],w=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],c=C[ei*3+ej],k=1/(1-c*c),uw=dot(u,w),vw=dot(v,w),s=(uw-c*vw)*k,t=(c*uw-vw)*k;
      P.push([(p[0]+u[0]*s+q[0]+v[0]*t)/2,(p[1]+u[1]*s+q[1]+v[1]*t)/2,(p[2]+u[2]*s+q[2]+v[2]*t)/2,eb]);return{n,P}}
    const flip=ax>2,R=flip?B:A,O=flip?A:B,r=R.r,o=O.r,k=ax%3,sg=(flip?-db[k]:da[k])<0?-1:1,n=[r[k*3]*sg,r[k*3+1]*sg,r[k*3+2]*sg];let f=0,fm=-1;for(let i=0;i<3;i++){const v=abs(o[i*3]*n[0]+o[i*3+1]*n[1]+o[i*3+2]*n[2]);if(v>fm){fm=v;f=i}}
    const fs=(o[f*3]*n[0]+o[f*3+1]*n[1]+o[f*3+2]*n[2])>0?-1:1,f1=(f+1)%3,f2=(f+2)%3,H=O.h,k1=(k+1)%3,k2=(k+2)%3;let V=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>{const x=O.x+o[f*3]*H[f]*fs+o[f1*3]*H[f1]*s+o[f2*3]*H[f2]*t-R.x,y=O.y+o[f*3+1]*H[f]*fs+o[f1*3+1]*H[f1]*s+o[f2*3+1]*H[f2]*t-R.y,z=O.z+o[f*3+2]*H[f]*fs+o[f1*3+2]*H[f1]*s+o[f2*3+2]*H[f2]*t-R.z;return[x*r[k1*3]+y*r[k1*3+1]+z*r[k1*3+2],x*r[k2*3]+y*r[k2*3+1]+z*r[k2*3+2],x*n[0]+y*n[1]+z*n[2]]});
    for(const[c,h]of[[0,R.h[k1]],[1,R.h[k2]]])for(const s of[1,-1]){const Q=[];for(let i=0;i<V.length;i++){const p=V[i],q=V[(i+1)%V.length],d=p[c]*s-h,e=q[c]*s-h;if(d<=0)Q.push(p);if(d*e<0){const t=d/(d-e);Q.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t])}}V=Q;if(!V.length)return null}
    if(V.length>4){V.sort((a,b)=>a[2]-b[2]);const p0=V[0];let p1=V[0],m=-1;for(const v of V){const d=(v[0]-p0[0])**2+(v[1]-p0[1])**2;if(d>m){m=d;p1=v}}let hi=0,lo=0,ph=null,pl=null;for(const v of V){const d=(p1[0]-p0[0])*(v[1]-p0[1])-(p1[1]-p0[1])*(v[0]-p0[0]);if(d>hi){hi=d;ph=v}if(d<lo){lo=d;pl=v}}V=[p0,p1,ph,pl].filter(Boolean)}
    const hk=R.h[k];for(const v of V){const s=v[2]-hk;if(s>SL)continue;const m=v[2]-s/2;P.push([R.x+r[k1*3]*v[0]+r[k2*3]*v[1]+n[0]*m,R.y+r[k1*3+1]*v[0]+r[k2*3+1]*v[1]+n[1]*m,R.z+r[k1*3+2]*v[0]+r[k2*3+2]*v[1]+n[2]*m,s])}
    return P.length?{n:flip?mul(n,-1):n,P}:null}
  const NO={x:0,y:0,z:0,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,im:0,I:new Float64Array(6),mu:.9,id:0};
  function floor_(b){if(b.y-b.rad>SL)return null;const r=b.r,h=b.h,P=[];for(let i=0;i<8;i++){const s=i&1?h[0]:-h[0],t=i&2?h[1]:-h[1],u=i&4?h[2]:-h[2],y=b.y+r[1]*s+r[4]*t+r[7]*u;if(y<SL)P.push([b.x+r[0]*s+r[3]*t+r[6]*u,0,b.z+r[2]*s+r[5]*t+r[8]*u,y])}return P.length?{n:[0,1,0],P:P.sort((a,b)=>a[3]-b[3]).slice(0,4)}:null}
  const eff=(B,x,y,z,n)=>{const tx=y*n[2]-z*n[1],ty=z*n[0]-x*n[2],tz=x*n[1]-y*n[0],I=B.I;return B.im+tx*(I[0]*tx+I[3]*ty+I[4]*tz)+ty*(I[3]*tx+I[1]*ty+I[5]*tz)+tz*(I[4]*tx+I[5]*ty+I[2]*tz)};
  const imp=(B,x,y,z,n,j)=>{const jx=n[0]*j,jy=n[1]*j,jz=n[2]*j,tx=y*jz-z*jy,ty=z*jx-x*jz,tz=x*jy-y*jx,I=B.I;B.vx+=jx*B.im;B.vy+=jy*B.im;B.vz+=jz*B.im;B.wx+=I[0]*tx+I[3]*ty+I[4]*tz;B.wy+=I[3]*tx+I[1]*ty+I[5]*tz;B.wz+=I[4]*tx+I[5]*ty+I[2]*tz};
  const rel=(c,n)=>{const A=c.A,B=c.B;return n[0]*(B.vx+B.wy*c.bz-B.wz*c.by-A.vx-A.wy*c.az+A.wz*c.ay)+n[1]*(B.vy+B.wz*c.bx-B.wx*c.bz-A.vy-A.wz*c.ax+A.wx*c.az)+n[2]*(B.vz+B.wx*c.by-B.wy*c.bx-A.vz-A.wx*c.ay+A.wy*c.ax)};
  function sub_(dt){
    for(let i=rank.length;i--;)if((rank[i][1]-=dt)<0)wake(rank.splice(i,1)[0][0]);const live=[];for(const b of bodies)if(b.on)live.push(b);AW=live.length;if(!AW){man.clear();return}
    for(const b of live){b.vy-=G*dt;const l=1-.25*dt,k=1-.5*dt;b.vx*=l;b.vz*=l;b.wx*=k;b.wy*=k;b.wz*=k}
    const N=new Map,L=[],hits=[],add_=(A,B,m)=>{const key=A.id*8192+B.id,old=man.get(key),n=m.n,t=abs(n[0])>.6?norm([n[1],-n[0],0]):norm([0,n[2],-n[1]]),u=cross(n,t),out=[],mu=sqrt(A.mu*B.mu);let worst=0,wp=null;
      for(const p of m.P){const c={A,B,n,t,u,mu,x:p[0],y:p[1],z:p[2],ax:p[0]-A.x,ay:p[1]-A.y,az:p[2]-A.z,bx:p[0]-B.x,by:p[1]-B.y,bz:p[2]-B.z,j:0,k:0,l:0};if(!A.im)c.ax=c.ay=c.az=0;
        if(old)for(const o of old)if((o.x-c.x)**2+(o.y-c.y)**2+(o.z-c.z)**2<.02&&dot(o.n,n)>.9){c.j=o.j;c.k=dot(mul(o.t,o.k),t)+dot(mul(o.u,o.l),t);c.l=dot(mul(o.t,o.k),u)+dot(mul(o.u,o.l),u);break}
        c.mn=1/(eff(A,c.ax,c.ay,c.az,n)+eff(B,c.bx,c.by,c.bz,n));c.mt=1/(eff(A,c.ax,c.ay,c.az,t)+eff(B,c.bx,c.by,c.bz,t));c.ml=1/(eff(A,c.ax,c.ay,c.az,u)+eff(B,c.bx,c.by,c.bz,u));c.s=p[3];c.bias=p[3]>0?p[3]/dt:max(-3,.18*min(0,p[3]+SL*.6)/dt);const v=rel(c,n);if(v<worst){worst=v;wp=c}out.push(c);L.push(c)}N.set(key,out);if(worst<-2)hits.push([A,B,wp,-worst])};
    for(const b of live){b.cn=0;const m=floor_(b);if(m)add_(NO,b,m)}
    for(let i=0;i<live.length;i++){const A=live[i];if(A.ghost)continue;const Ax=A.x,Ay=A.y,Az=A.z,Ar=A.rad;for(let j=0;j<bodies.length;j++){const B=bodies[j];if(B==A||B.on&&B.id<A.id&&!B.ghost||B.ghost||A.team&&A.team===B.team)continue;const R=Ar+B.rad,dx=B.x-Ax;if(dx>R||dx<-R)continue;const dz=B.z-Az;if(dz>R||dz<-R)continue;const dy=B.y-Ay;if(dy>R||dy<-R||dx*dx+dy*dy+dz*dz>R*R)continue;const[a,b]=A.id<B.id?[A,B]:[B,A],m=pair(a,b);if(m)add_(a,b,m)}}
    man=N;for(const c of L){if(c.j||c.k||c.l){const n=c.n,t=c.t,u=c.u,q=[n[0]*c.j+t[0]*c.k+u[0]*c.l,n[1]*c.j+t[1]*c.k+u[1]*c.l,n[2]*c.j+t[2]*c.k+u[2]*c.l];imp(c.B,c.bx,c.by,c.bz,q,1);if(c.A.im)imp(c.A,c.ax,c.ay,c.az,q,-1)}}
    for(let it=0;it<(AW>50?6:9);it++)for(const c of L){
      let v=rel(c,c.t),j=c.k,m=c.mu*c.j;c.k=clamp(j-v*c.mt,-m,m);j=c.k-j;imp(c.B,c.bx,c.by,c.bz,c.t,j);if(c.A.im)imp(c.A,c.ax,c.ay,c.az,c.t,-j);
      v=rel(c,c.u);j=c.l;c.l=clamp(j-v*c.ml,-m,m);j=c.l-j;imp(c.B,c.bx,c.by,c.bz,c.u,j);if(c.A.im)imp(c.A,c.ax,c.ay,c.az,c.u,-j);
      v=rel(c,c.n);j=c.j;c.j=max(0,j-(v+c.bias)*c.mn);j=c.j-j;imp(c.B,c.bx,c.by,c.bz,c.n,j);if(c.A.im)imp(c.A,c.ax,c.ay,c.az,c.n,-j)}
    let fr=null;for(const b of live){b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const a=hypot(b.wx,b.wy,b.wz);if(a>18){const k=18/a;b.wx*=k;b.wy*=k;b.wz*=k}if(a>1e-5){const s=sin(a*dt/2)/a,q=qm([b.wx*s,b.wy*s,b.wz*s,cos(a*dt/2)],b.q),l=hypot(...q);b.q=q.map(v=>v/l)}turn(b);const e=b.vx*b.vx+b.vy*b.vy+b.vz*b.vz+.4*a*a;if(e<.012){const k=1-4*dt;b.vx*=k;b.vy*=k;b.vz*=k;b.wx*=k;b.wy*=k;b.wz*=k}b.ct=e<.07?b.ct+dt:max(0,b.ct-dt*3);if(b.ct>.55)(fr||(fr=[])).push(b)}
    if(fr){fr.sort((a,b)=>a.y-b.y);for(const b of fr){freeze(b);footing(b,bodies);if(!b.sup.size){b.sup.set(NO,[9,b.x,b.z]);b.sa=9}}}
    // a hard enough knock brings the standing stones into it
    for(const[A,B,,v]of hits)for(const[F,O]of[[A,B],[B,A]])if(F.id&&!F.on&&v>2.4&&O.m*v>F.m*1.5)wake(F)
    if(hit)for(const h of hits)hit(h[0],h[1],[h[2].x,h[2].y,h[2].z],h[3])}
  return api={bodies,body,push,wake,get awake(){return AW},set hit(f){hit=f},remove(b){const i=bodies.indexOf(b);if(i>=0){bodies.splice(i,1);b.dead=1;loosen(b)}},clear(){bodies.length=0;man=new Map;rank=[]},
    // the castle as it was built: everything at rest, everybody knowing what they stand on
    settle(){for(const b of bodies)freeze(b);for(const b of bodies)b.up=null;for(const b of bodies)footing(b,bodies)},
    step(dt){const n=dt>.011&&AW<(LOW?44:80)?2:1;for(let i=0;i<n;i++)sub_(dt/n)},
    // where a ball of radius r going from a to b first meets something
    cast(a,b,r){let T_=2,o=null;for(const B of bodies){const p=[a[0]-B.x,a[1]-B.y,a[2]-B.z],d=sub(b,a),m=B.r;let t0=0,t1=1,ok=true;for(let i=0;i<3&&ok;i++){const s=p[0]*m[i*3]+p[1]*m[i*3+1]+p[2]*m[i*3+2],v=d[0]*m[i*3]+d[1]*m[i*3+1]+d[2]*m[i*3+2],h=B.h[i]+r;if(abs(v)<1e-9){if(abs(s)>h)ok=false}else{let x=(-h-s)/v,y=(h-s)/v;if(x>y)[x,y]=[y,x];t0=max(t0,x);t1=min(t1,y);if(t0>t1)ok=false}}if(ok&&t0<T_){T_=t0;o=B}}return o?{t:T_,b:o,p:add(a,sub(b,a),T_)}:null}}
})();
