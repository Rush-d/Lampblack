/* ---------- the moor: one height array, used by the picture, the grass and the feet ---------- */
const WS=240,HN=193,CH=8,CN=24,HS=WS/(HN-1);
const P2=(()=>{const r=rng(9),g=Array.from({length:4096},()=>{const a=r()*2*PI;return[cos(a),sin(a)]}),q=t=>t*t*t*(t*(t*6-15)+10);
  return(x,y)=>{const i=floor(x),j=floor(y),X=x-i,Y=y-j,G=(a,b,u,v)=>{const k=g[(Math.imul(a,73856093)^Math.imul(b,19349663))&4095];return k[0]*u+k[1]*v},u=q(X),v=q(Y);
    return 1.4*mix(mix(G(i,j,X,Y),G(i+1,j,X-1,Y),u),mix(G(i,j+1,X,Y-1),G(i+1,j+1,X-1,Y-1),u),v)}})();
// five shrines, each keeping a great lantern and the spell written on it, and the crown of the hill where the Snuffer waits
// the path runs side-on to the setting sun
const LA=Math.atan2(SUN[0],-SUN[2])-1.80,LF=[sin(LA),0,-cos(LA)],LR=[cos(LA),0,sin(LA)],LC=[0,0,-18],SU=[-13,13];
const laneD=(x,z)=>[x*LR[0]+(z+18)*LR[2],x*LF[0]+(z+18)*LF[2]],laneXZ=(u,d)=>({x:LR[0]*u+LF[0]*d,z:-18+LR[2]*u+LF[2]*d}),laneH=u=>4+ss(36,70,abs(u))*(1.25*sin(u*.085+.6)+.55*sin(u*.21+1.3));
const SHRINES=SU.map(u=>laneXZ(u,-13)),CROWN=laneXZ(16,54),START=laneXZ(0,-14);
const ROADS=[[laneXZ(0,-80),laneXZ(0,-60)]];
const segD=(x,z,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);return hypot(x-a.x-dx*t,z-a.z-dz*t)};
function roadAt(x,z){const wx=x+P2(x*.05,z*.05)*7,wz=z+P2(x*.05+9,z*.05)*7;let d=99;for(const[a,b]of ROADS)d=min(d,segD(wx,wz,a,b));let v=ss(2.6,1.2,d);const[u_,d_]=laneD(x,z);v=max(v,max(ss(25,22,max(abs(u_),abs(d_-17)*1.0)+.8*sin(u_*.5)+.7*cos(d_*.6)),ss(4.6,2.8,abs(u_+1.1*sin(d_*.17)))*ss(0,-3,d_)));return max(v,ss(21,17,hypot(x-CROWN.x,z-CROWN.z)))}
function landAt(x,z){
  const r=hypot(x,z+18);let h=P2(x*.018,z*.018)*7+P2(x*.045+4,z*.045)*2.4+P2(x*.12,z*.12)*.55;
  h+=10*exp(-((x-CROWN.x)**2+(z-CROWN.z)**2)/900);
  h=mix(h,P2(x*.016,z*.016)*4,ss(3.4,1.2,99-roadAt(x,z)*97)*.5);
  const flat=(c,R,H)=>{const d=hypot(x-c.x,z-c.z);h=mix(h,H,ss(R*1.9,R*.8,d))};
  SHRINES.forEach((s,i)=>flat(s,5,4));flat(CROWN,26,10.5);
  const rim0=ss(84,116,r),north=ss(.15,.75,-(z+18)/r),rim=rim0*(1-north);h=mix(h,15.6+P2(x*.05,z*.05)*1.8,ss(82,100,r)*north);h+=rim*(20+16*(1-abs(P2(x*.03,z*.03))*2)+7*P2(x*.09,z*.09));const[u_,d_]=laneD(x,z);return mix(h,laneH(u_),(d_>0?ss(66,46,d_):ss(60,48,-d_))*ss(108,94,abs(u_)))}
const HM=new Float32Array(HN*HN);for(let j=0,i=0;j<HN;j++)for(let k=0;k<HN;k++,i++)HM[i]=landAt(k*HS-WS/2,j*HS-WS/2);
function ground0(x,z){const u=clamp((x+WS/2)/HS,0,HN-1.001),v=clamp((z+WS/2)/HS,0,HN-1.001),i=floor(u),j=floor(v),a=j*HN+i;return mix(mix(HM[a],HM[a+1],u-i),mix(HM[a+HN],HM[a+HN+1],u-i),v-j)}
// the board stands proud of the hill
const TOP=11.10,onBoard=(x,z)=>{const a=x-CROWN.x,b=z-CROWN.z;return abs(a*.3814-b*.9244)<12.14&&abs(a*.9244+b*.3814)<7.55};
const ground=ground0;
const slopeN=(x,z)=>norm([ground0(x-.7,z)-ground0(x+.7,z),1.4,ground0(x,z-.7)-ground0(x,z+.7)]);
function buildGround(){
  const n=CN+1,step=WS/CH,all=[];
  for(let cz=0;cz<CH;cz++)for(let cx=0;cx<CH;cx++){const V=new Float32Array(n*n*12);let o=0,lo=99,hi=-99;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=-WS/2+(cx+i/CN)*step,z=-WS/2+(cz+j/CN)*step,h=ground0(x,z),e=HS,N=norm([ground0(x-e,z)-ground0(x+e,z),2*e,ground0(x,z-e)-ground0(x,z+e)]);V.set([x,h,z,0,...N,0,1,1,1,0],o);o+=12;lo=min(lo,h);hi=max(hi,h)}
    all.push({v:V,c:[-WS/2+(cx+.5)*step,(lo+hi)/2,-WS/2+(cz+.5)*step],r:hypot(step/2,step/2,(hi-lo)/2)})}
  const idx=s=>{const I=[];for(let j=0;j<CN;j+=s)for(let i=0;i<CN;i+=s){const a=j*n+i;I.push(a,a+n*s,a+s,a+s,a+n*s,a+n*s+s)}return new Uint16Array(I)};return{all,hi:idx(1),lo:idx(3)}}
// the land as a picture for the graphics chip: height in two bytes, then road, then how lush
function landMap(N=512){
  const m=new Uint8Array(N*N*4);for(let j=0,i=0;j<N;j++)for(let k=0;k<N;k++,i+=4){const x=(k+.5)/N*WS-WS/2,z=(j+.5)/N*WS-WS/2,h=round(clamp((ground0(x,z)+20)/80,0,1)*65535),s=slopeN(x,z)[1];m[i]=h>>8;m[i+1]=h&255;m[i+2]=255*max(roadAt(x,z),ss(.86,.72,s));m[i+3]=255*clamp(.62+P2(x*.06,z*.06)*.9,0,1)}
  const mips=[m];for(let s=N;s>1;s>>=1){const a=mips.at(-1),h=s>>1,b=new Uint8Array(h*h*4);for(let y=0;y<h;y++)for(let x=0;x<h;x++)for(let c=0;c<4;c++)b[(y*h+x)*4+c]=(a[(2*y*s+2*x)*4+c]+a[(2*y*s+2*x+1)*4+c]+a[((2*y+1)*s+2*x)*4+c]+a[((2*y+1)*s+2*x+1)*4+c]+2)>>2;mips.push(b)}return mips}
