/* Deda Alanera DCR: piega + attacco integrati in carbonio.
   Origine sul morsetto del cannotto; attacco 110 mm a -8°, piega 40 cm c-c, reach 78 mm, drop 123 mm. */
(function(){
  const S8 = Math.sin(8*Math.PI/180), C8 = Math.cos(8*Math.PI/180), T8 = S8/C8;
  const smooth = (a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };

  // spessore NACA (metà), normalizzato a 1 al 30% della corda
  const naca = a => 5*(0.2969*Math.sqrt(a)-0.126*a-0.3516*a*a+0.2843*a*a*a-0.1036*a*a*a*a)/0.5;

  /* Sezione della piega: profilo alare (dorso piatto, bordo d'uscita vivo verso il ciclista) che sfuma in tubo tondo.
     Ritorna [X avanti, Y su] per l'angolo psi (0 = bordo d'attacco, pi = bordo d'uscita). */
  function section(psi, c, h, r, q){
    const a=(1-Math.cos(psi))/2, up=Math.sin(psi)>=0, yt=Math.max(0, naca(Math.max(a,1e-6)))*h/2;
    let Y; if(a<0.3) Y = up? yt : -yt; else Y = up? h/2 : h/2-2*yt;
    if(a<0.3 && up) Y = Math.max(Y, -h/2);
    const Xa = c*(0.45-a);
    return [Xa*(1-q)+r*Math.cos(psi)*q, Y*(1-q)+r*Math.sin(psi)*q];
  }

  // superficie estrusa lungo la curva con sezione variabile; prof(i,s,l) -> fn(psi)->[X,Y]
  function sweep(curve, n, M, prof){
    const L=curve.getLength(), pos=[], idx=[], frames=[];
    let N=new THREE.Vector3(0,1,0);
    for(let i=0;i<=n;i++){
      const u=i/n, p=curve.getPointAt(u), T=curve.getTangentAt(u).normalize();
      N=N.clone().addScaledVector(T,-N.dot(T)).normalize();
      const F=new THREE.Vector3().crossVectors(N,T).normalize();
      frames.push({p,T,N,F}); const f=prof(u*L, p);
      for(let k=0;k<M;k++){ const [X,Y]=f(k/M*Math.PI*2); pos.push(p.x+F.x*X+N.x*Y, p.y+F.y*X+N.y*Y, p.z+F.z*X+N.z*Y); }
    }
    for(let i=0;i<n;i++) for(let k=0;k<M;k++){ const a=i*M+k, b=i*M+(k+1)%M, c=a+M, d=b+M; idx.push(a,b,c, b,d,c); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx);
    return {geo:g, frames, L};
  }
  function mirrorZ(geo){
    const g=geo.clone(); g.scale(1,1,-1); const ix=g.index.array;
    for(let i=0;i<ix.length;i+=3){ const t=ix[i+1]; ix[i+1]=ix[i+2]; ix[i+2]=t; }
    g.index.needsUpdate=true; return g;
  }

  CUSTOM['manubri/deda-alanera-dcr'] = { build(type, s){
    const g=new THREE.Group(), m=mats(), B=colorMat({metalness:.25, roughness:.32});
    const w=(s&&s.w)||.20, x0=.11;                      // attacco 110 mm
    const cTE=.052*0.55, xTE=x0-cTE;                    // bordo d'uscita della piega al centro
    const yTop0 = -xTE*T8 + .016;                       // dorso dell'attacco = dorso della piega
    const h0=.014, y0=yTop0-h0/2, r=.0119;

    /* ---- piega (metà destra, poi specchiata) ---- */
    const pts=[], zs=.155;
    for(let k=0;k<=8;k++){ const z=zs*k/8, t=z/zs; pts.push(V(x0+.013*t*t, y0-.002*t*t, z)); }
    [[.022,-.0045,.177],[.036,-.009,.192],[.051,-.015,w],[.068,-.028,w+.0005],[.078,-.051,w+.001],[.073,-.076,w+.002],
     [.061,-.094,w+.003],[.03,-.109,w+.004],[-.005,-.124,w+.005]].forEach(([x,y,z])=>pts.push(V(x0+x,y0+y,z)));
    const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal');
    let lsh=0; { const L=cv.getLength(); for(let i=0;i<=400;i++){ if(cv.getPointAt(i/400).z>=zs){ lsh=i/400*L; break; } } }
    const bar=sweep(cv, 160, 40, (l,p)=>{
      const tz=Math.min(1,p.z/zs), q=smooth(lsh-.015, lsh+.04, l);
      const c=.052-.020*Math.pow(tz,1.5), h=h0+.001*tz;
      return psi=>section(psi, c, h, r, q);
    });
    bar.geo.computeVertexNormals();
    const L=new THREE.Mesh(bar.geo,B), R=new THREE.Mesh(mirrorZ(bar.geo),B); R.geometry.computeVertexNormals();
    g.add(L, R);

    // estremità aperte delle curve
    const end=bar.frames[bar.frames.length-1], ri=.0092;
    [1,-1].forEach(sd=>{
      const P=V(end.p.x,end.p.y,sd*end.p.z), T=V(end.T.x,end.T.y,sd*end.T.z), Q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),T);
      const ring=new THREE.Mesh(new THREE.RingGeometry(ri,r*1.01,40), B); ring.position.copy(P); ring.quaternion.copy(Q); g.add(ring);
      const cap=new THREE.Mesh(new THREE.CircleGeometry(ri,24), m.dark); cap.quaternion.copy(Q); cap.position.copy(P).addScaledVector(T,-.003); g.add(cap);
    });

    /* ---- attacco: prisma piatto con raccordi R35 verso la piega (dorso più largo, ventre stretto) ---- */
    const xs=.012, xe=x0+.006, RF=.035, NS=48, MS=36;
    const spos=[], sidx=[];
    for(let i=0;i<=NS;i++){
      const x=xs+(xe-xs)*i/NS, ax=-x*T8;
      const top = (ax+.016)*(1-smooth(xTE-.006,xTE+.004,x)) + (yTop0-.0004)*smooth(xTE-.006,xTE+.004,x);
      const bot = (ax-.016)*(1-smooth(xTE-.03,x0,x)) + (y0-.0062)*smooth(xTE-.03,x0,x);
      const d=Math.min(RF, Math.max(0, x-(xTE+.004-RF)));
      const taper=.0185+.0015*Math.min(1,x/(xTE-RF));     // leggermente più stretto verso il cannotto
      const hwT=taper+RF-Math.sqrt(RF*RF-d*d), hwB=taper+.006*d/RF;
      const mid=(top+bot)/2, hh=(top-bot)/2;
      for(let k=0;k<MS;k++){ const th=k/MS*Math.PI*2, cs=Math.cos(th), sn=Math.sin(th);
        const Yn=Math.sign(sn)*Math.pow(Math.abs(sn),1/4), Zn=Math.sign(cs)*Math.pow(Math.abs(cs),1/4);
        const t=(Yn+1)/2, hw=hwB+(hwT-hwB)*Math.pow(t,1.6);
        spos.push(x, mid+Yn*hh, Zn*hw); }
    }
    for(let i=0;i<NS;i++) for(let k=0;k<MS;k++){ const a=i*MS+k, b=i*MS+(k+1)%MS, c=a+MS, d=b+MS; sidx.push(a,c,b, b,c,d); }
    const sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.Float32BufferAttribute(spos,3)); sg.setIndex(sidx); sg.computeVertexNormals();
    g.add(new THREE.Mesh(sg,B));

    /* ---- morsetto sul cannotto: blocco squadrato alto 45 mm con tappo di serraggio ---- */
    const bw=.042, bd=.041, rr=.008, sh=new THREE.Shape();
    sh.moveTo(-bw/2+rr,-bd/2); sh.lineTo(bw/2-rr,-bd/2); sh.quadraticCurveTo(bw/2,-bd/2,bw/2,-bd/2+rr); sh.lineTo(bw/2,bd/2-rr);
    sh.quadraticCurveTo(bw/2,bd/2,bw/2-rr,bd/2); sh.lineTo(-bw/2+rr,bd/2); sh.quadraticCurveTo(-bw/2,bd/2,-bw/2,bd/2-rr);
    sh.lineTo(-bw/2,-bd/2+rr); sh.quadraticCurveTo(-bw/2,-bd/2,-bw/2+rr,-bd/2);
    const bh=.045, bt=.0025, bg=new THREE.ExtrudeGeometry(sh,{depth:bh-2*bt,bevelEnabled:true,bevelThickness:bt,bevelSize:bt,bevelSegments:2,curveSegments:6});
    bg.rotateX(-Math.PI/2); bg.translate(0,-.025+bt,0);       // da y=-0.025 a y=+0.020
    g.add(new THREE.Mesh(bg,B));
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.004,32), m.metal); cap.position.set(0,.022,0); g.add(cap);
    const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0045,.0015,20), m.dark); bolt.position.set(0,.0245,0); g.add(bolt);
    // viti del morsetto sul retro
    [-.011,.011].forEach(z=>{ const b=new THREE.Mesh(new THREE.CylinderGeometry(.0035,.0035,.002,16), m.dark); b.rotation.z=Math.PI/2; b.position.set(-bw/2-.0024,-.013,z); g.add(b); });
    // passaggio cavi sotto la giunzione attacco-piega
    const px=xTE-.022, pb=(-px*T8-.016)*(1-smooth(xTE-.03,x0,px)) + (y0-.0062)*smooth(xTE-.03,x0,px);
    const port=new THREE.Mesh(new THREE.BoxGeometry(.022,.002,.014), m.dark); port.position.set(px, pb+.0007, 0); port.rotation.z=-4*Math.PI/180; g.add(port);
    return g;
  }};
})();
