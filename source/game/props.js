/* ---------- scanned models ---------- */

// scanned things, made ready for the same pipe as everything drawn by hand: kind 12 reads its own photograph
for(const k in ASSETS.props){const o=ASSETS.props[k],p=b64(o.p,Int16Array),q=b64(o.q,Int8Array),u=b64(o.u,Uint16Array),l=b64(o.l,Uint8Array),v=new Float32Array(o.n*12);
  for(let i=0;i<o.n;i++)v.set([p[i*3]/32767,p[i*3+1]/32767,p[i*3+2]/32767,0,q[i*3]/127,q[i*3+1]/127,q[i*3+2]/127,l[i]==255?13:12,u[i*2]/65535,u[i*2+1]/65535,l[i],0],i*12);const ix=b64(o.i,Uint16Array);M[k]={v,i:ix,n:ix.length,sz:o.sz};for(const f of['p','q','u','l','i'])delete o[f]}
