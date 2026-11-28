/* Fizik Antares Versus Evo: 274 x 136 mm. Coda a trapezio smussato larga ~50 mm, punto più largo a ~40 mm dalla coda,
   fianchi concavi che si stringono fino a un naso lungo e quasi dritto (~25 mm). Canale centrale ribassato chiuso (Versus)
   tra due nervature, guscio sottile bombato in larghezza, scocca nera sotto, binari che convergono nel naso.
   Origine al centro del morsetto dei binari, naso verso +X. */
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
    const X0 = -.1405, X1 = .1395;
    // semilarghezza in pianta: bordo posteriore piatto, diagonali fino al massimo, fianchi concavi, naso quasi dritto
    const HW = mono([[X0,0],[-.1400,.011],[-.1390,.018],[-.1375,.0235],[-.1355,.0275],[-.12,.0485],[-.108,.0625],[-.100,.0672],
      [-.094,.0680],[-.085,.0672],[-.070,.0635],[-.055,.0575],[-.040,.0500],[-.020,.0390],[0,.0290],[.025,.0222],[.050,.0180],
      [.080,.0150],[.105,.0137],[.120,.0130],[.128,.0122],[.133,.0105],[.1365,.0075],[.1385,.0040],[X1,0]]);
    // quota del colmo: coda appena rialzata, naso che scende
    const Y = x => .012 + .005*Math.pow(Math.max(0,(-x-.04)/.10),1.5) - .006*Math.pow(Math.max(0,(x-.03)/.11),1.3);
    const sst = (a,b,v) => { const u = Math.min(1,Math.max(0,(v-a)/(b-a))); return u*u*(3-2*u); };
    // canale Versus: largo 18 mm in coda, 14 al centro, si chiude in punta
    const GW = mono([[X0,.019],[-.10,.018],[-.04,.0145],[.04,.012],[.10,.009],[.13,.006],[X1,.004]]);
    const GD = x => .0048*(1-sst(.095,.132,x))*sst(-.1392,-.128,x);   // si chiude in punta e sul bordo di coda
    const top = (x,z,hw) => {
      const v = Math.min(1,Math.abs(z)/Math.max(hw,1e-6)), drop = .0062*Math.pow(Math.min(1,hw/.068),.6);
      const sg = Math.abs(z)/(GW(x)/2), gd = GD(x);
      return Y(x) - drop*Math.pow(v,2.2) - gd*(1-sst(.55,1.15,sg)) + gd*.28*Math.exp(-Math.pow((sg-1.45)/.4,2));
    };

    // stazioni lungo X: fitte in coda e in punta
    const xs = [];
    for(let i=0;i<=10;i++) xs.push(X0 + (-.1355-X0)*Math.pow(i/10,1.6));
    for(let i=1;i<=104;i++) xs.push(-.1355 + (.128+.1355)*i/104);
    for(let i=1;i<=10;i++) xs.push(.128 + (X1-.128)*Math.pow(i/10,.75));

    const NT = 64, NE = 8, NB = 24, pos = [], ring = [];
    // sezione chiusa: sopra da +Z a -Z, bordo sinistro, sotto da -Z a +Z, bordo destro
    for(let k=0;k<=NT;k++){ const u = 1-2*k/NT; ring.push({p:'t', v:Math.sign(u)*Math.pow(Math.abs(u),1.3)}); }
    for(let k=1;k<NE;k++) ring.push({p:'e', side:-1, a:Math.PI/2 - Math.PI*k/NE});
    for(let k=0;k<=NB;k++) ring.push({p:'b', v:-1+2*k/NB});
    for(let k=1;k<NE;k++) ring.push({p:'e', side:1, a:-Math.PI/2 + Math.PI*k/NE});
    const R = ring.length;
    xs.forEach(x => {
      const hw = Math.max(0, HW(x)), tip = Math.min(1, hw/.011);
      const te = .0115*(.55+.45*tip), tc = .017*(.55+.45*tip), r = Math.min(te/2, hw*.9), zc = Math.max(0, hw-r);
      const ye = top(x, zc, hw);                                   // quota del colmo al bordo
      const th = v => 2*r + (tc-2*r)*(1-v*v);
      const base = v => Y(x) - .0062*Math.pow(Math.min(1,hw/.068),.6)*Math.pow(Math.abs(v)*zc/Math.max(hw,1e-6),2.2);
      ring.forEach(q => {
        if(q.p==='t'){ const z = q.v*zc; pos.push(x, top(x,z,hw), z); }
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

    // binari 7 mm: un unico anello che entra nel naso, corre 16-20 mm sotto il guscio e risale sotto le ali posteriori
    const RL = m.dark, yb = x => Y(x) - .017;
    const rp = [V(-.100,yb(-.1)+.004,.035),V(-.078,-.012,.031),V(-.05,-.0195,.0225),V(0,-.020,.021),V(.045,-.0185,.0195),
      V(.085,-.011,.013),V(.108,-.004,.006),V(.117,-.0012,0),V(.108,-.004,-.006),V(.085,-.011,-.013),V(.045,-.0185,-.0195),
      V(0,-.020,-.021),V(-.05,-.0195,-.0225),V(-.078,-.012,-.031),V(-.100,yb(-.1)+.004,-.035)];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp),120,.0035,10,false),RL));
    // innesti dei binari nella scocca, sotto le ali posteriori
    [-1,1].forEach(sd => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0065,.005,14), SH);
      b.position.set(-.099,yb(-.1)+.0045,sd*.035); g.add(b); });
    return g;
  }
};
