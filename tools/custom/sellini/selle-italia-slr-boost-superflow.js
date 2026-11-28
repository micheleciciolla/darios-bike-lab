/* Selle Italia SLR Boost Superflow (S3): sella corta 248 x 145 mm con grande foro passante a goccia (Superflow),
   due lobi posteriori arrotondati con tacca centrale, vita concava e naso stretto e parallelo. Origine = morsetto dei binari. */
CUSTOM['sellini/selle-italia-slr-boost-superflow'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.6});
    const shellMat = new THREE.MeshStandardMaterial({name:'scocca_carbonio', color:0x1e1e1e, metalness:.35, roughness:.35});
    const L = .248, X0 = -L/2, X1 = L/2, WM = .0725, R = .037, Z0 = WM - R;   // lobi posteriori raggio 37 mm
    const ND = .013, XA = X0 + .03, XB = X0 + .198;                             // tacca posteriore, foro da 30 a 198 mm
    const WN = .0185, WT = .0175, RN = .0175, XT1 = -.058, XT2 = .085;
    const cl = v => Math.min(1, Math.max(0, v)), ss = (a, b, v) => { const t = cl((v-a)/(b-a)); return t*t*(3-2*t); };

    // mezza larghezza esterna in pianta
    const W = x => {
      const u = x - X0;
      if(u < R) return Z0 + Math.sqrt(Math.max(0, 2*R*u - u*u));
      if(x < XT1) return WM;
      if(x < XT2){ const t = (x-XT1)/(XT2-XT1), t2 = 1 - Math.pow(1-t, 1.6); return WN + (WM-WN)*(1 - ss(0, 1, t2)); }
      const xr = X1 - RN, w = WN - (WN-WT)*cl((x-XT2)/(xr-XT2));
      if(x <= xr) return w;
      const k = (x-xr)/RN; return w*Math.sqrt(Math.max(0, 1-k*k));
    };
    // bordo posteriore (arretramento da X0 in funzione di z): tacca centrale larga 40 mm, poi quasi dritto fino ai lobi
    const ZN = .02, rearEdge = z => ND*(.85*.5*(1+Math.cos(Math.PI*Math.min(1, z/ZN))) + .15*.5*(1+Math.cos(Math.PI*z/Z0)));
    // mezza larghezza interna: tacca posteriore e foro Superflow (0 dove la sella è piena)
    const H = x => {
      const u = x - X0;
      if(u < ND){ let lo = 0, hi = Z0; for(let k = 0; k < 40; k++){ const zm = (lo+hi)/2; if(rearEdge(zm) > u) lo = zm; else hi = zm; } return (lo+hi)/2; }
      if(x <= XA || x >= XB) return 0;
      const q = (x-XA)/(XB-XA), base = .0058 + .0107*(1 - ss(.1, 1, q));
      const qr = .0165/(XB-XA), qf = .0058/(XB-XA);
      const er = 1 - cl(q/qr), ef = 1 - cl((1-q)/qf);
      return base*Math.sqrt(Math.max(0, 1-er*er))*Math.sqrt(Math.max(0, 1-ef*ef));
    };
    // superficie superiore: dorso piatto, coda appena rialzata, naso che scende, ali che cadono ai lati
    const top = (x, z) => {
      const w = Math.max(W(x), 1e-4), v = Math.min(1, Math.abs(z)/w);
      let y = .015 + .004*ss(-.06, X0, x) - .005*ss(.03, X1, x);
      y -= 1.4*z*z + .006*ss(.5, 1, v)*ss(.5, 1, v);
      y -= .005*Math.exp(-Math.pow(z/.02, 2))*ss(XA+.012, XA-.006, x);   // ponte posteriore ribassato
      return y;
    };
    const thick = (x, z) => { const v = Math.min(1, Math.abs(z)/Math.max(W(x), 1e-4)); return .007 + .011*(1 - v*v); };

    // stazioni lungo X, infittite agli estremi di ogni tratto
    const brk = [[X0, X0+ND, 18], [X0+ND, XA, 12], [XA, XA+.03, 22], [XA+.03, XB-.025, 70], [XB-.025, XB, 16], [XB, X1-RN, 20], [X1-RN, X1, 18]];
    const xs = [];
    brk.forEach(([a, b, n], bi) => { for(let i = (bi ? 1 : 0); i <= n; i++) xs.push(a + (b-a)*(1-Math.cos(Math.PI*i/n))/2); });

    // per ogni stazione: profilo di mezza sezione da bordo interno (alto) al bordo esterno e ritorno sotto
    const NT = 14, sections = [];
    xs.forEach(x => {
      const a = H(x), b = Math.max(W(x), a), wd = b - a, f = ss(0, .002, a);
      const re = Math.max(1e-6, Math.min(.007, wd*.5)), ri = Math.max(1e-6, Math.min(.006, wd*.5));
      const tipK = x > X1 - .008 ? Math.sqrt(Math.max(0, 1 - Math.pow((x-(X1-.008))/.008, 2))) : 1;
      const topPts = [], botPts = [];
      for(let j = 0; j <= NT; j++){
        const z = a + wd*(1-Math.cos(Math.PI*j/NT))/2;
        const yt = top(x, z), th = thick(x, z)*tipK, mid = yt - th/2;
        const ko = cl((z-(b-re))/re), kin = cl(((a+ri)-z)/ri);
        const rho = Math.sqrt(Math.max(0, 1-ko*ko)) * (1 - f + f*Math.sqrt(Math.max(0, 1-kin*kin)));
        topPts.push([x, mid + th/2*rho, z]); botPts.push([x, mid - th/2*rho, z]);
      }
      // al bordo esterno sopra e sotto si incontrano
      botPts[NT] = topPts[NT].slice();
      // parete interna: dove la sella è piena resta nascosta dentro lo spessore
      const sh = (1-f)*.0015, wall = [[x, botPts[0][1]+sh, a], [x, topPts[0][1]-sh, a]];
      sections.push({top: topPts, bot: botPts, wall});
    });

    // costruisce un nastro (righe = stazioni, colonne = punti) per i due lati, con la normale verso l'esterno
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
    g.add(strip(sections.map(s => s.top), false, C));                                  // imbottitura e copertura
    g.add(strip(sections.map(s => s.bot), true, shellMat));                            // scocca sotto
    g.add(strip(sections.map(s => s.wall), false, shellMat));             // parete del foro / chiusura centrale

    // binari 7 mm: entrano nel naso sotto la scocca e nelle tasche sotto le ali, nulla sporge oltre il naso
    [-1, 1].forEach(sd => g.add(curve([V(.094, -.003, sd*.007), V(.075, -.012, sd*.013), V(.04, -.027, sd*.021),
      V(0, -.03, sd*.022), V(-.04, -.029, sd*.023), V(-.07, -.018, sd*.03), V(-.088, -.004, sd*.036)], .0035, m.dark)));
    [-1, 1].forEach(sd => { const pk = new THREE.Mesh(new THREE.BoxGeometry(.016, .007, .012), shellMat); pk.position.set(-.088, -.003, sd*.036); g.add(pk); });
    const np = new THREE.Mesh(new THREE.BoxGeometry(.022, .006, .024), shellMat); np.position.set(.094, -.003, 0); g.add(np);

    // morsetto del reggisella basso e centrato, visibile attraverso il foro
    const cr = new THREE.Mesh(new THREE.BoxGeometry(.04, .01, .056), m.metal); cr.position.set(0, -.039, 0); g.add(cr);
    [-1, 1].forEach(sd => { const cp = new THREE.Mesh(new THREE.BoxGeometry(.034, .006, .012), m.metal); cp.position.set(0, -.0245, sd*.022); g.add(cp); });
    [-.012, .012].forEach(x => { const bo = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, .004, 12), m.dark); bo.position.set(x, -.046, 0); g.add(bo); });
    return g;
  }
};
