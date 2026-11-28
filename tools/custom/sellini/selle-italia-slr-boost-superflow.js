/* Selle Italia SLR Boost Superflow (S3): sella corta 248 x 145 mm. Copertura in due lobi posteriori arrotondati,
   separati da un canale largo ~37 mm che scopre la base in carbonio, poi il foro Superflow ovale a lati quasi paralleli
   che finisce a ~44 mm dal naso con un'estremità semicircolare larga 17 mm. Naso largo ~46 mm e smussato.
   Binari ovali 7 mm senza blocchetti. Origine = morsetto dei binari. */
CUSTOM['sellini/selle-italia-slr-boost-superflow'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.6});
    const shellMat = new THREE.MeshStandardMaterial({name:'scocca_carbonio', color:0x1e1e1e, metalness:.35, roughness:.35});
    const L = .248, X0 = -L/2, X1 = L/2, R = .032, ZC = .045, ZN = .0186;   // punto più arretrato di ogni lobo a 45 mm dall'asse
    const UH = .2045, RF = .0085, RN = .021, UT = L - RN;                       // fine del foro, punta del naso
    const cl = v => Math.min(1, Math.max(0, v)), ss = (a, b, v) => { const t = cl((v-a)/(b-a)); return t*t*(3-2*t); };

    // interpolazione monotona (PCHIP) su una tabella [u, valore] in millimetri
    const pchip = tab => {
      const u = tab.map(p => p[0]/1000), v = tab.map(p => p[1]/1000), n = u.length, d = [], t = [];
      for(let i = 0; i < n-1; i++) d.push((v[i+1]-v[i])/(u[i+1]-u[i]));
      for(let i = 0; i < n; i++) t.push(i === 0 ? d[0] : i === n-1 ? d[n-2] : d[i-1]*d[i] <= 0 ? 0 : 2/(1/d[i-1] + 1/d[i]));
      t[0] = tab.flat0 ? 0 : t[0];
      return x => { if(x <= u[0]) return v[0]; if(x >= u[n-1]) return v[n-1];
        let i = 0; while(x > u[i+1]) i++;
        const h = u[i+1]-u[i], q = (x-u[i])/h, q2 = q*q, q3 = q2*q;
        return (2*q3-3*q2+1)*v[i] + (q3-2*q2+q)*h*t[i] + (-2*q3+3*q2)*v[i+1] + (q3-q2)*h*t[i+1]; };
    };
    // mezza larghezza esterna in pianta, misurata sulla foto (u = distanza dal bordo posteriore)
    const wTab = [[32,69],[40,70.3],[50,71.7],[60,72.5],[67,72.3],[74,71.2],[81,69],[88,66],[95,62.2],[102,57.8],[110,52.3],[118,47],
      [126,42.3],[134,38.3],[142,34.8],[150,31.8],[158,29.2],[166,27.1],[174,25.4],[182,24.2],[190,23.5],[200,23.2],[210,22.9],[220,22.2],[UT*1000,21.2]];
    wTab.flat0 = true; const wI = pchip(wTab);
    const W = x => { const u = x - X0;
      if(u < R) return ZC + (wI(R)-ZC)*Math.pow(Math.max(0, 1 - Math.pow(1-u/R, 2)), .7);   // retro del lobo convesso
      if(u <= UT) return wI(u);
      const k = (u-UT)/RN; return wI(UT)*Math.sqrt(Math.max(0, 1 - Math.pow(k, 2.3))); };
    // mezza larghezza interna della copertura: canale posteriore (base scoperta) e foro ovale a lati quasi paralleli
    const aI = pchip([[14,18.6],[30,18.6],[50,18.5],[65,18.3],[75,18.1],[85,17.7],[95,17.1],[105,16.4],[115,15.5],[125,14.5],
      [135,13.5],[145,12.5],[155,11.5],[165,10.6],[175,9.8],[185,9.1],[(UH-RF)*1000,8.5]]);
    const A = x => { const u = x - X0; if(u >= UH) return 0;
      if(u < .014) return ZC - (ZC-ZN)*Math.sqrt(Math.max(0, 1 - Math.pow(1-u/.014, 2)));   // spigolo interno del lobo
      if(u <= UH-RF) return aI(u);
      const k = (u-(UH-RF))/RF; return aI(UH-RF)*Math.sqrt(Math.max(0, 1-k*k)); };

    // stazioni lungo X, infittite agli estremi di ogni tratto
    const brk = [[0,.004,10],[.004,.014,10],[.014,.032,10],[.032,.06,16],[.06,.15,44],[.15,UH-RF,24],[UH-RF,UH,14],[UH,UT,22],[UT,L,20]];
    const xs = [];
    brk.forEach(([a, b, n], bi) => { for(let i = (bi ? 1 : 0); i <= n; i++) xs.push(X0 + a + (b-a)*(1-Math.cos(Math.PI*i/n))/2); });

    // bordo esterno (retro e fianco dei lobi) e bordo interno (canale + foro), per le distanze dal bordo
    const outer = [], inner = [];
    xs.forEach(x => { if(x > X0) outer.push([x, W(x)]); if(x - X0 <= UH) inner.push([x, A(x)]); });
    const dist = (pl, x, z) => { let d = 1;
      for(let i = 0; i < pl.length-1; i++){ const [ax, az] = pl[i], [bx, bz] = pl[i+1], ex = bx-ax, ez = bz-az, l2 = ex*ex + ez*ez;
        const t = l2 > 0 ? cl(((x-ax)*ex + (z-az)*ez)/l2) : 0; d = Math.min(d, Math.hypot(x-ax-t*ex, z-az-t*ez)); }
      return d; };
    const round = (d, r) => { const k = 1 - cl(d/r); return Math.sqrt(Math.max(0, 1-k*k)); };

    // superficie superiore: coda rialzata di ~8 mm, dorso piatto, naso che scende, ali che cadono verso il bordo
    const top = (x, z, d) => {
      let y = .015 + .008*ss(-.03, X0, x) - .006*ss(.03, X1, x);
      const r = .035 - .023*ss(-.03, .06, x), e = 1 - ss(0, r, d); y -= 1.4*z*z + .007*e*e;   // il naso resta piatto
      return y;
    };

    // per ogni stazione: mezza sezione dal bordo interno al bordo esterno (sopra) e ritorno (sotto)
    const NT = 14, sections = [];
    xs.forEach(x => {
      const a = A(x), b = Math.max(W(x), a), wd = b - a;
      const topPts = [], botPts = [];
      for(let j = 0; j <= NT; j++){
        const z = a + wd*(1-Math.cos(Math.PI*j/NT))/2;
        const d = dist(outer, x, z), dh = a > 0 || x - X0 < UH + .01 ? dist(inner, x, z) : 1;
        // bordo arrotondato: la copertura scende di un terzo dello spessore, la scocca risale del resto
        const th = .009 + .010*ss(0, .03, Math.min(d, dh*1.6)), yt = top(x, z, d), k = 1 - round(d, .007)*round(dh, .006);
        topPts.push([x, yt - .35*th*k, z]); botPts.push([x, yt - th + .65*th*k, z]);
      }
      botPts[NT] = topPts[NT].slice();
      const sh = (topPts[0][1] - botPts[0][1])*.2, wall = [[x, botPts[0][1]+sh, a], [x, topPts[0][1]-sh, a]];
      sections.push({top: topPts, bot: botPts, wall});
    });

    // nastro (righe = stazioni, colonne = punti) specchiato sui due lati, con la normale verso l'esterno
    const strip = (rows, flip, mat) => {
      const pos = [], idx = [], nc = rows[0].length;
      [1, -1].forEach(sd => {
        const o = pos.length/3;
        rows.forEach(r => r.forEach(p => pos.push(p[0], p[1], sd*p[2])));
        for(let i = 0; i < rows.length-1; i++) for(let j = 0; j < nc-1; j++){
          const p0 = o + i*nc + j, p1 = p0 + 1, p2 = p0 + nc, p3 = p2 + 1;
          if((sd > 0) !== flip) idx.push(p0, p1, p2, p1, p3, p2); else idx.push(p0, p2, p1, p1, p2, p3);
        }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    };
    g.add(strip(sections.map(s => s.top), false, C));                       // imbottitura e copertura
    g.add(strip(sections.map(s => s.bot), true, shellMat));                 // scocca sotto
    g.add(strip(sections.map(s => s.wall), false, shellMat));               // parete del foro

    // ponte in carbonio scoperto tra i lobi, 9 mm sotto la copertura: tacca posteriore poco profonda (10 mm),
    // ponte lungo 24 mm, poi l'estremità posteriore arrotondata del foro che continua sotto la copertura
    const PH = .022, HB = .0178;
    const lo = u => u < .004 ? PH : u < .010 ? PH*Math.sqrt((.010-u)/.006) : u <= .034 ? 0
      : u <= .060 ? HB*Math.sqrt(Math.max(0, 1 - Math.pow((.060-u)/.026, 2)))
      : HB + (PH-HB)*(1 - Math.sqrt(Math.max(0, 1 - Math.pow((u-.060)/.012, 2))));
    const pu = []; [[.004,.010,8],[.010,.034,6],[.034,.060,14],[.060,.072,8]].forEach(([a, b, n], bi) => {
      for(let i = (bi ? 1 : 0); i <= n; i++) pu.push(a + (b-a)*(1-Math.cos(Math.PI*i/n))/2); });
    const pTop = [], pBot = [];
    pu.forEach(u => {
      const x = X0 + u, z0 = Math.min(lo(u), PH), rt = [], rb = [];
      for(let j = 0; j <= 10; j++){
        const z = z0 + (PH - z0)*(1-Math.cos(Math.PI*j/10))/2;
        const de = Math.min(z0 > 0 ? z - z0 : 1, PH - z), y = top(x, z, 1) - .009, h = .0018*round(Math.max(0, de), .002);
        rt.push([x, y + h, z]); rb.push([x, y - h, z]);
      }
      pTop.push(rt); pBot.push(rb);
    });
    g.add(strip(pTop, false, shellMat)); g.add(strip(pBot, true, shellMat));

    // binari ovali 7 mm: tratto parallelo di 70 mm per il morsetto, entrano nel naso e sotto le ali
    [-1, 1].forEach(sd => g.add(curve([V(.096, -.002, sd*.006), V(.08, -.01, sd*.009), V(.058, -.022, sd*.015), V(.035, -.03, sd*.0215),
      V(0, -.03, sd*.0215), V(-.035, -.03, sd*.0215), V(-.06, -.024, sd*.026), V(-.078, -.013, sd*.032), V(-.089, -.004, sd*.037)], .0035, m.dark)));
    // piccoli innesti dei binari nella scocca
    [-1, 1].forEach(sd => { const pk = new THREE.Mesh(new THREE.SphereGeometry(.006, 14, 10), shellMat);
      pk.scale.set(1.3, .7, 1); pk.position.set(-.09, -.0015, sd*.037); g.add(pk); });
    const np = new THREE.Mesh(new THREE.SphereGeometry(.008, 14, 10), shellMat); np.scale.set(1.5, .5, 1.3); np.position.set(.097, -.0015, 0); g.add(np);
    return g;
  }
};
