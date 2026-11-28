/* Brooks B17: sellino in cuoio 275 x 175 mm, guscio sottile (5 mm) a cupola con bordo che si arrotola verso il basso,
   piastra posteriore (cantle) in acciaio, quattro rivetti grandi e due piccoli sul retro, tre sul naso, tre fori di allacciatura.
   Origine = centro del morsetto dei binari, naso verso +X. */
CUSTOM['sellini/brooks-b17'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:0, roughness:.42});
    const L = .275, xr = -L/2;
    const sm = (a,b,t)=>{ const u = Math.min(1, Math.max(0, (t-a)/(b-a))); return u*u*(3-2*u); };

    // semilarghezza in pianta [distanza dal retro, semilarghezza]: retro a ellisse piena, vita concava, naso stretto a punta tonda
    const HW = [[0,0],[.0005,.0163],[.0012,.0237],[.0022,.0300],[.0035,.0345],[.0050,.0378],[.0070,.0431],[.0095,.0492],
      [.0125,.0556],[.0160,.0619],[.0200,.0676],[.0250,.0730],[.0300,.0772],[.0360,.0811],[.0420,.0843],[.0480,.0863],
      [.0540,.0874],[.0600,.0874],[.0660,.0861],[.0720,.0838],[.0780,.0806],[.0840,.0768],[.0900,.0726],[.0960,.0676],
      [.1020,.0621],[.1080,.0563],[.1140,.0505],[.1200,.0452],[.1260,.0405],[.1320,.0366],[.1380,.0334],[.1440,.0300],
      [.1500,.0278],[.1560,.0261],[.1620,.0248],[.1680,.0237],[.1740,.0228],[.1800,.0220],[.1860,.0213],[.1920,.0206],
      [.1980,.0200],[.2040,.0196],[.2120,.0192],[.2200,.0189],[.2280,.0185],[.2360,.0180],[.2440,.0181],[.2500,.0184],
      [.2550,.0184],[.2590,.0179],[.2630,.0167],[.2660,.0153],[.2690,.0131],[.2715,.0104],[.2733,.0075],[.2745,.0041],[.2750,0]];

    // contorno chiuso ricampionato a passo costante (lato destro dal retro al naso, poi il sinistro)
    const poly = HW.map(([t,w])=>[xr+t, w]).concat(HW.slice(1,-1).reverse().map(([t,w])=>[xr+t, -w]));
    const seg = [0]; for(let i=1;i<=poly.length;i++){ const a=poly[i-1], b=poly[i%poly.length]; seg.push(seg[i-1]+Math.hypot(b[0]-a[0], b[1]-a[1])); }
    const per = seg[seg.length-1], NS = 180, O = [];
    for(let k=0, i=0; k<NS; k++){
      const d = k/NS*per; while(seg[i+1] < d) i++;
      const a = poly[i], b = poly[(i+1)%poly.length], u = (d-seg[i])/(seg[i+1]-seg[i]);
      O.push([a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u]);
    }
    const N = O.map((p,k)=>{ const a=O[(k+NS-1)%NS], b=O[(k+1)%NS]; let nx=b[1]-a[1], nz=-(b[0]-a[0]); const l=Math.hypot(nx,nz);
      nx/=l; nz/=l; if(nx*(p[0]+.03)+nz*p[1] < 0){ nx=-nx; nz=-nz; } return [nx,nz]; });

    // quota lungo l'asse: amaca marcata a metà, naso appena più basso; bombatura trasversale più forte dietro
    const hc = x=>{ const t=x-xr; return .039 - .007*Math.exp(-(((x-.005)/.055)**2)) - .002*sm(.16,.27,t) - .0015*sm(.258,.275,t); };
    const crown = x=> .013 - .008*sm(.08,.18,x-xr);
    const roll = x=> .013 - .005*sm(.14,.24,x-xr);           // raggio del bordo arrotolato
    const drop = x=> .036 - .022*sm(.08,.19,x-xr);           // gonna profonda dietro, stretta subito verso il naso
    const flare = x=> .003*(1-sm(.05,.13,x-xr));             // dietro la gonna si apre in fuori verso il basso
    const sag = x=> .010*(1-sm(.10,.17,x-xr));               // amaca al centro del retro, bordo rialzato attorno
    const pw = x=> 2+2*(1-sm(.10,.18,x-xr));                 // esponente della bombatura: piatta dietro, tonda sul naso
    const thick = x=> .005 - .0012*sm(.15,.26,x-xr);
    const sx0 = xr+.07, sx1 = L/2-.03;                         // asse interno su cui convergono gli anelli

    const K = 16, NR = 9, NK = 4, J = K+NR+NK;                // anelli: piano, arrotolatura, gonna
    const pos = [], spine = [];
    for(let k=0;k<NS;k++){
      const [ox,oz] = O[k], [nx,nz] = N[k], R = roll(ox);
      const sp = [Math.min(sx1, Math.max(sx0, ox)), 0]; spine.push(sp);
      // pendenza del bordo del piano, per raccordare l'arrotolatura senza spigolo
      const dist = Math.max(.01, Math.hypot(ox-sp[0], oz-sp[1]) - R), sl = pw(sp[0])*crown(ox)/dist, th0 = Math.min(.7, Math.atan(sl));
      const ix = ox - nx*R*(1-Math.sin(th0)), iz = oz - nz*R*(1-Math.sin(th0));
      const ring = [];
      for(let j=0;j<=K;j++){ const r=j/K, x=sp[0]+(ix-sp[0])*r, z=sp[1]+(iz-sp[1])*r; const sg = sag(sp[0]);
        ring.push([x, hc(x)+.6*sg-crown(x)*r**pw(sp[0])-sg*(1-r*r)**2, z]); }
      const yI = ring[K][1], cxh = -R*Math.sin(th0), cy = yI - R*Math.cos(th0);
      for(let j=1;j<=NR;j++){ const th = th0+(Math.PI/2-th0)*j/NR, h = cxh + R*Math.sin(th);
        ring.push([ix+nx*h, cy+R*Math.cos(th), iz+nz*h]); }
      const yb = yI - drop(ox);
      for(let j=1;j<=NK;j++){ const u=j/NK, h = cxh + R + (flare(ox)-.0015)*u*u;  // in fondo rientra sul naso, si apre dietro
        ring.push([ix+nx*h, cy+(yb-cy)*u, iz+nz*h]); }
      ring.forEach(p=>pos.push(p));
    }
    const vid = (k,j)=> ((k+NS)%NS)*(J+1)+j;
    // verso delle facce: le facce del piano devono guardare in su (componente Y del prodotto vettoriale)
    const flip = (()=>{ const a=pos[vid(0,8)], b=pos[vid(1,8)], c=pos[vid(1,9)], u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
      return (u[2]*v[0]-u[0]*v[2]) < 0; })();
    const tri = [], add = (a,b,c)=> flip ? tri.push(a,c,b) : tri.push(a,b,c);
    const outer = new THREE.BufferGeometry();
    outer.setAttribute('position', new THREE.Float32BufferAttribute(pos.flat(), 3));
    for(let k=0;k<NS;k++) for(let j=0;j<J;j++){ const a=vid(k,j), b=vid(k+1,j), c=vid(k+1,j+1), d=vid(k,j+1); add(a,b,c); add(a,c,d); }
    outer.setIndex(tri.slice()); outer.computeVertexNormals();
    // le normali dell'asse centrale seguono solo il profilo longitudinale
    const nrm = outer.attributes.normal;
    for(let k=0;k<NS;k++){ const x=spine[k][0], dh=(hc(x+.001)-hc(x-.001))/.002, l=Math.hypot(dh,1); nrm.setXYZ(vid(k,0), -dh/l, 1/l, 0); }

    // guscio: superficie esterna, interna (spostata di 'thick' lungo la normale) e bordo inferiore
    const all = pos.map(p=>p.slice()), nOut = pos.length;
    for(let i=0;i<nOut;i++){ const t=thick(pos[i][0]); all.push([pos[i][0]-nrm.getX(i)*t, pos[i][1]-nrm.getY(i)*t, pos[i][2]-nrm.getZ(i)*t]); }
    for(let k=0;k<NS;k++) for(let j=0;j<J;j++){ const a=vid(k,j), b=vid(k+1,j), c=vid(k+1,j+1), d=vid(k,j+1);
      add(nOut+a,nOut+c,nOut+b); add(nOut+a,nOut+d,nOut+c); }
    for(let k=0;k<NS;k++){ const a=vid(k,J), b=vid(k+1,J); add(a,nOut+b,b); add(a,nOut+a,nOut+b); }
    const shell = new THREE.BufferGeometry();
    shell.setAttribute('position', new THREE.Float32BufferAttribute(all.flat(), 3)); shell.setIndex(tri); shell.computeVertexNormals();
    const sn = shell.attributes.normal;
    for(let i=0;i<nOut;i++) sn.setXYZ(i, nrm.getX(i), nrm.getY(i), nrm.getZ(i));
    g.add(new THREE.Mesh(shell, C));

    // punto della superficie esterna più vicino in pianta (solo piano e arrotolatura) con la sua normale
    const onTop = (x,z)=>{ let best=0, bd=1e9;
      for(let k=0;k<NS;k++) for(let j=0;j<=K+NR;j++){ const i=vid(k,j), p=pos[i], d=(p[0]-x)**2+(p[2]-z)**2; if(d<bd){ bd=d; best=i; } }
      return { p:V(...pos[best]), n:V(nrm.getX(best), nrm.getY(best), nrm.getZ(best)).normalize() }; };
    const up = V(0,1,0);
    const stud = (x,z,r,mat,h=.45)=>{ const {p,n}=onTop(x,z), rv=new THREE.Mesh(new THREE.SphereGeometry(r,16,8,0,Math.PI*2,0,Math.PI/2), mat);
      rv.scale.set(1,h,1); rv.quaternion.setFromUnitVectors(up,n); rv.position.copy(p); g.add(rv); };

    // sei rivetti grandi lungo l'arco posteriore e uno sul naso
    // per lato: grande sul retro, grande d'angolo e piccolo accanto, tutti vicini al bordo arrotolato
    [[.016,.0335,.0050],[.041,.0725,.0050],[.0655,.0805,.0036]].forEach(([t,z,r])=>[-1,1].forEach(sd=>stud(xr+t, sd*z, r, m.metal, .5)));
    stud(xr+.262, 0, .0042, m.metal, .5);
    // rivettini sui fianchi del naso, dove il cuoio è fissato alla piastra del naso
    [-1,1].forEach(sd=>stud(xr+.241, sd*.0172, .0024, m.metal, .5));
    // tre fori di allacciatura sull'asse
    const hole = new THREE.MeshStandardMaterial({name:'foro', color:0x0b0b0b, roughness:1});
    [.088,.127,.165].forEach(t=>{ const {p,n}=onTop(xr+t,0);
      const d = new THREE.Mesh(new THREE.CircleGeometry(.003,20), hole); d.quaternion.setFromUnitVectors(V(0,0,1),n);
      d.position.copy(p).addScaledVector(n,.0003); g.add(d); });

    // piastra posteriore in acciaio: segue l'arco dentro la gonna; al centro del retro resta in vista con due rivettini
    const yb0 = hc(xr)-crown(xr)-drop(xr);
    const rear = []; for(let k=0;k<NS;k++) if(O[k][0] < xr+.04 && Math.abs(O[k][1]) < .064) rear.push(k);
    rear.sort((a,b)=>O[a][1]-O[b][1]);
    const ribbon = (ks, off, j0, j1, mat)=>{
      const vs = [], ix = [];
      ks.forEach(k=>{ const [nx,nz]=N[k]; for(let j=j0;j<=j1;j++){ const p=pos[vid(k,j)]; vs.push(p[0]+nx*off, p[1]+(j===j1?-.0015:0), p[2]+nz*off); } });
      const w = j1-j0+1;
      for(let i=0;i<ks.length-1;i++) for(let j=0;j<w-1;j++){ const a=i*w+j, b=(i+1)*w+j; ix.push(a,b,b+1, a,b+1,a+1); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(vs,3)); gg.setIndex(ix); gg.computeVertexNormals();
      return new THREE.Mesh(gg, mat); };
    const steel = m.metal.clone(); steel.side = THREE.DoubleSide;
    g.add(ribbon(rear, -.0062, K+NR, J, steel));
    const front = rear.filter(k=>Math.abs(O[k][1]) < .031);
    g.add(ribbon(front, .0016, K+NR+1, J, steel));
    [-1,1].forEach(sd=>{ let k=front[0], bd=1; front.forEach(q=>{ const d=Math.abs(O[q][1]-sd*.026); if(d<bd){ bd=d; k=q; } });
      const [nx,nz]=N[k], p=pos[vid(k,K+NR+2)], r=new THREE.Mesh(new THREE.SphereGeometry(.0024,12,6,0,Math.PI*2,0,Math.PI/2), m.metal);
      r.scale.y=.55; r.quaternion.setFromUnitVectors(up, V(nx,0,nz)); r.position.set(p[0]+nx*.0018, p[1], p[2]+nz*.0018); g.add(r); });

    // binari tondi in acciaio (7 mm): dai fianchi della piastra posteriore scendono sotto il morsetto e risalgono al naso
    const yRear = yb0+.009;
    [-1,1].forEach(sd=>g.add(curve([V(.097,.021,sd*.006),V(.086,.017,sd*.008),V(.068,.004,sd*.013),V(.047,-.018,sd*.019),
      V(.022,-.0285,sd*.022),V(-.03,-.0295,sd*.0225),V(-.062,-.026,sd*.028),V(-.092,-.016,sd*.038),V(xr+.026,yRear-.005,sd*.045),
      V(xr+.016,yRear,sd*.047)],.0035,m.metal)));
    // ponte del naso sotto il cuoio, morsetto dei binari e vite di tensione con dado
    const np = new THREE.Mesh(new THREE.BoxGeometry(.020,.006,.018), m.metal); np.position.set(.112,.027,0); g.add(np);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(.012,.009,.024), m.metal); clip.position.set(.093,.020,0); g.add(clip);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.0028,.0028,.05,10), m.metal); bolt.rotation.z=Math.PI/2; bolt.position.set(.1,.0235,0); g.add(bolt);
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(.0048,.0048,.006,6), m.dark); nut.rotation.z=Math.PI/2; nut.position.set(.077,.0235,0); g.add(nut);
    return g;
  }
};
