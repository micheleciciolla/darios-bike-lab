/* Fabric Scoop: sella da strada 282 x 140 mm. Pianta presa dalla foto dall'alto: retro quasi dritto con angoli stretti,
   spalle piene fino a ~45 mm dal centro, fianco a S lungo, naso da ~40 mm con punta semicircolare piena.
   Profilo "scoop": leggera conca a meta, coda rialzata di ~9 mm, naso quasi orizzontale; coda sottile (~10 mm).
   Origine = centro del morsetto dei binari, naso verso +X. */
CUSTOM['sellini/fabric-scoop'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.65});
    const L = .282, nx = L/2;

    // semilarghezza in pianta [distanza dal bordo posteriore, semilarghezza], misurata sulla foto
    const K = [[0,.0230],[.001,.0305],[.002,.0345],[.003,.0375],[.005,.0420],[.007,.0455],[.010,.0496],[.015,.0550],
      [.020,.0592],[.030,.0645],[.040,.0675],[.050,.0692],[.057,.0697],[.065,.0694],[.072,.0686],[.080,.0670],[.090,.0640],
      [.100,.0596],[.110,.0542],[.120,.0478],[.130,.0412],[.140,.0352],[.150,.0302],[.160,.0265],[.170,.0240],[.180,.0223],
      [.195,.0210],[.210,.0204],[.230,.0203],[.245,.0205],[.252,.0204],[.258,.0200],[.264,.0191],[.268,.0180],[.272,.0163],
      [.275,.0143],[.278,.0113],[.280,.0084],[.281,.0063],[.2815,.0048],[L,.0006]];
    // interpolazione cubica monotona (Fritsch-Carlson)
    const n = K.length, dl = [], sl = [], tg = new Array(n);
    for(let i=0;i<n-1;i++){ dl.push(K[i+1][0]-K[i][0]); sl.push((K[i+1][1]-K[i][1])/dl[i]); }
    tg[0] = sl[0]; tg[n-1] = sl[n-2];
    for(let i=1;i<n-1;i++) tg[i] = sl[i-1]*sl[i] <= 0 ? 0 : 3*(dl[i-1]+dl[i])/((2*dl[i]+dl[i-1])/sl[i-1] + (dl[i]+2*dl[i-1])/sl[i]);
    const hw = d=>{ d = Math.min(L, Math.max(0, d)); let i=0; while(i<n-2 && d>K[i+1][0]) i++;
      const h=dl[i], u=(d-K[i][0])/h, u2=u*u, u3=u2*u;
      return (2*u3-3*u2+1)*K[i][1] + (u3-2*u2+u)*h*tg[i] + (-2*u3+3*u2)*K[i+1][1] + (u3-u2)*h*tg[i+1]; };

    // profilo longitudinale "scoop": punto basso a X = -0.02, coda che sale di ~9 mm, naso quasi orizzontale
    const Y0 = .024, xl = -.02;
    const yc = x=> x < xl ? Y0 + .0115*Math.pow((xl-x)/(xl+nx), 2.1) : Y0 + .0012*Math.pow((x-xl)/(nx-xl), 1.6);
    // canale centrale da 10 a 150 mm dal retro, largo ~20 mm, profondo ~2.8 mm
    const sm = (a,b,v)=>{ const k=Math.min(1,Math.max(0,(v-a)/(b-a))); return k*k*(3-2*k); };
    const chan = (x,z)=>{ const dr = x+nx; return .0028*sm(.008,.035,dr)*(1-sm(.12,.155,dr))*Math.exp(-Math.pow(z/.0095,2)); };
    // distanza dal contorno in pianta: il bordo si assottiglia lungo i fianchi e anche sul retro e sulla punta
    const edge = (x,z,w)=>{ const dr = x+nx; return Math.max(0, Math.min(w-Math.abs(z), 1.4*dr, 1.4*(L-dr))); };
    const top = (x,z,w)=>{ const f = Math.max(0, 1-edge(x,z,w)/.024);
      return yc(x) - .7*z*z - .0075*f*f - chan(x,z); };
    // spessore: 18 mm al centro, la coda si assottiglia a ~10 mm (guscio sottile sopra i binari)
    const bot = (x,z,w)=>{ const f = Math.max(0, 1-edge(x,z,w)/.018), dr = x+nx;
      return yc(x) - (.010 + .008*sm(.015,.075,dr)) - .4*z*z + .0045*f*f*sm(.015,.075,dr) + .0015*f*f; };

    // stazioni lungo X (dal retro): fitte sugli angoli posteriori e sulla punta, uniformi in mezzo
    const ST = [], rA = .022, rB = .040;
    for(let k=0;k<16;k++) ST.push(rA*(1-Math.cos(k/16*Math.PI/2)));
    for(let k=0;k<84;k++) ST.push(rA + k/84*(L-rB-rA));
    for(let k=16;k>=0;k--) ST.push(L - rB*(1-Math.cos(k/16*Math.PI/2)));
    const NS = ST.length-1, NT = 36, NE = 6, pos = [], ringLen = 2*(NT+1) + 4*NE + 2;
    for(let i=0;i<=NS;i++){
      const dr = ST[i], x = dr - nx;
      const w = Math.max(1e-5, hw(dr)), R = Math.min(.0035, .45*w), zt = w-R;
      // chiusura delle estremità: la sezione si schiaccia sul piano medio negli ultimi 3 mm
      const dEnd = Math.min(dr, L-dr), e = Math.min(1, dEnd/.003), fz = Math.sqrt(1-(1-e)*(1-e));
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
      (j < half ? topIdx : botIdx).push(a,c,b, b,c,d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
    geo.setIndex(topIdx.concat(botIdx));
    geo.addGroup(0, topIdx.length, 0); geo.addGroup(topIdx.length, botIdx.length, 1);
    geo.computeVertexNormals();
    const shell = new THREE.MeshStandardMaterial({name:'scocca', color:0x1e1e1e, metalness:.05, roughness:.7});
    g.add(new THREE.Mesh(geo, [C, shell]));

    // binari in acciaio: entrano sotto il naso stretto e nella scocca dietro; morsetto (assente) al centro
    [-1,1].forEach(k=>g.add(curve([V(.125,.011,k*.005),V(.08,-.012,k*.012),V(.02,-.029,k*.019),V(-.05,-.03,k*.022),
      V(-.095,-.014,k*.028),V(-.113,.017,k*.033)],.0035,m.dark)));
    return g;
  }
};
