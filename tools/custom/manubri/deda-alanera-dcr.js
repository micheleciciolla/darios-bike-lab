/* Deda Alanera DCR: piega + attacco integrati in carbonio.
   Origine sul morsetto del cannotto; attacco 110 mm quasi a filo dell'ala, piega 40 cm c-c, reach ~75 mm, drop ~135 mm. */
(function(){
  const smooth = (a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
  const clamp01 = x=>Math.min(1,Math.max(0,x));
  const smin = (a,b,k)=>{ const h=clamp01(.5+.5*(b-a)/k); return b+(a-b)*h-k*h*(1-h); };   // minimo raccordato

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

  // superficie estrusa lungo la curva con sezione variabile; prof(l,p) -> fn(psi)->[X,Y]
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
    const c0=.052, h0=.015, r=.0119;                    // ala 52 x 15 mm, curve tonde 23,8 mm
    const yTop=.004, y0=yTop-h0/2, xTE=x0-c0*0.55;      // dorso dell'ala al centro, bordo d'uscita

    /* ---- piega (metà destra, poi specchiata): ala spazzata in avanti, spalla larga e morbida, curva con tratto basso lungo ---- */
    const pts=[], zs=.165;
    for(let k=0;k<=12;k++){ const t=k/12; pts.push(V(x0+.018*Math.pow(t,1.6), y0+.005*smooth(.4,1,t), zs*t)); }
    { const P0=[.018,.005,zs], P1=[.018+.175*(w-zs),.005,w], P2=[.060,.000,w+.0005];     // spalla: Bézier tangente alle due rette
      for(let k=1;k<=6;k++){ const u=k/6, a=(1-u)*(1-u), b=2*u*(1-u), c=u*u;
        pts.push(V(x0+a*P0[0]+b*P1[0]+c*P2[0], y0+a*P0[1]+b*P1[1]+c*P2[1], a*P0[2]+b*P1[2]+c*P2[2])); } }
    [[.067,-.006,w+.0008],[.072,-.018,w+.001],[.075,-.034,w+.0015],[.073,-.050,w+.002],[.066,-.066,w+.0025],[.054,-.083,w+.003],
     [.038,-.099,w+.0035],[.021,-.112,w+.004],[.003,-.122,w+.0045],[-.015,-.128,w+.005]].forEach(([x,y,z])=>pts.push(V(x0+x,y0+y,z)));
    const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal');
    let lA=0; { const L=cv.getLength(); for(let i=0;i<=800;i++){ if(cv.getPointAt(i/800).z>=.145){ lA=i/800*L; break; } } }
    const bar=sweep(cv, 200, 40, (l,p)=>{
      const tz=Math.min(1,p.z/zs), q=smooth(lA, lA+.055, l);   // da ala piatta a tondo in ~55 mm di percorso
      const c=c0-.005*tz*tz, h=h0+.0005*tz, q2=1-smooth(lA+.05, lA+.12, l);
      const dX=(.45*c-r)*q*q2, dY=(h/2-r)*q*q2;            // bordo d'attacco e dorso continui nella spalla
      return psi=>{ const P=section(psi, c, h, r, q); P[0]+=dX; P[1]+=dY; return P; };
    });
    bar.geo.computeVertexNormals();
    const L=new THREE.Mesh(bar.geo,B), R=new THREE.Mesh(mirrorZ(bar.geo),B); R.geometry.computeVertexNormals();
    g.add(L, R);

    // estremità aperte delle curve: parete sottile
    const end=bar.frames[bar.frames.length-1], ri=.0105;
    [1,-1].forEach(sd=>{
      const P=V(end.p.x,end.p.y,sd*end.p.z), T=V(end.T.x,end.T.y,sd*end.T.z), Q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),T);
      const ring=new THREE.Mesh(new THREE.RingGeometry(ri,r*1.01,40), B); ring.position.copy(P); ring.quaternion.copy(Q); g.add(ring);
      const cap=new THREE.Mesh(new THREE.CircleGeometry(ri,24), m.dark); cap.quaternion.copy(Q); cap.position.copy(P).addScaledVector(T,-.004); g.add(cap);
    });

    /* ---- attacco: dorso quasi a filo dell'ala, fazzoletto triangolare pieno verso la piega, tappo smussato a 45° dietro ---- */
    const xr=-.022, xe=x0+.008, rr=.002, MS=64;
    const yC0=-.009, yBot=-.035;                        // spigolo basso dello smusso, ventre al morsetto (altezza 44 mm)
    const xG0=.03, hwG1=.076, th=.014;                  // fazzoletto: da 25 mm davanti al cannotto fino all'ala
    const xG1=x0+.018*Math.pow(hwG1/.165,1.6)-.55*(c0-.005*(hwG1/.165)**2);   // bordo d'uscita dell'ala a Z=hwG1
    const topY = x=>{ const lin=yTop+.005*clamp01((xTE-x)/(xTE-xr)) - .0004*smooth(xTE-.004,xTE+.004,x);
      return smin(lin, yC0+(x-xr), .003); };
    const botY = x=> yBot+(-.011-yBot)*clamp01((x-.015)/.09);
    const baseW = x=> .020-.002*clamp01((x-.02)/.05);
    const gussW = x=>{ const b=baseW(x);
      if(x<=xG1+.01) return b+(hwG1-b)*Math.pow(clamp01((x-xG0)/(xG1-xG0)),1.35);
      return hwG1-(hwG1-b)*smooth(xG1+.01, x0, x); };
    const xsS=[]; for(let i=0;i<=8;i++) xsS.push(xr+rr*(1-Math.cos(i/8*Math.PI/2)));
    for(let i=1;i<=64;i++) xsS.push(xr+rr+(xe-xr-rr)*i/64);
    const ring=x=>{
      const e = x-xr<rr ? rr-Math.sqrt(Math.max(0, rr*rr-(rr-(x-xr))**2)) : 0;   // spigolo R2 della faccia posteriore
      const b=baseW(x), G=gussW(x);
      const top=topY(x)-e, bot=botY(x)+e, mid=(top+bot)/2, hh=(top-bot)/2, out=[];
      for(let k=0;k<MS;k++){ const t=k/MS*Math.PI*2, cs=Math.cos(t), sn=Math.sin(t);
        const Yn=Math.sign(sn)*Math.pow(Math.abs(sn),1/5), Zn=Math.sign(cs)*Math.pow(Math.abs(cs),1/5);
        const Y=mid+Yn*hh, sg=smooth(top-th, top-th*.45, Y);
        out.push([Y, Zn*(b+(G-b)*sg-e)]); }
      return out;
    };
    const spos=[], sidx=[];
    xsS.forEach(x=>ring(x).forEach(([y,z])=>spos.push(x,y,z)));
    const NS=xsS.length-1;
    for(let i=0;i<NS;i++) for(let k=0;k<MS;k++){ const a=i*MS+k, b=i*MS+(k+1)%MS, c=a+MS, d=b+MS; sidx.push(a,c,b, b,c,d); }
    const sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.Float32BufferAttribute(spos,3)); sg.setIndex(sidx); sg.computeVertexNormals();
    g.add(new THREE.Mesh(sg,B));

    // faccia posteriore piatta con i due fori orizzontali delle viti, 14 mm uno sopra l'altro
    const holes=[-.015,-.029], hr=.003, rp=ring(xr), fs=new THREE.Shape();
    rp.forEach(([y,z],k)=> k? fs.lineTo(z,y) : fs.moveTo(z,y));
    holes.forEach(y=>{ const hp=new THREE.Path(); hp.absarc(0,y,hr,0,Math.PI*2,true); fs.holes.push(hp); });
    const fg=new THREE.ShapeGeometry(fs,24); fg.rotateY(-Math.PI/2); fg.translate(xr,0,0);
    g.add(new THREE.Mesh(fg,B));
    const D2=m.dark.clone(); D2.side=THREE.DoubleSide;
    holes.forEach(y=>{
      const bore=new THREE.Mesh(new THREE.CylinderGeometry(hr,hr,.010,24,1,true), D2); bore.rotation.z=Math.PI/2; bore.position.set(xr+.005,y,0); g.add(bore);
      const head=new THREE.Mesh(new THREE.CylinderGeometry(hr*.95,hr*.95,.001,6), m.dark); head.rotation.z=Math.PI/2; head.position.set(xr+.009,y,0); g.add(head);
    });

    // tappo superiore smussato: grande copertura tonda in rilievo sulla faccia a 45°
    const cxB=xr+(topY(xr+.03)-yC0)/2*.85, cyB=yC0+(cxB-xr), A45=Math.PI/4, nx=-Math.SQRT1_2, ny=Math.SQRT1_2;
    const boss=new THREE.Mesh(new THREE.CylinderGeometry(.0125,.0128,.003,40), B); boss.rotation.z=A45; boss.position.set(cxB+nx*.0012, cyB+ny*.0012, 0); g.add(boss);
    const disc=new THREE.Mesh(new THREE.CylinderGeometry(.0098,.0098,.001,40), m.metal); disc.rotation.z=A45; disc.position.set(cxB+nx*.0029, cyB+ny*.0029, 0); g.add(disc);
    const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.0035,.0035,.0012,6), m.dark); bolt.rotation.z=A45; bolt.position.set(cxB+nx*.0033, cyB+ny*.0033, 0); g.add(bolt);

    // giunzione del tappo (pezzo separato, ~35 mm): fuga sottile sui fianchi e sul dorso
    const xc=xr+.035, sw=.0006;
    [1,-1].forEach(sd=>{
      const z=sd*(baseW(xc)+sw*.3);
      const hz=new THREE.Mesh(new THREE.BoxGeometry(xc-xr-.002,.0008,sw), m.dark); hz.position.set((xr+.002+xc)/2, yC0-.0015, z); g.add(hz);
      const vt=new THREE.Mesh(new THREE.BoxGeometry(.0008,topY(xc)-yC0-.003,sw), m.dark); vt.position.set(xc, (topY(xc)+yC0-.003)/2+.0015-.0015, z); g.add(vt);
    });
    const tp=new THREE.Mesh(new THREE.BoxGeometry(.0008,sw,2*baseW(xc)-.006), m.dark); tp.position.set(xc, topY(xc)+sw*.3, 0); g.add(tp);

    // foro del cannotto sotto il morsetto
    const sb=new THREE.Mesh(new THREE.CircleGeometry(.0143,40), m.dark); sb.rotation.x=Math.PI/2; sb.position.set(0, yBot-.0003, 0); g.add(sb);

    // passaggio cavi sotto la giunzione attacco-piega
    const px=xTE-.02, pb=botY(px);
    const port=new THREE.Mesh(new THREE.BoxGeometry(.022,.002,.013), m.dark); port.position.set(px, pb+.0007, 0); port.rotation.z=Math.atan((-.011-yBot)/.09); g.add(port);
    return g;
  }};
})();
