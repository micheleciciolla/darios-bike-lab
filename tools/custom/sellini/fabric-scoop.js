/* Fabric Scoop: sella da strada 282 x 140 mm, naso stretto e parallelo (40 mm) che finisce a semicerchio, fianchi
   concavi che si allargano dopo metà lunghezza, larghezza massima all'80%, retro arrotondato e leggermente rialzato
   (profilo "scoop"), bordi imbottiti che girano sotto, lieve canale centrale. Origine = centro del morsetto dei binari. */
CUSTOM['sellini/fabric-scoop'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.65});
    const L = .282, nx = L/2, W = .070, rN = .020;

    // interpolazione cubica monotona (Fritsch-Carlson) su nodi [t, semilarghezza]
    const K = [[rN/L,.0200],[.30,.0201],[.35,.0206],[.40,.0229],[.45,.0262],[.50,.0305],[.55,.0378],[.60,.0470],[.65,.0556],[.70,.0625],[.75,.0673],[.80,W]];
    const n = K.length, dl = [], sl = [], tg = new Array(n);
    for(let i=0;i<n-1;i++){ dl.push(K[i+1][0]-K[i][0]); sl.push((K[i+1][1]-K[i][1])/dl[i]); }
    tg[0] = 0; tg[n-1] = 0;
    for(let i=1;i<n-1;i++) tg[i] = sl[i-1]*sl[i] <= 0 ? 0 : 3*(dl[i-1]+dl[i])/((2*dl[i]+dl[i-1])/sl[i-1] + (dl[i]+2*dl[i-1])/sl[i]);
    const mono = t=>{ let i=0; while(i<n-2 && t>K[i+1][0]) i++;
      const h=dl[i], u=(t-K[i][0])/h, u2=u*u, u3=u2*u;
      return (2*u3-3*u2+1)*K[i][1] + (u3-2*u2+u)*h*tg[i] + (-2*u3+3*u2)*K[i+1][1] + (u3-u2)*h*tg[i+1]; };
    // semilarghezza in pianta; t = frazione di lunghezza dalla punta del naso
    const dR = .2*L, pR = 2.3;
    const hw = t=>{ const d = t*L;
      if(d <= rN) return Math.sqrt(Math.max(0, rN*rN - (rN-d)*(rN-d)));
      if(t <= .8) return mono(t);
      const u = Math.min(1, (d-.8*L)/dR); return W*Math.pow(Math.max(0, 1-Math.pow(u,pR)), 1/pR); };

    // profilo longitudinale: centro piatto, coda rialzata di ~13 mm, naso che scende di ~4 mm
    const Y0 = .024;
    const yc = x=>{ const dr = x+nx; let y = Y0;
      if(dr < .09) y += .013*Math.pow((.09-dr)/.09, 2);
      if(x > .05) y -= .0045*Math.pow((x-.05)/(nx-.05), 1.5);
      return y; };
    // canale centrale poco profondo da 30 a 150 mm dal bordo posteriore
    const sm = (a,b,v)=>{ const k=Math.min(1,Math.max(0,(v-a)/(b-a))); return k*k*(3-2*k); };
    const chan = (x,z)=>{ const dr = x+nx; return .0026*sm(.02,.05,dr)*(1-sm(.13,.16,dr))*Math.exp(-Math.pow(z/.012,2)); };
    const top = (x,z,w)=>{ const de = w-Math.abs(z), f = Math.max(0, 1-de/.022);
      return yc(x) - .7*z*z - .007*f*f - chan(x,z); };
    const bot = (x,z,w)=>{ const de = w-Math.abs(z), f = Math.max(0, 1-de/.015);
      return yc(x) - .019 - .4*z*z + .004*f*f; };

    // sezioni trasversali chiuse: metà superiore (COLOR) + metà inferiore (scocca scura)
    // stazioni: fitte ad angolo costante sul semicerchio del naso e sugli angoli posteriori, uniformi in mezzo
    const ST = [], rE = .03;
    for(let k=0;k<12;k++) ST.push(rN*(1-Math.cos(k/12*Math.PI/2))/L);
    for(let k=0;k<90;k++) ST.push((rN + k/90*(L-rE-rN))/L);
    for(let k=14;k>=0;k--) ST.push(1 - rE*(1-Math.cos(k/14*Math.PI/2))/L);
    const NS = ST.length-1, NT = 30, NE = 6, pos = [], ringLen = 2*(NT+1) + 4*NE + 2;
    for(let i=0;i<=NS;i++){
      const t = ST[i], x = nx - t*L;
      const w = Math.max(1e-5, hw(t)), R = Math.min(.006, .45*w), zt = w-R;
      const dEnd = Math.min(t*L, (1-t)*L), e = Math.min(1, dEnd/.006), fz = Math.sqrt(1-(1-e)*(1-e));
      const ym = (top(x,0,w)+bot(x,0,w))/2, cz = y=> ym + (y-ym)*fz;
      const zs = []; for(let k=0;k<=NT;k++){ const a = -1 + 2*k/NT; zs.push(zt*(.4*a + .6*Math.sin(a*Math.PI/2))); }
      const ring = [];
      const yA = top(x,zt,w), yB = bot(x,zt,w), ce = (yA+yB)/2, ay = (yA-yB)/2;
      // bordo destro (z+) dal punto medio verso l'alto, superficie superiore da destra a sinistra, bordo sinistro
      ring.push([w, ce]);
      for(let k=1;k<=NE;k++){ const a = k/(NE+1)*Math.PI/2; ring.push([zt+R*Math.cos(a), ce+ay*Math.sin(a)]); }
      for(let k=NT;k>=0;k--) ring.push([zs[k], top(x,zs[k],w)]);
      for(let k=NE;k>=1;k--){ const a = k/(NE+1)*Math.PI/2; ring.push([-zt-R*Math.cos(a), ce+ay*Math.sin(a)]); }
      ring.push([-w, ce]);
      for(let k=1;k<=NE;k++){ const a = k/(NE+1)*Math.PI/2; ring.push([-zt-R*Math.cos(a), ce-ay*Math.sin(a)]); }
      for(let k=0;k<=NT;k++) ring.push([zs[k], bot(x,zs[k],w)]);
      for(let k=NE;k>=1;k--){ const a = k/(NE+1)*Math.PI/2; ring.push([zt+R*Math.cos(a), ce-ay*Math.sin(a)]); }
      ring.forEach(([z,y])=>pos.push(x, cz(y), z));
    }
    const half = NE + NT + 1 + NE + 1, topIdx = [], botIdx = [];
    for(let i=0;i<NS;i++) for(let j=0;j<ringLen;j++){
      const a = i*ringLen+j, b = i*ringLen+(j+1)%ringLen, c = (i+1)*ringLen+j, d = (i+1)*ringLen+(j+1)%ringLen;
      (j < half ? topIdx : botIdx).push(a,b,c, b,d,c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
    geo.setIndex(topIdx.concat(botIdx));
    geo.addGroup(0, topIdx.length, 0); geo.addGroup(topIdx.length, botIdx.length, 1);
    geo.computeVertexNormals();
    const shell = new THREE.MeshStandardMaterial({name:'scocca', color:0x1e1e1e, metalness:.05, roughness:.7});
    g.add(new THREE.Mesh(geo, [C, shell]));

    // binari in acciaio: entrano sotto il naso stretto e nella scocca dietro; morsetto al centro
    [-1,1].forEach(k=>g.add(curve([V(.12,.001,k*.006),V(.075,-.017,k*.012),V(.02,-.029,k*.019),V(-.05,-.03,k*.022),
      V(-.095,-.017,k*.028),V(-.113,.007,k*.033)],.0035,m.dark)));
    const cl = new THREE.Mesh(new THREE.BoxGeometry(.04,.018,.05), m.metal); cl.position.set(-.01,-.032,0); g.add(cl);
    return g;
  }
};
