/* Fizik Antares Versus Evo: 280 x 138 mm. Coda sfaccettata: bordo posteriore quasi dritto (~90 mm) con spigoli netti e
   smussi diagonali fino al punto più largo a ~73 mm dalla coda; lunga curva a S verso un naso a lati paralleli e punta piatta.
   Canale Versus incassato (12-26 mm, 3.5 mm) tra due creste, fino alla tacca in punta; pannello di coda a Y rialzato.
   Scocca nera sotto, binari che convergono nel naso. Origine al centro del morsetto dei binari, naso verso +X. */
CUSTOM['sellini/fizik-antares-versus-evo'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.62});
    const SH = new THREE.MeshStandardMaterial({name:'nero_tecnico', color:0x1e1e1e, metalness:.1, roughness:.6});

    // interpolazione cubica monotona (Fritsch-Carlson) su nodi [x, y]
    function mono(K){
      const n = K.length, d = [], t = [];
      for(let i=0;i<n-1;i++) d.push((K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]));
      t[0] = d[0]; t[n-1] = d[n-2];
      for(let i=1;i<n-1;i++) t[i] = d[i-1]*d[i] <= 0 ? 0 : 2*d[i-1]*d[i]/(d[i-1]+d[i]);
      return x => {
        if(x <= K[0][0]) return K[0][1]; if(x >= K[n-1][0]) return K[n-1][1];
        let i = 0; while(x > K[i+1][0]) i++;
        const h = K[i+1][0]-K[i][0], u = (x-K[i][0])/h, u2 = u*u, u3 = u2*u;
        return (2*u3-3*u2+1)*K[i][1] + (u3-2*u2+u)*h*t[i] + (-2*u3+3*u2)*K[i+1][1] + (u3-u2)*h*t[i+1];
      };
    }
    const sst = (a,b,v) => { const u = Math.min(1,Math.max(0,(v-a)/(b-a))); return u*u*(3-2*u); };
    const X0 = -.1405, X1 = .1395;
    // semilarghezza in pianta: coda dritta con spigoli a z=±45 mm, smussi dritti (appena concavi) fino al massimo a x=-0.067
    const HW = mono([[X0,0],[-.14045,.012],[-.1403,.021],[-.1399,.029],[-.1393,.0355],[-.1384,.0405],[-.1370,.0440],
      [-.1350,.0458],[-.1335,.0466],[-.120,.0512],[-.105,.0566],[-.092,.0621],[-.083,.0657],[-.075,.0682],[-.067,.0690],[-.059,.0682],
      [-.050,.0652],[-.040,.0595],[-.030,.0522],[-.015,.0420],[0,.0342],[.015,.0282],[.030,.0237],[.045,.0205],[.060,.0187],
      [.080,.0177],[.100,.0172],[.120,.0168],[.131,.0165],[.1355,.0160],[.1375,.0148],[.1386,.0126],[.1391,.0098],
      [.1394,.0060],[X1,0]]);
    // quota del colmo: quasi piatta, coda rialzata di 5 mm, naso che scende appena
    const Y = x => .012 + .005*Math.pow(Math.max(0,(-x-.05)/.09),1.4) - .0055*Math.pow(Math.max(0,(x-.04)/.10),1.4);
    // canale Versus: semilarghezza; davanti al pannello di coda (x>XP) è il solco, dietro è la cucitura a Y
    const XP = -.070, XC = -.1350;
    const GW = mono([[XP,.0130],[-.04,.0110],[0,.0088],[.05,.0072],[.10,.0062],[X1,.0055]]);
    const ZS = x => x >= XP ? GW(x) : GW(XP) + (.0385-GW(XP))*Math.pow(Math.min(1,(XP-x)/(XP-XC)),1.05);
    // peso del solco (1) rispetto al pannello rialzato (0)
    const GS = x => sst(XP-.010, XP+.006, x);
    // profondità del solco: 3.5 mm, resta aperto fino alla punta (tacca)
    const GD = x => .0036 - .0006*sst(.06,.13,x);
    const PH = .0021;                 // gradino del pannello di coda
    // bombatura dei cuscinetti laterali, più bassa verso il naso
    const CR = x => .0030*(1 - .75*sst(-.02,.12,x))*sst(-.132,-.112,x);
    const dropOf = hw => .0060*Math.pow(Math.min(1,hw/.068),.6);
    const W0 = .0007, W1 = .0015;    // piede e ciglio della parete del canale
    const wing = (x,z,hw,zs,zc) => {
      const az = Math.abs(z), v = Math.min(1,az/Math.max(hw,1e-6));
      const zp = Math.min(.035, zs + .5*(zc-zs)), wp = Math.max(.004,.42*(zc-zs));
      // creste ai lati del solco
      const rg = .0011*GS(x)*Math.exp(-Math.pow((az-zs-W1-.0017)/.0017,2));
      return Y(x) - dropOf(hw)*Math.pow(v,2.2) + CR(x)*Math.exp(-Math.pow((az-zp)/wp,2)) + rg;
    };
    const top = (x,z,hw,zs,zc) => {
      const az = Math.abs(z), v = Math.min(1,az/Math.max(hw,1e-6)), w = GS(x);
      const base = Y(x) - dropOf(hw)*Math.pow(v,2.2);
      const groove = base - GD(x)*(1 - .35*Math.pow(Math.min(1,az/Math.max(zs,1e-6)),2));
      const panel = base + PH;
      const floor = groove*w + panel*(1-w) - .0004*Math.exp(-Math.pow((az-zs+W0)/.0008,2));
      const s = sst(zs-W0, zs+W1, az);
      return floor*(1-s) + wing(x,z,hw,zs,zc)*s;
    };

    // stazioni lungo X: fitte in coda (bordo dritto) e in punta
    const xs = [];
    for(let i=0;i<=16;i++) xs.push(X0 + (-.1335-X0)*Math.pow(i/16,1.9));
    for(let i=1;i<=140;i++) xs.push(-.1335 + (.131+.1335)*i/140);
    for(let i=1;i<=14;i++) xs.push(.131 + (X1-.131)*Math.pow(i/14,.7));

    // sopra (per lato): ala dal bordo al ciglio, parete, fondo fino al centro
    const NWg = 30, NWl = 5, NF = 9, NE = 8, NB = 28, ring = [];
    const half = [];
    for(let k=0;k<NWg;k++) half.push({seg:'w', u:k/NWg});
    for(let k=0;k<NWl;k++) half.push({seg:'l', u:k/NWl});
    for(let k=0;k<NF;k++) half.push({seg:'f', u:k/NF});
    half.forEach(h => ring.push({p:'t', side:1, ...h}));
    ring.push({p:'t', side:0});
    half.slice().reverse().forEach(h => ring.push({p:'t', side:-1, ...h}));
    for(let k=1;k<NE;k++) ring.push({p:'e', side:-1, a:Math.PI/2 - Math.PI*k/NE});
    for(let k=0;k<=NB;k++) ring.push({p:'b', v:-1+2*k/NB});
    for(let k=1;k<NE;k++) ring.push({p:'e', side:1, a:-Math.PI/2 + Math.PI*k/NE});
    const R = ring.length, pos = [];
    xs.forEach(x => {
      const hw = Math.max(0, HW(x)), tip = Math.min(1, hw/.011);
      // imbottitura: ~17 mm sotto le ali posteriori, ~10 mm al naso; bordo arrotondato più sottile
      const tcx = .0100 + .0072*sst(.10,-.07,x);
      const te = .0090*(.55+.45*tip), tc = tcx*(.55+.45*tip), r = Math.min(te/2, hw*.9), zc = Math.max(0, hw-r);
      const zs = Math.min(ZS(x), Math.max(0, zc - .0012 - W1)), zw = zs + W1, zf = Math.max(0, zs - W0);
      const ye = top(x, zc, hw, zs, zc);
      const th = v => 2*r + (tc-2*r)*(1-Math.pow(Math.abs(v),3));
      const base = v => Y(x) - dropOf(hw)*Math.pow(Math.abs(v)*zc/Math.max(hw,1e-6),2.2);
      ring.forEach(q => {
        if(q.p==='t'){
          let z = 0;
          if(q.seg==='w') z = zc + (zw-zc)*Math.pow(q.u,.7);
          else if(q.seg==='l') z = zw + (zf-zw)*q.u;
          else if(q.seg==='f') z = zf*(1-q.u);
          z *= q.side; pos.push(x, top(x,z,hw,zs,zc), z);
        }
        else if(q.p==='b'){ const z = q.v*zc; pos.push(x, base(q.v)-th(q.v) + .002*(1-q.v*q.v), z); }
        else pos.push(x, ye - r + r*Math.sin(q.a), q.side*(zc + r*Math.cos(q.a)));
      });
    });
    // il rivestimento copre sopra e metà del bordo; sotto la scocca nera
    const cover = ring.map(q => q.p==='t' || (q.p==='e' && q.a > -.35));
    const iC = [], iS = [];
    for(let i=0;i<xs.length-1;i++) for(let k=0;k<R;k++){
      const k2 = (k+1)%R, a = i*R+k, b = (i+1)*R+k, c = (i+1)*R+k2, d = i*R+k2;
      const t = (cover[k] && cover[k2]) ? iC : iS; t.push(a,b,c, a,c,d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
    geo.setIndex(iC.concat(iS)); geo.addGroup(0,iC.length,0); geo.addGroup(iC.length,iS.length,1);
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo,[C,SH]));

    // binari 7 mm: un unico anello che entra nel naso, corre 24-28 mm sotto il guscio e risale ripido sotto le ali posteriori
    const RL = m.dark, yb = x => Y(x) - .017;
    const rp = [V(-.100,yb(-.1)+.004,.035),V(-.082,-.017,.032),V(-.05,-.0275,.0225),V(0,-.028,.021),V(.045,-.0255,.0160),
      V(.078,-.0185,.0110),V(.102,-.0095,.0065),V(.115,-.0045,0),V(.102,-.0095,-.0065),V(.078,-.0185,-.0110),V(.045,-.0255,-.0160),
      V(0,-.028,-.021),V(-.05,-.0275,-.0225),V(-.082,-.017,-.032),V(-.100,yb(-.1)+.004,-.035)];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp),140,.0035,10,false),RL));
    // innesti dei binari nella scocca, sotto le ali posteriori, e blocchetto sotto il naso
    [-1,1].forEach(sd => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0065,.006,14), SH);
      b.position.set(-.099,yb(-.1)+.004,sd*.035); g.add(b); });
    const nb = new THREE.Mesh(new THREE.BoxGeometry(.018,.006,.017), SH); nb.position.set(.110,-.0035,0); g.add(nb);
    return g;
  }
};
