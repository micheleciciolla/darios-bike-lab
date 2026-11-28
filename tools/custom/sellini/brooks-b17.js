/* Brooks B17: sellino in cuoio 275 x 175 mm, guscio sottile (5 mm) a cupola con bordo che si arrotola verso il basso,
   piastra posteriore (cantle) in acciaio, sei rivetti grandi sul bordo posteriore, uno sul naso, tre fori di allacciatura.
   Origine = centro del morsetto dei binari, naso verso +X. */
CUSTOM['sellini/brooks-b17'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:0, roughness:.42});
    const L = .275, xr = -L/2;
    const sm = (a,b,t)=>{ const u = Math.min(1, Math.max(0, (t-a)/(b-a))); return u*u*(3-2*u); };

    // semilarghezza della sagoma vista dall'alto [distanza dal retro, semilarghezza], misurata sulla foto
    const HW = [[0,0],[.0004,.012],[.0011,.0188],[.0022,.0240],[.0036,.0299],[.0055,.0363],[.0084,.0439],[.0113,.0503],
      [.0142,.0553],[.0171,.0600],[.0200,.0642],[.0229,.0676],[.0273,.0725],[.0331,.0774],[.0389,.0811],[.0447,.0838],
      [.0506,.0853],[.0564,.0860],[.0622,.0855],[.0680,.0841],[.0738,.0817],[.0797,.0785],[.0855,.0749],[.0913,.0712],
      [.0971,.0668],[.1029,.0617],[.1088,.0565],[.1146,.0516],[.1204,.0467],[.1262,.0424],[.1320,.0390],[.1379,.0360],
      [.1437,.0335],[.1495,.0314],[.1553,.0297],[.1611,.0286],[.1670,.0273],[.1728,.0264],[.1786,.0254],[.1844,.0247],
      [.1902,.0239],[.1961,.0233],[.2019,.0230],[.2135,.0222],[.2252,.0215],[.2368,.0203],[.2484,.0193],[.2560,.0186],
      [.2620,.0179],[.2655,.0171],[.2688,.0154],[.2710,.0136],[.2728,.0110],[.2742,.0075],[.2750,0]];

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

    // quota lungo l'asse: leggera amaca a metà, naso che scende appena; bombatura trasversale più forte dietro
    const hc = x=>{ const t=x-xr; return .026 - .005*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.02)/.25))) - .003*sm(.235,.275,t); };
    const crown = x=> .013 - .008*sm(.08,.18,x-xr);
    const roll = x=> .011 - .004*sm(.14,.24,x-xr);           // raggio del bordo arrotolato
    const drop = x=> .024 - .011*sm(.13,.25,x-xr);           // quanto scende il bordo sotto il piano
    const thick = x=> .005 - .0012*sm(.15,.26,x-xr);
    const sx0 = xr+.07, sx1 = L/2-.03;                         // asse interno su cui convergono gli anelli

    const K = 16, NR = 9, NK = 3, J = K+NR+NK;                // anelli: piano, arrotolatura, gonna
    const pos = [], spine = [];
    for(let k=0;k<NS;k++){
      const [ox,oz] = O[k], [nx,nz] = N[k], R = roll(ox);
      const sp = [Math.min(sx1, Math.max(sx0, ox)), 0]; spine.push(sp);
      // pendenza del bordo del piano, per raccordare l'arrotolatura senza spigolo
      const dist = Math.max(.01, Math.hypot(ox-sp[0], oz-sp[1]) - R), sl = 2*crown(ox)/dist, th0 = Math.min(.7, Math.atan(sl));
      const ix = ox - nx*R*(1-Math.sin(th0)), iz = oz - nz*R*(1-Math.sin(th0));
      const ring = [];
      for(let j=0;j<=K;j++){ const r=j/K, x=sp[0]+(ix-sp[0])*r, z=sp[1]+(iz-sp[1])*r; ring.push([x, hc(x)-crown(x)*r*r, z]); }
      const yI = ring[K][1], cxh = -R*Math.sin(th0), cy = yI - R*Math.cos(th0);
      for(let j=1;j<=NR;j++){ const th = th0+(Math.PI/2-th0)*j/NR, h = cxh + R*Math.sin(th);
        ring.push([ix+nx*h, cy+R*Math.cos(th), iz+nz*h]); }
      const yb = yI - drop(ox);
      for(let j=1;j<=NK;j++){ const u=j/NK, h = cxh + R - .0015*u*u;  // la gonna rientra appena in fondo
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
    [[.019,.033],[.042,.069],[.064,.077]].forEach(([t,z])=>[-1,1].forEach(sd=>stud(xr+t, sd*z, .0048, m.metal, .5)));
    stud(xr+.262, 0, .0042, m.metal, .5);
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
    const front = rear.filter(k=>Math.abs(O[k][1]) < .028);
    g.add(ribbon(front, .0007, K+NR+1, J, steel));
    [-1,1].forEach(sd=>{ let k=front[0], bd=1; front.forEach(q=>{ const d=Math.abs(O[q][1]-sd*.021); if(d<bd){ bd=d; k=q; } });
      const [nx,nz]=N[k], p=pos[vid(k,K+NR+2)], r=new THREE.Mesh(new THREE.SphereGeometry(.0021,12,6,0,Math.PI*2,0,Math.PI/2), m.metal);
      r.scale.y=.5; r.quaternion.setFromUnitVectors(up, V(nx,0,nz)); r.position.set(p[0]+nx*.0008, p[1], p[2]+nz*.0008); g.add(r); });

    // binari in acciaio: dal ponte del naso, sotto il morsetto, fino ai fianchi della piastra posteriore che risalgono
    const yNose = hc(L/2-.03)-crown(L/2-.03)-.012;
    [-1,1].forEach(sd=>g.add(curve([V(L/2-.032,yNose,sd*.008),V(L/2-.06,yNose-.008,sd*.016),V(.04,-.024,sd*.022),V(-.03,-.028,sd*.026),
      V(-.085,-.02,sd*.036),V(xr+.03,yb0+.002,sd*.05),V(xr+.018,yb0+.01,sd*.056)],.0035,m.metal)));
    // ponte del naso con la vite di tensione del cuoio
    const np = new THREE.Mesh(new THREE.BoxGeometry(.03,.008,.026), m.metal); np.position.set(L/2-.028,yNose+.004,0); g.add(np);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.04,10), m.metal); bolt.rotation.z=Math.PI/2; bolt.position.set(L/2-.055,yNose+.002,0); g.add(bolt);
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0045,.005,6), m.dark); nut.rotation.z=Math.PI/2; nut.position.set(L/2-.075,yNose+.002,0); g.add(nut);
    const cl = new THREE.Mesh(new THREE.BoxGeometry(.036,.016,.05), m.metal); cl.position.set(0,-.032,0); g.add(cl);
    return g;
  }
};
