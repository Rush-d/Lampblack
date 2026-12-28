/* ---------- tiling water texture: rg slope, b foam lace, a soft noise ---------- */
function noiseTex(N=512){
  let seed=11;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const lat=f=>{const g=Array.from({length:f*f},()=>{const a=rnd()*2*PI;return[cos(a),sin(a)]}),q=t=>t*t*t*(t*(t*6-15)+10);
    return(x,y)=>{x*=f;y*=f;const i=floor(x),j=floor(y),X=x-i,Y=y-j,a=md(i,f),b=md(i+1,f),c=md(j,f)*f,d=md(j+1,f)*f,G=(k,u,v)=>g[k][0]*u+g[k][1]*v,u=q(X),v=q(Y);
      return clamp(.5+.78*mix(mix(G(a+c,X,Y),G(b+c,X-1,Y),u),mix(G(a+d,X,Y-1),G(b+d,X-1,Y-1),u),v),0,1)}};
  const oct=[3,6,11,23,64,90].map(lat),H=new Float32Array(N*N),A=new Float32Array(N*N),C=new Float32Array(N*N);
  const cells=[9,21].map(f=>({f,p:Array.from({length:f*f},()=>[rnd(),rnd()])}));
  // whole-number shears still tile, and stop the layers lining up on a grid
  const TW=[[1,1,-1,1],[1,-1,2,1],[1,1,-1,1],[2,1,-1,1],[1,0,0,1],[1,1,-1,1]].map(([a,b,c,d])=>(u,v,o)=>o(md(a*u+b*v,1),md(c*u+d*v,1)));
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
    const u=x/N,v=y/N;let h=0,a=0,w=.5;
    oct.forEach((o,k)=>{const n=TW[k](u,v,o);h+=(1-sqrt((n*2-1)**2+.01))*w*(k>1?1:.6);a+=n*w;w*=.56});
    H[i]=h;A[i]=a/1.10;
    let lace=0;const wx=u+(oct[1](u,v)-.5)*.09,wy=v+(oct[1](v,u)-.5)*.09;
    cells.forEach(({f,p},q)=>{let d1=9,d2=9;const X=md(wx,1)*f,Y=md(wy,1)*f,ci=floor(X),cj=floor(Y);
      for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const r=p[md(cj+j,f)*f+md(ci+k,f)],d=hypot(ci+k+r[0]-X,cj+j+r[1]-Y);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}
      lace+=(1-ss(0,.42,d2-d1))*(q?.42:.58)});
    C[i]=clamp(lace*.75+a*.35-.05,0,1);
  }
  const m=new Uint8Array(N*N*4),at=(x,y)=>H[((y+N)%N)*N+(x+N)%N];
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
    m[i*4]=clamp(127.5+(at(x-1,y)-at(x+1,y))*760,0,255);m[i*4+1]=clamp(127.5+(at(x,y-1)-at(x,y+1))*760,0,255);m[i*4+2]=C[i]*255;m[i*4+3]=clamp((A[i]-.5)*2.3+.5,0,1)*255;
  }
  const mips=[m];for(let s=N;s>1;s>>=1){const a=mips.at(-1),h=s>>1,b=new Uint8Array(h*h*4);for(let y=0;y<h;y++)for(let x=0;x<h;x++)for(let c=0;c<4;c++)b[(y*h+x)*4+c]=(a[(2*y*s+2*x)*4+c]+a[(2*y*s+2*x+1)*4+c]+a[((2*y+1)*s+2*x)*4+c]+a[((2*y+1)*s+2*x+1)*4+c]+2)>>2;mips.push(b)}
  return mips;
}

