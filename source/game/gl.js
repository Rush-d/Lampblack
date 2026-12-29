/* =====================================================================
   THE ENGINE. WebGL2 by hand: one small shadow for the two fighters, one picture, a little glow, done.
   ===================================================================== */
const Lean={async make(cv,wax){
  const g=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance',desynchronized:false});if(!g)throw Error('no webgl2');
  const HF=g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float');const B={cv,g,name:'webgl2',iw:2,ih:2,thrift:0,tris:0,calls:0};
  const FMT=g.getExtension('EXT_color_buffer_float')?[g.R11F_G11F_B10F,g.RGB,g.UNSIGNED_INT_10F_11F_11F_REV]:HF?[g.RGBA16F,g.RGBA,g.HALF_FLOAT]:[g.RGBA8,g.RGBA,g.UNSIGNED_BYTE];
  /* programs, all asked for at once and then waited for */
  const PC=g.getExtension('KHR_parallel_shader_compile'),pr={},sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o};
  for(const k in GL_){const p=g.createProgram(),v=sh(g.VERTEX_SHADER,GL_[k].v),f=sh(g.FRAGMENT_SHADER,GL_[k].f);g.attachShader(p,v);g.attachShader(p,f);g.linkProgram(p);pr[k]={p,v,f}}
  const UNITS={tN:0,tC:1,tI:2,tS:3,tA:4,tM:5,tP:6,tR:7,tX:8,tB:9};let done=0;const names=Object.keys(pr);
  for(const k of names){const q=pr[k];if(PC)while(!g.getProgramParameter(q.p,PC.COMPLETION_STATUS_KHR))await new Promise(r=>setTimeout(r,8));if(!g.getProgramParameter(q.p,g.LINK_STATUS))throw Error(k+' '+(g.getShaderInfoLog(q.v)||'')+(g.getShaderInfoLog(q.f)||'')+g.getProgramInfoLog(q.p));g.useProgram(q.p);const b=g.getUniformBlockIndex(q.p,'F');if(b!=g.INVALID_INDEX)g.uniformBlockBinding(q.p,b,0);q.u={};const n=g.getProgramParameter(q.p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(q.p,i),m=a.name.replace('[0]',''),l=g.getUniformLocation(q.p,a.name);if(l){q.u[m]=l;if(m in UNITS)g.uniform1i(l,UNITS[m])}}wax(.1+.5*++done/names.length)}
  B.pr=pr;let cur=null;const use=k=>{const q=pr[k];if(cur!=q){g.useProgram(q.p);cur=q}return q.u};B.use=use;
  const ubo=g.createBuffer();g.bindBuffer(g.UNIFORM_BUFFER,ubo);g.bufferData(g.UNIFORM_BUFFER,UF.byteLength,g.DYNAMIC_DRAW);g.bindBufferBase(g.UNIFORM_BUFFER,0,ubo);
  /* pictures */
  const tex=(u,t=g.TEXTURE_2D)=>{const o=g.createTexture();g.activeTexture(g.TEXTURE0+u);g.bindTexture(t,o);return o},par=(t,mi,wr=g.REPEAT,mg=g.LINEAR)=>{g.texParameteri(t,g.TEXTURE_MIN_FILTER,mi);g.texParameteri(t,g.TEXTURE_MAG_FILTER,mg);g.texParameteri(t,g.TEXTURE_WRAP_S,wr);g.texParameteri(t,g.TEXTURE_WRAP_T,wr)},AN=g.getExtension('EXT_texture_filter_anisotropic'),MIP=g.LINEAR_MIPMAP_LINEAR;
  const nz=artNoise();tex(0);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,256,256,0,g.RGBA,g.UNSIGNED_BYTE,nz);g.generateMipmap(g.TEXTURE_2D);par(g.TEXTURE_2D,MIP);
  tex(1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,256,256,0,g.RGBA,g.UNSIGNED_BYTE,artCaus());g.generateMipmap(g.TEXTURE_2D);par(g.TEXTURE_2D,MIP);
  const can=(u,c,wr=g.CLAMP_TO_EDGE,f=g.R8,e=g.RED)=>{tex(u);g.texImage2D(g.TEXTURE_2D,0,f,e,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);par(g.TEXTURE_2D,MIP,wr);if(AN)g.texParameterf(g.TEXTURE_2D,AN.TEXTURE_MAX_ANISOTROPY_EXT,4)};
  can(2,artInlay());can(6,artBits(nz),g.CLAMP_TO_EDGE,g.RG8,g.RG);can(7,artCircles());wax(.7);
  const strip=async(u,b64)=>{const s=atob(b64),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);const im=await createImageBitmap(new Blob([b],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});tex(u,g.TEXTURE_2D_ARRAY);const S=im.width,n=im.height/S;g.texStorage3D(g.TEXTURE_2D_ARRAY,Math.log2(S)+1,g.RGBA8,S,S,n);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,0,S,S,n,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D_ARRAY);par(g.TEXTURE_2D_ARRAY,MIP,g.CLAMP_TO_EDGE);if(AN)g.texParameterf(g.TEXTURE_2D_ARRAY,AN.TEXTURE_MAX_ANISOTROPY_EXT,4);im.close?.()};
  await strip(4,ART.col);await strip(5,ART.nrm);wax(.9);
  /* shadow */
  const SM=LOW?768:1024,sT=tex(3);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT16,SM,SM,0,g.DEPTH_COMPONENT,g.UNSIGNED_SHORT,null);par(g.TEXTURE_2D,g.LINEAR,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);const sF=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,sF);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,sT,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
  /* where the picture is made */
  let ms=null,mc=null,md_=null,rF=null,rT=null,bl=[];const maxS=min(4,g.getInternalformatParameter(g.RENDERBUFFER,FMT[0],g.SAMPLES)?.[0]||0);
  B.target=(w,h)=>{for(const o of[ms,rF,...bl.map(b=>b.f)])if(o)g.deleteFramebuffer(o);for(const o of[mc,md_])if(o)g.deleteRenderbuffer(o);for(const o of[rT,...bl.map(b=>b.t)])if(o)g.deleteTexture(o);
    const S=B.thrift>1?0:B.thrift?min(2,maxS):maxS;const T2=(w,h)=>{const t=tex(8);g.texStorage2D(g.TEXTURE_2D,1,FMT[0],w,h);par(g.TEXTURE_2D,g.LINEAR,g.CLAMP_TO_EDGE);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f,w,h}};
    const r=T2(w,h);rT=r.t;rF=r.f;ms=g.createFramebuffer();mc=g.createRenderbuffer();md_=g.createRenderbuffer();g.bindFramebuffer(g.FRAMEBUFFER,ms);g.bindRenderbuffer(g.RENDERBUFFER,mc);g.renderbufferStorageMultisample(g.RENDERBUFFER,S,FMT[0],w,h);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,mc);g.bindRenderbuffer(g.RENDERBUFFER,md_);g.renderbufferStorageMultisample(g.RENDERBUFFER,S,g.DEPTH_COMPONENT24,w,h);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,md_);
    bl=[];let a=w,b=h;for(let i=0;i<5;i++){a=max(2,a>>(i?1:2));b=max(2,b>>(i?1:2));bl.push(T2(a,b))}B.S=S};
  /* corners */
  const vao=(buf,list,ib)=>{const v=g.createVertexArray();g.bindVertexArray(v);for(const[l,n,t,nm,st,of,div,int]of list){g.bindBuffer(g.ARRAY_BUFFER,buf[l]??buf[0]);const loc=l;g.enableVertexAttribArray(loc);int?g.vertexAttribIPointer(loc,n,t,st,of):g.vertexAttribPointer(loc,n,t,nm,st,of);if(div)g.vertexAttribDivisor(loc,div)}if(ib)g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bindVertexArray(null);return v};
  const vb=(d,u=g.STATIC_DRAW)=>{const b=g.createBuffer();g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,d,u);return b},ib=(d)=>{const b=g.createBuffer();g.bindVertexArray(null);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,b);g.bufferData(g.ELEMENT_ARRAY_BUFFER,d,g.STATIC_DRAW);return b};
  const F=g.FLOAT,I8=g.BYTE,U8=g.UNSIGNED_BYTE;
  const bv=vb(PACK.v),bi=ib(PACK.i),BV=vao([bv],[[0,4,g.SHORT,true,24,0],[1,3,I8,true,24,8],[2,2,g.UNSIGNED_SHORT,true,24,12],[3,4,U8,false,24,16,0,1],[4,4,U8,true,24,20]],bi);
  const H_=HALL.mesh(),hv=vb(H_.v),hi=ib(H_.i),HV=vao([hv],[[0,3,F,false,24,0],[1,4,I8,true,24,12],[2,4,U8,true,24,16],[3,4,U8,true,24,20]],hi);B.hallN=H_.n;B.V=H_.v.length/24;
  const pv=vb(GEAR.v),pi=ib(GEAR.i),PV=vao([pv],[[0,3,F,false,20,0],[1,4,I8,true,20,12],[2,4,U8,true,20,16]],pi);
  const fv=vb(HALL.fish.v),fi=ib(HALL.fish.i),fb=vb(HALL.shoal),FV=vao([fv,fv,fb,fb],[[0,3,F,false,20,0],[1,4,I8,true,20,12],[2,4,F,false,32,0,1],[3,4,F,false,32,16,1]],fi);{g.bindVertexArray(FV);g.bindBuffer(g.ARRAY_BUFFER,fv);g.vertexAttribPointer(0,3,F,false,20,0);g.vertexAttribPointer(1,4,I8,true,20,12);g.bindVertexArray(null)}
  {g.bindVertexArray(FV);g.bindBuffer(g.ARRAY_BUFFER,fv);g.vertexAttribPointer(1,4,I8,true,20,12)}
  const cl=[0,1,2,3].map(()=>{const b=vb(CLV*32,g.DYNAMIC_DRAW);return{b,v:vao([b],[[0,3,F,false,32,0],[1,3,F,false,32,12],[2,2,F,false,32,24]],B.cli||(B.cli=ib(CLI)))}});
  /* a pack of floats, filled again each frame */
  const dyn=(floats,n,cols)=>{const b=vb(floats*4,g.DYNAMIC_DRAW);return{b,v:vao([b],Array.from({length:cols},(_,i)=>[i,4,F,false,n*4,i*16,n>0&&cols*4==n&&dyn.inst?1:0]))}};dyn.inst=1;
  const D={bits:dyn(NBIT*16,16,4),circle:dyn(16*20,20,5),flash:dyn(40*12,12,3)};dyn.inst=0;D.ribbon=dyn(RBV*12,12,3);const rbi=ib(RBI);g.bindVertexArray(D.ribbon.v);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,rbi);g.bindVertexArray(null);
  {const w=32,h=14,V=[],Q=[];for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){V.push(i/w,j/h);if(i<w&&j<h){const a=j*(w+1)+i;Q.push(a,a+1,a+w+1,a+1,a+w+2,a+w+1)}}D.shape={v:vao([vb(new Float32Array(V))],[[0,2,F,false,8,0]],ib(new Uint16Array(Q))),n:Q.length}}
  const E_=g.createVertexArray();
  const put=(d,a,n)=>{g.bindBuffer(g.ARRAY_BUFFER,d.b);g.bufferSubData(g.ARRAY_BUFFER,0,a,0,n)};
  const el=(n,t,o)=>{g.drawElements(g.TRIANGLES,n,t,o);B.tris+=n/3;B.calls++};
  const people=(sh)=>{for(const f of CAST){if(!f.vis)continue;if(f.parts.length){const u=use(sh?'bodyS':'body');g.uniform4fv(u.uB,f.pal);if(!sh){g.uniform4fv(u.uFx,f.fx);g.uniform4fv(u.uRim,f.rim)}g.bindVertexArray(BV);for(const p of f.parts){if(sh&&p.ns)continue;if(!sh){g.uniform4fv(u.uT,p.t);g.uniform4fv(u.uT2,p.t2)}el(p.n,g.UNSIGNED_SHORT,p.o)}}
      if(f.cloths.length){const c=use(sh?'clothS':'cloth');if(!sh){g.uniform4fv(c.uFx,f.fx);g.uniform4fv(c.uRim,f.rim)}for(const k of f.cloths){if(!sh){g.uniform4fv(c.uT,k.t);g.uniform4fv(c.uT2,k.t2)}g.bindVertexArray(cl[k.slot].v);el(k.n,g.UNSIGNED_SHORT,0)}}
      if(f.gear.length){const c=use(sh?'propS':'prop');if(!sh){g.uniform4fv(c.uFx,f.fx);g.uniform4fv(c.uRim,f.rim);g.uniform4fv(c.uT,f.dye);g.uniform4fv(c.uT2,f.trim)}g.bindVertexArray(PV);for(const k of f.gear){g.uniformMatrix4fv(c.uM,false,k.m);el(k.n,g.UNSIGNED_SHORT,k.o)}}}};
  B.frame=()=>{B.tris=B.calls=0;cur=null;g.bindBuffer(g.UNIFORM_BUFFER,ubo);g.bufferSubData(g.UNIFORM_BUFFER,0,UF);
    for(const f of CAST)for(const k of f.cloths)if(f.vis){g.bindBuffer(g.ARRAY_BUFFER,cl[k.slot].b);g.bufferSubData(g.ARRAY_BUFFER,0,k.v,0,k.nv*8)}
    if(sNew){if(sNew>=NBIT)put(D.bits,bitA,NBIT*16);else{const a=(sHead-sNew+NBIT)%NBIT,n1=min(sNew,NBIT-a);g.bindBuffer(g.ARRAY_BUFFER,D.bits.b);g.bufferSubData(g.ARRAY_BUFFER,a*64,bitA,a*16,n1*16);if(n1<sNew)g.bufferSubData(g.ARRAY_BUFFER,0,bitA,0,(sNew-n1)*16)}sNew=0}
    if(ciN)put(D.circle,ciA,ciN*20);if(flN)put(D.flash,flA,flN*12);if(rbN)put(D.ribbon,rbA,rbN*12);
    /* the shadow of two people */
    g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,sF);g.viewport(0,0,SM,SM);g.enable(g.DEPTH_TEST);g.depthMask(true);g.depthFunc(g.LEQUAL);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.5,2);people(true);g.disable(g.POLYGON_OFFSET_FILL);g.bindTexture(g.TEXTURE_2D,sT);
    /* the picture */
    g.bindFramebuffer(g.FRAMEBUFFER,ms);g.viewport(0,0,B.iw,B.ih);g.clear(g.DEPTH_BUFFER_BIT);people(false);
    g.enable(g.CULL_FACE);use('still');g.bindVertexArray(HV);el(H_.n,g.UNSIGNED_INT,0);g.disable(g.CULL_FACE);
    if(B.thrift<2){use('swim');g.bindVertexArray(FV);g.drawElementsInstanced(g.TRIANGLES,HALL.fish.n,g.UNSIGNED_SHORT,0,HALL.shoal.length/8);B.tris+=HALL.fish.n/3*HALL.shoal.length/8;B.calls++}
    use('sky');g.bindVertexArray(E_);g.drawArrays(g.TRIANGLES,0,3);B.calls++;
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);
    if(ciN){use('circle');g.bindVertexArray(D.circle.v);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,ciN);B.tris+=ciN*2;B.calls++}
    if(SHAPES.length){const u=use('shape');g.bindVertexArray(D.shape.v);for(const s of SHAPES){g.uniform1i(u.uK,s.k);g.uniform4fv(u.p0,s.a);g.uniform4fv(u.p1,s.b);g.uniform4fv(u.p2,s.d);g.uniform4fv(u.uC,s.c);el(D.shape.n,g.UNSIGNED_SHORT,0)}}
    if(rbI){use('ribbon');g.bindVertexArray(D.ribbon.v);el(rbI,g.UNSIGNED_SHORT,0)}
    use('bits');g.bindVertexArray(D.bits.v);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,NBIT);B.calls++;
    if(flN){use('flash');g.bindVertexArray(D.flash.v);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,flN);B.tris+=flN*2;B.calls++}
    g.disable(g.BLEND);g.disable(g.DEPTH_TEST);
    g.bindFramebuffer(g.READ_FRAMEBUFFER,ms);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,rF);g.blitFramebuffer(0,0,B.iw,B.ih,0,0,B.iw,B.ih,g.COLOR_BUFFER_BIT,g.NEAREST);g.invalidateFramebuffer(g.READ_FRAMEBUFFER,[g.COLOR_ATTACHMENT0,g.DEPTH_ATTACHMENT]);
    /* the glow, from very small pictures */
    g.bindVertexArray(E_);g.activeTexture(g.TEXTURE8);let src=rT,sw=B.iw,sh_=B.ih;const u=use('down');for(let i=0;i<5;i++){const b=bl[i];g.bindFramebuffer(g.FRAMEBUFFER,b.f);g.viewport(0,0,b.w,b.h);g.bindTexture(g.TEXTURE_2D,src);g.uniform4f(u.uP,(i?.5:1)/sw,(i?.5:1)/sh_,i?0:1,0);g.drawArrays(g.TRIANGLES,0,3);src=b.t;sw=b.w;sh_=b.h}
    const q=use('upb');g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);for(let i=4;i>0;i--){const a=bl[i],b=bl[i-1];g.bindFramebuffer(g.FRAMEBUFFER,b.f);g.viewport(0,0,b.w,b.h);g.bindTexture(g.TEXTURE_2D,a.t);g.uniform4f(q.uP,1/a.w,1/a.h,.80,0);g.drawArrays(g.TRIANGLES,0,3)}g.disable(g.BLEND);
    g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,cv.width,cv.height);g.bindTexture(g.TEXTURE_2D,rT);g.activeTexture(g.TEXTURE9);g.bindTexture(g.TEXTURE_2D,bl[0].t);use('last');g.drawArrays(g.TRIANGLES,0,3);g.bindVertexArray(null)};
  B.sync=async()=>{g.finish()};B.kill=()=>{B.dead=1;g.getExtension('WEBGL_lose_context')?.loseContext()};wax(1);return B}};
