/* ---------- mesh kit: 12 floats a vertex (pos,sway | normal,texture | colour,glow) ---------- */
class Mesh{
  constructor(){this.v=[];this.i=[];this.tx=1;this.gl=0;this.sd=0}
  get n(){return this.v.length/12}
  get mat(){return false}
  vert(p,n,c,w=0){this.v.push(p[0],p[1],p[2],w,n[0],n[1],n[2],this.tx,c[0],c[1],c[2],this.gl);return this.n-1}
  quad(a,b,c,d,col,w=[0,0,0,0]){const n=norm(cross(sub(b,a),sub(d,a))),k=this.n;[a,b,c,d].forEach((p,i)=>this.vert(p,n,col,w[i]));this.i.push(k,k+1,k+2,k,k+2,k+3)}
  tri(a,b,c,col,w=[0,0,0]){const n=norm(cross(sub(b,a),sub(c,a))),k=this.n;[a,b,c].forEach((p,i)=>this.vert(p,n,col,w[i]));this.i.push(k,k+1,k+2)}
  box(c,s,col,q=[0,0,0,1]){const G=this.mat,ax=s[0]>=s[1]&&s[0]>=s[2]?0:s[1]>=s[2]?1:2,o=G?(this.sd+=3.7):0,k0=this.n;const f=(x,y,z)=>add(c,qv(q,[x*s[0]/2,y*s[1]/2,z*s[2]/2]));
    for(const[a,b,d,e]of[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]])this.quad(f(...a),f(...b),f(...d),f(...e),col);
    if(G)for(let i=k0;i<this.n;i++){const p=sub([this.v[i*12],this.v[i*12+1],this.v[i*12+2]],c);this.v[i*12+3]=qv(qi(q),p)[ax]+o+(c[0]+c[1]+c[2])}}
  tube(a,b,r0,r1,col,sg=8,w0=0,w1=0,caps=true){if(this.mat){w0=a[0]+a[1]+a[2]+(this.sd+=1.3);w1=w0+dist(a,b)}const f=norm(sub(b,a)),r=norm(cross(f,abs(f[1])>.9?[1,0,0]:[0,1,0])),u=cross(r,f),k=this.n;
    for(let i=0;i<=sg;i++){const t=i/sg*2*PI,n=add(mul(r,cos(t)),u,sin(t));this.vert(add(a,n,r0),n,col,w0);this.vert(add(b,n,r1),n,col,w1)}
    for(let i=0;i<sg;i++){const j=k+i*2;this.i.push(j,j+2,j+1,j+1,j+2,j+3)}
    if(caps)for(const[p,R,n,w]of[[a,r0,mul(f,-1),w0],[b,r1,f,w1]]){if(R<.01)continue;const c=this.vert(p,n,col,w);for(let i=0;i<=sg;i++){const t=i/sg*2*PI;this.vert(add(p,add(mul(r,cos(t)),u,sin(t)),R),n,col,w)}for(let i=0;i<sg;i++)this.i.push(c,c+1+i,c+2+i)}}
  ball(c,s,col,nu=10,nv=7,f=null,w=0){const k=this.n;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const t=j/nv*PI,a=i/nu*2*PI,d=[sin(t)*cos(a),cos(t),sin(t)*sin(a)],m=f?f(d):1;this.vert([c[0]+d[0]*s[0]*m,c[1]+d[1]*s[1]*m,c[2]+d[2]*s[2]*m],norm([d[0]/s[0],d[1]/s[1],d[2]/s[2]]),col,w)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=k+j*(nu+1)+i;this.i.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}
  // rings along z: [z, halfWidth, halfHeight, yOffset]; belly and back colours; sway grows to the tail
  loft(R,top,bot,sg=12){const k=this.n,z0=R[0][0],z1=R.at(-1)[0];R.forEach(([z,w,h,y=0],j)=>{const p=R[max(j-1,0)],q=R[min(j+1,R.length-1)],sl=-((q[1]+q[2])-(p[1]+p[2]))/2/((q[0]-p[0])||1);
      for(let i=0;i<=sg;i++){const a=i/sg*2*PI,x=cos(a),Y=sin(a),m=ss(-.45,.35,Y),c=[0,1,2].map(e=>mix(bot[e],top[e],m)),t=(z-z0)/(z1-z0);this.vert([x*w,Y*h+y,z],norm([x/(w+.01),Y/(h+.01),sl/(w+h+.01)*2]),c,t*t)}});
    for(let j=0;j<R.length-1;j++)for(let i=0;i<sg;i++){const a=k+j*(sg+1)+i;this.i.push(a,a+sg+1,a+1,a+1,a+sg+1,a+sg+2)}}
  smooth(k){ // real normals for lumpy shapes, welded across seams
    const V=this.v,W=new Map,key=i=>round(V[i*12]*900)+','+round(V[i*12+1]*900)+','+round(V[i*12+2]*900),P=i=>[V[i*12],V[i*12+1],V[i*12+2]];
    for(let t=0;t<this.i.length;t+=3){if(this.i[t]<k)continue;const[a,b,c]=[0,1,2].map(e=>this.i[t+e]);let n=cross(sub(P(b),P(a)),sub(P(c),P(a)));const h=[V[a*12+4],V[a*12+5],V[a*12+6]];if(dot(n,h)<0)n=mul(n,-1);for(const e of[a,b,c]){const q=key(e),w=W.get(q)||[0,0,0];W.set(q,add(w,n))}}
    for(let i=k;i<this.n;i++){const w=W.get(key(i));if(w&&len(w)>1e-9){const n=norm(w);V[i*12+4]=n[0];V[i*12+5]=n[1];V[i*12+6]=n[2]}}}
  done(){return{v:new Float32Array(this.v),i:new Uint16Array(this.i),n:this.i.length}}
}
const mesh=f=>{const m=new Mesh;f(m);return m.done()};

/* ---------- original creatures (all look toward -z) ---------- */
